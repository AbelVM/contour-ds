# Recipe: identity-first brushing & linking across map + table + chart

A canonical pattern for keeping a map, a table and a chart in sync without a
global store. Each component owns its own state and emits a `contour:*` event;
the page wires them together. This keeps the components reusable and the
"selected region" logic in the page, not in the system.

## The identity-first rule

A selection is a set of **stable datum identities**, never row positions or
colours. The page holds one selection object; every view is a projection of it.
The canonical selection datum is:

```js
{ key, source, kind, additive, value }
```

- `key` — the stable identity of the datum (a domain id, not an array index).
  It survives sort, filter, page and scroll, so a selection made on page 1 is
  still the same datum on page 3.
- `source` — the component that produced the selection (`"table"`, `"chart"`,
  `"map"`, …), so a view can tell a user-driven change from a programmatic one.
- `kind` — what the identity addresses (`"row"`, `"datum"`, `"feature"`,
  `"range"`, …).
- `additive` — whether this change adds to the existing selection (`true`, e.g.
  a modifier-click or a brush that unions) or replaces it (`false`).
- `value` — the payload the source emitted (a key, a `[low, high]` range, a
  feature id, …); the page maps it to whatever the engine needs.

This mirrors the cross-component composition schema (R34-176): selection,
viewport, filter, export, freshness and engine-status events all carry a
`source` and a `kind` so a page can route them without guessing.

## The pieces

- **`contour-map-area`** — emits `contour:map-viewport` (bounds/zoom/center) and
  `contour:map-style`. It does not own a selection; it chrome-wires the engine.
- **`contour-data-table`** — `selected` attribute (JSON of row keys) and
  `contour:select` event. `visible-columns` (R31-29) narrows the columns.
- **`contour-chart`** — `contour:select` (datum) and `contour:brush` (range).

## Wiring (page-level)

```js
// One selection, three views. The page is the store.
// selection = { key, source, kind, additive, value } | null
let selection = null;

function applySelection(next) {
  selection = next;
  const keys = next ? [next.key] : [];
  table.setAttribute("selected", JSON.stringify(keys));
  chart.setAttribute("selected", JSON.stringify(keys));
  // Filter is an engine call, keyed by identity — never by row index.
  map.setFilter("region", next ? ["in", "id", keys] : null);
}

table.addEventListener("contour:select", (e) => {
  applySelection({ key: e.detail.key, source: "table", kind: "row", additive: e.detail.additive ?? false, value: e.detail.value });
});

chart.addEventListener("contour:select", (e) => {
  applySelection({ key: e.detail.key, source: "chart", kind: "datum", additive: e.detail.additive ?? false, value: e.detail.value });
});

chart.addEventListener("contour:brush", (e) => {
  applySelection({ key: e.detail.range, source: "chart", kind: "range", additive: e.detail.additive ?? true, value: e.detail.range });
});
```

## Rules

- **No global store.** The page holds the selection; components are stateless
  views of it.
- **Identity, not position.** `key` is a domain id; it survives sort, filter,
  page and scroll. Never key a selection on the row's array index.
- **`additive` is explicit.** A brush or modifier-click unions (`additive: true`);
  a plain click replaces (`additive: false`). The page decides, the source only
  reports intent.
- **Filter is a query, not a mutation.** The map's `setFilter` is the engine's;
  Contour only chrome-wires it (see `tools/lib/map-wiring.mjs`).
- **Empty selection = no filter.** `selection === null` clears the engine filter.