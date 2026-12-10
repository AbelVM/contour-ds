# Recipes: presence, deck.gl, DuckDB, adapter parity (R37-050/086/092/093)

## Presence chrome spike (R37-050)

Spike verdict: chrome only, transport consumer-owned. Contour renders
remote cursors/follow state as absolutely-positioned chips inside the
map/dashboard surface; the consumer owns the socket, identity, and
conflict policy. The spike ships the render contract, not a transport:

```html
<div class="c-presence" aria-hidden="true">
  <span class="c-presence__cursor" style="--x: 42%; --y: 30%">Ada</span>
  <span class="c-presence__cursor" style="--x: 61%; --y: 55%">Bo</span>
</div>
```

Cursors are `aria-hidden` (presence is ambient, not content); follow
state is consumer-owned (a click on a cursor chip the consumer wires).
No identity, no auth, no storage — by design.

## deck.gl overlay chrome (R37-086)

Extends the map-chrome contract (`check-map-chrome`) to deck.gl overlays:
the overlay canvas sits under Contour chrome, tooltips/pickers render
through `.c-map-popup`, and layer controls use the shipped blocks.
Tokens only — no raw colours in overlay CSS; the gate scans
`integrations/deckgl/` the same way it scans `src/css/map-chrome.css`.

## Query-builder → DuckDB joint recipe (R37-092)

Contour chrome (query builder blocks, result table/grid), Libreship
DuckDB engine (SQL execution, worker). The seam is the consumer's own
binding: the builder's `contour:change` carries structured clauses; the
engine compiles and runs; results return as rows the table renders.
Neither side owns the other's half.

## Adapter chart parity contract (R37-093)

Contour publishes the chart contract (spec schema, events, tokens);
Libreship adapters implement it for ECharts/ChartJS. Parity means: same
spec in, same accessible name/table out, same chart events (e.g.
`contour:chart-zoom`), dash-pattern series encoding preserved. The contract fixture is
`dist/contour.event-schemas.json` + the chart-spec schema gate; an
adapter that cannot honour dash patterns or the data table is not
parity-complete and must say so in its capability declaration
(R37-089 negotiation).
