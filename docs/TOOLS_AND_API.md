# Tooling, CLI & Loopback REST API Reference

This reference documents every command-line tool, local HTTP endpoint, content adapter, and Obsidian vault utility shipped in `TriageCarouselBetaSort`.

---

## 1. Primary CLI — `./vanguard` (`tools/bipartite/vanguard.py`)

Invoke via `./vanguard <subcommand>` (or `uv run vanguard <subcommand>` after `uv sync`).

### Archive Hover, Triage & Lifecycle Commands

| Command | Arguments & Key Flags | Description |
| :--- | :--- | :--- |
| **`hover`** | `<target_dir> [--stage] [--subdir REL] [--host 127.0.0.1] [--port 8088]` | Validates `BND-FS-02` boundaries, bootstraps `.obsidian/` 3D bipartite pack, optionally stages the entire open directory in-place, and launches the strictly loopback HUD. |
| **`resume`** | `[--host 127.0.0.1] [--port 8088]` | Launches the HUD straight onto the last saved archive & exact card from `_catalog/pickup_checkpoint.json` without re-hovering. |
| **`save-position`** | `--target <dir> [--card-path REL]` | Persists a zero-hover pickup checkpoint for later resumption. |
| **`hud`** | `[--target <dir>] [--resume] [--host 127.0.0.1] [--port 8088]` | Launches the Optical Atlas 06 × Vanguard 4-Way Rotating Triage Carousel HUD (refuses non-loopback hosts with exit code `2`). |
| **`stage`** | `--target <dir> [--subdir REL]` | Non-destructively scans and stages unmanaged files into `_catalog/staging_queue.json` with PII & domain heuristics. |
| **`organize`** | `--target <dir> [--domain NAME] [--mirror-blobs] [--dry-run]` | Batch-organizes staged non-sensitive files into `02_Files/<Domain>/<MediaClass>/` + flat-property Partition `V` stubs + Partition `U` entities. |
| **`finalize`** | `--target <dir> [--prune-empty]` | Rebuilds `03_Entities/Archive Manifest.md`, primes `01_Daily/YYYY-MM-DD.md` Live Daily Anchor, runs full boundary verification, writes session receipt, and prepares archive for clean detach. |
| **`init`** | `<target_dir>` | Bootstraps a brand-new standalone Obsidian 3D Bipartite archive directory from `assets/obsidian_template/`. |
| **`verify`** | `--target <dir> [--verify-blobs] [--strict]` | Enforces all 5 contracts (`BND-NET-01`..`BND-SCALE-05`), flat Obsidian YAML Properties, bipartite invariants, and `SHA-256` verification across `02_Files/`. |
| **`catalog`** | `--target <dir> [--json]` | Lists organized files, `SHA-256` digests, organized paths, and inert `BND-SCALE-05` SeaweedFS/RAG hook statuses. |

### Optical Atlas, Export & Obsidian Commands

| Command | Arguments & Key Flags | Description |
| :--- | :--- | :--- |
| **`atlas`** | `<source_or_archive> [out.html] [--theme aurora\|abyss\|arctic\|ocean\|violet] [--view atlas\|catalog] [--no-globe] [--include-staged] [--adapter mod:fn]` | Compiles a Vanguard archive **or** any JSON, Markdown, folder of `.md` notes, CSV/TSV, plain text, or custom Python hook adapter into one zero-network standalone `.html` artifact. |
| **`atlas-serve`** | `[--host 127.0.0.1] [--port 8742]` | Launches the Optical Atlas live-reload authoring workbench strictly on loopback (`127.0.0.1`). |
| **`export`** | `--target <dir> --mode <seaweedfs\|bundle\|quarantine-move\|optical-atlas> [--out PATH] [--include-files] [--theme NAME]` | Exports a SeaweedFS sync plan (`_catalog/seaweedfs_sync_plan.json`), portable `.tar.gz` bundle, uncompressed move of `_quarantine/` (never zipped), or standalone Optical Atlas HTML. |
| **`apply-obsidian`** | `<vault_dir> [--dry-run]` | Deploys `optical-atlas-ui.css`, `graph.json`, `appearance.json`, and cyclic-safe `3d-graph-new` onto any writable Obsidian vault (write-protected `obsidian_Main` is blocked). |

### Diagnostics & Built-In Reference Commands

| Command | Description |
| :--- | :--- |
| **`doctor`** | Inspects Python/`uv` runtime, `PyYAML`/`pypdf`/`Pillow` dependencies, bundled Obsidian 3D plugins (`3d-graph`, `3d-graph-new`), Optical Atlas adapter registry, and optional target archive health. |
| **`contract`** | Prints the active JSON operational boundary contract (`contracts/vanguard.contract.json`). |
| **`guide`** | Prints the built-in Vanguard v3 passive archive operating manual. |

---

## 2. Lower-Level Bipartite Graph CLI — `bipartite` (`tools/bipartite/cli.py`)

Invoke via `uv run bipartite <subcommand>` (see also `man/man1/bipartite-ingest.1`):

| Subcommand | Purpose |
| :--- | :--- |
| `audit [--vault DIR]` | Audits strict $U \leftrightarrow V$ edge compliance, detects nested YAML dicts, flags stubs `> 64 KB`. |
| `fix-uu [--vault DIR] [--dry-run]` | Automatically converts illegal `U → U` entity links into mediated `03_Sources/MED_<A>__<B>.md` Partition `V` bridges. |
| `ingest <paths...> [--vault DIR]` | Direct CLI ingestion into `02_Files/<Domain>/<MediaClass>/` + Partition `U`/`V` stubs. |
| `manifest [--vault DIR]` | Rebuilds `03_Entities/Archive Manifest.md`. |
| `catalog [--vault DIR]` | Displays `_catalog/manifest.jsonl` entries and future worker hooks. |
| `stats [--vault DIR]` | Prints Partition `U`/`V` node counts, edge distribution, and top entity hubs. |
| `hud [--vault DIR] [--port 8088]` | Launches the loopback HUD directly on a vault. |
| `new {entity\|source\|daily}` | Scaffolds a single flat-property Partition `U` entity, Partition `V` source stub, or `01_Daily/YYYY-MM-DD.md` note. |

---

## 3. Loopback HTTP REST API (`127.0.0.1` ONLY — `tools/bipartite/hud.py`)

All endpoints enforce `_trusted_request()` loopback checks, `X-Content-Type-Options: nosniff`, `mutation_lock` serialization on writes, and `Content-Security-Policy: sandbox` on HTML/SVG previews.

### `GET` Endpoints

| Route | Response / Behavior |
| :--- | :--- |
| `GET /` · `/index.html` | Serves the Optical Atlas 06 × Vanguard 4-Way Triage Carousel HUD shell. |
| `GET /cheatsheet` | Serves the printable/offline `docs/workflow_cheatsheet.html` quick-reference card. |
| `GET /static/tokens.css` · `/static/<file>` | Serves `styles/vanguard-tactile-tokens.css` and HUD JS/CSS assets. |
| `GET /api/status` | Live telemetry: hovered target, partition counts, audit status, saved pickup checkpoint, and Optical Atlas bridge status. |
| `GET /api/archive/pickup` | Returns saved zero-hover pickup state (`_catalog/pickup_checkpoint.json`). |
| `GET /api/archive/scan?subdir=...` | Scans hovered archive for unmanaged files eligible for staging. |
| `GET /api/triage/queue?limit=25&offset=0` | Paginated staged queue plus `quarantined_files`, `deferred_files`, `trashed_files`, `DECISION_SPECTRUM`, and `DECISION_PRESETS`. |
| `GET /api/triage/peek?path=...` | Fast structured preview metadata (text excerpt, PDF page count, image dimensions, sensitivity hits) without full file download. |
| `GET /api/triage/preview?path=...` | Streams raw staged file with HTTP `Range` support (`206 Partial Content`) and sandboxed CSP for HTML/SVG. |
| `GET /api/file?path=...` | Streams organized file from `02_Files/` with HTTP `Range` and sandboxed CSP. |
| `GET /api/blob/<sha256>` | Resolves and streams content-addressed file by `SHA-256` digest. |
| `GET /api/catalog` | Returns unified organized catalog items and Partition `U` entity list. |
| `GET /api/contract` | Returns `vanguard.contract.json`, `GUIDE_SECTIONS`, `FUTURE_FEATURES_PLAN.md`, live verification results, and recent session receipts. |
| `GET /api/atlas/status` | Reports Optical Atlas compiler availability, supported themes, and active archive readiness. |
| `GET /api/atlas/preview?theme=aurora&view=atlas` | Compiles and serves live zero-network 3D Optical Globe HTML for the embedded HUD iframe (or Greek & Ethics demo if unhovered). |

### `POST` Endpoints (Serialized under `mutation_lock`)

| Route | Action |
| :--- | :--- |
| `POST /api/archive/target` | Hover over a target directory path (validates `BND-FS-02`, bootstraps Obsidian 3D pack). |
| `POST /api/archive/stage-dir` | Non-destructively stage whole open directory (or optional relative `subdir`). |
| `POST /api/archive/save-position` | Persist current archive + card index for zero-hover pickup (`S`). |
| `POST /api/archive/resume` | Restore saved archive & card without re-hovering. |
| `POST /api/archive/clear-pickup` | Clear saved pickup checkpoint. |
| `POST /api/archive/detach` | Detach HUD from current hovered target cleanly. |
| `POST /api/archive/finalize` | Rebuild `Archive Manifest.md`, prime Live Daily, run boundary verification, optionally prune empty dirs. |
| `POST /api/triage/markup` | Generate live flat-property Obsidian Markdown preview from current 6-axis radio selection. |
| `POST /api/triage/decide` | Execute triage decision (`approve_ingest`, `quarantine_sensitive`, `defer_hold`, `stage_trash`) and push onto Undo stack. |
| `POST /api/triage/undo` | Pop and reverse the last triage action cleanly (`Z`). |
| `POST /api/triage/restore-deferred` | Move deferred items back into the active staging queue. |
| `POST /api/triage/restore-trash` | Restore non-destructively staged `_trash/` items back to staging. |
| `POST /api/triage/export-quarantine` | Move `_quarantine/` files **uncompressed (no zip)** to an external private folder. |
| `POST /api/atlas/export` | Compile and save a standalone zero-network Optical Atlas `.html` artifact for the hovered archive. |
| `POST /api/verify` | Execute full boundary and `SHA-256` verification suite on demand. |

---

## 4. Optical Atlas Universal Content Adapters (`skills/optical-atlas/`)

| Adapter | Input Format | Usage Example |
| :--- | :--- | :--- |
| `vanguard-archive` | Hovered/finalized Vanguard archive dir | `./vanguard atlas /path/to/archive out.html --theme aurora` |
| `json` | Native `optical-atlas.schema.json` context | `./vanguard atlas skills/optical-atlas/examples/greek-ethics.json out.html` |
| `markdown` / `md` | Single `.md` file or Obsidian notes folder | `./vanguard atlas ./notes/ out.html --theme violet` |
| `csv` / `tsv` | Delimited tabular datasets | `./vanguard atlas ./dataset.csv out.html --view catalog` |
| `text` / `txt` | Plain-text glossaries, bullet lists, stdin (`-`) | `./vanguard atlas ./glossary.txt out.html` |
| Custom Python Hook | `module:callable` returning context dict | `./vanguard atlas ./source.db out.html --adapter my_mod:extract` |
