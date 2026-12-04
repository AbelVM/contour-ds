# Composition recipes — Contour

Task-oriented patterns that compose shipped elements into real dashboard
surfaces. Each recipe names the elements, the attributes that carry the state,
and the `contour:*` events that wire them together. The page is the store; the
components stay reusable. These complement `RECIPES-SELECTION.md` (map + table +
chart selection) and `WORKFLOWS.md` (end-to-end guide specimens).

Elements referenced here are all shipped in `dist/wc/` and documented in the
guide; class names are published in `dist/contour.components.json`.

---

## Recipe: registering the elements (U12)

Import the elements you use as side-effectful family modules, so a bundler can
tree-shake the rest and a page loads one shared core:

```js
import "contour-ds/wc/data.mjs";
import "contour-ds/wc/map.mjs";
```

When you want the whole system registered in one import — a prototype, a docs
page, or a consumer that does not need tree-shaking — import the register entry
instead. It pulls the shared core once and every family, so there is still one
`ContourBase` and one `contour:ready`:

```js
import "contour-ds/register";
```

Both forms register the same tags; the family form is the smaller production
default, and `contour-ds/register` is the zero-config convenience.

---

## Recipe: chart data schema and stable series identity (R32-11)

`contour-chart` takes a `series` JSON attribute. Each series is an object; the
legend is derived from `label`, and the swatch wears the same ramp stop and dash
as the marks, so a legend keyed to a series stays correct after a data refresh.

```html
<contour-chart
  label="Mode share"
  series='[
    {"label":"Pedestrians","values":[12,18,22],"style":"line"},
    {"label":"Cyclists","values":[8,6,9],"style":"dashed"}
  ]'></contour-chart>
```

- `series[].label` — legend text and the stable series identity.
- `series[].values` — numeric points; `series[].color` overrides the ramp stop.
- `series[].style` — `line` / `dashed`; the swatch mirrors it (`data-style`).
- `legend="off"` removes the legend; `color` sets a chart-wide override.
- The swatch keeps its ramp stop (`data-series`) across a re-render, so key a
  legend to the label, never to array position after filtering.

**Update semantics.** A data refresh re-renders the plot in place: the chart
reconciles the SVG children by position + tag (`patchChildren`), so the node
count tracks the series count and a shrinking series drops its trailing marks.
Because reconciliation is positional, the *stable* identity a consumer relies on
is `series[].label`, not array index — filter or reorder the array and the legend
keyed to the label stays correct while the swatch keeps its ramp stop. A streaming
chart caps its buffer and decimates with min/max preservation, so extrema survive
the cap; the drawn window is bounded regardless of run length.

## Recipe: widget frame and header (R32-13)

`contour-panel` is the frame every dashboard widget is built from: a labelled
region with an optional subtitle and status, an author-chosen heading level, a
collapsible header, and a body that wraps the widget's content.

```html
<contour-panel title="Fleet" subtitle="Live" status="live" collapsible>
  <p>Vehicle count over the last hour.</p>
</contour-panel>
```

- `title` / `subtitle` / `status` — header chrome; `status="live|error"` adds a
  status modifier.
- `heading="h2"` — the title's heading level (the outline is the author's).
- `collapsible` + `collapsed` — the header toggle; it emits `contour:collapse`
  with `{ collapsed }`.
- Authored children are wrapped in `.c-panel__body`; the region is labelled by
  `title`.

## Recipe: filter bar from pills (R32-14)

A filter bar is a row of `contour-filter-pill` elements; each pill carries the
filter identity and emits `contour:remove` when its remove button is clicked.
The page owns the filter set and re-renders the bar.

```html
<div class="c-filter-bar">
  <contour-filter-pill key="Mode" value="Walk" removable></contour-filter-pill>
  <contour-filter-pill key="Area" value="North" removable></contour-filter-pill>
</div>
```

- `key` / `value` — the filter's field and value (both rendered as parts).
- `removable` — renders a labelled remove button.
- `contour:remove` — `{ key, value }`; the page drops the filter and re-renders.
- Pair with `contour-widget-state` for the empty/loading/error surface a filter
  can produce.

## Recipe: time range distinct from playback (R32-15)

`contour-time-range` is a labelled range control — not a play/pause timeline. It
renders a label and tick marks, syncs its `value` onto a slotted `<input>`, and
emits `contour:time-range-change` when the user moves it.

```html
<contour-time-range label="Window" ticks="00:00, 06:00, 12:00" value="06:00">
  <input type="text" />
</contour-time-range>
```

- `label` — the group's accessible name; `ticks` — comma-separated tick marks.
- `value` — synced onto the slotted input; `contour:time-range-change` carries
  `{ value }`.
- Use `contour-time-slider` when the interaction is playback (play/pause/speed);
  use `contour-time-range` when it is a window selection.

## Recipe: data freshness and provenance (R32-16)

A freshness readout and a provenance block answer "how fresh, from where" beside
a data surface. The freshness element is a polite live region; the provenance
block exposes labelled parts and drops a part when its attribute is removed.

```html
<contour-dash-freshness label="Updated" value="5"></contour-dash-freshness>
<contour-provenance source="GPS" confidence="high" resolution="10 m"></contour-provenance>
```

- `contour-dash-freshness` — `role="status"`, `aria-live="polite"`, a live dot;
  re-announces when `value` changes.
- `contour-provenance` — `source` / `confidence` / `resolution` / `coverage` /
  `methodology` parts; an unknown `confidence` maps to `--unknown`.
- Compose both with `contour-widget-state` so a stale or failed source is
  visible, not silent.

## Recipe: widget scope (R32-17)

A scope affordance declares what a widget's data covers. `contour-theme-scope`
is the theme scope: a titled region that re-derives the brand/theme tokens for
its subtree, so a nested panel can carry a different scheme without leaking.

```html
<contour-theme-scope title="Fleet — North">
  <contour-panel title="Vehicles">…</contour-panel>
</contour-theme-scope>
```

- `title` — the scope's label; slotted content is preserved and re-themed.
- Global / viewport / selection scopes are page-level: the page sets the same
  `selected` / viewport attributes on each widget (see `RECIPES-SELECTION.md`),
  so "what this widget shows" is one identity the page owns.

## Recipe: state and announcement policy (R32-34)

Every data surface routes its empty / loading / error / skeleton states through
the shared renderers, and the announcement policy is deliberately restrained:
a region that already holds text at load announces nothing, so a widget says
`aria-busy` while it works and stays silent when it has failed. A consumer that
wants the failure spoken routes `contour:error` to the page's own `#toast-host`,
which is present and empty for that purpose.

```html
<contour-widget-state loading aria-busy="true"></contour-widget-state>
<!-- on failure the widget renders an error node and emits contour:error;
     the page forwards it to #toast-host, never a blanket aria-live on the widget -->
```

- `loading` / `error` / `empty` / `skeleton` — the shared states; `retry`
  renders a real recovery button.
- No blanket `aria-live` on the widget; announce from the page's live region.
- The contract is pinned by `tests/unit/states-contract.test.mjs`.

## Recipe: docs-site complete page (R32-27)

A documentation page is the docs frame (`.c-docs-shell`) with a fixed nav
(`.c-docs-nav`), a content column, and an on-page TOC built by `contour-toc`.
The frame owns the layout; the page owns the content.

```html
<div class="c-docs-shell">
  <nav class="c-docs-nav" aria-label="Sections">
    <a href="#intro" aria-current="page">Intro</a>
    <a href="#install">Install</a>
  </nav>
  <main class="c-docs-shell__body">
    <section id="intro"><h1>Intro</h1><p>…</p></section>
    <section id="install"><h2>Install</h2><p>…</p></section>
  </main>
</div>
<contour-toc items='[{"label":"Intro","href":"#intro","current":true},{"label":"Install","href":"#install"}]'></contour-toc>
```

- `.c-docs-shell` — the frame; `.c-docs-nav` — the section nav.
- `contour-toc` — builds the on-page list from `items` and, in `enhance()`,
  scroll-spies the link whose section crossed the reading line. It is
  progressive: without JavaScript the authored `items` still render as links.
- See `templates/documentation.html` for a complete shipped page.

## Recipe: landing-page complete page (R32-27)

A landing page is the landing hero (`.c-landing-hero`) over stacked sections
(`.section`) inside the document frame (`.container`), closed by the footer.
The hero carries the primary action; each section is one idea.

```html
<header class="c-landing-hero">
  <h1>Contour</h1>
  <p>A token-driven design system for spatial interfaces.</p>
  <a class="c-btn c-btn--primary" href="#start">Get started</a>
</header>
<main class="container">
  <section class="section" id="start"><h2>Start</h2><p>…</p></section>
</main>
<footer class="c-footer"><p>…</p></footer>
```

- `.c-landing-hero` — the hero; `.container` + `.section` — the document frame.
- `.c-footer` — the footer; the primary action is a `.c-btn--primary`.
- See `templates/landing.html` for a complete shipped page.

## Recipe: map-first dashboard (R32-26)

A map-first dashboard leads with the map and hangs the data surfaces off it:
the map fills the stage, a layer panel and a legend sit over it, and a KPI row +
table below share the map's viewport and selection. The map owns the viewport;
the page wires `contour:map-viewport` to the table and chart.

```html
<div class="c-dash-shell">
  <div class="c-dash-shell__stage">
    <contour-map-area id="map" label="Fleet"></contour-map-area>
    <contour-layer-panel for="map"></contour-layer-panel>
    <contour-legend for="map"></contour-legend>
  </div>
  <div class="c-dash-kpi-row">
    <contour-kpi label="Active" value="1,024" delta="+8%" direction="up"></contour-kpi>
  </div>
  <contour-data-table id="table" columns='["name","state"]' rows="[]"></contour-data-table>
</div>
```

- `contour-map-area` — the stage; emits `contour:map-viewport` (bounds/zoom/center).
- `contour-layer-panel` / `contour-legend` — overlay chrome bound to the map.
- `contour-kpi` row + `contour-data-table` — the data surfaces; the page mirrors
  the map viewport and selection onto them (see `RECIPES-SELECTION.md`).
- See `templates/dashboard.html` and the `Contour/Workflows/Dashboard` story for
  a complete shipped composition.

**Missing-engine fallback (R33-76).** The seam never imports a map library, so a
failed MapLibre/Mapbox load is the host's to detect. Set `fallback` on
`contour-map-area` when the engine errors (its `error` event, or a rejected
dynamic import) and clear it on the engine's `load`; the seam shows a centred
note over the stage so a missing engine never leaves a silent blank panel.

```html
<contour-map-area id="map" label="Fleet"
  fallback="Map engine unavailable — showing the last known extent."></contour-map-area>
```

## Recipe: form controls — validity, reset, IME, autofill (R32-09)

Form-associated controls (`contour-input`, `contour-textarea`, `contour-select`,
`contour-check`, `contour-switch`, `contour-combobox`, the pickers, …) report
`formAssociated` and participate in native form submission through
`ElementInternals`. The contract a consumer relies on:

- **Reflect** — `value` / `checked` / `disabled` / `required` / `name` reflect
  onto the inner native control; the control is the real pointer target.
- **Validity** — the inner control carries the constraint, so `required` +
  empty reports `validity.valueMissing` and the page can `checkValidity()` /
  read `:invalid` without reaching into the wrapper.
- **Reset** — `formResetCallback()` restores the authored default (the `value`
  / `checked` attribute), not the last typed value; a `<form>` reset does this
  for free.
- **IME / autofill** — composition (`compositionstart` / `compositionend`) and
  autofill are native input behaviours; the controls do not intercept them, so
  an IME candidate list and a browser autofill both land in the inner control
  and flow out through `contour:input` / `contour:change`. (These two are a
  real-browser/AT concern — jsdom cannot exercise them; the per-control
  reflection/validity/reset contract is pinned by
  `tests/unit/form-controls.test.mjs`.)

```html
<form>
  <contour-input name="q" label="Search" required></contour-input>
  <contour-select name="mode" label="Mode" options='["a","b"]'></contour-select>
  <contour-check name="accept" label="Accept" required></contour-check>
  <button type="submit">Go</button>
</form>
```

## Recipe: small multiples — children or a data array

`contour-small-multiples` is a **frame**: it lays its children into a responsive
grid and every child owns its own data. For the common case where the marks are
all sparklines it also accepts a `multiples` data array (U4), so a consumer can
drive the grid from data without hand-authoring a child per multiple. The two
forms are alternatives — use slotted children when each multiple needs a
different mark, and `multiples` when they share one.

```html
<contour-small-multiples columns="3" label="Pedestrian counts by approach">
  <contour-sparkline points="[12,18,15,22,20,26]" aria-label="North"></contour-sparkline>
  <contour-sparkline points="[8,9,7,12,11,14]" aria-label="East"></contour-sparkline>
  <contour-sparkline points="[20,17,19,16,18,15]" aria-label="South"></contour-sparkline>
</contour-small-multiples>
```

```html
<contour-small-multiples
  columns="3"
  label="Pedestrian counts by approach"
  multiples='[
    { "label": "North", "key": "north", "points": [12,18,15,22,20,26] },
    { "label": "East",  "key": "east",  "points": [8,9,7,12,11,14] },
    { "label": "South", "key": "south", "points": [20,17,19,16,18,15] }
  ]'
></contour-small-multiples>
```

- `columns` — grid column count (also settable as `--sm-cols`). Tracks are
  `minmax(0, 1fr)`, so a child's content cannot floor the grid on a narrow
  viewport.
- `label` — the accessible name of the `role="group"` frame.
- `multiples` — a JSON array of `{ label, points, key?, value? }`. Each entry
  becomes a focusable cell with a caption and an inline sparkline; `points` is a
  JSON array of finite numbers (non-finite entries are dropped, and an entry
  with fewer than two points draws an empty mark). `key` and `value` are carried
  through to the selection event; `value` defaults to the entry's last finite
  point.
- Selection — a `multiples` cell emits `contour:select` with
  `{ index, key, label, value }`. With slotted children the frame adds no
  selection of its own: a child that selects (a chart's `contour:select`)
  bubbles through the frame, so a page listens once either way.

**Why `multiples` is optional.** A data array only fits when every cell shares a
mark; the moment one multiple needs a different encoding the array would have to
describe each child's mark type, domain and encoding — exactly the contracts the
child components already publish. So the array covers the shared-sparkline case
and slotted children cover the rest; the frame never becomes the only source of
truth for a child's data.

## Note: inert layout atoms

`contour-box`, `contour-cluster`, `contour-container`, `contour-row`,
`contour-scrim` and `contour-stack` are the element form of a layout primitive.
They are inert by design: no data attribute, no state, no events — their `c-*`
class is the whole contract, and `tools/check-layout.mjs` pins the closed set.
A name like `contour-cluster` is therefore not a data component that happens to
lack a payload; when a region carries data, compose a mark component
(`contour-chart`, `contour-legend`, `contour-table`) inside the atom.