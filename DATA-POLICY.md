# Data component policy — Contour

Shared policy for all data components (table, grid, tree, chart, kpi, stat,
readout, metrics, instrument, timeline, survey, measure, contour-plot, hexbin,
flow-map, isochrone, catchment).

## Invalid / missing data

- `null`, `undefined`, `NaN`, empty arrays, and malformed JSON are treated as
  "no data", not as errors. Render the empty state (`empty` attribute or
  default "No data").
- A parse failure on a `data`/`series`/`src` attribute is logged to console
  in debug mode and renders the empty state; it never throws out of render().
- Numeric formatting returns the raw value when `Intl` fails (formatValue).

## Stale / offline / retry

- `loading` attribute → loading state with optional skeleton count.
- `error` attribute → error state with optional `retry` button emitting
  `contour:retry` with `{ src }`.
- `brownout` / `brownout-level` → degraded presentation, not an error.
- Async components use the shared loader (`states.mjs`: loadRemote, remoteData,
  renderStates, renderEmpty, wireStates) with timeout/abort/retry/disconnect
  cleanup. Cache policy and stale-while-refreshing are per-component but must
  use these primitives.

## Announcements

- Loading/error/empty states are not live regions themselves; the host's
  `aria-busy` reflects loading. Toasts for async failures go through
  `#toast-host`.
- Value changes announce via the component's existing role (progressbar,
  status, etc.), not via a new live region.

## Responsive table strategy (R34-93)

A `table.c-table` is wide by nature; the responsive contract is one of three
explicit modes, never an implicit squeeze:

- **Scroll (default).** The table lives in a `.c-table-wrap` scroller
  (`overflow: auto`) so columns keep their width and the page never scrolls
  sideways. `tools/audit/check-reflow.mjs` refuses a rendered `table.c-table`
  without a `.c-table-wrap` ancestor — a bare table is a markup omission, not a
  missing capability. The wrap is a keyboard scroller per INTERACTION.md
  §Scroll containers.
- **Pinned column.** A leading identity column (row label, name) may be pinned
  with `position: sticky` on its cells so context survives horizontal scroll;
  the pin is opt-in per table, not a default, and must not create a nested
  scroller.
- **Card alternative.** At a narrow breakpoint a table may switch to a card
  list (each row a `.c-card`, each cell a labelled fact) when columns cannot be
  reduced. This is a per-product composition choice built from existing blocks;
  the system ships the scroller and the card, not a `data-card` mode on the
  table.

The rule: a table never overflows the page (check-reflow), a wide table scrolls
inside its wrap, and a card alternative is composed from `.c-card`, never
conjured by the table.

## Performance

- Virtualized components (virtual-list, data-grid, tree-grid) must preserve
  semantic completeness (row/item counts, focus) and document overscan policy.
- Rebuild lifecycle is acceptable for small wrappers; high-volume components
  should set `updateMode = "keyed"` and use `ensure()`.

## Testing

- Every data component must be tested with null/NaN/empty/malformed input,
  timeout, abort, retry, and disconnect (R12-08, R12-31).
