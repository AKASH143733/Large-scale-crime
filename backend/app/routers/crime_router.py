"""Flask Blueprint exposing protected crime analytics, hotspot, forecasting, and upload endpoints."""

from __future__ import annotations

from flask import Blueprint, Response, jsonify, request

from app.routers.auth_router import login_required
from app.services.crime_service import crime_service

crime_bp = Blueprint("crime", __name__, url_prefix="/api")


def _extract_filter_args() -> tuple[str | None, str | None, str | None, str | None, str | None]:
    return (
        request.args.get("category") or None,
        request.args.get("location") or None,
        request.args.get("start_date") or None,
        request.args.get("end_date") or None,
        request.args.get("search") or None,
    )


@crime_bp.get("/health")
def health_check():
    return jsonify({"status": "ok", "service": "Crime Intelligence & Big Data Analytics API"})


@crime_bp.get("/stats")
@login_required
def get_crime_stats():
    category, location, start_date, end_date, search = _extract_filter_args()
    return jsonify(crime_service.get_stats(category, location, start_date, end_date, search))


@crime_bp.get("/categories")
@login_required
def get_category_distribution():
    category, location, start_date, end_date, search = _extract_filter_args()
    return jsonify(
        crime_service.get_category_distribution(category, location, start_date, end_date, search)
    )


@crime_bp.get("/trends")
@login_required
def get_crime_trends():
    category, location, start_date, end_date, search = _extract_filter_args()
    return jsonify(crime_service.get_trends(category, location, start_date, end_date, search))


@crime_bp.get("/records")
@login_required
def get_crime_records():
    category, location, start_date, end_date, search = _extract_filter_args()
    page = request.args.get("page", default=1, type=int)
    page_size = request.args.get("page_size", default=12, type=int)
    page = max(1, page if page is not None else 1)
    page_size = max(1, min(100, page_size if page_size is not None else 12))
    return jsonify(
        crime_service.get_records_paginated(
            category, location, start_date, end_date, search, page, page_size
        )
    )


@crime_bp.get("/hotspots")
@login_required
def get_hotspots():
    category = request.args.get("category") or None
    location = request.args.get("location") or None
    return jsonify(crime_service.get_hotspots(category=category, location=location))


@crime_bp.get("/forecast")
@login_required
def get_forecast():
    algorithm = request.args.get("algorithm", default="Spark MLlib")
    grid_cell = request.args.get("grid_cell", default="ALL")
    weather = request.args.get("weather", default="Clear")
    is_holiday = request.args.get("is_holiday", default="false").lower() in ("true", "1", "yes")
    horizon_days = request.args.get("horizon_days", default=14, type=int)
    horizon_days = max(7, min(30, horizon_days if horizon_days is not None else 14))
    return jsonify(
        crime_service.get_forecast(
            algorithm=algorithm,
            grid_cell=grid_cell,
            weather=weather,
            is_holiday=is_holiday,
            horizon_days=horizon_days,
        )
    )


@crime_bp.get("/benchmarks")
@login_required
def get_benchmarks():
    return jsonify(crime_service.get_benchmarks())


@crime_bp.get("/processing-status")
@login_required
def get_processing_status():
    return jsonify(
        {
            "dataset": crime_service.dataset_meta,
            "processing": crime_service.hadoop.get_processing_status(),
            "cluster": crime_service.hadoop.get_cluster_status(),
        }
    )


@crime_bp.post("/processing-status/run")
@login_required
def trigger_pipeline_run():
    payload = request.get_json(silent=True) or {}
    target_stage = payload.get("target_stage")
    if target_stage is not None:
        try:
            target_stage = int(target_stage)
        except (TypeError, ValueError):
            target_stage = None
    processing = crime_service.hadoop.run_pipeline(
        record_count=crime_service.dataset_meta["total_loaded_records"],
        target_stage=target_stage,
    )
    return jsonify(
        {
            "dataset": crime_service.dataset_meta,
            "processing": processing,
        }
    )


@crime_bp.post("/upload")
@login_required
def upload_dataset():
    file = request.files.get("file")
    if file is None or not file.filename or not file.filename.lower().endswith(".csv"):
        return jsonify({"detail": "Please upload a valid .csv dataset file."}), 400
    raw_bytes = file.read()
    if not raw_bytes:
        return jsonify({"detail": "Uploaded CSV file is empty."}), 400
    try:
        return jsonify(crime_service.ingest_csv_upload(file.filename, raw_bytes))
    except ValueError as exc:
        return jsonify({"detail": str(exc)}), 400


@crime_bp.post("/dataset/reset")
@login_required
def reset_dataset():
    meta = crime_service.reset_to_sample()
    return jsonify({"message": "Restored sample demonstration dataset.", "dataset": meta})


@crime_bp.get("/export")
@login_required
def export_report():
    category, location, start_date, end_date, search = _extract_filter_args()
    csv_data = crime_service.export_csv(category, location, start_date, end_date, search)
    return Response(
        csv_data,
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=crime_analytics_report.csv"},
    )
