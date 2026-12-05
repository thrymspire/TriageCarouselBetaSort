# Field Cards, Ribbons & Tethers Contract

- **Node preview (`#nodePeek`):** Passive context tooltip on intentional hover or keyboard focus; dismisses on pointer leave, drag, scroll, Escape, or action trigger.
- **Quick menu (`#quickMenu`):** Triggered via right-click, `Shift+F10`, long-press on touch, or visible **•••** buttons. Supports arrow keys, Home/End, Escape, and focus return.
- **Spotlight entry card (`#entryCard`):** Source-anchored modal dialog on desktop (`>=760px`) and bottom sheet on mobile (`<=530px`) with a non-wrapping, single-row suspended action ribbon (`#cardActions`) and full elastic ribbon bounce choreography.
- **Live SVG tether threads (`#bodyThread`, `#popupThread`):** Cubic Bezier cyan-violet optical threads connecting the active source element to its open popup/card or selected globe node to its inspector. Threads continuously re-anchor during card spring bounces, camera rotations, resize, and scroll, and vanish cleanly when endpoints overlap or leave the viewport.
- **Study deck (`#studyDeck`):** Interactive tap-to-reveal flashcard modal fed by the current Index filter, with arrow-key stepping, shuffle, and review marking.
