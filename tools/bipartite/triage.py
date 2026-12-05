"""Passive Archive Swipe-to-Sort Triage, Post-Swipe Folder Organizer, and Full-Spectrum Markup Generator."""

from __future__ import annotations

import json
import re
import shutil
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

from .archive import (
    add_to_staging_queue,
    infer_folder_entities,
    is_managed_archive_path,
    load_staging_queue,
    remove_from_staging_queue,
)
from .blobs import (
    CatalogEntry,
    blob_relative_path,
    remove_catalog_entry,
    sha256_file,
    store_blob_from_path,
    upsert_catalog_entry,
)
from .extractors import classify_file, extract_file_metadata
from .ingest import (
    _collect_input_files,
    _merge_unique,
    upsert_entity,
)
from .manifest import (
    domain_entity_title,
    prepare_live_daily,
    rebuild_obsidian_manifest,
    relative_markdown_link,
    resolve_organized_paths,
)
from .vault import render_markdown, safe_filename

# Full-spectrum radio-button decision model (pre-organization)
DECISION_SPECTRUM: list[dict[str, Any]] = [
    {
        "key": "sensitivity",
        "label": "1. Sensitivity & Confidentiality",
        "options": [
            {"value": "public", "label": "Public", "tone": "mint"},
            {"value": "internal", "label": "Internal", "tone": "cyan"},
            {"value": "private", "label": "Private", "tone": "purple"},
            {"value": "pii_financial", "label": "PII / Financial", "tone": "amber"},
            {"value": "strictly_confidential", "label": "Confidential (Quarantine)", "tone": "crimson"},
        ],
    },
    {
        "key": "disposition",
        "label": "2. Triage Disposition",
        "options": [
            {"value": "approve_ingest", "label": "Approve & Organize (→)", "tone": "mint"},
            {"value": "quarantine_sensitive", "label": "Quarantine Sensitive (←)", "tone": "crimson"},
            {"value": "defer_hold", "label": "Defer / Hold (↑)", "tone": "amber"},
            {"value": "stage_trash", "label": "Stage Trash (↓)", "tone": "crimson"},
        ],
    },
    {
        "key": "partition_role",
        "label": "3. Bipartite Partition Role",
        "options": [
            {"value": "v_source_stub", "label": "V: Source Stub", "tone": "cyan"},
            {"value": "v_decision_record", "label": "V: Decision Record", "tone": "purple"},
            {"value": "v_daily_log", "label": "V: Live Daily Anchor", "tone": "amber"},
            {"value": "u_entity", "label": "U: Canonical Entity", "tone": "crimson"},
        ],
    },
    {
        "key": "retention_policy",
        "label": "4. Future SeaweedFS & Storage Hook",
        "options": [
            {"value": "seaweedfs_immutable", "label": "SeaweedFS Sync Hook", "tone": "cyan"},
            {"value": "local_only_no_sync", "label": "Local-Only (No Sync)", "tone": "purple"},
            {"value": "ephemeral_staging", "label": "Metadata Stub Only", "tone": "amber"},
            {"value": "purge_candidate", "label": "Quarantine / Purge", "tone": "crimson"},
        ],
    },
    {
        "key": "rag_policy",
        "label": "5. Future RAG & Ranking Hook",
        "options": [
            {"value": "rag_eligible", "label": "RAG Eligible (Pending)", "tone": "mint"},
            {"value": "metadata_only", "label": "Metadata Only", "tone": "amber"},
            {"value": "rag_blocked", "label": "RAG Blocked (Never Embed)", "tone": "crimson"},
        ],
    },
    {
        "key": "domain",
        "label": "6. Target Folder Domain",
        "options": [
            {"value": "research", "label": "Research", "tone": "cyan"},
            {"value": "engineering", "label": "Engineering", "tone": "mint"},
            {"value": "operations", "label": "Operations", "tone": "purple"},
            {"value": "personal", "label": "Personal", "tone": "amber"},
            {"value": "finance_legal", "label": "Finance / Legal", "tone": "crimson"},
            {"value": "creative_media", "label": "Creative / Media", "tone": "magenta"},
        ],
    },
]

DECISION_PRESETS: dict[str, dict[str, str]] = {
    "safe_research": {
        "sensitivity": "internal",
        "disposition": "approve_ingest",
        "partition_role": "v_source_stub",
        "retention_policy": "seaweedfs_immutable",
        "rag_policy": "rag_eligible",
        "domain": "research",
    },
    "sensitive_quarantine": {
        "sensitivity": "strictly_confidential",
        "disposition": "quarantine_sensitive",
        "partition_role": "v_source_stub",
        "retention_policy": "purge_candidate",
        "rag_policy": "rag_blocked",
        "domain": "personal",
    },
    "private_local_only": {
        "sensitivity": "private",
        "disposition": "approve_ingest",
        "partition_role": "v_source_stub",
        "retention_policy": "local_only_no_sync",
        "rag_policy": "rag_blocked",
        "domain": "personal",
    },
    "daily_anchor": {
        "sensitivity": "internal",
        "disposition": "approve_ingest",
        "partition_role": "v_daily_log",
        "retention_policy": "local_only_no_sync",
        "rag_policy": "metadata_only",
        "domain": "operations",
    },
}

_SENSITIVE_NAME_PATTERNS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"(ssn|social.?sec|passport|driver.?lic|birth.?cert)", re.I), "Identity / Government ID keyword"),
    (re.compile(r"(tax|w2|w-2|1099|irs|bank|statement|routing|iban|credit.?card|payroll|invoice)", re.I), "Financial / Tax keyword"),
    (re.compile(r"(medical|health|hipaa|patient|prescription|lab.?result|insurance)", re.I), "Medical / Health keyword"),
    (re.compile(r"(password|passwd|secret|credential|private.?key|id_rsa|id_ed25519|wallet|seed.?phrase|recovery)", re.I), "Secret / Key material keyword"),
    (re.compile(r"(confidential|personal|private|nda|contract|legal)", re.I), "Confidential / Personal marker"),
]
_SENSITIVE_EXTENSIONS = {".pem", ".key", ".p12", ".pfx", ".kdbx", ".env", ".asc", ".gpg", ".ovpn"}

_DOMAIN_PATH_HINTS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"(code|src|repo|dev|eng|script|infra|build|api)", re.I), "engineering"),
    (re.compile(r"(photo|image|img|media|video|audio|design|art|music|render)", re.I), "creative_media"),
    (re.compile(r"(finance|tax|invoice|bank|legal|contract|receipt|accounting)", re.I), "finance_legal"),
    (re.compile(r"(ops|runbook|meeting|daily|sop|admin|plan|schedule)", re.I), "operations"),
    (re.compile(r"(personal|journal|family|home|travel|diary)", re.I), "personal"),
]


def detect_sensitivity_hints(file_path: Path, preview_excerpt: str = "") -> list[str]:
    """Fast local heuristic flagging likely sensitive/personal files BEFORE organizing."""
    hints: list[str] = []
    ext = file_path.suffix.lower()
    if ext in _SENSITIVE_EXTENSIONS:
        hints.append(f"Sensitive key/credential extension ({ext})")
    hay = f"{file_path.name} {preview_excerpt[:300]}"
    for pattern, label in _SENSITIVE_NAME_PATTERNS:
        if pattern.search(hay) and label not in hints:
            hints.append(label)
    return hints


def infer_recommended_domain(rel_path: str, media_class: str) -> str:
    """Predict a smart default target folder domain from archive path and media class."""
    for pattern, dom in _DOMAIN_PATH_HINTS:
        if pattern.search(rel_path):
            return dom
    if media_class == "code":
        return "engineering"
    if media_class in {"photo", "audio", "video"}:
        return "creative_media"
    return "research"


def resolve_staged_file(vault_root: Path, rel_path: str) -> Path | None:
    """Safely resolve a staged relative path inside the hovered archive (or `00_Inbox/`)."""
    resolved_root = vault_root.resolve()
    clean = (rel_path or "").strip().lstrip("/")
    if not clean or ".." in Path(clean).parts:
        return None

    # Allow both archive-relative paths (from Stage Whole Dir) and legacy inbox-relative paths
    candidates = [resolved_root / clean]
    if not clean.startswith("00_Inbox/"):
        candidates.append(resolved_root / "00_Inbox" / clean)

    for raw_cand in candidates:
        cand = raw_cand.resolve()
        try:
            rel_to_root = cand.relative_to(resolved_root).as_posix()
        except ValueError:
            continue
        if is_managed_archive_path(rel_to_root):
            continue
        if cand.exists() and cand.is_file():
            return cand
    return None


# Backwards-compatible alias
resolve_inbox_file = resolve_staged_file


def normalize_decision(raw: dict[str, Any] | None) -> dict[str, Any]:
    """Normalize and validate radio-button triage decision fields with safe defaults."""
    raw = raw or {}
    valid_map = {
        group["key"]: {opt["value"] for opt in group["options"]}
        for group in DECISION_SPECTRUM
    }

    def _pick(key: str, default: str) -> str:
        val = str(raw.get(key) or default).strip()
        return val if val in valid_map[key] else default

    entities_raw = raw.get("entities")
    if isinstance(entities_raw, str):
        entities = [e.strip() for e in entities_raw.split(",") if e.strip()]
    elif isinstance(entities_raw, list):
        entities = [str(e).strip() for e in entities_raw if str(e).strip()]
    else:
        entities = []

    tags_raw = raw.get("tags")
    if isinstance(tags_raw, str):
        tags = [t.strip() for t in tags_raw.split(",") if t.strip()]
    elif isinstance(tags_raw, list):
        tags = [str(t).strip() for t in tags_raw if str(t).strip()]
    else:
        tags = []

    return {
        "sensitivity": _pick("sensitivity", "internal"),
        "disposition": _pick("disposition", "approve_ingest"),
        "partition_role": _pick("partition_role", "v_source_stub"),
        "retention_policy": _pick("retention_policy", "seaweedfs_immutable"),
        "rag_policy": _pick("rag_policy", "rag_eligible"),
        "domain": _pick("domain", "research"),
        "title_override": str(raw.get("title_override") or "").strip(),
        "entities": entities,
        "tags": tags,
        "reviewer_notes": str(raw.get("reviewer_notes") or "").strip(),
    }


def _collect_quarantine_and_deferred(resolved: Path) -> tuple[list[str], list[str], list[str]]:
    q_files: list[str] = []
    d_files: list[str] = []
    t_files: list[str] = []
    for q_dir in (resolved / "_quarantine", resolved / "00_Inbox" / "_quarantine"):
        if q_dir.exists():
            q_files.extend(
                p.name
                for p in sorted(q_dir.iterdir())
                if p.is_file() and not p.name.startswith(".") and not p.name.endswith(".triage.md")
            )
    for d_dir in (resolved / "_deferred", resolved / "00_Inbox" / "_deferred"):
        if d_dir.exists():
            d_files.extend(
                p.name
                for p in sorted(d_dir.iterdir())
                if p.is_file() and not p.name.startswith(".") and not p.name.endswith(".triage.md")
            )
    t_dir = resolved / "_trash"
    if t_dir.exists():
        t_files.extend(
            p.name
            for p in sorted(t_dir.iterdir())
            if p.is_file() and not p.name.startswith(".") and p.name != "_trash_manifest.jsonl"
        )
    return sorted(q_files), sorted(d_files), sorted(t_files)


MAX_PREVIEW_HASH_BYTES = 50 * 1024 * 1024  # 50 MB ceiling for instant interactive queue preview hashing


def list_triage_queue(
    vault_root: Path,
    limit: int = 25,
    offset: int = 0,
    deep_limit: int = 3,
) -> dict[str, Any]:
    """Return a fast windowed slice of staged open-dir files (O(1) deep extraction on top cards only!)."""
    resolved = vault_root.resolve()
    staged_entries = load_staging_queue(resolved)

    ordered_rels: list[str] = []
    seen_rels: set[str] = set()

    for row in staged_entries:
        rel = str(row.get("rel_path") or "").strip().lstrip("/")
        if rel and rel not in seen_rels:
            seen_rels.add(rel)
            ordered_rels.append(rel)

    # Also include any files dropped into legacy 00_Inbox/
    inbox_dir = resolved / "00_Inbox"
    if inbox_dir.exists():
        for f in _collect_input_files(inbox_dir, recursive=True):
            canon_rel = f.relative_to(resolved).as_posix()
            if canon_rel not in seen_rels:
                seen_rels.add(canon_rel)
                ordered_rels.append(canon_rel)

    total_pending = len(ordered_rels)
    start = max(0, int(offset))
    end = start + max(1, int(limit))
    window_rels = ordered_rels[start:end]

    queue: list[dict[str, Any]] = []
    for idx, rel in enumerate(window_rels):
        f = resolve_staged_file(resolved, rel)
        if f is None:
            continue
        canon_rel = f.relative_to(resolved).as_posix()
        try:
            size_bytes = f.stat().st_size
        except OSError:
            continue

        folder_ents = infer_folder_entities(canon_rel)
        if idx < deep_limit:
            extracted = extract_file_metadata(f)
            digest = sha256_file(f) if size_bytes <= MAX_PREVIEW_HASH_BYTES else ""
            hints = detect_sensitivity_hints(f, extracted.preview_excerpt)
            title = extracted.title
            media_class = extracted.media_class
            source_kind = extracted.source_kind
            content_type = extracted.content_type
            default_collection = extracted.default_collection_entity
            meta = extracted.metadata
            excerpt = extracted.preview_excerpt
        else:
            media_class, source_kind, default_collection, content_type = classify_file(f)
            digest = ""
            hints = detect_sensitivity_hints(f, "")
            title = f.stem
            meta = {}
            excerpt = ""

        if hints:
            recommended = dict(DECISION_PRESETS["sensitive_quarantine"])
        else:
            recommended = dict(DECISION_PRESETS["safe_research"])
            recommended["domain"] = infer_recommended_domain(canon_rel, media_class)

        routed_preview = resolve_organized_paths(
            target_root=resolved,
            domain=recommended["domain"],
            media_class=media_class,
            filename=f.name,
            title=title,
            sha256_hex=digest or ("0" * 64),
        )

        queue.append(
            {
                "rel_path": canon_rel,
                "filename": f.name,
                "title": title,
                "media_class": media_class,
                "source_kind": source_kind,
                "content_type": content_type,
                "size_bytes": size_bytes,
                "sha256": digest,
                "default_collection": default_collection,
                "folder_entities": folder_ents,
                "metadata": meta,
                "preview_excerpt": excerpt,
                "sensitivity_hints": hints,
                "recommended_decision": recommended,
                "recommended_folder": routed_preview["organized_folder_rel"],
            }
        )

    quarantined_files, deferred_files, trashed_files = _collect_quarantine_and_deferred(resolved)
    return {
        "queue": queue,
        "pending_count": total_pending,
        "window_offset": start,
        "window_limit": limit,
        "quarantined_count": len(quarantined_files),
        "quarantined_files": quarantined_files[:25],
        "deferred_count": len(deferred_files),
        "deferred_files": deferred_files[:25],
        "trashed_count": len(trashed_files),
        "trashed_files": trashed_files[:25],
    }


def _rag_status_from_policy(rag_policy: str) -> str:
    if rag_policy == "rag_blocked":
        return "blocked"
    if rag_policy == "metadata_only":
        return "metadata_only"
    return "pending"


def generate_triage_markup(
    vault_root: Path,
    rel_path: str,
    raw_decision: dict[str, Any] | None = None,
    compute_full_hash: bool = False,
) -> dict[str, Any]:
    """Deterministically generate flat Obsidian-compliant YAML + Markdown and target folder paths."""
    resolved = vault_root.resolve()
    file_path = resolve_staged_file(resolved, rel_path)
    if file_path is None:
        raise FileNotFoundError(f"Staged file not found: {rel_path}")

    canon_rel = file_path.relative_to(resolved).as_posix()
    dec = normalize_decision(raw_decision)
    extracted = extract_file_metadata(file_path)
    if compute_full_hash or extracted.size_bytes <= MAX_PREVIEW_HASH_BYTES:
        digest = sha256_file(file_path)
    else:
        digest = "computed-on-swipe"
    today = date.today().isoformat()
    now_iso = datetime.now(timezone.utc).isoformat()
    title = dec["title_override"] or extracted.title
    rag_status = _rag_status_from_policy(dec["rag_policy"])

    # 0. Stage Trash produces a manual-delete staging notice (never auto-deletes!)
    if dec["disposition"] == "stage_trash":
        preview_md = "\n".join(
            [
                f"# Staged for Manual Backend Deletion — {file_path.name}",
                "",
                "- **Destination:** `_trash/<timestamp>_" + file_path.name + "`",
                f"- **Original Path:** `{canon_rel}`",
                f"- **Size:** `{extracted.size_bytes}` bytes",
                f"- **SHA-256:** `{digest}`",
                "- **Behavior:** Moved out of the archive into `_trash/` (shielded from Obsidian, 3D Graph, and future RAG). **Never auto-deleted** — review and delete `_trash/` manually from the backend when ready.",
            ]
        )
        return {
            "target_path": "_trash/_trash_manifest.jsonl",
            "organized_file_path": f"_trash/{file_path.name}",
            "organized_folder": "_trash",
            "partition": "TRASH_STAGED",
            "markdown": preview_md,
            "decision": dec,
        }

    # 1. Quarantine produces a REDACTED decision receipt (flat YAML, zero raw content!)
    if dec["disposition"] == "quarantine_sensitive":
        fm = {
            "title": f"Quarantine Receipt: {file_path.name}",
            "type": "triage_quarantine",
            "graph_partition": "EXCLUDED",
            "disposition": "quarantine_sensitive",
            "sensitivity": dec["sensitivity"],
            "retention_policy": dec["retention_policy"],
            "rag_policy": "rag_blocked",
            "rag_status": "blocked",
            "seaweedfs_sync_allowed": False,
            "domain": dec["domain"],
            "original_filename": file_path.name,
            "original_path": canon_rel,
            "sha256": digest,
            "media_class": extracted.media_class,
            "size_bytes": extracted.size_bytes,
            "triaged_at": now_iso,
            "tags": ["triage/quarantined", f"sensitivity/{dec['sensitivity']}", "rag/blocked"],
        }
        body = "\n".join(
            [
                f"# Quarantine Receipt — {file_path.name}",
                "",
                "> [!CAUTION]",
                "> Sifted out during passive archive triage as **sensitive/personal**. Excluded from `02_Files/`, `03_Sources/`, `Archive Manifest.md`, Obsidian 3D Graph, and future RAG/SeaweedFS.",
                "",
                "## Audit Metadata (Redacted)",
                f"- **Original Path:** `{canon_rel}`",
                f"- **SHA-256:** `{digest}`",
                f"- **Sensitivity:** `{dec['sensitivity']}`",
                f"- **Retention:** `{dec['retention_policy']}`",
                f"- **Domain:** `{dec['domain']}`",
                f"- **Reviewer Notes:** {dec['reviewer_notes'] or '*(none)*'}",
                "",
            ]
        )
        return {
            "target_path": f"_quarantine/{file_path.name}.triage.md",
            "organized_file_path": f"_quarantine/{file_path.name}",
            "organized_folder": "_quarantine",
            "partition": "EXCLUDED",
            "markdown": render_markdown(fm, body),
            "decision": dec,
        }

    # Compute deterministic organized folder paths for approved files
    routed = resolve_organized_paths(
        target_root=resolved,
        domain=dec["domain"],
        media_class=extracted.media_class,
        filename=file_path.name,
        title=title,
        sha256_hex=digest,
    )
    organized_file_rel = "" if dec["retention_policy"] == "ephemeral_staging" else routed["organized_file_rel"]
    organized_folder_rel = "" if dec["retention_policy"] == "ephemeral_staging" else routed["organized_folder_rel"]

    # 2. Partition U entity markup (flat Obsidian Properties)
    if dec["partition_role"] == "u_entity":
        stem = safe_filename(title)
        fm = {
            "title": title,
            "type": "entity",
            "graph_partition": "U",
            "entity_kind": "concept",
            "domain": dec["domain"],
            "sensitivity": dec["sensitivity"],
            "disposition": dec["disposition"],
            "organized_path": organized_file_rel,
            "original_path": canon_rel,
            "status": "active",
            "created": today,
            "updated": today,
            "triaged_at": now_iso,
            "aliases": [],
            "tags": _merge_unique(
                ["partition/U", f"domain/{dec['domain']}", f"sensitivity/{dec['sensitivity']}"],
                dec["tags"],
            ),
        }
        summary = (
            dec["reviewer_notes"]
            or extracted.preview_excerpt.replace("[[", "").replace("]]", "")
            or f"Canonical entity created from `{file_path.name}`."
        )
        file_line = (
            f"\n- **Organized File:** [{Path(organized_file_rel).name}]({relative_markdown_link(f'03_Entities/{stem}.md', organized_file_rel)})\n"
            if organized_file_rel
            else ""
        )
        body = (
            f"# {title}\n\n"
            f"## Canonical Synthesis\n{summary}{file_line}\n\n"
            "## Provenance & Supporting Sources (Partition V)\n"
            "<!-- Backing sources link inward from 03_Sources/ and 01_Daily/. -->\n"
        )
        return {
            "target_path": f"03_Entities/{stem}.md",
            "organized_file_path": organized_file_rel,
            "organized_folder": organized_folder_rel,
            "partition": "U",
            "markdown": render_markdown(fm, body),
            "decision": dec,
        }

    # 3. Partition V (Source Stub, Decision Record, or Live Daily Anchor)
    folder_ents = infer_folder_entities(canon_rel)
    linked_entities = _merge_unique(
        [domain_entity_title(dec["domain"]), extracted.default_collection_entity, *folder_ents],
        dec["entities"],
    )
    if dec["partition_role"] == "v_daily_log":
        target_rel = f"01_Daily/{today}.md"
        source_kind = "daily"
    else:
        target_rel = routed["stub_rel"]
        source_kind = "decision_record" if dec["partition_role"] == "v_decision_record" else extracted.source_kind

    bucket_key = (
        f"blobs/{extracted.media_class}/{digest}{extracted.extension}"
        if dec["retention_policy"] == "seaweedfs_immutable"
        else ""
    )
    sw_sync_allowed = dec["retention_policy"] == "seaweedfs_immutable"
    tags = _merge_unique(
        [
            "partition/V",
            f"source/{source_kind}",
            f"domain/{dec['domain']}",
            f"sensitivity/{dec['sensitivity']}",
            f"retention/{dec['retention_policy']}",
            *extracted.tags,
        ],
        dec["tags"],
    )

    # 100% FLAT Obsidian Properties YAML frontmatter (zero nested dicts!)
    fm = {
        "title": title,
        "type": "source",
        "graph_partition": "V",
        "source_kind": source_kind,
        "media_class": extracted.media_class,
        "domain": dec["domain"],
        "sensitivity": dec["sensitivity"],
        "disposition": dec["disposition"],
        "retention_policy": dec["retention_policy"],
        "organized_path": organized_file_rel,
        "original_path": canon_rel,
        "sha256": digest,
        "content_type": extracted.content_type,
        "size_bytes": extracted.size_bytes,
        "seaweedfs_bucket_key": bucket_key,
        "seaweedfs_sync_allowed": sw_sync_allowed,
        "local_blob_path": "",
        "rag_policy": dec["rag_policy"],
        "rag_status": rag_status,
        "pipeline_stage": "organized",
        "rank_score": None,
        "embedding_model": None,
        "chunk_count": 0,
        "created": today,
        "triaged_at": now_iso,
        "tags": tags,
    }

    safe_excerpt = extracted.preview_excerpt.strip().replace("[[", "").replace("]]", "")
    lines = [
        f"# {title}",
        "",
        "## Provenance & Organized File",
    ]
    if organized_file_rel:
        rel_href = relative_markdown_link(target_rel, organized_file_rel)
        lines.append(f"- **Organized File:** [{Path(organized_file_rel).name}]({rel_href}) (`{organized_file_rel}`)")
    lines.extend(
        [
            f"- **Original Archive Path:** `{canon_rel}`",
            f"- **Domain / Sensitivity:** `{dec['domain']}` · `{dec['sensitivity']}`",
            f"- **Future Hooks:** SeaweedFS=`{dec['retention_policy']}` · RAG=`{dec['rag_policy']}` (`{rag_status}`)",
            f"- **SHA-256:** `{digest}`",
            f"- **MIME / Size:** `{extracted.content_type}` ({extracted.size_bytes} bytes)",
        ]
    )
    if dec["reviewer_notes"]:
        lines.append(f"- **Reviewer Notes:** {dec['reviewer_notes']}")
    if extracted.metadata:
        lines.append("")
        lines.append("## Extraction Metadata")
        for k, v in extracted.metadata.items():
            lines.append(f"- **{k}:** `{v}`")
    if safe_excerpt:
        lines.extend(["", "## Presentation Preview", f"> {safe_excerpt}"])
    lines.extend(["", "## Extracted Atomic Claims", *[f"- {c}" for c in extracted.claims]])
    lines.extend(
        [
            "",
            "## Linked Entities (Partition U)",
            *[f"- [[{safe_filename(e)}]]" for e in linked_entities],
            "",
        ]
    )

    return {
        "target_path": target_rel,
        "organized_file_path": organized_file_rel,
        "organized_folder": organized_folder_rel,
        "partition": "V",
        "markdown": render_markdown(fm, "\n".join(lines)),
        "decision": dec,
    }


def stage_inbox_upload(vault_root: Path, filename: str, data: bytes) -> dict[str, Any]:
    """Drop uploaded bytes into `00_Inbox/` and add to staging queue for swipe sorting."""
    resolved = vault_root.resolve()
    inbox_dir = resolved / "00_Inbox"
    inbox_dir.mkdir(parents=True, exist_ok=True)
    safe_name = Path(filename.replace("\\", "/")).name.strip() or "staged.bin"
    if safe_name in {".", ".."}:
        raise ValueError("Invalid upload filename")
    dest = inbox_dir / safe_name
    suffix = 1
    while dest.exists():
        dest = inbox_dir / f"{Path(safe_name).stem}_{suffix}{Path(safe_name).suffix}"
        suffix += 1
    with dest.open("xb") as stream:
        stream.write(data)
    rel = dest.relative_to(resolved).as_posix()
    add_to_staging_queue(resolved, rel)
    return {
        "rel_path": rel,
        "filename": dest.name,
        "size_bytes": len(data),
    }


def commit_triage_decision(
    vault_root: Path,
    rel_path: str,
    raw_decision: dict[str, Any] | None = None,
    copy_mode: bool = False,
    mirror_blobs: bool = False,
) -> dict[str, Any]:
    """Execute a swipe-to-sort triage decision: Organize into Folders (→), Quarantine (←), or Defer (↑)."""
    resolved = vault_root.resolve()
    file_path = resolve_staged_file(resolved, rel_path)
    if file_path is None:
        raise FileNotFoundError(f"Staged file not found: {rel_path}")

    canon_rel = file_path.relative_to(resolved).as_posix()
    preview = generate_triage_markup(resolved, canon_rel, raw_decision, compute_full_hash=True)
    dec = preview["decision"]
    ts = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")

    # 1. SWIPE LEFT — QUARANTINE SENSITIVE (never touches 02_Files/, 03_Sources/, Manifest links, or RAG!)
    if dec["disposition"] == "quarantine_sensitive":
        q_dir = resolved / "_quarantine"
        q_dir.mkdir(parents=True, exist_ok=True)
        q_file = q_dir / f"{ts}_{file_path.name}"
        suffix = 1
        while q_file.exists() or (q_dir / f"{q_file.name}.triage.md").exists():
            q_file = q_dir / f"{ts}_{suffix}_{file_path.name}"
            suffix += 1
        shutil.move(str(file_path), str(q_file))
        receipt_path = q_dir / f"{q_file.name}.triage.md"
        receipt_path.write_text(preview["markdown"], encoding="utf-8")
        remove_from_staging_queue(resolved, canon_rel)
        prepare_live_daily(
            resolved,
            log_entries=[f"Quarantined sensitive file `{file_path.name}` -> `_quarantine/` (redacted)."],
            quarantined_delta=1,
        )
        rebuild_obsidian_manifest(resolved)
        return {
            "ok": True,
            "disposition": "quarantine_sensitive",
            "moved_to": q_file.relative_to(resolved).as_posix(),
            "markup_path": receipt_path.relative_to(resolved).as_posix(),
            "undo": {
                "kind": "move",
                "from": q_file.relative_to(resolved).as_posix(),
                "to": canon_rel,
                "cleanup": receipt_path.relative_to(resolved).as_posix(),
            },
        }

    # 2. SWIPE UP — DEFER / HOLD
    if dec["disposition"] == "defer_hold":
        d_dir = resolved / "_deferred"
        d_dir.mkdir(parents=True, exist_ok=True)
        d_file = d_dir / f"{ts}_{file_path.name}"
        suffix = 1
        while d_file.exists():
            d_file = d_dir / f"{ts}_{suffix}_{file_path.name}"
            suffix += 1
        shutil.move(str(file_path), str(d_file))
        remove_from_staging_queue(resolved, canon_rel)
        rebuild_obsidian_manifest(resolved)
        return {
            "ok": True,
            "disposition": "defer_hold",
            "moved_to": d_file.relative_to(resolved).as_posix(),
            "markup_path": None,
            "undo": {
                "kind": "move",
                "from": d_file.relative_to(resolved).as_posix(),
                "to": canon_rel,
                "cleanup": None,
            },
        }

    # 2b. SWIPE DOWN / BUTTON — STAGE FOR MANUAL BACKEND TRASH (never permanently deletes!)
    if dec["disposition"] == "stage_trash":
        t_dir = resolved / "_trash"
        t_dir.mkdir(parents=True, exist_ok=True)
        digest = sha256_file(file_path)
        size_bytes = file_path.stat().st_size
        t_file = t_dir / f"{ts}_{file_path.name}"
        suffix = 1
        while t_file.exists():
            t_file = t_dir / f"{ts}_{suffix}_{file_path.name}"
            suffix += 1
        shutil.move(str(file_path), str(t_file))
        ledger_entry = {
            "staged_at": datetime.now(timezone.utc).isoformat(),
            "original_path": canon_rel,
            "trashed_path": t_file.relative_to(resolved).as_posix(),
            "filename": file_path.name,
            "size_bytes": size_bytes,
            "sha256": digest,
            "reviewer_notes": dec["reviewer_notes"],
        }
        with (t_dir / "_trash_manifest.jsonl").open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(ledger_entry, ensure_ascii=False) + "\n")
        remove_from_staging_queue(resolved, canon_rel)
        rebuild_obsidian_manifest(resolved)
        return {
            "ok": True,
            "disposition": "stage_trash",
            "moved_to": t_file.relative_to(resolved).as_posix(),
            "trash_dir": str(t_dir),
            "markup_path": None,
            "undo": {
                "kind": "move",
                "from": t_file.relative_to(resolved).as_posix(),
                "to": canon_rel,
                "cleanup": None,
            },
        }

    # 3. SWIPE RIGHT — APPROVE & ORGANIZE INTO FOLDERS (`02_Files/<Domain>/<MediaClass>/` + `03_Sources/<Domain>/<MediaClass>/`)
    extracted = extract_file_metadata(file_path)
    digest = sha256_file(file_path)
    rag_status = _rag_status_from_policy(dec["rag_policy"])
    folder_ents = infer_folder_entities(canon_rel)
    linked_entities = _merge_unique(
        [domain_entity_title(dec["domain"]), extracted.default_collection_entity, *folder_ents],
        dec["entities"],
    )

    # Auto-scaffold linked Partition U hubs first so bipartite invariant holds strictly
    if preview["partition"] == "V":
        for ent in linked_entities:
            ent_stem = safe_filename(ent)
            if not (resolved / "03_Entities" / f"{ent_stem}.md").exists():
                ent_kind = (
                    "domain"
                    if ent.startswith("Domain - ")
                    else "collection"
                    if ent.startswith("Collection - ")
                    else "concept"
                )
                upsert_entity(
                    vault_root=resolved,
                    title=ent,
                    entity_kind=ent_kind,
                    domain=dec["domain"],
                    dry_run=False,
                )

    # Move (or copy in copy_mode) physical file into `02_Files/<Domain>/<MediaClass>/<filename>`
    organized_rel = preview.get("organized_file_path") or ""
    moved_physical = False
    if organized_rel:
        dest_file = resolved / organized_rel
        dest_file.parent.mkdir(parents=True, exist_ok=True)
        if not dest_file.exists():
            if copy_mode:
                shutil.copy2(file_path, dest_file)
            else:
                shutil.move(str(file_path), str(dest_file))
                moved_physical = True
        elif not copy_mode and file_path.resolve() != dest_file.resolve() and file_path.exists():
            # Bit-exact duplicate of already organized file; remove redundant staging copy
            file_path.unlink()
    elif not copy_mode and file_path.exists():
        # Ephemeral stub-only: archive original safely to _deferred? Keep in place & just remove from staging queue
        pass

    # Optional SeaweedFS/local blob mirror (OFF by default to avoid duplicating gigabytes)
    blob_rel = ""
    if mirror_blobs and organized_rel:
        receipt = store_blob_from_path(
            vault_root=resolved,
            src_path=resolved / organized_rel,
            media_class=extracted.media_class,
            content_type=extracted.content_type,
            dry_run=False,
        )
        blob_rel = receipt.local_blob_path

    bucket_key = (
        f"blobs/{extracted.media_class}/{digest}{extracted.extension}"
        if dec["retention_policy"] == "seaweedfs_immutable"
        else ""
    )
    sw_sync_allowed = dec["retention_policy"] == "seaweedfs_immutable"

    # Write flat-frontmatter Partition V stub / Daily anchor / Partition U note
    target_note = resolved / preview["target_path"]
    note_existed_before = target_note.exists()
    target_note.parent.mkdir(parents=True, exist_ok=True)

    if dec["partition_role"] == "v_daily_log":
        prepare_live_daily(
            resolved,
            log_entries=[
                f"Organized `{file_path.name}` -> `{organized_rel or 'stub-only'}` ({dec['domain']}, {dec['sensitivity']})"
                + (f" — {dec['reviewer_notes']}" if dec["reviewer_notes"] else "")
            ],
            touched_entities=linked_entities,
            organized_delta=1,
        )
    else:
        target_note.write_text(preview["markdown"], encoding="utf-8")
        # Also log into today's live daily anchor so daily is always current
        prepare_live_daily(
            resolved,
            log_entries=[
                f"Organized `{file_path.name}` -> `{organized_rel or preview['target_path']}` ({dec['domain']}/{extracted.media_class})"
            ],
            touched_entities=linked_entities if preview["partition"] == "V" else [safe_filename(dec["title_override"] or extracted.title)],
            organized_delta=1,
        )

    # Index in _catalog/manifest.jsonl if Partition V
    if preview["partition"] == "V":
        entry = CatalogEntry(
            sha256=digest,
            title=dec["title_override"] or extracted.title,
            original_filename=file_path.name,
            media_class=extracted.media_class,
            source_kind="decision_record" if dec["partition_role"] == "v_decision_record" else extracted.source_kind,
            content_type=extracted.content_type,
            size_bytes=extracted.size_bytes,
            local_blob_path=blob_rel,
            seaweedfs_bucket_key=bucket_key,
            source_note_rel_path=preview["target_path"],
            organized_path=organized_rel,
            original_path=canon_rel,
            domain=dec["domain"],
            sensitivity=dec["sensitivity"],
            retention_policy=dec["retention_policy"],
            rag_policy=dec["rag_policy"],
            seaweedfs_sync_allowed=sw_sync_allowed,
            linked_entities=linked_entities,
            tags=_merge_unique(
                [f"domain/{dec['domain']}", f"sensitivity/{dec['sensitivity']}", f"retention/{dec['retention_policy']}", *extracted.tags],
                dec["tags"],
            ),
            metadata={**extracted.metadata, "triage": dec},
            preview_excerpt=extracted.preview_excerpt,
            ingested_at=datetime.now(timezone.utc).isoformat(),
            pipeline={
                "stage": "organized",
                "rag_status": rag_status,
                "rank_score": None,
                "embedding_model": None,
                "chunk_count": 0,
            },
        )
        upsert_catalog_entry(resolved, entry, dry_run=False)

    remove_from_staging_queue(resolved, canon_rel)
    manifest_info = rebuild_obsidian_manifest(resolved)

    undo_rec: dict[str, Any] | None = None
    if moved_physical and organized_rel:
        undo_rec = {
            "kind": "organize",
            "from": organized_rel,
            "to": canon_rel,
            "stub_path": preview["target_path"] if (not note_existed_before and dec["partition_role"] != "v_daily_log") else None,
            "catalog_note": preview["target_path"] if preview["partition"] == "V" else None,
        }

    return {
        "ok": True,
        "disposition": "approve_ingest",
        "markup_path": preview["target_path"],
        "organized_path": organized_rel,
        "organized_folder": preview.get("organized_folder") or "",
        "blob_path": blob_rel,
        "manifest_path": manifest_info["manifest_path"],
        "undo": undo_rec,
    }


def undo_triage_move(vault_root: Path, undo_record: dict[str, Any]) -> dict[str, Any]:
    """Restore a Quarantined (←), Deferred (↑), OR Organized (→) file cleanly back to its original archive path."""
    resolved = vault_root.resolve()
    kind = str(undo_record.get("kind") or "")
    if kind not in {"move", "organize"}:
        raise ValueError("Invalid undo record")

    src = (resolved / str(undo_record.get("from", ""))).resolve()
    dst = (resolved / str(undo_record.get("to", ""))).resolve()

    # Strictly keep undo inside target archive root
    src.relative_to(resolved)
    dst.relative_to(resolved)
    dst_rel = dst.relative_to(resolved).as_posix()
    if is_managed_archive_path(dst_rel):
        raise ValueError("Undo destination must be an unstaged archive path")

    if kind == "move":
        allowed_parents = {
            (resolved / "_quarantine").resolve(),
            (resolved / "_deferred").resolve(),
            (resolved / "_trash").resolve(),
            (resolved / "00_Inbox" / "_quarantine").resolve(),
            (resolved / "00_Inbox" / "_deferred").resolve(),
        }
        if src.parent not in allowed_parents:
            raise ValueError("Undo move must originate from _quarantine/, _deferred/, or _trash/")
    elif kind == "organize":
        files_root = (resolved / "02_Files").resolve()
        try:
            src.relative_to(files_root)
        except ValueError as exc:
            raise ValueError("Undo organize must originate inside 02_Files/") from exc

    if not src.is_file():
        raise FileNotFoundError(f"Cannot undo; source missing: {src.name}")
    if dst.exists():
        raise FileExistsError(f"Cannot undo; destination already exists: {dst_rel}")

    cleanup_rel = undo_record.get("cleanup")
    c_path = None
    if cleanup_rel:
        c_path = (resolved / str(cleanup_rel)).resolve()
        c_path.relative_to(resolved)
        if c_path != src.with_name(f"{src.name}.triage.md"):
            raise ValueError("Invalid quarantine receipt in undo record")

    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(src), str(dst))
    if c_path and c_path.exists():
        c_path.unlink()

    if kind == "organize":
        stub_rel = undo_record.get("stub_path")
        if stub_rel:
            stub_abs = (resolved / str(stub_rel)).resolve()
            stub_abs.relative_to(resolved)
            if stub_abs.is_file():
                stub_abs.unlink()
        cat_note = undo_record.get("catalog_note")
        if cat_note:
            remove_catalog_entry(resolved, source_note_rel_path=str(cat_note))

    add_to_staging_queue(resolved, dst_rel)
    rebuild_obsidian_manifest(resolved)
    return {"ok": True, "restored": dst_rel}


def restore_deferred_files(vault_root: Path) -> int:
    """Move all files from `_deferred/` (and legacy `00_Inbox/_deferred/`) back into staging for triage."""
    resolved = vault_root.resolve()
    inbox_dir = resolved / "00_Inbox"
    restored = 0
    for d_dir in (resolved / "_deferred", inbox_dir / "_deferred"):
        if not d_dir.exists():
            continue
        for p in sorted(d_dir.iterdir()):
            if not p.is_file() or p.name.startswith("."):
                continue
            clean_name = re.sub(r"^\d{8}T\d{6}Z_", "", p.name)
            inbox_dir.mkdir(parents=True, exist_ok=True)
            dest = inbox_dir / clean_name
            suffix = 1
            while dest.exists():
                dest = inbox_dir / f"{Path(clean_name).stem}_{suffix}{Path(clean_name).suffix}"
                suffix += 1
            shutil.move(str(p), str(dest))
            add_to_staging_queue(resolved, dest.relative_to(resolved).as_posix())
            restored += 1
    if restored:
        rebuild_obsidian_manifest(resolved)
    return restored


def restore_trashed_files(vault_root: Path) -> int:
    """Move all files staged in `_trash/` back into triage staging (before manual backend delete)."""
    resolved = vault_root.resolve()
    t_dir = resolved / "_trash"
    if not t_dir.exists():
        return 0
    inbox_dir = resolved / "00_Inbox"
    restored = 0
    for p in sorted(t_dir.iterdir()):
        if not p.is_file() or p.name.startswith(".") or p.name == "_trash_manifest.jsonl":
            continue
        clean_name = re.sub(r"^\d{8}T\d{6}Z_", "", p.name)
        inbox_dir.mkdir(parents=True, exist_ok=True)
        dest = inbox_dir / clean_name
        suffix = 1
        while dest.exists():
            dest = inbox_dir / f"{Path(clean_name).stem}_{suffix}{Path(clean_name).suffix}"
            suffix += 1
        shutil.move(str(p), str(dest))
        add_to_staging_queue(resolved, dest.relative_to(resolved).as_posix())
        restored += 1
    if restored:
        rebuild_obsidian_manifest(resolved)
    return restored


def export_quarantine_folder(vault_root: Path, destination_dir: str) -> dict[str, Any]:
    """Move `_quarantine/` contents uncompressed (NO zip) to an external destination folder."""
    resolved_vault = vault_root.resolve()
    raw_dest = (destination_dir or "").strip()
    if not raw_dest:
        raise ValueError("Destination folder path is required.")

    dest_parent = Path(raw_dest).expanduser().resolve()
    if dest_parent == Path("/"):
        raise ValueError("Refusing to export directly to filesystem root '/'.")

    for forbidden in (resolved_vault, Path("/home/thrym/Documents/obsidian_Main").resolve()):
        try:
            dest_parent.relative_to(forbidden)
            raise ValueError(
                f"Destination must be outside protected vault directory ({forbidden})."
            )
        except ValueError as exc:
            if "Destination must be outside" in str(exc):
                raise

    items: list[Path] = []
    for q_dir in (resolved_vault / "_quarantine", resolved_vault / "00_Inbox" / "_quarantine"):
        if q_dir.exists():
            items.extend(p for p in sorted(q_dir.iterdir()) if p.is_file() and p.name != ".gitkeep")

    if not items:
        raise FileNotFoundError("Quarantine folder _quarantine/ is currently empty.")

    ts = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    export_dir = dest_parent / f"vanguard_quarantine_{ts}"
    suffix = 1
    while export_dir.exists():
        export_dir = dest_parent / f"vanguard_quarantine_{ts}_{suffix}"
        suffix += 1
    export_dir.mkdir(parents=True, exist_ok=False)

    moved_files: list[str] = []
    receipts_moved = 0
    for item in items:
        target = export_dir / item.name
        shutil.move(str(item), str(target))
        if item.name.endswith(".triage.md"):
            receipts_moved += 1
        else:
            moved_files.append(item.name)

    rebuild_obsidian_manifest(resolved_vault)
    return {
        "ok": True,
        "zipped": False,
        "destination": str(export_dir),
        "moved_count": len(moved_files),
        "receipts_moved": receipts_moved,
        "files": moved_files,
    }
