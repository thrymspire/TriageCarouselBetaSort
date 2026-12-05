"""Catalog manifest index, SHA-256 verification, and optional SeaweedFS-ready blob storage."""

from __future__ import annotations

import hashlib
import json
import re
import shutil
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .vault import VaultIndex

_SHA256_RE = re.compile(r"^[a-f0-9]{64}$")
CATALOG_REL_PATH = Path("_catalog") / "manifest.jsonl"
BLOBS_ROOT_DIR = Path("_blobs") / "sha256"


@dataclass(frozen=True)
class BlobReceipt:
    sha256: str
    ext: str
    size_bytes: int
    content_type: str
    local_blob_path: str
    seaweedfs_bucket_key: str
    deduplicated: bool


@dataclass
class CatalogEntry:
    sha256: str
    title: str
    original_filename: str
    media_class: str
    source_kind: str
    content_type: str
    size_bytes: int
    local_blob_path: str
    seaweedfs_bucket_key: str
    source_note_rel_path: str
    organized_path: str = ""
    original_path: str = ""
    domain: str = "research"
    sensitivity: str = "internal"
    retention_policy: str = "seaweedfs_immutable"
    rag_policy: str = "rag_eligible"
    seaweedfs_sync_allowed: bool = True
    linked_entities: list[str] = field(default_factory=list)
    tags: list[str] = field(default_factory=list)
    metadata: dict[str, Any] = field(default_factory=dict)
    preview_excerpt: str = ""
    ingested_at: str = ""
    pipeline: dict[str, Any] = field(
        default_factory=lambda: {
            "stage": "organized",
            "rag_status": "pending",
            "rank_score": None,
            "embedding_model": None,
            "chunk_count": 0,
        }
    )

    def to_dict(self) -> dict[str, Any]:
        data = asdict(self)
        if not data["ingested_at"]:
            data["ingested_at"] = datetime.now(timezone.utc).isoformat()
        return data


def sha256_file(path: Path) -> str:
    """Stream-hash a file on disk using SHA-256."""
    digest = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def blob_relative_path(sha256_hex: str, ext: str) -> Path:
    norm_ext = ext.lower() if ext else ""
    if norm_ext and not norm_ext.startswith("."):
        norm_ext = f".{norm_ext}"
    return BLOBS_ROOT_DIR / sha256_hex[:2] / sha256_hex[2:4] / f"{sha256_hex}{norm_ext}"


def store_blob_from_path(
    vault_root: Path,
    src_path: Path,
    media_class: str,
    content_type: str,
    dry_run: bool = False,
) -> BlobReceipt:
    """Optional content-addressed mirror into `_blobs/sha256/` (for --mirror-blobs or SeaweedFS prep)."""
    digest = sha256_file(src_path)
    ext = src_path.suffix.lower()
    size_bytes = src_path.stat().st_size
    rel_blob = blob_relative_path(digest, ext)
    abs_blob = vault_root / rel_blob
    deduplicated = abs_blob.exists()

    if not dry_run and not deduplicated:
        abs_blob.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src_path, abs_blob)

    bucket_key = f"blobs/{media_class}/{digest}{ext}"
    return BlobReceipt(
        sha256=digest,
        ext=ext,
        size_bytes=size_bytes,
        content_type=content_type,
        local_blob_path=rel_blob.as_posix(),
        seaweedfs_bucket_key=bucket_key,
        deduplicated=deduplicated,
    )


def store_blob_from_bytes(
    vault_root: Path,
    data: bytes,
    filename: str,
    media_class: str,
    content_type: str,
    dry_run: bool = False,
) -> BlobReceipt:
    """Write raw bytes into `_blobs/sha256/` with deduplication."""
    digest = sha256_bytes(data)
    ext = Path(filename).suffix.lower()
    rel_blob = blob_relative_path(digest, ext)
    abs_blob = vault_root / rel_blob
    deduplicated = abs_blob.exists()

    if not dry_run and not deduplicated:
        abs_blob.parent.mkdir(parents=True, exist_ok=True)
        abs_blob.write_bytes(data)

    bucket_key = f"blobs/{media_class}/{digest}{ext}"
    return BlobReceipt(
        sha256=digest,
        ext=ext,
        size_bytes=len(data),
        content_type=content_type,
        local_blob_path=rel_blob.as_posix(),
        seaweedfs_bucket_key=bucket_key,
        deduplicated=deduplicated,
    )


def resolve_blob_path(vault_root: Path, sha256_hex: str) -> Path | None:
    """Safely resolve a SHA-256 hex digest to its stored file in `_blobs/sha256/` or `02_Files/`."""
    clean = sha256_hex.strip().lower()
    if not _SHA256_RE.match(clean):
        return None
    resolved_root = vault_root.resolve()

    # 1. Check optional _blobs/sha256 mirror first
    bucket_dir = resolved_root / BLOBS_ROOT_DIR / clean[:2] / clean[2:4]
    if bucket_dir.exists():
        for candidate in sorted(bucket_dir.iterdir()):
            if candidate.is_file() and candidate.name.startswith(clean):
                return candidate

    # 2. Check organized file in 02_Files/ via catalog manifest
    for item in load_catalog(resolved_root):
        if str(item.get("sha256") or "").lower() == clean:
            org_rel = str(item.get("organized_path") or "").strip()
            if org_rel:
                candidate = (resolved_root / org_rel).resolve()
                try:
                    candidate.relative_to(resolved_root)
                except ValueError:
                    continue
                if candidate.is_file():
                    return candidate
    return None


def load_catalog(vault_root: Path) -> list[dict[str, Any]]:
    """Read deduplicated catalog entries from `_catalog/manifest.jsonl`."""
    cat_path = vault_root / CATALOG_REL_PATH
    if not cat_path.exists():
        return []

    by_key: dict[str, dict[str, Any]] = {}
    for line in cat_path.read_text(encoding="utf-8").splitlines():
        clean = line.strip()
        if not clean:
            continue
        try:
            obj = json.loads(clean)
        except json.JSONDecodeError:
            continue
        if not isinstance(obj, dict):
            continue
        key = str(obj.get("source_note_rel_path") or obj.get("sha256") or "")
        if key:
            by_key[key] = obj

    return sorted(by_key.values(), key=lambda item: str(item.get("ingested_at", "")), reverse=True)


def _write_catalog_records(vault_root: Path, records: list[dict[str, Any]]) -> None:
    cat_path = vault_root / CATALOG_REL_PATH
    cat_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = cat_path.with_suffix(".jsonl.tmp")
    lines = [
        json.dumps(item, ensure_ascii=False)
        for item in sorted(records, key=lambda x: str(x.get("ingested_at", "")), reverse=True)
    ]
    tmp_path.write_text("\n".join(lines) + ("\n" if lines else ""), encoding="utf-8")
    tmp_path.replace(cat_path)


def upsert_catalog_entry(
    vault_root: Path,
    entry: CatalogEntry,
    dry_run: bool = False,
) -> None:
    """Upsert an entry into `_catalog/manifest.jsonl` cleanly without duplicate rows."""
    if dry_run:
        return

    existing = load_catalog(vault_root)
    record = entry.to_dict()
    by_key: dict[str, dict[str, Any]] = {}
    for item in existing:
        key = str(item.get("source_note_rel_path") or item.get("sha256") or "")
        if key:
            by_key[key] = item
    rec_key = str(record.get("source_note_rel_path") or record["sha256"])
    by_key[rec_key] = record
    _write_catalog_records(vault_root, list(by_key.values()))


def remove_catalog_entry(
    vault_root: Path,
    source_note_rel_path: str | None = None,
    sha256: str | None = None,
) -> bool:
    """Remove an entry from `_catalog/manifest.jsonl` (used for clean Undo)."""
    existing = load_catalog(vault_root)
    if not existing:
        return False
    kept = []
    removed = False
    for item in existing:
        match_note = bool(source_note_rel_path and item.get("source_note_rel_path") == source_note_rel_path)
        match_sha = bool(sha256 and not source_note_rel_path and item.get("sha256") == sha256)
        if match_note or match_sha:
            removed = True
            continue
        kept.append(item)
    if removed:
        _write_catalog_records(vault_root, kept)
    return removed


def build_unified_catalog(vault_root: Path) -> list[dict[str, Any]]:
    """Merge `_catalog/manifest.jsonl` with Partition V stubs in `03_Sources/` and `01_Daily/`."""
    entries = load_catalog(vault_root)
    seen_notes = {str(e.get("source_note_rel_path", "")) for e in entries}
    index = VaultIndex.scan(vault_root)

    for note in index.notes:
        if note.folder not in {"03_Sources", "01_Daily"}:
            continue
        if note.rel_path in seen_notes:
            continue

        fm = note.frontmatter or {}
        # Support both v3 flat Obsidian Properties and legacy v1 nested frontmatter
        sw = fm.get("seaweedfs") if isinstance(fm.get("seaweedfs"), dict) else {}
        source_kind = str(fm.get("source_kind") or ("daily" if note.folder == "01_Daily" else "stub"))
        media_class = str(fm.get("media_class") or ("daily" if note.folder == "01_Daily" else "stub"))
        if isinstance(fm.get("pipeline"), dict):
            pipeline = dict(fm["pipeline"])
        else:
            pipeline = {
                "stage": str(fm.get("pipeline_stage") or "organized"),
                "rag_status": str(fm.get("rag_status") or "pending"),
                "rank_score": fm.get("rank_score"),
                "embedding_model": fm.get("embedding_model"),
                "chunk_count": int(fm.get("chunk_count") or 0),
            }

        linked = []
        for link in note.links:
            target = index.resolve(link.target)
            if target and target.effective_partition == "U":
                if target.title not in linked:
                    linked.append(target.title)

        sha = str(fm.get("sha256") or sw.get("sha256") or "")
        bucket_key = str(fm.get("seaweedfs_bucket_key") or sw.get("bucket_key") or "")
        content_type = str(fm.get("content_type") or sw.get("content_type") or "text/markdown")
        size_bytes = int(fm.get("size_bytes") or sw.get("size_bytes") or note.size_bytes)

        entries.append(
            {
                "sha256": sha,
                "title": note.title,
                "original_filename": note.path.name,
                "media_class": media_class,
                "source_kind": source_kind,
                "content_type": content_type,
                "size_bytes": size_bytes,
                "organized_path": str(fm.get("organized_path") or ""),
                "original_path": str(fm.get("original_path") or ""),
                "domain": str(fm.get("domain") or "research"),
                "sensitivity": str(fm.get("sensitivity") or "internal"),
                "retention_policy": str(fm.get("retention_policy") or "seaweedfs_immutable"),
                "rag_policy": str(fm.get("rag_policy") or "rag_eligible"),
                "seaweedfs_sync_allowed": bool(fm.get("seaweedfs_sync_allowed", False)),
                "local_blob_path": str(fm.get("local_blob_path") or ""),
                "seaweedfs_bucket_key": bucket_key,
                "source_note_rel_path": note.rel_path,
                "linked_entities": linked,
                "tags": [str(t) for t in fm.get("tags", [])] if isinstance(fm.get("tags"), list) else [],
                "metadata": fm.get("media_meta") if isinstance(fm.get("media_meta"), dict) else {},
                "preview_excerpt": _first_excerpt(note.body),
                "ingested_at": str(fm.get("triaged_at") or fm.get("created") or ""),
                "pipeline": pipeline,
            }
        )

    return entries


def _first_excerpt(body: str, limit: int = 240) -> str:
    for line in body.splitlines():
        s = line.strip()
        if not s or s.startswith("#") or s.startswith("<!--") or s.startswith("- **") or s.startswith("- [["):
            continue
        cleaned = s.lstrip("-* ").strip()
        if cleaned:
            return cleaned[:limit] + ("..." if len(cleaned) > limit else "")
    return ""
