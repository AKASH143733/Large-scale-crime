"""Automated tests for Flask auth, SQLite storage, Werkzeug hashing, and protected endpoints."""

from __future__ import annotations

import io
import os
from pathlib import Path
import sqlite3
import tempfile
import unittest

from app.main import create_app


class AuthAndProtectedEndpointsTestCase(unittest.TestCase):
    def setUp(self) -> None:
        self._tmpdir = tempfile.TemporaryDirectory()
        self.db_path = Path(self._tmpdir.name) / "test_crime_intel.db"
        self.app = create_app(
            {
                "TESTING": True,
                "DATABASE_PATH": str(self.db_path),
                "SECRET_KEY": "test-secret-key-for-unit-tests",
            }
        )
        self.client_a = self.app.test_client()
        self.client_b = self.app.test_client()

    def tearDown(self) -> None:
        self._tmpdir.cleanup()

    def _register_user(
        self,
        client,
        full_name: str,
        email: str,
        username: str,
        password: str = "SecurePass123",
        confirm_password: str | None = None,
    ):
        return client.post(
            "/api/auth/register",
            json={
                "full_name": full_name,
                "email": email,
                "username": username,
                "password": password,
                "confirm_password": confirm_password if confirm_password is not None else password,
            },
        )

    def test_health_is_public_and_dashboard_endpoints_require_login(self) -> None:
        health = self.client_a.get("/api/health")
        self.assertEqual(health.status_code, 200)

        unknown_api = self.client_a.get("/api/does-not-exist")
        self.assertEqual(unknown_api.status_code, 404)

        spa_route = self.client_a.get("/login")
        self.assertEqual(spa_route.status_code, 200)

        protected_gets = [
            "/api/auth/me",
            "/api/stats",
            "/api/categories",
            "/api/trends",
            "/api/records",
            "/api/hotspots",
            "/api/forecast",
            "/api/benchmarks",
            "/api/processing-status",
            "/api/export",
        ]
        for path in protected_gets:
            resp = self.client_a.get(path)
            self.assertEqual(resp.status_code, 401, f"{path} should reject unauthenticated GET")

        self.assertEqual(self.client_a.post("/api/processing-status/run", json={}).status_code, 401)
        self.assertEqual(self.client_a.post("/api/dataset/reset").status_code, 401)
        self.assertEqual(self.client_a.post("/api/upload").status_code, 401)
        self.assertEqual(self.client_a.put("/api/auth/profile", json={}).status_code, 401)
        self.assertEqual(self.client_a.post("/api/auth/change-password", json={}).status_code, 401)

    def test_signup_validation_duplicate_prevention_and_password_hashing(self) -> None:
        # Invalid email
        bad_email = self._register_user(self.client_a, "Alice Smith", "not-an-email", "alice1")
        self.assertEqual(bad_email.status_code, 400)

        # Mismatched passwords
        mismatch = self._register_user(
            self.client_a, "Alice Smith", "alice@example.com", "alice1", "Pass1234", "Pass9999"
        )
        self.assertEqual(mismatch.status_code, 400)

        # Weak password
        weak = self._register_user(self.client_a, "Alice Smith", "alice@example.com", "alice1", "short")
        self.assertEqual(weak.status_code, 400)

        # Valid signup
        ok = self._register_user(self.client_a, "Alice Smith", "Alice@Example.com", "alice_intel")
        self.assertEqual(ok.status_code, 201)
        self.assertNotIn("password_hash", ok.get_json()["user"])

        # Verify password is hashed in SQLite (never plain text)
        conn = sqlite3.connect(str(self.db_path))
        row = conn.execute(
            "SELECT email, password_hash FROM users WHERE email = ?", ("alice@example.com",)
        ).fetchone()
        conn.close()
        self.assertIsNotNone(row)
        self.assertNotEqual(row[1], "SecurePass123")
        self.assertTrue(row[1].startswith(("scrypt:", "pbkdf2:")))

        # Prevent duplicate email (case-insensitive)
        dup_email = self._register_user(self.client_a, "Alice Two", "alice@example.com", "alice_two")
        self.assertEqual(dup_email.status_code, 409)

        # Prevent duplicate username
        dup_user = self._register_user(self.client_a, "Alice Two", "alice2@example.com", "ALICE_INTEL")
        self.assertEqual(dup_user.status_code, 409)

    def test_multiple_independent_users_sessions_profile_and_dashboard_access(self) -> None:
        self.assertEqual(
            self._register_user(self.client_a, "Alice Analyst", "alice@agency.org", "alice_a").status_code,
            201,
        )
        self.assertEqual(
            self._register_user(self.client_b, "Bob Investigator", "bob@agency.org", "bob_b").status_code,
            201,
        )

        # Wrong password rejected
        bad_login = self.client_a.post(
            "/api/auth/login",
            json={"email": "alice@agency.org", "password": "WrongPassword1"},
        )
        self.assertEqual(bad_login.status_code, 401)

        # User A logs in
        login_a = self.client_a.post(
            "/api/auth/login",
            json={"email": "alice@agency.org", "password": "SecurePass123", "remember_me": True},
        )
        self.assertEqual(login_a.status_code, 200)
        self.assertEqual(login_a.get_json()["user"]["username"], "alice_a")

        # User B logs in independently in separate session
        login_b = self.client_b.post(
            "/api/auth/login",
            json={"email": "bob@agency.org", "password": "SecurePass123", "remember_me": False},
        )
        self.assertEqual(login_b.status_code, 200)
        self.assertEqual(login_b.get_json()["user"]["username"], "bob_b")

        # Sessions remain isolated
        self.assertEqual(self.client_a.get("/api/auth/me").get_json()["user"]["email"], "alice@agency.org")
        self.assertEqual(self.client_b.get("/api/auth/me").get_json()["user"]["email"], "bob@agency.org")

        # Both users can access the Crime Analytics Dashboard endpoints
        for client in (self.client_a, self.client_b):
            self.assertEqual(client.get("/api/stats").status_code, 200)
            self.assertEqual(client.get("/api/categories").status_code, 200)
            self.assertEqual(client.get("/api/trends").status_code, 200)
            self.assertEqual(client.get("/api/records").status_code, 200)
            self.assertEqual(client.get("/api/hotspots").status_code, 200)
            self.assertEqual(client.get("/api/forecast").status_code, 200)
            self.assertEqual(client.get("/api/benchmarks").status_code, 200)
            self.assertEqual(client.get("/api/processing-status").status_code, 200)
            self.assertEqual(client.get("/api/export").status_code, 200)

        # User A updates profile and changes password
        prof_res = self.client_a.put(
            "/api/auth/profile",
            json={
                "full_name": "Alice Lead Analyst",
                "username": "alice_lead",
                "role": "Lead Crime Analyst",
                "department": "Metro Hadoop Ops",
            },
        )
        self.assertEqual(prof_res.status_code, 200)
        self.assertEqual(prof_res.get_json()["user"]["full_name"], "Alice Lead Analyst")

        pwd_res = self.client_a.post(
            "/api/auth/change-password",
            json={
                "current_password": "SecurePass123",
                "new_password": "NewSecurePass456",
                "confirm_password": "NewSecurePass456",
            },
        )
        self.assertEqual(pwd_res.status_code, 200)

        # User A logs out -> dashboard access blocked, User B still active
        self.assertEqual(self.client_a.post("/api/auth/logout").status_code, 200)
        self.assertEqual(self.client_a.get("/api/stats").status_code, 401)
        self.assertEqual(self.client_b.get("/api/stats").status_code, 200)

        # User A can log back in with new password
        relogin_a = self.client_a.post(
            "/api/auth/login",
            json={"email": "alice@agency.org", "password": "NewSecurePass456"},
        )
        self.assertEqual(relogin_a.status_code, 200)

        # Forgot password flow for User B
        reset_b = self.client_b.post(
            "/api/auth/forgot-password",
            json={
                "email": "bob@agency.org",
                "username": "bob_b",
                "new_password": "ResetPass789",
                "confirm_password": "ResetPass789",
            },
        )
        self.assertEqual(reset_b.status_code, 200)
        self.client_b.post("/api/auth/logout")
        relogin_b = self.client_b.post(
            "/api/auth/login",
            json={"email": "bob@agency.org", "password": "ResetPass789"},
        )
        self.assertEqual(relogin_b.status_code, 200)

        # CSV upload & reset still work when authenticated
        csv_bytes = io.BytesIO(
            b"id,date,hour,category,zone,grid_cell,severity,status,description\n"
            b"FIR-1,2026-11-29,20,Theft,Central Business District,GRID-B2,0.7,Open Case,Test record\n"
        )
        upload_res = self.client_a.post(
            "/api/upload",
            data={"file": (csv_bytes, "test_crimes.csv")},
            content_type="multipart/form-data",
        )
        self.assertEqual(upload_res.status_code, 200)
        self.assertEqual(upload_res.get_json()["dataset"]["total_loaded_records"], 1)

        reset_res = self.client_a.post("/api/dataset/reset")
        self.assertEqual(reset_res.status_code, 200)
        self.assertEqual(reset_res.get_json()["dataset"]["total_loaded_records"], 720)


if __name__ == "__main__":
    unittest.main()
