# Changelog

All notable changes to `TriageCarouselBetaSort` are documented in this file.

## [Unreleased] — Documentation, Visual Assets, Schemas & CI Hardening

### Added
- **Optical Atlas 06 Visual Cover & Technical Schematics (`docs/assets/`):**
  - `cover-banner.svg` (1280×640 GitHub hero banner with concentric `.atlas-seal`, projected 3D bipartite sphere, 4-way compass HUD, and 5 live theme swatches).
  - `architecture-schema.svg`, `triage-fsm-schema.svg`, `bipartite-sphere-schema.svg`, and `critical-path-roadmap.svg`.
- **Formal JSON Schemas (`schemas/`):**
  - `schemas/ui-theme-tokens.schema.json` + machine-readable `schemas/ui-theme-tokens.json`.
  - `schemas/triage-carousel-fsm.schema.json` covering the 6-state FSM and 6-axis Decision Spectrum.
  - `schemas/manifest-catalog.schema.json` covering `_catalog/manifest.jsonl` and `BND-SCALE-05` hooks.
  - `schemas/vanguard-contract.schema.json` validating `contracts/vanguard.contract.json`.
- **Comprehensive Technical Documentation (`docs/`):**
  - `docs/TECHNICAL_SCOPE.md`, `docs/CRITICAL_PATH.md`, `docs/UI_SCHEMA.md`, `docs/TOOLS_AND_API.md`, and `docs/ARCHITECTURE.md`.
- **Repository Governance & CI:**
  - `LICENSE`, `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`, GitHub Actions workflow template (`docs/ci-workflow.template.yml`), and issue/PR templates.

## [1.0.0] — 2026-12-04 (`TriageCarouselBetaSort-v1.0.0-final`)

### Added
- **Vanguard Passive Archive Manipulator (`tools/bipartite/`):**
  - Passive external archive hover (`./vanguard hover`), non-destructive whole-directory staging, Save-Position & Zero-Hover Pickup (`./vanguard resume`), uncompressed Sensitive Quarantine (`_quarantine/`), non-destructive `_trash/`, Defer/Hold, Full Undo (`Z`), SHA-256 verification, flat Obsidian Properties, `03_Entities/Archive Manifest.md`, Live Daily Anchor, SeaweedFS sync plan & `.tar.gz` exporters.
- **Timed 4-Way Rotating Triage Carousel FSM (`useTriageCarousel.ts` + `carousel.js`):**
  - 6-state deterministic FSM (`INGEST_PREFETCH`, `ACTIVE_ROTATING`, `INSPECT_LOCKED`, `VECTOR_DRAGGING`, `COMMIT_TRANSITION`, `TIMEOUT_REQUEUE`), unified Pointer Events, `N+2` prefetch stack, `4.0s` auto-rotate countdown, bounded Holding Queue after 2 defers, and 6-axis full-spectrum radio decision router.
- **Optical Atlas 06 Main Theme & Embedded 3D Globe (`styles/`, `tools/bipartite/atlas.py`, `skills/optical-atlas/`):**
  - 5 live themes (`aurora`, `abyss`, `arctic`, `ocean`, `violet`), `.atlas-seal`, `@property --edge-angle` perimeter beams, elastic ribbon pop-outs, Bezier SVG tethers, embedded `◎ 3D Optical Globe` HUD tab, universal zero-network HTML compiler (`./vanguard atlas`), and strictly loopback live workbench (`./vanguard atlas-serve`).
- **Obsidian 3D Bipartite Sphere Pack (`assets/obsidian_template/`):**
  - Cyclic-safe Three.js concentric bipartite sphere (`3d-graph-new`), `optical-atlas-ui.css`, `vanguard-bipartite-3d-pulse.css`, `vanguard-tactile-glass.css`, and `./vanguard apply-obsidian`.
- **Verification Suite:** 25 `pytest` tests + 7 Optical Atlas build/schema/loopback tests.
