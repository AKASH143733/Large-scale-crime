"""FastAPI router exposing crime analytics, hotspot, forecasting, and upload endpoints."""

from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, Query, UploadFile
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel

from app.services.crime_service import crime_service

router = APIRouter(prefix="/api", tags=["Crime Analytics"])


class PipelineRunRequest(BaseModel):
    target_stage: int | None = None


@router.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "Crime Intelligence & Big Data Analytics API"}


@router.get("/stats")
def get_crime_stats(
    category: str | None = Query(default=None),
    location: str | None = Query(default=None),
    start_date: str | None = Query(default=None),
    end_date: str | None = Query(default=None),
    search: str | None = Query(default=None),
) -> dict:
    return crime_service.get_stats(category, location, start_date, end_date, search)


@router.get("/categories")
def get_category_distribution(
    category: str | None = Query(default=None),
    location: str | None = Query(default=None),
    start_date: str | None = Query(default=None),
    end_date: str | None = Query(default=None),
    search: str | None = Query(default=None),
) -> dict:
    return crime_service.get_category_distribution(category, location, start_date, end_date, search)


@router.get("/trends")
def get_crime_trends(
    category: str | None = Query(default=None),
    location: str | None = Query(default=None),
    start_date: str | None = Query(default=None),
    end_date: str | None = Query(default=None),
    search: str | None = Query(default=None),
) -> dict:
    return crime_service.get_trends(category, location, start_date, end_date, search)


@router.get("/records")
def get_crime_records(
    category: str | None = Query(default=None),
    location: str | None = Query(default=None),
    start_date: str | None = Query(default=None),
    end_date: str | None = Query(default=None),
    search: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=100),
) -> dict:
    return crime_service.get_records_paginated(
        category, location, start_date, end_date, search, page, page_size
    )


@router.get("/hotspots")
def get_hotspots(
    category: str | None = Query(default=None),
    location: str | None = Query(default=None),
) -> dict:
    return crime_service.get_hotspots(category=category, location=location)


@router.get("/forecast")
def get_forecast(
    algorithm: str = Query(default="Spark MLlib"),
    grid_cell: str = Query(default="ALL"),
    weather: str = Query(default="Clear"),
    is_holiday: bool = Query(default=False),
    horizon_days: int = Query(default=14, ge=7, le=30),
) -> dict:
    return crime_service.get_forecast(
        algorithm=algorithm,
        grid_cell=grid_cell,
        weather=weather,
        is_holiday=is_holiday,
        horizon_days=horizon_days,
    )


@router.get("/benchmarks")
def get_benchmarks() -> dict:
    return crime_service.get_benchmarks()


@router.get("/processing-status")
def get_processing_status() -> dict:
    return {
        "dataset": crime_service.dataset_meta,
        "processing": crime_service.hadoop.get_processing_status(),
        "cluster": crime_service.hadoop.get_cluster_status(),
    }


@router.post("/processing-status/run")
def trigger_pipeline_run(payload: PipelineRunRequest) -> dict:
    processing = crime_service.hadoop.run_pipeline(
        record_count=crime_service.dataset_meta["total_loaded_records"],
        target_stage=payload.target_stage,
    )
    return {
        "dataset": crime_service.dataset_meta,
        "processing": processing,
    }


@router.post("/upload")
async def upload_dataset(file: UploadFile = File(...)) -> dict:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv dataset file.")
    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded CSV file is empty.")
    try:
        return crime_service.ingest_csv_upload(file.filename, raw_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/dataset/reset")
def reset_dataset() -> dict:
    meta = crime_service.reset_to_sample()
    return {"message": "Restored sample demonstration dataset.", "dataset": meta}


@router.get("/export")
def export_report(
    category: str | None = Query(default=None),
    location: str | None = Query(default=None),
    start_date: str | None = Query(default=None),
    end_date: str | None = Query(default=None),
    search: str | None = Query(default=None),
) -> PlainTextResponse:
    csv_data = crime_service.export_csv(category, location, start_date, end_date, search)
    return PlainTextResponse(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=crime_analytics_report.csv"},
    )
