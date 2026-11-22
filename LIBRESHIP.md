# Contour ↔ Libreship Integration Guide

This guide defines the integration contract between Contour (the design system) and Libreship (the spatial geospatial platform and routing engine).

---

## 1. Ownership boundary

| Concern | Owner | Details |
|---|---|---|
| **Design system** | Contour | Tokens, typography, surfaces, focus/target rules, generic controls/forms/tables/overlays/layout, chart grammar, WC wrappers. |
| **Map engine & lifecycle** | Libreship | MapLibre/Mapbox instance lifecycle, layers, viewport/projection, WebGL render pipelines, workers, spatial algorithms, domain data, product-specific map widgets. |
| **Map chrome** | Shared Seam | Contour provides HTML/CSS map chrome (toolbars, controls, coordinate readout, compass, scale bar, legend, panels). Libreship wires engine events via `attachMap()`. |

Contour stops at map chrome. No map engine, tile pipeline, projection math, or spatial analysis runtime belongs in Contour.

---

## 2. Recommended imports and bundles

Libreship should **not** import the all-in `contour-wc.esm.js` convenience bundle in production. Instead, consume per-family bundles and the data surface CSS:

### Stylesheets

```css
/* 1. Core + Data surface styles (tables, charts, KPIs, dashboard layouts) */
@import "contour-ds/surfaces/contour-data.min.css";

/* 2. MapLibre chrome reset and control theming */
@import "contour-ds/map-chrome/maplibre";
```

### Web Components (Per-Family)

Import only the families required for the active view:

```js
// Spatial dashboards, charts, tables, KPIs:
import "contour-ds/wc/data";

// Map chrome controls, scale bar, time slider, layer panel:
import "contour-ds/wc/map";

// Filter controls, range sliders, comboboxes, selects:
import "contour-ds/wc/forms";

// Split views, resizable containers, buttons:
import "contour-ds/wc/interaction";

// Dialogs, drawers, toasts, tooltips:
import "contour-ds/wc/feedback";
```

*(Note: extension mapping allows bare family imports like `contour-ds/wc/data` or explicit `.mjs` like `contour-ds/wc/data.mjs`).*

---

## 3. Component maturity and stability for Libreship

| Component | Status | Role in Libreship |
|---|---|---|
| `contour-table` / `c-table` | **Stable** | Spatial feature tables, sorting, column filtering, row selection, pagination. |
| `contour-chart` / `c-chart` | **Stable** | Time series, histograms, bivariate matrix, chart grammar with dash patterns. |
| `contour-kpi` | **Stable** | Metric summary cards with sparklines and delta indicators. |
| `contour-time-slider` | **Stable** | Temporal playback control with scrub, play/pause attributes, and speed cycle. |
| `contour-scale-bar` | **Stable** | Viewport-responsive scale bar. |
| `contour-coordinate` | **Stable** | Latitude/longitude/zoom readout. |
| `contour-compass` | **Stable** | Bearing indicator and North reset button. |
| `contour-split-view` | **Stable** | Resizable map vs. data table workspace splits. |
| `contour-combobox` / `contour-select` | **Stable** | Form-associated layer and filter selectors with multi-value support. |
| `contour-dialog` / `contour-drawer` | **Stable** | Native dialog modal containment with `showModal()`, `open`, `returnValue`. |
| `contour-layer-panel` | **Active** | Flat layer visibility and reorder panel; emits `contour:layer-*` events. |
| `contour-dash-shell` / `contour-dashboard-grid` | **Scaffold** | Visual scaffolds. Libreship should provide its own workspace docking/persistence engine if multi-window docking is needed. |
| `contour-hexbin` / `contour-isochrone` | **Composite** | Spatial presentation hosts that render accessible item readouts (hexbin cells, isochrone rings) and emit `contour:select`. WebGL rendering stays in Libreship/Deck.gl. |
| `contour-flow-map` | **Composite** | Renders node chips — marks stay chips, no edge geometry. A `flows`/`edges` JSON attribute renders an accessible summary table, one row per edge (source → target ± magnitude). WebGL rendering stays in Libreship/Deck.gl. |

---

## 4. Bridge: tokens and CSS

- **Cascade Layers — the first statement wins.** Contour declares `@layer tokens, base, components, utilities;` (`src/css/ds.css`). The FIRST `@layer` statement in the document fixes the layer order for the whole page — including one inside an imported dependency. A consumer reset that arrives in a later statement (or unlayered, which beats every layer) lands after `components` and silently overrides the system. Declare the full order in the consumer entry stylesheet, before any Contour import, and position product rules explicitly:
  ```css
  /* First statement of the entry sheet — before any Contour @import */
  @layer tokens, base, components, utilities, product;

  @import "contour-ds/surfaces/contour-data.min.css";
  @import "contour-ds/map-chrome/maplibre";

  @layer product {
    /* Product styles: after utilities by declared order, so they win. */
  }
  ```
  A consumer reset belongs in `base` (or a layer declared before `components`) — never in a layer whose first appearance is after Contour's statement has already fixed the order.
- **Token Aliasing:** Consumers migrating legacy `--ls-*` properties can alias them in `:root`. Alias the semantic tokens — there is no `--color-brand`; the primary family is `--color-primary`, `--color-primary-hover`, `--color-primary-active`, `--color-primary-text`, `--color-primary-solid`, `--color-primary-soft` and `--color-on-primary` (`src/css/tokens.css`):
  ```css
  :root {
    --ls-color-brand: var(--color-primary);
    --ls-color-bg: var(--color-canvas);
    --ls-color-surface: var(--color-surface-1);
    --ls-chart-1: var(--chart-cyc-1);
  }
  ```
  The brand ramp (`--brand-*`) derives from `--brand-hue`, which re-tints only from `:root` — a `--brand-hue` override on a descendant does nothing, because `var()` inside a custom property resolves eagerly. Sub-tree re-tinting goes through `.c-theme-scope`, which re-derives the whole brand layer.
- **Themes & Scoping:** Contour ships exactly two themes, light and dark, resolved by `light-dark()`. The switch is `color-scheme`: `html { color-scheme: light dark }` follows the OS, and a `<meta name="color-scheme" content="dark">` (or `content="light"`) in `<head>` overrides it — `base.css` maps the meta onto `:root`. Contour declares no named theme sets: `[data-theme]` is a consumer extension point, declared nowhere in `src/` (`tokens.css` §17). A product that wants a third theme declares its own `[data-theme="…"]` block that re-points the semantic tokens it changes and sets `color-scheme` in the same block — otherwise form controls, scrollbars and the `<select>` picker keep the previous scheme. For sub-tree theming (e.g. a dark map overlay inside a light dashboard), wrap in `.c-theme-scope`.

### Motion: calm by default (consumer contract)

Contour's base layer applies a universal stillness reset (`src/css/base.css`, inside `@layer base`):

```css
*,
*::before,
*::after {
  transition-duration: 0.01ms;
  animation-duration: 0.01ms;
  animation-iteration-count: 1;
}
```

Every browser gets the calm version by default — not only those answering `prefers-reduced-motion: reduce`, which re-asserts the same durations with `!important`. Contour's own components opt back in through `transition:` / `animation:` shorthands in `@layer components`, which beat the base-layer reset inside Contour's own trees.

**The cross-tree trap.** The document-level `*` reset matches a custom-element host from the outer tree. For normal declarations, outer-tree rules beat inner `:host` rules regardless of specificity or layers — so a foreign shadow host's `:host { transition: … }` is killed by the reset, silently.

**Opt-in.** Motion is restored through the `[data-motion]` vocabulary — one attribute, no second switch; see `CSS-VOCABULARY.md` for the opt-in mechanics. The vocabulary today carries `paused` / `running` (`animation-play-state`, `src/css/utilities.css`); the duration opt-in extending it for foreign hosts lands with the motion contract work (R25-07).

---

## 5. Bridge: events and state

Contour components communicate upwards via standard, bubbling, composed `contour:*` events. The frozen vocabulary is `CONTOUR_EVENTS` in `src/js/wc/core.mjs`; the detail shapes below are held against it by `node tools/check-libreship.mjs`. Payload keys are unions across emission sites — a given component passes only its own subset.

- `contour:filter-change` — Filter bar, combobox, or table filter committed. Detail: `{ source, filter }`.
- `contour:time-change` — Time slider scrubbed or playhead moved. Detail: `{ progress, value }`.
- `contour:layer-visibility` — Layer visibility toggled. Detail: `{ layerId, name, visible }`.
- `contour:layer-toggle` — Layer switch toggled. Detail: `{ layerId, name, visible }`.
- `contour:layer-reorder` — Layer order changed. Detail: `{ layerIds }` — the full ordered array of layer ids after the move, not a from/to index pair.
- `contour:select` — A mark, row or item selected. Detail is a multi-key union; each emission site passes its own subset: chart marks `{ series, index }` (titled marks add `value`), map marks — hexbin cells, flow-map nodes, isochrone rings — `{ index, label }`, table selection `{ rows }`, grid cells `{ value }`. The full vocabulary union is Detail: `{ area, col, expanded, href, index, key, label, labels, path, range, result, row, rows, series, value }`. No `id`, `item` or `selected` key exists — do not code against one.

Libreship listens for `contour:*` events on container roots and maps them into its state store (e.g. Zustand, Redux, or Signals). In reverse, Libreship drives Contour components by setting DOM attributes (`value`, `filter`, `is-playing`, `current-time`, `open`).

---

## 6. Map engine seam

`contour-map-area` acts as a composition host for map chrome:

```html
<contour-map-area id="main-map">
  <div id="maplibre-container"></div>
  <contour-compass slot="top-right"></contour-compass>
  <contour-time-slider slot="bottom"></contour-time-slider>
  <contour-scale-bar slot="bottom-left"></contour-scale-bar>
</contour-map-area>
```

The adapter seam:
```js
const mapArea = document.querySelector("#main-map");
mapArea.attachMap(maplibreMapInstance);
```
Contour chrome listens to map area attachment to query `getViewport()` or forward zoom/bearing requests through duck-typed events without taking a hard dependency on MapLibre GL.

---

## 7. Provenance: composing multi-source lineage

`contour-provenance` is a flat, single-source readout over scalar attributes — `source`, `confidence`, `resolution`, `coverage`, `warning`, `methodology`. It renders as a labelled group with a polite live region (revisions announce), and models confidence as `high` / `medium` / `low`; any other value renders as unknown. There is no `items` / `sources` array contract — an array form is demand-gated and not shipped, so do not code against one.

To present multi-source lineage today, compose one instance per source inside a labelled group; the aggregation computation (which sources feed which widgets, rolled-up confidence) stays consumer-owned per §1:

```html
<div role="group" aria-label="Data lineage">
  <contour-provenance
    labels='{"provenance":"Road graph provenance"}'
    source="OSM extract, 2026-11" confidence="high"
    resolution="1 m" coverage="metro area"></contour-provenance>
  <contour-provenance
    labels='{"provenance":"Elevation provenance"}'
    source="SRTM v3" confidence="medium"
    warning="voids interpolated"></contour-provenance>
</div>
```

A `<fieldset>` with a `<legend>` works the same. Give each instance a distinct accessible name through its `labels` JSON (`{"provenance": "…"}`): the element sets `aria-label` from that key on every render, overwriting a hand-set `aria-label`.
