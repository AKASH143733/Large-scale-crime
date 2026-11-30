"""FastAPI entry point for the Crime Intelligence & Big Data Analytics platform."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.crime_router import router as crime_router

app = FastAPI(
    title="Large-Scale Crime Data Processing & Demand Forecasting API",
    description="Modular FastAPI backend for distributed law enforcement analytics using the Apache Hadoop ecosystem.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(crime_router)


@app.get("/")
def root() -> dict[str, str]:
    return {
        "project": "Large-Scale Crime Data Processing & Demand Forecasting",
        "docs": "/docs",
        "health": "/api/health",
    }
