# CLAUDE.md

Vanguard × Optical Atlas (`v3.1.0`) — Passive Archive Manipulator, Timed 4-Way Rotating Triage Carousel HUD, Obsidian 3D Bipartite Sphere Pack, and Universal Zero-Network HTML Compiler.

## Common Commands
- Setup & diagnostics: `uv sync && ./vanguard doctor`
- Hover & triage HUD (`127.0.0.1` only): `./vanguard hover /path/to/archive --stage --port 8088`
- Resume saved card: `./vanguard resume`
- Compile Optical Atlas HTML: `./vanguard atlas /path/to/archive out.html --theme aurora`
- Optical Atlas live workbench (`127.0.0.1` only): `./vanguard atlas-serve --port 8742`
- Apply Optical Atlas 3D pack to Obsidian vault: `./vanguard apply-obsidian /path/to/vault --dry-run`
- Full verification: `uv run pytest -v && python3 skills/optical-atlas/scripts/test_build.py -v`
