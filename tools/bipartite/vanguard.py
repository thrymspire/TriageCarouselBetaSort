"""Vanguard v3 Passive Archive Manipulator orchestrator: hover, stage, organize, finalize, verify, init, export, doctor, contract, guide, hud."""

from __future__ import annotations

import argparse
import importlib.util
import json
import shutil
import sys
import tarfile
from dataclasses import asdict, dataclass, field
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

from .archive import (
    SESSIONS_REL_DIR,
    TOOL_ROOT,
    bootstrap_archive_obsidian,
    load_staging_queue,
    prune_empty_legacy_dirs,
    resolve_pickup_resume,
    save_pickup_position,
    scan_open_directory,
    stage_whole_directory,
    validate_target_archive,
)
from .atlas import (
    apply_obsidian_optical_atlas,
    compile_optical_atlas,
    get_atlas_builder,
    get_atlas_server_module,
    optical_atlas_status,
)
from .audit import DEFAULT_MAX_STUB_KB, audit_vault, compute_stats
from .blobs import (
    BLOBS_ROOT_DIR,
    build_unified_catalog,
    load_catalog,
    resolve_blob_path,
    sha256_file,
)
from .contracts import (
    GUIDE_SECTIONS,
    format_contract_text,
    format_guide_text,
    load_contract,
)
from .fix_uu import fix_uu_edges
from .hud import DEFAULT_HOST, DEFAULT_PORT, run_hud_server, validate_loopback_host
from .manifest import MANIFEST_REL_PATH, prepare_live_daily, rebuild_obsidian_manifest
from .triage import commit_triage_decision, detect_sensitivity_hints, infer_recommended_domain


@dataclass(frozen=True)
class BoundaryCheck:
    boundary_id: str
    name: str
    passed: bool
    detail: str


@dataclass
class VerificationReport:
    vault_root: str
    timestamp_utc: str
    strict: bool
    checks: list[BoundaryCheck] = field(default_factory=list)
    files_hashed: int = 0
    blob_errors: list[str] = field(default_factory=list)
    audit_errors: int = 0
    audit_warnings: int = 0

    @property
    def blobs_checked(self) -> int:
        return self.files_hashed

    @property
    def passed(self) -> bool:
        return all(c.passed for c in self.checks)

    def to_dict(self) -> dict[str, Any]:
        return {
            "vault_root": self.vault_root,
            "timestamp_utc": self.timestamp_utc,
            "strict": self.strict,
            "passed": self.passed,
            "files_hashed": self.files_hashed,
            "blobs_checked": self.files_hashed,
            "blob_errors": self.blob_errors,
            "audit_errors": self.audit_errors,
            "audit_warnings": self.audit_warnings,
            "checks": [asdict(c) for c in self.checks],
        }

    def format_text(self) -> str:
        status = "PASS" if self.passed else "FAIL"
        lines = [
            f"VANGUARD v3 ARCHIVE VERIFICATION [{status}] — {self.vault_root}",
            f"  Timestamp     : {self.timestamp_utc}",
            f"  Files hashed  : {self.files_hashed} ({len(self.blob_errors)} error(s))",
            f"  Graph audit   : {self.audit_errors} error(s), {self.audit_warnings} warning(s)",
            "",
        ]
        for chk in self.checks:
            mark = "PASS" if chk.passed else "FAIL"
            lines.append(f"  [{mark}] {chk.boundary_id:12} {chk.name} — {chk.detail}")
        if self.blob_errors:
            lines.append("\nFile / Blob Integrity Errors:")
            for err in self.blob_errors:
                lines.append(f"  - {err}")
        return "\n".join(lines)


def verify_vault_boundaries(
    vault_root: Path,
    verify_blobs: bool = True,
    strict: bool = True,
    max_stub_kb: int = DEFAULT_MAX_STUB_KB,
) -> VerificationReport:
    """Verify all 5 Vanguard v3 boundary contracts across network, containment, graph/properties, SHA-256, and future hooks."""
    resolved = vault_root.resolve()
    now_iso = datetime.now(timezone.utc).isoformat()
    report = VerificationReport(vault_root=str(resolved), timestamp_utc=now_iso, strict=strict)

    # 1. BND-NET-01: Loopback isolation self-test
    net_ok = True
    for bad in ("", "0.0.0.0", "10.10.10.233"):
        try:
            validate_loopback_host(bad)
            net_ok = False
        except ValueError:
            pass
    try:
        assert validate_loopback_host("127.0.0.1") == "127.0.0.1"
        assert validate_loopback_host("::1") == "::1"
    except Exception:
        net_ok = False
    report.checks.append(
        BoundaryCheck(
            "BND-NET-01",
            "Sovereign Loopback Isolation",
            net_ok,
            "127.0.0.1 / ::1 accepted; 0.0.0.0, empty host, and LAN IPs hard-blocked."
            if net_ok
            else "Loopback validation self-test failed!",
        )
    )

    # 2. BND-FS-02: Archive structure, zero tool code pollution, & Obsidian indexer shield
    required_dirs = ["01_Daily", "02_Files", "03_Entities", "03_Sources"]
    missing_dirs = [d for d in required_dirs if not (resolved / d).exists()]
    tool_leaked = (resolved / "tools" / "bipartite").exists()
    app_json = resolved / ".obsidian" / "app.json"
    shield_ok = False
    if app_json.exists():
        try:
            app_cfg = json.loads(app_json.read_text(encoding="utf-8"))
            filters = app_cfg.get("userIgnoreFilters", [])
            shield_ok = (
                isinstance(filters, list)
                and "_catalog/" in filters
                and "_quarantine/" in filters
                and "_deferred/" in filters
            )
        except Exception:
            shield_ok = False
    fs_ok = not missing_dirs and not tool_leaked and (shield_ok or not app_json.exists())
    if tool_leaked:
        fs_detail = "Manipulator source code detected inside target archive (tools/bipartite/)."
    elif missing_dirs:
        fs_detail = f"Missing archive directories: {missing_dirs}"
    elif app_json.exists() and not shield_ok:
        fs_detail = ".obsidian/app.json missing `_catalog/`, `_quarantine/`, or `_deferred/` in userIgnoreFilters."
    else:
        fs_detail = "Archive folders clean, zero tool code pollution, Obsidian userIgnoreFilters active."
    report.checks.append(BoundaryCheck("BND-FS-02", "Passive Archive Containment & Shield", fs_ok, fs_detail))

    # 3. BND-GRAPH-03: Strict bipartite audit + Flat Obsidian Properties + Archive Manifest check
    audit = audit_vault(resolved, max_stub_kb=max_stub_kb)
    report.audit_errors = len(audit.errors)
    report.audit_warnings = len(audit.warnings)
    manifest_present = (resolved / MANIFEST_REL_PATH).exists()
    graph_ok = audit.is_clean(strict=strict) and (manifest_present or audit.notes_scanned == 0)
    manifest_note = "Archive Manifest.md present" if manifest_present else "Archive Manifest.md missing"
    report.checks.append(
        BoundaryCheck(
            "BND-GRAPH-03",
            "Bipartite 3D Graph & Flat Obsidian Properties",
            graph_ok,
            f"{audit.notes_scanned} notes, {len(audit.edges)} edges, "
            f"{report.audit_errors} error(s), {report.audit_warnings} warning(s); {manifest_note}.",
        )
    )

    # 4. BND-STORE-04: Cryptographic SHA-256 verification on organized files in 02_Files/ (and optional _blobs/)
    catalog_items = load_catalog(resolved)
    files_hashed = 0
    blob_errors: list[str] = []
    if verify_blobs:
        checked_paths: set[str] = set()
        for item in catalog_items:
            sha = str(item.get("sha256") or "").strip().lower()
            if not sha:
                continue
            org_rel = str(item.get("organized_path") or "").strip()
            blob_rel = str(item.get("local_blob_path") or "").strip()

            if org_rel:
                org_path = (resolved / org_rel).resolve()
                if not org_path.is_file():
                    blob_errors.append(f"Missing organized file '{org_rel}' for '{item.get('title')}' (sha256={sha[:12]}).")
                elif org_rel not in checked_paths:
                    checked_paths.add(org_rel)
                    actual = sha256_file(org_path)
                    files_hashed += 1
                    if actual != sha:
                        blob_errors.append(
                            f"Hash mismatch on {org_rel}: expected {sha[:12]}, got {actual[:12]}."
                        )

            if blob_rel:
                blob_path = resolve_blob_path(resolved, sha)
                if blob_path is None:
                    blob_errors.append(f"Missing mirrored blob for '{item.get('title')}' (sha256={sha[:12]}).")
                elif blob_rel not in checked_paths:
                    checked_paths.add(blob_rel)
                    actual = sha256_file(blob_path)
                    files_hashed += 1
                    if actual != sha:
                        blob_errors.append(
                            f"Blob hash mismatch on {blob_rel}: expected {sha[:12]}, got {actual[:12]}."
                        )

        # Also check any stray mirrored blobs in _blobs/sha256/
        blobs_root = resolved / BLOBS_ROOT_DIR
        if blobs_root.exists():
            for p in sorted(blobs_root.rglob("*")):
                if not p.is_file():
                    continue
                rel = p.relative_to(resolved).as_posix()
                if rel in checked_paths:
                    continue
                expected_sha = p.stem.lower()
                actual = sha256_file(p)
                files_hashed += 1
                if actual != expected_sha:
                    blob_errors.append(
                        f"Stored blob hash mismatch at {rel}: filename={expected_sha[:12]} actual={actual[:12]}."
                    )

    report.files_hashed = files_hashed
    report.blob_errors = blob_errors
    store_ok = len(blob_errors) == 0
    report.checks.append(
        BoundaryCheck(
            "BND-STORE-04",
            "Organized File SHA-256 Integrity & Stub Ceiling",
            store_ok,
            f"Verified {files_hashed} organized/mirrored file(s) cleanly (0 corrupt/missing)."
            if store_ok
            else f"{len(blob_errors)} file integrity failure(s) detected.",
        )
    )

    # 5. BND-SCALE-05: Future optional RAG & SeaweedFS hooks present on catalog entries
    valid_stages = {"staged", "organized", "indexed", "ranked"}
    bad_hooks = [
        str(item.get("title") or item.get("sha256", "?"))
        for item in catalog_items
        if not isinstance(item.get("pipeline"), dict)
        or item["pipeline"].get("stage") not in valid_stages
        or "rag_status" not in item["pipeline"]
    ]
    scale_ok = len(bad_hooks) == 0
    report.checks.append(
        BoundaryCheck(
            "BND-SCALE-05",
            "Future RAG & SeaweedFS Optional Hook Schema",
            scale_ok,
            f"{len(catalog_items)} catalog row(s) carry valid inert RAG & SeaweedFS hooks."
            if scale_ok
            else f"{len(bad_hooks)} catalog row(s) missing valid pipeline hooks.",
        )
    )

    return report


def batch_organize_staged(
    target_root: Path,
    default_domain: str | None = None,
    copy_mode: bool = False,
    mirror_blobs: bool = False,
    skip_sensitive: bool = True,
    dry_run: bool = False,
) -> dict[str, Any]:
    """Batch-organize staged open-dir files into `02_Files/<Domain>/<MediaClass>/` (skipping flagged sensitive files)."""
    resolved = validate_target_archive(target_root)
    bootstrap_archive_obsidian(resolved)
    queue = load_staging_queue(resolved)
    organized: list[dict[str, Any]] = []
    skipped_sensitive: list[str] = []

    for row in queue:
        rel = str(row.get("rel_path") or "")
        fpath = resolved / rel
        if not fpath.is_file():
            continue
        hints = detect_sensitivity_hints(fpath)
        if skip_sensitive and hints:
            skipped_sensitive.append(rel)
            continue

        from .extractors import classify_file

        media_class, _, _, _ = classify_file(fpath)
        domain = default_domain or infer_recommended_domain(rel, media_class)
        decision = {
            "sensitivity": "internal",
            "disposition": "approve_ingest",
            "partition_role": "v_source_stub",
            "retention_policy": "seaweedfs_immutable",
            "rag_policy": "rag_eligible",
            "domain": domain,
        }
        if dry_run:
            organized.append({"rel_path": rel, "domain": domain, "media_class": media_class, "dry_run": True})
        else:
            res = commit_triage_decision(
                resolved,
                rel,
                decision,
                copy_mode=copy_mode,
                mirror_blobs=mirror_blobs,
            )
            organized.append(
                {
                    "rel_path": rel,
                    "organized_path": res.get("organized_path"),
                    "stub_path": res.get("markup_path"),
                    "domain": domain,
                }
            )

    return {
        "ok": True,
        "dry_run": dry_run,
        "organized_count": len(organized),
        "skipped_sensitive_count": len(skipped_sensitive),
        "skipped_sensitive": skipped_sensitive,
        "organized": organized,
    }


def finalize_archive(
    target_root: Path,
    prune_empty: bool = False,
    auto_mediate: bool = False,
    prepare_daily: bool = True,
    dry_run: bool = False,
    strict: bool = True,
) -> dict[str, Any]:
    """Finalize a hovered archive: rebuild Obsidian Manifest, prime Live Daily, verify all boundaries, seal receipt."""
    resolved = validate_target_archive(target_root)
    started = datetime.now(timezone.utc)

    bootstrapped = [] if dry_run else bootstrap_archive_obsidian(resolved)
    fix_rep = fix_uu_edges(resolved, dry_run=(dry_run or not auto_mediate))

    daily_rel = f"01_Daily/{date.today().isoformat()}.md"
    if prepare_daily and not dry_run:
        daily_path = prepare_live_daily(resolved)
        daily_rel = daily_path.relative_to(resolved).as_posix()

    manifest_info = rebuild_obsidian_manifest(resolved, dry_run=dry_run)
    pruned_dirs = [] if (dry_run or not prune_empty) else prune_empty_legacy_dirs(resolved)
    verify_rep = verify_vault_boundaries(resolved, verify_blobs=True, strict=strict)
    stats = compute_stats(resolved)
    open_scan = scan_open_directory(resolved)

    finished = datetime.now(timezone.utc)
    duration_ms = int((finished - started).total_seconds() * 1000)

    receipt: dict[str, Any] = {
        "session_id": started.strftime("%Y%m%dT%H%M%SZ"),
        "target_root": str(resolved),
        "started_utc": started.isoformat(),
        "finished_utc": finished.isoformat(),
        "duration_ms": duration_ms,
        "dry_run": dry_run,
        "bootstrapped_count": len(bootstrapped),
        "manifest_path": manifest_info["manifest_path"],
        "daily_note_path": daily_rel,
        "daily_ready": (resolved / daily_rel).exists(),
        "pruned_empty_dirs": pruned_dirs,
        "remaining_unstaged_files": open_scan["file_count"],
        "mediation": {
            "planned_count": len(fix_rep.mediations),
            "created_stubs": fix_rep.created_stubs,
            "updated_entities": fix_rep.updated_entities,
        },
        "verification": verify_rep.to_dict(),
        "stats": stats,
        "passed": verify_rep.passed,
        "ready_to_detach": verify_rep.passed and (resolved / manifest_info["manifest_path"]).exists(),
    }

    if not dry_run:
        sessions_dir = resolved / SESSIONS_REL_DIR
        sessions_dir.mkdir(parents=True, exist_ok=True)
        receipt_path = sessions_dir / f"{receipt['session_id']}_session.json"
        receipt_path.write_text(json.dumps(receipt, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        receipt["receipt_path"] = receipt_path.relative_to(resolved).as_posix()

    return receipt


def list_recent_sessions(vault_root: Path, limit: int = 10) -> list[dict[str, Any]]:
    sessions_dir = vault_root.resolve() / SESSIONS_REL_DIR
    if not sessions_dir.exists():
        return []
    files = sorted(sessions_dir.glob("*_session.json"), reverse=True)[:limit]
    out: list[dict[str, Any]] = []
    for f in files:
        try:
            data = json.loads(f.read_text(encoding="utf-8"))
            out.append(
                {
                    "session_id": data.get("session_id", f.stem),
                    "started_utc": data.get("started_utc", ""),
                    "duration_ms": data.get("duration_ms", 0),
                    "passed": bool(data.get("passed", False)),
                    "ready_to_detach": bool(data.get("ready_to_detach", False)),
                    "files_hashed": int((data.get("verification") or {}).get("files_hashed", 0)),
                    "pruned_count": len(data.get("pruned_empty_dirs") or []),
                    "receipt_path": f.relative_to(vault_root.resolve()).as_posix(),
                }
            )
        except Exception:
            continue
    return out


def bootstrap_portable_vault(target_dir: Path, template_root: Path | None = None) -> list[str]:
    """Initialize a fresh standalone Obsidian 3D Bipartite archive (Manifest + Live Daily ready)."""
    created = bootstrap_archive_obsidian(target_dir, template_dir=template_root)
    resolved = target_dir.resolve()
    prepare_live_daily(resolved)
    rebuild_obsidian_manifest(resolved)
    if MANIFEST_REL_PATH not in created:
        created.append(MANIFEST_REL_PATH)
    daily_rel = f"01_Daily/{date.today().isoformat()}.md"
    if daily_rel not in created:
        created.append(daily_rel)
    return created


def export_vault(
    vault_root: Path,
    mode: str = "seaweedfs",
    out_path: Path | None = None,
    include_files: bool = False,
) -> dict[str, Any]:
    """Export a future SeaweedFS sync plan, a portable .tar.gz archive bundle, or move quarantine uncompressed."""
    resolved = vault_root.resolve()

    if mode == "seaweedfs":
        items = load_catalog(resolved)
        plan_entries = []
        total_bytes = 0
        for item in items:
            sha = str(item.get("sha256") or "")
            if not sha or not item.get("seaweedfs_sync_allowed", False):
                continue
            org_rel = str(item.get("organized_path") or "")
            local_exists = bool(org_rel and (resolved / org_rel).is_file()) or (resolve_blob_path(resolved, sha) is not None)
            size = int(item.get("size_bytes") or 0)
            total_bytes += size
            plan_entries.append(
                {
                    "sha256": sha,
                    "organized_path": org_rel,
                    "local_blob_path": item.get("local_blob_path") or "",
                    "local_exists": local_exists,
                    "seaweedfs_bucket_key": item.get("seaweedfs_bucket_key"),
                    "content_type": item.get("content_type"),
                    "size_bytes": size,
                    "source_note_rel_path": item.get("source_note_rel_path"),
                    "pipeline": item.get("pipeline"),
                }
            )
        plan = {
            "schema_version": "2.0.0",
            "status": "future_sync_plan_only",
            "generated_utc": datetime.now(timezone.utc).isoformat(),
            "archive_root": str(resolved),
            "object_count": len(plan_entries),
            "total_bytes": total_bytes,
            "objects": plan_entries,
        }
        dest = out_path or (resolved / "_catalog" / "seaweedfs_sync_plan.json")
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(json.dumps(plan, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        return {"mode": "seaweedfs", "output": str(dest), "object_count": len(plan_entries), "total_bytes": total_bytes}

    if mode == "bundle":
        ts = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        dest = out_path or (resolved / "_catalog" / f"vanguard_archive_{ts}.tar.gz")
        dest.parent.mkdir(parents=True, exist_ok=True)
        include_roots = [
            "00_Archive_Index.base",
            "01_Daily",
            "03_Entities",
            "03_Sources",
            "99_Templates",
            "_catalog",
            ".obsidian",
        ]
        if include_files:
            include_roots.append("02_Files")
            if (resolved / "_blobs").exists():
                include_roots.append("_blobs")

        added = 0
        with tarfile.open(dest, "w:gz") as tf:
            for rel in include_roots:
                p = resolved / rel
                if not p.exists():
                    continue
                if p.is_file():
                    tf.add(p, arcname=rel)
                    added += 1
                    continue
                for child in sorted(p.rglob("*")):
                    if not child.is_file():
                        continue
                    rel_child = child.relative_to(resolved).as_posix()
                    if child.name.startswith("workspace") and rel_child.startswith(".obsidian/"):
                        continue
                    if child == dest or rel_child.endswith(".tar.gz"):
                        continue
                    tf.add(child, arcname=rel_child)
                    added += 1
        return {
            "mode": "bundle",
            "output": str(dest),
            "files_archived": added,
            "include_files": include_files,
            "bundle_bytes": dest.stat().st_size,
        }

    if mode == "quarantine":
        from .triage import export_quarantine_folder

        if out_path is None:
            raise ValueError("--out <destination_dir> is required for --mode quarantine.")
        res = export_quarantine_folder(resolved, str(out_path))
        return {"mode": "quarantine", "output": res["destination"], **res}

    if mode == "optical-atlas":
        return compile_optical_atlas(resolved, output_path=out_path, fmt="vanguard-archive")

    raise ValueError(f"Unsupported export mode {mode!r}; use 'seaweedfs', 'bundle', 'quarantine', or 'optical-atlas'.")


def run_doctor(vault_root: Path | None = None) -> dict[str, Any]:
    """Inspect runtime dependencies, bundled Obsidian templates, and optional target archive health."""
    deps = {
        pkg: importlib.util.find_spec(mod) is not None
        for pkg, mod in [("PyYAML", "yaml"), ("pypdf", "pypdf"), ("Pillow", "PIL")]
    }
    tpl_plugins = TOOL_ROOT / "assets" / "obsidian_template" / ".obsidian" / "plugins"
    bundled_plugins = sorted(p.name for p in tpl_plugins.iterdir() if p.is_dir()) if tpl_plugins.exists() else []

    atlas_info = optical_atlas_status(vault_root)
    out: dict[str, Any] = {
        "tool_root": str(TOOL_ROOT),
        "mode": "passive-archive-manipulator-optical-atlas",
        "python_version": sys.version.split()[0],
        "uv_available": shutil.which("uv") is not None,
        "dependencies": deps,
        "bundled_obsidian_plugins": bundled_plugins,
        "optical_atlas_bundled": atlas_info["bundled"],
        "optical_atlas_adapters": atlas_info["adapters"],
        "optical_atlas_themes": atlas_info["themes"],
        "contract_file_present": (TOOL_ROOT / "contracts" / "vanguard.contract.json").exists(),
        "future_features_plan_present": (TOOL_ROOT / "docs" / "FUTURE_FEATURES_PLAN.md").exists(),
        "manpage_present": (TOOL_ROOT / "man" / "man1" / "bipartite-ingest.1").exists(),
    }

    if vault_root is not None:
        resolved = vault_root.resolve()
        if resolved.exists() and not (resolved / "tools" / "bipartite" / "archive.py").exists():
            verify = verify_vault_boundaries(resolved, verify_blobs=True, strict=False)
            sessions = list_recent_sessions(resolved, limit=5)
            out["target_archive"] = str(resolved)
            out["boundary_verification_passed"] = verify.passed
            out["recent_sessions_count"] = len(sessions)
            out["last_session"] = sessions[0] if sessions else None
    return out


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="vanguard",
        description="Vanguard v3 Passive Archive Manipulator — hover over any archive, stage whole open dir, swipe-organize into folders, emit Obsidian 3D bipartite manifest + Live Daily, and detach.",
    )
    parser.add_argument(
        "--target",
        "--vault",
        dest="target",
        type=Path,
        default=None,
        help="Path to the target archive directory to hover over and organize.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    # hover (primary passive entry point)
    p_hover = sub.add_parser("hover", help="Hover Vanguard over TARGET_DIR, bootstrap Obsidian 3D assets, optionally stage whole dir, and open 127.0.0.1 HUD.")
    p_hover.add_argument("target_dir", type=Path, help="Target archive directory to hover over.")
    p_hover.add_argument("--stage", action="store_true", help="Automatically stage the entire open directory on launch.")
    p_hover.add_argument("--host", default=DEFAULT_HOST)
    p_hover.add_argument("--port", type=int, default=DEFAULT_PORT)

    # resume (zero-hover pickup!)
    p_res = sub.add_parser("resume", help="Resume your last saved triage position WITHOUT re-hovering (launches 127.0.0.1 HUD at exact saved card).")
    p_res.add_argument("target_dir", type=Path, nargs="?", default=None, help="Optional specific archive to resume; omit to auto-pick last saved position.")
    p_res.add_argument("--host", default=DEFAULT_HOST)
    p_res.add_argument("--port", type=int, default=DEFAULT_PORT)

    # save-position
    p_save = sub.add_parser("save-position", help="Save a pickup checkpoint for TARGET_DIR so you can resume later without hovering.")
    p_save.add_argument("target_dir", type=Path, nargs="?", default=None)
    p_save.add_argument("--card", default="", help="Relative path of the current card.")
    p_save.add_argument("--offset", type=int, default=0, help="Queue offset.")
    p_save.add_argument("--note", default="", help="Optional bookmark note.")
    p_save.add_argument("--json", action="store_true", dest="as_json")

    # stage
    p_stage = sub.add_parser("stage", help="Non-destructively stage the entire open target directory in-place into Vanguard.")
    p_stage.add_argument("target_dir", type=Path, nargs="?", default=None, help="Target archive directory (or pass --target).")
    p_stage.add_argument("--subdir", default=None, help="Optional relative subdirectory inside target archive to stage.")
    p_stage.add_argument("--json", action="store_true", dest="as_json")

    # organize
    p_org = sub.add_parser("organize", help="Batch-organize staged non-sensitive files into 02_Files/<Domain>/<MediaClass>/ + Partition V stubs.")
    p_org.add_argument("target_dir", type=Path, nargs="?", default=None)
    p_org.add_argument("--domain", default=None, help="Override target folder domain for all organized files.")
    p_org.add_argument("--copy", action="store_true", dest="copy_mode", help="Copy files instead of moving in-place.")
    p_org.add_argument("--mirror-blobs", action="store_true", help="Also mirror copies into _blobs/sha256/.")
    p_org.add_argument("--dry-run", action="store_true")
    p_org.add_argument("--json", action="store_true", dest="as_json")

    # finalize
    p_fin = sub.add_parser("finalize", help="Rebuild Obsidian 3D Manifest, prime Live Daily, verify all boundaries, and prepare archive to detach.")
    p_fin.add_argument("target_dir", type=Path, nargs="?", default=None)
    p_fin.add_argument("--prune-empty", action="store_true", help="Remove empty legacy subdirectories left behind after moving files.")
    p_fin.add_argument("--auto-mediate", action="store_true", help="Auto-mediate any illegal U -> U edges into U-V-U stubs.")
    p_fin.add_argument("--dry-run", action="store_true")
    p_fin.add_argument("--json", action="store_true", dest="as_json")

    # init
    p_init = sub.add_parser("init", help="Bootstrap a fresh standalone Obsidian 3D Bipartite archive at TARGET_DIR.")
    p_init.add_argument("target_dir", type=Path, help="Destination directory for the new archive.")

    # verify
    p_verify = sub.add_parser("verify", help="Verify all 5 boundary contracts, flat Obsidian Properties, and SHA-256 hashes on 02_Files/.")
    p_verify.add_argument("target_dir", type=Path, nargs="?", default=None)
    p_verify.add_argument("--skip-blobs", action="store_true", help="Skip SHA-256 file re-hashing.")
    p_verify.add_argument("--non-strict", action="store_true", help="Allow audit warnings without failing.")
    p_verify.add_argument("--json", action="store_true", dest="as_json")

    # export
    p_exp = sub.add_parser("export", help="Export a SeaweedFS sync plan, portable .tar.gz bundle, uncompressed quarantine move, or standalone Optical Atlas HTML.")
    p_exp.add_argument("--mode", choices=["seaweedfs", "bundle", "quarantine", "optical-atlas"], default="seaweedfs")
    p_exp.add_argument("--out", type=Path, default=None)
    p_exp.add_argument("--include-files", "--include-blobs", dest="include_files", action="store_true", help="Include 02_Files/ inside bundle tar.gz.")
    p_exp.add_argument("--json", action="store_true", dest="as_json")

    # atlas (universal Optical Atlas standalone HTML compiler)
    p_atlas = sub.add_parser("atlas", help="Compile a Vanguard archive OR any JSON/Markdown/folder/CSV/TSV/TXT into a zero-network Optical Atlas .html artifact.")
    p_atlas.add_argument("source", nargs="?", default=None, help="Vanguard archive dir, JSON/MD/CSV/TXT file, notes folder, or '-' for stdin (defaults to --target).")
    p_atlas.add_argument("output", type=Path, nargs="?", default=None, help="Output standalone .html path.")
    p_atlas.add_argument("--format", "-f", dest="atlas_format", default=None, help="Explicit format (vanguard-archive, json, markdown, folder, csv, tsv, text).")
    p_atlas.add_argument("--adapter", default=None, help="Custom Python ingestion hook ('module.path:function_name').")
    p_atlas.add_argument("--title", default=None, help="Override Optical Atlas artifact title.")
    p_atlas.add_argument("--description", default=None, help="Override Optical Atlas description.")
    p_atlas.add_argument("--theme", choices=["aurora", "abyss", "arctic", "ocean", "violet"], default=None, help="Color theme.")
    p_atlas.add_argument("--view", choices=["atlas", "catalog"], default=None, help="Initial view.")
    p_atlas.add_argument("--no-globe", action="store_true", help="Disable 3D optical globe and render pure Field Cards.")
    p_atlas.add_argument("--include-staged", action="store_true", help="Include non-sensitive staged triage items when compiling an archive.")
    p_atlas.add_argument("--emit-json", type=Path, default=None, help="Also save intermediate validated context JSON.")
    p_atlas.add_argument("--json", action="store_true", dest="as_json")

    # atlas-serve (Optical Atlas live-reload 127.0.0.1 workbench)
    p_aserve = sub.add_parser("atlas-serve", help="Launch the Optical Atlas live-reload workbench strictly on 127.0.0.1.")
    p_aserve.add_argument("--source", type=Path, default=None, help="Input JSON/MD/CSV/folder (defaults to bundled greek-ethics demo).")
    p_aserve.add_argument("--host", default=DEFAULT_HOST)
    p_aserve.add_argument("--port", type=int, default=8742)
    p_aserve.add_argument("--theme", choices=["aurora", "abyss", "arctic", "ocean", "violet"], default=None)

    # apply-obsidian (Deploy Optical Atlas Cyan-Purple UI & 3D Bipartite Sphere to any writable Obsidian vault)
    p_obs = sub.add_parser("apply-obsidian", help="Apply Optical Atlas Cyan-Purple UI & cyclic-safe 3D Bipartite Sphere HUD to a writable Obsidian vault.")
    p_obs.add_argument("vault_dir", type=Path, help="Target Obsidian vault root directory (must contain .obsidian/).")
    p_obs.add_argument("--dry-run", action="store_true", help="Preview changes without modifying files.")
    p_obs.add_argument("--css-and-config-only", action="store_true", help="Only update CSS snippet and JSON configs (skip plugin main.js).")
    p_obs.add_argument("--json", action="store_true", dest="as_json")

    # doctor
    p_doc = sub.add_parser("doctor", help="Diagnose runtime dependencies, bundled 3D plugins, and optional target archive health.")
    p_doc.add_argument("--json", action="store_true", dest="as_json")

    # contract
    p_con = sub.add_parser("contract", help="Display Vanguard v3 passive archive boundary contracts.")
    p_con.add_argument("--json", action="store_true", dest="as_json")

    # guide
    p_guide = sub.add_parser("guide", help="Display the built-in Vanguard v3 operating manual.")
    p_guide.add_argument("topic", nargs="?", default="all", choices=["all", *GUIDE_SECTIONS.keys()])

    # hud
    p_hud = sub.add_parser("hud", help="Launch the strictly 127.0.0.1 Vanguard beta1 Tactile Glass HUD (optionally pre-hovered or --resume).")
    p_hud.add_argument("--host", default=DEFAULT_HOST)
    p_hud.add_argument("--port", type=int, default=DEFAULT_PORT)
    p_hud.add_argument("--stage", action="store_true", help="Auto-stage whole target directory if --target is supplied.")
    p_hud.add_argument("--resume", action="store_true", help="Automatically pick up last saved position with zero hover setup.")

    # catalog
    p_cat = sub.add_parser("catalog", help="List organized files and future RAG/SeaweedFS hook status.")
    p_cat.add_argument("--media", default=None)
    p_cat.add_argument("--json", action="store_true", dest="as_json")

    return parser


def _resolve_cli_target(args: argparse.Namespace) -> Path:
    candidate = getattr(args, "target_dir", None) or args.target
    if candidate is None:
        raise ValueError("Target archive directory required. Pass --target <ARCHIVE_DIR> or a positional TARGET_DIR.")
    return validate_target_archive(candidate)


def main(argv: list[str] | None = None) -> int:
    parser = _build_parser()
    args = parser.parse_args(argv)

    try:
        if args.command == "init":
            created = bootstrap_portable_vault(args.target_dir)
            print(f"Bootstrapped standalone Obsidian 3D Bipartite archive at {args.target_dir.resolve()} ({len(created)} item(s) created).")
            for item in created:
                print(f"  + {item}")
            return 0

        if args.command == "hover":
            target = validate_target_archive(args.target_dir)
            bootstrap_archive_obsidian(target)
            if args.stage:
                staged = stage_whole_directory(target, bootstrap=False)
                print(
                    f"[*] Staged whole open directory: {staged['total_staged']} file(s) "
                    f"across {staged['folder_count']} folder(s)."
                )
            run_hud_server(vault_root=target, host=args.host, port=args.port)
            return 0

        if args.command == "resume":
            info = resolve_pickup_resume(args.target_dir or args.target)
            target = Path(info["target_root"])
            print(
                f"[*] Resuming saved position (no hover needed): {target} "
                f"| card #{info['resume_offset'] + 1} / {info['pending_count']} ({info['current_rel_path'] or 'queue start'})"
            )
            run_hud_server(
                vault_root=target,
                host=args.host,
                port=args.port,
                initial_resume=info,
            )
            return 0

        if args.command == "save-position":
            target = _resolve_cli_target(args)
            res = save_pickup_position(
                target_root=target,
                current_rel_path=args.card,
                window_offset=args.offset,
                note=args.note,
            )
            if args.as_json:
                print(json.dumps(res, indent=2))
            else:
                cp = res["checkpoint"]
                print(
                    f"Saved pickup position for {cp['archive_name']} "
                    f"(card #{cp['window_offset'] + 1}/{cp['pending_count']}: {cp['current_rel_path'] or 'none'}). "
                    f"Resume anytime with: ./vanguard resume"
                )
            return 0

        if args.command == "stage":
            target = _resolve_cli_target(args)
            res = stage_whole_directory(target, subdir=args.subdir, bootstrap=True)
            if args.as_json:
                print(json.dumps(res, indent=2))
            else:
                print(
                    f"Staged open directory {res['target_root']}: "
                    f"{res['newly_staged']} new / {res['total_staged']} total staged "
                    f"across {res['folder_count']} folder(s)."
                )
            return 0

        if args.command == "organize":
            target = _resolve_cli_target(args)
            res = batch_organize_staged(
                target_root=target,
                default_domain=args.domain,
                copy_mode=args.copy_mode,
                mirror_blobs=args.mirror_blobs,
                dry_run=args.dry_run,
            )
            if args.as_json:
                print(json.dumps(res, indent=2))
            else:
                mode = "DRY-RUN" if res["dry_run"] else "APPLIED"
                print(
                    f"[{mode}] Organized {res['organized_count']} file(s) into 02_Files/<Domain>/<MediaClass>/; "
                    f"skipped {res['skipped_sensitive_count']} sensitivity-flagged file(s) for manual swipe review."
                )
            return 0

        if args.command == "finalize":
            target = _resolve_cli_target(args)
            receipt = finalize_archive(
                target_root=target,
                prune_empty=args.prune_empty,
                auto_mediate=args.auto_mediate,
                dry_run=args.dry_run,
            )
            if args.as_json:
                print(json.dumps(receipt, indent=2))
            else:
                status = "READY TO DETACH" if receipt["ready_to_detach"] else "NEEDS ATTENTION"
                print(f"VANGUARD FINALIZE [{status}] — {receipt['target_root']} ({receipt['duration_ms']} ms)")
                print(f"  Manifest      : {receipt['manifest_path']}")
                print(f"  Live Daily    : {receipt['daily_note_path']} (ready={receipt['daily_ready']})")
                print(f"  Pruned Dirs   : {len(receipt['pruned_empty_dirs'])}")
                print(f"  Unstaged Left : {receipt['remaining_unstaged_files']}")
                v = receipt["verification"]
                print(
                    f"  Verification  : passed={v['passed']} | files_hashed={v['files_hashed']} | "
                    f"audit={v['audit_errors']} err, {v['audit_warnings']} warn"
                )
            return 0 if receipt["passed"] else 1

        if args.command == "verify":
            target = _resolve_cli_target(args)
            rep = verify_vault_boundaries(
                vault_root=target,
                verify_blobs=not args.skip_blobs,
                strict=not args.non_strict,
            )
            if args.as_json:
                print(json.dumps(rep.to_dict(), indent=2))
            else:
                print(rep.format_text())
            return 0 if rep.passed else 1

        if args.command == "export":
            target = _resolve_cli_target(args)
            res = export_vault(
                vault_root=target,
                mode=args.mode,
                out_path=args.out,
                include_files=args.include_files,
            )
            if args.as_json:
                print(json.dumps(res, indent=2))
            else:
                print(f"Export [{res['mode']}] written -> {res['output']}")
            return 0

        if args.command == "atlas":
            raw_src = args.source
            if raw_src is None:
                if args.target is None:
                    raise ValueError("Provide a SOURCE path (or --target ARCHIVE_DIR) for `vanguard atlas`.")
                src_obj: Path | str = validate_target_archive(args.target)
            elif raw_src == "-":
                src_obj = sys.stdin.read()
            else:
                src_obj = Path(raw_src).expanduser().resolve()
                if not src_obj.exists():
                    raise FileNotFoundError(f"Source path not found: {src_obj}")
            res = compile_optical_atlas(
                src_obj,
                output_path=args.output,
                fmt=args.atlas_format,
                adapter_spec=args.adapter,
                title=args.title,
                description=args.description,
                theme=args.theme,
                view=args.view,
                no_globe=args.no_globe,
                include_staged=args.include_staged,
                emit_json=args.emit_json,
            )
            if args.as_json:
                print(json.dumps(res, indent=2))
            else:
                print(
                    f"[✓] Optical Atlas standalone HTML compiled -> {res['output']} "
                    f"({res['entries_count']} entries, {res['groups_count']} groups, {res['bytes']} B, zero-network)"
                )
            return 0

        if args.command == "atlas-serve":
            safe_host = validate_loopback_host(args.host)
            srv_mod = get_atlas_server_module()
            srv_argv = ["--host", safe_host, "--port", str(args.port)]
            if args.source is not None:
                srv_argv.extend(["--source", str(args.source)])
            if args.theme:
                srv_argv.extend(["--theme", args.theme])
            old_argv = sys.argv
            try:
                sys.argv = ["optical-atlas-serve", *srv_argv]
                srv_mod.main()
            finally:
                sys.argv = old_argv
            return 0

        if args.command == "apply-obsidian":
            actions = apply_obsidian_optical_atlas(
                args.vault_dir,
                dry_run=args.dry_run,
                css_and_config_only=args.css_and_config_only,
            )
            if args.as_json:
                print(json.dumps({"ok": True, "dry_run": args.dry_run, "actions": actions}, indent=2))
            else:
                prefix = "[DRY-RUN]" if args.dry_run else "[✓]"
                for line in actions:
                    print(f"{prefix} {line}")
                if not args.dry_run:
                    print("\nNext: In Obsidian press Ctrl+P -> 'Reload app without saving' to activate.")
            return 0

        if args.command == "doctor":
            doc = run_doctor(args.target)
            if args.as_json:
                print(json.dumps(doc, indent=2))
            else:
                print(f"Vanguard × Optical Atlas Doctor — tool={doc['tool_root']}")
                print(f"  Python / uv       : {doc['python_version']} / uv={doc['uv_available']}")
                print(f"  Dependencies      : {doc['dependencies']}")
                print(f"  Bundled 3D Plugins: {', '.join(doc['bundled_obsidian_plugins']) or '(none)'}")
                print(f"  Optical Atlas     : bundled={doc['optical_atlas_bundled']} | adapters={', '.join(doc['optical_atlas_adapters'])}")
                print(f"  Future Plan Staged: {doc['future_features_plan_present']}")
                if "target_archive" in doc:
                    print(f"  Hovered Archive   : {doc['target_archive']} (passed={doc['boundary_verification_passed']})")
            return 0

        if args.command == "contract":
            con = load_contract(args.target)
            if args.as_json:
                print(json.dumps(con, indent=2))
            else:
                print(format_contract_text(con))
            return 0

        if args.command == "guide":
            print(format_guide_text(args.topic))
            return 0

        if args.command == "hud":
            initial_resume = None
            if args.resume:
                initial_resume = resolve_pickup_resume(args.target)
                target = Path(initial_resume["target_root"])
            else:
                target = validate_target_archive(args.target) if args.target is not None else None
                if target is not None:
                    bootstrap_archive_obsidian(target)
                    if args.stage:
                        stage_whole_directory(target, bootstrap=False)
            run_hud_server(vault_root=target, host=args.host, port=args.port, initial_resume=initial_resume)
            return 0

        if args.command == "catalog":
            target = _resolve_cli_target(args)
            items = build_unified_catalog(target)
            if args.media:
                wanted = args.media.strip().lower()
                items = [i for i in items if str(i.get("media_class", "")).lower() == wanted]
            if args.as_json:
                print(json.dumps(items, indent=2))
            else:
                print(f"Vanguard Organized Archive Catalog — {len(items)} item(s)")
                for item in items:
                    sha_short = (item.get("sha256") or "no-hash")[:10]
                    rag = (item.get("pipeline") or {}).get("rag_status", "pending")
                    org = item.get("organized_path") or item.get("source_note_rel_path")
                    print(
                        f"  [{str(item.get('media_class', '?')).upper():8}] {item.get('title')} "
                        f"| {org} | sha={sha_short} | rag={rag}"
                    )
            return 0

    except ValueError as exc:
        msg = str(exc)
        prefix = "[VANGUARD ISOLATION BLOCK]" if "loopback" in msg.lower() else "[VANGUARD ERROR]"
        print(f"{prefix} {msg}", file=sys.stderr)
        return 2
    except (FileNotFoundError, NotADirectoryError) as exc:
        print(f"[VANGUARD ERROR] {exc}", file=sys.stderr)
        return 2

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
