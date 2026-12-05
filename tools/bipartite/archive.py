"""Passive Archive Manipulator Engine — hover over any archive, stage whole open dir, finalize & detach."""

from __future__ import annotations

import json
import os
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .extractors import classify_file
from .vault import safe_filename

TOOL_ROOT = Path(__file__).resolve().parents[2]
OBSIDIAN_TEMPLATE_DIR = TOOL_ROOT / "assets" / "obsidian_template"
STAGING_QUEUE_REL = Path("_catalog") / "staging_queue.json"
SESSIONS_REL_DIR = Path("_catalog") / "sessions"
PICKUP_CHECKPOINT_REL = Path("_catalog") / "pickup_checkpoint.json"

# Managed archive directories that are skipped when scanning an open directory for unorganized files.
MANAGED_ARCHIVE_DIRS = {
    ".obsidian",
    ".git",
    ".venv",
    "__pycache__",
    "node_modules",
    "01_Daily",
    "02_Files",
    "03_Entities",
    "03_Sources",
    "99_Templates",
    "_blobs",
    "_catalog",
    "_quarantine",
    "_deferred",
    "_trash",
}

MANAGED_ROOT_FILES = {
    "00_Archive_Index.base",
    "AGENTS.md",
    ".gitignore",
}

INBOX_SKIP_SUBDIRS = {"_processed", "_quarantine", "_deferred"}

FORBIDDEN_SYSTEM_ROOTS = {
    Path("/"),
    Path("/etc"),
    Path("/usr"),
    Path("/bin"),
    Path("/sbin"),
    Path("/var"),
    Path("/proc"),
    Path("/sys"),
    Path("/dev"),
    Path("/boot"),
    Path("/lib"),
    Path("/lib64"),
    Path("/root"),
}

PROTECTED_OBSIDIAN_MAIN = Path("/home/thrym/Documents/obsidian_Main").resolve()


def validate_target_archive(target_dir: Path | str, create_if_missing: bool = False) -> Path:
    """Validate that a target archive path is safe to hover over and manipulate."""
    raw = str(target_dir or "").strip()
    if not raw:
        raise ValueError("Target archive directory path is required.")

    resolved = Path(raw).expanduser().resolve()

    if resolved in FORBIDDEN_SYSTEM_ROOTS:
        raise ValueError(f"Refusing to hover over protected system root: {resolved}")

    # Enforce strict read-only protection on obsidian_Main
    try:
        resolved.relative_to(PROTECTED_OBSIDIAN_MAIN)
        raise ValueError(
            f"Refusing to hover over write-protected vault directory: {PROTECTED_OBSIDIAN_MAIN}"
        )
    except ValueError as exc:
        if "Refusing to hover" in str(exc):
            raise

    # Never hover the manipulator onto its own tool source tree
    if (resolved / "tools" / "bipartite" / "archive.py").exists():
        raise ValueError(
            "Refusing to hover Vanguard onto its own tool source directory. "
            "Point --target at an external archive directory instead."
        )

    if not resolved.exists():
        if create_if_missing:
            resolved.mkdir(parents=True, exist_ok=True)
        else:
            raise FileNotFoundError(f"Target archive directory does not exist: {resolved}")
    if not resolved.is_dir():
        raise NotADirectoryError(f"Target path is not a directory: {resolved}")

    return resolved


def is_managed_archive_path(rel_posix: str) -> bool:
    """Return True if a relative archive path belongs to a Vanguard/Obsidian managed directory or root file."""
    parts = Path(rel_posix).parts
    if not parts:
        return True
    if any(p.startswith(".") for p in parts):
        return True
    if parts[0] in MANAGED_ARCHIVE_DIRS:
        return True
    if len(parts) == 1 and parts[0] in MANAGED_ROOT_FILES:
        return True
    if parts[0] == "00_Inbox" and len(parts) > 1 and parts[1] in INBOX_SKIP_SUBDIRS:
        return True
    return False


def infer_folder_entities(rel_posix: str) -> list[str]:
    """Derive clean Partition U topic entity hints from an unorganized file's parent directory path."""
    parts = list(Path(rel_posix).parts[:-1])
    entities: list[str] = []
    skip = {"00_Inbox", "inbox", "misc", "files", "data", "tmp", "temp", "new folder"}
    for part in parts:
        clean = part.strip()
        if not clean or clean.startswith(".") or clean.lower() in skip:
            continue
        pretty = safe_filename(clean.replace("_", " ").replace("-", " ").title())
        if pretty and pretty not in entities:
            entities.append(pretty)
    return entities[:3]


def bootstrap_archive_obsidian(
    target_root: Path,
    template_dir: Path | None = None,
) -> list[str]:
    """Non-destructively prepare a hovered archive for Obsidian 3D Bipartite + Live Daily use.

    Copies ONLY Obsidian configs, 3D plugins, snippets, flat templates, and 00_Archive_Index.base.
    NEVER copies Vanguard Python tool code into the target archive.
    """
    resolved = validate_target_archive(target_root, create_if_missing=True)
    tpl_root = (template_dir or OBSIDIAN_TEMPLATE_DIR).resolve()
    created: list[str] = []

    for sub in [
        "01_Daily",
        "02_Files",
        "03_Entities",
        "03_Sources",
        "99_Templates",
        "_catalog/sessions",
        "_quarantine",
        "_deferred",
        "_trash",
        ".obsidian/snippets",
        ".obsidian/plugins",
    ]:
        p = resolved / sub
        if not p.exists():
            p.mkdir(parents=True, exist_ok=True)
            created.append(f"{sub}/")

    if tpl_root.exists():
        for src in sorted(tpl_root.rglob("*")):
            if not src.is_file():
                continue
            rel = src.relative_to(tpl_root)
            dest = resolved / rel
            if not dest.exists():
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(src, dest)
                created.append(rel.as_posix())

    # Ensure existing .obsidian/app.json shields internal staging/quarantine dirs
    app_json = resolved / ".obsidian" / "app.json"
    if app_json.exists():
        try:
            cfg = json.loads(app_json.read_text(encoding="utf-8"))
            if isinstance(cfg, dict):
                filters = cfg.get("userIgnoreFilters")
                if not isinstance(filters, list):
                    filters = []
                changed = False
                for required in ("_blobs/", "_catalog/", "_quarantine/", "_deferred/", "_trash/"):
                    if required not in filters:
                        filters.append(required)
                        changed = True
                if changed:
                    cfg["userIgnoreFilters"] = filters
                    app_json.write_text(json.dumps(cfg, indent=2) + "\n", encoding="utf-8")
        except Exception:
            pass

    # Ensure .obsidian/daily-notes.json exists and sets autorun: true for Live Daily readiness
    daily_json = resolved / ".obsidian" / "daily-notes.json"
    if not daily_json.exists():
        daily_json.parent.mkdir(parents=True, exist_ok=True)
        daily_json.write_text(
            json.dumps(
                {
                    "folder": "01_Daily",
                    "format": "YYYY-MM-DD",
                    "template": "99_Templates/Daily Anchor (V)",
                    "autorun": True,
                },
                indent=2,
            )
            + "\n",
            encoding="utf-8",
        )
        created.append(".obsidian/daily-notes.json")

    return created


def scan_open_directory(
    target_root: Path,
    subdir: str | None = None,
) -> dict[str, Any]:
    """Recursively discover every unstaged, unorganized file inside the open target archive."""
    resolved = validate_target_archive(target_root)
    scan_root = resolved
    clean_subdir = ""
    if subdir and subdir.strip():
        clean_subdir = subdir.strip().strip("/")
        candidate = (resolved / clean_subdir).resolve()
        try:
            candidate.relative_to(resolved)
        except ValueError as exc:
            raise ValueError(f"Subdirectory escapes target archive: {subdir}") from exc
        if not candidate.exists() or not candidate.is_dir():
            raise FileNotFoundError(f"Subdirectory not found inside archive: {clean_subdir}")
        scan_root = candidate

    discovered: list[dict[str, Any]] = []
    folders: set[str] = set()
    media_breakdown: dict[str, int] = {}
    total_bytes = 0

    for dirpath, dirnames, filenames in os.walk(scan_root, topdown=True, followlinks=False):
        cur_dir = Path(dirpath)
        rel_dir = cur_dir.relative_to(resolved)
        rel_dir_parts = rel_dir.parts

        # Prune managed/hidden/venv/git/node_modules directories in-place so os.walk NEVER descends into them!
        kept_dirs: list[str] = []
        for dname in sorted(dirnames):
            if dname.startswith(".") or dname in MANAGED_ARCHIVE_DIRS:
                continue
            if rel_dir_parts and rel_dir_parts[0] == "00_Inbox" and dname in INBOX_SKIP_SUBDIRS:
                continue
            if not rel_dir_parts and dname == "00_Inbox":
                kept_dirs.append(dname)
                continue
            kept_dirs.append(dname)
        dirnames[:] = kept_dirs

        parent_rel = rel_dir.as_posix()
        for fname in sorted(filenames):
            if fname.startswith("."):
                continue
            rel = fname if parent_rel == "." else f"{parent_rel}/{fname}"
            if is_managed_archive_path(rel):
                continue
            item = cur_dir / fname
            try:
                st = item.stat()
            except OSError:
                continue
            media_class, _, _, _ = classify_file(item)
            size = st.st_size
            total_bytes += size
            media_breakdown[media_class] = media_breakdown.get(media_class, 0) + 1
            if parent_rel != ".":
                folders.add(parent_rel)
            discovered.append(
                {
                    "rel_path": rel,
                    "filename": fname,
                    "media_class": media_class,
                    "size_bytes": size,
                    "folder_entities": infer_folder_entities(rel),
                }
            )

    return {
        "target_root": str(resolved),
        "subdir": clean_subdir,
        "file_count": len(discovered),
        "folder_count": len(folders),
        "folders": sorted(folders)[:50],
        "total_bytes": total_bytes,
        "media_breakdown": media_breakdown,
        "files": discovered,
    }


def load_staging_queue(target_root: Path) -> list[dict[str, Any]]:
    """Load the in-place staging queue index from `_catalog/staging_queue.json`."""
    resolved = target_root.resolve()
    q_path = resolved / STAGING_QUEUE_REL
    if not q_path.exists():
        return []
    try:
        raw = json.loads(q_path.read_text(encoding="utf-8"))
        if not isinstance(raw, list):
            return []
    except Exception:
        return []

    # Fast existence validation without expensive full symlink resolution on every row
    valid: list[dict[str, Any]] = []
    seen: set[str] = set()
    for row in raw:
        if not isinstance(row, dict):
            continue
        rel = str(row.get("rel_path") or "").strip().lstrip("/")
        if not rel or rel in seen or ".." in Path(rel).parts or is_managed_archive_path(rel):
            continue
        candidate = resolved / rel
        if candidate.is_file():
            seen.add(rel)
            valid.append(row)
    return valid


def save_staging_queue(target_root: Path, entries: list[dict[str, Any]]) -> None:
    """Persist the in-place staging queue atomically to `_catalog/staging_queue.json`."""
    resolved = target_root.resolve()
    q_path = resolved / STAGING_QUEUE_REL
    q_path.parent.mkdir(parents=True, exist_ok=True)
    tmp = q_path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    tmp.replace(q_path)


def add_to_staging_queue(target_root: Path, rel_path: str) -> None:
    """Add a single relative path (strictly inside target_root) to the in-place staging queue."""
    resolved = target_root.resolve()
    clean = rel_path.strip().lstrip("/")
    if not clean or is_managed_archive_path(clean):
        return
    existing = load_staging_queue(resolved)
    if any(r.get("rel_path") == clean for r in existing):
        return
    existing.append(
        {
            "rel_path": clean,
            "staged_at": datetime.now(timezone.utc).isoformat(),
            "folder_entities": infer_folder_entities(clean),
        }
    )
    save_staging_queue(resolved, existing)


def remove_from_staging_queue(target_root: Path, rel_path: str) -> None:
    """Remove a processed/moved relative path from `_catalog/staging_queue.json`."""
    resolved = target_root.resolve()
    clean = rel_path.strip().lstrip("/")
    existing = load_staging_queue(resolved)
    updated = [r for r in existing if r.get("rel_path") != clean]
    if len(updated) != len(existing):
        save_staging_queue(resolved, updated)


def stage_whole_directory(
    target_root: Path,
    subdir: str | None = None,
    bootstrap: bool = True,
) -> dict[str, Any]:
    """Stage the ENTIRE open archive directory in-place into Vanguard (zero file copies!)."""
    resolved = validate_target_archive(target_root)
    bootstrapped = bootstrap_archive_obsidian(resolved) if bootstrap else []
    scan = scan_open_directory(resolved, subdir=subdir)

    existing = load_staging_queue(resolved)
    by_rel = {str(r["rel_path"]): r for r in existing}
    now_iso = datetime.now(timezone.utc).isoformat()
    newly_staged = 0

    for item in scan["files"]:
        rel = item["rel_path"]
        if rel not in by_rel:
            by_rel[rel] = {
                "rel_path": rel,
                "staged_at": now_iso,
                "folder_entities": item["folder_entities"],
            }
            newly_staged += 1

    ordered = [by_rel[k] for k in sorted(by_rel.keys())]
    save_staging_queue(resolved, ordered)

    return {
        "ok": True,
        "target_root": str(resolved),
        "subdir": scan["subdir"],
        "newly_staged": newly_staged,
        "total_staged": len(ordered),
        "folder_count": scan["folder_count"],
        "total_bytes": scan["total_bytes"],
        "media_breakdown": scan["media_breakdown"],
        "bootstrapped_count": len(bootstrapped),
    }


def prune_empty_legacy_dirs(target_root: Path) -> list[str]:
    """Remove legacy directories outside managed Vanguard folders that became empty after organizing."""
    resolved = validate_target_archive(target_root)
    removed: list[str] = []

    all_dirs = [p for p in resolved.rglob("*") if p.is_dir()]
    # Bottom-up order (deepest first)
    all_dirs.sort(key=lambda p: len(p.parts), reverse=True)
    for d in all_dirs:
        rel = d.relative_to(resolved).as_posix()
        parts = Path(rel).parts
        if not parts or any(part.startswith(".") for part in parts):
            continue
        if parts[0] in MANAGED_ARCHIVE_DIRS or parts[0] == "00_Inbox":
            continue
        try:
            if not any(d.iterdir()):
                d.rmdir()
                removed.append(rel)
        except OSError:
            continue
    return removed


def get_pickup_state_path() -> Path:
    """Return tool-local pickup bookmark file path (outside target archives; configurable via VANGUARD_STATE_DIR)."""
    override = (os.environ.get("VANGUARD_STATE_DIR") or "").strip()
    base = Path(override).expanduser().resolve() if override else (Path.home() / ".config" / "vanguard-archive")
    return base / "pickup_state.json"


def _read_pickup_bookmark_file() -> dict[str, Any]:
    path = get_pickup_state_path()
    if not path.exists():
        return {"latest": None, "history": []}
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(raw, dict):
            return {
                "latest": raw.get("latest") if isinstance(raw.get("latest"), dict) else None,
                "history": raw.get("history") if isinstance(raw.get("history"), list) else [],
            }
    except Exception:
        pass
    return {"latest": None, "history": []}


def _write_pickup_bookmark_file(data: dict[str, Any]) -> None:
    path = get_pickup_state_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    tmp.replace(path)


def save_pickup_position(
    target_root: Path,
    current_rel_path: str = "",
    window_offset: int = 0,
    subdir_filter: str = "",
    decision_defaults: dict[str, Any] | None = None,
    note: str = "",
) -> dict[str, Any]:
    """Save exact triage position inside `<archive>/_catalog/pickup_checkpoint.json` AND tool-local bookmark.

    Allows detaching cleanly and resuming later via `./vanguard resume` or one-click HUD Pickup with zero hover setup.
    """
    resolved = validate_target_archive(target_root)
    queue = load_staging_queue(resolved)
    rels = [str(r.get("rel_path") or "") for r in queue]

    clean_rel = (current_rel_path or "").strip().lstrip("/")
    computed_offset = max(0, int(window_offset))
    if clean_rel and clean_rel in rels:
        computed_offset = rels.index(clean_rel)
    elif rels:
        computed_offset = min(computed_offset, len(rels) - 1)
        clean_rel = rels[computed_offset]
    else:
        computed_offset = 0
        clean_rel = ""

    checkpoint: dict[str, Any] = {
        "version": "3.0.0-beta.1",
        "target_root": str(resolved),
        "archive_name": resolved.name,
        "current_rel_path": clean_rel,
        "window_offset": computed_offset,
        "pending_count": len(rels),
        "subdir_filter": (subdir_filter or "").strip(),
        "decision_defaults": dict(decision_defaults or {}),
        "note": (note or "").strip(),
        "saved_at": datetime.now(timezone.utc).isoformat(),
    }

    # 1. Write checkpoint inside the archive's shielded _catalog/ folder
    cp_path = resolved / PICKUP_CHECKPOINT_REL
    cp_path.parent.mkdir(parents=True, exist_ok=True)
    tmp = cp_path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(checkpoint, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    tmp.replace(cp_path)

    # 2. Update tool-local pickup bookmark so user can resume later without re-hovering
    bookmark = _read_pickup_bookmark_file()
    history = [
        item
        for item in bookmark.get("history", [])
        if isinstance(item, dict) and str(item.get("target_root") or "") != str(resolved)
    ]
    history.insert(0, checkpoint)
    bookmark = {"latest": checkpoint, "history": history[:10]}
    _write_pickup_bookmark_file(bookmark)

    return {
        "ok": True,
        "checkpoint": checkpoint,
        "checkpoint_path": PICKUP_CHECKPOINT_REL.as_posix(),
        "bookmark_path": str(get_pickup_state_path()),
    }


def load_saved_pickup_state() -> dict[str, Any]:
    """Return the saved tool-local pickup bookmark(s) for zero-hover resume."""
    raw = _read_pickup_bookmark_file()
    valid_history: list[dict[str, Any]] = []
    for item in raw.get("history", []):
        if not isinstance(item, dict):
            continue
        t_str = str(item.get("target_root") or "").strip()
        if not t_str:
            continue
        t_path = Path(t_str)
        if not t_path.is_dir():
            continue
        # Refresh live pending_count from archive checkpoint/queue if available
        cp_path = t_path / PICKUP_CHECKPOINT_REL
        if cp_path.is_file():
            try:
                cp = json.loads(cp_path.read_text(encoding="utf-8"))
                if isinstance(cp, dict):
                    item = {**item, **cp}
            except Exception:
                pass
        valid_history.append(item)

    latest = valid_history[0] if valid_history else None
    return {
        "has_saved": latest is not None,
        "latest": latest,
        "history": valid_history,
    }


def resolve_pickup_resume(target_root: Path | None = None) -> dict[str, Any]:
    """Resolve and validate a saved pickup position (no hover required when target_root is None)."""
    saved = load_saved_pickup_state()
    chosen: dict[str, Any] | None = None

    if target_root is not None:
        resolved = validate_target_archive(target_root)
        cp_path = resolved / PICKUP_CHECKPOINT_REL
        if cp_path.is_file():
            try:
                chosen = json.loads(cp_path.read_text(encoding="utf-8"))
            except Exception:
                chosen = None
        if not chosen:
            for item in saved["history"]:
                if Path(str(item.get("target_root") or "")).resolve() == resolved:
                    chosen = item
                    break
        if not chosen:
            chosen = {
                "target_root": str(resolved),
                "archive_name": resolved.name,
                "current_rel_path": "",
                "window_offset": 0,
                "subdir_filter": "",
                "decision_defaults": {},
                "note": "",
                "saved_at": "",
            }
    else:
        chosen = saved["latest"]
        if not chosen:
            raise FileNotFoundError("No saved pickup position found. Hover an archive and click Save Position first.")
        resolved = validate_target_archive(str(chosen.get("target_root") or ""))

    queue = load_staging_queue(resolved)
    rels = [str(r.get("rel_path") or "") for r in queue]
    saved_rel = str(chosen.get("current_rel_path") or "").strip().lstrip("/")
    resume_offset = max(0, int(chosen.get("window_offset") or 0))
    if saved_rel and saved_rel in rels:
        resume_offset = rels.index(saved_rel)
    elif rels:
        resume_offset = min(resume_offset, len(rels) - 1)
        saved_rel = rels[resume_offset]
    else:
        resume_offset = 0
        saved_rel = ""

    return {
        "ok": True,
        "target_root": str(resolved),
        "archive_name": resolved.name,
        "current_rel_path": saved_rel,
        "resume_offset": resume_offset,
        "pending_count": len(rels),
        "subdir_filter": str(chosen.get("subdir_filter") or ""),
        "decision_defaults": chosen.get("decision_defaults") if isinstance(chosen.get("decision_defaults"), dict) else {},
        "note": str(chosen.get("note") or ""),
        "saved_at": str(chosen.get("saved_at") or ""),
    }


def clear_pickup_position(target_root: Path | None = None) -> dict[str, Any]:
    """Clear a saved pickup checkpoint (either for a specific archive or the latest saved bookmark)."""
    bookmark = _read_pickup_bookmark_file()
    removed_paths: list[str] = []

    if target_root is not None:
        resolved_str = str(Path(target_root).expanduser().resolve())
        cp_path = Path(resolved_str) / PICKUP_CHECKPOINT_REL
        if cp_path.is_file():
            cp_path.unlink()
        new_hist = [
            item
            for item in bookmark.get("history", [])
            if isinstance(item, dict) and str(item.get("target_root") or "") != resolved_str
        ]
        removed_paths.append(resolved_str)
    else:
        if isinstance(bookmark.get("latest"), dict):
            t_str = str(bookmark["latest"].get("target_root") or "")
            if t_str:
                cp_path = Path(t_str) / PICKUP_CHECKPOINT_REL
                if cp_path.is_file():
                    cp_path.unlink()
                removed_paths.append(t_str)
        new_hist = bookmark.get("history", [])[1:] if bookmark.get("history") else []

    new_latest = new_hist[0] if new_hist else None
    _write_pickup_bookmark_file({"latest": new_latest, "history": new_hist[:10]})
    return {"ok": True, "cleared": removed_paths}
