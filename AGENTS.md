# AGENTS.md — Vanguard × Optical Atlas Distributable

- This directory is a **standalone, self-contained distributable** combining the Vanguard Passive Archive Manipulator (`tools/bipartite/`) and the Optical Atlas Universal HTML Artifact Skill (`skills/optical-atlas/`).
- **Hard Network Isolation (`BND-NET-01`):** Every local HTTP server (`./vanguard hud`, `./vanguard hover`, `./vanguard resume`, `./vanguard atlas-serve`) MUST bind exclusively to `127.0.0.1` or `::1`. Never expose `0.0.0.0` or LAN IPs.
- **Hard Filesystem Boundaries (`BND-FS-02`):** Never hover over `/` system directories, write-protected `/home/thrym/Documents/obsidian_Main`, or this tool directory itself. Never copy Python tool code into target archives.
- **Privacy Exclusion:** `_quarantine/`, `_trash/`, and `rag_policy: rag_blocked` / `sensitivity: restricted` entries MUST remain excluded from Obsidian 3D Graph, Archive Manifest links, future RAG, and Optical Atlas HTML exports.
- **Zero-Network Artifacts:** Every Optical Atlas `.html` compiled via `./vanguard atlas` or `/api/atlas/*` must be 100% self-contained with zero external script/CSS/CDN requests.
- **Verification:** Run `uv run pytest -v` and `python3 skills/optical-atlas/scripts/test_build.py -v` before shipping edits.
