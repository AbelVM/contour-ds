# Overlays

Section `overlays` — marker `12`, position 13 of 28 in the guide.
Generated from `index.html`; prose quoted, counts from the inventory, no URL (the project is
private until v1.0). See `index.json` for the whole set and the shared statement.

## What the guide says

Dialogs for decisions that need focus, sheets and drawers for drill-down, popovers and tooltips for interest, a command shell for the whole system, and the live region that announces toasts.

Equivalent contour-* elements are catalogued in §22.

A dialog for the decision that needs focus, and the scrim that dims the page behind it.

The route and its isolines will be written to a single .geojson file that opens directly in QGIS, ArcGIS or Turf.

The dim behind an open layer. The base scrim pins to the viewport; the inline variant dims its nearest positioned ancestor, so a stage can hold it.

Content behind the scrim.

Drill-down without losing context: a sheet, a drawer, and the side sheet that pins to the viewport edge.

The classic map-tool panel: a scrollable body, a fixed footer, and a grip that collapses it on small screens.

Walking instinct lab

A drill-down that slides over the content without losing it. Pinned to the viewport in an app; inline here, so it can be read next to the thing it describes.

Why this route

Crossing at the canal lock costs less than the detour around it.

Filters

Lightweight layers on interest: a popover, a tooltip, a hover card, a dropdown and a context menu.

The shell and the list: a popover command shell, and the static palette block it carries.

The popover shell the guide's own palette uses: fixed, centred, display only when open. This demo instance carries static rows; the live palette in the page footer builds its index from the page.

The live region that announces toasts — empty at load, correct before any script runs.

First-visit coaching for a map surface: a small card listing the gestures the surface accepts, dismissed once and remembered by the consumer. It animates in once and is still under reduced motion. Position it inside a relatively-positioned surface.

The same blocks as elements. Attributes are the canonical wire format; the full catalogue, with every element and its reactivity, is in Web components.

## Subsections

- Modal
- Panels and drawers
- Desire Paths
- Popovers and hints
- Command
- Toast host
- Web components

## Blocks documented here

27 block(s). Their facts live in `../contour.components.json`;
only the names are here, because the same figure in two files is how a document
starts disagreeing with itself.

- `.c-btn`
- `.c-callout`
- `.c-check`
- `.c-chip`
- `.c-cluster`
- `.c-command`
- `.c-command-palette`
- `.c-context-menu`
- `.c-dialog`
- `.c-drawer`
- `.c-dropdown`
- `.c-eyebrow`
- `.c-field`
- `.c-gesture-hints`
- `.c-hover-card`
- `.c-icon-badge`
- `.c-kbd`
- `.c-link`
- `.c-popover`
- `.c-range`
- `.c-readout`
- `.c-scrim`
- `.c-section-head`
- `.c-sheet`
- `.c-side-sheet`
- `.c-toast-host`
- `.c-tooltip`

---

Source `index.html` @ `87f7b1a38295ae32` · last committed 2026-12-11T16:48:16+01:00 · no URL: the project is private until v1.0.
