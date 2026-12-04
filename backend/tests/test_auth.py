USER = {"name": "Anna", "email": "Anna@Example.com", "password": "secret123"}


def register(client, **overrides):
    return client.post("/api/auth/register", json={**USER, **overrides})


def test_api_is_running(client):
    response = client.get("/api")
    assert response.status_code == 200


def test_register_returns_token_and_user(client):
    response = register(client)
    assert response.status_code == 201
    body = response.json()
    assert body["access_token"]
    assert body["token_type"] == "bearer"
    assert body["user"]["email"] == "anna@example.com"  # stored in lower case
    assert body["user"]["name"] == "Anna"
    assert "hashed_password" not in body["user"]


def test_register_same_email_twice_fails(client):
    register(client)
    response = register(client, email="ANNA@example.com")
    assert response.status_code == 409


def test_register_validates_input(client):
    assert register(client, password="short").status_code == 422
    assert register(client, password="a" * 21).status_code == 422
    assert register(client, password="\U0001F600" * 19).status_code == 422  # 76 bytes
    assert register(client, email="not-an-email").status_code == 422
    assert register(client, name="   ").status_code == 422


def test_login_with_correct_password(client):
    register(client)
    response = client.post(
        "/api/auth/login", json={"email": "anna@example.com", "password": "secret123"}
    )
    assert response.status_code == 200
    assert response.json()["user"]["name"] == "Anna"


def test_login_with_wrong_password_or_unknown_email(client):
    register(client)
    wrong_password = client.post(
        "/api/auth/login", json={"email": USER["email"], "password": "wrong-pass"}
    )
    unknown_email = client.post(
        "/api/auth/login", json={"email": "nobody@example.com", "password": "secret123"}
    )
    assert wrong_password.status_code == 401
    assert unknown_email.status_code == 401
    # Same message in both cases, so nobody can check which emails are registered.
    assert wrong_password.json() == unknown_email.json()


def test_me_requires_valid_token(client):
    token = register(client).json()["access_token"]

    assert client.get("/api/auth/me").status_code == 401
    assert client.get(
        "/api/auth/me", headers={"Authorization": "Bearer broken.token"}
    ).status_code == 401

    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json()["email"] == "anna@example.com"


def test_password_of_exactly_20_characters(client):
    password = "a" * 20
    assert register(client, password=password).status_code == 201
    response = client.post(
        "/api/auth/login", json={"email": USER["email"], "password": password}
    )
    assert response.status_code == 200


def test_login_with_too_long_password(client):
    register(client)
    response = client.post(
        "/api/auth/login", json={"email": USER["email"], "password": "a" * 21}
    )
    assert response.status_code == 422
