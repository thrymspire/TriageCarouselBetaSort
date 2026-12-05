# System Architecture & Bipartite Dataflow

<p align="center">
  <img src="assets/architecture-schema.svg" alt="TriageCarouselBetaSort System Architecture Schema" width="100%" />
</p>

---

## 1. Architectural Pillars

`TriageCarouselBetaSort` is structured around four strict architectural guarantees:

1. **Passive Containment (`BND-FS-02`):** The tool directory (`TriageCarouselBetaSort/`) remains completely separate from any target archive directory. Hovering bootstraps only Obsidian configuration assets (`.obsidian/`, `99_Templates/`, `00_Archive_Index.base`), leaving **zero** Python executables or scripts inside the organized archive.
2. **Sovereign Loopback Execution (`BND-NET-01`):** Both the Vanguard Triage HUD (`tools/bipartite/hud.py`) and the Optical Atlas live workbench (`skills/optical-atlas/scripts/serve.py`) validate bind addresses prior to socket creation and refuse non-loopback hosts (`0.0.0.0`, `::`, LAN, public IPs) with exit code `2`.
3. **Deterministic Content-Addressed Provenance (`BND-STORE-04`):** Every approved file is stream-hashed with `SHA-256`, stripped of EXIF GPS coordinates, placed collision-safely under `02_Files/<Domain>/<MediaClass>/`, paired with a `< 64 KB` flat-property Partition `V` Markdown stub under `03_Sources/`, and indexed in `_catalog/manifest.jsonl`.
4. **Interleaved Universal Zero-Network Compiler:** `tools/bipartite/atlas.py` dynamically loads the bundled `skills/optical-atlas/` compiler to transform any Vanguard archive (strictly filtering out `_quarantine/`, `_trash/`, and `rag_blocked` items) into a self-contained single-file 3D Optical Globe `.html` artifact with zero external network calls.

---

## 2. Strict Bipartite $U \leftrightarrow V$ Ontology (`BND-GRAPH-03`)

<p align="center">
  <img src="assets/bipartite-sphere-schema.svg" alt="Strict Bipartite U-V Ontology and Mediation Schema" width="100%" />
</p>

Traditional flat note vaults rapidly collapse into unreadable 3D force-directed "hairballs" when entities link directly to entities ($U \to U$) or sources link directly to sources ($V \to V$). Vanguard enforces **dichotomia** — a strict bipartite graph $G = (U, V, E)$ where every edge connects an evidence/temporal leaf ($V$) to a canonical synthesis hub ($U$):

| Partition | Directory | Required Flat Frontmatter | 3D Globe Color | Ontological Role |
| :---: | :--- | :--- | :---: | :--- |
| **$U$** | `03_Entities/` | `type: entity`, `graph_partition: U` | `#DC2626` Crimson | Canonical synthesis hubs (`Archive Manifest.md`, domains, concepts, projects) |
| **$V$ (Sources)** | `03_Sources/<Domain>/<MediaClass>/` | `type: source`, `graph_partition: V` | `#3DFAFF` Cyan | Lightweight (`< 64 KB`) evidence stubs linking bit-exact files to Partition $U$ |
| **$V$ (Daily)** | `01_Daily/YYYY-MM-DD.md` | `type: source`, `graph_partition: V`, `source_kind: daily` | `#FFD46D` Gold | Temporal execution anchors linking daily sessions to active entities |

### Automatic $U \to U$ Remediation (`tools/bipartite/fix_uu.py`)
When `bipartite audit` detects an illegal direct wikilink `Entity A → Entity B`, `bipartite fix-uu` automatically synthesizes a mediated Partition $V$ bridge note (`03_Sources/MED_<A>__<B>.md`) linking to both `[[Entity A]]` and `[[Entity B]]`, preserving semantic traceability while maintaining mathematically clean concentric 3D shells.

---

## 3. Target Archive Directory Topology

After `./vanguard hover`, triage, and `./vanguard finalize`, a hovered archive conforms cleanly to this standalone Obsidian vault structure:

```text
<target-archive>/
├── .obsidian/                          # Bootstrapped 3D Bipartite Sphere & Optical Atlas UI CSS
│   ├── graph.json                      # 2D bipartite color groups (U=#DC2626, V=#3DFAFF, Daily=#FFD46D)
│   ├── plugins/3d-graph-new/           # Cyclic-safe Three.js concentric 3D bipartite sphere plugin
│   └── snippets/optical-atlas-ui.css   # Cyan-violet Optical Atlas Obsidian theme snippet
├── 00_Archive_Index.base               # Native Obsidian Bases database view over flat YAML properties
├── 01_Daily/
│   └── YYYY-MM-DD.md                   # Partition V Live Daily Anchor
├── 02_Files/
│   └── <Domain>/<MediaClass>/          # Bit-exact SHA-256 verified organized files
├── 03_Entities/
│   ├── Archive Manifest.md             # Partition U master hub linking domains & archive telemetry
│   └── <Entity>.md                     # Partition U canonical hubs
├── 03_Sources/
│   └── <Domain>/<MediaClass>/<stem>.md # Partition V lightweight (<64 KB) flat-property stubs
├── 99_Templates/                       # Daily Anchor (V), Entity (U), Mediation Record (V), Source Stub (V)
├── _catalog/                           # Ignored by Obsidian (userIgnoreFilters)
│   ├── manifest.jsonl                  # Machine-readable catalog + BND-SCALE-05 future worker hooks
│   ├── staging_queue.json              # Active non-destructive triage staging state
│   ├── pickup_checkpoint.json          # Zero-hover resume state (Save Position)
│   └── sessions/                       # Timestamped finalize & export audit receipts
├── _quarantine/                        # Uncompressed sensitive files (excluded from Graph, Manifest, Atlas, RAG)
├── _deferred/                          # Snoozed/held files (restorable to queue)
└── _trash/                             # Non-destructively staged deletions (undoable via Z)
```

---

## 4. Zero-Network Optical Atlas Compilation Pipeline

```mermaid
flowchart LR
    SRC["Input Source\n(Vanguard Archive | JSON | MD/Folder | CSV/TSV | TXT | Adapter)"] --> ADP["providers/adapters.py\nor tools/bipartite/atlas.py"]
    ADP --> PRIV["Privacy Filter Gate\n(Strip _quarantine, _trash,\nrag_blocked, restricted)"]
    PRIV --> VAL["Schema Validation\n(schemas/optical-atlas.schema.json)"]
    VAL --> COMP["scripts/build.py\n(Inline CSS, JS, Shell, Escaped JSON)"]
    COMP --> OUT["Single Zero-Network .html\n(3D Globe + Study Deck + BFS Trace\n+ 5 Themes + Offline Fallback)"]
```

- **Data Escaping Security:** Context JSON is safely serialized and HTML-escaped inside the compiled document (`test_quotes_and_markup_remain_escaped_data`).
- **Self-Contained Runtime:** All CSS (`tokens.css`, `base.css`, `cards.css`, `stage.css`, `motion.css`, `upstream.css`) and JS (`upstream.js`, `atlas.js`, `cards.js`, `network.js`, `tethers.js`, `hooks.js`) are embedded inline — zero external network traffic when opened in any browser.
