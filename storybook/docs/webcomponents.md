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

Contour ships the interface and deliberately stays out of the map engine's turf. It never imports MapLibre, Mapbox or Leaflet, never renders GeoJSON, and never projects coordinates. The engine owns the canvas; Contour owns the chrome around it.

The seam is duck-typed and event-driven: a consumer attaches a live engine instance to a Contour component, reads viewport bounds back through a neutral accessor, and forwards Contour's bubbling events to the engine's own API. No engine symbol leaks into the system, and a page can drop the engine without touching Contour.

The consumer owns the canvas; Contour themes the chrome around it. The block reserves the space and carries the slot the engine mounts into — it never draws a map itself.

The consumer owns this canvas; the system themes the chrome around it.

The consumer owns this canvas; the system themes the chrome around it.

Contract (R16-25): data components announce filter changes via contour:filter-change (bubbling, composed) with { source, filter } detail. A global contour:clear-all resets every filterable component to its default state. Contour owns the event contract; libreship owns the state store and re-applies filters by setting attributes.

Contract (R16-26): a table row carries its identity in data-row (JSON row data) and emits contour:zoom with { row, index, data } on click. A map consumer listens for contour:zoom and zooms to the corresponding feature. Contour stays engine-agnostic: it announces the row and data, never touches the map canvas.

Contract (R16-27): time-series components expose playback state (current-time, is-playing, speeds) and emit contour:step-change / contour:step-activate on navigation. libreship drives playback by setting attributes; Contour announces state changes.

Contract (R16-28): the layer panel owns layer visibility, order, and styling; the map adapter (Contour's contour-map-area) owns the engine bridge. The panel never touches the engine directly — it emits contour:layer-* events, and the consumer's adapter applies them to the live engine instance attached via attachMap().

Contract (R16-29): contour-chart and contour-legend offer an opt-in accessible data table via data-table; the visually-hidden table carries the same data for screen readers and no-JS consumers. The chart host is role="group" with per-mark roles, not a single role="img". The map components (isochrone, flow-map, minimap, contour-plot) do not render a data table.

Contract (R16-30): a resizable split pane between map and data panels uses contour-resizable on the divider. It emits contour:resize with the new split ratio so both panels can reflow. Consumers wire the resize to their map's resize() and their table's virtual scroll.

Recipes (R16-32): import only the family you need. Each per-family bundle includes the shared core plus that family's components.

The same blocks as elements. Attributes are the canonical wire format; the full catalogue, with every element and its reactivity, is in Web components.

One entry point, no runtime. Install from npm for the bundled dist/ deliverables, or link src/css/ds.css straight off a disk.

Equivalent contour-* elements are catalogued in §22.

Slotted content in the shadow root.

Per-element reference generated from contour.components.json: host-set inputs, sheet-defaulted vars, variants, element count and token count.

The elements themselves are catalogued in Web components; the blocks behind them in Component index.

Per-element reference generated from contour.components.json: host-set inputs, sheet-defaulted vars, variants, element count and token count. Regenerate with node tools/gen-api-cards.mjs.

Block specimens listed by selector, for the blocks whose family section does not show them in context.

Responsive content

Sheet body content.

A design system for spatial interfaces — routing engines, pedestrian simulators and geospatial dashboards. One set of rules for three surfaces: a landing page, a documentation site and a technical dashboard. Built by Abel Vázquez Montoro.

Foundations

Components

Composition

Architecture

Adoption

The route, its isolines and the friction surface will be written to a single .geojson file that opens directly in QGIS, ArcGIS or Turf.

Nothing matched. Try a component name, a section, or an action.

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
- Mounting a live engine
- Map popup
- Web components
- Component API reference

## Blocks documented here

59 block(s). Their facts live in `../contour.components.json`;
only the names are here, because the same figure in two files is how a document
starts disagreeing with itself.

- `.c-activity-feed`
- `.c-avatar`
- `.c-avatar-group`
- `.c-badge`
- `.c-banner`
- `.c-brand`
- `.c-btn`
- `.c-calendar`
- `.c-card`
- `.c-carousel`
- `.c-changelog`
- `.c-cluster`
- `.c-code`
- `.c-command`
- `.c-data-export`
- `.c-dialog`
- `.c-disclosure`
- `.c-divider`
- `.c-fab`
- `.c-feature-inspector`
- `.c-filter-pill`
- `.c-footer`
- `.c-geocoder`
- `.c-icon-badge`
- `.c-kbd`
- `.c-link`
- `.c-map-area`
- `.c-map-popup`
- `.c-mark`
- `.c-panel`
- `.c-pivot`
- `.c-price`
- `.c-provenance`
- `.c-pull-to-refresh`
- `.c-range`
- `.c-resizable`
- `.c-responsive-content`
- `.c-saved-view`
- `.c-scrim`
- `.c-section-head`
- `.c-select`
- `.c-shortcut`
- `.c-shortcut-list`
- `.c-shortcut-overlay`
- `.c-shortcut-panel`
- `.c-shortcut-row`
- `.c-skeleton`
- `.c-skeleton-group`
- `.c-spatial-filter`
- `.c-split-map`
- `.c-split-pane`
- `.c-split-view`
- `.c-stack`
- `.c-status-light`
- `.c-swatch`
- `.c-table`
- `.c-table-wrap`
- `.c-toast-host`
- `.c-tooltip`

---

Source `index.html` @ `dd2073ab2420da36` · last committed 2026-11-23T00:01:25+01:00 · no URL: the project is private until v1.0.
