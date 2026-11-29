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

One card, two ways to change it. Writing three attributes in turn rebuilds the card three times; the same three writes inside batch() rebuild it once. The count is the element's own renderCount, not a number this page keeps, so it cannot drift from what the layer did.

A single attribute write runs the whole lifecycle, in order. The four rows below are filled from the element rather than from this page: the count is renderCount, and the last row only turns green once the close button — which the layer rebuilt during the re-render — still handles a click. That is the part a re-render gets wrong when a listener is captured on a node the render then replaces.

Toggle attributes live and watch the component re-render. The alert's variant and the kpi's value are driven by the controls below; no page-level state is kept.

The form family — contour-input, contour-textarea, contour-field, contour-select (single and multiple), contour-combobox, contour-check, contour-radio, contour-switch, contour-range, contour-radio-list, contour-version, contour-checkbox-group, contour-search-field, contour-input-group, contour-number-field, contour-date-picker, contour-time-picker, contour-color-picker, contour-file-upload and contour-tags-input — participates in a native form via ElementInternals: values submit under the host's name (a multi-select and a checkbox group submit one entry per selected value), required reports validity, reset restores the authored default, and typed text survives an unrelated attribute change. The wc-contract gate measures each of these contracts. Submit the form below to see the FormData it produces.

Every contour:* event the layer dispatches, the payload keys an emission site can carry, and the composed flag. Payload keys are the union of keys the emission sites pass; an empty payload is an event that carries no detail object. Composition here is what the flag is for: a component hosted inside another author's shadow root still surfaces its events to the document, and a consumer reads the same frozen list from window.ContourEvents.

Interactive components emit bubbling contour:* CustomEvents on the host, so a parent handles them without coupling to internals. The menu below emits contour:select; the pagination emits contour:page.

Concise usage notes for the web-component layer. The generated API cards above cover structural inputs (observed attributes, properties, parts); these notes cover intent, composition and gotchas the cards cannot express. Full text: tmp/dx_notes.md.

The contour-shadow-* wrappers: styling shells that adopt the document's sheets. The parity contract is in the layer-contract panel above.

Slotted content in the shadow root.

Dialog body content.

Loading, error, empty and skeleton rendered through the shared wireStates / renderStates helpers.

The §06 blocks as elements.

The §07 blocks as elements, with form association via ElementInternals.

The §08 blocks as elements.

The §09 blocks as elements.

Authored content survives re-renders.

Content behind the scrim.

The §10 blocks as elements.

The §11 blocks as elements.

The §12 blocks as elements. Dialog, drawer and sheet open through show() / showModal().

Dialog body content.

Drawer body content.

The §13 blocks as elements, including the chart family.

The §14 blocks as elements.

The §15 blocks as elements.

The §16 blocks as elements.

The §17 blocks as elements.

The §18 blocks as elements.

The §19 blocks as elements.

Cross-component attribute contracts the catalogue specimens above only summarise: chart naming and per-series colour, brownout shedding, live data, controlled selection, plot marks and the flow summary.

Chart naming and legend. label names the chart; it wins over the axis JSON's label in the aria-label fallback, and an author's own aria-label is never overwritten. The legend auto-renders from series[].label; legend="off" (also false/none/0) suppresses it for consumers with their own legend chrome.

Per-series color. A series may carry its own color (any value safeColor admits, including var()/light-dark()/color-mix()); precedence is series color > chart color attribute > the --chart-N ramp, applied to marks and legend swatches in both the structured and precomputed-d branches. The --chart-* families are registered color properties — getPropertyValue('--chart-N') returns a resolved color canvas/JS can use; the :root light-dark() declarations remain the theme switch.

Brownout. The chart family observes brownout/brownout-level: level ≥2 sheds chrome (legend, tooltip, decorative gridlines; streaming live dot; heatmap legend bar; time-series note; legend ramp/scale/caption), level ≥3 is marks-only (axis, note and brush shed too; legend items hide). The visually-hidden data table and the streaming pause control never shed. A contour-brownout light-DOM child hides when level reaches its data-shed threshold (default 2); data-essential survives every level. Shedding is display-only and reversible.

Live data. Streaming values is a JSON numeric array (attribute, src payload field, or JS property) the element turns into its own path via the shared svg helpers in its 0 0 300 192 viewBox; line stays the low-level door and wins when both are set; the live dot defaults to the last point unless dot is given.

Controlled selection. Table and grid selected is a JSON array of row keys driving the checkboxes / aria-selected from an external store (the selected property is the same door and wins while pushed). Keys: an object row's id/key, else the cell of a column flagged as the key column, else the row's canonical JSON. Rows carry data-row-key; table contour:select gains key/index beside rows, grid contour:select carries datum identity {row, key, index}, and filter-change's filter gains selectedKeys beside selectedRows — write selectedKeys back to selected to round-trip. Without a selected write the legacy positional contract is unchanged.

Plot marks. The contour-contour-plot isolines are focusable marks in a named group (roving tabindex, arrows/Home/End); click or Enter/Space emits contour:select {level, value, index} — level the 1-based isoline ordinal, value the iso-level.

Flow summary. contour-flow-map accepts a flows (alias edges) JSON array and renders a captioned accessible summary table, one row per edge (source → target ± magnitude); marks stay node chips and no edge geometry is drawn.

## Subsections

- The layer contract
- Composition and states
- Reactivity, counted
- One write, from top to bottom
- Reactivity playground
- Form association
- Event vocabulary
- Event emission
- DX notes (per component)
- Shadow layer
- Async states
- Actions
- Forms
- Status & labels
- Surfaces
- Navigation
- Feedback
- Overlays
- Data display
- Map field & chrome
- Documentation
- Landing
- Patterns & filters
- Affordances & interaction
- Shells & recipes
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute contracts
- Contract notes
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference
- Attribute & property reference

## Blocks documented here

27 block(s). Their facts live in `../contour.components.json`;
only the names are here, because the same figure in two files is how a document
starts disagreeing with itself.

- `.c-activity-feed`
- `.c-btn`
- `.c-card`
- `.c-cluster`
- `.c-code`
- `.c-eyebrow`
- `.c-feature-inspector`
- `.c-filter-pill`
- `.c-geocoder`
- `.c-icon-badge`
- `.c-kbd`
- `.c-link`
- `.c-menu`
- `.c-panel`
- `.c-price`
- `.c-provenance`
- `.c-range`
- `.c-resizable`
- `.c-saved-view`
- `.c-section-head`
- `.c-select`
- `.c-shortcut`
- `.c-spatial-filter`
- `.c-split-view`
- `.c-stack`
- `.c-table`
- `.c-table-wrap`

---

Source `index.html` @ `511bb42d73f0a604` · last committed 2026-11-29T12:38:33+01:00 · no URL: the project is private until v1.0.
