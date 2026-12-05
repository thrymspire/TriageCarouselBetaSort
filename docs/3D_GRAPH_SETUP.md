# Obsidian 3D Spherical Globe Setup Guide

Obsidian's native Graph View (pre-configured in `.obsidian/graph.json`) is strictly 2D force-directed. Follow these steps after opening this folder as an Obsidian vault to render the rotating 3D spherical bipartite globe.

## 1. Install the 3D Graph Community Plugin
1. Open **Settings → Community plugins** and turn off **Restricted mode**.
2. Click **Browse**, search for **3D Graph** (`obsidian-3d-graph`, powered by `3d-force-graph` / Three.js).
3. Click **Install**, then **Enable**.

## 2. Configure Spherical Shell Geometry
1. Open the command palette (`Ctrl/Cmd + P`) and run **`3D Graph: Open 3D Graph`**.
2. In the 3D Graph viewport settings panel:
   - **DAG / Force Mode:** Select **Spherical / Radial** (`radialout` / `radialin` or radial force mode, depending on plugin version) so high-degree `type: entity` hubs anchor one concentric shell while `type: source` leaves orbit the opposing shell.
   - **Auto-Rotate / Orbit Controls:** Enable **Auto-Rotate** for continuous slow globe rotation while retaining click-drag orbit and zoom.
   - **Link Directional Particles:** Set to **2–4** particles per edge so provenance visibly streams from Partition $V$ (Sources & Daily anchors) $\to$ Partition $U$ (Canonical Entities).
   - **Filter / Search Query (optional):** Exclude staging and tooling folders so only bipartite nodes render:
     ```text
     -path:00_Inbox -path:99_Templates -path:docs -path:schemas -path:tools -path:tests
     ```

## 3. Configure Bipartite Color Groups
Add the following three groups inside the **3D Graph → Groups** panel (identical to `.obsidian/graph.json`):

| Group | Query | Color Name | Hex | Ontological Role |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `path:03_Entities` (or `[type:entity]`) | Crimson / Red | `#DC2626` | Partition $U$ — Canonical Synthesis |
| 2 | `path:03_Sources` (or `[type:source]`) | Slate / Steel | `#64748B` | Partition $V$ — SeaweedFS Evidence Stubs |
| 3 | `path:01_Daily` | Amber / Gold | `#D97706` | Partition $V$ — Temporal Execution Anchors |

## 4. Performance Tuning for 5,000+ Nodes
- Keep files in `03_Sources/` as lightweight metadata stubs (`< 64 KB`) pointing to SeaweedFS via `sha256` and `bucket_key`.
- Run `uv run bipartite audit` before large visual refreshes to verify zero illegal `U -> U` or `V -> V` hairball edges exist.
