# Vanguard v3 — Staged Future Features Plan (Optional Workers)

> **Scope Status:** **STAGED FOR FUTURE IMPLEMENTATION** (inert optional hooks already present in Vanguard v3).
> Vanguard v3 itself remains a **100% passive, zero-daemon archive manipulator**. Neither SeaweedFS nor RAG runs live in v3. Both future features plug directly into any archive organized by v3 via `_catalog/manifest.jsonl`, flat Obsidian Properties, and `02_Files/<Domain>/<MediaClass>/` without re-sorting files or breaking the 3D bipartite graph invariant (`BND-GRAPH-03`).

---

## Feature 1: Optional SeaweedFS Distributed Blob Offload & Sync Worker

### Objective
Offload bit-exact archive files from `02_Files/<Domain>/<MediaClass>/` (or optional `_blobs/sha256/`) into a SeaweedFS S3/Filer cluster on demand while keeping Obsidian stubs (`03_Sources/`) lightweight (`< 64 KB`) and strictly respecting per-file privacy boundaries.

### Existing v3 Hooks Already Stamped on Every File
- **Flat Obsidian Stub Properties:**
  - `sha256`: 64-char hex digest
  - `organized_path`: `02_Files/<Domain>/<MediaClass>/<filename>`
  - `seaweedfs_bucket_key`: `blobs/<media_class>/<sha256><ext>` (blank if `local_only_no_sync` or quarantined)
  - `seaweedfs_sync_allowed`: `true` | `false`
  - `retention_policy`: `seaweedfs_immutable` | `local_only_no_sync` | `ephemeral_staging` | `purge_candidate`
- **Machine Stream:** `_catalog/manifest.jsonl` + `./vanguard export --target <archive> --mode seaweedfs` (`_catalog/seaweedfs_sync_plan.json`).

### Hard Privacy & Safety Gates (Non-Negotiable)
1. **Strict Exclusion:** NEVER sync any file with `seaweedfs_sync_allowed == false`, `retention_policy != "seaweedfs_immutable"`, or any file inside `_quarantine/` or `_deferred/`.
2. **Pre-Upload Bit-Exact Verification:** Re-hash `organized_path` with SHA-256 before `PUT`; abort upload on mismatch.
3. **Read-Only Archive Semantics:** Never delete local files in `02_Files/` unless the user explicitly invokes a future `--prune-after-verified-remote` flag after remote `HEAD`/ETag confirmation.

### Phased Implementation Milestones (v3.1 / v4.0)
- **Phase 1A — Sync Client & Dry-Run Diff:** Implement `tools/bipartite/workers/seaweedfs_sync.py` reading `_catalog/seaweedfs_sync_plan.json`, querying SeaweedFS Filer/S3 `HEAD` for each `seaweedfs_bucket_key`, and reporting missing vs. already-present objects (`--dry-run` default).
- **Phase 1B — Resumable Upload + Receipt:** Stream multipart uploads with SHA-256 verification headers, write `_catalog/seaweedfs_sync_receipt.json`, and stamp optional flat property `seaweedfs_synced_at` on Partition `V` stubs.
- **Phase 1C — Cold-Stub Hydration:** Optional on-demand fetch (`vanguard hydrate --target <archive> <sha256>`) to pull a remote SeaweedFS object back into `02_Files/` if local disk was reclaimed.

---

## Feature 2: Optional Local RAG & Ranking Pipeline Worker

### Objective
Enable local, sovereign chunking, embedding, hybrid search, and importance ranking over approved archive documents (`02_Files/` + `03_Sources/`) while strictly obeying swipe-card privacy/sensitivity gates and keeping the Obsidian 3D bipartite graph clean.

### Existing v3 Hooks Already Stamped on Every File
- **Flat Obsidian Stub Properties & `_catalog/manifest.jsonl` `pipeline` object:**
  - `rag_policy`: `rag_eligible` | `metadata_only` | `rag_blocked`
  - `rag_status`: `pending` | `metadata_only` | `blocked` | `chunked` | `embedded` | `failed`
  - `pipeline_stage`: `staged` | `organized` | `indexed` | `ranked`
  - `rank_score`: `float | null` (e.g., PageRank / bipartite hub centrality + recency + user priority)
  - `embedding_model`: `string | null` (e.g., local GGUF / BGE / Nomic model ID)
  - `chunk_count`: `integer >= 0`

### Hard Privacy & Ontological Gates (Non-Negotiable)
1. **Zero Leakage of Sensitive Data:** Worker MUST skip all rows where `rag_policy == "rag_blocked"` or `rag_status == "blocked"`, and MUST never scan `_quarantine/` or `_deferred/`.
2. **Metadata-Only Mode:** For `rag_policy == "metadata_only"`, index only stub title/tags/entities — NEVER extract or embed raw file contents.
3. **Loopback-Only Local Inference (`BND-NET-01`):** Connect exclusively to local inference endpoints on `127.0.0.1` (e.g., local Vulkan `llama-server` embeddings); zero cloud API calls.
4. **Graph Invariant Preservation (`BND-GRAPH-03`):** Write back only flat scalar properties (`rag_status`, `pipeline_stage`, `rank_score`, `embedding_model`, `chunk_count`) to Partition `V` stubs and `_catalog/manifest.jsonl` — never inject illegal `U -> U` or `V -> V` wikilinks.

### Phased Implementation Milestones (v3.2 / v4.0)
- **Phase 2A — Document Extraction & Deterministic Chunking:** Implement `tools/bipartite/workers/rag_chunker.py` consuming `_catalog/manifest.jsonl` where `rag_policy == "rag_eligible"` and `rag_status == "pending"`, emitting normalized chunks to `_catalog/rag/chunks.jsonl` (shielded from Obsidian via `userIgnoreFilters`) and updating `rag_status: "chunked"` + `chunk_count`.
- **Phase 2B — Local Embedding & Vector Store:** Implement `tools/bipartite/workers/rag_embedder.py` calling local `127.0.0.1` embedding server, writing vectors into an isolated local store (`_catalog/rag/vectors.sqlite` or LanceDB), and updating `rag_status: "embedded"`, `embedding_model`, and `pipeline_stage: "indexed"`.
- **Phase 2C — Bipartite Graph Ranking (`rank_score`):** Compute bipartite hub/authority scores across the $U \leftrightarrow V$ graph (combining entity in-degree, daily anchor recency, and domain weight), write flat `rank_score` onto Partition `V` stubs + `00_Archive_Index.base`, and expose local semantic search inside a future HUD tab.

---

## Shared Integration Contract
Both workers remain **strictly opt-in CLI invocations** (`./vanguard worker seaweedfs --target <dir>` / `./vanguard worker rag --target <dir>`) so the core Vanguard v3 archive manipulator never becomes a live daemon or forces infrastructure dependencies onto standalone Obsidian archives.
