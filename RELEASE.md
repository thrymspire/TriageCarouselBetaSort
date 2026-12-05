# Release Manifest — TriageCarouselBetaSort `v1.0.0` (Final)

- **Canonical Name:** `TriageCarouselBetaSort`
- **Release Tag:** `v1.0.0` (`TriageCarouselBetaSort-v1.0.0-final`)
- **Release Date:** 2026-12-04
- **Branch:** `main`

## Included Systems
- **Vanguard Passive Archive Manipulator (`tools/bipartite/`)** — Hover, Whole-Dir Staging, Timed 4-Way Rotating Triage Carousel (`carousel.js` + `useTriageCarousel.ts`), Save-Position & Zero-Hover Pickup, Uncompressed Sensitive Quarantine, Defer/Hold, Trash, Full Undo, Flat YAML Properties, `Archive Manifest.md`, Live Daily Anchor, SeaweedFS sync plan & `.tar.gz` bundle exporters.
- **Optical Atlas 06 Main Theme & Embedded 3D Globe (`styles/`, `tools/bipartite/static/`, `tools/bipartite/atlas.py`, `skills/optical-atlas/`)** — 5 live switchable themes (`aurora`, `abyss`, `arctic`, `ocean`, `violet`), concentric `.atlas-seal`, orbiting `@property --edge-angle` cyan-violet perimeter beams, elastic ribbon bounce pop-outs, glowing SVG tethers, embedded `◎ 3D Optical Globe` HUD tab, universal zero-network HTML compiler (`./vanguard atlas`), and live loopback workbench (`./vanguard atlas-serve`).
- **Obsidian 3D Bipartite Sphere Pack (`assets/obsidian_template/`, `skills/optical-atlas/assets/obsidian/`)** — Upgraded cyclic-safe Three.js concentric bipartite sphere (`3d-graph-new`), `optical-atlas-ui.css`, `vanguard-bipartite-3d-pulse.css`, `vanguard-tactile-glass.css`, and `./vanguard apply-obsidian`.

## Verification Summary
- `uv run pytest -v`: **25/25 passed**
- `python3 skills/optical-atlas/scripts/test_build.py -v`: **7/7 passed**
- `node -c` on `app.js` and `carousel.js`: **valid**
- Loopback isolation audit (`127.0.0.1` only, LAN blocked): **verified**
