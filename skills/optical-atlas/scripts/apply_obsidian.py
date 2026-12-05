#!/usr/bin/env python3
"""Safely apply the Optical Atlas Cyan-Purple UI & 3D Bipartite Sphere HUD to an Obsidian vault."""
from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OBS_ASSETS = ROOT / "assets" / "obsidian"
PROTECTED_PATHS = [Path("/home/thrym/Documents/obsidian_Main").resolve()]


def ensure_writable_vault(vault: Path) -> Path:
    resolved = vault.resolve()
    for protected in PROTECTED_PATHS:
        if resolved == protected or protected in resolved.parents:
            raise PermissionError(f"Refusing to modify write-protected vault path: {resolved}")
    obs_dir = resolved / ".obsidian"
    if not obs_dir.is_dir():
        raise FileNotFoundError(f"Not an Obsidian vault (missing .obsidian/): {resolved}")
    return obs_dir


def backup_if_exists(path: Path) -> None:
    if path.exists():
        bak = path.with_suffix(path.suffix + ".bak")
        if not bak.exists():
            shutil.copy2(path, bak)


def apply_obsidian(vault: Path, dry_run: bool = False, include_plugin_code: bool = True) -> list[str]:
    obs = ensure_writable_vault(vault)
    actions: list[str] = []

    copies: list[tuple[Path, Path]] = [
        (OBS_ASSETS / "snippets/optical-atlas-ui.css", obs / "snippets/optical-atlas-ui.css"),
        (OBS_ASSETS / "graph.json", obs / "graph.json"),
        (OBS_ASSETS / "plugins/3d-graph-new/data.json", obs / "plugins/3d-graph-new/data.json"),
        (OBS_ASSETS / "plugins/3d-graph/data.json", obs / "plugins/3d-graph/data.json"),
    ]
    if include_plugin_code:
        copies.extend(
            [
                (OBS_ASSETS / "plugins/3d-graph-new/manifest.json", obs / "plugins/3d-graph-new/manifest.json"),
                (OBS_ASSETS / "plugins/3d-graph-new/main.js", obs / "plugins/3d-graph-new/main.js"),
                (OBS_ASSETS / "plugins/3d-graph-new/styles.css", obs / "plugins/3d-graph-new/styles.css"),
            ]
        )

    for src, dst in copies:
        if not src.exists():
            raise FileNotFoundError(f"Missing bundled asset: {src}")
        actions.append(f"COPY {src.relative_to(ROOT)} -> {dst}")
        if not dry_run:
            dst.parent.mkdir(parents=True, exist_ok=True)
            backup_if_exists(dst)
            shutil.copy2(src, dst)

    # Merge appearance.json cleanly without clobbering unrelated settings
    app_path = obs / "appearance.json"
    actions.append(f"UPDATE {app_path} (enable optical-atlas-ui, showRibbon=true, theme=obsidian)")
    if not dry_run:
        backup_if_exists(app_path)
        current = json.loads(app_path.read_text(encoding="utf-8")) if app_path.exists() else {}
        current["theme"] = "obsidian"
        current["accentColor"] = "#4ff3ff"
        current["showRibbon"] = True
        snippets = [s for s in current.get("enabledCssSnippets", []) if s != "vanguard-cyan-purple-ceramic-daylight"]
        if "optical-atlas-ui" not in snippets:
            snippets.append("optical-atlas-ui")
        current["enabledCssSnippets"] = snippets
        app_path.write_text(json.dumps(current, indent=2) + "\n", encoding="utf-8")

    return actions


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("vault", type=Path, help="Target Obsidian vault root directory")
    parser.add_argument("--dry-run", action="store_true", help="Preview operations without writing files")
    parser.add_argument("--css-and-config-only", action="store_true", help="Only apply CSS snippet and JSON configs (skip plugin main.js/styles.css)")
    args = parser.parse_args()

    try:
        actions = apply_obsidian(args.vault, dry_run=args.dry_run, include_plugin_code=not args.css_and_config_only)
        prefix = "[DRY-RUN]" if args.dry_run else "[✓]"
        for line in actions:
            print(f"{prefix} {line}")
        if not args.dry_run:
            print("\nNext: In Obsidian press Ctrl+P -> 'Reload app without saving' to activate.")
    except (OSError, ValueError, PermissionError) as exc:
        sys.stderr.write(f"Error: {exc}\n")
        raise SystemExit(2)


if __name__ == "__main__":
    main()
