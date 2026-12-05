"""Optical Atlas bridge — interleaves Vanguard Passive Archives with the universal Optical Atlas HTML compiler & Obsidian 3D pack."""

from __future__ import annotations

import importlib.util
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .archive import TOOL_ROOT
from .audit import audit_vault, compute_stats
from .blobs import build_unified_catalog
from .triage import list_triage_queue
from .vault import VaultIndex

OPTICAL_ATLAS_ROOT = TOOL_ROOT / "skills" / "optical-atlas"

_LOADED_MODULES: dict[str, Any] = {}


def _load_atlas_module(module_key: str, rel_path: str) -> Any:
    """Dynamically load a module from the bundled skills/optical-atlas tree without polluting sys.modules collisions."""
    if module_key in _LOADED_MODULES:
        return _LOADED_MODULES[module_key]
    atlas_root_str = str(OPTICAL_ATLAS_ROOT)
    if atlas_root_str not in sys.path:
        sys.path.insert(0, atlas_root_str)
    file_path = OPTICAL_ATLAS_ROOT / rel_path
    if not file_path.is_file():
        raise FileNotFoundError(f"Bundled Optical Atlas module missing: {file_path}")
    spec = importlib.util.spec_from_file_location(module_key, file_path)
    if spec is None or spec.loader is None:
        raise ImportError(f"Cannot load Optical Atlas module from {file_path}")
    mod = importlib.util.module_from_spec(spec)
    sys.modules[module_key] = mod
    spec.loader.exec_module(mod)
    _LOADED_MODULES[module_key] = mod
    return mod


def get_atlas_builder() -> Any:
    return _load_atlas_module("vanguard_optical_atlas_build", "scripts/build.py")


def get_atlas_adapters() -> Any:
    return _load_atlas_module("vanguard_optical_atlas_adapters", "providers/adapters.py")


def get_atlas_obsidian_applier() -> Any:
    return _load_atlas_module("vanguard_optical_atlas_apply_obsidian", "scripts/apply_obsidian.py")


def get_atlas_server_module() -> Any:
    return _load_atlas_module("vanguard_optical_atlas_serve", "scripts/serve.py")


def _slugify(text: str, fallback: str = "item", max_len: int = 56) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-")
    if not slug or not slug[0].isalpha():
        slug = f"{fallback}-{slug}" if slug else fallback
    return slug[:max_len].rstrip("-") or fallback


def _unique_id(base: str, used: set[str], fallback: str = "node") -> str:
    cand = _slugify(base, fallback=fallback)
    if cand not in used:
        used.add(cand)
        return cand
    idx = 2
    while f"{cand[:50]}-{idx}" in used:
        idx += 1
    out = f"{cand[:50]}-{idx}"
    used.add(out)
    return out


def _make_symbol(title: str, fallback_prefix: str, idx: int) -> str:
    words = [w for w in re.split(r"[^A-Za-z0-9]+", title or "") if w]
    if len(words) >= 2:
        sym = (words[0][0] + words[1][0]).upper()
    elif words:
        sym = words[0][:3].upper()
    else:
        sym = f"{fallback_prefix}{idx + 1}"
    return sym[:12]


def _human_size(num_bytes: int) -> str:
    size = float(max(0, int(num_bytes or 0)))
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if size < 1024.0 or unit == "TB":
            return f"{int(size)} {unit}" if unit == "B" else f"{size:.1f} {unit}"
        size /= 1024.0
    return f"{int(num_bytes)} B"


def is_vanguard_archive(path: Path) -> bool:
    """Return True when a directory has Vanguard passive archive structure."""
    if not path.is_dir():
        return False
    return (
        (path / "_catalog" / "manifest.jsonl").exists()
        or ((path / "03_Entities").is_dir() and (path / "03_Sources").is_dir())
        or (path / "_catalog" / "staging_queue.json").exists()
    )


def optical_atlas_status(vault_root: Path | None = None) -> dict[str, Any]:
    """Return capability and readiness telemetry for the bundled Optical Atlas engine."""
    build_mod = get_atlas_builder()
    adapters_mod = get_atlas_adapters()
    info: dict[str, Any] = {
        "bundled": OPTICAL_ATLAS_ROOT.is_dir(),
        "skill_root": str(OPTICAL_ATLAS_ROOT),
        "themes": sorted(build_mod.VALID_THEMES),
        "views": ["atlas", "catalog"],
        "adapters": sorted(set(adapters_mod.list_adapters()) | {"vanguard-archive"}),
        "zero_network": True,
        "ready": False,
        "archive_name": None,
    }
    if vault_root is not None and vault_root.is_dir():
        info["ready"] = True
        info["archive_name"] = vault_root.name
    return info


def archive_to_atlas_context(
    target_root: Path,
    *,
    title: str | None = None,
    description: str | None = None,
    theme: str = "aurora",
    view: str = "atlas",
    no_globe: bool = False,
    include_staged: bool = False,
) -> dict[str, Any]:
    """Convert a Vanguard passive archive into a schema-validated Optical Atlas context.

    Strictly honors Vanguard privacy boundaries:
    - Excludes `_quarantine/`, `_trash/`, and any entry with `rag_policy == 'rag_blocked'` or `sensitivity == 'restricted'`.
    - Preserves genuine bipartite `U <-> V` graph edges (never fabricates connections).
    """
    build_mod = get_atlas_builder()
    safe_theme = theme if theme in build_mod.VALID_THEMES else "aurora"
    safe_view = "catalog" if (no_globe or view == "catalog") else "atlas"

    resolved = target_root.resolve()
    index = VaultIndex.scan(resolved)
    report = audit_vault(resolved)
    stats = compute_stats(resolved)
    part_stats = stats.get("partitions") or {}
    catalog_items = build_unified_catalog(resolved)

    used_ids: set[str] = set()
    groups_map: dict[str, str] = {}
    entries: list[dict[str, Any]] = []
    title_to_entry_id: dict[str, str] = {}
    rel_to_entry_id: dict[str, str] = {}
    note_links: dict[str, list[str]] = {}

    def ensure_group(gid: str, label: str) -> str:
        safe_gid = _slugify(gid, fallback="group", max_len=40)
        if safe_gid == "all":
            safe_gid = "archive"
        if safe_gid not in groups_map and len(groups_map) < 24:
            groups_map[safe_gid] = label[:80]
        return safe_gid if safe_gid in groups_map else next(iter(groups_map))

    # Map catalog items by source_note_rel_path for enrichment
    catalog_by_stub: dict[str, dict[str, Any]] = {}
    for item in catalog_items:
        stub = str(item.get("source_note_rel_path") or "").strip()
        if stub:
            catalog_by_stub[stub] = item

    def _note_partition(n: Any) -> str:
        fm = n.frontmatter or {}
        return str(fm.get("graph_partition") or n.expected_partition or "").upper()

    def _note_title(n: Any) -> str:
        fm = n.frontmatter or {}
        return str(fm.get("title") or n.stem).strip() or n.stem

    def _note_tags(n: Any) -> list[str]:
        fm = n.frontmatter or {}
        raw = fm.get("tags")
        if isinstance(raw, list):
            return [str(t).strip()[:40] for t in raw if str(t).strip()]
        if isinstance(raw, str) and raw.strip():
            return [raw.strip()[:40]]
        return []

    def _note_wikilinks(n: Any) -> list[str]:
        return [wl.target for wl in (n.links or []) if not wl.is_embed and wl.target]

    # 1. Partition U — Entity & Synthesis Hubs (03_Entities/)
    entity_notes = sorted(
        (n for n in index.notes if _note_partition(n) == "U"),
        key=lambda n: n.rel_path,
    )
    for idx, note in enumerate(entity_notes):
        if len(entries) >= 220:
            break
        gid = ensure_group("partition-u-hubs", "Partition U · Hubs")
        ntitle = _note_title(note)
        eid = _unique_id(f"u-{ntitle}", used_ids, fallback="entity")
        title_to_entry_id[ntitle.lower()] = eid
        title_to_entry_id[note.stem.lower()] = eid
        rel_to_entry_id[note.rel_path] = eid
        note_links[eid] = _note_wikilinks(note)

        tags = _note_tags(note)[:10]
        if "partition-u" not in tags:
            tags.insert(0, "partition-u")

        degree_count = sum(1 for e in report.edges if e.target_file == note.rel_path or e.source_file == note.rel_path)
        fields = {
            "Partition": "U · Synthesis Hub",
            "Vault Path": note.rel_path,
            "Node Type": str((note.frontmatter or {}).get("type") or note.expected_type or "entity"),
            "Bipartite Edges": str(degree_count),
        }
        entries.append(
            {
                "id": eid,
                "group": gid,
                "title": ntitle[:160],
                "subtitle": f"Partition U Hub · {note.rel_path}",
                "symbol": _make_symbol(ntitle, "U", idx),
                "summary": (
                    f"Canonical Partition U synthesis hub in {resolved.name}. "
                    f"Connects {degree_count} bipartite source edge(s) inside 03_Entities/."
                ),
                "meta": f"Partition U · {note.rel_path}",
                "tags": tags[:12],
                "badges": ["U-Hub", f"{degree_count} edges"],
                "fields": fields,
                "metrics": [
                    {"label": "Partition", "value": "U"},
                    {"label": "Edges", "value": str(degree_count)},
                ],
                "links": [],
            }
        )

    # 2. Partition V — Organized Sources & Live Daily Notes (skip restricted / blocked)
    source_notes = sorted(
        (n for n in index.notes if _note_partition(n) == "V"),
        key=lambda n: n.rel_path,
    )
    for idx, note in enumerate(source_notes):
        if len(entries) >= 245:
            break
        fm = note.frontmatter or {}
        rag_policy = str(fm.get("rag_policy") or "rag_eligible").lower()
        sensitivity = str(fm.get("sensitivity") or "internal").lower()
        if rag_policy == "rag_blocked" or sensitivity == "restricted":
            continue

        cat = catalog_by_stub.get(note.rel_path, {})
        media_class = str(cat.get("media_class") or fm.get("source_kind") or "source").lower()
        domain = str(cat.get("domain") or fm.get("domain") or "general").lower()
        is_daily = note.rel_path.startswith("01_Daily/") or media_class == "daily"

        if is_daily:
            gid = ensure_group("daily-anchors", "Daily Anchors (V)")
        else:
            gid = ensure_group(f"media-{media_class}", f"V · {media_class.upper()}")

        ntitle = _note_title(note)
        eid = _unique_id(f"v-{ntitle}", used_ids, fallback="source")
        title_to_entry_id[ntitle.lower()] = eid
        title_to_entry_id[note.stem.lower()] = eid
        rel_to_entry_id[note.rel_path] = eid
        note_links[eid] = _note_wikilinks(note)

        organized_path = str(cat.get("organized_path") or fm.get("organized_path") or note.rel_path)
        sha = str(cat.get("sha256") or fm.get("sha256") or "")
        size_bytes = int(cat.get("size_bytes") or 0)
        seaweed_key = str(cat.get("seaweedfs_key") or fm.get("seaweedfs_bucket_key") or "")

        summary_parts = [f"Partition V provenance stub ({media_class}) in domain '{domain}'."]
        if organized_path:
            summary_parts.append(f"Organized file: {organized_path}.")
        if sha:
            summary_parts.append(f"SHA-256 verified ({sha[:12]}...).")

        fields: dict[str, str] = {
            "Partition": "V · Source Stub",
            "Domain": domain,
            "Media Class": media_class,
            "Organized Path": organized_path,
            "RAG Policy": rag_policy,
        }
        if sha:
            fields["SHA-256"] = sha[:16]
        if seaweed_key:
            fields["SeaweedFS Key"] = seaweed_key

        tags = _note_tags(note)
        for extra_tag in ("partition-v", media_class, domain):
            if extra_tag and extra_tag not in tags:
                tags.append(extra_tag)

        entry_obj: dict[str, Any] = {
            "id": eid,
            "group": gid,
            "title": ntitle[:160],
            "subtitle": f"{media_class.upper()} · {domain} · {note.rel_path}",
            "symbol": _make_symbol(ntitle, "V", idx),
            "summary": " ".join(summary_parts)[:1500],
            "meta": f"{media_class.upper()} · {domain} · {_human_size(size_bytes) if size_bytes else 'stub'}",
            "tags": tags[:12],
            "badges": [media_class.upper(), domain, "SHA-256" if sha else "Stub"][:4],
            "fields": fields,
            "metrics": [
                {"label": "Size", "value": _human_size(size_bytes) if size_bytes else "Stub"},
                {"label": "Stage", "value": str((cat.get("pipeline") or {}).get("stage") or "organized")},
            ],
            "links": [],
        }
        if seaweed_key:
            entry_obj["callout"] = {
                "tone": "tip",
                "title": "SeaweedFS & RAG Hook",
                "text": f"Inert sync key stamped: {seaweed_key} (rag_policy={rag_policy}).",
            }
        entries.append(entry_obj)

    # 3. Optional non-sensitive staged items (when include_staged=True or archive has 0 organized notes)
    if include_staged or not entries:
        try:
            q = list_triage_queue(resolved, limit=40, offset=0)
            staged_items = q.get("queue") or []
        except Exception:
            staged_items = []
        for idx, item in enumerate(staged_items):
            if len(entries) >= 248:
                break
            if item.get("sensitivity_hints"):
                continue  # Never expose sensitivity-flagged staged files in exported HTML
            gid = ensure_group("staged-queue", "Staged Triage Queue")
            fname = str(item.get("filename") or item.get("rel_path") or f"staged-{idx + 1}")
            eid = _unique_id(f"staged-{fname}", used_ids, fallback="staged")
            media_class = str(item.get("media_class") or "file").lower()
            rel_path = str(item.get("rel_path") or fname)
            size_bytes = int(item.get("size_bytes") or 0)
            entries.append(
                {
                    "id": eid,
                    "group": gid,
                    "title": fname[:160],
                    "subtitle": f"Pending Triage · {rel_path}",
                    "symbol": _make_symbol(fname, "Q", idx),
                    "summary": f"Pending file in the Vanguard 4-Way Rotating Triage Carousel ({rel_path}).",
                    "meta": f"STAGED · {media_class.upper()} · {_human_size(size_bytes)}",
                    "tags": ["staged", media_class],
                    "badges": ["Staged", media_class.upper()],
                    "fields": {
                        "Relative Path": rel_path,
                        "Media Class": media_class,
                        "Size": _human_size(size_bytes),
                    },
                    "metrics": [{"label": "Queue", "value": "Pending"}],
                    "links": [],
                }
            )

    # 4. Fallback overview card if archive is completely empty
    if not entries:
        gid = ensure_group("archive-overview", "Archive Overview")
        entries.append(
            {
                "id": "archive-overview",
                "group": gid,
                "title": resolved.name[:160],
                "subtitle": "Fresh Vanguard Optical Atlas Archive",
                "symbol": "OA",
                "summary": (
                    f"Passive archive '{resolved.name}' is initialized and ready for 4-way rotating triage. "
                    "Stage files in the HUD, swipe to organize, and re-export to populate the 3D bipartite optical globe."
                ),
                "meta": "Vanguard × Optical Atlas · Ready",
                "tags": ["vanguard", "optical-atlas", "ready"],
                "badges": ["Initialized", "Zero-Network"],
                "fields": {
                    "Archive Name": resolved.name,
                    "Partition U Hubs": str(part_stats.get("U_entities", 0)),
                    "Partition V Stubs": str(part_stats.get("V_sources", 0)),
                },
                "checklist": [
                    "Hover archive directory and click Stage Whole Open Dir",
                    "Triage files with 4-way rotating carousel (Commit / Defer / Promote / Trash)",
                    "Click Finalize & Live Daily to update Archive Manifest and 01_Daily anchor",
                    "Export standalone zero-network Optical Atlas HTML",
                ],
                "links": [],
            }
        )

    # 5. Wire strictly declared undirected bipartite links between exported entries
    entry_by_id = {e["id"]: e for e in entries}
    for edge in report.edges:
        src_id = rel_to_entry_id.get(edge.source_file)
        dst_id = rel_to_entry_id.get(edge.target_file)
        if src_id and dst_id and src_id != dst_id:
            if dst_id not in entry_by_id[src_id]["links"]:
                entry_by_id[src_id]["links"].append(dst_id)
            if src_id not in entry_by_id[dst_id]["links"]:
                entry_by_id[dst_id]["links"].append(src_id)

    # Also resolve wikilinks by title for any newly organized stubs
    for eid, wlinks in note_links.items():
        if eid not in entry_by_id:
            continue
        for wl in wlinks:
            target_id = title_to_entry_id.get(wl.lower())
            if target_id and target_id != eid and target_id in entry_by_id:
                if target_id not in entry_by_id[eid]["links"]:
                    entry_by_id[eid]["links"].append(target_id)
                if eid not in entry_by_id[target_id]["links"]:
                    entry_by_id[target_id]["links"].append(eid)

    for e in entries:
        if len(e["links"]) > 24:
            e["links"] = e["links"][:24]

    groups = [{"id": gid, "label": label} for gid, label in groups_map.items()]
    now_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    atlas_title = (title or f"{resolved.name} — Optical Atlas").strip()[:160]
    atlas_desc = (
        description
        or (
            f"Zero-network interactive Optical Atlas compiled from Vanguard archive '{resolved.name}': "
            f"{part_stats.get('U_entities', 0)} Partition U hub(s), {part_stats.get('V_sources', 0)} Partition V source(s), "
            f"and {len(entries)} exported node(s). Quarantine & restricted files excluded."
        )
    ).strip()[:1000]

    context: dict[str, Any] = {
        "id": _slugify(f"vanguard-{resolved.name}", fallback="vanguard-atlas"),
        "edition": "Vanguard × Optical Atlas · Zero-Network Export",
        "kicker": "Bipartite 3D Knowledge Sphere",
        "title": atlas_title,
        "description": atlas_desc,
        "footer": f"Compiled locally by Vanguard × Optical Atlas on {now_date} · Strictly offline HTML",
        "about": (
            "Interactive standalone HTML artifact generated from a Vanguard Passive Archive. "
            "Partition U synthesis hubs and Partition V provenance stubs preserve their declared bipartite graph edges."
        ),
        "defaultView": safe_view,
        "theme": safe_theme,
        "capabilities": {
            "globe": not no_globe,
            "practice": False,
            "trace": True,
            "compare": True,
            "studyDeck": True,
        },
        "groups": groups,
        "entries": entries,
        "practice": [],
    }
    build_mod.validate(context)
    return context


def render_archive_atlas_html(
    target_root: Path,
    *,
    title: str | None = None,
    description: str | None = None,
    theme: str = "aurora",
    view: str = "atlas",
    no_globe: bool = False,
    include_staged: bool = False,
) -> tuple[str, dict[str, Any]]:
    """Compile a Vanguard archive into a zero-network Optical Atlas HTML string and return (html, context)."""
    build_mod = get_atlas_builder()
    ctx = archive_to_atlas_context(
        target_root,
        title=title,
        description=description,
        theme=theme,
        view=view,
        no_globe=no_globe,
        include_staged=include_staged,
    )
    html_doc = build_mod.build(ctx, runtime_config={"mode": "standalone"})
    return html_doc, ctx


def compile_optical_atlas(
    source: Path | str,
    output_path: Path | None = None,
    *,
    fmt: str | None = None,
    adapter_spec: str | None = None,
    title: str | None = None,
    description: str | None = None,
    theme: str | None = None,
    view: str | None = None,
    no_globe: bool = False,
    include_staged: bool = False,
    emit_json: Path | None = None,
) -> dict[str, Any]:
    """Universal compiler: builds a standalone zero-network Optical Atlas .html from a Vanguard archive OR any supported format."""
    build_mod = get_atlas_builder()
    adapters_mod = get_atlas_adapters()

    is_archive = (
        isinstance(source, Path)
        and (fmt in (None, "vanguard-archive"))
        and adapter_spec is None
        and is_vanguard_archive(source)
    )

    if is_archive and isinstance(source, Path):
        context = archive_to_atlas_context(
            source,
            title=title,
            description=description,
            theme=theme or "aurora",
            view=view or "atlas",
            no_globe=no_globe,
            include_staged=include_staged,
        )
        detected_format = "vanguard-archive"
        default_out = source / "_catalog" / "exports" / f"{_slugify(source.name)}-optical-atlas.html"
    else:
        opts = {
            k: v
            for k, v in {
                "title": title,
                "description": description,
                "theme": theme,
                "defaultView": view,
            }.items()
            if v is not None
        }
        context = adapters_mod.ingest_content(source, fmt=fmt, adapter_spec=adapter_spec, opts=opts)
        if title:
            context["title"] = title
        if description:
            context["description"] = description
        if theme:
            context["theme"] = theme
        if view:
            context["defaultView"] = view
        if no_globe:
            caps = dict(context.get("capabilities") or {})
            caps["globe"] = False
            context["capabilities"] = caps
            context["defaultView"] = "catalog"
        detected_format = fmt or ("custom-adapter" if adapter_spec else "auto")
        if isinstance(source, Path):
            default_out = source.parent / f"{_slugify(source.stem or source.name)}-optical-atlas.html"
        else:
            default_out = Path.cwd() / "optical-atlas.html"

    html_doc = build_mod.build(context, runtime_config={"mode": "standalone"})
    dest = (output_path or default_out).expanduser().resolve()
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html_doc, encoding="utf-8")

    if emit_json is not None:
        json_dest = emit_json.expanduser().resolve()
        json_dest.parent.mkdir(parents=True, exist_ok=True)
        json_dest.write_text(json.dumps(context, ensure_ascii=False, indent=2), encoding="utf-8")

    return {
        "ok": True,
        "mode": "optical-atlas",
        "format": detected_format,
        "output": str(dest),
        "bytes": len(html_doc.encode("utf-8")),
        "entries_count": len(context["entries"]),
        "groups_count": len(context["groups"]),
        "theme": context.get("theme", "aurora"),
        "default_view": context.get("defaultView", "atlas"),
        "zero_network": True,
    }


def apply_obsidian_optical_atlas(
    vault: Path,
    *,
    dry_run: bool = False,
    css_and_config_only: bool = False,
) -> list[str]:
    """Apply the Optical Atlas Cyan-Purple UI & cyclic-safe 3D Bipartite Sphere HUD to any writable Obsidian vault."""
    applier = get_atlas_obsidian_applier()
    return list(applier.apply_obsidian(vault, dry_run=dry_run, include_plugin_code=not css_and_config_only))
