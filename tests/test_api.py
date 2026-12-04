"""Unit and integration tests for StudySpot GLB300 backend and REST API."""

from __future__ import annotations

import http.client
import json
import os
import tempfile
import threading
import unittest
from datetime import datetime, timedelta, timezone

import db
import server


class StudySpotDBAndAPITests(unittest.TestCase):
    """Test SQLite persistence, deterministic expiry, and HTTP API endpoints."""

    def setUp(self) -> None:
        self.tmpdir = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmpdir.name, "test_studyspot.db")
        self.static_dir = os.path.join(self.tmpdir.name, "static")
        os.makedirs(self.static_dir, exist_ok=True)

        # Minimal fixtures for routing, MIME types, and traversal checks
        with open(os.path.join(self.static_dir, "index.html"), "w", encoding="utf-8") as fh:
            fh.write("<!doctype html><html><body>StudySpot Test</body></html>")
        with open(os.path.join(self.static_dir, "styles.css"), "w", encoding="utf-8") as fh:
            fh.write("body { color: #0f172a; }")
        with open(os.path.join(self.static_dir, "app.js"), "w", encoding="utf-8") as fh:
            fh.write("console.log('studyspot');")
        with open(os.path.join(self.static_dir, "icon.svg"), "w", encoding="utf-8") as fh:
            fh.write("<svg xmlns='http://www.w3.org/2000/svg'></svg>")
        # Sensitive sibling file outside static/ to verify traversal rejection
        with open(os.path.join(self.tmpdir.name, "db.py"), "w", encoding="utf-8") as fh:
            fh.write("# secret outside static\n")

        self.httpd = server.create_server(
            host="127.0.0.1",
            port=0,
            db_path=self.db_path,
            static_dir=self.static_dir,
            quiet=True,
        )
        self.port = self.httpd.server_address[1]
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self) -> None:
        self.httpd.shutdown()
        self.httpd.server_close()
        self.thread.join(timeout=2)
        self.tmpdir.cleanup()

    def _request(
        self,
        method: str,
        path: str,
        json_body: object = None,
        raw_body: bytes | None = None,
    ) -> tuple[int, dict[str, str], bytes]:
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        headers: dict[str, str] = {}
        body: bytes | None = raw_body
        if json_body is not None:
            body = json.dumps(json_body).encode("utf-8")
            headers["Content-Type"] = "application/json"
        if body is not None:
            headers["Content-Length"] = str(len(body))
        conn.request(method, path, body=body, headers=headers)
        resp = conn.getresponse()
        data = resp.read()
        resp_headers = {k.lower(): v for k, v in resp.getheaders()}
        conn.close()
        return resp.status, resp_headers, data

    def test_health_endpoint(self) -> None:
        status, headers, raw = self._request("GET", "/health")
        self.assertEqual(status, 200)
        self.assertIn("application/json", headers["content-type"])
        self.assertEqual(headers.get("cache-control"), "no-store")
        self.assertEqual(json.loads(raw.decode("utf-8")), {"ok": True})

    def test_seed_state_and_academic_integrity(self) -> None:
        status, headers, raw = self._request("GET", "/api/state")
        self.assertEqual(status, 200)
        self.assertIn("application/json", headers["content-type"])
        payload = json.loads(raw.decode("utf-8"))

        self.assertIn("server_time", payload)
        self.assertEqual(payload["pilot"]["desk_cap"], 4)
        self.assertEqual(payload["pilot"]["assigned_table"], "M-03")
        self.assertEqual(payload["pilot"]["accessible_seat"], "RL-24")
        self.assertFalse(payload["pilot"]["is_prototype_placeholder"])
        self.assertEqual(len(payload["desks"]), 4)
        self.assertEqual(len(payload["facilities"]), 5)

        desk_ids = [d["id"] for d in payload["desks"]]
        self.assertEqual(desk_ids, ["RL-21", "RL-22", "RL-23", "RL-24"])

        for desk in payload["desks"]:
            self.assertEqual(desk["status"], "available")
            self.assertEqual(desk["remaining_seconds"], 0)
            self.assertEqual(desk["verification_status"], "pending_audit")
            self.assertEqual(desk["verified_by"], "")
            self.assertIsNone(desk["verified_at"])
            self.assertTrue(desk["has_outlet"])
            self.assertEqual(desk["outlet_reachability"], "accessible")
            self.assertEqual(desk["wheelchair_accessible"], desk["id"] == "RL-24")
            self.assertIn("pending on-site verification", desk["outlet_note"].lower())
            self.assertIn("x", desk["pos_3d"])
            self.assertIn("z", desk["pos_3d"])

        fac_ids = {f["id"] for f in payload["facilities"]}
        self.assertEqual(
            fac_ids,
            {"FAC-ENT-1", "FAC-RMP-1", "FAC-ELV-1", "FAC-WC-1", "FAC-PTH-1"},
        )
        for fac in payload["facilities"]:
            self.assertEqual(fac["verification_status"], "pending_audit")
            self.assertEqual(fac["verified_by"], "")
            self.assertIsNone(fac["verified_at"])
            self.assertIn("pending on-site verification", fac["notes"].lower())

        summary = payload["summary"]
        self.assertEqual(summary["total_desks"], 4)
        self.assertEqual(summary["available_desks"], 4)
        self.assertEqual(summary["occupied_desks"], 0)
        self.assertEqual(summary["accessible_desks"], 1)
        self.assertEqual(summary["outlet_desks"], 4)
        self.assertEqual(summary["verified_items"], 0)
        self.assertEqual(summary["total_auditable_items"], 9)

    def test_checkin_valid_and_invalid_durations_and_remaining_seconds(self) -> None:
        # Invalid durations
        for bad_dur in (0, 15, 50, 195, 240, "60", True, None):
            status, _, raw = self._request(
                "POST", "/api/desks/RL-21/checkin", {"duration_minutes": bad_dur}
            )
            self.assertEqual(status, 400, f"Expected 400 for duration={bad_dur!r}")
            self.assertFalse(json.loads(raw.decode("utf-8"))["ok"])

        # Unknown desk
        status, _, _ = self._request(
            "POST", "/api/desks/RL-99/checkin", {"duration_minutes": 60}
        )
        self.assertEqual(status, 404)

        # Valid check-ins for all allowed durations across RL-21..RL-24
        cycle_ids = ["RL-21", "RL-22", "RL-23", "RL-24", "RL-21"]
        tokens = {}
        for desk_id, dur in zip(cycle_ids, (30, 45, 75, 180)):
            status, _, raw = self._request(
                "POST", f"/api/desks/{desk_id}/checkin", {"duration_minutes": dur}
            )
            self.assertEqual(status, 200)
            res = json.loads(raw.decode("utf-8"))
            self.assertTrue(res["ok"])
            self.assertTrue(res["session_token"])
            tokens[desk_id] = res["session_token"]
            self.assertEqual(res["desk"]["status"], "occupied")
            self.assertEqual(res["desk"]["duration_minutes"], dur)
            self.assertGreater(res["desk"]["remaining_seconds"], (dur - 1) * 60)
            self.assertLessEqual(res["desk"]["remaining_seconds"], dur * 60)

        # An occupied desk cannot be taken over by another device
        status, _, _ = self._request("POST", "/api/desks/RL-24/checkin", {})
        self.assertEqual(status, 409)

        # The occupant can renew; default duration (60) when none is given
        status, _, raw = self._request(
            "POST", "/api/desks/RL-24/checkin", {"session_token": tokens["RL-24"]}
        )
        self.assertEqual(status, 200)
        res = json.loads(raw.decode("utf-8"))
        self.assertEqual(res["desk"]["duration_minutes"], 60)
        self.assertEqual(res["session_token"], tokens["RL-24"])

    def test_deterministic_auto_expiration_via_now_injection(self) -> None:
        t0 = datetime(2026, 11, 26, 10, 0, 0, tzinfo=timezone.utc)
        desk, token = db.checkin_desk("RL-22", duration_minutes=30, db_path=self.db_path, now=t0)
        self.assertEqual(desk["status"], "occupied")
        self.assertEqual(desk["remaining_seconds"], 1800)
        self.assertTrue(token)

        # Midway (10 minutes later): still occupied, remaining_seconds == 1200
        t_mid = t0 + timedelta(minutes=10)
        state_mid = db.get_state(db_path=self.db_path, now=t_mid)
        rl22_mid = next(d for d in state_mid["desks"] if d["id"] == "RL-22")
        self.assertEqual(rl22_mid["status"], "occupied")
        self.assertEqual(rl22_mid["remaining_seconds"], 1200)

        # Exactly at expiry (30 minutes later): auto-expired and logged
        t_exp = t0 + timedelta(minutes=30)
        state_exp = db.get_state(db_path=self.db_path, now=t_exp)
        rl22_exp = next(d for d in state_exp["desks"] if d["id"] == "RL-22")
        self.assertEqual(rl22_exp["status"], "available")
        self.assertEqual(rl22_exp["remaining_seconds"], 0)
        self.assertIsNone(rl22_exp["checked_in_at"])
        self.assertIsNone(rl22_exp["expires_at"])
        self.assertIsNone(rl22_exp["duration_minutes"])

        logs = db.get_logs(db_path=self.db_path, now=t_exp)
        self.assertEqual(logs[0]["event_type"], "auto_expired")
        self.assertEqual(logs[0]["item_id"], "RL-22")

    def test_checkout_requires_session_token_and_logs(self) -> None:
        status, _, raw = self._request(
            "POST", "/api/desks/RL-23/checkin", {"duration_minutes": 90}
        )
        token = json.loads(raw.decode("utf-8"))["session_token"]

        # Someone else (no token / wrong token) cannot check the desk out
        status, _, _ = self._request("POST", "/api/desks/RL-23/checkout", {})
        self.assertEqual(status, 403)
        status, _, _ = self._request(
            "POST", "/api/desks/RL-23/checkout", {"session_token": "not-the-token"}
        )
        self.assertEqual(status, 403)

        # The old direct vacant_report checkout is gone; invalid reasons rejected
        for reason in ("vacant_report", "invalid_reason"):
            status, _, _ = self._request(
                "POST",
                "/api/desks/RL-23/checkout",
                {"reason": reason, "session_token": token},
            )
            self.assertEqual(status, 400)

        status, _, raw = self._request(
            "POST", "/api/desks/RL-23/checkout", {"session_token": token}
        )
        self.assertEqual(status, 200)
        res = json.loads(raw.decode("utf-8"))
        self.assertTrue(res["ok"])
        self.assertEqual(res["desk"]["status"], "available")
        self.assertEqual(res["desk"]["remaining_seconds"], 0)

        # Checking out an available desk is a conflict
        status, _, _ = self._request(
            "POST", "/api/desks/RL-23/checkout", {"session_token": token}
        )
        self.assertEqual(status, 409)

        # Logs endpoint newest-first
        status, _, raw = self._request("GET", "/api/logs")
        self.assertEqual(status, 200)
        logs = json.loads(raw.decode("utf-8"))["logs"]
        self.assertEqual(logs[0]["event_type"], "user_checkout")
        self.assertEqual(logs[0]["item_id"], "RL-23")
        self.assertEqual(logs[1]["event_type"], "checkin")
        self.assertEqual(logs[1]["item_id"], "RL-23")
        # Tokens never appear in logs
        self.assertNotIn(token, raw.decode("utf-8"))

    def test_vacant_report_confirm_presence_keeps_desk(self) -> None:
        t0 = datetime(2026, 12, 2, 9, 0, 0, tzinfo=timezone.utc)
        _, token = db.checkin_desk("RL-21", 120, db_path=self.db_path, now=t0)

        t1 = t0 + timedelta(minutes=20)
        desk = db.report_vacant("RL-21", db_path=self.db_path, now=t1)
        self.assertEqual(desk["status"], "occupied")
        self.assertTrue(desk["report_pending"])
        self.assertEqual(desk["report_remaining_seconds"], 30 * 60)
        self.assertEqual(desk["report_deadline"], "2026-12-02T09:50:00Z")

        state = db.get_state(db_path=self.db_path, now=t1)
        self.assertEqual(state["summary"]["reported_desks"], 1)
        self.assertNotIn("session_token", state["desks"][0])

        # Only the occupant's token can confirm
        with self.assertRaises(db.ForbiddenError):
            db.confirm_presence("RL-21", "wrong", db_path=self.db_path, now=t1)
        # The occupant cannot renew to dodge the report; must confirm instead
        with self.assertRaises(db.ConflictError):
            db.checkin_desk("RL-21", 60, db_path=self.db_path, now=t1, session_token=token)

        status = db.session_status(token, db_path=self.db_path, now=t1)
        self.assertEqual(status["state"], "reported")
        self.assertEqual(status["desk_id"], "RL-21")

        t2 = t1 + timedelta(minutes=29)
        desk = db.confirm_presence("RL-21", token, db_path=self.db_path, now=t2)
        self.assertEqual(desk["status"], "occupied")
        self.assertFalse(desk["report_pending"])

        # Past the old deadline the desk stays with its occupant
        state = db.get_state(db_path=self.db_path, now=t0 + timedelta(minutes=60))
        rl21 = next(d for d in state["desks"] if d["id"] == "RL-21")
        self.assertEqual(rl21["status"], "occupied")
        self.assertEqual(state["report_metrics"]["vacant_report"], 1)
        self.assertEqual(state["report_metrics"]["presence_confirmed"], 1)
        self.assertEqual(state["report_metrics"]["report_timeout"], 0)

    def test_vacant_report_timeout_releases_desk_and_applies_cooldown(self) -> None:
        t0 = datetime(2026, 12, 2, 9, 0, 0, tzinfo=timezone.utc)
        _, token = db.checkin_desk("RL-24", 180, db_path=self.db_path, now=t0)
        db.report_vacant("RL-24", db_path=self.db_path, now=t0 + timedelta(minutes=40))

        # One second before the deadline: still held for the occupant
        t_before = t0 + timedelta(minutes=70) - timedelta(seconds=1)
        state = db.get_state(db_path=self.db_path, now=t_before)
        self.assertEqual(state["desks"][3]["status"], "occupied")

        t_deadline = t0 + timedelta(minutes=70)
        state = db.get_state(db_path=self.db_path, now=t_deadline)
        rl24 = next(d for d in state["desks"] if d["id"] == "RL-24")
        self.assertEqual(rl24["status"], "available")
        self.assertFalse(rl24["report_pending"])
        self.assertEqual(state["report_metrics"]["report_timeout"], 1)
        logs = db.get_logs(db_path=self.db_path, now=t_deadline)
        self.assertEqual(logs[0]["event_type"], "report_timeout")

        # The same device gets a 60-minute check-in cooldown on any desk
        status = db.session_status(token, db_path=self.db_path, now=t_deadline)
        self.assertEqual(status["state"], "ended_by_report")
        self.assertEqual(status["cooldown_until"], "2026-12-02T11:10:00Z")
        with self.assertRaises(db.CooldownError):
            db.checkin_desk(
                "RL-22", 60, db_path=self.db_path,
                now=t_deadline + timedelta(minutes=5), session_token=token,
            )
        # Another device can take the freed desk straight away
        db.checkin_desk("RL-24", 60, db_path=self.db_path, now=t_deadline)

        # After the cooldown the device can check in again and the hash is purged
        t_after = t_deadline + timedelta(minutes=60)
        desk, _ = db.checkin_desk(
            "RL-22", 60, db_path=self.db_path, now=t_after, session_token=token
        )
        self.assertEqual(desk["status"], "occupied")
        self.assertEqual(
            db.session_status(token, db_path=self.db_path, now=t_after)["state"], "ended"
        )

    def test_vacant_report_rejections_over_http(self) -> None:
        # Report on an available desk
        status, _, _ = self._request("POST", "/api/desks/RL-22/report", {})
        self.assertEqual(status, 409)
        status, _, _ = self._request("POST", "/api/desks/RL-99/report", {})
        self.assertEqual(status, 404)

        # 30-minute session: report would outlast it, so it is rejected
        self._request("POST", "/api/desks/RL-22/checkin", {"duration_minutes": 30})
        status, _, raw = self._request("POST", "/api/desks/RL-22/report", {})
        self.assertEqual(status, 409)
        self.assertIn("automatically", json.loads(raw.decode("utf-8"))["error"])

        status, _, raw = self._request(
            "POST", "/api/desks/RL-23/checkin", {"duration_minutes": 90}
        )
        token = json.loads(raw.decode("utf-8"))["session_token"]
        # The occupant cannot report their own desk
        status, _, _ = self._request(
            "POST", "/api/desks/RL-23/report", {"session_token": token}
        )
        self.assertEqual(status, 409)
        status, _, raw = self._request("POST", "/api/desks/RL-23/report", {})
        self.assertEqual(status, 200)
        self.assertTrue(json.loads(raw.decode("utf-8"))["desk"]["report_pending"])
        # A second report while one is open is rejected
        status, _, _ = self._request("POST", "/api/desks/RL-23/report", {})
        self.assertEqual(status, 409)

        # Session status travels in the POST body
        status, _, raw = self._request(
            "POST", "/api/session/status", {"session_token": token}
        )
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(raw.decode("utf-8"))["session"]["state"], "reported")
        status, _, _ = self._request("POST", "/api/session/status", {})
        self.assertEqual(status, 400)

        # Confirm over HTTP
        status, _, _ = self._request("POST", "/api/desks/RL-23/confirm", {})
        self.assertEqual(status, 403)
        status, _, raw = self._request(
            "POST", "/api/desks/RL-23/confirm", {"session_token": token}
        )
        self.assertEqual(status, 200)
        self.assertFalse(json.loads(raw.decode("utf-8"))["desk"]["report_pending"])

        status, _, raw = self._request("GET", "/api/state")
        metrics = json.loads(raw.decode("utf-8"))["report_metrics"]
        self.assertEqual(metrics["vacant_report"], 1)
        self.assertEqual(metrics["report_rejected"], 2)  # expiring_soon + already_reported
        self.assertEqual(metrics["presence_confirmed"], 1)

    def test_one_active_desk_per_device(self) -> None:
        t0 = datetime(2026, 12, 4, 9, 0, 0, tzinfo=timezone.utc)
        _, token = db.checkin_desk("RL-21", 60, db_path=self.db_path, now=t0)
        # Same device cannot take a second desk while the first is active
        with self.assertRaises(db.ConflictError):
            db.checkin_desk("RL-22", 60, db_path=self.db_path, now=t0, session_token=token)
        state = db.get_state(db_path=self.db_path, now=t0)
        self.assertEqual(state["desks"][1]["status"], "available")
        # Over HTTP it is a 409
        status, _, _ = self._request(
            "POST", "/api/desks/RL-22/checkin", {"duration_minutes": 60, "session_token": token}
        )
        self.assertEqual(status, 409)
        # Still blocked while the first desk has an open vacant report
        db.report_vacant("RL-21", db_path=self.db_path, now=t0 + timedelta(minutes=5))
        with self.assertRaises(db.ConflictError):
            db.checkin_desk(
                "RL-22", 60, db_path=self.db_path,
                now=t0 + timedelta(minutes=6), session_token=token,
            )
        # After checking out, the device can take another desk
        db.checkout_desk("RL-21", db_path=self.db_path, now=t0 + timedelta(minutes=7), session_token=token)
        desk, _ = db.checkin_desk(
            "RL-22", 60, db_path=self.db_path,
            now=t0 + timedelta(minutes=8), session_token=token,
        )
        self.assertEqual(desk["status"], "occupied")

    def test_report_timings_env_override(self) -> None:
        self.assertEqual(db._minutes_from_env("STUDYSPOT_TEST_UNSET_VAR", 30), 30)
        os.environ["STUDYSPOT_TEST_TIMING"] = "2"
        os.environ["STUDYSPOT_TEST_BAD"] = "abc"
        os.environ["STUDYSPOT_TEST_ZERO"] = "0"
        try:
            self.assertEqual(db._minutes_from_env("STUDYSPOT_TEST_TIMING", 30), 2)
            self.assertEqual(db._minutes_from_env("STUDYSPOT_TEST_BAD", 30), 30)
            self.assertEqual(db._minutes_from_env("STUDYSPOT_TEST_ZERO", 60), 60)
        finally:
            for k in ("STUDYSPOT_TEST_TIMING", "STUDYSPOT_TEST_BAD", "STUDYSPOT_TEST_ZERO"):
                os.environ.pop(k, None)

    def test_admin_reset_requires_key_and_releases_desks(self) -> None:
        status, _, raw = self._request("POST", "/api/desks/RL-21/checkin", {"duration_minutes": 60})
        token = json.loads(raw.decode("utf-8"))["session_token"]
        self._request("POST", "/api/desks/RL-22/checkin", {"duration_minutes": 45})

        os.environ.pop("STUDYSPOT_ADMIN_KEY", None)
        status, _, _ = self._request("POST", "/api/admin/reset-desks", {"admin_key": "x"})
        self.assertEqual(status, 503)  # not configured

        os.environ["STUDYSPOT_ADMIN_KEY"] = "team-test-key-123456"
        try:
            for bad in ({}, {"admin_key": "wrong-key-000000"}, {"admin_key": 123}):
                status, _, _ = self._request("POST", "/api/admin/reset-desks", bad)
                self.assertEqual(status, 403)
            status, _, raw = self._request(
                "POST", "/api/admin/reset-desks", {"admin_key": "team-test-key-123456"}
            )
            self.assertEqual(status, 200)
            res = json.loads(raw.decode("utf-8"))
            self.assertEqual(res["released_desks"], ["RL-21", "RL-22"])
        finally:
            os.environ.pop("STUDYSPOT_ADMIN_KEY", None)

        status, _, raw = self._request("GET", "/api/state")
        state = json.loads(raw.decode("utf-8"))
        self.assertTrue(all(d["status"] == "available" for d in state["desks"]))
        status, _, raw = self._request("GET", "/api/logs")
        logs = json.loads(raw.decode("utf-8"))["logs"]
        self.assertEqual({l["event_type"] for l in logs[:2]}, {"admin_reset"})
        self.assertNotIn("team-test-key", raw.decode("utf-8"))
        # The old token no longer owns anything
        status, _, _ = self._request(
            "POST", "/api/desks/RL-21/checkout", {"session_token": token}
        )
        self.assertEqual(status, 409)

    def test_admin_reset_clears_cooldowns(self) -> None:
        t0 = datetime(2026, 12, 4, 9, 0, 0, tzinfo=timezone.utc)
        _, token = db.checkin_desk("RL-23", 120, db_path=self.db_path, now=t0)
        db.report_vacant("RL-23", db_path=self.db_path, now=t0 + timedelta(minutes=40))
        t1 = t0 + timedelta(minutes=71)
        self.assertEqual(db.session_status(token, db_path=self.db_path, now=t1)["state"], "ended_by_report")
        res = db.admin_reset(db_path=self.db_path, now=t1)
        self.assertEqual(res, {"released_desks": [], "cooldowns_cleared": 1})
        desk, _ = db.checkin_desk("RL-23", 60, db_path=self.db_path, now=t1, session_token=token)
        self.assertEqual(desk["status"], "occupied")

    def test_migration_adds_report_columns_to_existing_db(self) -> None:
        import sqlite3

        legacy = os.path.join(self.tmpdir.name, "legacy.db")
        conn = sqlite3.connect(legacy)
        conn.executescript(
            """
            CREATE TABLE desks (
                id TEXT PRIMARY KEY, label TEXT NOT NULL, zone TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'available', checked_in_at TEXT NULL,
                expires_at TEXT NULL, duration_minutes INTEGER NULL,
                session_token TEXT NULL, has_outlet INTEGER NOT NULL DEFAULT 0,
                outlet_reachability TEXT NOT NULL DEFAULT 'none',
                outlet_note TEXT NOT NULL DEFAULT '',
                wheelchair_accessible INTEGER NOT NULL DEFAULT 0,
                verification_status TEXT NOT NULL DEFAULT 'pending_audit',
                verified_by TEXT NOT NULL DEFAULT '', verified_at TEXT NULL,
                pos_x REAL NOT NULL, pos_z REAL NOT NULL
            );
            INSERT INTO desks (id, label, zone, status, checked_in_at, expires_at,
                duration_minutes, session_token, pos_x, pos_z)
            VALUES ('RL-21', 'Seat 21', 'M-03', 'occupied', '2026-12-02T09:00:00Z',
                '2026-12-02T11:00:00Z', 120, 'legacy-token', 0, 0);
            """
        )
        conn.commit()
        conn.close()

        db.init_db(legacy)
        t = datetime(2026, 12, 2, 9, 30, 0, tzinfo=timezone.utc)
        state = db.get_state(db_path=legacy, now=t)
        rl21 = next(d for d in state["desks"] if d["id"] == "RL-21")
        # Existing session survives the migration and can be reported
        self.assertEqual(rl21["status"], "occupied")
        self.assertFalse(rl21["report_pending"])
        desk = db.report_vacant("RL-21", db_path=legacy, now=t)
        self.assertTrue(desk["report_pending"])

    def test_audit_verify_desk_and_facility(self) -> None:
        # Verify a desk (RL-24 designated accessible seat)
        status, _, raw = self._request(
            "POST",
            "/api/audit/verify",
            {
                "item_type": "desk",
                "id": "RL-24",
                "verification_status": "verified",
                "has_outlet": True,
                "outlet_reachability": "accessible",
                "wheelchair_accessible": True,
                "notes": "Verified on-site: Table M-03 Seat 24 knee clearance 74 cm, power strip P-05 accessible.",
                "verified_by": "Tuna & Eylul",
            },
        )
        self.assertEqual(status, 200)
        desk_item = json.loads(raw.decode("utf-8"))["item"]
        self.assertEqual(desk_item["verification_status"], "verified")
        self.assertTrue(desk_item["has_outlet"])
        self.assertEqual(desk_item["outlet_reachability"], "accessible")
        self.assertTrue(desk_item["wheelchair_accessible"])
        self.assertEqual(desk_item["verified_by"], "Tuna & Eylul")
        self.assertIsNotNone(desk_item["verified_at"])

        # Verify a facility
        status, _, raw = self._request(
            "POST",
            "/api/audit/verify",
            {
                "item_type": "facility",
                "id": "FAC-RMP-1",
                "verification_status": "verified",
                "accessible": True,
                "notes": "Verified on-site: ramp slope 1:12 with dual handrails.",
                "verified_by": "Emre Can",
            },
        )
        self.assertEqual(status, 200)
        fac_item = json.loads(raw.decode("utf-8"))["item"]
        self.assertEqual(fac_item["verification_status"], "verified")
        self.assertEqual(fac_item["verified_by"], "Emre Can")
        self.assertIsNotNone(fac_item["verified_at"])

        # Summary reflects 2 verified items
        _, _, state_raw = self._request("GET", "/api/state")
        state = json.loads(state_raw.decode("utf-8"))
        self.assertEqual(state["summary"]["verified_items"], 2)

        # Audit log recorded
        _, _, logs_raw = self._request("GET", "/api/logs")
        logs = json.loads(logs_raw.decode("utf-8"))["logs"]
        self.assertEqual(logs[0]["event_type"], "audit_update")
        self.assertEqual(logs[0]["item_id"], "FAC-RMP-1")

    def test_html_routes_static_mime_and_path_traversal_rejection(self) -> None:
        for route in ("/", "/desk/RL-21", "/desk/RL-24"):
            status, headers, body = self._request("GET", route)
            self.assertEqual(status, 200)
            self.assertIn("text/html", headers["content-type"])
            self.assertIn(b"StudySpot", body)

        # Static MIME types
        expected_mimes = [
            ("/static/styles.css", "text/css"),
            ("/static/app.js", "application/javascript"),
            ("/static/icon.svg", "image/svg+xml"),
        ]
        for path, expected_mime in expected_mimes:
            status, headers, _ = self._request("GET", path)
            self.assertEqual(status, 200)
            self.assertIn(expected_mime, headers["content-type"])

        # Path traversal attempts must be rejected with 403 or 404
        for bad_path in (
            "/static/../db.py",
            "/static/%2e%2e/db.py",
            "/static/..%2fdb.py",
            "/static/sub/../../db.py",
        ):
            status, _, body = self._request("GET", bad_path)
            self.assertIn(status, (403, 404), f"Traversal not blocked for {bad_path}")
            self.assertNotIn(b"secret outside static", body)

    def test_env_var_db_override(self) -> None:
        old_val = os.environ.get("STUDYSPOT_DB")
        custom_db = os.path.join(self.tmpdir.name, "env_override.db")
        try:
            os.environ["STUDYSPOT_DB"] = custom_db
            self.assertEqual(db.resolve_db_path(), custom_db)
            state = db.get_state()
            self.assertEqual(len(state["desks"]), 4)
            self.assertTrue(os.path.isfile(custom_db))
        finally:
            if old_val is None:
                os.environ.pop("STUDYSPOT_DB", None)
            else:
                os.environ["STUDYSPOT_DB"] = old_val


if __name__ == "__main__":
    unittest.main()
