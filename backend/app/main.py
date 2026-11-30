"""Flask entry point for the Crime Intelligence & Big Data Analytics platform."""

from __future__ import annotations

from datetime import timedelta
import os
from pathlib import Path
import secrets
from typing import Any

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.middleware.proxy_fix import ProxyFix

from app.database import DEFAULT_DB_PATH, close_db, init_db
from app.routers.auth_router import auth_bp
from app.routers.crime_router import crime_bp

BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent
SECRET_FILE = BACKEND_DIR / ".secret_key"
FRONTEND_DIST_DIR = PROJECT_ROOT / "frontend" / "dist"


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
    app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)

    is_production = (
        os.environ.get("FLASK_ENV") == "production"
        or os.environ.get("RENDER", "").lower() == "true"
    )

    app.config.update(
        SECRET_KEY=_load_or_create_secret_key(),
        DATABASE_PATH=os.environ.get("DATABASE_PATH", str(DEFAULT_DB_PATH)),
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=is_production,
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

    @app.errorhandler(404)
    def not_found_handler(err):
        return jsonify({"detail": "Resource not found."}), 404

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def serve_frontend(path: str):
        if path.startswith("api/"):
            return jsonify({"detail": "API endpoint not found."}), 404

        if FRONTEND_DIST_DIR.exists() and (FRONTEND_DIST_DIR / "index.html").exists():
            if path:
                candidate = (FRONTEND_DIST_DIR / path).resolve()
                if (
                    str(candidate).startswith(str(FRONTEND_DIST_DIR.resolve()))
                    and candidate.is_file()
                ):
                    return send_from_directory(FRONTEND_DIST_DIR, path)
            return send_from_directory(FRONTEND_DIST_DIR, "index.html")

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
    port = int(os.environ.get("PORT", "8000"))
    app.run(host="127.0.0.1", port=port, debug=not os.environ.get("RENDER"))
