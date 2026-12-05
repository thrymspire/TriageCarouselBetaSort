---
name: optical-atlas
description: >-
  Universal HTML artifact skill that compiles ANY content (Vanguard archives, JSON,
  Markdown notes, Obsidian folders, CSV/TSV tables, plain text, or custom Python hook
  adapters) into one zero-network standalone .html artifact file (or live 127.0.0.1
  workbench) with uixNinja Tactile Glass cards, traversing cyan-purple glowing edge beams,
  full ribbon bounce pop-outs, live SVG tethers, and a perspective 3D optical globe.
---

# Optical Atlas — Universal HTML Artifact Skill (Interleaved with Vanguard)

Generate a **single self-contained, zero-network `.html` artifact file** from **any Vanguard passive archive or arbitrary content** — or host it locally on `127.0.0.1` to iterate live.

## 1. One-Command Compilation via Vanguard CLI or Standalone Script

From the distributable root:

```bash
# Compile a Vanguard passive archive directly into a zero-network 3D Optical Atlas
./vanguard atlas /path/to/archive output-atlas.html --theme aurora
./vanguard export --target /path/to/archive --mode optical-atlas

# Native Optical Atlas JSON (Greek & Ethics reference demo)
./vanguard atlas skills/optical-atlas/examples/greek-ethics.json greek-atlas.html

# Markdown file or folder of Obsidian notes
./vanguard atlas ./my-notes-folder/ notes-atlas.html --theme violet

# CSV or TSV spreadsheet table
./vanguard atlas ./dataset.csv dataset-atlas.html --view catalog

# Plain text glossary / bullet list (or stdin via '-')
./vanguard atlas ./glossary.txt glossary-atlas.html

# Custom Python content hook adapter
./vanguard atlas ./source.db custom-atlas.html --adapter my_module:extract_context
```

Direct standalone skill script invocation (zero extra dependencies beyond Python 3.11+):

```bash
python3 skills/optical-atlas/scripts/generate.py \
  skills/optical-atlas/examples/greek-ethics.json \
  output-atlas.html
```

## 2. Rich Content Slots Supported Per Card

Every card automatically adapts to supplied content (unused slots stay hidden):
- **Core:** `title`, `subtitle`, `symbol`, `summary`, `meta`, `example`, `tags`, `badges`
- **Structured Data:** `fields` (key-value grid), `metrics` (KPI readout chips)
- **Technical & Workflow:** `code` (syntax block + Copy), `callout` (`note` | `tip` | `important` | `warning`), `checklist` (locally persisted), `resources` (safe HTTPS links)
- **Graph & Hooks:** `links` (declared undirected 3D globe arcs + BFS shortest-path trace), `actions`, `practice`

## 3. Signature Visual & Motion DNA

- **Orbiting Cyan-Purple Edge Glow:** `@property --edge-angle` perimeter beams traverse carousel cards, spotlight cards, popped-out dialogs, tiles, and action ribbons.
- **Full Ribbon Bounce on Pop-Out:** Source-anchored elastic spring launch with staggered pill cascade (`--i`) and live Bezier SVG tether tracking.
- **Shared Round Optical Seal:** `.atlas-seal` mark across header, cards, popups, inspector, and exported snapshots.
- **Zero-Network & Offline-First:** Zero external CDN/network calls; degrades cleanly for reduced motion and non-WebGL browsers.

## 4. Local Live-Reload Workbench (Strictly `127.0.0.1`)

```bash
./vanguard atlas-serve --port 8742
# or directly:
python3 skills/optical-atlas/scripts/serve.py --port 8742
```

## 5. Apply to Any Writable Obsidian Vault (Cyan-Purple UI + Cyclic-Safe 3D Bipartite Sphere)

```bash
./vanguard apply-obsidian /path/to/vault --dry-run
./vanguard apply-obsidian /path/to/vault
```

Then press `Ctrl+P` → **Reload app without saving** inside Obsidian.

## References & Automated Verification

- **Schema & Authoring:** [references/context.md](./references/context.md) · [references/context.schema.json](./references/context.schema.json)
- **Hooks & Adapters:** [references/hooks.md](./references/hooks.md) · [providers/adapters.py](./providers/adapters.py)
- **Visual & Motion Contracts:** [references/interaction.md](./references/interaction.md) · [references/popups.md](./references/popups.md)
- **Verification:** `python3 skills/optical-atlas/scripts/test_build.py -v`
