# Context Contract

See [context.schema.json](./context.schema.json) for the machine-readable schema and [examples/greek-ethics.json](../examples/greek-ethics.json) for the base reference dataset.

## Core Fields (Required)
- **`id`**: Stable lowercase slug naming the browser-local review store (`optical-atlas:<id>`).
- **`title`** / **`description`**: Artifact heading and concise overview.
- **`groups`**: Non-empty topic layers (`id`, `label`). Reserve `all` for the aggregate filter.
- **`entries`**: Up to 250 entries, each with `id`, `group`, `title`, compact `symbol` (≤ 12 chars), and `summary`.
- **`practice`**: Optional quiz items (`[]` cleanly hides the Practice tab).

## Extensible Scaling Fields (Optional)
- **`defaultView`**: `"atlas"` (default) or `"catalog"` for linear index-first topics.
- **`theme`**: Default palette (`"aurora"`, `"abyss"`, `"arctic"`, `"ocean"`, or `"violet"`).
- **`capabilities`**: Toggle optional views/tools (e.g. `{"globe": false}` for purely card-based datasets).
- **`hooks`**: Domain metadata object forwarded to backend providers and `window.OpticalAtlasHooks`.
- **Per-entry `badges`**: Short pill labels displayed on tiles, inspector, and spotlight cards.
- **Per-entry `fields`**: Flat key-value dictionary rendered as a responsive metadata grid inside the inspector and spotlight card (e.g., `{"Domain": "Normative", "Origin": "Greek"}`).
- **Per-entry `actions`**: Custom domain ribbon actions (`[{"id": "flag", "label": "Flag"}]`) automatically added to the entry's bouncy card ribbon and dispatched through `OpticalAtlasHooks.dispatchAction`.
