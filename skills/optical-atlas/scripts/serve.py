#!/usr/bin/env python3
"""Localhost-only (127.0.0.1) Optical Atlas workbench host with live reload & backend hooks."""
from __future__ import annotations

import argparse
import importlib
import json
import sys
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from providers import ContentProvider, JsonDirectoryProvider
from scripts.build import build, validate

ALLOWED_LOOPBACK_HOSTS = {"127.0.0.1", "::1"}
DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8742


def load_provider(spec: str | None, data_dirs: list[Path], default_id: str) -> ContentProvider:
    if not spec:
        return JsonDirectoryProvider(data_dirs, default_id=default_id)
    if ":" not in spec:
        raise ValueError("Provider spec must use 'module.path:ClassName' format")
    mod_name, cls_name = spec.split(":", 1)
    mod = importlib.import_module(mod_name)
    cls = getattr(mod, cls_name)
    instance = cls()
    if not isinstance(instance, ContentProvider):
        raise TypeError(f"{spec} must subclass providers.base.ContentProvider")
    return instance


def compute_asset_fingerprint(watch_dirs: list[Path]) -> float:
    latest = 0.0
    for base in watch_dirs:
        if not base.exists():
            continue
        for p in base.rglob("*"):
            if p.is_file():
                try:
                    m = p.stat().st_mtime
                    if m > latest:
                        latest = m
                except OSError:
                    continue
    return latest


def make_handler(
    provider: ContentProvider,
    watch_dirs: list[Path],
    host: str,
    port: int,
    live_reload: bool,
) -> type[BaseHTTPRequestHandler]:
    class AtlasWorkbenchHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, fmt: str, *args: Any) -> None:
            sys.stderr.write(f"[optical-atlas] {self.address_string()} - {fmt % args}\n")

        def _send_bytes(self, body: bytes, content_type: str, status: int = HTTPStatus.OK, extra_headers: dict[str, str] | None = None) -> None:
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.send_header(
                "Content-Security-Policy",
                "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'",
            )
            if extra_headers:
                for k, v in extra_headers.items():
                    self.send_header(k, v)
            self.end_headers()
            self.wfile.write(body)

        def _send_json(self, obj: Any, status: int = HTTPStatus.OK) -> None:
            self._send_bytes(json.dumps(obj, ensure_ascii=False, indent=2).encode("utf-8"), "application/json; charset=utf-8", status)

        def _read_json(self) -> Any:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 2_000_000:
                raise ValueError("Invalid Content-Length")
            raw = self.rfile.read(length)
            return json.loads(raw.decode("utf-8"))

        def do_GET(self) -> None:
            parsed = urlparse(self.path)
            path = parsed.path
            qs = parse_qs(parsed.query)

            if path == "/" or path == "/index.html":
                ctx_id = qs.get("context", [None])[0]
                try:
                    data = provider.get_context(ctx_id)
                    html_doc = build(
                        data,
                        runtime_config={
                            "mode": "hosted",
                            "apiBase": "",
                            "liveReload": live_reload,
                            "contextId": data["id"],
                        },
                    )
                    self._send_bytes(html_doc.encode("utf-8"), "text/html; charset=utf-8")
                except (KeyError, ValueError) as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if path == "/api/health":
                self._send_json(
                    {
                        "status": "ok",
                        "skill": "optical-atlas",
                        "host": host,
                        "port": port,
                        "provider": provider.__class__.__name__,
                        "contexts": len(provider.list_contexts()),
                        "recordedActions": len(provider.list_actions()),
                    }
                )
                return

            if path == "/api/contexts":
                self._send_json({"contexts": provider.list_contexts()})
                return

            if path == "/api/context":
                ctx_id = qs.get("id", [None])[0]
                try:
                    data = provider.get_context(ctx_id)
                    validate(data)
                    self._send_json(data)
                except KeyError as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.NOT_FOUND)
                except ValueError as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if path == "/api/hooks/actions":
                self._send_json({"actions": provider.list_actions()})
                return

            if path == "/api/export":
                ctx_id = qs.get("id", [None])[0]
                try:
                    data = provider.get_context(ctx_id)
                    standalone = build(data, runtime_config={"mode": "standalone"})
                    filename = f"{data['id']}-atlas.html"
                    self._send_bytes(
                        standalone.encode("utf-8"),
                        "text/html; charset=utf-8",
                        extra_headers={"Content-Disposition": f'attachment; filename="{filename}"'},
                    )
                except (KeyError, ValueError) as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if path == "/api/events":
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", "text/event-stream")
                self.send_header("Cache-Control", "no-cache")
                self.send_header("Connection", "keep-alive")
                self.end_headers()
                last_mtime = compute_asset_fingerprint(watch_dirs)
                try:
                    self.wfile.write(b": connected\n\n")
                    self.wfile.flush()
                    while True:
                        time.sleep(0.8)
                        now_mtime = compute_asset_fingerprint(watch_dirs)
                        if now_mtime > last_mtime:
                            last_mtime = now_mtime
                            self.wfile.write(b"event: reload\ndata: changed\n\n")
                            self.wfile.flush()
                except (BrokenPipeError, ConnectionResetError, OSError):
                    return

            self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)

        def do_POST(self) -> None:
            parsed = urlparse(self.path)
            path = parsed.path

            if path == "/api/context":
                try:
                    payload = self._read_json()
                    validate(payload)
                    result = provider.put_context(payload)
                    self._send_json({"ok": True, "context": result}, HTTPStatus.CREATED)
                except (ValueError, json.JSONDecodeError, NotImplementedError) as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if path == "/api/hooks/action":
                try:
                    event = self._read_json()
                    if not isinstance(event, dict) or not isinstance(event.get("action"), str):
                        raise ValueError("Action payload must be an object containing string 'action'")
                    result = provider.on_action(event)
                    self._send_json(result, HTTPStatus.OK)
                except (ValueError, json.JSONDecodeError) as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)

    return AtlasWorkbenchHandler


def create_server(
    host: str = DEFAULT_HOST,
    port: int = DEFAULT_PORT,
    provider_spec: str | None = None,
    data_dirs: list[Path] | None = None,
    default_id: str = "greek-ethics",
    live_reload: bool = True,
) -> ThreadingHTTPServer:
    if host not in ALLOWED_LOOPBACK_HOSTS:
        raise ValueError(
            f"Refusing to bind to non-loopback address {host!r}. Only 127.0.0.1 or ::1 is permitted."
        )
    dirs = [ROOT / "examples"] + (data_dirs or [])
    provider = load_provider(provider_spec, dirs, default_id=default_id)
    watch_dirs = [ROOT / "assets"] + dirs
    handler = make_handler(provider, watch_dirs, host, port, live_reload)
    ThreadingHTTPServer.allow_reuse_address = True
    return ThreadingHTTPServer((host, port), handler)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--host", default=DEFAULT_HOST, help="Strict loopback host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help=f"Port to listen on (default: {DEFAULT_PORT})")
    parser.add_argument("--context", default="greek-ethics", help="Default context ID (default: greek-ethics)")
    parser.add_argument("--data-dir", action="append", type=Path, default=[], help="Extra directory of context JSON files")
    parser.add_argument("--provider", default=None, help="Optional custom provider 'module.path:ClassName'")
    parser.add_argument("--no-reload", action="store_true", help="Disable SSE auto-reload on asset edits")
    args = parser.parse_args()

    server = create_server(
        host=args.host,
        port=args.port,
        provider_spec=args.provider,
        data_dirs=args.data_dir,
        default_id=args.context,
        live_reload=not args.no_reload,
    )
    actual_port = server.server_address[1]
    print(f"[*] Optical Atlas workbench listening strictly on http://{args.host}:{actual_port}/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[*] Optical Atlas workbench stopped.", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
