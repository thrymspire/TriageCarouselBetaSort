# Code UI Schema — Optical Atlas 06 × Vanguard Tactile Glass System

> **Visual Philosophy:** *"Cyan is the active signal; violet is the optical atmosphere; navy rests."*
> **Authoritative Token Files:** [`styles/vanguard-tactile-tokens.css`](../styles/vanguard-tactile-tokens.css) · [`skills/optical-atlas/assets/styles/tokens.css`](../skills/optical-atlas/assets/styles/tokens.css)
> **Machine-Readable Schema & Instance:** [`schemas/ui-theme-tokens.schema.json`](../schemas/ui-theme-tokens.schema.json) · [`schemas/ui-theme-tokens.json`](../schemas/ui-theme-tokens.json)

---

## 1. 5 Live Switchable Optical Atlas Palettes

Switched live via `<body data-theme="aurora|abyss|arctic|ocean|violet">` in the HUD (`#hud-theme-select`) or via `--theme` when compiling zero-network HTML artifacts (`./vanguard atlas ... --theme <palette>`):

| Theme | `--bg` (Canvas) | `--surface` | `--surface-elevated` | `--a` (Signal) | `--b` (Atmosphere) | `--c` (Highlight) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`aurora`** *(Default)* | `#020617` | `#0e122d` | `#141b40` | `#22d3ee` | `#a77bff` | `#f05ac8` |
| **`abyss`** | `#020812` | `#071b24` | `#0c2734` | `#3cc2c4` | `#1aa77a` | `#84e1d9` |
| **`arctic`** | `#020b18` | `#081b37` | `#0e284e` | `#7ee6ff` | `#9793ff` | `#c9a6ff` |
| **`ocean`** | `#050718` | `#121532` | `#1a1f47` | `#3fd8e8` | `#8b3dff` | `#ff4fd8` |
| **`violet`** | `#0a0418` | `#1d1033` | `#281645` | `#e2a6ff` | `#7a1fff` | `#f05ac8` |

### Semantic Status & Bipartite Graph Tokens

| Token / Alias | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--text` / `--vg-text-primary` | `#f2f7ff` | Primary high-contrast body & headings |
| `--muted` / `--vg-text-secondary` | `#b8c7e4` | Secondary labels, captions, metadata |
| `--vg-hyper-mint` | `#34f5c5` | `RIGHT` Organize / Approve / Verified check |
| `--vg-bio-cyan` / `--a` | `#22d3ee` | `UP` Promote → SoT / Active signal / Loopback lock |
| `--vg-amber` | `#fbbf24` | `LEFT` Defer / Snooze / Holding Queue warning |
| `--vg-crimson` | `#f43f5e` | `DOWN` Drop → `_trash/` / Sensitive Quarantine alert |
| `--vg-warp-purple` / `--b` | `#a478ff` | Inspect-locked state / Private Local-Only / Traced routes |
| **Partition `U` (Entities)** | `#DC2626` | Canonical synthesis hubs (`03_Entities/`) in 2D/3D Graph |
| **Partition `V` (Sources)** | `#3DFAFF` | Flat-property evidence stubs (`03_Sources/`) |
| **Partition `V` (Daily)** | `#FFD46D` | Temporal Live Daily Anchors (`01_Daily/`) |

---

## 2. 5-Layer Optical Glass Surface Physics & Spring Motion

Every panel (`.glass-panel`, `.glass-card`) implements 5-layer optical glass physics:
1. **Deep Navy Rest Canvas:** `--bg` (`#020617`) so atmospheric glows never wash out text legibility.
2. **Translucent Directional Specular Gradient (`--glass-bg`):** `148deg` sheen blended with `color-mix(in srgb, var(--surface) 92%, transparent)`.
3. **Crystal Backdrop Refraction (`--vg-blur-crystal`):** `blur(18px) saturate(145%)`.
4. **Beveled Specular Inset & Ambient Depth (`--glass-shadow`):** Top `1px` bright ice bevel (`rgba(232,248,255,0.24)`), bottom dark inner rim (`rgba(12,6,36,0.65)`), and deep drop shadow.
5. **Active Cyan-Violet Perimeter Glow (`--glass-shadow-hover` + `@property --edge-angle`):** Traversing cyan-violet perimeter edge beam on active cards, pop-outs, and action ribbons.

### Tactile Easing Curves & 4px Grid

| Token | Curve / Value | UI Behavior |
| :--- | :--- | :--- |
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Fast decelerating stage/card entry |
| `--ease-spring` | `cubic-bezier(0.22, 1.38, 0.36, 1)` | Tactile press/release spring overshoot |
| `--ease-bounce-ribbon` | `cubic-bezier(0.34, 1.56, 0.44, 1)` | Source-anchored elastic pop-out with staggered pill index `--i` |
| `--ease-tuck` | `cubic-bezier(0.55, 0.04, 0.78, 0.22)` | Reverse-closing tuck returning focus to origin element |
| Spacing Grid | `4px` base (`--space-1`..`--space-6`: `4..24px`) | Uniform rhythm across telemetry bar, compass, and spectrum controls |
| Corner Radii | `14px` (`sm`), `18px` (`md`), `22px` (`lg`), `999px` (`pill`) | Consistent nesting curvature between cards, chips, and pills |

---

## 3. Signature UI Primitives

1. **Shared Round Optical Seal (`.atlas-seal`):** Concentric pure-CSS emblem rendered top-left on headers, metric cards, popups, inspectors, and exported globe snapshots (no duplicate per-card canvases).
2. **Dual-Layer Glowing Bezier SVG Tethers (`#atlas-tether-layer.optical-thread`):** Dynamically connects popped-out overlays to their trigger element and selected 3D globe nodes to the inspector panel. Automatically hides when endpoints overlap or scroll off-screen; kept strictly separate from declared graph edges.
3. **9-Tab Segmented Workspace Navigation (`#media-tabs`):**
   - `⚡ Triage Deck` · `◎ 3D Optical Globe` · `All Organized` · `PDFs` · `Photos` · `HTML` · `Docs & Code` · `Entities & Manifest (U)` · `Guide, Contracts & Optical Atlas`

---

## 4. 4-Way Rotating Triage Carousel UI & FSM Schema

<p align="center">
  <img src="assets/triage-fsm-schema.svg" alt="4-Way Rotating Triage Carousel FSM Schema" width="100%" />
</p>

Defined formally in [`schemas/triage-carousel-fsm.schema.json`](../schemas/triage-carousel-fsm.schema.json) and implemented in [`tools/bipartite/static/useTriageCarousel.ts`](../tools/bipartite/static/useTriageCarousel.ts) & [`carousel.js`](../tools/bipartite/static/carousel.js):

### Pointer Disambiguation & Gesture Physics

| Parameter | Default | Purpose |
| :--- | :---: | :--- |
| `durationMs` | `4000 ms` | Auto-rotate countdown per active card (toggleable via `⏱ Auto 4s` pill) |
| `hoverGraceMs` | `400 ms` | Debounce grace window before releasing hover inspect lock |
| `tapMaxMovePx` / `tapMaxDurationMs` | `10 px` / `250 ms` | Short stationary tap toggles `INSPECT_LOCKED` (pauses countdown & morphs compass labels into `inspectLabel`) |
| `axisLockThresholdPx` | `18 px` | Pointer travel required to lock onto a single cardinal drag axis (`UP`, `DOWN`, `LEFT`, `RIGHT`) |
| `commitDistancePx` | `80 px` | Displacement threshold required to commit swipe on pointer release |
| `commitVelocityPxPerMs` | `0.5 px/ms` | Flick velocity threshold allowing fast short-distance commits |
| `commitTransitionMs` | `180 ms` | Elastic card exit animation duration before advancing ring buffer |
| `maxDeferHops` | `2` | After 2 timeouts/defers, card automatically routes to `Holding Queue` to eliminate infinite spin-loops |
| `prefetchCount` | `2` | Pre-renders `N+1` and `N+2` cards off-stage for zero-jank rotation (`touch-action: none` on arena) |

### Full-Spectrum 6-Axis Radio Decision Panel (`tools/bipartite/triage.py`)

Alongside the 4-way compass, the right-hand workspace renders live radio controls and a real-time flat YAML frontmatter preview across 6 orthogonal axes:
1. **Sensitivity:** `public` · `internal` · `private` · `pii_financial` · `strictly_confidential`
2. **Disposition:** `approve_ingest` (`→`) · `quarantine_sensitive` (`←`) · `defer_hold` (`↑`) · `stage_trash` (`↓`)
3. **Partition Role:** `v_source_stub` · `v_decision_record` · `v_daily_log` · `u_entity`
4. **Retention / SeaweedFS Hook:** `seaweedfs_immutable` · `local_only_no_sync` · `ephemeral_staging` · `purge_candidate`
5. **RAG Policy Hook:** `rag_eligible` · `metadata_only` · `rag_blocked`
6. **Target Folder Domain:** `research` · `engineering` · `operations` · `personal` · `finance_legal` · `creative_media`

**One-Click Presets:** `safe_research` · `sensitive_quarantine` · `private_local_only` · `daily_anchor`.

---

## 5. Accessibility & Graceful Degradation Contracts

- **Full Keyboard Parity:** `ArrowRight`/`D` (Organize), `ArrowLeft`/`A` (Defer), `ArrowUp`/`W` (Promote SoT), `ArrowDown`/`X` (Trash), `Space` (Toggle Inspect Lock), `Z` (Full Undo), `S` (Save Pickup Checkpoint).
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Disables orbiting `--edge-angle` rotations and spring overshoots while preserving high-contrast static borders, compass highlights, and focus restoration.
- **No-WebGL / Offline Fallback:** Compiled Optical Atlas artifacts detect missing WebGL and fall back cleanly to the interactive `catalog` card index, study deck, and filterable table with zero external network dependencies.
