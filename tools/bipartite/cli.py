"""Command-line interface for bipartite auditing, mediation, and passive archive organization."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .audit import DEFAULT_MAX_STUB_KB, audit_vault, compute_stats
from .blobs import build_unified_catalog
from .fix_uu import fix_uu_edges
from .hud import DEFAULT_HOST, DEFAULT_PORT, run_hud_server
from .ingest import ingest_path, upsert_daily, upsert_entity, upsert_source
from .manifest import rebuild_obsidian_manifest


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="bipartite",
        description="Bipartite 3D graph auditing, folder-routed organization, and Vanguard v3 HUD.",
    )
    parser.add_argument(
        "--target",
        "--vault",
        dest="vault",
        type=Path,
        default=Path("."),
        help="Path to the target Obsidian archive root (default: current directory).",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    # audit
    p_audit = sub.add_parser("audit", help="Audit bipartite graph invariants & flat Obsidian Properties.")
    p_audit.add_argument("--json", action="store_true", dest="as_json")
    p_audit.add_argument("--strict", action="store_true")
    p_audit.add_argument("--max-stub-kb", type=int, default=DEFAULT_MAX_STUB_KB)

    # fix-uu
    p_fix = sub.add_parser("fix-uu", help="Convert illegal U -> U edges into mediated bipartite U <-> V <-> U bridges.")
    mode_group = p_fix.add_mutually_exclusive_group()
    mode_group.add_argument("--dry-run", action="store_true", default=True)
    mode_group.add_argument("--apply", action="store_true")

    # ingest
    p_ingest = sub.add_parser("ingest", help="Organize files into 02_Files/<Domain>/<MediaClass>/ + Partition U/V stubs.")
    p_ingest.add_argument("input_path", type=Path, nargs="?", default=Path("00_Inbox"))
    p_ingest.add_argument("--partition", choices=["U", "V", "daily", "u", "v"], default=None)
    p_ingest.add_argument("--domain", default="research")
    p_ingest.add_argument("--entities", nargs="*", default=[])
    p_ingest.add_argument("--tags", nargs="*", default=[])
    p_ingest.add_argument("-r", "--recursive", action="store_true")
    p_ingest.add_argument("--move", action="store_true", dest="move_files")
    p_ingest.add_argument("--mirror-blobs", action="store_true")
    p_ingest.add_argument("--dry-run", action="store_true")
    p_ingest.add_argument("--archive", action="store_true")

    # manifest
    p_man = sub.add_parser("manifest", help="Rebuild the Obsidian-compliant 3D Bipartite Archive Manifest.")
    p_man.add_argument("--dry-run", action="store_true")

    # catalog
    p_cat = sub.add_parser("catalog", help="List organized files and future RAG/SeaweedFS hooks.")
    p_cat.add_argument("--media", default=None)
    p_cat.add_argument("--json", action="store_true", dest="as_json")

    # hud
    p_hud = sub.add_parser("hud", help="Launch the strictly 127.0.0.1 Vanguard Tactile Glass HUD.")
    p_hud.add_argument("--host", default=DEFAULT_HOST)
    p_hud.add_argument("--port", type=int, default=DEFAULT_PORT)

    # stats
    p_stats = sub.add_parser("stats", help="Display partition counts, edge distribution, and top entity hubs.")
    p_stats.add_argument("--json", action="store_true", dest="as_json")

    # new
    p_new = sub.add_parser("new", help="Create a single flat-property Obsidian U or V note.")
    new_sub = p_new.add_subparsers(dest="note_kind", required=True)

    p_new_ent = new_sub.add_parser("entity")
    p_new_ent.add_argument("title")
    p_new_ent.add_argument("--kind", default="concept")
    p_new_ent.add_argument("--summary", default="")
    p_new_ent.add_argument("--aliases", nargs="*", default=[])
    p_new_ent.add_argument("--tags", nargs="*", default=[])

    p_new_src = new_sub.add_parser("source")
    p_new_src.add_argument("title")
    p_new_src.add_argument("--kind", default="stub")
    p_new_src.add_argument("--sha256", default="")
    p_new_src.add_argument("--bucket-key", default="")
    p_new_src.add_argument("--filer-uri", default="")
    p_new_src.add_argument("--origin-uri", default="")
    p_new_src.add_argument("--entities", nargs="*", default=[])
    p_new_src.add_argument("--claims", nargs="*", default=[])
    p_new_src.add_argument("--tags", nargs="*", default=[])

    p_new_daily = new_sub.add_parser("daily")
    p_new_daily.add_argument("--date", default=None)
    p_new_daily.add_argument("--entities", nargs="*", default=[])
    p_new_daily.add_argument("--entries", nargs="*", default=[])
    p_new_daily.add_argument("--tags", nargs="*", default=[])

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = _build_parser()
    args = parser.parse_args(argv)
    vault_root = args.vault.resolve()

    if args.command == "audit":
        report = audit_vault(vault_root, max_stub_kb=args.max_stub_kb)
        if args.as_json:
            print(json.dumps(report.to_dict(), indent=2))
        else:
            print(report.format_text())
        return 0 if report.is_clean(strict=args.strict) else 1

    if args.command == "fix-uu":
        report = fix_uu_edges(vault_root, dry_run=not args.apply)
        print(report.format_text())
        return 0

    if args.command == "ingest":
        try:
            report = ingest_path(
                vault_root=vault_root,
                input_path=args.input_path,
                partition_override=args.partition,
                domain=args.domain,
                extra_entities=args.entities,
                extra_tags=args.tags,
                recursive=args.recursive,
                dry_run=args.dry_run,
                archive=args.archive,
                move_files=args.move_files,
                mirror_blobs=args.mirror_blobs,
            )
        except FileNotFoundError as exc:
            print(f"Error: {exc}", file=sys.stderr)
            return 2
        print(report.format_text())
        return 0

    if args.command == "manifest":
        info = rebuild_obsidian_manifest(vault_root, dry_run=args.dry_run)
        print(f"Archive Manifest -> {info['manifest_path']} ({info['total_organized']} sources, {info['folder_groups']} folder groups)")
        return 0

    if args.command == "catalog":
        items = build_unified_catalog(vault_root)
        if args.media:
            wanted = args.media.strip().lower()
            items = [i for i in items if str(i.get("media_class", "")).lower() == wanted]
        if args.as_json:
            print(json.dumps(items, indent=2))
        else:
            print(f"Vanguard Organized Catalog — {len(items)} item(s)")
            for item in items:
                sha_short = (item.get("sha256") or "no-hash")[:10]
                rag = (item.get("pipeline") or {}).get("rag_status", "pending")
                print(
                    f"  [{str(item.get('media_class', '?')).upper():8}] {item.get('title')} "
                    f"| {item.get('organized_path') or item.get('source_note_rel_path')} | sha={sha_short} | rag={rag}"
                )
        return 0

    if args.command == "hud":
        try:
            run_hud_server(vault_root=vault_root, host=args.host, port=args.port)
        except ValueError as exc:
            print(f"[VANGUARD ISOLATION BLOCK] {exc}", file=sys.stderr)
            return 2
        return 0

    if args.command == "stats":
        stats = compute_stats(vault_root)
        if args.as_json:
            print(json.dumps(stats, indent=2))
        else:
            p = stats["partitions"]
            e = stats["edges"]
            print(f"Vault Topology Stats — {stats['vault_root']}")
            print(f"  Partition U (Entities) : {p['U_entities']}")
            print(f"  Partition V (Sources)  : {p['V_sources']}")
            print(f"  Partition V (Daily)    : {p['V_daily']}")
            print(f"  Valid Edges (V->U/U->V): {e['V_to_U']} / {e['U_to_V']}")
            print(
                f"  Illegal Edges / Nested : U-U={e['illegal_U_U']}, V-V={e['illegal_V_V']}, "
                f"dangling={e['dangling']}, nested_props={e['nested_properties']}"
            )
            print(f"  Bipartite Valid        : {stats['bipartite_valid']} | Obsidian Compliant: {stats['obsidian_compliant']}")
        return 0

    if args.command == "new":
        if args.note_kind == "entity":
            p = upsert_entity(vault_root=vault_root, title=args.title, entity_kind=args.kind, summary=args.summary, aliases=args.aliases, tags=args.tags)
            print(f"Upserted Partition U entity -> {p.relative_to(vault_root).as_posix()}")
            return 0
        if args.note_kind == "source":
            sw = {k: v for k, v in [("sha256", args.sha256), ("bucket_key", args.bucket_key), ("filer_uri", args.filer_uri)] if v}
            p = upsert_source(vault_root=vault_root, title=args.title, source_kind=args.kind, origin_uri=args.origin_uri, seaweedfs=sw or None, atomic_claims=args.claims, entities=args.entities, tags=args.tags)
            rebuild_obsidian_manifest(vault_root)
            print(f"Upserted Partition V source -> {p.relative_to(vault_root).as_posix()}")
            return 0
        if args.note_kind == "daily":
            p = upsert_daily(vault_root=vault_root, date_str=args.date, entries=args.entries, entities=args.entities, tags=args.tags)
            rebuild_obsidian_manifest(vault_root)
            print(f"Upserted Partition V live daily -> {p.relative_to(vault_root).as_posix()}")
            return 0

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
