<p align="center">
  <img src="docs/assets/cover-banner.svg" alt="TriageCarouselBetaSort — Optical Atlas 06 × Vanguard Passive Archive Manipulator" width="100%" />
</p>

<p align="center">
  <a href="RELEASE.md"><img src="https://img.shields.io/badge/Release-v1.0.0_Final-22d3ee?style=for-the-badge&labelColor=020617" alt="Release v1.0.0 Final" /></a>
  <a href="contracts/vanguard.contract.json"><img src="https://img.shields.io/badge/Network-127.0.0.1_Loopback_Only-34f5c5?style=for-the-badge&labelColor=020617" alt="127.0.0.1 Loopback Only" /></a>
  <a href="docs/ARCHITECTURE.md"><img src="https://img.shields.io/badge/Ontology-Strict_Bipartite_U%E2%86%94V-a77bff?style=for-the-badge&labelColor=020617" alt="Strict Bipartite U↔V" /></a>
  <a href="docs/UI_SCHEMA.md"><img src="https://img.shields.io/badge/UI_Schema-Optical_Atlas_06_(5_Themes)-f05ac8?style=for-the-badge&labelColor=020617" alt="Optical Atlas 06 UI Schema" /></a>
  <a href="pyproject.toml"><img src="https://img.shields.io/badge/Python-%3E%3D3.11_%7C_uv-38bdf8?style=for-the-badge&labelColor=020617" alt="Python >= 3.11 | uv" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-fbbf24?style=for-the-badge&labelColor=020617" alt="MIT License" /></a>
</p>

<p align="center">
  <strong>Optical Atlas 06 × Vanguard Passive Archive Manipulator</strong><br/>
  A self-contained, local-first distributable combining a <strong>Timed 4-Way Rotating Triage Carousel FSM</strong>, <strong>Passive Obsidian 3D Bipartite Archive Organizer</strong>, <strong>Zero-Network Standalone HTML 3D Optical Globe Compiler</strong>, and <strong>Obsidian 3D Bipartite Sphere Pack</strong>.
</p>

<p align="center">
  <a href="#-quickstart">Quickstart</a> ·
  <a href="#-system-architecture">Architecture</a> ·
  <a href="#-technical-scope">Technical Scope</a> ·
  <a href="#-critical-path">Critical Path</a> ·
  <a href="#-code-ui-schema--4-way-carousel-fsm">UI Schema &amp; FSM</a> ·
  <a href="#-schemas--contracts">Schemas</a> ·
  <a href="#-complete-tooling--cli-reference">Tools &amp; CLI</a> ·
  <a href="#-build--verification">Build &amp; Verify</a>
</p>

---

## Executive Overview

`TriageCarouselBetaSort` lets you point a sovereign, strictly loopback (`127.0.0.1`) HUD at **any local folder on disk**, triage thousands of files with a deterministic touch-first **4-Way Rotating Carousel**, organize approved files into bit-exact `SHA-256` verified `02_Files/<Domain>/<MediaClass>/` trees backed by strict **Bipartite $U \leftrightarrow V$ Obsidian Properties**, isolate sensitive material uncompressed in `_quarantine/`, and compile the finished archive (or arbitrary JSON/Markdown/CSV/TSV/TXT data) into a **single zero-network offline 3D Optical Atlas `.html` artifact** — while leaving **zero tool code** behind inside your archive.

### Core Capabilities

| Pillar | What Ships in `v1.0.0` | Key Files |
| :--- | :--- | :--- |
| **Passive Archive Manipulator** | Hover external directories without copying `.py` tool code; stage whole open dirs in-place; organize with collision-safe `SHA-256` verification; full Undo (`Z`); Save-Position & Zero-Hover Pickup (`S` / `./vanguard resume`); uncompressed Sensitive Quarantine (`_quarantine/`, never zipped). | [`tools/bipartite/vanguard.py`](tools/bipartite/vanguard.py), [`archive.py`](tools/bipartite/archive.py), [`triage.py`](tools/bipartite/triage.py) |
| **Timed 4-Way Rotating Carousel FSM** | Deterministic 6-state Finite State Machine (`INGEST_PREFETCH`, `ACTIVE_ROTATING`, `INSPECT_LOCKED`, `VECTOR_DRAGGING`, `COMMIT_TRANSITION`, `TIMEOUT_REQUEUE`) with unified Pointer Events, `N+2` prefetch stack, `4.0s` auto-rotate countdown, bounded Holding Queue after 2 defers, and 6-axis Decision Spectrum. | [`tools/bipartite/static/useTriageCarousel.ts`](tools/bipartite/static/useTriageCarousel.ts), [`carousel.js`](tools/bipartite/static/carousel.js), [`hud.py`](tools/bipartite/hud.py) |
| **Optical Atlas 06 UI & 3D Globe** | Deep `#020617` navy atmospheric canvas, 5 live palettes (`Aurora`, `Abyss`, `Arctic`, `Ocean`, `Violet`), concentric `.atlas-seal` marks, 5-layer optical glass surfaces, orbiting `@property --edge-angle` cyan-violet edge beams, elastic ribbon pop-outs, Bezier SVG tethers, and live embedded `◎ 3D Optical Globe` HUD tab. | [`styles/vanguard-tactile-tokens.css`](styles/vanguard-tactile-tokens.css), [`tools/bipartite/atlas.py`](tools/bipartite/atlas.py) |
| **Universal Zero-Network HTML Compiler** | `./vanguard atlas` compiles any Vanguard archive **or** JSON, Markdown, Obsidian folder, CSV/TSV, plain text, or custom Python adapter into one standalone offline `.html` file with zero CDN/external requests (`_quarantine/` & `rag_blocked` always excluded). | [`skills/optical-atlas/scripts/build.py`](skills/optical-atlas/scripts/build.py), [`providers/adapters.py`](skills/optical-atlas/providers/adapters.py) |
| **Obsidian 3D Bipartite Sphere Pack** | Bundled cyclic-safe Three.js concentric bipartite sphere (`3d-graph-new`), `optical-atlas-ui.css`, `vanguard-bipartite-3d-pulse.css`, `vanguard-tactile-glass.css`, flat YAML templates, and `./vanguard apply-obsidian <vault>`. | [`assets/obsidian_template/`](assets/obsidian_template/), [`skills/optical-atlas/scripts/apply_obsidian.py`](skills/optical-atlas/scripts/apply_obsidian.py) |

---

## ⚡ Quickstart

### Prerequisites
- **Python `>= 3.11`** and **[`uv`](https://docs.astral.sh/uv/)** (zero `npm` required at runtime; Node `>= 18` optional for JS syntax checks).

```bash
# 1. Clone and sync locked environment
git clone https://github.com/thrymspire/TriageCarouselBetaSort.git
cd TriageCarouselBetaSort
uv sync
./vanguard doctor

# 2. Launch the Optical Atlas 06 × Vanguard 4-Way Triage Carousel HUD (127.0.0.1 ONLY)
./vanguard hud --port 8088

# Or hover & auto-stage a specific local archive directory directly:
./vanguard hover /path/to/archive --stage --port 8088

# Resume your last saved card & archive position without re-hovering:
./vanguard resume
```

### Universal Optical Atlas Compilation & Archive Finalization

```bash
# Compile a Vanguard archive into a zero-network standalone 3D Optical Atlas HTML
./vanguard atlas /path/to/archive archive-atlas.html --theme aurora
./vanguard export --target /path/to/archive --mode optical-atlas

# Compile arbitrary JSON / Markdown / Obsidian folder / CSV / TSV / plain text
./vanguard atlas skills/optical-atlas/examples/greek-ethics.json greek-ethics-atlas.html
./vanguard atlas ./my-notes-folder/ notes-atlas.html --theme violet
./vanguard atlas ./dataset.csv dataset-atlas.html --view catalog

# Launch Optical Atlas standalone live-reload workbench (127.0.0.1 ONLY)
./vanguard atlas-serve --port 8742

# Finalize archive (Manifest + Live Daily + Boundary Audit), verify SHA-256, and export hooks
./vanguard finalize --target /path/to/archive --prune-empty
./vanguard verify --target /path/to/archive
./vanguard export --target /path/to/archive --mode seaweedfs
./vanguard export --target /path/to/archive --mode bundle --include-files

# Apply Optical Atlas Cyan-Purple UI & 3D Bipartite Sphere to any writable Obsidian vault
./vanguard apply-obsidian /path/to/vault --dry-run
./vanguard apply-obsidian /path/to/vault
```

---

## 🏛 System Architecture

<p align="center">
  <img src="docs/assets/architecture-schema.svg" alt="TriageCarouselBetaSort System Architecture Schema" width="100%" />
</p>

> Deep dive: [**`docs/ARCHITECTURE.md`**](docs/ARCHITECTURE.md)

### Strict Bipartite $U \leftrightarrow V$ Ontology (`BND-GRAPH-03`)

<p align="center">
  <img src="docs/assets/bipartite-sphere-schema.svg" alt="Strict Bipartite U-V Ontology and Mediation Schema" width="100%" />
</p>

- **Partition $U$ (`03_Entities/`, `#DC2626`):** Canonical synthesis hubs (`type: entity`, `graph_partition: U`) anchored by `03_Entities/Archive Manifest.md`.
- **Partition $V$ Sources (`03_Sources/<Domain>/<MediaClass>/`, `#3DFAFF`):** Lightweight (`< 64 KB`) flat-property evidence stubs (`type: source`, `graph_partition: V`) linked to bit-exact files in `02_Files/`.
- **Partition $V$ Daily (`01_Daily/YYYY-MM-DD.md`, `#FFD46D`):** Temporal execution anchors (`source_kind: daily`).
- **Automatic Mediation (`bipartite fix-uu`):** Any illegal `U → U` link is rewritten into a mediated Partition $V$ bridge `03_Sources/MED_<A>__<B>.md` so 3D spherical shells stay mathematically clean.

---

## 📋 Technical Scope

> Full specification & module inventory: [**`docs/TECHNICAL_SCOPE.md`**](docs/TECHNICAL_SCOPE.md)

### Hard Operational Boundary Contracts (`contracts/vanguard.contract.json`)

| Contract | Policy | Enforced Invariant |
| :--- | :--- | :--- |
| **`BND-NET-01`** | Sovereign Loopback Isolation | Every HTTP server binds **exclusively** to `127.0.0.1` or `::1` (hard exit code `2` on `0.0.0.0` / LAN / public IPs). HTML/SVG previews enforce `Content-Security-Policy: sandbox` and `X-Content-Type-Options: nosniff`. |
| **`BND-FS-02`** | Passive Containment | All writes stay strictly inside `--target`. Zero Python tool code is copied into target archives. System roots (`/`, `/etc`, `/usr`, etc.), write-protected `obsidian_Main`, and self-hovering are hard-blocked. |
| **`BND-GRAPH-03`** | Bipartite Invariant | Strict $U \leftrightarrow V$ edges only; flat scalar/list YAML frontmatter only (zero nested dicts); automatic `U → U` mediation via `fix_uu.py`. |
| **`BND-STORE-04`** | Privacy, Integrity & WebGL Budget | Bit-exact `SHA-256` verification on `02_Files/`; EXIF GPS stripped; `< 64 KB` source stubs; `_quarantine/`, `_trash/`, and `rag_blocked`/`restricted` entries never enter Optical Atlas HTML exports; compiled HTML makes **zero** external network requests. |
| **`BND-SCALE-05`** | Inert Future Scaling Hooks | `_catalog/manifest.jsonl` stamps inert `seaweedfs_bucket_key`, `seaweedfs_sync_allowed`, `pipeline_stage`, `rag_policy`, `rag_status`, `rank_score`, `embedding_model`, and `chunk_count` for future opt-in workers ([`docs/FUTURE_FEATURES_PLAN.md`](docs/FUTURE_FEATURES_PLAN.md)). |

---

## 🧭 Critical Path

<p align="center">
  <img src="docs/assets/critical-path-roadmap.svg" alt="Runtime and Engineering Critical Path Roadmap" width="100%" />
</p>

> Full gate-by-gate analysis, risk mitigations & Mermaid DAGs: [**`docs/CRITICAL_PATH.md`**](docs/CRITICAL_PATH.md)

| Critical Path Track | Sequential Gate Chain | Recovery / Invariant Guarantee |
| :--- | :--- | :--- |
| **Track A — Runtime Archive Lifecycle** | `CP-1 Hover & Validate` → `CP-2 In-Place Stage` → `CP-3 4-Way Triage FSM` → `CP-4 SHA-256 Materialize` → `CP-5 Audit & Finalize` → `CP-6 Verify & Export` | **Zero-Hover Pickup** (`S` → `./vanguard resume`) jumps directly back to `CP-3`; **Full Undo (`Z`)** cleanly rolls back `CP-4` commits. |
| **Track B — Build & Verification CI** | `uv sync` → `./vanguard doctor` + `node -c` → Schema Check → `pytest` (28) → `test_build.py` (7) → `uv build` + Atlas Smoke Compile | Ready-to-enable GitHub Actions template in [`docs/ci-workflow.template.yml`](docs/ci-workflow.template.yml). |
| **Track C — Engineering Roadmap** | `M0 v1.0.0 Core (✓)` → `M1 v1.1 Schemas & CI (✓)` → `M2 SeaweedFS Sync Worker (Ph 1A–1C)` → `M3 Local RAG & Bipartite Ranking (Ph 2A–2C)` | Future workers remain strictly opt-in CLI commands (zero live daemons) obeying `BND-NET-01` & `_quarantine/` exclusion. |

---

## 🎨 Code UI Schema & 4-Way Carousel FSM

> Full visual token specification & motion contracts: [**`docs/UI_SCHEMA.md`**](docs/UI_SCHEMA.md) · [`schemas/ui-theme-tokens.json`](schemas/ui-theme-tokens.json)

<p align="center">
  <img src="docs/assets/triage-fsm-schema.svg" alt="4-Way Rotating Triage Carousel Deterministic FSM" width="100%" />
</p>

### Optical Atlas 06 Live Theme Palettes
> *"Cyan is the active signal; violet is the optical atmosphere; navy rests."*

| Theme (`data-theme`) | Canvas `--bg` | Surface `--surface` | Elevated `--surface-elevated` | Signal `--a` | Atmosphere `--b` | Highlight `--c` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`aurora`** *(Default)* | `#020617` | `#0e122d` | `#141b40` | `#22d3ee` | `#a77bff` | `#f05ac8` |
| **`abyss`** | `#020812` | `#071b24` | `#0c2734` | `#3cc2c4` | `#1aa77a` | `#84e1d9` |
| **`arctic`** | `#020b18` | `#081b37` | `#0e284e` | `#7ee6ff` | `#9793ff` | `#c9a6ff` |
| **`ocean`** | `#050718` | `#121532` | `#1a1f47` | `#3fd8e8` | `#8b3dff` | `#ff4fd8` |
| **`violet`** | `#0a0418` | `#1d1033` | `#281645` | `#e2a6ff` | `#7a1fff` | `#f05ac8` |

### 4-Way Gesture & Keyboard Controls

| Direction | Pointer Gesture | Keyboard | Default Action | Sensitive File Override |
| :---: | :--- | :---: | :--- | :--- |
| **↑ UP** | Drag up (`≥80px` or `≥0.5px/ms`) | `↑` / `W` | **Promote → SoT** (Canonical Research/Eng/Visual) | **Private Local-Only** (No Sync / RAG Blocked) |
| **→ RIGHT** | Drag right | `→` / `D` | **Organize → `02_Files/<Domain>/<Media>/`** + Stub | **Quarantine PII → `_quarantine/`** (Redacted) |
| **← LEFT** | Drag left | `←` / `A` | **Defer / Snooze** (`+1 Hop`, Holding Queue at 2) | **Snooze Sensitive Review** (`+1 Hop`) |
| **↓ DOWN** | Drag down | `↓` / `X` | **Drop → `_trash/`** (Non-destructive, undoable) | **Stage Trash** (Manual delete only) |
| **LOCK / UNDO / SAVE** | Tap `<10px` / Hover | `Space` / `Z` / `S` | **Inspect Lock** / **Full Undo** / **Save Pickup Position** | Same |

---

## 📐 Schemas & Contracts

Every data structure, UI token set, FSM contract, and boundary policy is formally defined in JSON Schema Draft 2020-12:

| Schema / Contract File | Purpose |
| :--- | :--- |
| [`schemas/ui-theme-tokens.schema.json`](schemas/ui-theme-tokens.schema.json) | Validates the Optical Atlas 06 × Vanguard 5-theme palette, 5-layer optical glass surface physics, spring curves, and signature UI primitives. |
| [`schemas/ui-theme-tokens.json`](schemas/ui-theme-tokens.json) | Concrete machine-readable UI design tokens extracted directly from `styles/vanguard-tactile-tokens.css`. |
| [`schemas/triage-carousel-fsm.schema.json`](schemas/triage-carousel-fsm.schema.json) | Validates the 6-state Carousel FSM (`useTriageCarousel.ts`), 4-way type-aware action maps, gesture thresholds, and 6-axis Decision Spectrum. |
| [`schemas/optical-atlas.schema.json`](schemas/optical-atlas.schema.json) | Validates Optical Atlas standalone HTML artifact contexts (`groups`, `entries`, `links`, `code`, `callout`, `checklist`, `metrics`, `practice`). |
| [`schemas/manifest-catalog.schema.json`](schemas/manifest-catalog.schema.json) | Validates `_catalog/manifest.jsonl` records, `SHA-256` paths, privacy flags, and `BND-SCALE-05` pipeline hooks. |
| [`schemas/dropin.schema.json`](schemas/dropin.schema.json) | Validates JSON/JSONL drop-in batch records (`entity`, `source`, `daily`, `batchBundle`) for `00_Inbox/` ingestion. |
| [`schemas/vanguard-contract.schema.json`](schemas/vanguard-contract.schema.json) | Validates [`contracts/vanguard.contract.json`](contracts/vanguard.contract.json) (`BND-NET-01`..`BND-SCALE-05`). |

---

## 🛠 Complete Tooling & CLI Reference

> Exhaustive CLI flags, all 25+ loopback REST API routes, and custom adapter guide: [**`docs/TOOLS_AND_API.md`**](docs/TOOLS_AND_API.md)

<details>
<summary><strong>17 <code>./vanguard</code> Subcommands + 8 <code>bipartite</code> Graph Commands</strong> (click to expand)</summary>

| CLI | Subcommands |
| :--- | :--- |
| **`./vanguard`** (`tools/bipartite/vanguard.py`) | `hover` · `resume` · `save-position` · `hud` · `stage` · `organize` · `finalize` · `init` · `verify` · `catalog` · `atlas` · `atlas-serve` · `export` · `apply-obsidian` · `doctor` · `contract` · `guide` |
| **`uv run bipartite`** (`tools/bipartite/cli.py`) | `audit` · `fix-uu` · `ingest` · `manifest` · `catalog` · `stats` · `hud` · `new {entity\|source\|daily}` |
| **Optical Atlas Standalone Scripts** | `skills/optical-atlas/scripts/{generate.py, build.py, serve.py, apply_obsidian.py, test_build.py}` |
| **Man Page & Cheat Sheet** | `man/man1/bipartite-ingest.1` · `docs/workflow_cheatsheet.html` (served live at `http://127.0.0.1:8088/cheatsheet`) |

</details>

---

## 🔨 Build & Verification

Run the full local build, packaging, and test suite (35 automated tests + wheel/sdist build + zero-network HTML smoke build):

```bash
# 1. Sync environment & run diagnostics
uv sync
./vanguard doctor

# 2. Run all 28 Vanguard boundary, FSM, schema, preview, undo, pickup & integration tests
uv run pytest -v

# 3. Run all 7 Optical Atlas compiler, escaping, adapter & loopback isolation tests
python3 skills/optical-atlas/scripts/test_build.py -v

# 4. Syntax-check HUD JavaScript modules
node -c tools/bipartite/static/app.js && node -c tools/bipartite/static/carousel.js

# 5. Build distributable Python wheel & sdist + smoke-compile a standalone Optical Atlas HTML
uv build
./vanguard atlas skills/optical-atlas/examples/greek-ethics.json dist/greek-ethics-atlas.html --theme aurora
```

---

## 📚 Documentation Index

- [**System Architecture & Bipartite Dataflow**](docs/ARCHITECTURE.md)
- [**Technical Scope & System Specification**](docs/TECHNICAL_SCOPE.md)
- [**Critical Path — Runtime, Verification & Engineering Roadmap**](docs/CRITICAL_PATH.md)
- [**Code UI Schema — Optical Atlas 06 × Vanguard Tactile Glass**](docs/UI_SCHEMA.md)
- [**Tooling, CLI & Loopback REST API Reference**](docs/TOOLS_AND_API.md)
- [**Staged Future Features Plan (SeaweedFS & Local RAG)**](docs/FUTURE_FEATURES_PLAN.md)
- [**Obsidian 3D Spherical Globe Setup Guide**](docs/3D_GRAPH_SETUP.md)
- [**Optical Atlas Project Handoff**](docs/OPTICAL_ATLAS_HANDOFF.md)
- [**Interactive Workflow Cheat Sheet**](docs/workflow_cheatsheet.html)
- [**Security Policy**](SECURITY.md) · [**Contributing Guide**](CONTRIBUTING.md) · [**Changelog**](CHANGELOG.md) · [**Release Manifest**](RELEASE.md)

---

## License & Provenance

Released under the [MIT License](LICENSE). Third-party package notices bundled inside the portable Optical Atlas skill are documented in [`skills/optical-atlas/assets/NOTICES.txt`](skills/optical-atlas/assets/NOTICES.txt).
