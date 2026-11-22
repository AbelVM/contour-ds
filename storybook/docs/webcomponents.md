# Web components

Section `webcomponents` — marker `23`, position 24 of 27 in the guide.
Generated from `index.html`; prose quoted, counts from the inventory, no URL (the project is
private until v1.0). See `index.json` for the whole set and the shared statement.

## What the guide says

Detailed interactive stories, controls, keyboard paths and workflow demonstrations live in the optional Storybook workshop (npm run storybook). This section keeps the concise contract, reactivity, events, slots/parts and ownership boundary; Storybook links back to it and does not redefine it.

Open the local Storybook workshop after npm run build, or start it with npm run storybook. The complete registered-element catalogue is in Registered elements; focused interaction stories include forms, charts, overlays and dashboard workflows.

Optional progressive enhancement. Load contour-wc.js after ds.css to use contour-* and contour-shadow-* custom elements that generate their scaffolding from attributes. Light-DOM elements use the cascade directly; shadow-DOM elements ship slots and adopted stylesheets for encapsulation.

Where each shape of the markup lives: §04–§22 show every block as the CSS an author writes by hand, and this section shows the same blocks as elements that generate it. The division is deliberate, not a migration left half-done. The raw markup is the contract a consumer copies, and it works with no script at all; this layer is the optional enhancement over that same contract, so a page can drop it and lose nothing but its attributes.

Reactivity: every component extends ContourBase, which snapshots the author's nodes and class on first connect. An attribute change restores that snapshot, re-runs render(), and re-wires behaviour via enhance(), so authored content and listeners survive while generated nodes are rebuilt. Form values are preserved across a re-render; render bodies use ensure() for update-or-create reactivity.

Composition: components never reach into one another. A host composes by nesting or slotted content, and interactive components emit a published vocabulary of bubbling contour:* CustomEvents — every name, its payload keys and its composed flag are the event table below — that a parent handles without coupling to internals. Shadow wrappers adopt the document's same-origin sheets once and share one parsed stylesheet across instances.

Shadow layer parity: the contour-shadow-* wrappers are a styling shell. They adopt the document's sheets and wire a small set of behaviours (tabs, segmented, combobox, tree, menu, pagination, copy, removable); the remaining wrappers provide ARIA setup only. Shadow tabs and code-tabs use a slot template and expect authored panels, unlike the light-DOM tabs which generate panels from the tabs attribute. Consumers who need full widget behaviour should use the light-DOM contour-* elements.

Async-state contract: 60 components expose loading, error, empty, retry and skeleton attributes, rendered through the shared wireStates / renderStates helpers in src/js/wc/states.mjs. A component that reads one of these attributes but does not call wireStates is a bug.

Property reflection: every component declares a properties map (name → { attribute, type }), and ContourBase installs accessors so el.value = 42 writes the attribute and triggers the normal re-render path. Types are String (default), Number and Boolean; a null/false value removes the attribute. Components that observe an attribute but omit it from properties are not reflectable — the wc-contract gate flags the gap.

Mutation and events: attributes are the public input; a consumer mutates them directly (el.setAttribute("variant", "danger") or the reflected property) and the component re-renders. Interactive components emit the bubbling contour:* events in the table above with composed: true, so a parent — including one inside a shadow root — handles them without coupling to internals. Form controls use ElementInternals and emit contour:input / contour:change with { name, value, checked }.

Overlay host API: contour-dialog, contour-drawer and contour-sheet open through show() or its native-named alias showModal() — both are the modal path: they lock the document, inert the background, move focus inside and restore it on close(). The open property reflects the state and routes writes through the same methods, and returnValue persists after close, as on the platform's own dialog element. Each transition emits contour:open / contour:close exactly once; contour-shadow-dialog carries the same surface over a native dialog element.

Slots and parts: the contour-shadow-* wrappers adopt the document's sheets and expose ::part() hooks for the named regions in their templates; slotted content is preserved across re-render because the base class snapshots authored nodes. Loading, error, empty and skeleton states are rendered through the shared wireStates / renderStates helpers, so a component that reads one of those attributes without calling wireStates is a bug.

Component maturity and completeness: the catalog divides components into four levels of implementation depth: Primitive (single-purpose atomic building blocks like box, stack, readout, kbd; they lay out children or render tokens); Scaffold (structural frames like dash-shell and dashboard-grid that provide CSS classes and wire host attributes but leave windowing/docking to the host application); Composition (hosts that compose multiple primitives through slots and event seams, such as header, sidebar, split-view, and map-area); and Complete widget (autonomous interactive controls with full keyboard navigation, roving tabindex, ARIA roles, form association, and event dispatch, such as combobox, table, dialog, time-slider, and sortable-list). A component that merely renders its HTML markup is not a complete control until it fulfills its interaction, keyboard, form-value and ARIA contracts.

Token-name compatibility: consumers migrating from libreship may keep their --ls-* names by aliasing them onto the corresponding --color-* / --chart-* tokens on :root; the system publishes only the Contour names.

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

Chart naming and legend. label names the chart; it wins over the axis JSON's label in the aria-label fallback, and an author's own aria-label is never overwritten. The legend auto-renders from series[].label; legend="off" (also false/none/0) suppresses it for consumers with their own legend chrome.

Per-series color. A series may carry its own color (any value safeColor admits, including var()/light-dark()/color-mix()); precedence is series color > chart color attribute > the --chart-N ramp, applied to marks and legend swatches in both the structured and precomputed-d branches. The --chart-* families are registered color properties — getPropertyValue('--chart-N') returns a resolved color canvas/JS can use; the :root light-dark() declarations remain the theme switch.

Brownout. The chart family observes brownout/brownout-level: level ≥2 sheds chrome (legend, tooltip, decorative gridlines; streaming live dot; heatmap legend bar; time-series note; legend ramp/scale/caption), level ≥3 is marks-only (axis, note and brush shed too; legend items hide). The visually-hidden data table and the streaming pause control never shed. A contour-brownout light-DOM child hides when level reaches its data-shed threshold (default 2); data-essential survives every level. Shedding is display-only and reversible.

Live data. Streaming values is a JSON numeric array (attribute, src payload field, or JS property) the element turns into its own path via the shared svg helpers in its 0 0 300 192 viewBox; line stays the low-level door and wins when both are set; the live dot defaults to the last point unless dot is given.

Controlled selection. Table and grid selected is a JSON array of row keys driving the checkboxes / aria-selected from an external store (the selected property is the same door and wins while pushed). Keys: an object row's id/key, else the cell of a column flagged as the key column, else the row's canonical JSON. Rows carry data-row-key; table contour:select gains key/index beside rows, grid contour:select carries datum identity {row, key, index}, and filter-change's filter gains selectedKeys beside selectedRows — write selectedKeys back to selected to round-trip. Without a selected write the legacy positional contract is unchanged.

Plot marks. The contour-plot isolines are focusable marks in a named group (roving tabindex, arrows/Home/End); click or Enter/Space emits contour:select {level, value, index} — level the 1-based isoline ordinal, value the iso-level.

Flow summary. contour-flow-map accepts a flows (alias edges) JSON array and renders a captioned accessible summary table, one row per edge (source → target ± magnitude); marks stay node chips and no edge geometry is drawn.

## Subsections

- Composition and states
- Event vocabulary
- Reactivity, counted
- One write, from top to bottom
- DX notes (per component)
- Reactivity playground
- Form association
- Event emission
- Attribute & property reference
- R25 attribute contracts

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

Source `index.html` @ `dcd59eb6aa2a714f` · last committed 2026-11-22T10:41:06+01:00 · no URL: the project is private until v1.0.
