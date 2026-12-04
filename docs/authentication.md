# User authentication (KAN-4)

Users can create an account, log in and log out. The backend gives every logged-in user a token, and the frontend sends this token with requests that need a logged-in user.

## How it works

1. The user signs up with a name, email and password, or logs in with email and password.
2. The backend checks the data and returns an access token (JWT) together with basic user data.
3. The frontend saves the token in the browser (`localStorage`), so the user stays logged in after a page reload.
4. On page load the frontend checks the saved token with `GET /api/auth/me`. If the token is invalid or expired, the user sees the login page again.
5. "Log out" simply removes the token from the browser.

A password must be 8 to 20 characters long. The limit is set in one place, `PASSWORD_MAX_LENGTH` in `backend/modules/accounts/schemas.py`, and in the form (`maxLength` in `AuthPage.tsx`). Passwords are never stored as plain text. They are hashed with bcrypt. Emails are stored in lower case, so `Anna@Mail.com` and `anna@mail.com` are the same account.

## API endpoints

- `POST /api/auth/register` – body `{"name", "email", "password"}`. Returns `201` with `{"access_token", "token_type", "user"}`. Returns `409` if the email is already used and `422` if the data is invalid (password shorter than 8 or longer than 20 characters, wrong email, empty name).
- `POST /api/auth/login` – body `{"email", "password"}`. Returns `200` with the same response as register, or `401` "Incorrect email or password". A password longer than 20 characters returns `422`.
- `GET /api/auth/me` – needs the header `Authorization: Bearer <token>`. Returns the current user, or `401`.

You can try all endpoints at http://localhost:8000/docs. Use the "Authorize" button to paste a token.

## Protecting other endpoints

Other modules (for example decks and cards, KAN-5) can require a logged-in user with one dependency:

```python
from fastapi import Depends
from app.core.dependencies import get_current_user
from modules.accounts.models import User

@router.get("/api/decks")
def list_decks(current_user: User = Depends(get_current_user)):
    ...  # current_user.id is the owner of the decks
```

New models can link to users with `ForeignKey("users.id")`.

## Files

Backend:
- `backend/app/core/config.py` – settings from environment variables.
- `backend/app/core/database.py` – database engine, `Base` for models and `get_db`.
- `backend/app/core/security.py` – password hashing and tokens.
- `backend/app/core/dependencies.py` – `get_current_user`.
- `backend/modules/accounts/` – the `users` table, request/response schemas, logic and routes.
- `backend/tests/test_auth.py` – automatic tests.

Frontend:
- `frontend/src/api/auth.ts` – calls to the auth endpoints.
- `frontend/src/auth/` – `AuthProvider` and the `useAuth()` hook (current user, login, register, logout).
- `frontend/src/pages/AuthPage.tsx` – login and sign-up form.
- `frontend/src/pages/HomePage.tsx` – simple page shown after login (placeholder for the real main page).

## Settings

All settings have defaults, so nothing is required for local work.

- `DATABASE_URL` – default `sqlite:///./recall.db` (a file in `backend/`). For PostgreSQL use `postgresql+psycopg://user:password@localhost:5432/recall`.
- `SECRET_KEY` – key used to sign tokens. The default is only for development; set your own long random value on a real server.
- `ACCESS_TOKEN_EXPIRE_MINUTES` – how long a token is valid, default 1440 (one day).
- `CORS_ORIGINS` – frontend addresses allowed to call the API directly, default `http://localhost:5173`.

Tables are created automatically when the backend starts. When the schema starts to change often, this should be replaced with Alembic migrations (Alembic is already in `requirements.txt`).

## How to run

Backend (from the `backend/` folder):

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend (from the `frontend/` folder, in a second terminal):

```bash
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards all `/api` requests to the backend on port 8000.

## Tests

From the `backend/` folder:

```bash
python -m pytest
```

The tests use a temporary in-memory database and do not touch `recall.db`.
