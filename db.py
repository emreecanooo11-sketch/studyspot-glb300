"""SQLite persistence and deterministic auto-expiration for StudySpot GLB300."""

from __future__ import annotations

import hashlib
import os
import secrets
import sqlite3
import threading
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional, Tuple, Union

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_DB_PATH = os.path.join(BASE_DIR, "studyspot.db")

# 30 min to 3 h in 15-minute steps: 30, 45, 60, 75, ..., 180
ALLOWED_DURATIONS = tuple(range(30, 181, 15))
ALLOWED_CHECKOUT_REASONS = ("user_checkout",)

# Vacant-desk report flow (Week 3 report plan, implemented 2 Dec 2026):
# a report does NOT free the desk immediately. The occupant gets
# REPORT_GRACE_MINUTES to confirm presence ("I'm here") from the device that
# checked in. If nobody confirms, the desk is released and that session's
# device gets a soft check-in cooldown. There are no user accounts, so the
# cooldown is keyed on a SHA-256 hash of the expired session token and is
# trivially bypassable (e.g. private browsing); this is documented, not hidden.
def _minutes_from_env(name: str, default: int) -> int:
    # Optional override for field tests (e.g. 2 minutes); production keeps the defaults.
    try:
        value = int(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default
    return value if value >= 1 else default


REPORT_GRACE_MINUTES = _minutes_from_env("STUDYSPOT_REPORT_GRACE_MINUTES", 30)
DEVICE_COOLDOWN_MINUTES = _minutes_from_env("STUDYSPOT_DEVICE_COOLDOWN_MINUTES", 60)
REPORT_LOG_EVENTS = (
    "vacant_report",
    "presence_confirmed",
    "report_timeout",
    "report_rejected",
)
ALLOWED_OUTLET_REACHABILITY = ("accessible", "difficult", "none")
ALLOWED_VERIFICATION_STATUSES = ("pending_audit", "verified")

PILOT_INFO: Dict[str, Any] = {
    "name": "Rectorate Library – Table M-03 East Side (Seats 21–24)",
    "campus": "Abdullah Gül University (AGÜ) – Sümer Campus",
    "desk_cap": 4,
    "assigned_table": "M-03",
    "assigned_seats": ["RL-21", "RL-22", "RL-23", "RL-24"],
    "accessible_seat": "RL-24",
    "power_strips": ["P-05", "P-06"],
    "permission_status": "Assigned Pilot Area: Table M-03 East Side (Seats 21–24; Seat 24 Accessible)",
    "is_prototype_placeholder": False,
}

SEED_DESKS: List[Dict[str, Any]] = [
    {
        "id": "RL-21",
        "label": "Seat 21 (Table M-03)",
        "zone": "Rectorate Library – Table M-03 East Side (North/Window End · Power Strip P-06)",
        "has_outlet": 1,
        "outlet_reachability": "accessible",
        "outlet_note": "Tabletop power strip P-06 (5-socket strip on Table M-03 center spine). Pending on-site verification of live socket functionality and reach distance.",
        "wheelchair_accessible": 0,
        "pos_x": 4.65,
        "pos_z": -2.4,
    },
    {
        "id": "RL-22",
        "label": "Seat 22 (Table M-03)",
        "zone": "Rectorate Library – Table M-03 East Side (Upper-Mid · Power Strip P-06)",
        "has_outlet": 1,
        "outlet_reachability": "accessible",
        "outlet_note": "Tabletop power strip P-06 (5-socket strip on Table M-03 center spine). Pending on-site verification of live socket functionality and reach distance.",
        "wheelchair_accessible": 0,
        "pos_x": 4.65,
        "pos_z": -1.05,
    },
    {
        "id": "RL-23",
        "label": "Seat 23 (Table M-03)",
        "zone": "Rectorate Library – Table M-03 East Side (Lower-Mid · Power Strip P-05)",
        "has_outlet": 1,
        "outlet_reachability": "accessible",
        "outlet_note": "Tabletop power strip P-05 (5-socket strip on Table M-03 center spine). Pending on-site verification of live socket functionality and reach distance.",
        "wheelchair_accessible": 0,
        "pos_x": 4.65,
        "pos_z": 0.3,
    },
    {
        "id": "RL-24",
        "label": "Seat 24 — Accessible Area (Table M-03)",
        "zone": "Rectorate Library – Table M-03 East Side (South/Entrance End · Designated Accessible Area · Power Strip P-05)",
        "has_outlet": 1,
        "outlet_reachability": "accessible",
        "outlet_note": "Designated accessible area (Engelliler için ayrılmış bölge) nearest Study Area Entrance; tabletop power strip P-05 on Table M-03. Pending on-site verification of knee clearance (>=70 cm), turning radius, and outlet reach.",
        "wheelchair_accessible": 1,
        "pos_x": 4.65,
        "pos_z": 1.65,
    },
]

SEED_FACILITIES: List[Dict[str, Any]] = [
    {
        "id": "FAC-ENT-1",
        "type": "entrance",
        "name": "Study Area Entrance (Step-Free)",
        "building": "Rectorate Library (AGÜ Sümer Campus)",
        "accessible": 1,
        "notes": "Pending on-site verification in Rectorate Library (Table M-03 pilot): confirm clear doorway width, threshold height, and entry assist at the Study Area Entrance.",
        "pos_x": -6.6,
        "pos_z": 4.1,
    },
    {
        "id": "FAC-RMP-1",
        "type": "ramp",
        "name": "Entrance Ramp",
        "building": "Rectorate Library (AGÜ Sümer Campus)",
        "accessible": 1,
        "notes": "Pending on-site verification in Rectorate Library (Table M-03 pilot): confirm ramp slope gradient, handrails, and non-slip surface along Circulation Area approach.",
        "pos_x": -3.8,
        "pos_z": 4.1,
    },
    {
        "id": "FAC-ELV-1",
        "type": "elevator",
        "name": "Elevator",
        "building": "Rectorate Library (AGÜ Sümer Campus)",
        "accessible": 1,
        "notes": "Pending on-site verification in Rectorate Library (Table M-03 pilot): confirm elevator cabin dimensions, tactile buttons, and service status.",
        "pos_x": -4.6,
        "pos_z": 3.4,
    },
    {
        "id": "FAC-WC-1",
        "type": "restroom",
        "name": "Accessible Restroom",
        "building": "Rectorate Library (AGÜ Sümer Campus)",
        "accessible": 1,
        "notes": "Pending on-site verification in Rectorate Library (Table M-03 pilot): confirm turning radius, grab bars, and accessible signage.",
        "pos_x": 10.1,
        "pos_z": 8.9,
    },
    {
        "id": "FAC-PTH-1",
        "type": "pathway",
        "name": "Step-Free Pathway to M-03 / Seat 24",
        "building": "Rectorate Library (AGÜ Sümer Campus)",
        "accessible": 1,
        "notes": "Pending on-site verification in Rectorate Library (Table M-03 pilot): confirm unobstructed >=90 cm step-free corridor from Study Area Entrance through Circulation Area to Seat 24 (RL-24) on Table M-03 East Side.",
        "pos_x": 2.6,
        "pos_z": 3.2,
    },
]

_DB_LOCK = threading.RLock()


class ValidationError(ValueError):
    """Raised when client input fails validation."""


class NotFoundError(LookupError):
    """Raised when a requested desk or facility does not exist."""


class ConflictError(RuntimeError):
    """Raised when an action does not fit the desk's current state (HTTP 409)."""


class ForbiddenError(PermissionError):
    """Raised when the caller does not hold the desk's session token (HTTP 403)."""


class CooldownError(RuntimeError):
    """Raised when this device's last session ended by an unanswered report (HTTP 429)."""

    def __init__(self, message: str, cooldown_until: str) -> None:
        super().__init__(message)
        self.cooldown_until = cooldown_until


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _clean_token(value: Any) -> Optional[str]:
    if value is None or value == "":
        return None
    if not isinstance(value, str) or len(value) > 128:
        raise ValidationError("session_token must be a string")
    return value


def resolve_db_path(db_path: Optional[str] = None) -> str:
    """Return the configured SQLite database file path."""
    if db_path:
        return db_path
    env_path = os.environ.get("STUDYSPOT_DB", "").strip()
    if env_path:
        return env_path
    return DEFAULT_DB_PATH


def normalize_now(now: Optional[Union[datetime, str, float, int]] = None) -> datetime:
    """Convert an optional timestamp input into a UTC-aware datetime."""
    if now is None:
        return datetime.now(timezone.utc)
    if isinstance(now, datetime):
        if now.tzinfo is None:
            return now.replace(tzinfo=timezone.utc)
        return now.astimezone(timezone.utc)
    if isinstance(now, (int, float)) and not isinstance(now, bool):
        return datetime.fromtimestamp(float(now), tz=timezone.utc)
    if isinstance(now, str):
        return parse_iso(now)
    raise ValueError(f"Unsupported now value: {now!r}")


def format_iso(dt: datetime) -> str:
    """Format a datetime as ISO-8601 UTC string ending with Z."""
    utc_dt = dt.astimezone(timezone.utc).replace(microsecond=0)
    return utc_dt.isoformat().replace("+00:00", "Z")


def parse_iso(value: str) -> datetime:
    """Parse an ISO-8601 timestamp string (including trailing Z) in Python 3.9+."""
    cleaned = value.strip()
    if cleaned.endswith("Z"):
        cleaned = cleaned[:-1] + "+00:00"
    dt = datetime.fromisoformat(cleaned)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _connect(db_path: Optional[str] = None) -> sqlite3.Connection:
    path = resolve_db_path(db_path)
    parent = os.path.dirname(os.path.abspath(path))
    if parent:
        os.makedirs(parent, exist_ok=True)
    conn = sqlite3.connect(path, timeout=10.0, isolation_level="IMMEDIATE")
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    return conn


def _ensure_schema_and_seed(conn: sqlite3.Connection) -> None:
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS desks (
            id TEXT PRIMARY KEY,
            label TEXT NOT NULL,
            zone TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'available',
            checked_in_at TEXT NULL,
            expires_at TEXT NULL,
            duration_minutes INTEGER NULL,
            session_token TEXT NULL,
            has_outlet INTEGER NOT NULL DEFAULT 0,
            outlet_reachability TEXT NOT NULL DEFAULT 'none',
            outlet_note TEXT NOT NULL DEFAULT '',
            wheelchair_accessible INTEGER NOT NULL DEFAULT 0,
            verification_status TEXT NOT NULL DEFAULT 'pending_audit',
            verified_by TEXT NOT NULL DEFAULT '',
            verified_at TEXT NULL,
            pos_x REAL NOT NULL,
            pos_z REAL NOT NULL
        );

        CREATE TABLE IF NOT EXISTS facilities (
            id TEXT PRIMARY KEY,
            type TEXT NOT NULL,
            name TEXT NOT NULL,
            building TEXT NOT NULL,
            accessible INTEGER NOT NULL DEFAULT 1,
            verification_status TEXT NOT NULL DEFAULT 'pending_audit',
            verified_by TEXT NOT NULL DEFAULT '',
            verified_at TEXT NULL,
            notes TEXT NOT NULL DEFAULT '',
            pos_x REAL NOT NULL,
            pos_z REAL NOT NULL
        );

        CREATE TABLE IF NOT EXISTS session_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            event_type TEXT NOT NULL,
            item_id TEXT NOT NULL,
            details TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS session_cooldowns (
            token_hash TEXT PRIMARY KEY,
            desk_id TEXT NOT NULL,
            reason TEXT NOT NULL,
            created_at TEXT NOT NULL,
            cooldown_until TEXT NOT NULL
        );
        """
    )

    # Non-destructive migration: add vacant-report columns to existing DBs.
    desk_columns = {row[1] for row in conn.execute("PRAGMA table_info(desks)")}
    for column in ("reported_at", "report_deadline"):
        if column not in desk_columns:
            conn.execute(f"ALTER TABLE desks ADD COLUMN {column} TEXT NULL")

    desk_count = conn.execute("SELECT COUNT(*) FROM desks").fetchone()[0]
    if desk_count == 0:
        for desk in SEED_DESKS:
            conn.execute(
                """
                INSERT INTO desks (
                    id, label, zone, status, checked_in_at, expires_at,
                    duration_minutes, session_token, has_outlet,
                    outlet_reachability, outlet_note, wheelchair_accessible,
                    verification_status, verified_by, verified_at, pos_x, pos_z
                ) VALUES (?, ?, ?, 'available', NULL, NULL, NULL, NULL, ?, ?, ?, ?, 'pending_audit', '', NULL, ?, ?)
                """,
                (
                    desk["id"],
                    desk["label"],
                    desk["zone"],
                    desk["has_outlet"],
                    desk["outlet_reachability"],
                    desk["outlet_note"],
                    desk["wheelchair_accessible"],
                    desk["pos_x"],
                    desk["pos_z"],
                ),
            )

    facility_count = conn.execute("SELECT COUNT(*) FROM facilities").fetchone()[0]
    if facility_count > 0:
        # Layout migration: the Study Area Entrance moved from the south-centre
        # opening to the west (left) side. Only touch rows still at the old spot.
        conn.execute(
            "UPDATE facilities SET pos_x = ?, pos_z = ? WHERE id = 'FAC-ENT-1' AND pos_x = -0.4 AND pos_z = 4.2",
            (-6.6, 4.1),
        )
        conn.execute(
            "UPDATE facilities SET pos_x = ? WHERE id = 'FAC-ELV-1' AND pos_x = -5.6 AND pos_z = 3.4",
            (-4.6,),
        )
        # WC-1 moved outdoors, beside (North of) the outdoor elevator on the East road
        # Earlier layout defaults for WC-1 (original indoor spot + two interim outdoor spots)
        conn.execute(
            "UPDATE facilities SET pos_x = ?, pos_z = ? WHERE id = 'FAC-WC-1' AND ("
            "(pos_x = 5.6 AND pos_z = 4.1) OR (pos_x = 8.6 AND pos_z = 10.2) OR (pos_x = 7.9 AND pos_z = 10.2))",
            (10.1, 8.9),
        )
    if facility_count == 0:
        for fac in SEED_FACILITIES:
            conn.execute(
                """
                INSERT INTO facilities (
                    id, type, name, building, accessible,
                    verification_status, verified_by, verified_at, notes,
                    pos_x, pos_z
                ) VALUES (?, ?, ?, ?, ?, 'pending_audit', '', NULL, ?, ?, ?)
                """,
                (
                    fac["id"],
                    fac["type"],
                    fac["name"],
                    fac["building"],
                    fac["accessible"],
                    fac["notes"],
                    fac["pos_x"],
                    fac["pos_z"],
                ),
            )


def _insert_log(
    conn: sqlite3.Connection,
    event_type: str,
    item_id: str,
    details: str,
    created_at_iso: str,
) -> None:
    conn.execute(
        """
        INSERT INTO session_logs (event_type, item_id, details, created_at)
        VALUES (?, ?, ?, ?)
        """,
        (event_type, item_id, details, created_at_iso),
    )


_RELEASE_DESK_SQL = """
    UPDATE desks
    SET status = 'available',
        checked_in_at = NULL,
        expires_at = NULL,
        duration_minutes = NULL,
        session_token = NULL,
        reported_at = NULL,
        report_deadline = NULL
    WHERE id = ?
"""


def _sweep_reports_conn(conn: sqlite3.Connection, now_dt: datetime) -> List[str]:
    """Release desks whose vacant-report window ended without a presence confirmation."""
    now_iso = format_iso(now_dt)
    conn.execute(
        "DELETE FROM session_cooldowns WHERE cooldown_until <= ?", (now_iso,)
    )
    rows = conn.execute(
        """
        SELECT id, session_token, report_deadline
        FROM desks
        WHERE status = 'occupied' AND report_deadline IS NOT NULL
        ORDER BY id ASC
        """
    ).fetchall()

    released: List[str] = []
    for row in rows:
        deadline_dt = parse_iso(row["report_deadline"])
        if deadline_dt > now_dt:
            continue
        desk_id = row["id"]
        conn.execute(_RELEASE_DESK_SQL, (desk_id,))
        cooldown_until = format_iso(
            deadline_dt + timedelta(minutes=DEVICE_COOLDOWN_MINUTES)
        )
        if row["session_token"] and cooldown_until > now_iso:
            conn.execute(
                """
                INSERT OR REPLACE INTO session_cooldowns
                    (token_hash, desk_id, reason, created_at, cooldown_until)
                VALUES (?, ?, 'report_timeout', ?, ?)
                """,
                (_hash_token(row["session_token"]), desk_id, now_iso, cooldown_until),
            )
        _insert_log(
            conn,
            "report_timeout",
            desk_id,
            f"No presence confirmation by {row['report_deadline']}; desk released, "
            f"device check-in cooldown until {cooldown_until}",
            now_iso,
        )
        released.append(desk_id)
    return released


def _sweep_expired_conn(conn: sqlite3.Connection, now_dt: datetime) -> List[str]:
    _sweep_reports_conn(conn, now_dt)
    now_iso = format_iso(now_dt)
    rows = conn.execute(
        """
        SELECT id, expires_at, duration_minutes
        FROM desks
        WHERE status = 'occupied' AND expires_at IS NOT NULL
        ORDER BY id ASC
        """
    ).fetchall()

    expired_ids: List[str] = []
    for row in rows:
        exp_dt = parse_iso(row["expires_at"])
        if exp_dt <= now_dt:
            desk_id = row["id"]
            conn.execute(_RELEASE_DESK_SQL, (desk_id,))
            _insert_log(
                conn,
                "auto_expired",
                desk_id,
                f"Session auto-expired at {now_iso} (scheduled expiry {row['expires_at']})",
                now_iso,
            )
            expired_ids.append(desk_id)
    return expired_ids


def _row_to_desk(row: sqlite3.Row, now_dt: datetime) -> Dict[str, Any]:
    remaining_seconds = 0
    if row["status"] == "occupied" and row["expires_at"]:
        exp_dt = parse_iso(row["expires_at"])
        remaining_seconds = max(0, int((exp_dt - now_dt).total_seconds()))

    report_deadline = row["report_deadline"] if row["status"] == "occupied" else None
    report_remaining_seconds = 0
    if report_deadline:
        report_remaining_seconds = max(
            0, int((parse_iso(report_deadline) - now_dt).total_seconds())
        )

    return {
        "id": row["id"],
        "label": row["label"],
        "zone": row["zone"],
        "status": row["status"],
        "checked_in_at": row["checked_in_at"],
        "expires_at": row["expires_at"],
        "duration_minutes": row["duration_minutes"],
        "remaining_seconds": remaining_seconds,
        "report_pending": bool(report_deadline),
        "reported_at": row["reported_at"] if report_deadline else None,
        "report_deadline": report_deadline,
        "report_remaining_seconds": report_remaining_seconds,
        "has_outlet": bool(row["has_outlet"]),
        "outlet_reachability": row["outlet_reachability"],
        "outlet_note": row["outlet_note"],
        "wheelchair_accessible": bool(row["wheelchair_accessible"]),
        "verification_status": row["verification_status"],
        "verified_by": row["verified_by"],
        "verified_at": row["verified_at"],
        "pos_3d": {"x": float(row["pos_x"]), "z": float(row["pos_z"])},
    }


def _row_to_facility(row: sqlite3.Row) -> Dict[str, Any]:
    return {
        "id": row["id"],
        "type": row["type"],
        "name": row["name"],
        "building": row["building"],
        "accessible": bool(row["accessible"]),
        "verification_status": row["verification_status"],
        "verified_by": row["verified_by"],
        "verified_at": row["verified_at"],
        "notes": row["notes"],
        "pos_3d": {"x": float(row["pos_x"]), "z": float(row["pos_z"])},
    }


def _row_to_log(row: sqlite3.Row) -> Dict[str, Any]:
    return {
        "id": row["id"],
        "event_type": row["event_type"],
        "item_id": row["item_id"],
        "details": row["details"],
        "created_at": row["created_at"],
    }


def init_db(db_path: Optional[str] = None) -> str:
    """Initialize SQLite schema and seed pilot data if empty."""
    resolved = resolve_db_path(db_path)
    with _DB_LOCK:
        with _connect(resolved) as conn:
            _ensure_schema_and_seed(conn)
            conn.commit()
    return resolved


def sweep_expired(
    db_path: Optional[str] = None,
    now: Optional[Union[datetime, str, float, int]] = None,
) -> List[str]:
    """Run auto-expiration sweep and return IDs of expired desks."""
    now_dt = normalize_now(now)
    with _DB_LOCK:
        with _connect(db_path) as conn:
            _ensure_schema_and_seed(conn)
            expired = _sweep_expired_conn(conn, now_dt)
            conn.commit()
            return expired


def get_state(
    db_path: Optional[str] = None,
    now: Optional[Union[datetime, str, float, int]] = None,
) -> Dict[str, Any]:
    """Sweep expired sessions and return full pilot state payload."""
    now_dt = normalize_now(now)
    now_iso = format_iso(now_dt)

    with _DB_LOCK:
        with _connect(db_path) as conn:
            _ensure_schema_and_seed(conn)
            _sweep_expired_conn(conn, now_dt)
            desk_rows = conn.execute("SELECT * FROM desks ORDER BY id ASC").fetchall()
            fac_rows = conn.execute("SELECT * FROM facilities ORDER BY id ASC").fetchall()
            metric_rows = conn.execute(
                f"""
                SELECT event_type, COUNT(*) AS n FROM session_logs
                WHERE event_type IN ({",".join("?" for _ in REPORT_LOG_EVENTS)})
                GROUP BY event_type
                """,
                REPORT_LOG_EVENTS,
            ).fetchall()
            conn.commit()

    report_metrics = {event: 0 for event in REPORT_LOG_EVENTS}
    for row in metric_rows:
        report_metrics[row["event_type"]] = int(row["n"])

    desks = [_row_to_desk(row, now_dt) for row in desk_rows]
    facilities = [_row_to_facility(row) for row in fac_rows]

    available_desks = sum(1 for d in desks if d["status"] == "available")
    occupied_desks = sum(1 for d in desks if d["status"] == "occupied")
    accessible_desks = sum(1 for d in desks if d["wheelchair_accessible"])
    outlet_desks = sum(1 for d in desks if d["has_outlet"])
    verified_items = sum(
        1 for item in desks + facilities if item["verification_status"] == "verified"
    )

    return {
        "server_time": now_iso,
        "pilot": dict(PILOT_INFO),
        "desks": desks,
        "facilities": facilities,
        "summary": {
            "total_desks": len(desks),
            "available_desks": available_desks,
            "occupied_desks": occupied_desks,
            "reported_desks": sum(1 for d in desks if d["report_pending"]),
            "accessible_desks": accessible_desks,
            "outlet_desks": outlet_desks,
            "verified_items": verified_items,
            "total_auditable_items": len(desks) + len(facilities),
        },
        "report_policy": {
            "grace_minutes": REPORT_GRACE_MINUTES,
            "device_cooldown_minutes": DEVICE_COOLDOWN_MINUTES,
        },
        # Counts of logged events only; they do not measure whether reports were true.
        "report_metrics": report_metrics,
    }


def _fetch_desk(conn: sqlite3.Connection, desk_id: str) -> sqlite3.Row:
    row = conn.execute("SELECT * FROM desks WHERE id = ?", (desk_id,)).fetchone()
    if row is None:
        conn.commit()
        raise NotFoundError(f"Unknown desk: {desk_id}")
    return row


def checkin_desk(
    desk_id: str,
    duration_minutes: Any = 60,
    db_path: Optional[str] = None,
    now: Optional[Union[datetime, str, float, int]] = None,
    session_token: Any = None,
) -> Tuple[Dict[str, Any], str]:
    """Check in to a desk for an allowed duration and return (desk, session_token).

    ``session_token`` is the caller's current or most recent token, if any. It is
    used to renew the caller's own session and to apply the device cooldown after
    an unanswered vacant report. An occupied desk cannot be taken over (409).
    """
    if isinstance(duration_minutes, bool) or not isinstance(duration_minutes, int):
        raise ValidationError(
            f"duration_minutes must be an integer in {ALLOWED_DURATIONS}"
        )
    duration = duration_minutes

    if duration not in ALLOWED_DURATIONS:
        raise ValidationError(
            f"duration_minutes must be one of {ALLOWED_DURATIONS}, got {duration}"
        )
    caller_token = _clean_token(session_token)

    now_dt = normalize_now(now)
    now_iso = format_iso(now_dt)
    expires_iso = format_iso(now_dt + timedelta(minutes=duration))

    with _DB_LOCK:
        with _connect(db_path) as conn:
            _ensure_schema_and_seed(conn)
            _sweep_expired_conn(conn, now_dt)
            existing = _fetch_desk(conn, desk_id)

            if caller_token:
                cooldown = conn.execute(
                    "SELECT cooldown_until FROM session_cooldowns WHERE token_hash = ? AND cooldown_until > ?",
                    (_hash_token(caller_token), now_iso),
                ).fetchone()
                if cooldown is not None:
                    conn.commit()
                    raise CooldownError(
                        "Your last session ended after an unanswered vacant report. "
                        f"Check-in from this device is paused until {cooldown['cooldown_until']}.",
                        cooldown["cooldown_until"],
                    )

            if caller_token:
                other = conn.execute(
                    "SELECT id FROM desks WHERE session_token = ? AND status = 'occupied' AND id != ?",
                    (caller_token, desk_id),
                ).fetchone()
                if other is not None:
                    conn.commit()
                    raise ConflictError(
                        f"This device already has an active session at {other['id']}. "
                        "Check out there first (one desk per device)."
                    )

            renewing = False
            if existing["status"] == "occupied":
                is_owner = bool(caller_token) and caller_token == existing["session_token"]
                if not is_owner:
                    conn.commit()
                    raise ConflictError(
                        f"Desk {desk_id} is checked in until {existing['expires_at']}. "
                        "If it is physically empty, use Report vacant."
                    )
                if existing["report_deadline"]:
                    conn.commit()
                    raise ConflictError(
                        "This desk was reported vacant. Confirm you are here from the "
                        "desk's QR page instead of checking in again."
                    )
                renewing = True

            token = caller_token if renewing else secrets.token_urlsafe(16)
            conn.execute(
                """
                UPDATE desks
                SET status = 'occupied',
                    checked_in_at = ?,
                    expires_at = ?,
                    duration_minutes = ?,
                    session_token = ?,
                    reported_at = NULL,
                    report_deadline = NULL
                WHERE id = ?
                """,
                (now_iso, expires_iso, duration, token, desk_id),
            )
            _insert_log(
                conn,
                "checkin_renewed" if renewing else "checkin",
                desk_id,
                f"{'Renewed' if renewing else 'Checked in'} for {duration} min (expires {expires_iso})",
                now_iso,
            )
            updated = _fetch_desk(conn, desk_id)
            conn.commit()

    return _row_to_desk(updated, now_dt), token


def checkout_desk(
    desk_id: str,
    reason: Any = "user_checkout",
    db_path: Optional[str] = None,
    now: Optional[Union[datetime, str, float, int]] = None,
    session_token: Any = None,
) -> Dict[str, Any]:
    """Release the caller's own desk. Requires the session token from check-in."""
    if reason is None or reason == "":
        clean_reason = "user_checkout"
    elif reason == "vacant_report":
        raise ValidationError(
            "Vacant reports no longer release a desk directly; "
            "use POST /api/desks/<id>/report"
        )
    elif isinstance(reason, str) and reason in ALLOWED_CHECKOUT_REASONS:
        clean_reason = reason
    else:
        raise ValidationError(
            f"reason must be one of {ALLOWED_CHECKOUT_REASONS}, got {reason!r}"
        )
    caller_token = _clean_token(session_token)

    now_dt = normalize_now(now)
    now_iso = format_iso(now_dt)

    with _DB_LOCK:
        with _connect(db_path) as conn:
            _ensure_schema_and_seed(conn)
            _sweep_expired_conn(conn, now_dt)
            existing = _fetch_desk(conn, desk_id)

            if existing["status"] != "occupied":
                conn.commit()
                raise ConflictError(f"Desk {desk_id} is not checked in")
            if not caller_token or caller_token != existing["session_token"]:
                conn.commit()
                raise ForbiddenError(
                    "Only the device that checked in can check out. "
                    "If the desk is empty, use Report vacant."
                )

            had_report = bool(existing["report_deadline"])
            conn.execute(_RELEASE_DESK_SQL, (desk_id,))
            _insert_log(
                conn,
                clean_reason,
                desk_id,
                "Desk released by its occupant"
                + (" during an open vacant report" if had_report else ""),
                now_iso,
            )
            updated = _fetch_desk(conn, desk_id)
            conn.commit()

    return _row_to_desk(updated, now_dt)


def report_vacant(
    desk_id: str,
    db_path: Optional[str] = None,
    now: Optional[Union[datetime, str, float, int]] = None,
    session_token: Any = None,
) -> Dict[str, Any]:
    """Open a vacant report: the occupant gets REPORT_GRACE_MINUTES to confirm presence."""
    caller_token = _clean_token(session_token)
    now_dt = normalize_now(now)
    now_iso = format_iso(now_dt)

    with _DB_LOCK:
        with _connect(db_path) as conn:
            _ensure_schema_and_seed(conn)
            _sweep_expired_conn(conn, now_dt)
            existing = _fetch_desk(conn, desk_id)

            def reject(code: str, message: str) -> None:
                _insert_log(conn, "report_rejected", desk_id, f"{code}: {message}", now_iso)
                conn.commit()
                raise ConflictError(message)

            if existing["status"] != "occupied":
                conn.commit()
                raise ConflictError(f"Desk {desk_id} is already shown as available")
            if caller_token and caller_token == existing["session_token"]:
                conn.commit()
                raise ConflictError("This is your own session; use Check out instead")
            if existing["report_deadline"]:
                reject(
                    "already_reported",
                    f"Desk {desk_id} was already reported; the occupant has until "
                    f"{existing['report_deadline']} to confirm.",
                )
            remaining = (parse_iso(existing["expires_at"]) - now_dt).total_seconds()
            if remaining <= REPORT_GRACE_MINUTES * 60:
                minutes_left = max(1, int(remaining // 60))
                reject(
                    "expiring_soon",
                    f"Desk {desk_id} is released automatically in about {minutes_left} min, "
                    "so a report is not needed.",
                )

            deadline_iso = format_iso(now_dt + timedelta(minutes=REPORT_GRACE_MINUTES))
            conn.execute(
                "UPDATE desks SET reported_at = ?, report_deadline = ? WHERE id = ?",
                (now_iso, deadline_iso, desk_id),
            )
            _insert_log(
                conn,
                "vacant_report",
                desk_id,
                f"Reported vacant; occupant can confirm presence until {deadline_iso}",
                now_iso,
            )
            updated = _fetch_desk(conn, desk_id)
            conn.commit()

    return _row_to_desk(updated, now_dt)


def confirm_presence(
    desk_id: str,
    session_token: Any,
    db_path: Optional[str] = None,
    now: Optional[Union[datetime, str, float, int]] = None,
) -> Dict[str, Any]:
    """Close an open vacant report as the occupant ("I'm here")."""
    caller_token = _clean_token(session_token)
    now_dt = normalize_now(now)
    now_iso = format_iso(now_dt)

    with _DB_LOCK:
        with _connect(db_path) as conn:
            _ensure_schema_and_seed(conn)
            _sweep_expired_conn(conn, now_dt)
            existing = _fetch_desk(conn, desk_id)

            if existing["status"] != "occupied":
                conn.commit()
                raise ConflictError(
                    f"Desk {desk_id} is no longer checked in (the report window may have ended)"
                )
            if not caller_token or caller_token != existing["session_token"]:
                conn.commit()
                raise ForbiddenError("Only the device that checked in can confirm presence")
            if not existing["report_deadline"]:
                conn.commit()
                raise ConflictError(f"There is no open vacant report for desk {desk_id}")

            conn.execute(
                "UPDATE desks SET reported_at = NULL, report_deadline = NULL WHERE id = ?",
                (desk_id,),
            )
            _insert_log(
                conn,
                "presence_confirmed",
                desk_id,
                f"Occupant confirmed presence (report opened {existing['reported_at']})",
                now_iso,
            )
            updated = _fetch_desk(conn, desk_id)
            conn.commit()

    return _row_to_desk(updated, now_dt)


def admin_reset(
    db_path: Optional[str] = None,
    now: Optional[Union[datetime, str, float, int]] = None,
) -> Dict[str, Any]:
    """Team tool: release every checked-in desk and clear device cooldowns.

    Meant for clearing test sessions during the pilot. Every released desk is
    logged as ``admin_reset`` so the audit trail shows what happened.
    """
    now_dt = normalize_now(now)
    now_iso = format_iso(now_dt)

    with _DB_LOCK:
        with _connect(db_path) as conn:
            _ensure_schema_and_seed(conn)
            _sweep_expired_conn(conn, now_dt)
            rows = conn.execute(
                "SELECT id FROM desks WHERE status = 'occupied' ORDER BY id ASC"
            ).fetchall()
            released = [row["id"] for row in rows]
            for desk_id in released:
                conn.execute(_RELEASE_DESK_SQL, (desk_id,))
                _insert_log(
                    conn, "admin_reset", desk_id, "Desk released by the project team (reset)", now_iso
                )
            cleared = conn.execute("DELETE FROM session_cooldowns").rowcount or 0
            if cleared:
                _insert_log(
                    conn, "admin_reset", "ALL",
                    f"Cleared {cleared} device check-in cooldown(s)", now_iso,
                )
            conn.commit()

    return {"released_desks": released, "cooldowns_cleared": int(cleared)}


def session_status(
    session_token: Any,
    db_path: Optional[str] = None,
    now: Optional[Union[datetime, str, float, int]] = None,
) -> Dict[str, Any]:
    """Tell the device holding a token what happened to its session."""
    caller_token = _clean_token(session_token)
    if not caller_token:
        raise ValidationError("session_token is required")
    now_dt = normalize_now(now)
    now_iso = format_iso(now_dt)

    with _DB_LOCK:
        with _connect(db_path) as conn:
            _ensure_schema_and_seed(conn)
            _sweep_expired_conn(conn, now_dt)
            row = conn.execute(
                "SELECT * FROM desks WHERE session_token = ?", (caller_token,)
            ).fetchone()
            cooldown = conn.execute(
                "SELECT desk_id, cooldown_until FROM session_cooldowns WHERE token_hash = ? AND cooldown_until > ?",
                (_hash_token(caller_token), now_iso),
            ).fetchone()
            conn.commit()

    if row is not None and row["status"] == "occupied":
        desk = _row_to_desk(row, now_dt)
        return {
            "state": "reported" if desk["report_pending"] else "active",
            "desk_id": desk["id"],
            "expires_at": desk["expires_at"],
            "report_deadline": desk["report_deadline"],
            "report_remaining_seconds": desk["report_remaining_seconds"],
        }
    if cooldown is not None:
        return {
            "state": "ended_by_report",
            "desk_id": cooldown["desk_id"],
            "cooldown_until": cooldown["cooldown_until"],
        }
    return {"state": "ended"}


def _require_bool(value: Any, field_name: str) -> bool:
    if not isinstance(value, bool):
        raise ValidationError(f"{field_name} must be a boolean")
    return value


def verify_audit(
    payload: Dict[str, Any],
    db_path: Optional[str] = None,
    now: Optional[Union[datetime, str, float, int]] = None,
) -> Dict[str, Any]:
    """Update field audit metadata for a desk or facility and log audit_update."""
    if not isinstance(payload, dict):
        raise ValidationError("Payload must be a JSON object")

    item_type = payload.get("item_type")
    item_id = payload.get("id")
    if item_type not in ("desk", "facility"):
        raise ValidationError("item_type must be 'desk' or 'facility'")
    if not isinstance(item_id, str) or not item_id.strip():
        raise ValidationError("id must be a non-empty string")
    item_id = item_id.strip()

    now_dt = normalize_now(now)
    now_iso = format_iso(now_dt)

    with _DB_LOCK:
        with _connect(db_path) as conn:
            _ensure_schema_and_seed(conn)
            _sweep_expired_conn(conn, now_dt)

            if item_type == "desk":
                row = conn.execute(
                    "SELECT * FROM desks WHERE id = ?", (item_id,)
                ).fetchone()
                if row is None:
                    conn.commit()
                    raise NotFoundError(f"Unknown desk: {item_id}")

                verification_status = payload.get(
                    "verification_status", row["verification_status"]
                )
                if verification_status not in ALLOWED_VERIFICATION_STATUSES:
                    raise ValidationError(
                        f"verification_status must be one of {ALLOWED_VERIFICATION_STATUSES}"
                    )

                has_outlet = (
                    _require_bool(payload["has_outlet"], "has_outlet")
                    if "has_outlet" in payload and payload["has_outlet"] is not None
                    else bool(row["has_outlet"])
                )
                outlet_reachability = payload.get(
                    "outlet_reachability", row["outlet_reachability"]
                )
                if outlet_reachability not in ALLOWED_OUTLET_REACHABILITY:
                    raise ValidationError(
                        f"outlet_reachability must be one of {ALLOWED_OUTLET_REACHABILITY}"
                    )
                if not has_outlet and "has_outlet" in payload and "outlet_reachability" not in payload:
                    outlet_reachability = "none"

                wheelchair_accessible = (
                    _require_bool(payload["wheelchair_accessible"], "wheelchair_accessible")
                    if "wheelchair_accessible" in payload
                    and payload["wheelchair_accessible"] is not None
                    else bool(row["wheelchair_accessible"])
                )

                raw_note = payload.get("notes", payload.get("outlet_note", row["outlet_note"]))
                if raw_note is None:
                    raw_note = row["outlet_note"]
                if not isinstance(raw_note, str):
                    raise ValidationError("notes must be a string")

                raw_verifier = payload.get("verified_by", row["verified_by"])
                if raw_verifier is None:
                    raw_verifier = ""
                if not isinstance(raw_verifier, str):
                    raise ValidationError("verified_by must be a string")
                verified_by = raw_verifier.strip()

                if verification_status == "verified":
                    verified_at = now_iso
                else:
                    verified_at = None
                    if "verified_by" not in payload:
                        verified_by = ""

                conn.execute(
                    """
                    UPDATE desks
                    SET verification_status = ?,
                        verified_by = ?,
                        verified_at = ?,
                        has_outlet = ?,
                        outlet_reachability = ?,
                        outlet_note = ?,
                        wheelchair_accessible = ?
                    WHERE id = ?
                    """,
                    (
                        verification_status,
                        verified_by,
                        verified_at,
                        int(has_outlet),
                        outlet_reachability,
                        raw_note.strip(),
                        int(wheelchair_accessible),
                        item_id,
                    ),
                )
                _insert_log(
                    conn,
                    "audit_update",
                    item_id,
                    f"Desk audit updated: status={verification_status}, outlet={has_outlet}({outlet_reachability}), wheelchair={wheelchair_accessible}, by={verified_by or 'unspecified'}",
                    now_iso,
                )
                updated = conn.execute(
                    "SELECT * FROM desks WHERE id = ?", (item_id,)
                ).fetchone()
                conn.commit()
                return _row_to_desk(updated, now_dt)

            row = conn.execute(
                "SELECT * FROM facilities WHERE id = ?", (item_id,)
            ).fetchone()
            if row is None:
                conn.commit()
                raise NotFoundError(f"Unknown facility: {item_id}")

            verification_status = payload.get(
                "verification_status", row["verification_status"]
            )
            if verification_status not in ALLOWED_VERIFICATION_STATUSES:
                raise ValidationError(
                    f"verification_status must be one of {ALLOWED_VERIFICATION_STATUSES}"
                )

            accessible = (
                _require_bool(payload["accessible"], "accessible")
                if "accessible" in payload and payload["accessible"] is not None
                else bool(row["accessible"])
            )

            raw_notes = payload.get("notes", row["notes"])
            if raw_notes is None:
                raw_notes = row["notes"]
            if not isinstance(raw_notes, str):
                raise ValidationError("notes must be a string")

            raw_verifier = payload.get("verified_by", row["verified_by"])
            if raw_verifier is None:
                raw_verifier = ""
            if not isinstance(raw_verifier, str):
                raise ValidationError("verified_by must be a string")
            verified_by = raw_verifier.strip()

            if verification_status == "verified":
                verified_at = now_iso
            else:
                verified_at = None
                if "verified_by" not in payload:
                    verified_by = ""

            conn.execute(
                """
                UPDATE facilities
                SET verification_status = ?,
                    verified_by = ?,
                    verified_at = ?,
                    accessible = ?,
                    notes = ?
                WHERE id = ?
                """,
                (
                    verification_status,
                    verified_by,
                    verified_at,
                    int(accessible),
                    raw_notes.strip(),
                    item_id,
                ),
            )
            _insert_log(
                conn,
                "audit_update",
                item_id,
                f"Facility audit updated: status={verification_status}, accessible={accessible}, by={verified_by or 'unspecified'}",
                now_iso,
            )
            updated = conn.execute(
                "SELECT * FROM facilities WHERE id = ?", (item_id,)
            ).fetchone()
            conn.commit()
            return _row_to_facility(updated)


def get_logs(
    limit: int = 50,
    db_path: Optional[str] = None,
    now: Optional[Union[datetime, str, float, int]] = None,
) -> List[Dict[str, Any]]:
    """Run auto-expiration sweep and return newest-first session logs."""
    now_dt = normalize_now(now)
    with _DB_LOCK:
        with _connect(db_path) as conn:
            _ensure_schema_and_seed(conn)
            _sweep_expired_conn(conn, now_dt)
            rows = conn.execute(
                """
                SELECT id, event_type, item_id, details, created_at
                FROM session_logs
                ORDER BY id DESC
                LIMIT ?
                """,
                (max(1, int(limit)),),
            ).fetchall()
            conn.commit()
    return [_row_to_log(row) for row in rows]
