# Backend & Client Hook Architecture

Optical Atlas separates its tactile glass UI from its content source so the exact same skill scales from the Greek & Ethics demo to any future domain without rewriting frontend code.

## 1. Python Backend Provider Hooks (`providers/base.py`)

Subclass `ContentProvider` to connect any local data source (Obsidian notes, SQLite/JSON indexes, research corpora, or live agent workflows):

```python
from providers.base import ContentProvider

class MyDomainProvider(ContentProvider):
    def list_contexts(self):
        return [{"id": "my-topic", "title": "My Topic", "entries": 12}]

    def get_context(self, context_id=None):
        return { ... }  # Conforms to references/context.schema.json

    def on_action(self, event):
        # Receives {"contextId", "action", "entryId", "extra", "timestamp"}
        return super().on_action(event)
```

Launch with:

```bash
python3 scripts/serve.py --provider my_pkg.provider:MyDomainProvider --port 8742
```

## 2. Localhost REST Hook Endpoints (`127.0.0.1` Only)

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/` | `GET` | Live-compiled workbench (`?context=<id>`) |
| `/api/health` | `GET` | Server health, active provider, strict loopback host |
| `/api/contexts` | `GET` | List available contexts from provider |
| `/api/context` | `GET` | Fetch validated context JSON (`?id=<id>`) |
| `/api/context` | `POST` | Validate and hot-load a new context JSON in memory |
| `/api/hooks/action` | `POST` | Receive card/ribbon interaction events from the UI |
| `/api/hooks/actions` | `GET` | Inspect recent recorded action events |
| `/api/export` | `GET` | Compile and download a 100% standalone offline `.html` artifact |
| `/api/events` | `GET` | Dev-only SSE live-reload stream when `assets/` or JSON change |

## 3. Client-Side Runtime Hooks (`window.OpticalAtlasHooks`)

```js
// Add a custom pill button to every spotlight card ribbon (automatically inherits ribbon bounce!)
window.OpticalAtlasHooks.registerAction({
  id: "copy-md",
  label: "Copy Markdown",
  scope: "card",
  onClick: (entry, { toast }) => {
    navigator.clipboard?.writeText(`## ${entry.title}\n\n${entry.summary}`);
    toast("Copied Markdown");
  }
});

// Inject a custom DOM block inside spotlight cards
window.OpticalAtlasHooks.registerCardSection((entry, { el }) => {
  if (!entry.tags?.length) return null;
  const p = el("p", "Tags: " + entry.tags.join(", "), "muted");
  return p;
});

// Listen to UI lifecycle events
window.OpticalAtlasHooks.on("card:open", ({ entry }) => {
  console.log("Opened card:", entry.id);
});
```
