# TriageCarouselBetaSort — Final Release (`v1.0.0`)

**Optical Atlas 06 × Vanguard Passive Archive Manipulator** — a complete, self-contained, local-first distributable combining the **Timed 4-Way Rotating Triage Carousel**, **Optical Atlas 06 Main Theme & Embedded 3D Optical Globe**, **Zero-Network Standalone HTML Artifact Compiler**, and **Obsidian 3D Bipartite Sphere Pack**.

---

## Release Highlights

1. **Timed 4-Way Rotating Triage Carousel & Passive Archive Manipulator**
   - Hover passively over any local archive directory on disk without leaving tool code behind (`./vanguard hover <dir> --stage --port 8088`).
   - Swipe/rotate through staged files with deterministic 4-way actions (`→ Commit / Organize`, `← Defer / Snooze`, `↑ Promote → SoT`, `↓ Drop → _trash/`), full Undo (`Z`), Save-Position & Zero-Hover Pickup (`S` / `./vanguard resume`), and uncompressed Sensitive Quarantine (`_quarantine/`, never zipped).
   - Organizes files into `02_Files/<Domain>/<MediaClass>/` with SHA-256 verification, flat-property Partition `V` stubs in `03_Sources/`, Partition `U` hubs + `03_Entities/Archive Manifest.md`, and today's Live Daily note (`01_Daily/YYYY-MM-DD.md`).
2. **Optical Atlas 06 Main Theme & Embedded 3D Optical Globe**
   - Deep `#020617` navy atmospheric canvas with 5 live switchable palettes (`Aurora`, `Abyss`, `Arctic`, `Ocean`, `Violet`), concentric `.atlas-seal` marks, 5-layer optical glass surfaces, orbiting `@property --edge-angle` cyan-violet perimeter beams, elastic ribbon bounce pop-outs, and dual-layer glowing SVG tethers.
   - Built-in **`◎ 3D Optical Globe`** tab renders your hovered archive's real bipartite `U <-> V` sphere live inside the HUD (quarantine & restricted items always excluded).
3. **Universal Zero-Network HTML Artifact Compiler & Obsidian 3D Pack**
   - `./vanguard atlas <source-or-archive> [out.html]` compiles any Vanguard archive **or** any JSON, Markdown, folder of `.md` notes, CSV/TSV, plain text, or custom Python adapter into one standalone offline `.html` file.
   - Upgraded cyclic-safe Three.js concentric bipartite sphere (`3d-graph-new`) + `optical-atlas-ui.css` bundled into `assets/obsidian_template/` and deployable to any writable Obsidian vault via `./vanguard apply-obsidian <vault>`.

---

## Quickstart

```bash
# 1. Sync environment once inside TriageCarouselBetaSort/
uv sync
./vanguard doctor

# 2. Launch the Optical Atlas × Vanguard 4-Way Triage Carousel HUD (127.0.0.1 ONLY)
./vanguard hud --port 8088

# Or hover & auto-stage a specific archive directory directly:
./vanguard hover /path/to/archive --stage --port 8088

# Resume your last saved card without re-hovering:
./vanguard resume
```

### Universal Optical Atlas & Export Commands

```bash
# Compile a Vanguard archive into a zero-network standalone 3D Optical Atlas HTML
./vanguard atlas /path/to/archive archive-atlas.html --theme aurora
./vanguard export --target /path/to/archive --mode optical-atlas

# Compile arbitrary JSON / Markdown / Obsidian folder / CSV / TSV / plain text
./vanguard atlas skills/optical-atlas/examples/greek-ethics.json greek-ethics-atlas.html

# Launch Optical Atlas standalone live-reload workbench (127.0.0.1 ONLY)
./vanguard atlas-serve --port 8742

# Finalize archive (Manifest + Live Daily + Boundary Verification) & export hooks
./vanguard finalize --target /path/to/archive --prune-empty
./vanguard verify --target /path/to/archive
./vanguard export --target /path/to/archive --mode seaweedfs
./vanguard export --target /path/to/archive --mode bundle --include-files

# Apply Optical Atlas Cyan-Purple UI & 3D Bipartite Sphere to any writable Obsidian vault
./vanguard apply-obsidian /path/to/vault --dry-run
./vanguard apply-obsidian /path/to/vault
```

---

## Hard Operational Contracts
- **Strict Loopback Isolation (`BND-NET-01`):** Every server binds exclusively to `127.0.0.1` or `::1` and refuses `0.0.0.0`, LAN, or public IPs.
- **Passive Containment (`BND-FS-02`):** Zero tool code is copied into target archives; system roots and protected vaults are blocked.
- **Bipartite Invariant (`BND-GRAPH-03`):** Strict `U <-> V` separation with flat Obsidian YAML Properties.
- **Privacy & Zero-Network Exports (`BND-STORE-04`):** `_quarantine/`, `_trash/`, and `rag_blocked` / `restricted` files never enter Optical Atlas HTML exports, and compiled HTML makes zero external network calls.
- **Future Workers (`BND-SCALE-05`):** Inert SeaweedFS bucket keys and RAG/ranking hooks are stamped in `_catalog/manifest.jsonl` (`docs/FUTURE_FEATURES_PLAN.md`).

---

## Verification

```bash
uv run pytest -v
python3 skills/optical-atlas/scripts/test_build.py -v
```
