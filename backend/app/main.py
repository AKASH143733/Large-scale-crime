"""Flask entry point for the Crime Intelligence & Big Data Analytics platform."""

from __future__ import annotations

from datetime import timedelta
import os
from pathlib import Path
import secrets
from typing import Any

from flask import Flask, jsonify
from flask_cors import CORS

from app.database import DEFAULT_DB_PATH, close_db, init_db
from app.routers.auth_router import auth_bp
from app.routers.crime_router import crime_bp

SECRET_FILE = Path(__file__).resolve().parent.parent / ".secret_key"


def _load_or_create_secret_key() -> str:
    """Load SECRET_KEY from environment or a local persistent secret file."""
    env_key = os.environ.get("SECRET_KEY")
    if env_key:
        return env_key
    if SECRET_FILE.exists():
        stored = SECRET_FILE.read_text(encoding="utf-8").strip()
        if stored:
            return stored
    generated = secrets.token_hex(32)
    SECRET_FILE.write_text(generated, encoding="utf-8")
    return generated


def create_app(test_config: dict[str, Any] | None = None) -> Flask:
    """Create and configure the Flask application instance."""
    app = Flask(__name__)

    app.config.update(
        SECRET_KEY=_load_or_create_secret_key(),
        DATABASE_PATH=os.environ.get("DATABASE_PATH", str(DEFAULT_DB_PATH)),
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=os.environ.get("FLASK_ENV") == "production",
        PERMANENT_SESSION_LIFETIME=timedelta(days=14),
    )

    if test_config:
        app.config.update(test_config)

    CORS(
        app,
        supports_credentials=True,
        origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:4173",
            "http://127.0.0.1:4173",
        ],
    )

    init_db(app.config["DATABASE_PATH"])
    app.teardown_appcontext(close_db)

    app.register_blueprint(auth_bp)
    app.register_blueprint(crime_bp)

    @app.get("/")
    def root():
        return jsonify(
            {
                "project": "Large-Scale Crime Data Processing & Demand Forecasting",
                "framework": "Flask",
                "health": "/api/health",
                "auth": "/api/auth/me",
            }
        )

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, debug=True)
