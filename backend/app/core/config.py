"""App settings read from environment variables (with safe defaults for local work)."""

import os

# SQLite file by default, so the app runs without any database server.
# For PostgreSQL set e.g. DATABASE_URL=postgresql+psycopg://user:pass@localhost:5432/recall
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./recall.db")

# Key used to sign login tokens. Always set your own value outside local development.
SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-me-in-production-0123456789")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

# Frontend addresses allowed to call the API directly (the Vite proxy does not need this).
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]
