# Performance and memory policy — Contour

## Budgets (lab, deterministic)

- 1k rows: table render < 100 ms; 10k rows: < 500 ms (virtualized).
- 100 series chart: < 200 ms.
- 1k tree nodes: < 200 ms.
- Repeated connect/disconnect (100 cycles): no leaked timers, observers,
  requests, document listeners, or generated nodes.
- Mixed page (3+ families): long tasks < 50 ms, input delay < 100 ms,
  CLS < 0.1, DOM growth bounded.

## Per-component mount/render budgets (R33-62)

Each component's `render()` + `enhance()` pass (mount → style + layout, p75
across five warm mounts) must stay under these ceilings on the lab Chromium
profile. A component that exceeds its budget is a performance bug, not a
tuning opportunity.

| Family | Example components | Mount + render budget |
|---|---|---|
| Form controls | `contour-input`, `contour-select`, `contour-range` | 8 ms |
| Buttons & badges | `contour-btn`, `contour-badge`, `contour-chip` | 4 ms |
| Data display | `contour-kpi`, `contour-meter`, `contour-gauge` | 12 ms |
| Charts | `contour-chart`, `contour-sparkline`, `contour-donut` | 30 ms |
| Tables | `contour-table` (100 rows) | 60 ms |
| Overlays | `contour-dialog`, `contour-drawer`, `contour-sheet` | 10 ms |
| Navigation | `contour-menu`, `contour-tree`, `contour-tabs` | 15 ms |
| Map chrome | `contour-map-panel`, `contour-layer-panel` | 20 ms |
| Composition | `contour-panel`, `contour-dash-shell` | 8 ms |

These are ceilings for the initial render only; re-render on attribute change
should be significantly cheaper (keyed reconciliation, `ensure()`). The
`perf-budget.mjs` gate asserts these per-family budgets in real Chromium: it
mounts and re-renders one representative component per family and compares the
p75 of **mount → style + layout** and of a host-driven `requestRender()` to the
ceiling, with the painted frame reported beside (R34-141).

## Measurement

- `tools/audit/perf-budget.mjs` enforces the budgets above in a real Chromium
  page that links the shipped `dist/contour.min.css` and runs the shipped
  `dist/contour-wc.min.js`. Each workload is mounted five times after one
  warm-up pass; the gate compares the p75 of **mount → style + layout** (the
  component's own main-thread cost) and prints the p75 of **mount → painted
  frame** beside it. The painted number includes the fixed vsync wait and is
  reported, not budgeted, so a slow compositor cannot be mistaken for a slow
  component. A deliberate 60 ms task proves the long-task observer reported
  before a zero is read as evidence.
- `tools/check-large-data.mjs` keeps the jsdom shape checks (markup volume,
  lifecycle cycles) where a browser is not required, and attributes its own
  1k-row overage to jsdom rather than publishing it as a budget.
- `tools/audit/glass-budget.mjs` measures the translucent surfaces over a
  moving canvas at 6× CPU with software rasterisation — a low-power lab proxy,
  not a physical phone. The shipped `.c-header` (16 px), `.c-toolbar` (12 px)
  and `.c-dash-toolbar` (14 px) hold p75 16.7 ms with 0 % slow frames; a
  full-screen blur control shows 4.4–6.7 % slow frames, so the zero is not a
  blind instrument. Every blur surface resolves to `backdrop-filter: none`
  under `prefers-reduced-transparency: reduce`.
- `tools/audit/paint-budget.mjs` is the rest of the paint matrix (R34-146): it
  measures the per-frame paint cost of backdrop blur, a sticky header under
  scroll, a `content-visibility: auto` list, a 100-series SVG, a canvas backing
  store, a shadow stack, a `light-dark()` recalculation and the forced-colour
  paint path, each held at a 60 fps p75 with under 6 % slow frames. A
  full-frame readback sensitivity arm at 6× CPU proves the sampler can see a
  per-frame cost, so the zeros are evidence.
- `tools/audit/wc-contract.mjs` covers load/render/rerender/leak for a slice.
- Endurance and contention budgets (R12-07, R12-32) are not yet automated.
- Field measurement: opt-in hook for INP-shaped interaction timing with
  component-family attribution, no user content collected, no mandatory
  runtime dependency (R12-34).

## Rules

- Avoid rebuilding large generated trees for small attribute changes; use
  `updateMode = "keyed"` and `ensure()`.
- `content-visibility: auto` only on long off-screen lists with
  `contain-intrinsic-size`; never on anchor targets or map-layout containers.
- `contain: layout` on self-contained component roots.
- No PurgeCSS in shipped pipeline (R12-21 rejected).
