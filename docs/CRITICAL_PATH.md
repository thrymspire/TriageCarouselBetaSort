# Critical Path Analysis — Runtime Execution, Verification & Engineering Roadmap

<p align="center">
  <img src="assets/critical-path-roadmap.svg" alt="TriageCarouselBetaSort Critical Path Roadmap" width="100%" />
</p>

This document defines the three interdependent **Critical Paths** that govern `TriageCarouselBetaSort`:
1. **Track A — Runtime Archive Execution Critical Path:** The deterministic, zero-loss sequence an operator follows to transform any raw local directory into a verified Obsidian 3D Bipartite Archive and standalone Optical Atlas artifact.
2. **Track B — Build, Verification & Release Critical Path:** The mandatory automated quality gates required before any commit or release ships.
3. **Track C — Engineering Delivery Critical Path:** The phased roadmap from delivered `v1.0.0` through optional opt-in SeaweedFS and local RAG/ranking workers (`BND-SCALE-05`).

---

## Track A: Runtime Archive Execution Critical Path

Every archive passes through **6 sequential, verifiable critical gates (`CP-1` → `CP-6`)** with two non-destructive recovery bypasses (**Save-Position / Zero-Hover Pickup** and **Full Undo Stack**).

```mermaid
flowchart LR
    CP1["CP-1: Hover & Validate\n(BND-NET-01 / BND-FS-02)"] --> CP2["CP-2: In-Place Stage\n(Scan + PII/Domain Hints)"]
    CP2 --> CP3["CP-3: 4-Way Triage FSM\n(Rotate / Inspect / Drag)"]
    CP3 -->|"RIGHT / UP"| CP4["CP-4: SHA-256 Materialize\n(02_Files + 03_Sources + manifest)"]
    CP3 -->|"Quarantine"| Q["Uncompressed _quarantine/\n(Excluded from Graph/Atlas)"]
    CP3 -->|"LEFT x2"| H["Holding Queue / _deferred/\n(Restore anytime)"]
    CP3 -->|"DOWN"| T["Non-Destructive _trash/\n(Undoable via Z)"]
    CP4 --> CP5["CP-5: Audit & Finalize\n(U↔V + Flat YAML + Live Daily)"]
    CP5 --> CP6["CP-6: Verify & Export\n(3D Optical Atlas HTML / Detach)"]
    CP3 -. "Press S / save-position" .-> PK["pickup_checkpoint.json"]
    PK -. "./vanguard resume" .-> CP3
    CP4 -. "Press Z / Undo" .-> CP3
```

### Gate-by-Gate Critical Path Specification

| Gate | Command / API Endpoint | Inputs & Preconditions | Mandatory Exit Criteria | Blocking Risk & Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| **`CP-1` Hover & Validate** | `./vanguard hover <dir> --port 8088` · `POST /api/archive/target` | Valid external local directory; host in `{127.0.0.1, ::1}` | Target passes `validate_target_archive` (not system root, not `obsidian_Main`, not tool dir); `.obsidian/` 3D pack bootstrapped; **zero** `.py` files written to archive. | Accidental hover over `/` or protected vault → hard fail before any filesystem write (`BND-FS-02`). |
| **`CP-2` Stage Open Dir** | `./vanguard stage --target <dir>` · `POST /api/archive/stage-dir` | Hovered target directory | All unmanaged files indexed non-destructively into `_catalog/staging_queue.json`; sensitive filename/extension heuristics & domain hints computed; managed dirs (`02_Files/`, `_quarantine/`, etc.) skipped. | Large directory UI freeze → mitigated via windowed pagination (`limit=25`, `offset`) + cached scan (`_get_cached_scan`). |
| **`CP-3` 4-Way Triage FSM** | HUD Triage Deck · `POST /api/triage/decide` · `POST /api/triage/markup` | Populated staging queue | Deterministic FSM (`INGEST_PREFETCH` → `ACTIVE_ROTATING` → `INSPECT_LOCKED` / `VECTOR_DRAGGING` → `COMMIT_TRANSITION` / `TIMEOUT_REQUEUE`) resolves every staged card with explicit 6-axis policy. | Interrupted session → press `S` (`POST /api/archive/save-position`) to write `_catalog/pickup_checkpoint.json` and resume straight into `CP-3` via `./vanguard resume`. |
| **`CP-4` Materialize & Hash** | `./vanguard organize --target <dir>` · `POST /api/triage/decide` | Approved triage decision | File moved collision-safely into `02_Files/<Domain>/<MediaClass>/`; streaming `SHA-256` computed; EXIF GPS stripped; flat-property Partition `V` stub written to `03_Sources/`; Partition `U` entities upserted; `_catalog/manifest.jsonl` updated with `BND-SCALE-05` hooks. | Filename collisions with differing bytes → collision-safe hash-suffixed filename; accidental wrong swipe → instant full rollback via `POST /api/triage/undo` (`Z`). |
| **`CP-5` Audit & Finalize** | `./vanguard finalize --target <dir> [--prune-empty]` · `POST /api/archive/finalize` | Organized files & notes | Zero illegal `U → U` or `V → V` edges (`bipartite fix-uu` if needed); zero nested YAML properties; `03_Entities/Archive Manifest.md` rebuilt; `01_Daily/YYYY-MM-DD.md` Live Daily primed; session receipt recorded in `_catalog/sessions/`. | Graph hairball or nested frontmatter breaking Obsidian Properties → hard caught by `audit_vault()` prior to detach. |
| **`CP-6` Verify & Export** | `./vanguard verify --target <dir>` · `./vanguard atlas <dir> out.html` · `./vanguard export` | Finalized archive | Bit-exact `SHA-256` re-hash passes across `02_Files/`; all 5 `BND-*` checks pass; zero-network Optical Atlas `.html` excludes `_quarantine/`, `_trash/`, and `rag_blocked`; optional uncompressed quarantine move (`--mode quarantine-move`) or SeaweedFS sync plan (`--mode seaweedfs`) completed before detaching. | Sensitive leakage into shareable HTML → hard privacy filter in `tools/bipartite/atlas.py` strips restricted & quarantined items before compilation. |

---

## Track B: Build, Verification & Release Critical Path

Every pull request and release tag must pass all **6 sequential CI/local build gates** without skipping:

```mermaid
flowchart LR
    B1["1. Env Sync\nuv sync"] --> B2["2. Doctor & Syntax\n./vanguard doctor + node -c"]
    B2 --> B3["3. Schema Integrity\nValidate all schemas/*.json"]
    B3 --> B4["4. Core Test Suite\nuv run pytest -v (28 tests)"]
    B4 --> B5["5. Atlas Compiler Tests\ntest_build.py -v (7 tests)"]
    B5 --> B6["6. Wheel & Smoke Build\nuv build + ./vanguard atlas"]
```

| Stage | Command | Pass Condition |
| :--- | :--- | :--- |
| **1. Environment Sync** | `uv sync` | Lockfile (`uv.lock`) resolves cleanly on Python `>= 3.11` with `PyYAML`, `pypdf`, `Pillow`, `pytest`. |
| **2. Diagnostics & JS Syntax** | `./vanguard doctor && node -c tools/bipartite/static/app.js && node -c tools/bipartite/static/carousel.js` | Bundled 3D plugins (`3d-graph`, `3d-graph-new`), Optical Atlas adapters, and JS syntax verified. |
| **3. Schema Validation** | Python JSON/Schema structural check on `schemas/*.json` & `contracts/vanguard.contract.json` | Valid JSON, exact Draft 2020-12 structure, `ui-theme-tokens.json` matches CSS tokens. |
| **4. Vanguard Pytest Suite** | `uv run pytest -v` | **28/28 passed** covering `BND-NET-01`..`BND-SCALE-05`, schemas, UI tokens, FSM, undo, pickup, and privacy gates. |
| **5. Optical Atlas Test Suite** | `python3 skills/optical-atlas/scripts/test_build.py -v` | **7/7 passed** covering zero-network compilation, XSS escaping, adapters, and loopback refusal. |
| **6. Package & Artifact Build** | `uv build && ./vanguard atlas skills/optical-atlas/examples/greek-ethics.json dist/greek-ethics-atlas.html` | Wheel (`.whl`) + sdist (`.tar.gz`) built cleanly; standalone zero-network `.html` compiles and passes self-containment checks. |

---

## Track C: Engineering Delivery Critical Path (Milestones & Dependencies)

```mermaid
flowchart TD
    M0["M0: v1.0.0 Final Release (DELIVERED)\n• 4-Way Carousel FSM + Loopback HUD\n• Passive Hover + Save/Pickup + Undo\n• Optical Atlas 06 + Obsidian 3d-graph-new\n• 32 Automated Tests"]
    M1["M1: v1.1 Documentation, Schemas & CI (COMPLETE)\n• 6 Formal JSON Schemas + UI Tokens JSON\n• Optical Atlas SVG Cover & Diagrams\n• Scope, Critical Path, API & Security Docs\n• GitHub Actions CI + Wheel Packaging"]
    M2A["M2-1A: SeaweedFS Sync Dry-Run Diff\n• tools/bipartite/workers/seaweedfs_sync.py\n• HEAD check vs _catalog/seaweedfs_sync_plan.json"]
    M2B["M2-1B: Resumable SHA-256 Upload + Receipt\n• Pre-upload SHA verify\n• _catalog/seaweedfs_sync_receipt.json"]
    M2C["M2-1C: Cold-Stub Hydration\n• ./vanguard hydrate --target <dir> <sha256>"]
    M3A["M3-2A: Local RAG Deterministic Chunker\n• tools/bipartite/workers/rag_chunker.py\n• Respects rag_policy & skips _quarantine/"]
    M3B["M3-2B: Loopback 127.0.0.1 Embedder\n• tools/bipartite/workers/rag_embedder.py\n• _catalog/rag/vectors.sqlite"]
    M3C["M3-2C: Bipartite Graph Hub Ranking\n• Flat rank_score on Partition V stubs\n• Local semantic search HUD tab"]

    M0 --> M1
    M1 --> M2A --> M2B --> M2C
    M1 --> M3A --> M3B --> M3C
```

### Critical Path Dependencies & Non-Negotiable Release Gates
- **Zero-Daemon Guarantee:** `M2` (SeaweedFS) and `M3` (Local RAG) MUST remain strictly opt-in CLI workers (`./vanguard worker seaweedfs` / `./vanguard worker rag`) — never mandatory background daemons.
- **Backward Compatibility:** Every archive created by `M0` (`v1.0.0`) already contains the complete `BND-SCALE-05` manifest fields (`seaweedfs_bucket_key`, `seaweedfs_sync_allowed`, `rag_policy`, `rag_status`, `pipeline_stage`, `rank_score`, `embedding_model`, `chunk_count`), enabling zero-migration upgrades to `M2` and `M3`.
- **Privacy Firewall:** `M2` and `M3` cannot ship unless automated tests prove zero reads from `_quarantine/`, `_deferred/`, `_trash/`, or any entry marked `rag_policy: rag_blocked` / `seaweedfs_sync_allowed: false`.
