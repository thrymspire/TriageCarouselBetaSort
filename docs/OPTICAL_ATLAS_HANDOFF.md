# Optical Atlas | Project handoff

## Original goal

Create a reusable skill that turns the subject and context of the current task into a working standalone HTML artifact. Use the Greek alphabet and introductory ethics terminology as the first use case. Draw on Global Optical Backbone, Tactile Glass UI, Glin UI, and relevant patterns from Jeremiah’s projects. The actual prompts and replies are in [CONVERSATION.md](CONVERSATION.md).

## What each release added

| Release | Main change |
| --- | --- |
| **v1** | Reusable skill, context JSON schema and generator. Offline Greek & Ethics demo with 24 Greek letters, 12 ethics terms, eight practice questions, a projected globe, search, layers, details, and local review progress. |
| **v2** | Cyan-violet direction, perspective globe and fly-to, route tracing, guided tours, comparisons, bookmarks, Optics Lab, a detachable globe workbench, PNG export, readouts and a session-only log. |
| **v3** | Hover previews, touch/keyboard-accessible action menus, spotlight panels, mobile bottom sheets, interactive index cards and a study deck. |
| **v4** | Shared round optical seal across cards, popups, inspector, panels, study cards and exported globe snapshots. |
| **v5** | Working card and node ribbons, source-anchored opening and reverse closing, and SVG threads connecting overlays to their origin and the selected globe node to its inspector. |

## Design decisions worth keeping

- **Cyan is the signal; violet is the atmosphere.** Use `#020617` navy at rest, `#22D3EE` cyan for activity and violet for the atmosphere and traced routes. Highlight selected connections without flooding text with glow.
- **The round seal is the signature.** Keep it at the top-left of every card, popup, inspector and workbench panel. Use the shared CSS mark, not a new graphics canvas per card.
- **Ribbons are working controls.** Save, review, trace and compare the entry they belong to. Keep touch actions visible and keyboard access predictable; return focus to the origin on close.
- **Separate graph facts from visual threads.** Graph edges represent only declared relationships. Orbital position is not evidence of a connection. A UI thread links a card to its source or a node to its inspector, and disappears when endpoints overlap or are off-screen.
- **Portable and local-first.** The file needs no CDN. The index and card functions work without WebGL. Reduced motion preserves static cues and actions. Browser-local review and bookmarks do not sync. The event log stays in memory, and no browser profile state is included in this export.

## Implementation and provenance

The [Tactile Glass UI kit](https://github.com/uixninja/tactile-glass-ui) and [Glin UI](https://github.com/glincker/glinui) supply selected real components, not their entire catalogs. See `assets/NOTICES.txt` inside the skill. [Global Optical Backbone](https://uixninja.com/global-optical-backbone/) inspired the spatial interactions; this is a separate implementation, not a copy of the original globe or its fiber dataset. The detachable workbench and cockpit readouts adapted patterns from [Critical Research](https://github.com/thrymspire/criticalResearch) and [Vanguard Foundry](https://github.com/thrymspire/vanguard_foundry), while DAG projects informed layer and path controls. No private project records or outside service calls were built into the released HTML.

## Continue or regenerate

1. Open [the v5 skill](source/optical-atlas-v5/SKILL.md). Review its schema, context guide, action map and popup contract.
2. Use `references/context.schema.json` and `examples/greek-ethics.json` inside that skill folder to prepare a new task’s context. Stable entry IDs let revisions share local review progress where browser storage permits. Use the index-first default for linear content.
3. From the export root, render the new artifact with:

   ```sh
   python3 source/optical-atlas-v5/scripts/build.py context.json new-artifact.html
   ```

4. The shipped bundle needs no npm to generate HTML. The pinned npm adapter is only for changing upstream React components. For testing, see [QA](qa/README.md).
5. Try one real entry end to end on desktop and mobile widths: open a card, use the ribbon, verify thread re-anchoring and close behavior, then check reduced motion and the offline/no-WebGL path.

**Status at export:** v5 is the latest delivered release. No hosting, installation into a separate setup, external synchronization, or repository edits were performed as part of this export.
