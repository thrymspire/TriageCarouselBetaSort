#!/usr/bin/env python3
"""Universal Optical Atlas HTML Artifact generator: turn ANY content into a standalone .html file."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from providers.adapters import ingest_content, list_adapters
from scripts.build import VALID_THEMES, build


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Compile JSON, Markdown, folders of .md notes, CSV/TSV, plain text, or a custom hook into one standalone offline Optical Atlas HTML artifact."
    )
    parser.add_argument("source", help="Input file, directory of .md files, or '-' for stdin")
    parser.add_argument("output", type=Path, help="Output standalone .html artifact path")
    parser.add_argument("--format", "-f", choices=list_adapters(), default=None, help="Explicit input format (auto-detected by default)")
    parser.add_argument("--adapter", default=None, help="Custom Python ingestion hook ('module.path:function_name')")
    parser.add_argument("--title", default=None, help="Override artifact title")
    parser.add_argument("--description", default=None, help="Override artifact description")
    parser.add_argument("--theme", choices=sorted(VALID_THEMES), default=None, help="Default color palette")
    parser.add_argument("--view", choices=["atlas", "catalog"], default=None, help="Initial view (atlas or catalog)")
    parser.add_argument("--no-globe", action="store_true", help="Disable 3D globe and render pure Field Cards index")
    parser.add_argument("--emit-json", type=Path, default=None, help="Optional path to also save intermediate validated context JSON")
    args = parser.parse_args()

    try:
        src = sys.stdin.read() if args.source == "-" else Path(args.source)
        if isinstance(src, Path) and not src.exists():
            raise FileNotFoundError(f"Source path not found: {src}")

        opts = {
            k: v
            for k, v in {
                "title": args.title,
                "description": args.description,
                "theme": args.theme,
                "defaultView": args.view,
            }.items()
            if v is not None
        }
        context = ingest_content(src, fmt=args.format, adapter_spec=args.adapter, opts=opts)
        if args.title:
            context["title"] = args.title
        if args.description:
            context["description"] = args.description
        if args.theme:
            context["theme"] = args.theme
        if args.view:
            context["defaultView"] = args.view
        if args.no_globe:
            caps = dict(context.get("capabilities") or {})
            caps["globe"] = False
            context["capabilities"] = caps
            context["defaultView"] = "catalog"

        html_doc = build(context, runtime_config={"mode": "standalone"})
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(html_doc, encoding="utf-8")

        if args.emit_json:
            args.emit_json.parent.mkdir(parents=True, exist_ok=True)
            args.emit_json.write_text(json.dumps(context, ensure_ascii=False, indent=2), encoding="utf-8")

        print(f"[✓] Built standalone HTML artifact: {args.output} ({len(context['entries'])} entries, {len(context['groups'])} groups)")
    except (ValueError, OSError, TypeError) as exc:
        parser.exit(2, f"Error: {exc}\n")


if __name__ == "__main__":
    main()
