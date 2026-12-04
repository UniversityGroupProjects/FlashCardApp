from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import CORS_ORIGINS
from app.core.database import Base, engine
from modules.accounts.router import router as accounts_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Creates missing tables on start. Replace with Alembic migrations when the schema grows.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Vocabulary Learning API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(accounts_router)


@app.get("/api")
def home():
    return {"message": "Vocabulary Learning API is running"}
