# Repository actions carried into v2

The artifact uses the licensed package components listed below. The owned project patterns were independently adapted; the ZIP contains no copied private source or project records. Do not recreate unrelated infrastructure to mimic a visual pattern.

| Reference | Action in Optical Atlas |
| --- | --- |
| Global Optical Backbone | Rotate and zoom the perspective globe, jump from search to a node, inspect live path highlights, and change layers. The renderer is this artifact's implementation, not the author’s globe code or fiber dataset. |
| Tactile Glass UI | Search capsule and emblem use the actual WebGL-enabled TactileButton and TactileGlassFx components, with native controls as the fallbacks. |
| Glin UI | Live optics GlassToggle, MorphingTabs for views, an actual RippleButton for the lab, and the shared round optical seal. |
| Critical Research | Detach the globe into a focus workbench, manipulate the same scene, and locally save a PNG with visible node labels. |
| Vanguard Foundry | A small cockpit readout that counts real entries, documented links, reviewed items, and saved entries. |
| User's DAG visualizers | Layer filters, documented link inspection, shortest-hop selected-route tracing, and a session-only action ledger. The standalone edition neither calls nor simulates the real workflow services. |
| User's local-first tools | Keep bookmarks, review progress, and visual preferences browser-local; keep the event log in memory only. No upload, telemetry, sign-in, microphone, or outside service. |

## Reuse choices

- Use deep navy at rest. Cyan is the selected signal; violet is a traced route or the globe’s background rim. Don't reserve an action solely for a change of color: keep the selected state, route sequence and status text.
- If the supplied data has no links, hide Trace and the route count or explain that links were not supplied. If the graph is directional, don't report undirected traversal as a workflow dependency; make the edge direction explicit and adapt the route algorithm.
- Compare entries when they actually have comparable summaries or examples. Practice questions, local marks and guided tours suit learning artifacts, not all dashboards.
- Browser local storage is an enhancement, not an export or sync service. Multiple users may view a saved file independently; the optional PNG carries what is visible and selected.
- For graphics failures disable only decoration and animation. The index, search, inspection, tour and comparison must remain useful. Don't import a component whose only contribution is another animated border.
