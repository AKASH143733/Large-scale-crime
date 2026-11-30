"""Authentication, registration, profile, and session management routes."""

from __future__ import annotations

from functools import wraps
import re
import sqlite3
from typing import Any, Callable

from flask import Blueprint, current_app, g, jsonify, make_response, request, session
from werkzeug.security import check_password_hash, generate_password_hash

from app.database import (
    get_db,
    get_user_by_email,
    get_user_by_id,
    get_user_by_username,
    serialize_user,
    utc_now_iso,
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
USERNAME_REGEX = re.compile(r"^[A-Za-z0-9_.-]{3,30}$")


def _validate_password(password: str) -> str | None:
    """Validate password strength and return an error message if invalid."""
    if not password or len(password) < 8:
        return "Password must be at least 8 characters long."
    if not re.search(r"[A-Za-z]", password) or not re.search(r"\d", password):
        return "Password must contain at least one letter and one number."
    return None


def login_required(view: Callable[..., Any]) -> Callable[..., Any]:
    """Protect API endpoints by requiring a valid authenticated Flask session."""

    @wraps(view)
    def wrapped(*args: Any, **kwargs: Any) -> Any:
        user_id = session.get("user_id")
        if not user_id:
            return jsonify({"detail": "Authentication required. Please log in."}), 401

        user = get_user_by_id(int(user_id))
        if user is None:
            session.clear()
            return jsonify({"detail": "Session expired or invalid. Please log in again."}), 401

        g.current_user = user
        return view(*args, **kwargs)

    return wrapped


@auth_bp.post("/register")
def register():
    """Register a new user account with Werkzeug password hashing."""
    payload = request.get_json(silent=True) or {}

    full_name = str(payload.get("full_name", "")).strip()
    email = str(payload.get("email", "")).strip().lower()
    username = str(payload.get("username", "")).strip()
    password = str(payload.get("password", ""))
    confirm_password = str(payload.get("confirm_password", ""))

    if len(full_name) < 2 or len(full_name) > 80:
        return jsonify({"detail": "Full name must be between 2 and 80 characters."}), 400

    if not EMAIL_REGEX.match(email):
        return jsonify({"detail": "Please enter a valid email address."}), 400

    if not USERNAME_REGEX.match(username):
        return (
            jsonify(
                {
                    "detail": "Username must be 3-30 characters and contain only letters, numbers, dots, underscores, or hyphens."
                }
            ),
            400,
        )

    pwd_err = _validate_password(password)
    if pwd_err:
        return jsonify({"detail": pwd_err}), 400

    if password != confirm_password:
        return jsonify({"detail": "Password and Confirm Password do not match."}), 400

    if get_user_by_email(email) is not None:
        return jsonify({"detail": "An account with this email address already exists."}), 409

    if get_user_by_username(username) is not None:
        return jsonify({"detail": "This username is already taken. Please choose another."}), 409

    password_hash = generate_password_hash(password)
    now = utc_now_iso()

    db = get_db()
    try:
        cursor = db.execute(
            """
            INSERT INTO users (full_name, email, username, password_hash, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (full_name, email, username, password_hash, now),
        )
        db.commit()
    except sqlite3.IntegrityError:
        return jsonify({"detail": "An account with this email or username already exists."}), 409

    created_user = get_user_by_id(cursor.lastrowid)
    return (
        jsonify(
            {
                "message": "Account created successfully. Please log in to continue.",
                "user": serialize_user(created_user),
            }
        ),
        201,
    )


@auth_bp.post("/login")
def login():
    """Authenticate an existing user and create an isolated Flask session."""
    payload = request.get_json(silent=True) or {}

    email = str(payload.get("email", "")).strip().lower()
    password = str(payload.get("password", ""))
    remember_me = bool(payload.get("remember_me", False))

    if not email or not password:
        return jsonify({"detail": "Email address and password are required."}), 400

    user = get_user_by_email(email)
    if user is None or not check_password_hash(user["password_hash"], password):
        return jsonify({"detail": "Invalid email address or password."}), 401

    now = utc_now_iso()
    db = get_db()
    db.execute("UPDATE users SET last_login_at = ? WHERE id = ?", (now, user["id"]))
    db.commit()

    session.clear()
    session["user_id"] = user["id"]
    session.permanent = remember_me

    updated_user = get_user_by_id(user["id"])
    return jsonify(
        {
            "message": "Login successful.",
            "user": serialize_user(updated_user),
        }
    )


@auth_bp.post("/logout")
def logout():
    """Terminate the current user session and clear the session cookie."""
    session.clear()
    response = make_response(jsonify({"message": "Logged out successfully."}))
    cookie_name = current_app.config.get("SESSION_COOKIE_NAME", "session")
    response.delete_cookie(cookie_name, path="/", samesite="Lax")
    return response


@auth_bp.get("/me")
@login_required
def get_current_user():
    """Return the currently authenticated user's profile."""
    return jsonify({"user": serialize_user(g.current_user)})


@auth_bp.put("/profile")
@login_required
def update_profile():
    """Update profile information for the logged-in user."""
    payload = request.get_json(silent=True) or {}
    current_user = g.current_user

    full_name = str(payload.get("full_name", current_user["full_name"])).strip()
    username = str(payload.get("username", current_user["username"])).strip()
    role = str(payload.get("role", current_user["role"])).strip()
    department = str(payload.get("department", current_user["department"])).strip()

    if len(full_name) < 2 or len(full_name) > 80:
        return jsonify({"detail": "Full name must be between 2 and 80 characters."}), 400

    if not USERNAME_REGEX.match(username):
        return (
            jsonify(
                {
                    "detail": "Username must be 3-30 characters and contain only letters, numbers, dots, underscores, or hyphens."
                }
            ),
            400,
        )

    if len(role) < 2 or len(role) > 80:
        return jsonify({"detail": "Role must be between 2 and 80 characters."}), 400

    if len(department) < 2 or len(department) > 100:
        return jsonify({"detail": "Department must be between 2 and 100 characters."}), 400

    existing_username = get_user_by_username(username)
    if existing_username is not None and existing_username["id"] != current_user["id"]:
        return jsonify({"detail": "This username is already taken by another user."}), 409

    db = get_db()
    db.execute(
        """
        UPDATE users
        SET full_name = ?, username = ?, role = ?, department = ?
        WHERE id = ?
        """,
        (full_name, username, role, department, current_user["id"]),
    )
    db.commit()

    updated = get_user_by_id(current_user["id"])
    return jsonify(
        {
            "message": "Profile information updated successfully.",
            "user": serialize_user(updated),
        }
    )


@auth_bp.post("/change-password")
@login_required
def change_password():
    """Allow the logged-in user to change their password after verifying the current one."""
    payload = request.get_json(silent=True) or {}
    current_user = g.current_user

    current_password = str(payload.get("current_password", ""))
    new_password = str(payload.get("new_password", ""))
    confirm_password = str(payload.get("confirm_password", ""))

    if not current_password:
        return jsonify({"detail": "Current password is required."}), 400

    if not check_password_hash(current_user["password_hash"], current_password):
        return jsonify({"detail": "Current password is incorrect."}), 401

    pwd_err = _validate_password(new_password)
    if pwd_err:
        return jsonify({"detail": pwd_err}), 400

    if new_password != confirm_password:
        return jsonify({"detail": "New password and confirmation do not match."}), 400

    if check_password_hash(current_user["password_hash"], new_password):
        return jsonify({"detail": "New password must be different from your current password."}), 400

    new_hash = generate_password_hash(new_password)
    db = get_db()
    db.execute(
        "UPDATE users SET password_hash = ? WHERE id = ?",
        (new_hash, current_user["id"]),
    )
    db.commit()

    return jsonify({"message": "Password changed successfully."})


@auth_bp.post("/forgot-password")
def forgot_password():
    """Reset password after verifying matching registered email address and username."""
    payload = request.get_json(silent=True) or {}

    email = str(payload.get("email", "")).strip().lower()
    username = str(payload.get("username", "")).strip()
    new_password = str(payload.get("new_password", ""))
    confirm_password = str(payload.get("confirm_password", ""))

    if not EMAIL_REGEX.match(email) or not username:
        return jsonify({"detail": "Please provide both your registered email address and username."}), 400

    user = get_user_by_email(email)
    if user is None or user["username"].lower() != username.lower():
        return jsonify({"detail": "No account matches the provided email address and username."}), 404

    pwd_err = _validate_password(new_password)
    if pwd_err:
        return jsonify({"detail": pwd_err}), 400

    if new_password != confirm_password:
        return jsonify({"detail": "New password and confirmation do not match."}), 400

    new_hash = generate_password_hash(new_password)
    db = get_db()
    db.execute(
        "UPDATE users SET password_hash = ? WHERE id = ?",
        (new_hash, user["id"]),
    )
    db.commit()

    return jsonify({"message": "Password reset successfully. You can now log in with your new password."})
