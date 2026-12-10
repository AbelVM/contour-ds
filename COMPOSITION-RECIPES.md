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

---

## Recipe: Server-rendered shadow content (Declarative Shadow DOM) (R37-024)

Shadow wrappers (`contour-shadow-card`, `contour-shadow-field`,
`contour-shadow-dialog`, …) can be rendered on the server using
`renderShadowDSD(tag, attrs, light)` so the shadow markup ships in the initial
HTML. The browser adopts the declarative shadow root during parsing — no
client-side upgrade, no layout shift, no CLS from hydration.

```js
import { renderShadowDSD } from "contour-ds/wc/shadow.mjs";

const dsdCard = renderShadowDSD(
  "contour-shadow-card",
  "",
  `<slot name="title">Route summary</slot>
   <slot>Distance: 12.4 km · Duration: 28 min</slot>
   <slot name="foot"><contour-btn variant="ghost" size="sm">View details</contour-btn></slot>`
);
```

Emit the returned string as raw HTML (Astro: `<div set:html={dsdCard} />`).

**When to use.** Any page that renders shadow wrappers on first paint —
dashboards, landing pages, documentation — benefits from DSD. The guide's
hydration budget (`tools/audit/guide-hydration.mjs`) measures load CLS at
0.0122 (budget 0.1); DSD eliminates the upgrade shift that would otherwise
contribute to that budget.

**Hydration behaviour.** The server markup is adopted as-is. When the
corresponding `contour-shadow-*` element upgrades, it reuses the existing
shadow root — `enhance()` runs against the already-parsed tree, so interactive
behaviour (dialog close, copy button, etc.) activates without re-rendering the
shadow content.

**API.** `renderShadowDSD(tag, attrs = "", light = "")` returns a string or
`null` for unknown tags. `attrs` is a space-prefixed attribute string (e.g.
`' open'` for `<contour-shadow-dialog open>`). `light` is the light-DOM children
that fill the wrapper's slots.

**Caveat.** Only the shadow vocabulary (`contour-shadow-*`) is supported.
Light-DOM components (`contour-card`, `contour-input`, …) do not have a DSD
form — they upgrade normally. If a surface mixes both, render the shadow
wrappers with DSD and let the light components hydrate client-side.

---

## Recipe: Sparkline-in-table (R37-033)

A data table where one column renders an inline sparkline per row. The sparkline
is decorative SVG; its wrapper carries an `aria-label` summary so screen readers
get the trend without reading the glyph.

```html
<contour-table id="metrics-table"
  columns='["Region","Volume","Trend","Change"]'
  rows='[["North","842","","+12%"],["South","617","","+5%"]]'>
</contour-table>
<script>
  const table = document.getElementById("metrics-table");
  const REGIONS = [
    { region: "North", trend: [12,15,14,18,22,20,24], delta: "+12%" },
    { region: "South", trend: [8,9,7,10,11,12,11], delta: "+5%" },
  ];
  const enhance = () => {
    table.querySelectorAll("tbody tr").forEach((tr, i) => {
      const cell = tr.cells[2]; // Trend column
      const r = REGIONS[i];
      if (!cell.querySelector("contour-sparkline")) {
        const spark = document.createElement("contour-sparkline");
        spark.setAttribute("points", JSON.stringify(r.trend));
        spark.setAttribute("aria-label", `Trend up, ${r.delta} over 7 days`);
        spark.style.inlineSize = "8rem";
        spark.style.blockSize = "2rem";
        cell.appendChild(spark);
      }
    });
  };
  table.addEventListener("contour:sort", enhance);
  table.addEventListener("contour:page", enhance);
  table.addEventListener("contour:filter-change", enhance);
  setTimeout(enhance, 0);
</script>
```

- **Elements:** `contour-table` + `contour-sparkline` (from `wc/data.mjs`).
- **Attributes that carry state:** `points` (JSON array of numbers) on each `contour-sparkline`; `aria-label` on the sparkline wrapper for the trend summary.
- **Events:** The table emits `contour:sort`, `contour:page`, `contour:filter-change`; the composition re-enhances the Trend column after each.
- **A11y:** The sparkline SVG is decorative (`role="img"` with `aria-label` on the host). The `aria-label` must convey the *direction* and *magnitude* (e.g. "Trend up, 12% over 7 days"), not just "Sparkline". The table caption (visually hidden) names the table.
- **When to use.** Any data table where a per-row trend adds context without a separate chart — KPI detail grids, fleet dashboards, regional summaries. Do not use when the trend needs interaction (hover tooltip, selection); for that, use `contour-small-multiples` with `contour-sparkline` children.

## Recipe: KPI trend row (R37-033)

A horizontal row of KPIs, each showing a value, a delta with direction arrow, an optional note, and an inline sparkline. The delta is never colour-alone — it renders an arrow glyph (shape) plus the signed value. The sparkline is canvas-based and decorative (`aria-hidden`).

```html
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:var(--space-sm)">
  <contour-kpi label="Sessions" value="8,401" delta="+2.1%" direction="up"
    note="vs last week" sparkline='[120,135,128,142,155,148,162]' polarity="good"></contour-kpi>
  <contour-kpi label="Avg trip" value="14m" delta="-0.5%" direction="down"
    note="vs last week" sparkline='[15,14,14,13,14,13,14]' polarity="bad"></contour-kpi>
  <contour-kpi label="Revenue" value="$42.3k" delta="+8%" direction="up"
    note="vs last week" sparkline='[38,40,39,41,43,42,44]' polarity="good"></contour-kpi>
  <contour-kpi label="Cancellations" value="12" delta="-15%" direction="down"
    note="vs last week" sparkline='[18,16,17,14,13,12,11]' polarity="bad"></contour-kpi>
</div>
```

- **Elements:** `contour-kpi` (from `wc/data-readout.mjs`, barrel `wc/data.mjs`). The delta arrow comes from `contour-delta` geometry (icon + text) rendered inside the KPI's foot.
- **Attributes that carry state:** `value`, `label`, `delta` (signed string), `direction` (`up|down|flat`), `note`, `sparkline` (JSON array of numbers), `polarity` (`good|bad|neutral|up-good|down-good|auto`) — `polarity` derives the delta tone (colour) from direction unless `delta-tone` overrides it explicitly.
- **A11y:** The KPI value has `aria-live="polite"`. The delta renders an arrow SVG (`aria-hidden="true"`) *plus* the signed text, so direction is conveyed by shape, not colour alone. The sparkline canvas has `aria-hidden="true"` and `part="sparkline-canvas"`; its trend is summarised in the `note` or a separate live region if needed. `polarity="good"` means up=good (green), down=bad (red); `polarity="bad"` inverts; `delta-tone="good|bad|neutral"` forces the tone regardless of direction.
- **When to use.** Dashboard headers, map-first dashboard rails (see Recipe: map-first dashboard), any surface that needs a quick health scan. Use `contour-dash-kpi-row` when the row is driven from a data array (`items` attribute) rather than authored children.

---

## Recipe: Crossfilter wiring (brush → filter → views) (R37-063)

A brushed bar/histogram chart narrows a data table and a KPI: the chart and its brush own the range, the page owns the filter state, and `contour:*` events carry the intent. That is the Libreship split — FilterBus is the production filter engine and lives with the consumer; Contour owns the chrome and the events, and this recipe is the Contour-side wiring.

```html
<contour-chart
  label="Volume by region"
  axis="Volume"
  brush
  brush-min="0"
  brush-max="1000"
  series='[{"label":"Volume","type":"bar","values":[842,617,423,291,156]}]'>
</contour-chart>
<contour-kpi label="Matching volume" value="2,329"></contour-kpi>
<contour-table
  columns='["Region","Volume","Status"]'
  rows='[["North","842","Open"],["South","617","Review"],["East","423","Closed"],["West","291","Open"],["Central","156","Pending"]]'>
</contour-table>
<button type="button">Clear all</button>
```

```js
const applyRange = ([lo, hi]) => { /* filter table rows + KPI value, announce count */ };

chart.addEventListener("contour:brush-end", (e) => {
  if (!e.detail || !Array.isArray(e.detail.range)) return;
  applyRange(e.detail.range);
});
clear.addEventListener("click", () => {
  chart.dispatchEvent(new CustomEvent("contour:clear-all", { bubbles: true, composed: true }));
});
// On contour:filter-change { source: "chart", filter: { brush: null } }
// re-open the window (restore all rows).
```

- **Elements:** `contour-chart` (with its `contour-brush` child once `brush` is set), `contour-table`, `contour-kpi` — all from `wc/data.mjs`. Story: `stories/composition-crossfilter.stories.js` (`Contour/Compositions/Crossfilter`).
- **Attributes that carry state:** `brush`, `brush-min`, `brush-max` on the chart; `start`/`end` on `contour-brush`; `rows`/`value` on the views.
- **Events (verbatim from `src/js/wc/core.mjs` `CONTOUR_EVENTS`, `src/js/wc/data-gauge.mjs`, `src/js/wc/data-chart.mjs`):**
  - `contour:brush-start`, `contour:brush`, `contour:brush-end` — `composed: true`, payload `["end", "range", "start", "value"]`; detail `{ start: number|null, end: number|null, value: number|null, range: [number, number] | null }` in track units (`value` mirrors `end`).
  - `contour:clear-all` — `composed: true`, no payload; the chart removes `brush` and re-publishes `contour:filter-change { source: "chart", filter: { brush: null } }`; the brush clears `start`/`end` and publishes `{ source: "brush", filter: { start: null, end: null } }`.
  - `contour:filter-change` — `composed: true`, payload `["source", "filter"]`.
- **Clear-all contract (R16-16):** `contour:clear-all` resets every filter-holding component (chart brush, pivot filter, threshold norm/target…). Each component resets its own state and re-publishes `contour:filter-change`; the composition re-opens the window when it sees `filter.brush === null`.
- **Libreship note:** FilterBus is the production engine (filter state, intersection across views); it lives with the consumer. Contour ships no filter engine — this recipe documents the Contour-side wiring: brush events → filter state → other components update.
- **A11y:** `contour-brush` handles are focusable sliders (`role="slider"`); arrow keys step a handle in track units, Home/End jump to bounds, Enter/Space commits one `brush-start → brush → brush-end` transaction with the same numeric detail as the pointer path — the keyboard alternative to dragging. Chart series stepping (arrow keys move the active series; Enter fires `contour:select { series }`) is a different intent (series selection, not a range) and does not substitute for a brush range. State is never colour alone: the filtered table and KPI carry the result in words and numbers.
- **When to use.** Any multi-view surface where one chart's selection must narrow siblings — histogram/bar + table + KPI, map + table, regional dashboards. Do not use when a single view suffices.

## Recipe: Offline field dashboard (R37-047)

Field and tunnel work loses connectivity by necessity. Contour owns the connectivity chrome; the consumer owns the worker, the tile cache, and the edit queue.

```html
<span class="c-offline c-offline--offline" role="status">
  <span class="c-offline__dot" aria-hidden="true"></span>
  <span class="c-offline__text" title="Offline — queued 3 edits">Offline — queued 3 edits</span>
</span>
```

- **Template:** `templates/offline.html` + `templates/offline-sw.js` (consumer-served at their origin/scope). The template binds `online`/`offline` events and the queue length to the banner; the queue itself (persisted edits, replay on reconnect) is consumer code — the template reads its length from `localStorage["contour-edit-queue"]` as the demo contract.
- **Worker strategy (in `offline-sw.js`):** app shell cache-first; tile-like GETs (`/tiles/`, `.pbf/.png/.jpg/.webp`) stale-while-revalidate; everything else network-first uncached. Bump the cache version on shell changes.
- **States:** `c-offline--online` (dot + "Online"), `c-offline--queued` (syncing), `c-offline--offline` (queued count in words — never colour alone; the dot is decorative, the text carries the state).
- **Boundary:** Libreship's worker/bridge owns tile protocols and realtime sync in production; this recipe is the Contour-side shell for standalone consumers. Do not cache API/auth responses in the worker.
- **When to use.** Field data collection, tunnel/underground dashboards, any surface that must degrade honestly instead of spinning.

## Recipe: Embeddable widget (R37-048)

A single Contour widget inside a third-party host page. Shadow wrappers isolate styles; the host owns size, theme tokens, and CSP.

```html
<main class="embed-host">
  <contour-kpi label="Active routes" value="1,284" delta="+3.2%" direction="up" note="vs yesterday"></contour-kpi>
  <contour-chart class="embed-chart" type="line" axis="Routes by hour"
    series='[{"label":"Routes","type":"line","values":[42,68,91,120,104,88,76]}]'></contour-chart>
</main>
```

- **Template:** `templates/embed.html` — fixed-size host contract (host sets `inline-size`/`block-size`; charts re-render on ResizeObserver), theme via tokens on the host element (`style="--brand-hue: 210"`), never by piercing shadow DOM. Shadow wrappers publish `::part(base)` on their root (R37-023) for the rare host override that is legitimate.
- **CSP:** the template carries a commented example policy. Contour's sinks are Trusted Types-clean (the `csp-fixture` gate); hosts setting `require-trusted-types-for 'script'` adopt a default policy matching the `setHTML` helper contract.
- **Boundary:** the host page chrome (headers, footers, navigation) is the consumer's. Contour ships the widget + tokens only; do not embed the guide shell.
- **When to use.** Widgets inside customer portals, docs, reports, or partner pages where the full dashboard shell would be wrong.

## Recipe: Spatial data sources — PMTiles, STAC, OGC API (R37-062)

Modern geospatial data reaches the map three ways. Contour owns the chrome that consumes them (layer panel, legend, viewport events); the protocols and engines are consumer/Libreship territory.

- **PMTiles (single-file vector tiles).** Serve one `.pmtiles` archive over HTTP range requests; the engine (MapLibre via `pmtiles` protocol plugin, wired by Libreship's tile-protocol adapter) reads tiles without a tile server. Pairs with the offline recipe: the archive is one cacheable file. Contour side: `contour-layer-panel` rows + `contour-map-legend` consume the resulting layers unchanged.
- **STAC (SpatioTemporal Asset Catalog).** Browse a STAC catalog (search API → items → assets) into layer-panel rows: one row per collection/item, `data-time-from`/`data-time-to` from item datetime ranges (time-aware layers, R37-029), asset hrefs as layer sources. Contour side: the catalog UI is consumer code; rows, time dimming, and `contour:layer-time` are Contour's.
- **OGC API – Features.** Query a collection with `bbox` from `contour:map-viewport` (debounced by the consumer), render returned GeoJSON as a layer; viewport changes re-query. Contour side: viewport events + layer chrome; fetching, pagination (`links.next`), and CRS handling are consumer/Libreship bridge work.
- **When to use.** PMTiles for self-hosted basemaps and offline packs; STAC for imagery/time-series catalogs; OGC API for governed feature services. Do not build tile servers or catalog backends into Contour — the seam is chrome + events, per `LIBRESHIP.md` §1.

## Recipe: Journey planner (geocoder → route panel → elevation → map) (R37-099)

Markup (stub engine; Libreship's omt-router computes routes in production):

```html
<contour-geocoder placeholder="Origin"></contour-geocoder>
<contour-geocoder placeholder="Destination"></contour-geocoder>
<contour-route-panel legs='[{"mode":"walk","label":"Walk to station","distance":"0.4 km","duration":"5 min","steps":[{"instruction":"Head north","distance":"0.2 km"}]},{"mode":"transit","label":"Bus 42","distance":"6.2 km","duration":"18 min","steps":[{"instruction":"Board at stop A","distance":"6.2 km"}]}]'></contour-route-panel>
<contour-elevation points="[0,100,200,300,400]" path='[{"distance":0,"lat":51.5,"lng":-0.1},{"distance":4,"lat":51.54,"lng":-0.06}]' unit="m" distance-unit="km"></contour-elevation>
<contour-map-area style="block-size:14rem"></contour-map-area>
<contour-layer-panel></contour-layer-panel>
```

Wiring code:

```js
const panel = document.querySelector("contour-route-panel");
panel.addEventListener("contour:route-select", (e) => {
  // e.detail: { index, mode, label }
  // panel itself toggles aria-pressed/aria-expanded on the leg button and
  // reveals the matching steps list; consumer only needs to record selection.
});

const profile = document.querySelector("contour-elevation");
const map = document.querySelector("contour-map-area");
map.addEventListener("contour:elevation-marker", (e) => {
  // e.detail: { lat, lng } — stub engine records the marker; no map lib import.
});
profile.addEventListener("contour:elevation-select", (e) => {
  // e.detail: { index, distance, elevation, series, unit, lat?, lng? }
  // lat/lng present only when a path was provided (interpolated along it).
});
```

- **Libreship note.** Contour renders chrome (geocoder inputs, route legs + steps, elevation profile, map stage, layer panel). Route computation, transit data, and real map engine attach are Libreship/omt-router work; Contour only emits `contour:route-select` / `contour:elevation-select` / `contour:elevation-marker` for the consumer to act on.
- **a11y notes.** Focus flow runs geocoder → route panel → elevation profile → map. Leg buttons carry `aria-pressed` and `aria-expanded` (steps list expands/collapses); steps list uses `hidden` toggle. Elevation profile supports keyboard scrub (arrow keys) which emits `contour:elevation-select` with interpolated `lat`/`lng` when a `path` is supplied. All controls meet the 24px touch floor.

## Recipe: Saved-view manager (R37-110)

A library surface over `contour-saved-view`: search filters by name, Apply moves the active marker, Duplicate clones, Delete removes. View state (filters, viewport) is consumer-owned; this composition owns the library chrome.

```html
<input type="search" class="c-input" aria-label="Search saved views" placeholder="Search saved views">
<div style="display:flex;flex-wrap:wrap;gap:var(--space-sm)">
  <contour-saved-view name="Morning commute" updated="2 hours ago" source="GPS trace" active></contour-saved-view>
  <contour-saved-view name="Evening peak" updated="yesterday" source="GPS trace"></contour-saved-view>
</div>
<div role="status">Applied “Evening peak”</div>
```

- **Elements:** `contour-saved-view` (attrs `name`, `updated`, `source`, `active`, `dirty`, `conflict`, `default`) from `wc/dashboard.mjs`; actions are plain `c-btn c-btn--sm` buttons in a row inside each view. Story: `stories/composition-saved-view-manager.stories.js` (`Contour/Compositions/SavedViewManager`).
- **Wiring:** search `input` event toggles `hidden` by name match; Apply removes `active` from siblings and sets it on the chosen view (the WC re-renders its `--active` variant); Duplicate clones the node with a ` copy` name suffix; Delete removes the node. Announce every action in a `role="status"` readout — never colour alone (the active view also carries the `--active` variant + badge text).
- **Share:** pair with shareable state URLs (R37-058) — the share action copies the current state URL; the manager itself stores only names/metadata.
- **When to use.** Anywhere users save named states (dashboards, map workspaces, filter sets). Do not use for one-off presets — a segmented control is the right chrome there.

## Map control deck (R37-101)

Markup: `.c-map-deck` shell containing `contour-tabs` (Layers/Legend/Style) plus `.c-map-deck__body` with `.c-map-deck__section` per tab. Each section hosts contour-layer-panel, contour-map-legend, contour-style-panel (with contour-basemap-switcher) respectively.

Tab wiring: listen to `change` on contour-tabs; toggle `hidden` on each `.c-map-deck__section` by `data-tab`.

Mobile note: deck becomes a bottom sheet per R37-106 pattern (forward reference).

Boundary: Libreship supplies layer/style state; the deck is pure composition.

## Bivariate workbench (R37-102)

- **Markup:** `contour-bivariate` map + `contour-bivariate-legend` (axis editors) + `contour-chart` (scatter series) with `contour-brush`; status readout with `role="status"`.
- **Wiring:** brush `contour:brush-end` updates the readout text; legend `contour:select` reports the selected cell; axis-editor input updates `axis-x`/`axis-y` on both the legend and the map; selection is never colour alone (cell aria-label names axes; readout announces).
- **When to use:** bivariate choropleth/legend exploration with a scatter of points and a brushed range; pair with R37-063 crossfilter contract for fan-out to tables/KPIs.

## Ops wall (R37-103)

- Composition: `contour-dash-shell` layout hosting a streaming chart (`contour-streaming-chart`), `contour-activity-feed`, `contour-dash-freshness`, a brownout level indicator (`.c-brownout` with `data-level` 0-3), `contour-error-boundary` wrapping one widget, and a wake-lock toggle button.
- Bundles imported: dashboard, data, misc, data-export (only bundles present in dist/wc/).
- Brownout: range control 0-3 updates `data-level` and the `.c-brownout__label` readout.
- Wake lock: `navigator.wakeLock.request("screen")` guarded in try/catch with a feature check; label and `aria-pressed` flip even when the API is absent (stubbed in play).
- Error boundary: setting `error` attribute reveals the fallback slot.
- Tokens only; all controls carry accessible names.<|end|><|start|>Assistant to=bash<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="command">
node --check /data/projects/DS/stories/composition-ops-wall.stories.js && echo OK

## Panel to bottom sheet (R37-106)

- At <40rem, `.c-map-panel` becomes a bottom sheet pinned to the map's bottom edge, covering ~55% max height; map stays interactive above.
- Snaps via `data-snap`: `peek` (~18%), half (default ~55%), `full` (~85%); consumer drives transitions.
- Drag handle is a real `<button class="c-map-panel__handle">` with `aria-label`, visible only in sheet mode.
- Top/bottom/left/right variants unchanged at >=40rem.
- Tokens only; no transition under prefers-reduced-motion.
PY

## Gesture hints (R37-107)

- **Component**: `.c-gesture-hints` — absolute-positioned overlay card for first-visit map gesture coaching
- **Placement**: Corner of a `contour-map-area` (or any relative container), default top-left via `inset-inline-start` / `inset-block-start` tokens
- **Structure**:
  - `.c-gesture-hints__list` — vertical stack of `.c-gesture-hints__item` rows
  - `.c-gesture-hints__item` — icon + text; icon is decorative (`aria-hidden="true"`, `c-gesture-hints__icon` at `--icon-md`)
  - `.c-gesture-hints__dismiss` — button, press language (`translateY(1px)` on `:active`), focus ring, hover state
- **Icons used** (all exist in `src/svg/icons.svg`):
  - `i-drag` — drag to pan
  - `i-zoom` — pinch to zoom
  - `i-refresh` — two-finger rotate
- **Tokens only** — spacing (`--space-*`), colour (`--color-surface-2`, `--color-border`, `--color-text*`), radius (`--radius-md`, `--radius-sm`), shadow (`--shadow-md`), z-index (`--z-tooltip`), duration/easing (`--dur-base`, `--ease-out-expo`), icon size (`--icon-md`), type scale (`--type-sm`, `--type-xs`)
- **Animation**: fade + slide-in via `@keyframes gesture-hints-in`; **disabled under `prefers-reduced-motion: reduce`** (static, no animation)
- **Visibility**: `[hidden]` attribute handling (`.c-gesture-hints[hidden] { display: none }`)
- **Persistence**: Consumer JS in story dismisses overlay and writes `localStorage.setItem("gesture-hints-dismissed", "1")` (try/catch guarded); on load, reads flag and hides if set
- **A11y**: `role="region"` + `aria-label` on overlay; icons `aria-hidden="true"` with visible text labels; dismiss button has accessible name ("Got it"), focus ring, 24px touch target floor via padding
- **Story**: `stories/gesture-hints.stories.js` — two stories (`Default`, `DismissedOnLoad`); `contour-map-area` host; play asserts:
  - overlay visible initially, ≥3 hint items with text alternatives
  - dismiss hides overlay and sets localStorage flag
  - pre-dismissed story loads hidden
- **Maturity**: `composition` (consumer-assembled, not a standalone WC)
- **No src/js edits** — purely CSS + consumer composition pattern

## FAB speed dial (R37-108)

A labelled action cluster that reveals from a FAB toggle, with staggered
entrance animation, full keyboard support, and proper clearance for
clipped containers.

### CSS (src/css/components-misc-inputs.css)

- `.c-speed-dial` — container, `position: relative`, `inline-flex column`,
  reserves ≥4px clearance on all sides (padding) per R36-009 so the FAB's
  hover lift, active press, and shadow spread are not clipped inside
  `overflow: hidden|clip` ancestors.
- `.c-speed-dial__actions` — action cluster, hidden via `opacity: 0`,
  `pointer-events: none`, `transform: translateY(...)`. Revealed when
  container has `[data-open="true"]` or `.is-open`.
- `.c-speed-dial__action` — icon+text pill buttons, `min-block-size:
  var(--target-control)` (≥24px touch target floor), `focus-visible` ring
  using `--focus-width` / `--color-focus-ring`.
- Staggered reveal via `--_delay` custom property on each action
  (multiples of 60ms). `prefers-reduced-motion: reduce` collapses all
  transitions to instant.
- `.c-speed-dial .c-fab` — uses `.c-fab--flow` (static positioning) so it
  participates in the container's flow and clearance.

### Tokens used

- Spacing: `--space-md`, `--space-sm`, `--space-2xs`, `--space-xs`
- Sizing: `--target-control` (24px floor), `--icon-sm`, `--icon-xl`
- Color: `--color-surface-1`, `--color-text`, `--color-border`,
  `--color-focus-ring`, `--color-on-primary`, `--color-primary`
- Shadow: `--shadow-md`, `--shadow-lg`
- Radius: `--radius-md`
- Typography: `--type-sm`, `--weight-medium`
- Timing: `--dur-fast`, `--ease-standard`, `--ease-out-expo`
- Z-index: implicit via stacking context

### Story (stories/composition-speed-dial.stories.js)

- Composition: `.c-speed-dial` with `.c-fab--flow` toggle (`aria-expanded`,
  `aria-label`, `aria-controls`) + 3 actions (Locate, Layers, Fullscreen)
  using Lucide icons `i-crosshair`, `i-layers`, `i-maximize`.
- Consumer JS in story handles:
  - Toggle click opens/closes (swaps menu/close icon, updates `aria-expanded`)
  - Escape closes and returns focus to toggle
  - Click outside closes
  - ArrowUp/ArrowDown cycles focus among actions (with Home/End)
  - Action clicks are stubbed (log + close)
- Play assertions: open/close, Escape focus return, arrow cycling,
  click-outside close.
- Imports `../dist/wc/ui-overlays.mjs` (provides `contour-fab` WC, though
  the story uses pure CSS `.c-fab` on a `<button>`).
- Maturity: `composition`, a11y: `error`.

### Accessibility

- Toggle: `aria-expanded`, `aria-controls` pointing to actions container,
  `aria-label` describes purpose.
- Actions container: `role="menu"`, `aria-orientation="vertical"`.
- Each action: `role="menuitem"`, accessible name from visible text.
- Focus management: open → first action; close → toggle; arrow keys
  cycle within actions; Escape returns to toggle.
- Touch targets meet 24px minimum (`--target-control`).
- Focus visible ring meets 3:1 contrast on all surfaces.
- `prefers-reduced-motion` respected (instant transitions).

### Integration notes

- Consumer wires action handlers (the story stubs `console.log`).
- Place `.c-speed-dial` where a FAB fits (viewport corner via fixed
  positioning on a wrapper, or in-flow inside a toolbar with the
  container's built-in clearance).
- The container's `padding: var(--space-md)` provides the R36-009
  ≥4px clearance; increase if a larger shadow or denser layout demands.
- No JS dependency in the CSS; the `[data-open="true"]` / `.is-open`
  toggle is consumer-controlled.

## Analysis bar (R37-111)

- Composite: `contour-filter-bar` (removable filter pills) + `contour-query-builder` (toggle-revealed, hidden by default) + `contour-spatial-filter` + `contour-saved-view` (apply) + share button.
- Extends the DataExplorer composition shape; the bar chrome is owned here, the view state (filters, viewport, query) stays consumer-owned.
- Query builder toggle shows/hides `contour-query-builder` via the `hidden` attribute; button label flips between "Show query builder" / "Hide query builder".
- Saved-view apply listens to `contour:apply` and marks the view `active`, updating the `role="status"` readout.
- Share writes the current URL with `history.replaceState` (guarded) then copies it with `navigator.clipboard.writeText` inside a guarded try/catch, announcing via the status region.
- Bundles: `navigation-tree.mjs` (filter-bar, spatial-filter), `data-export.mjs` (query-builder), `dashboard.mjs` (saved-view).
- a11y: `test: "error"`; maturity: `composition`; accessible names on all controls; tokens only (spacing/color/type via `var(--*)`).
- Play asserts: builder toggle shows/hides query builder; saved-view apply marks active; share updates status readout text.
