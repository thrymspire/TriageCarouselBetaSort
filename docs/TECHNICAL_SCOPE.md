# Technical Scope & System Specification

> **System:** `TriageCarouselBetaSort` (`v1.0.0`) — **Optical Atlas 06 × Vanguard Passive Archive Manipulator**
> **Design Philosophy:** *"Cyan is the active signal; violet is the optical atmosphere; navy rests."*
> **Enforcement Contract:** [`contracts/vanguard.contract.json`](../contracts/vanguard.contract.json) (`v2.0.0`)

---

## 1. Executive Scope Statement

`TriageCarouselBetaSort` is a **100% local-first, passive, zero-daemon archive organizer and standalone 3D knowledge-artifact compiler**. It hovers over any external directory on disk without copying Python tool code into the target archive, presents a touch-first **Timed 4-Way Rotating Triage Carousel HUD** bound strictly to loopback (`127.0.0.1` / `::1`), organizes approved files into deterministic `02_Files/<Domain>/<MediaClass>/` trees with SHA-256 verification and strict bipartite $U \leftrightarrow V$ Obsidian Markdown notes, isolates sensitive files uncompressed into `_quarantine/`, and compiles either the resulting archive or arbitrary structured data into a single **zero-network 3D Optical Atlas `.html` artifact**.

---

## 2. In-Scope vs. Out-of-Scope Boundaries

| Capability Area | In-Scope (`v1.0.0` Delivered) | Out-of-Scope / Staged (`v2.0+` Inert Hooks) |
| :--- | :--- | :--- |
| **Passive Archive Manipulation** | Hover external directories, bootstrap `.obsidian/` 3D pack, stage whole open directories in-place, finalize & detach with zero tool code left behind | Background OS daemons, filesystem watchers (`inotify`), or modifying system roots / protected vaults |
| **Triage UX & FSM** | 6-state deterministic FSM (`useTriageCarousel.ts` + `carousel.js`), 4-way pointer/keyboard swipes, 4.0s auto-rotate with hover/tap inspect lock, `N+2` prefetch, Holding Queue after 2 defers, 6-axis Decision Spectrum, full Undo (`Z`), Save-Position & Zero-Hover Pickup (`S` / `./vanguard resume`) | Multi-user collaborative locking, cloud sync of triage state |
| **Storage & Integrity** | Bit-exact `SHA-256` verification, collision-safe moves into `02_Files/<Domain>/<MediaClass>/`, optional `_blobs/sha256/` mirror, EXIF GPS stripping, uncompressed `_quarantine/` external move, non-destructive `_trash/` | Live SeaweedFS Filer/S3 remote uploads (`Phase 1A–1C` staged in `docs/FUTURE_FEATURES_PLAN.md`) |
| **Bipartite Ontology** | Strict $U \leftrightarrow V$ separation (`03_Entities/` vs `03_Sources/` & `01_Daily/`), flat scalar/list Obsidian YAML Properties, automatic `U → U` mediation (`fix-uu`), `Archive Manifest.md`, Live Daily anchor | Live vector embeddings, chunking, or PageRank scoring (`Phase 2A–2C` staged via `BND-SCALE-05` inert hooks) |
| **Optical Atlas 06 Compiler** | Embedded `◎ 3D Optical Globe` HUD tab, universal zero-network `.html` compilation for 8 input formats (`vanguard-archive`, `json`, `markdown`, `md` folder, `csv`, `tsv`, `txt`, Python adapter), 5 live palettes, loopback workbench (`atlas-serve`) | External CDN script loading, remote analytics, browser profile state exfiltration |
| **Obsidian 3D Pack** | Bundled cyclic-safe Three.js concentric bipartite sphere (`3d-graph-new`), `optical-atlas-ui.css`, `vanguard-bipartite-3d-pulse.css`, `vanguard-tactile-glass.css`, `./vanguard apply-obsidian` | Modifying write-protected `/home/thrym/Documents/obsidian_Main` |

---

## 3. Hard Operational Boundary Contracts

Every subsystem enforces five non-negotiable contracts defined in [`contracts/vanguard.contract.json`](../contracts/vanguard.contract.json) and validated against [`schemas/vanguard-contract.schema.json`](../schemas/vanguard-contract.schema.json):

| Contract ID | Domain | Enforced Invariant | Failure Mode / Guard |
| :--- | :--- | :--- | :--- |
| **`BND-NET-01`** | Sovereign Network Isolation | All HTTP servers (`hud`, `hover`, `resume`, `atlas-serve`) bind exclusively to `127.0.0.1` or `::1`; HTML/SVG previews carry `Content-Security-Policy: sandbox` and `X-Content-Type-Options: nosniff`. | Hard fail with **exit code 2** before socket creation on `0.0.0.0`, `::`, LAN, or public IPs. |
| **`BND-FS-02`** | Passive Filesystem Containment | All mutations remain strictly inside the hovered `--target` archive; zero Python manipulator code is copied into target archives. | Hard block on `/`, `/etc`, `/usr`, `/var`, `/proc`, `/sys`, `/dev`, `/root`, write-protected `obsidian_Main`, and the tool's own source directory. |
| **`BND-GRAPH-03`** | Strict Bipartite Ontology | Graph partitions are strictly separated: `U` (`03_Entities/`, `#DC2626`) $\leftrightarrow$ `V` (`03_Sources/`, `#3DFAFF`; `01_Daily/`, `#FFD46D`). Zero nested YAML dicts in frontmatter. | `bipartite audit` flags violations; `bipartite fix-uu` automatically converts `U → U` into mediated `03_Sources/MED_<A>__<B>.md` bridges. |
| **`BND-STORE-04`** | Storage, Privacy & WebGL Budget | Bit-exact `SHA-256` files in `02_Files/<Domain>/<MediaClass>/`; stubs `< 64 KB` (`65,536 B`); inline extract cap `5 MB`; EXIF GPS stripped; `_quarantine/`, `_trash/`, `rag_blocked` / `restricted` excluded from Optical Atlas HTML; compiled HTML makes **zero external network calls**. | `./vanguard verify` re-hashes organized files against `_catalog/manifest.jsonl`; `audit` warns on `> 64 KB` stubs; test suite enforces zero external URLs & quarantine exclusion. |
| **`BND-SCALE-05`** | Future Scaling Hooks (Inert) | Every organized record stamps flat `pipeline_stage`, `rag_policy`, `rag_status`, `rank_score`, `embedding_model`, `chunk_count`, `seaweedfs_bucket_key`, and `seaweedfs_sync_allowed`. | Future opt-in workers must read `_catalog/manifest.jsonl` read-only, obey `rag_policy` and `seaweedfs_sync_allowed`, and never scan `_quarantine/`. |

---

## 4. Complete Module & Component Inventory

### 4.1 Vanguard Passive Archive Manipulator (`tools/bipartite/`)

| Module | Lines | Technical Responsibility |
| :--- | ---: | :--- |
| `vanguard.py` | ~1,025 | Primary CLI entrypoint (`./vanguard`), 17 subcommands, boundary verification runner, session receipts, doctor diagnostics, exporters. |
| `triage.py` | ~1,142 | 6-axis full-spectrum radio decision model, 4 presets, PII/secret filename/extension heuristics, domain hints, collision-safe file routing, quarantine/defer/trash actions, full Undo stack. |
| `ingest.py` | ~1,010 | File collection, entity scaffolding (`upsert_entity`), Partition `V` flat-property stub generation, JSON/JSONL `00_Inbox/` drop-in ingestion. |
| `hud.py` | ~938 | Strictly loopback (`127.0.0.1`) HTTP server, `mutation_lock` thread safety, HTTP `Range` streaming previews, sandboxed HTML/SVG CSP, 25+ JSON/HTML API routes. |
| `archive.py` | ~655 | Target path boundary validator (`validate_target_archive`), Obsidian 3D template bootstrapper, whole-directory non-destructive scanner, staging queue, pickup checkpoint persistence. |
| `atlas.py` | ~597 | Bridge between Vanguard archives and `skills/optical-atlas/`: builds privacy-filtered bipartite contexts (`_quarantine/` & `rag_blocked` excluded), compiles standalone HTML, invokes `apply-obsidian`. |
| `manifest.py` | ~501 | Rebuilds `03_Entities/Archive Manifest.md`, primes `01_Daily/YYYY-MM-DD.md` Live Daily Anchor, computes deterministic `02_Files/<Domain>/<MediaClass>/` paths. |
| `extractors.py` | ~444 | Media classification (`pdf`, `photo`, `html`, `code`, `document`, `data`, `audio`, `video`, `archive`), metadata extraction (`pypdf`, `Pillow`) with EXIF GPS stripping. |
| `vault.py` | ~356 | Vault indexing (`VaultIndex`), frontmatter parser/renderer (`PyYAML`), flat Obsidian Property validator, wikilink extraction, filename sanitization. |
| `blobs.py` | ~343 | Streaming `SHA-256` hashing, `CatalogEntry` / `BlobReceipt` dataclasses, `_catalog/manifest.jsonl` upsert/removal, optional `_blobs/sha256/` content-addressed mirror. |
| `audit.py` | ~342 | Strict bipartite $U \leftrightarrow V$ edge auditor, nested YAML detector, stub byte-budget checker (`> 64 KB`), partition statistics (`compute_stats`). |
| `preview.py` | ~285 | Fast non-blocking file peek previews across PDFs, images, text, code, JSON, CSV, HTML, and binary files. |
| `contracts.py` | ~259 | Loader for `contracts/vanguard.contract.json` and structured in-app operating manual (`GUIDE_SECTIONS`). |
| `cli.py` | ~217 | Lower-level `bipartite` CLI (`audit`, `fix-uu`, `ingest`, `manifest`, `catalog`, `hud`, `stats`, `new entity/source/daily`). |
| `fix_uu.py` | ~172 | Automated graph remediation converting illegal `U → U` wikilinks into mediated `03_Sources/MED_<A>__<B>.md` Partition `V` notes. |

### 4.2 Frontend HUD & Deterministic FSM (`tools/bipartite/static/` + `styles/`)

| Asset | Responsibility |
| :--- | :--- |
| `styles/vanguard-tactile-tokens.css` | Unified Optical Atlas 06 × Vanguard CSS custom properties, 5 live themes (`aurora`, `abyss`, `arctic`, `ocean`, `violet`), 5-layer glass shadows, tactile spring easing curves, 4px grid tokens. |
| `static/useTriageCarousel.ts` | Zero-dependency pure TypeScript deterministic 6-state FSM (`CarouselState`, `CardinalDirection`, `DEFAULT_SCHEMA_BY_TYPE`, unified Pointer Events, rolling latency metrics). |
| `static/carousel.js` | Browser runtime port of `useTriageCarousel.ts` wired into the HUD compass, `N+2` off-stage prefetch stack, countdown progress bar, and keyboard shortcuts. |
| `static/app.js` & `static/app.css` | Complete HUD controller: hover/stage/finalize workflows, 6-axis radio router, live flat YAML preview, undo/pickup controls, embedded `◎ 3D Optical Globe` tab, Bezier SVG tethers. |
| `static/index.html` | Sovereign HUD shell (`data-theme="aurora"`, 9 workspace tabs, 4 metric glass cards with `.atlas-seal`, quarantine uncompressed export bar). |

### 4.3 Universal Optical Atlas Compiler Skill (`skills/optical-atlas/`)

| Component | Responsibility |
| :--- | :--- |
| `scripts/build.py` | Validates context JSON against `context.schema.json` and compiles all CSS/JS/shell assets into one self-contained zero-network `.html` file. |
| `scripts/generate.py` | Auto-detecting CLI entrypoint supporting JSON, Markdown, folders of `.md`, CSV/TSV, plain text, stdin (`-`), and custom Python adapters. |
| `scripts/serve.py` | Strictly loopback (`127.0.0.1`) live-reload authoring workbench (`GET /api/health`, `/api/contexts`, `POST /api/context`, `/api/hooks/action`, `/api/export`). |
| `scripts/apply_obsidian.py` | Deploys `optical-atlas-ui.css`, `graph.json`, `appearance.json`, and cyclic-safe `3d-graph-new` into any writable Obsidian vault (`--dry-run` supported). |
| `providers/adapters.py` | Built-in adapters transforming Markdown, Obsidian folders, CSV/TSV, plain text, and custom callables into schema-valid Optical Atlas contexts. |
| `assets/js/{atlas,cards,hooks,network,tethers}.js` | Perspective 3D optical globe, BFS shortest-path tracer, elastic ribbon pop-outs, live Bezier SVG tethers, study deck & practice engine. |

---

## 5. Non-Functional Requirements & Performance Budgets

| Metric / Constraint | Specification | Verification Method |
| :--- | :--- | :--- |
| **Runtime Dependencies** | Python `>= 3.11`, `PyYAML >= 6.0.2`, `pypdf >= 5.0.0`, `Pillow >= 11.0.0`; zero npm runtime requirement | `pyproject.toml`, `uv sync`, `./vanguard doctor` |
| **Large Archive Responsiveness** | Windowed triage queue pagination (`limit=1..100`, `offset >= 0`) + cached open-dir scan | `tests/test_passive_hover.py::test_large_archive_windowed_triage_queue_is_fast` |
| **Obsidian WebGL Stub Budget** | Source stubs in `03_Sources/` kept `< 65,536 bytes` (64 KB) for smooth 5,000+ node 3D globe rendering | `bipartite audit`, `BND-STORE-04` |
| **Zero-Network HTML Artifacts** | `0` external `<script src>`, `<link href>`, or CDN fetches inside compiled Optical Atlas HTML | `skills/optical-atlas/scripts/test_build.py`, `tests/test_optical_atlas_integration.py` |
| **Commit Transition Latency** | `180ms` elastic exit animation; rolling commit latency tracked in HUD telemetry | `useTriageCarousel.ts`, `tests/test_triage_carousel_fsm.py` |
| **Accessibility & Graceful Degradation** | Full keyboard parity (`↑/↓/←/→`, `W/A/D/X`, `Space`, `Z`, `S`), `prefers-reduced-motion` static fallbacks, non-WebGL catalog view fallback | `docs/UI_SCHEMA.md`, `skills/optical-atlas/assets/styles/motion.css` |

---

## 6. Verification & Test Suite Scope

The repository ships with **35 automated tests** covering every boundary contract, FSM transition, schema/UI token invariant, and compilation pathway:

- **`tests/` (`uv run pytest -v` — 28 tests):**
  - `test_audit_and_mediation.py` (3) — Bipartite $U \leftrightarrow V$ compliance, nested YAML detection, automatic `U → U` mediation.
  - `test_fast_preview.py` (2) — Fast peek across all media types, HTTP `Range` streaming previews.
  - `test_folder_routing_and_undo.py` (4) — Domain/media folder routing, SHA-256 collision safety, quarantine/defer/restore/uncompressed export, trash & full undo.
  - `test_hud_isolation.py` (2) — Loopback bind enforcement (`BND-NET-01`), end-to-end passive HUD API lifecycle.
  - `test_obsidian_manifest_and_daily.py` (1) — 3D bipartite `Archive Manifest.md` and Live Daily Anchor generation.
  - `test_optical_atlas_integration.py` (5) — Obsidian 3D pack interleaving, quarantine privacy exclusion in HTML export, universal CLI adapters, HUD Atlas endpoints, write-protected vault guard.
  - `test_passive_hover.py` (4) — System root / protected vault / self-hover blocks, zero tool code injection, in-place whole-dir staging, windowed queue performance.
  - `test_save_pickup_position.py` (2) — Save-position & zero-hover resume via CLI and HUD API.
  - `test_schemas_and_ui_tokens.py` (3) — Formal JSON Schema validity, CSS↔JSON UI theme token parity, and SVG XML asset verification.
  - `test_triage_carousel_fsm.py` (2) — TypeScript/JS deliverables, `touch-action: none`, FSM states, pointer disambiguation, and bounded defer hysteresis.
- **`skills/optical-atlas/scripts/test_build.py` (7 tests):**
  - Schema validation, HTML escaping security, extensible domain contexts, universal content adapters, loopback workbench API & hooks, non-loopback bind refusal.
