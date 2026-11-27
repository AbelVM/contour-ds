# Affordances

Section `affordances` — marker `18`, position 19 of 27 in the guide.
Generated from `index.html`; prose quoted, counts from the inventory, no URL (the project is
private until v1.0). See `index.json` for the whole set and the shared statement.

## What the guide says

Affordances, made visible. An element should look like what it does before anyone touches it. Each interactive class in the system carries a signifier — a shape, a handle, an arrow — that announces its behaviour. Nothing is implied by position alone, and nothing is left to be guessed at. The cards below use .c-affordance, a specimen frame the system itself ships — the documented exception to the guide's frame vocabulary.

Equivalent contour-* elements are catalogued in §22.

Button

Filled, raised, pill-shaped with a shadow that implies height. It lifts on hover and presses on activation.

Switch

A knob that slides. Position carries the state, so the meaning survives greyscale.

Slider

A track with a filled portion and a round thumb. The fill shows the value without a number.

Checkbox

A square that fills with a tick. Round for radio, square for multiple.

Filter pill

Names its key and value, and carries a visible remove control. Nothing is removable by guesswork.

Drag handle

Six dots. The near-universal signifier for reordering, and it changes the cursor on hover.

Sortable column

An arrow appears on hover and locks to a direction once sorted. The sort state is announced to assistive technology.

Disclosure

A chevron that rotates. A plus becomes a cross when open, so the control reads as reversible.

Copy

The icon becomes a tick for a moment. The result is visible without a toast and without reading a label.

Link

Underlined in prose and coloured outside it. A link never looks like a button.

Disabled

Dimmed, with a not-allowed cursor. Disabled is a state, never a silent dead end.

Cursor

Every clickable thing declares its cursor — pointer, grab, col-resize. The cheapest signifier there is.

Press model, reserved space, destructive warning, clickable row and direction flip — signifiers with no other home.

This action cannot be undone.

RTL specimen — chevron flips to the inline-start side.

The first focusable element on the page. It is visually hidden until it takes focus, then slides into view at the top-left corner, so a keyboard user can jump past the navigation without a mouse. It is positioned against its containing block rather than the viewport, which is what keeps it inside a scrolling container.

The per-surface composition grammars — landing, documentation, dashboard — and the shared Density profiles panel are documented in Recipes, each beside its recipe.

Hover or focus the panel to strengthen the grip. Reunite with the Resizable panels specimen — the handle is the affordance.

The same blocks as elements. Attributes are the canonical wire format; the full catalogue, with every element and its reactivity, is in Web components.

## Subsections

- State & direction
- Skip link
- Tour
- Resize observer
- Widget state
- Composition grammars
- Web components

## Blocks documented here

31 block(s). Their facts live in `../contour.components.json`;
only the names are here, because the same figure in two files is how a document
starts disagreeing with itself.

- `.c-affordance`
- `.c-affordances`
- `.c-btn`
- `.c-card`
- `.c-cluster`
- `.c-destructive-hint`
- `.c-disclosure`
- `.c-drag-handle`
- `.c-draggable`
- `.c-drop-indicator`
- `.c-drop-zone`
- `.c-eyebrow`
- `.c-filter-pill`
- `.c-icon-badge`
- `.c-kbd`
- `.c-linkish`
- `.c-panel`
- `.c-pressable`
- `.c-range`
- `.c-reserved`
- `.c-resizable`
- `.c-resize-handle`
- `.c-resize-observer`
- `.c-row-action`
- `.c-section-head`
- `.c-select`
- `.c-skip-link`
- `.c-stack`
- `.c-switch`
- `.c-tour`
- `.c-widget-state`

---

Source `index.html` @ `d340ef5337b78251` · last committed 2026-11-26T18:20:46+01:00 · no URL: the project is private until v1.0.
