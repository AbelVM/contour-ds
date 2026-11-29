# Recipe: selection & filter state across map + table + chart

A canonical pattern for keeping a map, a table and a chart in sync without a
global store. Each component owns its own state and emits a `contour:*` event;
the page wires them together. This keeps the components reusable and the
"selected region" logic in the page, not in the system.

## The pieces

- **`contour-map-area`** — emits `contour:map-viewport` (bounds/zoom/center) and
  `contour:map-style`. It does not own a selection.
- **`contour-data-table`** — `selected` attribute (JSON of row keys) and
  `contour:select` event. `visible-columns` (R31-29) narrows the columns.
- **`contour-chart`** — `contour:select` (datum) and `contour:brush` (range).

## Wiring (page-level)

```js
// One selection, three views. The page is the store.
let selected = new Set();

table.addEventListener("contour:select", (e) => {
  selected = new Set(e.detail.keys);
  table.setAttribute("selected", JSON.stringify([...selected]));
  chart.setAttribute("selected", JSON.stringify([...selected]));
  map.setFilter("region", ["in", "id", [...selected]]); // engine call
});

chart.addEventListener("contour:select", (e) => {
  selected = new Set(e.detail.keys);
  table.setAttribute("selected", JSON.stringify([...selected]));
  map.setFilter("region", ["in", "id", [...selected]]);
});
```

## Rules

- **No global store.** The page holds the selection; components are stateless
  views of it.
- **One event shape.** `contour:select` carries `{ keys }` everywhere; the page
  maps keys to whatever the engine needs.
- **Filter is a query, not a mutation.** The map's `setFilter` is the engine's;
  Contour only chrome-wires it (see `tools/lib/map-wiring.mjs`).
- **Empty selection = no filter.** `selected.size === 0` clears the engine filter.