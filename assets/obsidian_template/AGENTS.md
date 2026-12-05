# Archive Agent Protocol — Obsidian 3D Bipartite Archive (Organized by Vanguard v3)

This archive enforces **διχοτομία (dichotomia)**: strict separation into Partition $U$ (`03_Entities/`, Canonical Hubs & `Archive Manifest.md`) and Partition $V$ (`03_Sources/<Domain>/<MediaClass>/` & `01_Daily/`, Immutable Provenance Stubs & Live Daily Anchors) using **100% flat Obsidian Properties** (zero nested YAML objects).

## Bipartite 3D Graph Invariant
1. Every markdown note declares `graph_partition: U` (`03_Entities/`) or `graph_partition: V` (`03_Sources/`, `01_Daily/`) in flat YAML frontmatter.
2. Edges (`[[wikilinks]]`) are permitted ONLY between `U <-> V`. Never create `U -> U` or `V -> V` wikilinks.
3. Physical archive files live in `02_Files/<Domain>/<MediaClass>/` and are referenced via standard relative Markdown links `[filename](...)` (not wikilinks) so 3D WebGL stays locked at 60 FPS.
4. `03_Entities/Archive Manifest.md` (Partition `U`) links `U -> V` to Source Stubs and Daily Anchors and never creates `U -> U` links.
5. `_quarantine/`, `_deferred/`, `_catalog/`, and `_blobs/` are shielded from Obsidian via `.obsidian/app.json` (`userIgnoreFilters`).
