"""Zero-dependency HTTP server for StudySpot GLB300."""

from __future__ import annotations

import hmac
import json
import mimetypes
import os
import posixpath
import socket
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Dict, Optional, Tuple
from urllib.parse import unquote, urlparse

import db

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")

MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".ico": "image/x-icon",
    ".txt": "text/plain; charset=utf-8",
}


class StudySpotHTTPServer(ThreadingHTTPServer):
    """Threaded HTTP server carrying database path and logging config."""

    allow_reuse_address = True
    daemon_threads = True

    def __init__(
        self,
        server_address: Tuple[str, int],
        RequestHandlerClass: type,
        db_path: Optional[str] = None,
        static_dir: Optional[str] = None,
        quiet: bool = False,
    ) -> None:
        self.db_path = db.resolve_db_path(db_path)
        self.static_dir = os.path.realpath(static_dir or STATIC_DIR)
        self.quiet = quiet
        db.init_db(self.db_path)
        super().__init__(server_address, RequestHandlerClass)


class StudySpotRequestHandler(BaseHTTPRequestHandler):
    """Request handler for StudySpot UI, static assets, and REST API."""

    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:
        if getattr(self.server, "quiet", False):
            return
        super().log_message(format, *args)

    def _send_bytes(
        self,
        status: int,
        body: bytes,
        content_type: str,
        extra_headers: Optional[Dict[str, str]] = None,
    ) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        if extra_headers:
            for key, value in extra_headers.items():
                self.send_header(key, value)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _send_json(self, status: int, payload: Dict[str, Any]) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self._send_bytes(
            status,
            raw,
            "application/json; charset=utf-8",
            extra_headers={"Cache-Control": "no-store"},
        )

    def _send_error_json(self, status: int, message: str) -> None:
        self._send_json(status, {"ok": False, "error": message})

    def _run_action(self, action: Any) -> None:
        """Run a db action and map domain errors to HTTP status codes."""
        try:
            payload = action()
        except db.ValidationError as exc:
            self._send_error_json(HTTPStatus.BAD_REQUEST, str(exc))
            return
        except db.NotFoundError as exc:
            self._send_error_json(HTTPStatus.NOT_FOUND, str(exc))
            return
        except db.ForbiddenError as exc:
            self._send_error_json(HTTPStatus.FORBIDDEN, str(exc))
            return
        except db.ConflictError as exc:
            self._send_error_json(HTTPStatus.CONFLICT, str(exc))
            return
        except db.CooldownError as exc:
            self._send_json(
                HTTPStatus.TOO_MANY_REQUESTS,
                {"ok": False, "error": str(exc), "cooldown_until": exc.cooldown_until},
            )
            return
        self._send_json(HTTPStatus.OK, payload)

    def _handle_admin_reset(self, body: Dict[str, Any]) -> None:
        """Team-only reset. The key lives only in the STUDYSPOT_ADMIN_KEY env var."""
        expected = os.environ.get("STUDYSPOT_ADMIN_KEY", "").strip()
        if len(expected) < 12:
            self._send_error_json(
                HTTPStatus.SERVICE_UNAVAILABLE, "Team reset is not configured on this server"
            )
            return
        given = body.get("admin_key")
        if not isinstance(given, str) or not hmac.compare_digest(
            given.strip().encode("utf-8"), expected.encode("utf-8")
        ):
            self._send_error_json(HTTPStatus.FORBIDDEN, "Wrong team key")
            return
        self._run_action(
            lambda: {"ok": True, **db.admin_reset(db_path=self.server.db_path)}
        )

    def _handle_desk_action(self, path: str, body: Dict[str, Any]) -> None:
        inner = path[len("/api/desks/") :].strip("/")
        parts = inner.split("/")
        if len(parts) != 2 or not parts[0]:
            self._send_error_json(HTTPStatus.NOT_FOUND, f"Not found: {path}")
            return
        desk_id, action = unquote(parts[0]), parts[1]
        db_path = self.server.db_path
        token = body.get("session_token")

        if action == "checkin":
            def run() -> Dict[str, Any]:
                desk, new_token = db.checkin_desk(
                    desk_id=desk_id,
                    duration_minutes=body.get("duration_minutes", 60),
                    db_path=db_path,
                    session_token=token,
                )
                return {"ok": True, "desk": desk, "session_token": new_token}
        elif action == "checkout":
            def run() -> Dict[str, Any]:
                return {
                    "ok": True,
                    "desk": db.checkout_desk(
                        desk_id=desk_id,
                        reason=body.get("reason", "user_checkout"),
                        db_path=db_path,
                        session_token=token,
                    ),
                }
        elif action == "report":
            def run() -> Dict[str, Any]:
                return {
                    "ok": True,
                    "desk": db.report_vacant(
                        desk_id=desk_id, db_path=db_path, session_token=token
                    ),
                }
        elif action == "confirm":
            def run() -> Dict[str, Any]:
                return {
                    "ok": True,
                    "desk": db.confirm_presence(
                        desk_id=desk_id, session_token=token, db_path=db_path
                    ),
                }
        else:
            self._send_error_json(HTTPStatus.NOT_FOUND, f"Not found: {path}")
            return
        self._run_action(run)

    def _read_json_body(self) -> Dict[str, Any]:
        raw_len = self.headers.get("Content-Length")
        if raw_len is None or raw_len.strip() == "" or raw_len.strip() == "0":
            return {}
        try:
            length = int(raw_len)
        except ValueError as exc:
            raise db.ValidationError("Invalid Content-Length header") from exc
        if length < 0 or length > 1_048_576:
            raise db.ValidationError("Request body size out of allowed bounds")
        raw_body = self.rfile.read(length)
        if not raw_body.strip():
            return {}
        try:
            parsed = json.loads(raw_body.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise db.ValidationError("Malformed JSON body") from exc
        if not isinstance(parsed, dict):
            raise db.ValidationError("JSON body must be an object")
        return parsed

    def _serve_index(self) -> None:
        index_path = os.path.join(self.server.static_dir, "index.html")
        if not os.path.isfile(index_path):
            self._send_error_json(HTTPStatus.NOT_FOUND, "index.html not found")
            return
        with open(index_path, "rb") as fh:
            data = fh.read()
        self._send_bytes(
            HTTPStatus.OK,
            data,
            "text/html; charset=utf-8",
            extra_headers={"Cache-Control": "no-cache"},
        )

    def _serve_static(self, raw_subpath: str) -> None:
        decoded = unquote(raw_subpath)
        if "\x00" in decoded or "\\" in decoded:
            self._send_error_json(HTTPStatus.FORBIDDEN, "Invalid static path")
            return

        parts = [p for p in decoded.split("/") if p != ""]
        if not parts or any(part in (".", "..") for part in parts):
            self._send_error_json(HTTPStatus.FORBIDDEN, "Path traversal rejected")
            return

        normalized = posixpath.normpath("/".join(parts))
        if normalized.startswith("..") or normalized.startswith("/"):
            self._send_error_json(HTTPStatus.FORBIDDEN, "Path traversal rejected")
            return

        static_root = self.server.static_dir
        target_path = os.path.realpath(os.path.join(static_root, *parts))
        try:
            common = os.path.commonpath([static_root, target_path])
        except ValueError:
            self._send_error_json(HTTPStatus.FORBIDDEN, "Path traversal rejected")
            return

        if common != static_root or target_path == static_root:
            self._send_error_json(HTTPStatus.FORBIDDEN, "Path traversal rejected")
            return

        if not os.path.isfile(target_path):
            self._send_error_json(HTTPStatus.NOT_FOUND, "Static file not found")
            return

        _, ext = os.path.splitext(target_path.lower())
        content_type = MIME_TYPES.get(ext)
        if content_type is None:
            guessed, _ = mimetypes.guess_type(target_path)
            content_type = guessed or "application/octet-stream"

        with open(target_path, "rb") as fh:
            data = fh.read()
        self._send_bytes(HTTPStatus.OK, data, content_type)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/" or path == "/desk" or path.startswith("/desk/"):
            self._serve_index()
            return

        if path.startswith("/static/"):
            self._serve_static(path[len("/static/"):])
            return

        if path == "/health":
            self._send_json(HTTPStatus.OK, {"ok": True})
            return

        if path == "/api/state":
            state = db.get_state(db_path=self.server.db_path)
            self._send_json(HTTPStatus.OK, state)
            return

        if path == "/api/logs":
            logs = db.get_logs(limit=50, db_path=self.server.db_path)
            self._send_json(HTTPStatus.OK, {"logs": logs})
            return

        self._send_error_json(HTTPStatus.NOT_FOUND, f"Not found: {path}")

    def do_HEAD(self) -> None:
        self.do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        try:
            body = self._read_json_body()
        except db.ValidationError as exc:
            self._send_error_json(HTTPStatus.BAD_REQUEST, str(exc))
            return

        if path.startswith("/api/desks/"):
            self._handle_desk_action(path, body)
            return

        if path == "/api/admin/reset-desks":
            self._handle_admin_reset(body)
            return

        if path == "/api/session/status":
            # Token travels in the POST body, never in the URL.
            self._run_action(
                lambda: {
                    "ok": True,
                    "session": db.session_status(
                        body.get("session_token"), db_path=self.server.db_path
                    ),
                }
            )
            return

        if path == "/api/audit/verify":
            try:
                item = db.verify_audit(body, db_path=self.server.db_path)
            except db.ValidationError as exc:
                self._send_error_json(HTTPStatus.BAD_REQUEST, str(exc))
                return
            except db.NotFoundError as exc:
                self._send_error_json(HTTPStatus.NOT_FOUND, str(exc))
                return
            self._send_json(HTTPStatus.OK, {"ok": True, "item": item})
            return

        self._send_error_json(HTTPStatus.NOT_FOUND, f"Not found: {path}")


def create_server(
    host: str = "0.0.0.0",
    port: Optional[int] = None,
    db_path: Optional[str] = None,
    static_dir: Optional[str] = None,
    quiet: bool = False,
) -> StudySpotHTTPServer:
    """Create and configure a StudySpotHTTPServer instance."""
    resolved_port = int(os.environ.get("PORT", "8080")) if port is None else port
    return StudySpotHTTPServer(
        (host, resolved_port),
        StudySpotRequestHandler,
        db_path=db_path,
        static_dir=static_dir,
        quiet=quiet,
    )


def _detect_lan_ip() -> str:
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.connect(("10.255.255.255", 1))
        ip = sock.getsockname()[0]
        sock.close()
        return ip
    except OSError:
        return "127.0.0.1"


def main() -> None:
    """Start the StudySpot HTTP server on 0.0.0.0:$PORT."""
    server = create_server()
    host, port = server.server_address
    lan_ip = _detect_lan_ip()
    print(f"StudySpot GLB300 server listening on http://{host}:{port}")
    print(f"Local URL : http://localhost:{port}")
    print(f"LAN QR URL: http://{lan_ip}:{port}")
    print(f"SQLite DB : {server.db_path}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down StudySpot server...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
