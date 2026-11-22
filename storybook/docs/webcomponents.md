# Web components

Section `webcomponents` — marker `22`, position 23 of 27 in the guide.
Generated from `index.html`; prose quoted, counts from the inventory, no URL (the project is
private until v1.0). See `index.json` for the whole set and the shared statement.

## What the guide says

Detailed interactive stories, controls, keyboard paths and workflow demonstrations live in the optional Storybook workshop ( npm run storybook ). This section keeps the concise contract, reactivity, events, slots/parts and ownership boundary; Storybook links back to it and does not redefine it.

Where each shape of the markup lives: §04–§24 show every block as the CSS an author writes by hand, and this section shows the same blocks as elements that generate it. The division is deliberate, not a migration left half-done. The raw markup is the contract a consumer copies, and it works with no script at all; this layer is the optional enhancement over that same contract, so a page can drop it and lose nothing but its attributes.

How the element layer behaves, stated once. The panels below demonstrate each part of it; the catalogue follows.

the catalog divides components into four levels of implementation depth: Primitive (single-purpose atomic building blocks like box, stack, readout, kbd; they lay out children or render tokens); Scaffold (structural frames like dash-shell and dashboard-grid that provide CSS classes and wire host attributes but leave windowing/docking to the host application); Composition (hosts that compose multiple primitives through slots and event seams, such as header, sidebar, split-view, and map-area); and Complete widget (autonomous interactive controls with full keyboard navigation, roving tabindex, ARIA roles, form association, and event dispatch, such as combobox, table, dialog, time-slider, and sortable-list). A component that merely renders its HTML markup is not a complete control until it fulfills its interaction, keyboard, form-value and ARIA contracts.

The same table contract composes inside a stack, while an error boundary keeps a fallback local to the failed widget.

Every contour:* event the layer dispatches, the payload keys an emission site can carry, and the composed flag. Payload keys are the union of keys the emission sites pass; an empty payload is an event that carries no detail object. Composition here is what the flag is for: a component hosted inside another author's shadow root still surfaces its events to the document, and a consumer reads the same frozen list from window.ContourEvents.

One card, two ways to change it. Writing three attributes in turn rebuilds the card three times; the same three writes inside batch() rebuild it once. The count is the element's own renderCount, not a number this page keeps, so it cannot drift from what the layer did.

A single attribute write runs the whole lifecycle, in order. The four rows below are filled from the element rather than from this page: the count is renderCount, and the last row only turns green once the close button — which the layer rebuilt during the re-render — still handles a click. That is the part a re-render gets wrong when a listener is captured on a node the render then replaces.

Concise usage notes for the web-component layer. The generated API cards above cover structural inputs (observed attributes, properties, parts); these notes cover intent, composition and gotchas the cards cannot express. Full text: tmp/dx_notes.md.

Toggle attributes live and watch the component re-render. The alert's variant and the kpi's value are driven by the controls below; no page-level state is kept.

The form family — contour-input, contour-textarea, contour-field, contour-select (single and multiple), contour-combobox, contour-check, contour-radio, contour-switch, contour-range, contour-radio-list, contour-version, contour-checkbox-group, contour-search-field, contour-input-group, contour-number-field, contour-date-picker, contour-time-picker, contour-color-picker, contour-file-upload and contour-tags-input — participates in a native form via ElementInternals: values submit under the host's name (a multi-select and a checkbox group submit one entry per selected value), required reports validity, reset restores the authored default, and typed text survives an unrelated attribute change. The wc-contract gate measures each of these contracts. Submit the form below to see the FormData it produces.

Interactive components emit bubbling contour:* CustomEvents on the host, so a parent handles them without coupling to internals. The menu below emits contour:select; the pagination emits contour:page.

Authored content survives re-renders.

Slotted content in the shadow root.

Dialog body content.

Dialog body content.

Dialog body content.

Content behind the scrim.

The elements whose family section above documents the CSS block only.

## Subsections

- The layer contract
- Composition and states
- Event vocabulary
- Reactivity, counted
- One write, from top to bottom
- DX notes (per component)
- Reactivity playground
- Form association
- Event emission
- Attribute & property reference
- Remaining elements

## Blocks documented here

30 block(s). Their facts live in `../contour.components.json`;
only the names are here, because the same figure in two files is how a document
starts disagreeing with itself.

- `.c-activity-feed`
- `.c-btn`
- `.c-card`
- `.c-cluster`
- `.c-code`
- `.c-feature-inspector`
- `.c-filter-pill`
- `.c-geocoder`
- `.c-icon-badge`
- `.c-kbd`
- `.c-link`
- `.c-panel`
- `.c-price`
- `.c-provenance`
- `.c-range`
- `.c-resizable`
- `.c-saved-view`
- `.c-scrim`
- `.c-section-head`
- `.c-select`
- `.c-shortcut`
- `.c-shortcut-list`
- `.c-shortcut-overlay`
- `.c-shortcut-panel`
- `.c-shortcut-row`
- `.c-spatial-filter`
- `.c-split-view`
- `.c-stack`
- `.c-table`
- `.c-table-wrap`

---

Source `index.html` @ `7357279e56f4eb85` · last committed 2026-11-23T00:09:03+01:00 · no URL: the project is private until v1.0.
