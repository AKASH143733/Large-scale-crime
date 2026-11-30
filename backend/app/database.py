"""SQLite database helpers for user accounts and authentication."""

from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
import sqlite3
from typing import Any

from flask import current_app, g


DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "crime_intel.db"


def get_db_path() -> Path:
    """Resolve the active SQLite database file path."""
    configured = current_app.config.get("DATABASE_PATH")
    return Path(configured) if configured else DEFAULT_DB_PATH


def get_db() -> sqlite3.Connection:
    """Return a request-scoped SQLite connection."""
    if "db" not in g:
        db_path = get_db_path()
        db_path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(db_path), detect_types=sqlite3.PARSE_DECLTYPES)
        conn.row_factory = sqlite3.Row
        g.db = conn
    return g.db


def close_db(_exception: BaseException | None = None) -> None:
    """Close the request-scoped SQLite connection if open."""
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db(db_path: Path | str | None = None) -> None:
    """Initialize SQLite schema for user accounts."""
    target = Path(db_path) if db_path else DEFAULT_DB_PATH
    target.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(target))
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                username TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'Crime Intelligence Analyst',
                department TEXT NOT NULL DEFAULT 'Big Data & Hadoop Analytics Unit',
                created_at TEXT NOT NULL,
                last_login_at TEXT
            )
            """
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_users_email ON users (email)"
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_users_username ON users (username)"
        )
        conn.commit()
    finally:
        conn.close()


def utc_now_iso() -> str:
    """Return current UTC timestamp in ISO-8601 format."""
    return datetime.now(timezone.utc).isoformat()


def serialize_user(row: sqlite3.Row | dict[str, Any] | None) -> dict[str, Any] | None:
    """Return public user fields without exposing password hashes."""
    if row is None:
        return None
    return {
        "id": row["id"],
        "full_name": row["full_name"],
        "email": row["email"],
        "username": row["username"],
        "role": row["role"],
        "department": row["department"],
        "created_at": row["created_at"],
        "last_login_at": row["last_login_at"],
    }


def get_user_by_id(user_id: int) -> sqlite3.Row | None:
    db = get_db()
    return db.execute(
        "SELECT * FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()


def get_user_by_email(email: str) -> sqlite3.Row | None:
    db = get_db()
    return db.execute(
        "SELECT * FROM users WHERE LOWER(email) = LOWER(?)",
        (email.strip(),),
    ).fetchone()


def get_user_by_username(username: str) -> sqlite3.Row | None:
    db = get_db()
    return db.execute(
        "SELECT * FROM users WHERE LOWER(username) = LOWER(?)",
        (username.strip(),),
    ).fetchone()
