# Optical & Animation Contract

## Visual Hierarchy
- **Cyan (`#22D3EE`) is the active signal; violet (`#A478FF`) is the atmosphere; navy (`#020617`) rests.**
- Keep body prose crisp and outside shader surfaces. Reserve optical refraction, chromatic dispersion, and specular sheen for interactive surfaces (stage lens, index tiles, spotlight hero, action ribbons).
- Keep the shared round cyan-violet `.atlas-seal` mark at the top-left of every card, popup, inspector, workbench panel, metric, and exported PNG.

## Tactile Glass & Ribbon Bounce Motion
1. **3D Pointer Tilt & Specular Sheen:** Hovering over Index tiles smoothly tilts them in 3D perspective (`rotateX`/`rotateY`) while tracking a cursor specular radial lens (`--px`/`--py`).
2. **Source-Anchored Elastic Card Pop-Out:** Clicking a tile or globe node launches `#entryCard` directly from its source viewport coordinates using a multi-stage damped spring (`scale(1.042)` overshoot → `scale(0.991)` recoil → `scale(1.005)` → settle).
3. **Full Ribbon Bounce:** Immediately trailing the card launch (~75ms follow-through), the suspended `#cardActions` capsule springs outward with horizontal/vertical overshoot, individual staggered pill pops (`--i` 40ms cascade), and a traveling cyan-violet specular sweep. Closing tucks the ribbon inward before pulling the card back to its origin.
4. **Globe Node & Tile Ribbons:** Selecting a globe node pops `#nodeRibbon` outward with elastic bounce; hovering an Index tile springs `.tile-ribbon` from the card edge; clicking ribbon buttons emits an optical shockwave ring.
5. **Reduced Motion & Offline Safety:** `prefers-reduced-motion: reduce` and the manual toggle disable all spring overshoots, tilts, shockwaves, and WebGL motion while keeping layout, SVG threads, and controls fully usable offline.
