## Summary

<!-- Briefly describe the change and its technical scope. -->

## Operational Boundary Contract Checklist

- [ ] **`BND-NET-01`:** All HTTP servers bind strictly to `127.0.0.1` or `::1` (no `0.0.0.0` / LAN binds).
- [ ] **`BND-FS-02`:** Zero manipulator Python code is written into target archives; protected paths remain blocked.
- [ ] **`BND-GRAPH-03`:** Strict bipartite `U <-> V` separation and flat Obsidian YAML Properties preserved.
- [ ] **`BND-STORE-04`:** `_quarantine/`, `_trash/`, and `rag_blocked` items remain excluded from Optical Atlas exports; compiled HTML makes zero external network calls.
- [ ] **`BND-SCALE-05`:** Any scaling hooks remain opt-in/inert (zero background daemons).
- [ ] **Schemas & UI Tokens:** Relevant `schemas/*.json` and `docs/` updated if behavior/tokens changed.

## Verification

- [ ] `uv run pytest -v` (25+ passed)
- [ ] `python3 skills/optical-atlas/scripts/test_build.py -v` (7+ passed)
- [ ] `node -c tools/bipartite/static/app.js && node -c tools/bipartite/static/carousel.js`
- [ ] `uv build`
