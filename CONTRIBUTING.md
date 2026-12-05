# Contributing to TriageCarouselBetaSort

Thank you for contributing to **TriageCarouselBetaSort (Optical Atlas 06 × Vanguard Passive Archive Manipulator)**.

## Development Setup

```bash
git clone https://github.com/thrymspire/TriageCarouselBetaSort.git
cd TriageCarouselBetaSort
uv sync
./vanguard doctor
```

## Non-Negotiable Boundary Rules

Every pull request must preserve all five hard operational contracts in [`contracts/vanguard.contract.json`](contracts/vanguard.contract.json):

1. **`BND-NET-01` (Loopback Only):** Never bind any HTTP server to `0.0.0.0`, `::`, LAN, or public IPs. Enforce `127.0.0.1` / `::1` before socket creation.
2. **`BND-FS-02` (Passive Containment):** Never copy Python manipulator code into hovered archives. Never relax protections blocking system roots, write-protected `obsidian_Main`, or self-hovering.
3. **`BND-GRAPH-03` (Bipartite $U \leftrightarrow V$ & Flat YAML):** Keep Partition `U` (`03_Entities/`) and Partition `V` (`03_Sources/`, `01_Daily/`) strictly bipartite with zero nested YAML dicts in frontmatter.
4. **`BND-STORE-04` (Privacy & Zero-Network Exports):** `_quarantine/`, `_trash/`, and `rag_blocked`/`restricted` items must never appear in Optical Atlas HTML exports, and compiled HTML must make zero external network requests.
5. **`BND-SCALE-05` (Zero-Daemon Future Hooks):** Keep SeaweedFS and RAG hooks strictly inert/opt-in CLI workers.

## UI & Schema Discipline

- Follow the Optical Atlas 06 token palette in [`styles/vanguard-tactile-tokens.css`](styles/vanguard-tactile-tokens.css) and [`docs/UI_SCHEMA.md`](docs/UI_SCHEMA.md).
- If you add or change CSS theme tokens, FSM states, or manifest fields, update the corresponding formal JSON Schema under `schemas/` in the same pull request.

## Required Verification Before Opening a PR

```bash
uv run pytest -v
python3 skills/optical-atlas/scripts/test_build.py -v
node -c tools/bipartite/static/app.js
node -c tools/bipartite/static/carousel.js
uv build
```
