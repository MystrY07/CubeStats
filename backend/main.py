from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from routes import router
from stats import router as stats_router
import models


@asynccontextmanager
async def lifespan(app: FastAPI):  # creates missing databases when app starts
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="CubeStats API",
    description="REST API for managing speedcubing solves and analytics",
    version="1.0.0",
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(router)
app.include_router(stats_router)


@app.get("/")
def root():
    return {"message": "CubeStats API is running"}
