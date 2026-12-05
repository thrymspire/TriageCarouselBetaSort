"""Universal file organization & drop-in ingestion engine emitting flat Obsidian-compliant bipartite notes."""

from __future__ import annotations

import csv
import json
import shutil
import tempfile
from dataclasses import dataclass, field
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

from .blobs import (
    CatalogEntry,
    sha256_file,
    store_blob_from_path,
    upsert_catalog_entry,
)
from .extractors import (
    extract_file_metadata,
    is_bipartite_dropin_manifest,
)
from .manifest import (
    domain_entity_title,
    prepare_live_daily,
    rebuild_obsidian_manifest,
    relative_markdown_link,
    resolve_organized_paths,
)
from .vault import (
    VaultIndex,
    iter_wikilinks,
    render_markdown,
    safe_filename,
    split_frontmatter,
)


@dataclass(frozen=True)
class IngestAction:
    action: str  # "create" | "update" | "skip" | "archive" | "move" | "blob"
    rel_path: str
    partition: str
    detail: str


@dataclass
class IngestReport:
    dry_run: bool
    actions: list[IngestAction] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    planned_paths: set[str] = field(default_factory=set)

    def format_text(self) -> str:
        mode = "DRY-RUN" if self.dry_run else "APPLIED"
        lines = [f"[{mode}] Organization summary: {len(self.actions)} action(s), {len(self.warnings)} warning(s)"]
        for act in self.actions:
            lines.append(f"  [{act.action.upper():7}] ({act.partition}) {act.rel_path} — {act.detail}")
        if self.warnings:
            lines.append("\nWarnings:")
            for w in self.warnings:
                lines.append(f"  - {w}")
        return "\n".join(lines)


def _merge_unique(existing: list[str], additions: list[str]) -> list[str]:
    seen = {item.lower() for item in existing}
    out = list(existing)
    for item in additions:
        clean = item.strip()
        if clean and clean.lower() not in seen:
            out.append(clean)
            seen.add(clean.lower())
    return out


def _default_pipeline_meta() -> dict[str, Any]:
    return {
        "stage": "organized",
        "rag_status": "pending",
        "rank_score": None,
        "embedding_model": None,
        "chunk_count": 0,
    }


def upsert_entity(
    vault_root: Path,
    title: str,
    entity_kind: str = "concept",
    summary: str = "",
    aliases: list[str] | None = None,
    tags: list[str] | None = None,
    status: str = "active",
    domain: str = "research",
    created: str | None = None,
    dry_run: bool = False,
    report: IngestReport | None = None,
) -> Path:
    """Create or idempotently update a Partition U entity note in `03_Entities/` (flat Obsidian Properties)."""
    today = created or date.today().isoformat()
    stem = safe_filename(title)
    target_path = vault_root / "03_Entities" / f"{stem}.md"
    rel_path = target_path.relative_to(vault_root).as_posix()

    base_tags = _merge_unique(["partition/U", f"entity/{entity_kind}"], tags or [])
    new_aliases = [a.strip() for a in (aliases or []) if a.strip()]

    if target_path.exists():
        raw = target_path.read_text(encoding="utf-8")
        fm, body, _, _ = split_frontmatter(raw)
        fm = {k: v for k, v in (fm or {}).items() if not isinstance(v, dict)}
        fm.setdefault("title", title)
        fm["type"] = "entity"
        fm["graph_partition"] = "U"
        fm.setdefault("entity_kind", entity_kind)
        fm.setdefault("domain", domain)
        fm.setdefault("status", status)
        fm.setdefault("created", today)
        fm["updated"] = date.today().isoformat()
        fm["aliases"] = _merge_unique(
            [str(x) for x in fm.get("aliases", []) if isinstance(fm.get("aliases"), list)],
            new_aliases,
        )
        fm["tags"] = _merge_unique(
            [str(x) for x in fm.get("tags", []) if isinstance(fm.get("tags"), list)],
            base_tags,
        )
        if summary.strip() and summary.strip() not in body:
            body = body.rstrip() + f"\n\n{summary.strip()}\n"

        if not dry_run:
            target_path.parent.mkdir(parents=True, exist_ok=True)
            target_path.write_text(render_markdown(fm, body), encoding="utf-8")
        if report:
            report.planned_paths.add(rel_path)
            report.actions.append(IngestAction("update", rel_path, "U", f"Upserted entity '{title}'"))
        return target_path

    fm = {
        "title": title,
        "type": "entity",
        "graph_partition": "U",
        "entity_kind": entity_kind,
        "domain": domain,
        "status": status,
        "created": today,
        "updated": today,
        "aliases": new_aliases,
        "tags": base_tags,
    }
    synthesis_text = summary.strip() or f"Canonical entity hub for **{title}**."
    body = (
        f"# {title}\n\n"
        f"## Canonical Synthesis\n{synthesis_text}\n\n"
        "## Provenance & Supporting Sources (Partition V)\n"
        "<!-- Backing sources link inward from 03_Sources/ and 01_Daily/. -->\n"
    )

    if not dry_run:
        target_path.parent.mkdir(parents=True, exist_ok=True)
        target_path.write_text(render_markdown(fm, body), encoding="utf-8")
    if report:
        report.planned_paths.add(rel_path)
        report.actions.append(IngestAction("create", rel_path, "U", f"Created entity '{title}'"))
    return target_path


def upsert_source(
    vault_root: Path,
    title: str,
    source_kind: str = "stub",
    origin_uri: str = "",
    seaweedfs: dict[str, Any] | None = None,
    atomic_claims: list[str] | None = None,
    entities: list[str] | None = None,
    tags: list[str] | None = None,
    created: str | None = None,
    media_class: str | None = None,
    local_blob_path: str | None = None,
    organized_path: str | None = None,
    original_path: str | None = None,
    domain: str = "research",
    sensitivity: str = "internal",
    retention_policy: str = "seaweedfs_immutable",
    rag_policy: str = "rag_eligible",
    rag_status: str = "pending",
    media_meta: dict[str, Any] | None = None,
    preview_excerpt: str = "",
    stem_override: str | None = None,
    stub_rel_path: str | None = None,
    dry_run: bool = False,
    report: IngestReport | None = None,
) -> Path:
    """Create or idempotently update a Partition V source stub with 100% flat Obsidian Properties."""
    today = created or date.today().isoformat()
    now_iso = datetime.now(timezone.utc).isoformat()
    if stub_rel_path:
        target_path = vault_root / stub_rel_path
    else:
        stem = safe_filename(stem_override or title)
        target_path = vault_root / "03_Sources" / f"{stem}.md"
    rel_path = target_path.relative_to(vault_root).as_posix()

    entity_stems: list[str] = []
    for ent in entities or []:
        ent_clean = ent.strip()
        if not ent_clean:
            continue
        ent_stem = safe_filename(ent_clean)
        entity_stems.append(ent_stem)
        ent_path = vault_root / "03_Entities" / f"{ent_stem}.md"
        ent_rel = ent_path.relative_to(vault_root).as_posix()
        already_planned = report is not None and ent_rel in report.planned_paths
        if not ent_path.exists() and not already_planned:
            ent_kind = (
                "domain"
                if ent_clean.startswith("Domain - ")
                else "collection"
                if ent_clean.startswith("Collection - ")
                else "concept"
            )
            upsert_entity(
                vault_root=vault_root,
                title=ent_clean,
                entity_kind=ent_kind,
                domain=domain,
                summary=(
                    f"Auto-managed Partition U {ent_kind} hub anchoring organized **{ent_clean}** stubs."
                    if ent_kind in {"domain", "collection"}
                    else ""
                ),
                created=today,
                dry_run=dry_run,
                report=report,
            )

    sw = dict(seaweedfs or {})
    sha = str(sw.get("sha256") or "")
    bucket_key = str(sw.get("bucket_key") or "")
    content_type = str(sw.get("content_type") or "text/markdown")
    size_bytes = int(sw.get("size_bytes") or 0)
    sw_sync_allowed = bool(sw.get("sync_allowed", retention_policy == "seaweedfs_immutable" and bool(bucket_key)))

    base_tags = _merge_unique(
        ["partition/V", f"source/{source_kind}", f"domain/{domain}", f"sensitivity/{sensitivity}"],
        tags or [],
    )
    claims = [c.strip() for c in (atomic_claims or []) if c.strip()]

    if target_path.exists():
        raw = target_path.read_text(encoding="utf-8")
        fm, body, _, _ = split_frontmatter(raw)
        # Strip any legacy nested dicts to keep 100% flat Obsidian Properties
        fm = {k: v for k, v in (fm or {}).items() if not isinstance(v, dict)}
        fm.setdefault("title", title)
        fm["type"] = "source"
        fm["graph_partition"] = "V"
        fm.setdefault("source_kind", source_kind)
        fm["media_class"] = media_class or fm.get("media_class") or "stub"
        fm["domain"] = domain
        fm["sensitivity"] = sensitivity
        fm["retention_policy"] = retention_policy
        if organized_path:
            fm["organized_path"] = organized_path
        if original_path:
            fm["original_path"] = original_path
        if sha:
            fm["sha256"] = sha
        if content_type:
            fm["content_type"] = content_type
        if size_bytes:
            fm["size_bytes"] = size_bytes
        if bucket_key:
            fm["seaweedfs_bucket_key"] = bucket_key
        fm["seaweedfs_sync_allowed"] = sw_sync_allowed
        if local_blob_path:
            fm["local_blob_path"] = local_blob_path
        if origin_uri and not fm.get("origin_uri"):
            fm["origin_uri"] = origin_uri
        fm["rag_policy"] = rag_policy
        fm["rag_status"] = rag_status
        fm.setdefault("pipeline_stage", "organized")
        fm.setdefault("rank_score", None)
        fm.setdefault("embedding_model", None)
        fm.setdefault("chunk_count", 0)
        fm.setdefault("created", today)
        fm["triaged_at"] = now_iso
        fm["tags"] = _merge_unique(
            [str(x) for x in fm.get("tags", []) if isinstance(fm.get("tags"), list)],
            base_tags,
        )

        additions_claims = [c for c in claims if c not in body]
        additions_links = [e for e in entity_stems if f"[[{e}]]" not in body]
        if additions_claims:
            body = body.rstrip() + "\n\n## Additional Atomic Claims\n" + "\n".join(
                f"- {c}" for c in additions_claims
            ) + "\n"
        if additions_links:
            if "## Linked Entities (Partition U)" not in body:
                body = body.rstrip() + "\n\n## Linked Entities (Partition U)\n"
            body = body.rstrip() + "\n" + "\n".join(f"- [[{e}]]" for e in additions_links) + "\n"

        if not dry_run:
            target_path.parent.mkdir(parents=True, exist_ok=True)
            target_path.write_text(render_markdown(fm, body), encoding="utf-8")
        if report:
            report.planned_paths.add(rel_path)
            report.actions.append(IngestAction("update", rel_path, "V", f"Updated source stub '{title}'"))
        return target_path

    # Flat Obsidian Properties YAML frontmatter (zero nested dicts!)
    fm = {
        "title": title,
        "type": "source",
        "graph_partition": "V",
        "source_kind": source_kind,
        "media_class": media_class or "stub",
        "domain": domain,
        "sensitivity": sensitivity,
        "retention_policy": retention_policy,
        "organized_path": organized_path or "",
        "original_path": original_path or "",
        "sha256": sha,
        "content_type": content_type,
        "size_bytes": size_bytes,
        "seaweedfs_bucket_key": bucket_key,
        "seaweedfs_sync_allowed": sw_sync_allowed,
        "local_blob_path": local_blob_path or "",
        "origin_uri": origin_uri or "",
        "rag_policy": rag_policy,
        "rag_status": rag_status,
        "pipeline_stage": "organized",
        "rank_score": None,
        "embedding_model": None,
        "chunk_count": 0,
        "created": today,
        "triaged_at": now_iso,
        "tags": base_tags,
    }

    meta_lines: list[str] = []
    if organized_path:
        rel_href = relative_markdown_link(rel_path, organized_path)
        meta_lines.append(f"- **Organized File:** [{Path(organized_path).name}]({rel_href}) (`{organized_path}`)")
    if original_path:
        meta_lines.append(f"- **Original Archive Path:** `{original_path}`")
    if sha:
        meta_lines.append(f"- **SHA-256:** `{sha}`")
    if bucket_key:
        meta_lines.append(f"- **Future SeaweedFS Hook Key:** `{bucket_key}` (sync_allowed=`{sw_sync_allowed}`)")
    if local_blob_path:
        meta_lines.append(f"- **Optional Local Blob Mirror:** `{local_blob_path}`")
    if content_type:
        meta_lines.append(f"- **MIME / Size:** `{content_type}` ({size_bytes} bytes)")
    if origin_uri:
        meta_lines.append(f"- **Origin:** {origin_uri}")
    if media_meta:
        for k, v in media_meta.items():
            if isinstance(v, (dict, list)):
                meta_lines.append(f"- **{k}:** `{json.dumps(v, ensure_ascii=False)}`")
            else:
                meta_lines.append(f"- **{k}:** `{v}`")
    if not meta_lines:
        meta_lines.append("- **Origin:** Local Archive")

    claim_lines = [f"- {c}" for c in claims] if claims else ["- *(No atomic claims extracted yet.)*"]
    link_lines = (
        [f"- [[{e}]]" for e in dict.fromkeys(entity_stems)]
        if entity_stems
        else ["- *(Add outbound Partition U [[Entity]] links here.)*"]
    )

    body_sections = [
        f"# {title}",
        "",
        "## Provenance & File Metadata",
        *meta_lines,
        "",
    ]
    if preview_excerpt.strip():
        safe_excerpt = preview_excerpt.strip().replace("[[", "").replace("]]", "")
        body_sections.extend(
            [
                "## Presentation Preview",
                f"> {safe_excerpt}",
                "",
            ]
        )
    body_sections.extend(
        [
            "## Extracted Atomic Claims",
            *claim_lines,
            "",
            "## Linked Entities (Partition U)",
            *link_lines,
            "",
        ]
    )

    if not dry_run:
        target_path.parent.mkdir(parents=True, exist_ok=True)
        target_path.write_text(render_markdown(fm, "\n".join(body_sections)), encoding="utf-8")
    if report:
        report.planned_paths.add(rel_path)
        report.actions.append(IngestAction("create", rel_path, "V", f"Created source stub '{title}'"))
    return target_path


def upsert_daily(
    vault_root: Path,
    date_str: str | None = None,
    entries: list[str] | None = None,
    entities: list[str] | None = None,
    tags: list[str] | None = None,
    dry_run: bool = False,
    report: IngestReport | None = None,
) -> Path:
    """Create or update a Partition V Live Daily Anchor in `01_Daily/` (flat Obsidian Properties)."""
    day = date_str or date.today().isoformat()
    target_path = vault_root / "01_Daily" / f"{day}.md"
    existed = target_path.exists()
    path = prepare_live_daily(
        target_root=vault_root,
        date_str=day,
        log_entries=entries,
        touched_entities=entities,
        dry_run=dry_run,
    )
    if not dry_run and tags:
        raw = path.read_text(encoding="utf-8")
        fm, body, _, _ = split_frontmatter(raw)
        fm = dict(fm or {})
        fm["tags"] = _merge_unique(
            [str(x) for x in fm.get("tags", []) if isinstance(fm.get("tags"), list)],
            tags,
        )
        path.write_text(render_markdown(fm, body), encoding="utf-8")
    if report:
        rel_path = path.relative_to(vault_root).as_posix()
        report.planned_paths.add(rel_path)
        report.actions.append(
            IngestAction("update" if existed else "create", rel_path, "V", f"Prepared live daily anchor {day}")
        )
    return path


def _choose_collision_free_stem(vault_root: Path, base_title: str, sha256_hex: str) -> str:
    """Use clean title stem unless an existing stub with a different SHA-256 already occupies it."""
    stem = safe_filename(base_title)
    candidate = vault_root / "03_Sources" / f"{stem}.md"
    if candidate.exists():
        fm, _, _, _ = split_frontmatter(candidate.read_text(encoding="utf-8", errors="ignore"))
        existing_sha = ""
        if isinstance(fm, dict):
            existing_sha = str(fm.get("sha256") or "")
            if not existing_sha and isinstance(fm.get("seaweedfs"), dict):
                existing_sha = str(fm["seaweedfs"].get("sha256") or "")
        if existing_sha and existing_sha != sha256_hex:
            return f"{stem} ({sha256_hex[:8]})"
    return stem


def ingest_universal_file(
    vault_root: Path,
    file_path: Path,
    domain: str = "research",
    sensitivity: str = "internal",
    retention_policy: str = "seaweedfs_immutable",
    rag_policy: str = "rag_eligible",
    extra_entities: list[str] | None = None,
    extra_tags: list[str] | None = None,
    move_file: bool = False,
    mirror_blobs: bool = False,
    dry_run: bool = False,
    report: IngestReport | None = None,
) -> CatalogEntry:
    """Fingerprint a file, organize it into `02_Files/<Domain>/<MediaClass>/`, emit Partition V stub, and index."""
    resolved_vault = vault_root.resolve()
    resolved_src = file_path.resolve()
    extracted = extract_file_metadata(resolved_src)
    digest = sha256_file(resolved_src)

    try:
        original_rel = resolved_src.relative_to(resolved_vault).as_posix()
    except ValueError:
        original_rel = resolved_src.name

    routed = resolve_organized_paths(
        target_root=resolved_vault,
        domain=domain,
        media_class=extracted.media_class,
        filename=resolved_src.name,
        title=extracted.title,
        sha256_hex=digest,
    )
    organized_rel = routed["organized_file_rel"]
    organized_abs = resolved_vault / organized_rel
    stub_rel = routed["stub_rel"]

    if not dry_run:
        organized_abs.parent.mkdir(parents=True, exist_ok=True)
        if not routed["deduplicated"] and resolved_src != organized_abs:
            if move_file:
                shutil.move(str(resolved_src), str(organized_abs))
            else:
                shutil.copy2(resolved_src, organized_abs)
        elif routed["deduplicated"] and move_file and resolved_src != organized_abs and resolved_src.exists():
            # Duplicate of already organized bit-exact file -> remove redundant source after move semantics
            resolved_src.unlink()

    if report:
        act = "move" if move_file else "create"
        detail = (
            f"Deduplicated existing organized file ({digest[:12]})"
            if routed["deduplicated"]
            else f"Organized into {routed['organized_folder_rel']}/ ({digest[:12]})"
        )
        report.actions.append(IngestAction(act, organized_rel, "FILE", detail))

    blob_rel = ""
    if mirror_blobs:
        src_for_blob = organized_abs if (not dry_run and organized_abs.exists()) else resolved_src
        receipt = store_blob_from_path(
            vault_root=resolved_vault,
            src_path=src_for_blob,
            media_class=extracted.media_class,
            content_type=extracted.content_type,
            dry_run=dry_run,
        )
        blob_rel = receipt.local_blob_path
        if report:
            report.actions.append(IngestAction("blob", blob_rel, "BLOB", f"Mirrored SHA-256 blob ({digest[:12]})"))

    bucket_key = (
        f"blobs/{extracted.media_class}/{digest}{extracted.extension}"
        if retention_policy == "seaweedfs_immutable"
        else ""
    )
    sw_sync_allowed = retention_policy == "seaweedfs_immutable"
    rag_status = "blocked" if rag_policy == "rag_blocked" else "metadata_only" if rag_policy == "metadata_only" else "pending"

    linked_entities = _merge_unique(
        [domain_entity_title(domain), extracted.default_collection_entity],
        extra_entities or [],
    )
    tags = _merge_unique(extracted.tags, extra_tags or [])

    source_path = upsert_source(
        vault_root=resolved_vault,
        title=extracted.title,
        source_kind=extracted.source_kind,
        origin_uri=f"archive://{original_rel}",
        seaweedfs={
            "sha256": digest,
            "bucket_key": bucket_key,
            "content_type": extracted.content_type,
            "size_bytes": extracted.size_bytes,
            "sync_allowed": sw_sync_allowed,
        },
        atomic_claims=extracted.claims,
        entities=linked_entities,
        tags=tags,
        media_class=extracted.media_class,
        local_blob_path=blob_rel,
        organized_path=organized_rel,
        original_path=original_rel,
        domain=domain,
        sensitivity=sensitivity,
        retention_policy=retention_policy,
        rag_policy=rag_policy,
        rag_status=rag_status,
        media_meta=extracted.metadata,
        preview_excerpt=extracted.preview_excerpt,
        stub_rel_path=stub_rel,
        dry_run=dry_run,
        report=report,
    )

    entry = CatalogEntry(
        sha256=digest,
        title=extracted.title,
        original_filename=extracted.original_filename,
        media_class=extracted.media_class,
        source_kind=extracted.source_kind,
        content_type=extracted.content_type,
        size_bytes=extracted.size_bytes,
        local_blob_path=blob_rel,
        seaweedfs_bucket_key=bucket_key,
        source_note_rel_path=source_path.relative_to(resolved_vault).as_posix(),
        organized_path=organized_rel,
        original_path=original_rel,
        domain=domain,
        sensitivity=sensitivity,
        retention_policy=retention_policy,
        rag_policy=rag_policy,
        seaweedfs_sync_allowed=sw_sync_allowed,
        linked_entities=linked_entities,
        tags=tags,
        metadata=extracted.metadata,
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
    upsert_catalog_entry(resolved_vault, entry, dry_run=dry_run)
    return entry


def ingest_uploaded_bytes(
    vault_root: Path,
    filename: str,
    data: bytes,
    domain: str = "research",
    extra_entities: list[str] | None = None,
    extra_tags: list[str] | None = None,
) -> tuple[IngestReport, CatalogEntry | None]:
    """Ingest bytes into the target archive via safe temporary staging file."""
    report = IngestReport(dry_run=False)
    safe_name = Path(filename).name or "upload.bin"
    with tempfile.TemporaryDirectory(prefix="vanguard_ingest_") as tmpdir:
        staged = Path(tmpdir) / safe_name
        staged.write_bytes(data)
        ext = staged.suffix.lower()
        if ext in {".json", ".jsonl", ".csv"} and is_bipartite_dropin_manifest(staged):
            if ext == ".json":
                _ingest_json(vault_root, staged, False, report)
            elif ext == ".jsonl":
                _ingest_jsonl(vault_root, staged, False, report)
            else:
                _ingest_csv(vault_root, staged, False, report)
            rebuild_obsidian_manifest(vault_root)
            return report, None
        if ext == ".md":
            _ingest_markdown(vault_root, staged, None, False, report)
            rebuild_obsidian_manifest(vault_root)
            return report, None
        entry = ingest_universal_file(
            vault_root=vault_root,
            file_path=staged,
            domain=domain,
            extra_entities=extra_entities,
            extra_tags=extra_tags,
            move_file=False,
            dry_run=False,
            report=report,
        )
        rebuild_obsidian_manifest(vault_root)
        return report, entry


def _ingest_record(
    vault_root: Path,
    record: dict[str, Any],
    dry_run: bool,
    report: IngestReport,
) -> None:
    if "record_type" not in record and any(k in record for k in ("entities", "sources", "daily")):
        for ent in record.get("entities", []):
            ent_copy = dict(ent)
            ent_copy.setdefault("record_type", "entity")
            _ingest_record(vault_root, ent_copy, dry_run, report)
        for src in record.get("sources", []):
            src_copy = dict(src)
            src_copy.setdefault("record_type", "source")
            _ingest_record(vault_root, src_copy, dry_run, report)
        for day in record.get("daily", []):
            day_copy = dict(day)
            day_copy.setdefault("record_type", "daily")
            _ingest_record(vault_root, day_copy, dry_run, report)
        return

    rec_type = str(record.get("record_type") or record.get("type") or "").strip().lower()
    if rec_type == "entity":
        title = str(record.get("title") or record.get("name") or "").strip()
        if not title:
            report.warnings.append("Skipped entity record missing 'title'.")
            return
        upsert_entity(
            vault_root=vault_root,
            title=title,
            entity_kind=str(record.get("entity_kind") or "concept"),
            summary=str(record.get("summary") or ""),
            aliases=list(record.get("aliases") or []),
            tags=list(record.get("tags") or []),
            status=str(record.get("status") or "active"),
            created=record.get("created"),
            dry_run=dry_run,
            report=report,
        )
    elif rec_type == "source":
        title = str(record.get("title") or record.get("name") or "").strip()
        if not title:
            report.warnings.append("Skipped source record missing 'title'.")
            return
        upsert_source(
            vault_root=vault_root,
            title=title,
            source_kind=str(record.get("source_kind") or "stub"),
            origin_uri=str(record.get("origin_uri") or ""),
            seaweedfs=record.get("seaweedfs") if isinstance(record.get("seaweedfs"), dict) else None,
            atomic_claims=list(record.get("atomic_claims") or []),
            entities=list(record.get("entities") or []),
            tags=list(record.get("tags") or []),
            created=record.get("created"),
            dry_run=dry_run,
            report=report,
        )
    elif rec_type == "daily":
        upsert_daily(
            vault_root=vault_root,
            date_str=record.get("date") or record.get("title"),
            entries=list(record.get("entries") or []),
            entities=list(record.get("entities") or []),
            tags=list(record.get("tags") or []),
            dry_run=dry_run,
            report=report,
        )
    else:
        report.warnings.append(f"Unknown record_type {rec_type!r}; skipped record.")


def _ingest_json(vault_root: Path, path: Path, dry_run: bool, report: IngestReport) -> None:
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, list):
        for item in data:
            if isinstance(item, dict):
                _ingest_record(vault_root, item, dry_run, report)
    elif isinstance(data, dict):
        _ingest_record(vault_root, data, dry_run, report)
    else:
        report.warnings.append(f"Unsupported JSON root in {path.name}.")


def _ingest_jsonl(vault_root: Path, path: Path, dry_run: bool, report: IngestReport) -> None:
    for line_no, raw_line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        try:
            obj = json.loads(line)
        except json.JSONDecodeError as exc:
            report.warnings.append(f"{path.name}:{line_no} invalid JSON: {exc}")
            continue
        if isinstance(obj, dict):
            _ingest_record(vault_root, obj, dry_run, report)


def _ingest_csv(vault_root: Path, path: Path, dry_run: bool, report: IngestReport) -> None:
    grouped_sources: dict[str, dict[str, Any]] = {}
    entity_kinds: dict[str, str] = {}

    with path.open("r", encoding="utf-8", newline="") as fh:
        reader = csv.DictReader(fh)
        for row_no, row in enumerate(reader, start=2):
            src_title = (row.get("source_title") or row.get("source") or "").strip()
            ent_title = (row.get("entity_title") or row.get("entity") or "").strip()
            if not src_title and not ent_title:
                continue

            if ent_title and row.get("entity_kind"):
                entity_kinds[ent_title] = row["entity_kind"].strip()

            if not src_title:
                upsert_entity(
                    vault_root=vault_root,
                    title=ent_title,
                    entity_kind=entity_kinds.get(ent_title, "concept"),
                    summary=(row.get("summary") or "").strip(),
                    dry_run=dry_run,
                    report=report,
                )
                continue

            entry = grouped_sources.setdefault(
                src_title,
                {
                    "title": src_title,
                    "source_kind": (row.get("source_kind") or "stub").strip() or "stub",
                    "origin_uri": (row.get("origin_uri") or "").strip(),
                    "seaweedfs": {},
                    "atomic_claims": [],
                    "entities": [],
                    "tags": [],
                    "created": (row.get("date") or row.get("created") or "").strip() or None,
                },
            )
            if ent_title and ent_title not in entry["entities"]:
                entry["entities"].append(ent_title)
            claim = (row.get("claim") or row.get("atomic_claim") or "").strip()
            if claim and claim not in entry["atomic_claims"]:
                entry["atomic_claims"].append(claim)
            if (row.get("sha256") or "").strip():
                entry["seaweedfs"]["sha256"] = row["sha256"].strip()
            if (row.get("bucket_key") or "").strip():
                entry["seaweedfs"]["bucket_key"] = row["bucket_key"].strip()
            if (row.get("filer_uri") or "").strip():
                entry["seaweedfs"]["filer_uri"] = row["filer_uri"].strip()
            if (row.get("tags") or "").strip():
                for t in row["tags"].split(";"):
                    if t.strip() and t.strip() not in entry["tags"]:
                        entry["tags"].append(t.strip())
            if not ent_title and not claim:
                report.warnings.append(f"{path.name}:{row_no} source '{src_title}' has no entity link or claim.")

    for ent_title, kind in entity_kinds.items():
        upsert_entity(vault_root=vault_root, title=ent_title, entity_kind=kind, dry_run=dry_run, report=report)

    for src in grouped_sources.values():
        upsert_source(
            vault_root=vault_root,
            title=src["title"],
            source_kind=src["source_kind"],
            origin_uri=src["origin_uri"],
            seaweedfs=src["seaweedfs"] or None,
            atomic_claims=src["atomic_claims"],
            entities=src["entities"],
            tags=src["tags"],
            created=src["created"],
            dry_run=dry_run,
            report=report,
        )


def _ingest_markdown(
    vault_root: Path,
    path: Path,
    partition_override: str | None,
    dry_run: bool,
    report: IngestReport,
) -> None:
    raw = path.read_text(encoding="utf-8")
    fm, body, _, fm_err = split_frontmatter(raw)
    if fm_err:
        report.warnings.append(f"{path.name}: {fm_err}; regenerating clean frontmatter.")
        fm = {}
    # Flatten any nested dicts for Obsidian Properties compliance
    fm = {k: v for k, v in (fm or {}).items() if not isinstance(v, dict)}

    chosen = (partition_override or "").strip().lower()
    if not chosen:
        declared_part = str(fm.get("graph_partition") or "").strip().upper()
        declared_type = str(fm.get("type") or "").strip().lower()
        if declared_part == "U" or declared_type == "entity":
            chosen = "u"
        elif str(fm.get("source_kind") or "").lower() == "daily":
            chosen = "daily"
        else:
            chosen = "v"

    today = date.today().isoformat()
    title = str(fm.get("title") or path.stem).strip()
    stem = safe_filename(title)

    if chosen == "u":
        dest_folder = "03_Entities"
        expected_part, expected_type = "U", "entity"
        default_tags = ["partition/U"]
    elif chosen == "daily":
        dest_folder = "01_Daily"
        expected_part, expected_type = "V", "source"
        fm["source_kind"] = "daily"
        default_tags = ["partition/V", "source/daily"]
    else:
        dest_folder = "03_Sources"
        expected_part, expected_type = "V", "source"
        fm.setdefault("source_kind", "stub")
        default_tags = ["partition/V", "source/stub"]

    fm["title"] = title
    fm["type"] = expected_type
    fm["graph_partition"] = expected_part
    fm.setdefault("created", today)
    fm["tags"] = _merge_unique(
        [str(x) for x in fm.get("tags", []) if isinstance(fm.get("tags"), list)],
        default_tags,
    )

    index = VaultIndex.scan(vault_root)
    for link in iter_wikilinks(body):
        resolved = index.resolve(link.target)
        if resolved and resolved.effective_partition == expected_part:
            report.warnings.append(
                f"{path.name}: contains same-partition link {link.raw} ({expected_part} -> {expected_part}). "
                "Run `bipartite fix-uu --apply` or edit to restore strict U <-> V separation."
            )

    dest = vault_root / dest_folder / f"{stem}.md"
    rel_dest = dest.relative_to(vault_root).as_posix()
    action = "update" if dest.exists() else "create"
    if not dry_run:
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(render_markdown(fm, body), encoding="utf-8")
    report.planned_paths.add(rel_dest)
    report.actions.append(IngestAction(action, rel_dest, expected_part, f"Ingested markdown '{path.name}'"))


def _collect_input_files(target: Path, recursive: bool = False) -> list[Path]:
    if target.is_file():
        return [target]
    if not target.is_dir():
        return []
    skip_dirs = {
        "_processed",
        "_quarantine",
        "_deferred",
        "_blobs",
        "_catalog",
        ".obsidian",
        ".git",
        ".venv",
        "01_Daily",
        "02_Files",
        "03_Entities",
        "03_Sources",
        "99_Templates",
        "examples",
    }
    iterator = target.rglob("*") if recursive else target.iterdir()
    files: list[Path] = []
    for p in sorted(iterator):
        if not p.is_file():
            continue
        rel_parts = p.relative_to(target).parts
        if any(part.startswith(".") or part in skip_dirs for part in rel_parts):
            continue
        files.append(p)
    return files


def ingest_path(
    vault_root: Path,
    input_path: Path,
    partition_override: str | None = None,
    domain: str = "research",
    extra_entities: list[str] | None = None,
    extra_tags: list[str] | None = None,
    recursive: bool = False,
    dry_run: bool = False,
    archive: bool = False,
    move_files: bool = False,
    mirror_blobs: bool = False,
) -> IngestReport:
    """Ingest and organize any file or directory into `02_Files/<Domain>/<MediaClass>/` + bipartite stubs."""
    report = IngestReport(dry_run=dry_run)
    resolved_vault = vault_root.resolve()
    target = input_path if input_path.is_absolute() else (resolved_vault / input_path)
    if not target.exists():
        raise FileNotFoundError(f"Input path does not exist: {target}")

    files = _collect_input_files(target, recursive=recursive)
    if not files:
        report.warnings.append(f"No files found at {target}.")
        return report

    base_dir = target if target.is_dir() else target.parent
    for f in files:
        ext = f.suffix.lower()
        folder_entities: list[str] = list(extra_entities or [])
        if recursive and target.is_dir():
            rel_parent = f.parent.relative_to(base_dir)
            if str(rel_parent) not in {".", ""}:
                for part in rel_parent.parts:
                    pretty = safe_filename(part.replace("_", " ").replace("-", " ").title())
                    if pretty and pretty not in folder_entities:
                        folder_entities.append(pretty)

        if ext in {".json", ".jsonl", ".csv"} and is_bipartite_dropin_manifest(f):
            if ext == ".json":
                _ingest_json(resolved_vault, f, dry_run, report)
            elif ext == ".jsonl":
                _ingest_jsonl(resolved_vault, f, dry_run, report)
            else:
                _ingest_csv(resolved_vault, f, dry_run, report)
        elif ext == ".md":
            _ingest_markdown(resolved_vault, f, partition_override, dry_run, report)
        else:
            ingest_universal_file(
                vault_root=resolved_vault,
                file_path=f,
                domain=domain,
                extra_entities=folder_entities,
                extra_tags=extra_tags,
                move_file=move_files,
                mirror_blobs=mirror_blobs,
                dry_run=dry_run,
                report=report,
            )

        if archive and not move_files and f.exists():
            proc_dir = resolved_vault / "00_Inbox" / "_processed"
            ts = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
            dest = proc_dir / f"{ts}_{f.name}"
            if not dry_run:
                proc_dir.mkdir(parents=True, exist_ok=True)
                shutil.move(str(f), str(dest))
            report.actions.append(
                IngestAction("archive", dest.relative_to(resolved_vault).as_posix(), "META", f"Archived {f.name}")
            )

    if not dry_run:
        rebuild_obsidian_manifest(resolved_vault, dry_run=False)
    return report
