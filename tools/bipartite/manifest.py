"""Post-swipe folder routing, Obsidian-compliant 3D Bipartite Manifest, and Live Daily readiness."""

from __future__ import annotations

import os
from collections import defaultdict
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import quote

from .blobs import load_catalog, sha256_file
from .vault import VaultIndex, render_markdown, safe_filename, split_frontmatter

DOMAIN_FOLDER_MAP: dict[str, str] = {
    "research": "Research",
    "engineering": "Engineering",
    "operations": "Operations",
    "personal": "Personal",
    "finance_legal": "Finance_Legal",
    "creative_media": "Creative_Media",
}

MEDIA_FOLDER_MAP: dict[str, str] = {
    "pdf": "PDF",
    "photo": "Photo",
    "html": "HTML",
    "document": "Document",
    "data": "Data",
    "code": "Code",
    "audio": "Audio",
    "video": "Video",
    "archive": "Archive",
    "file": "General",
    "daily": "Daily",
    "stub": "Stubs",
}

MANIFEST_REL_PATH = "03_Entities/Archive Manifest.md"
MANIFEST_TITLE = "Archive Manifest"


def domain_folder_name(domain: str) -> str:
    clean = (domain or "research").strip().lower()
    return DOMAIN_FOLDER_MAP.get(clean, safe_filename(clean.replace("-", "_").title().replace(" ", "_")))


def media_folder_name(media_class: str) -> str:
    clean = (media_class or "file").strip().lower()
    return MEDIA_FOLDER_MAP.get(clean, safe_filename(clean.title()))


def domain_entity_title(domain: str) -> str:
    label = domain_folder_name(domain).replace("_", " / ")
    return f"Domain - {label}"


def _choose_collision_free_file(
    target_dir: Path,
    filename: str,
    sha256_hex: str,
) -> tuple[Path, bool]:
    """Return (destination_path, is_exact_duplicate) inside `02_Files/<Domain>/<MediaClass>/`."""
    safe_base = Path(filename.replace("\\", "/")).name.strip() or "file.bin"
    ext = Path(safe_base).suffix
    stem = safe_filename(Path(safe_base).stem)
    candidate = target_dir / f"{stem}{ext}"
    if candidate.exists() and candidate.is_file():
        if sha256_file(candidate) == sha256_hex:
            return candidate, True
        candidate = target_dir / f"{stem} ({sha256_hex[:8]}){ext}"
        idx = 2
        while candidate.exists() and candidate.is_file():
            if sha256_file(candidate) == sha256_hex:
                return candidate, True
            candidate = target_dir / f"{stem} ({sha256_hex[:8]}_{idx}){ext}"
            idx += 1
    return candidate, False


def _choose_collision_free_stub(
    stub_dir: Path,
    title: str,
    sha256_hex: str,
) -> Path:
    """Return a collision-free stub path inside `03_Sources/<Domain>/<MediaClass>/`."""
    stem = safe_filename(title)
    candidate = stub_dir / f"{stem}.md"
    if candidate.exists():
        fm, _, _, _ = split_frontmatter(candidate.read_text(encoding="utf-8", errors="ignore"))
        existing_sha = ""
        if isinstance(fm, dict):
            existing_sha = str(fm.get("sha256") or "")
            if not existing_sha and isinstance(fm.get("seaweedfs"), dict):
                existing_sha = str(fm["seaweedfs"].get("sha256") or "")
        if existing_sha and existing_sha != sha256_hex:
            return stub_dir / f"{stem} ({sha256_hex[:8]}).md"
    return candidate


def resolve_organized_paths(
    target_root: Path,
    domain: str,
    media_class: str,
    filename: str,
    title: str,
    sha256_hex: str,
) -> dict[str, Any]:
    """Compute deterministic post-swipe organized folder paths for physical file and Partition V stub."""
    resolved = target_root.resolve()
    d_folder = domain_folder_name(domain)
    m_folder = media_folder_name(media_class)

    files_dir = resolved / "02_Files" / d_folder / m_folder
    stubs_dir = resolved / "03_Sources" / d_folder / m_folder

    file_dest, deduplicated = _choose_collision_free_file(files_dir, filename, sha256_hex)
    stub_dest = _choose_collision_free_stub(stubs_dir, title, sha256_hex)

    return {
        "domain_folder": d_folder,
        "media_folder": m_folder,
        "organized_folder_rel": f"02_Files/{d_folder}/{m_folder}",
        "organized_file_rel": file_dest.relative_to(resolved).as_posix(),
        "stub_folder_rel": f"03_Sources/{d_folder}/{m_folder}",
        "stub_rel": stub_dest.relative_to(resolved).as_posix(),
        "deduplicated": deduplicated,
    }


def relative_markdown_link(from_note_rel: str, to_file_rel: str) -> str:
    """Compute a clean URL-encoded relative Markdown link from a note to an organized file."""
    from_dir = Path(from_note_rel).parent.as_posix()
    rel = os.path.relpath(to_file_rel, start=from_dir).replace("\\", "/")
    return quote(rel, safe="/:._-()")


def _count_dir_files(folder: Path) -> int:
    if not folder.exists():
        return 0
    return sum(
        1
        for p in folder.iterdir()
        if p.is_file()
        and not p.name.startswith(".")
        and not p.name.endswith(".triage.md")
        and p.name != "_trash_manifest.jsonl"
    )


def _fmt_bytes(num: int) -> str:
    if num <= 0:
        return "0 B"
    val = float(num)
    for unit in ("B", "KB", "MB", "GB"):
        if val < 1024 or unit == "GB":
            return f"{int(val)} {unit}" if unit == "B" else f"{val:.1f} {unit}"
        val /= 1024.0
    return f"{num} B"


def rebuild_obsidian_manifest(target_root: Path, dry_run: bool = False) -> dict[str, Any]:
    """Generate/update the Obsidian-compliant 3D Bipartite Master Manifest at `03_Entities/Archive Manifest.md`.

    Strict Bipartite Compliance:
    - Lives in Partition U (`type: entity`, `graph_partition: U`, `entity_kind: manifest`).
    - Emits `[[wikilinks]]` ONLY to Partition V notes (Source Stubs in `03_Sources/` and Daily Anchors in `01_Daily/`).
    - Uses standard relative Markdown links `[filename](../02_Files/...)` to organized files (zero dangling wikilinks).
    - References other Partition U entities as plain text / tags ONLY (zero illegal `U -> U` edges!).
    - Uses 100% flat Obsidian Properties YAML (zero nested dicts).
    """
    resolved = target_root.resolve()
    manifest_path = resolved / MANIFEST_REL_PATH
    now_iso = datetime.now(timezone.utc).isoformat()
    today = date.today().isoformat()

    index = VaultIndex.scan(resolved)
    catalog_by_note = {
        str(item.get("source_note_rel_path") or ""): item
        for item in load_catalog(resolved)
        if item.get("source_note_rel_path")
    }

    source_notes = [n for n in index.notes if n.folder == "03_Sources"]
    daily_notes = sorted((n for n in index.notes if n.folder == "01_Daily"), key=lambda n: n.stem, reverse=True)
    entity_notes = [n for n in index.notes if n.folder == "03_Entities" and n.rel_path != MANIFEST_REL_PATH]

    q_count = _count_dir_files(resolved / "_quarantine") + _count_dir_files(resolved / "00_Inbox" / "_quarantine")
    d_count = _count_dir_files(resolved / "_deferred") + _count_dir_files(resolved / "00_Inbox" / "_deferred")
    t_count = _count_dir_files(resolved / "_trash")

    # Group Partition V sources by organized folder (Domain / MediaClass)
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
    total_bytes = 0
    rag_pending = 0
    rag_blocked = 0
    sw_syncable = 0

    for note in sorted(source_notes, key=lambda n: n.rel_path.lower()):
        fm = note.frontmatter or {}
        cat = catalog_by_note.get(note.rel_path, {})
        domain = str(fm.get("domain") or cat.get("domain") or "research")
        media_class = str(fm.get("media_class") or cat.get("media_class") or "stub")
        sensitivity = str(fm.get("sensitivity") or cat.get("sensitivity") or "internal")
        rag_status = str(
            fm.get("rag_status")
            or (cat.get("pipeline") or {}).get("rag_status")
            or "pending"
        )
        sw_allowed = bool(fm.get("seaweedfs_sync_allowed", cat.get("seaweedfs_sync_allowed", False)))
        org_path = str(fm.get("organized_path") or cat.get("organized_path") or "")
        sha = str(fm.get("sha256") or cat.get("sha256") or "")
        size_b = int(fm.get("size_bytes") or cat.get("size_bytes") or note.size_bytes)

        total_bytes += size_b
        if rag_status == "pending":
            rag_pending += 1
        elif rag_status == "blocked":
            rag_blocked += 1
        if sw_allowed:
            sw_syncable += 1

        if org_path:
            folder_key = Path(org_path).parent.as_posix()
        else:
            folder_key = f"02_Files/{domain_folder_name(domain)}/{media_folder_name(media_class)}"

        note_rel_no_ext = note.rel_path[:-3] if note.rel_path.endswith(".md") else note.rel_path
        grouped[folder_key].append(
            {
                "wikilink": f"[[{note_rel_no_ext}|{note.title}]]",
                "title": note.title,
                "organized_path": org_path,
                "filename": Path(org_path).name if org_path else note.path.name,
                "domain": domain,
                "media_class": media_class,
                "sensitivity": sensitivity,
                "rag_status": rag_status,
                "size_bytes": size_b,
                "sha_short": sha[:10] if sha else "—",
            }
        )

    fm: dict[str, Any] = {
        "title": MANIFEST_TITLE,
        "type": "entity",
        "graph_partition": "U",
        "entity_kind": "manifest",
        "domain": "operations",
        "status": "active",
        "archive_name": resolved.name,
        "total_organized": len(source_notes),
        "total_bytes": total_bytes,
        "folder_groups": len(grouped),
        "entity_hubs": len(entity_notes),
        "daily_anchors": len(daily_notes),
        "quarantined_count": q_count,
        "deferred_count": d_count,
        "staged_trash_count": t_count,
        "rag_pending_count": rag_pending,
        "seaweedfs_syncable_count": sw_syncable,
        "created": today,
        "updated": now_iso,
        "cssclasses": ["vanguard-home", "vanguard-manifest"],
        "tags": ["partition/U", "entity/manifest", "vanguard/archive-manifest"],
    }

    lines: list[str] = [
        f"# Archive Manifest — {resolved.name}",
        "",
        "> [!INFO]",
        "> **Obsidian 3D Bipartite Master Manifest (Partition `U`)** — Generated passively by Vanguard v3.",
        "> Every `[[wikilink]]` below points strictly to **Partition `V`** (Source Stubs & Daily Anchors) to preserve the 60 FPS bipartite spherical lattice (`0` illegal `U -> U` edges).",
        "",
        "## Archive Overview",
        f"- **Organized Sources (Partition V):** `{len(source_notes)}` across `{len(grouped)}` folder group(s) (`{_fmt_bytes(total_bytes)}`)",
        f"- **Partition U Concept / Domain Hubs:** `{len(entity_notes)}` *(referenced by tag/name below; never U→U linked)*",
        f"- **Live Daily Anchors (`01_Daily/`):** `{len(daily_notes)}`",
        f"- **Quarantined Sensitive (`_quarantine/`):** `{q_count}` *(redacted; excluded from Obsidian, 3D Graph & future RAG)*",
        f"- **Deferred / Held (`_deferred/`):** `{d_count}`",
        f"- **Staged for Manual Delete (`_trash/`):** `{t_count}` *(isolated for manual backend deletion; never auto-deleted)*",
        f"- **Optional Future Hooks:** RAG Pending=`{rag_pending}` · RAG Blocked=`{rag_blocked}` · SeaweedFS Syncable=`{sw_syncable}`",
        "",
    ]

    # Live Daily Anchors (strictly U -> V links!)
    lines.append("## Live Daily Anchors (Partition V)")
    if daily_notes:
        for dn in daily_notes[:14]:
            dn_rel = dn.rel_path[:-3] if dn.rel_path.endswith(".md") else dn.rel_path
            lines.append(f"- [[{dn_rel}|{dn.stem}]]")
    else:
        lines.append("- *(No daily anchors initialized yet — run `vanguard finalize` to prime today's live daily.)*")
    lines.append("")

    # Organized Folder Manifest Tables (strictly U -> V wikilinks + relative file links!)
    lines.append("## Organized Archive Folders (`02_Files/<Domain>/<MediaClass>/`)")
    if not grouped:
        lines.append("")
        lines.append("*(No files organized yet. Stage the open directory in Vanguard and swipe cards Right to populate organized folders.)*")
        lines.append("")
    else:
        for folder_key in sorted(grouped.keys()):
            rows = grouped[folder_key]
            lines.extend(
                [
                    "",
                    f"### `{folder_key}/` ({len(rows)})",
                    "",
                    "| Source Stub (V) | Organized File | Domain | Sensitivity | RAG Hook | Size | SHA-256 |",
                    "| :--- | :--- | :--- | :--- | :--- | ---: | :--- |",
                ]
            )
            for row in rows:
                if row["organized_path"]:
                    rel_href = relative_markdown_link(MANIFEST_REL_PATH, row["organized_path"])
                    file_cell = f"[{row['filename']}]({rel_href})"
                else:
                    file_cell = f"`{row['filename']}`"
                lines.append(
                    f"| {row['wikilink']} | {file_cell} | `{row['domain']}` | `{row['sensitivity']}` "
                    f"| `{row['rag_status']}` | {_fmt_bytes(row['size_bytes'])} | `{row['sha_short']}` |"
                )
        lines.append("")

    # Plain-text Domain & Hub Summary (NO [[U]] wikilinks to keep 0 U->U edges!)
    if entity_notes:
        lines.append("## Active Partition U Hubs (Non-Linked Directory)")
        hub_names = sorted(n.title for n in entity_notes)
        for name in hub_names[:60]:
            lines.append(f"- `{name}`")
        if len(hub_names) > 60:
            lines.append(f"- *(+{len(hub_names) - 60} more hubs in `03_Entities/`)*")
        lines.append("")

    content = render_markdown(fm, "\n".join(lines))
    if not dry_run:
        manifest_path.parent.mkdir(parents=True, exist_ok=True)
        manifest_path.write_text(content, encoding="utf-8")

    return {
        "manifest_path": MANIFEST_REL_PATH,
        "total_organized": len(source_notes),
        "folder_groups": len(grouped),
        "quarantined_count": q_count,
        "deferred_count": d_count,
        "staged_trash_count": t_count,
        "daily_anchors": len(daily_notes),
        "markdown": content,
    }


def prepare_live_daily(
    target_root: Path,
    date_str: str | None = None,
    log_entries: list[str] | None = None,
    touched_entities: list[str] | None = None,
    organized_delta: int = 0,
    quarantined_delta: int = 0,
    dry_run: bool = False,
) -> Path:
    """Create or update today's Live Daily Anchor (`01_Daily/YYYY-MM-DD.md`) ready for Obsidian startup.

    Always maintains flat Obsidian Properties and strictly valid `V -> U` links (including `[[Archive Manifest]]`).
    """
    resolved = target_root.resolve()
    day = date_str or date.today().isoformat()
    daily_path = resolved / "01_Daily" / f"{day}.md"

    # Ensure Archive Manifest (Partition U) exists before linking to it so audit has 0 dangling links
    if not dry_run and not (resolved / MANIFEST_REL_PATH).exists():
        rebuild_obsidian_manifest(resolved, dry_run=False)

    # Collect unique valid Partition U entity stems
    entity_stems: list[str] = [MANIFEST_TITLE]
    for ent in touched_entities or []:
        clean = safe_filename(ent.strip())
        if clean and clean not in entity_stems:
            entity_stems.append(clean)

    # Ensure every referenced Partition U entity exists
    if not dry_run:
        for stem in entity_stems:
            if stem == MANIFEST_TITLE:
                continue
            ent_file = resolved / "03_Entities" / f"{stem}.md"
            if not ent_file.exists():
                ent_file.parent.mkdir(parents=True, exist_ok=True)
                ent_kind = (
                    "domain"
                    if stem.startswith("Domain - ")
                    else "collection"
                    if stem.startswith("Collection - ")
                    else "concept"
                )
                ent_fm = {
                    "title": stem,
                    "type": "entity",
                    "graph_partition": "U",
                    "entity_kind": ent_kind,
                    "status": "active",
                    "created": day,
                    "updated": day,
                    "aliases": [],
                    "tags": ["partition/U", f"entity/{ent_kind}"],
                }
                ent_body = (
                    f"# {stem}\n\n"
                    f"## Canonical Synthesis\nPartition U hub anchoring organized archive records for **{stem}**.\n\n"
                    "## Provenance & Supporting Sources (Partition V)\n"
                    "<!-- Backing sources link inward from 03_Sources/ and 01_Daily/. -->\n"
                )
                ent_file.write_text(render_markdown(ent_fm, ent_body), encoding="utf-8")

    clean_entries = [e.strip() for e in (log_entries or []) if e.strip()]

    if daily_path.exists():
        raw = daily_path.read_text(encoding="utf-8")
        fm, body, _, _ = split_frontmatter(raw)
        fm = dict(fm or {})
        fm["title"] = day
        fm["type"] = "source"
        fm["graph_partition"] = "V"
        fm["source_kind"] = "daily"
        fm["archive_name"] = resolved.name
        fm["organized_today"] = int(fm.get("organized_today") or 0) + max(0, organized_delta)
        fm["quarantined_today"] = int(fm.get("quarantined_today") or 0) + max(0, quarantined_delta)
        fm.setdefault("created", day)
        fm["cssclasses"] = ["vanguard-daily"]
        existing_tags = [str(t) for t in fm.get("tags", [])] if isinstance(fm.get("tags"), list) else []
        for t in ("partition/V", "source/daily"):
            if t not in existing_tags:
                existing_tags.append(t)
        fm["tags"] = existing_tags

        new_entries = [e for e in clean_entries if e not in body]
        if new_entries:
            marker = "## Archive Triage & Organization Log"
            if marker in body:
                idx = body.index(marker) + len(marker)
                nl = body.find("\n", idx)
                insert_pos = nl + 1 if nl != -1 else len(body)
                addition = "".join(f"- {e}\n" for e in new_entries)
                body = body[:insert_pos] + addition + body[insert_pos:]
            else:
                body = body.rstrip() + f"\n\n{marker}\n" + "\n".join(f"- {e}" for e in new_entries) + "\n"

        new_links = [s for s in entity_stems if f"[[{s}]]" not in body]
        if new_links:
            ent_header = "## Entities Touched Today (Partition U)"
            if ent_header not in body:
                body = body.rstrip() + f"\n\n{ent_header}\n"
            body = body.rstrip() + "\n" + "\n".join(f"- [[{s}]]" for s in new_links) + "\n"

        if not dry_run:
            daily_path.parent.mkdir(parents=True, exist_ok=True)
            daily_path.write_text(render_markdown(fm, body), encoding="utf-8")
        return daily_path

    fm = {
        "title": day,
        "type": "source",
        "graph_partition": "V",
        "source_kind": "daily",
        "archive_name": resolved.name,
        "organized_today": max(0, organized_delta),
        "quarantined_today": max(0, quarantined_delta),
        "created": day,
        "cssclasses": ["vanguard-daily"],
        "tags": ["partition/V", "source/daily"],
    }
    log_lines = [f"- {e}" for e in clean_entries] or [
        f"- Archive `{resolved.name}` prepared by Vanguard v3 and ready for live daily use."
    ]
    link_lines = [f"- [[{s}]]" for s in entity_stems]

    body = "\n".join(
        [
            f"# {day} — Live Daily Execution Anchor",
            "",
            "## Active Daily Focus",
            "- [ ] Review organized folders in `02_Files/` via `Archive Manifest`",
            "- [ ] Inspect 3D Bipartite Globe (`3D Graph` / `3D Graph New`)",
            "- [ ] Capture today's live notes and observations below",
            "",
            "## Archive Triage & Organization Log",
            *log_lines,
            "",
            "## Live Notes & Observations",
            "<!-- Temporal evidence node in Partition V. Cite Partition U entities via [[Entity Name]] only. -->",
            "",
            "## Entities Touched Today (Partition U)",
            *link_lines,
            "",
        ]
    )

    if not dry_run:
        daily_path.parent.mkdir(parents=True, exist_ok=True)
        daily_path.write_text(render_markdown(fm, body), encoding="utf-8")
    return daily_path
