"""Vanguard v3 Passive Archive Manipulator HUD — strictly 127.0.0.1 loopback hover, whole-dir staging, & swipe triage console."""

from __future__ import annotations

import ipaddress
import json
import mimetypes
import socket
import socketserver
import threading
import time
from datetime import date
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, unquote, urlparse

from .archive import (
    TOOL_ROOT,
    bootstrap_archive_obsidian,
    clear_pickup_position,
    load_saved_pickup_state,
    resolve_pickup_resume,
    save_pickup_position,
    scan_open_directory,
    stage_whole_directory,
    validate_target_archive,
)
from .atlas import (
    compile_optical_atlas,
    optical_atlas_status,
    render_archive_atlas_html,
)
from .audit import audit_vault, compute_stats
from .blobs import build_unified_catalog, resolve_blob_path
from .contracts import GUIDE_SECTIONS, load_contract
from .manifest import MANIFEST_REL_PATH
from .preview import peek_file_preview
from .triage import (
    DECISION_PRESETS,
    DECISION_SPECTRUM,
    commit_triage_decision,
    export_quarantine_folder,
    generate_triage_markup,
    list_triage_queue,
    resolve_staged_file,
    restore_deferred_files,
    restore_trashed_files,
    undo_triage_move,
)
from .vault import VaultIndex

DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8088
STATIC_DIR = Path(__file__).resolve().parent / "static"


def validate_loopback_host(host: str) -> str:
    """Strictly enforce vanguard-sovereign-telemetry-isolation: loopback ONLY (127.0.0.1 or ::1)."""
    raw = (host or "").strip()
    if not raw:
        raise ValueError(
            "Empty bind host is prohibited (defaults to 0.0.0.0). Use 127.0.0.1 or ::1 exclusively."
        )
    if raw.lower() == "localhost":
        return "127.0.0.1"

    try:
        addr = ipaddress.ip_address(raw)
    except ValueError as exc:
        raise ValueError(
            f"Refusing non-loopback host {raw!r}. Vanguard policy permits ONLY 127.0.0.1 or ::1."
        ) from exc

    if str(addr) not in {"127.0.0.1", "::1"}:
        raise ValueError(
            f"Refusing non-loopback bind address {raw!r}. Vanguard Sovereign Isolation forbids 0.0.0.0, LAN, or public IPs."
        )
    return str(addr)


def _organized_files_stats(vault_root: Path) -> tuple[int, int]:
    files_dir = vault_root / "02_Files"
    if not files_dir.exists():
        return 0, 0
    count = 0
    total_bytes = 0
    for p in files_dir.rglob("*"):
        if p.is_file() and not p.name.startswith("."):
            count += 1
            total_bytes += p.stat().st_size
    return count, total_bytes


def _entities_payload(vault_root: Path) -> list[dict[str, Any]]:
    index = VaultIndex.scan(vault_root)
    report = audit_vault(vault_root)
    in_deg: dict[str, int] = {}
    for edge in report.edges:
        if edge.target_partition == "U":
            in_deg[edge.target_file] = in_deg.get(edge.target_file, 0) + 1

    entities: list[dict[str, Any]] = []
    for note in index.notes:
        if note.folder != "03_Entities":
            continue
        fm = note.frontmatter or {}
        entities.append(
            {
                "title": note.title,
                "rel_path": note.rel_path,
                "entity_kind": str(fm.get("entity_kind") or "concept"),
                "domain": str(fm.get("domain") or "research"),
                "status": str(fm.get("status") or "active"),
                "aliases": note.aliases,
                "tags": [str(t) for t in fm.get("tags", [])] if isinstance(fm.get("tags"), list) else [],
                "in_degree": in_deg.get(note.rel_path, 0),
                "created": str(fm.get("created") or ""),
            }
        )
    entities.sort(key=lambda x: (-int(x["in_degree"]), str(x["title"]).lower()))
    return entities


def _status_payload(
    vault_root: Path | None,
    host: str,
    port: int,
    open_scan_override: dict[str, Any] | None = None,
) -> dict[str, Any]:
    today_rel = f"01_Daily/{date.today().isoformat()}.md"
    if vault_root is None:
        return {
            "protocol": "vanguard-sovereign-telemetry-isolation",
            "mode": "passive-archive-manipulator",
            "loopback_locked": True,
            "bind": f"{host}:{port}",
            "attached": False,
            "vault_name": "",
            "vault_root": "",
            "manifest_path": MANIFEST_REL_PATH,
            "manifest_exists": False,
            "daily_note_path": today_rel,
            "daily_ready": False,
            "open_dir_scan": {
                "file_count": 0,
                "folder_count": 0,
                "total_bytes": 0,
                "media_breakdown": {},
                "folders": [],
            },
            "stats": {
                "partitions": {"U_entities": 0, "V_sources": 0, "V_daily": 0},
                "edges": {"V_to_U": 0, "U_to_V": 0, "illegal_U_U": 0, "illegal_V_V": 0, "dangling": 0, "nested_properties": 0},
                "bipartite_valid": True,
                "obsidian_compliant": True,
            },
            "audit": {"clean": True, "strict_clean": True, "error_count": 0, "warning_count": 0},
            "storage": {"organized_count": 0, "organized_bytes": 0, "blob_count": 0, "blob_bytes": 0},
            "pipeline": {"mode": "passive-archive-manipulator", "organized_total": 0, "rag_pending": 0, "ranked_total": 0},
        }

    stats = compute_stats(vault_root)
    report = audit_vault(vault_root)
    catalog = build_unified_catalog(vault_root)
    org_count, org_bytes = _organized_files_stats(vault_root)
    open_scan = open_scan_override if open_scan_override is not None else scan_open_directory(vault_root)

    rag_pending = sum(
        1 for item in catalog if str((item.get("pipeline") or {}).get("rag_status", "pending")) == "pending"
    )
    ranked_count = sum(
        1 for item in catalog if (item.get("pipeline") or {}).get("rank_score") is not None
    )

    return {
        "protocol": "vanguard-sovereign-telemetry-isolation",
        "mode": "passive-archive-manipulator",
        "loopback_locked": True,
        "bind": f"{host}:{port}",
        "attached": True,
        "vault_name": vault_root.name,
        "vault_root": str(vault_root),
        "manifest_path": MANIFEST_REL_PATH,
        "manifest_exists": (vault_root / MANIFEST_REL_PATH).exists(),
        "daily_note_path": today_rel,
        "daily_ready": (vault_root / today_rel).exists(),
        "open_dir_scan": {
            "file_count": open_scan["file_count"],
            "folder_count": open_scan["folder_count"],
            "total_bytes": open_scan["total_bytes"],
            "media_breakdown": open_scan["media_breakdown"],
            "folders": open_scan["folders"],
        },
        "stats": stats,
        "audit": {
            "clean": report.is_clean(strict=False),
            "strict_clean": report.is_clean(strict=True),
            "error_count": len(report.errors),
            "warning_count": len(report.warnings),
        },
        "storage": {
            "organized_count": org_count,
            "organized_bytes": org_bytes,
            "blob_count": org_count,
            "blob_bytes": org_bytes,
        },
        "pipeline": {
            "mode": "passive-archive-manipulator",
            "organized_total": len(catalog),
            "rag_pending": rag_pending,
            "ranked_total": ranked_count,
        },
    }


def _resolve_organized_file(vault_root: Path, rel_path: str) -> Path | None:
    clean = (rel_path or "").strip().lstrip("/")
    if not clean or ".." in Path(clean).parts or not clean.startswith("02_Files/"):
        return None
    files_root = (vault_root.resolve() / "02_Files").resolve()
    cand = (vault_root.resolve() / clean).resolve()
    try:
        cand.relative_to(files_root)
    except ValueError:
        return None
    return cand if cand.is_file() else None


def _make_handler(
    initial_vault: Path | None,
    bound_host: str,
    bound_port: int,
    initial_resume: dict[str, Any] | None = None,
) -> type[BaseHTTPRequestHandler]:
    mutation_lock = threading.RLock()
    state_ref: dict[str, Any] = {
        "target": initial_vault.resolve() if initial_vault else None,
        "resume_hint": initial_resume,
        "scan_cache": None,
        "scan_cache_target": None,
        "scan_cache_at": 0.0,
    }

    def _invalidate_scan_cache() -> None:
        state_ref["scan_cache"] = None
        state_ref["scan_cache_at"] = 0.0

    def _get_cached_scan(target: Path) -> dict[str, Any]:
        now = time.monotonic()
        if (
            state_ref["scan_cache"] is not None
            and state_ref["scan_cache_target"] == target
            and (now - float(state_ref["scan_cache_at"])) < 10.0
        ):
            return state_ref["scan_cache"]
        scan = scan_open_directory(target)
        state_ref["scan_cache"] = scan
        state_ref["scan_cache_target"] = target
        state_ref["scan_cache_at"] = now
        return scan

    class VanguardHUDHandler(BaseHTTPRequestHandler):
        server_version = "VanguardPassiveHUD/3.0"

        def _current_target(self) -> Path | None:
            return state_ref["target"]

        def _require_target(self) -> Path | None:
            t = state_ref["target"]
            if t is None:
                self._send_json(
                    {"error": "No target archive hovered yet. Enter an archive directory path and click Hover Archive."},
                    HTTPStatus.BAD_REQUEST,
                )
                return None
            return t

        def _trusted_request(self) -> bool:
            """Reject browser requests from other sites and DNS rebinding hosts."""
            host = self.headers.get("Host", "").lower()
            allowed_hosts = {f"127.0.0.1:{bound_port}", f"localhost:{bound_port}", f"[::1]:{bound_port}"}
            if host not in allowed_hosts:
                self._send_json({"error": "Invalid local host"}, HTTPStatus.FORBIDDEN)
                return False
            origin = self.headers.get("Origin")
            if origin and origin.lower() not in {f"http://{name}" for name in allowed_hosts}:
                self._send_json({"error": "Cross-origin requests are not allowed"}, HTTPStatus.FORBIDDEN)
                return False
            return True

        def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
            return

        def _send_json(self, payload: Any, status: HTTPStatus = HTTPStatus.OK) -> None:
            raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            self.wfile.write(raw)

        def _send_bytes(
            self,
            data: bytes,
            content_type: str,
            status: HTTPStatus = HTTPStatus.OK,
            extra_headers: dict[str, str] | None = None,
        ) -> None:
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("X-Content-Type-Options", "nosniff")
            for k, v in (extra_headers or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(data)

        def _send_file_stream(
            self,
            file_path: Path,
            content_type: str,
            extra_headers: dict[str, str] | None = None,
        ) -> None:
            """Stream file bytes with HTTP Range support (for instant audio/video/PDF previews without OOM)."""
            file_size = file_path.stat().st_size
            range_hdr = (self.headers.get("Range") or "").strip()
            headers = {"Accept-Ranges": "bytes", **(extra_headers or {})}

            if range_hdr.startswith("bytes="):
                spec = range_hdr.removeprefix("bytes=").split(",")[0].strip()
                parts = spec.split("-", 1)
                try:
                    if parts[0] == "":
                        length = int(parts[1])
                        start = max(0, file_size - length)
                        end = file_size - 1
                    else:
                        start = int(parts[0])
                        end = int(parts[1]) if parts[1] else min(file_size - 1, start + 2 * 1024 * 1024 - 1)
                    if start < 0 or start >= file_size or end < start:
                        self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                        self.send_header("Content-Range", f"bytes */{file_size}")
                        self.end_headers()
                        return
                    end = min(end, file_size - 1)
                    chunk_len = end - start + 1
                    self.send_response(HTTPStatus.PARTIAL_CONTENT)
                    self.send_header("Content-Type", content_type)
                    self.send_header("Content-Length", str(chunk_len))
                    self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
                    self.send_header("X-Content-Type-Options", "nosniff")
                    for k, v in headers.items():
                        self.send_header(k, v)
                    self.end_headers()
                    with file_path.open("rb") as fh:
                        fh.seek(start)
                        remaining = chunk_len
                        while remaining > 0:
                            buf = fh.read(min(65536, remaining))
                            if not buf:
                                break
                            self.wfile.write(buf)
                            remaining -= len(buf)
                    return
                except ValueError:
                    pass

            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(file_size))
            self.send_header("X-Content-Type-Options", "nosniff")
            for k, v in headers.items():
                self.send_header(k, v)
            self.end_headers()
            with file_path.open("rb") as fh:
                while True:
                    buf = fh.read(65536)
                    if not buf:
                        break
                    self.wfile.write(buf)

        def _read_json_body(self) -> dict[str, Any] | None:
            try:
                clen = int(self.headers.get("Content-Length", "0"))
                if clen < 0 or clen > 1024 * 1024:
                    raise ValueError("Invalid JSON size")
                return json.loads(self.rfile.read(clen).decode("utf-8")) if clen > 0 else {}
            except Exception:
                self._send_json({"error": "Invalid JSON body"}, HTTPStatus.BAD_REQUEST)
                return None

        def do_GET(self) -> None:  # noqa: N802
            if not self._trusted_request():
                return
            parsed = urlparse(self.path)
            route = parsed.path

            if route in {"/", "/index.html"}:
                self._send_bytes((STATIC_DIR / "index.html").read_bytes(), "text/html; charset=utf-8")
                return

            if route in {"/cheatsheet", "/cheatsheet.html"}:
                sheet = TOOL_ROOT / "docs" / "workflow_cheatsheet.html"
                if sheet.exists():
                    self._send_bytes(sheet.read_bytes(), "text/html; charset=utf-8")
                    return
                self._send_json({"error": "Workflow cheat sheet not found"}, HTTPStatus.NOT_FOUND)
                return

            if route == "/static/tokens.css":
                tokens_path = TOOL_ROOT / "styles" / "vanguard-tactile-tokens.css"
                if tokens_path.exists():
                    self._send_bytes(tokens_path.read_bytes(), "text/css; charset=utf-8")
                else:
                    self._send_bytes(b"", "text/css; charset=utf-8")
                return

            if route.startswith("/static/"):
                rel_name = Path(unquote(route.removeprefix("/static/"))).name
                asset = STATIC_DIR / rel_name
                if asset.exists() and asset.is_file():
                    ctype, _ = mimetypes.guess_type(asset.name)
                    self._send_bytes(asset.read_bytes(), ctype or "application/octet-stream")
                    return
                self._send_json({"error": "Asset not found"}, HTTPStatus.NOT_FOUND)
                return

            if route == "/api/status":
                target = self._current_target()
                cached_scan = _get_cached_scan(target) if target is not None else None
                payload = _status_payload(target, bound_host, bound_port, open_scan_override=cached_scan)
                payload["saved_pickup"] = load_saved_pickup_state()
                payload["resume_hint"] = state_ref.get("resume_hint")
                payload["optical_atlas"] = optical_atlas_status(target)
                self._send_json(payload)
                return

            if route == "/api/atlas/status":
                self._send_json(optical_atlas_status(self._current_target()))
                return

            if route == "/api/atlas/preview":
                target = self._current_target()
                qs = parse_qs(parsed.query)
                theme = (qs.get("theme") or ["aurora"])[0]
                view = (qs.get("view") or ["atlas"])[0]
                include_staged = (qs.get("include_staged") or ["0"])[0] in {"1", "true", "yes"}
                no_globe = (qs.get("no_globe") or ["0"])[0] in {"1", "true", "yes"}
                demo_only = (qs.get("demo") or ["0"])[0] in {"1", "true", "yes"}
                try:
                    if target is not None and not demo_only:
                        html_doc, _ctx = render_archive_atlas_html(
                            target,
                            theme=theme,
                            view=view,
                            no_globe=no_globe,
                            include_staged=include_staged,
                        )
                    else:
                        from .atlas import OPTICAL_ATLAS_ROOT, get_atlas_builder

                        build_mod = get_atlas_builder()
                        demo_ctx = json.loads(
                            (OPTICAL_ATLAS_ROOT / "examples" / "greek-ethics.json").read_text(encoding="utf-8")
                        )
                        if theme in build_mod.VALID_THEMES:
                            demo_ctx["theme"] = theme
                        if view in {"atlas", "catalog"}:
                            demo_ctx["defaultView"] = view
                        if no_globe:
                            caps = dict(demo_ctx.get("capabilities") or {})
                            caps["globe"] = False
                            demo_ctx["capabilities"] = caps
                            demo_ctx["defaultView"] = "catalog"
                        html_doc = build_mod.build(demo_ctx, runtime_config={"mode": "standalone"})
                    self._send_bytes(
                        html_doc.encode("utf-8"),
                        "text/html; charset=utf-8",
                        extra_headers={"Cache-Control": "no-store"},
                    )
                except Exception as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if route == "/api/archive/pickup":
                self._send_json(load_saved_pickup_state())
                return

            if route == "/api/archive/scan":
                target = self._require_target()
                if target is None:
                    return
                qs = parse_qs(parsed.query)
                subdir = (qs.get("subdir") or [None])[0]
                try:
                    self._send_json(scan_open_directory(target, subdir=subdir))
                except Exception as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if route == "/api/triage/queue":
                target = self._current_target()
                if target is None:
                    self._send_json(
                        {
                            "queue": [],
                            "pending_count": 0,
                            "quarantined_count": 0,
                            "quarantined_files": [],
                            "deferred_count": 0,
                            "deferred_files": [],
                            "trashed_count": 0,
                            "trashed_files": [],
                            "spectrum": DECISION_SPECTRUM,
                            "presets": DECISION_PRESETS,
                        }
                    )
                    return
                qs = parse_qs(parsed.query)
                try:
                    limit = max(1, min(100, int((qs.get("limit") or ["25"])[0])))
                    offset = max(0, int((qs.get("offset") or ["0"])[0]))
                except ValueError:
                    limit, offset = 25, 0
                q = list_triage_queue(target, limit=limit, offset=offset)
                self._send_json({**q, "spectrum": DECISION_SPECTRUM, "presets": DECISION_PRESETS})
                return

            if route == "/api/triage/peek":
                target = self._require_target()
                if target is None:
                    return
                qs = parse_qs(parsed.query)
                rel = (qs.get("path") or [""])[0]
                found = resolve_staged_file(target, rel)
                if found is None:
                    self._send_json({"error": "Staged file not found"}, HTTPStatus.NOT_FOUND)
                    return
                try:
                    canon_rel = found.relative_to(target).as_posix()
                    self._send_json(peek_file_preview(found, canon_rel))
                except Exception as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if route == "/api/triage/preview":
                target = self._require_target()
                if target is None:
                    return
                qs = parse_qs(parsed.query)
                rel = (qs.get("path") or [""])[0]
                found = resolve_staged_file(target, rel)
                if found is None:
                    self._send_json({"error": "Staged file not found"}, HTTPStatus.NOT_FOUND)
                    return
                ctype, _ = mimetypes.guess_type(found.name)
                ctype = ctype or "application/octet-stream"
                extra = {"Cache-Control": "no-store"}
                if "html" in ctype or "svg" in ctype:
                    extra["Content-Security-Policy"] = "sandbox"
                self._send_file_stream(found, ctype, extra_headers=extra)
                return

            if route == "/api/file":
                target = self._require_target()
                if target is None:
                    return
                qs = parse_qs(parsed.query)
                rel = (qs.get("path") or [""])[0]
                found = _resolve_organized_file(target, rel)
                if found is None:
                    self._send_json({"error": "Organized file not found"}, HTTPStatus.NOT_FOUND)
                    return
                ctype, _ = mimetypes.guess_type(found.name)
                ctype = ctype or "application/octet-stream"
                extra = {"Cache-Control": "private, max-age=3600"}
                if "html" in ctype or "svg" in ctype:
                    extra["Content-Security-Policy"] = "sandbox"
                self._send_file_stream(found, ctype, extra_headers=extra)
                return

            if route == "/api/catalog":
                target = self._current_target()
                if target is None:
                    self._send_json({"vault_name": "", "items": [], "entities": []})
                    return
                self._send_json(
                    {
                        "vault_name": target.name,
                        "items": build_unified_catalog(target),
                        "entities": _entities_payload(target),
                    }
                )
                return

            if route == "/api/contract":
                from .vanguard import list_recent_sessions, verify_vault_boundaries

                target = self._current_target()
                future_plan_path = TOOL_ROOT / "docs" / "FUTURE_FEATURES_PLAN.md"
                future_plan_md = (
                    future_plan_path.read_text(encoding="utf-8") if future_plan_path.exists() else ""
                )
                self._send_json(
                    {
                        "contract": load_contract(target),
                        "guide": GUIDE_SECTIONS,
                        "future_plan_markdown": future_plan_md,
                        "verification": (
                            verify_vault_boundaries(target, verify_blobs=False, strict=True).to_dict()
                            if target
                            else {"passed": True, "checks": []}
                        ),
                        "recent_sessions": list_recent_sessions(target, limit=10) if target else [],
                    }
                )
                return

            if route.startswith("/api/blob/"):
                target = self._require_target()
                if target is None:
                    return
                sha = route.removeprefix("/api/blob/").strip()
                blob_path = resolve_blob_path(target, sha)
                if not blob_path:
                    self._send_json({"error": "Blob or organized file not found"}, HTTPStatus.NOT_FOUND)
                    return
                ctype, _ = mimetypes.guess_type(blob_path.name)
                ctype = ctype or "application/octet-stream"
                extra = {"Cache-Control": "private, max-age=3600"}
                if "html" in ctype or "svg" in ctype:
                    extra["Content-Security-Policy"] = "sandbox"
                self._send_bytes(blob_path.read_bytes(), ctype, extra_headers=extra)
                return

            self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)

        def do_POST(self) -> None:  # noqa: N802
            if not self._trusted_request():
                return
            with mutation_lock:
                _invalidate_scan_cache()
                self._handle_post()

        def _handle_post(self) -> None:
            parsed = urlparse(self.path)

            if parsed.path == "/api/archive/target":
                body = self._read_json_body()
                if body is None:
                    return
                raw_path = str(body.get("target_path") or "").strip()
                auto_stage = bool(body.get("auto_stage", False))
                try:
                    new_target = validate_target_archive(raw_path)
                    bootstrapped = bootstrap_archive_obsidian(new_target)
                    state_ref["target"] = new_target
                    state_ref["resume_hint"] = None
                    staged_info = stage_whole_directory(new_target, bootstrap=False) if auto_stage else None
                    self._send_json(
                        {
                            "ok": True,
                            "target_root": str(new_target),
                            "vault_name": new_target.name,
                            "bootstrapped_count": len(bootstrapped),
                            "staged": staged_info,
                        }
                    )
                except Exception as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if parsed.path == "/api/archive/save-position":
                target = self._require_target()
                if target is None:
                    return
                body = self._read_json_body()
                if body is None:
                    return
                try:
                    res = save_pickup_position(
                        target_root=target,
                        current_rel_path=str(body.get("current_rel_path") or ""),
                        window_offset=int(body.get("window_offset") or 0),
                        subdir_filter=str(body.get("subdir_filter") or ""),
                        decision_defaults=body.get("decision_defaults") if isinstance(body.get("decision_defaults"), dict) else None,
                        note=str(body.get("note") or ""),
                    )
                    if bool(body.get("detach", False)):
                        state_ref["target"] = None
                        state_ref["resume_hint"] = None
                        res["detached"] = True
                    self._send_json(res)
                except Exception as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if parsed.path == "/api/archive/resume":
                body = self._read_json_body()
                if body is None:
                    return
                raw_target = str(body.get("target_path") or "").strip()
                try:
                    info = resolve_pickup_resume(Path(raw_target) if raw_target else None)
                    new_target = Path(info["target_root"])
                    bootstrap_archive_obsidian(new_target)
                    state_ref["target"] = new_target
                    state_ref["resume_hint"] = info
                    self._send_json(info)
                except FileNotFoundError as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.NOT_FOUND)
                except Exception as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if parsed.path == "/api/archive/detach":
                state_ref["target"] = None
                state_ref["resume_hint"] = None
                self._send_json({"ok": True, "detached": True})
                return

            if parsed.path == "/api/archive/clear-pickup":
                body = self._read_json_body()
                if body is None:
                    return
                raw_target = str(body.get("target_path") or "").strip()
                self._send_json(clear_pickup_position(Path(raw_target) if raw_target else None))
                return

            if parsed.path == "/api/archive/stage-dir":
                target = self._require_target()
                if target is None:
                    return
                body = self._read_json_body()
                if body is None:
                    return
                subdir = str(body.get("subdir") or "").strip() or None
                try:
                    res = stage_whole_directory(target, subdir=subdir, bootstrap=True)
                    self._send_json(res)
                except Exception as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if parsed.path == "/api/archive/finalize":
                from .vanguard import finalize_archive

                target = self._require_target()
                if target is None:
                    return
                body = self._read_json_body()
                if body is None:
                    return
                prune_empty = bool(body.get("prune_empty", False))
                auto_mediate = bool(body.get("auto_mediate", False))
                try:
                    receipt = finalize_archive(
                        target_root=target,
                        prune_empty=prune_empty,
                        auto_mediate=auto_mediate,
                        prepare_daily=True,
                        dry_run=False,
                    )
                    self._send_json({"ok": receipt["passed"], "receipt": receipt})
                except Exception as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if parsed.path == "/api/atlas/export":
                target = self._require_target()
                if target is None:
                    return
                body = self._read_json_body()
                if body is None:
                    return
                theme = str(body.get("theme") or "aurora")
                view = str(body.get("view") or "atlas")
                title = str(body.get("title") or "").strip() or None
                include_staged = bool(body.get("include_staged", False))
                no_globe = bool(body.get("no_globe", False))
                download = bool(body.get("download", False))
                try:
                    if download:
                        html_doc, ctx = render_archive_atlas_html(
                            target,
                            title=title,
                            theme=theme,
                            view=view,
                            no_globe=no_globe,
                            include_staged=include_staged,
                        )
                        fname = f"{ctx['id']}.html"
                        self._send_bytes(
                            html_doc.encode("utf-8"),
                            "text/html; charset=utf-8",
                            extra_headers={
                                "Content-Disposition": f'attachment; filename="{fname}"',
                                "Cache-Control": "no-store",
                            },
                        )
                        return
                    res = compile_optical_atlas(
                        target,
                        fmt="vanguard-archive",
                        title=title,
                        theme=theme,
                        view=view,
                        no_globe=no_globe,
                        include_staged=include_staged,
                    )
                    self._send_json(res)
                except Exception as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                return

            if parsed.path == "/api/verify":
                from .vanguard import verify_vault_boundaries

                target = self._require_target()
                if target is None:
                    return
                rep = verify_vault_boundaries(target, verify_blobs=True, strict=True)
                self._send_json({"ok": rep.passed, "verification": rep.to_dict()})
                return

            if parsed.path == "/api/triage/restore-deferred":
                target = self._require_target()
                if target is None:
                    return
                count = restore_deferred_files(target)
                self._send_json({"ok": True, "restored_count": count})
                return

            if parsed.path == "/api/triage/restore-trash":
                target = self._require_target()
                if target is None:
                    return
                count = restore_trashed_files(target)
                self._send_json({"ok": True, "restored_count": count})
                return

            if parsed.path in {
                "/api/triage/markup",
                "/api/triage/decide",
                "/api/triage/undo",
                "/api/triage/export-quarantine",
            }:
                target = self._require_target()
                if target is None:
                    return
                body_json = self._read_json_body()
                if body_json is None:
                    return
                try:
                    if parsed.path == "/api/triage/markup":
                        res = generate_triage_markup(
                            target,
                            str(body_json.get("rel_path") or ""),
                            body_json.get("decision"),
                        )
                        self._send_json({"ok": True, **res})
                        return
                    if parsed.path == "/api/triage/decide":
                        res = commit_triage_decision(
                            target,
                            str(body_json.get("rel_path") or ""),
                            body_json.get("decision"),
                            copy_mode=bool(body_json.get("copy_mode", False)),
                            mirror_blobs=bool(body_json.get("mirror_blobs", False)),
                        )
                        self._send_json(res)
                        return
                    if parsed.path == "/api/triage/undo":
                        res = undo_triage_move(target, body_json.get("undo") or {})
                        self._send_json(res)
                        return
                    if parsed.path == "/api/triage/export-quarantine":
                        res = export_quarantine_folder(
                            target,
                            str(body_json.get("destination") or ""),
                        )
                        self._send_json(res)
                        return
                except FileNotFoundError as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.NOT_FOUND)
                    return
                except Exception as exc:
                    self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
                    return

            self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)

    return VanguardHUDHandler


def create_hud_server(
    vault_root: Path | None = None,
    host: str = DEFAULT_HOST,
    port: int = DEFAULT_PORT,
    initial_resume: dict[str, Any] | None = None,
) -> ThreadingHTTPServer:
    """Create a loopback-enforced ThreadingHTTPServer for the Vanguard beta1 Passive Archive HUD."""
    safe_host = validate_loopback_host(host)
    socketserver.TCPServer.allow_reuse_address = True

    class _LoopbackHTTPServer(ThreadingHTTPServer):
        allow_reuse_address = True
        address_family = socket.AF_INET6 if safe_host == "::1" else socket.AF_INET

    server = _LoopbackHTTPServer((safe_host, port), BaseHTTPRequestHandler)
    actual_port = int(server.server_address[1])
    server.RequestHandlerClass = _make_handler(vault_root, safe_host, actual_port, initial_resume=initial_resume)
    return server


def run_hud_server(
    vault_root: Path | None = None,
    host: str = DEFAULT_HOST,
    port: int = DEFAULT_PORT,
    initial_resume: dict[str, Any] | None = None,
) -> None:
    """Start the Vanguard beta1 Passive Archive HUD strictly on loopback until interrupted."""
    server = create_hud_server(vault_root=vault_root, host=host, port=port, initial_resume=initial_resume)
    bound_host, bound_port = server.server_address[0], server.server_address[1]
    target_label = str(vault_root.resolve()) if vault_root else "(unattached — click Pickup Saved or enter any archive path in HUD)"
    print(f"[*] Vanguard beta1 Passive Archive HUD strictly listening on http://{bound_host}:{bound_port}/")
    print(f"[*] Sovereign Isolation: LOOPBACK ONLY (127.0.0.1 / ::1) | Hovered Archive: {target_label}")
    print("[*] Press Ctrl+C to detach cleanly and release the socket.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[*] Detaching Vanguard v3 HUD cleanly...")
    finally:
        server.server_close()
