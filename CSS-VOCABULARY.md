# CSS vocabulary classification — Contour

Machine-readable distinction between the kinds of class the system ships.
`dist/contour.components.json` is the authority for blocks/elements/variants/states;
this document classifies the *role* of a class.

## Kinds

| Kind | Prefix / shape | Example | Public API? |
|---|---|---|---|
| Block | `.c-<block>` | `.c-card` | yes |
| Element | `.c-<block>__<element>` | `.c-card__title` | yes (light-DOM descendant; shadow `::part`) |
| Variant | `.c-<block>--<variant>` | `.c-card--raised` | yes |
| State hook | `.is-*` / `[data-*]` / `:state()` | `.is-loading`, `:state(data-invalid)` | yes |
| Modifier (global) | `variant`/`size`/`color` attrs | `variant="primary"` | yes (closed vocab per block) |
| Composition primitive | unprefixed layout | `.container`, `.section`, `.stack` | yes |
| Guide-only | `ds-` | `.ds-panel`, `.ds-rail` | no (never shipped in src/) |
| Deprecated | `@deprecated` marker | (listed in check-layout ledger) | shipped, removal pending |

## Rules

- The light-DOM layer does **not** expose `::part()` hooks: a `part=` attribute
  on a light-DOM node is inert, so element classes there are themed with
  ordinary descendant selectors (`.c-card .c-card__title`). The shadow layer
  (`src/js/wc/shadow.mjs`) keeps real `::part()` hooks on the nodes it
  generates inside shadow roots. Style each layer through its own mechanism —
  see `INVENTORY.md` §Parts. Do not describe a light-DOM element class as a
  `::part` API.
- A class resolving in CSS is not automatically a good public API. Public
  modifiers must be closed per block (R12 gap: global `variant`/`size`/`color`
  can imply support a block does not implement).
- State hooks (loading/error/empty/skeleton) should be standardized across all
  data components, including announcement and retry semantics.
- Guide-only classes (`ds-`) never appear in `src/`.
- **Static vs interactive (R34-81).** A block is *interactive* iff a `contour-*`
  custom element backs it — the element is the behavior, and it is listed with
  its events in `LIFECYCLE-MATRIX.md` (a block with no element and no
  `contour:*` event is CSS-only and *static*). A static block must never be
  described as if it had JS behavior: styling `.c-card` gives you a surface, not
  a widget; the interactive contract starts at `<contour-card>` and its events.
  When in doubt, the registry (`dist/contour.components.json` / the
  `custom-elements.json` manifest) is the authority for which blocks have an
  element.
- **List markers (R34-78).** The reset is scoped to *classed* lists only —
  `ul[class], ol[class] { list-style: none; padding: 0 }` in `base.css`. A
  component list (`.c-menu`, `.c-tabs`, `.c-timeline__list`, …) drops its
  markers intentionally because the block draws its own structure; an
  *unclassed* content list (prose `<ul>`/`<ol>`) keeps its native markers and
  indentation, and a nested unclassed list inside a classed one keeps its
  markers too (the selector matches only the classed element). Marker removal is
  therefore always opt-in by adding a class — never a blanket reset that strips
  semantics from content lists.
- Deprecated items ship for at least one minor release with a console warning,
  then are removed in the next major (see AGENTS.md deprecation policy).

## Breakpoint ledger (R34-92)

`@media` queries cannot read `var()`, so a breakpoint cannot be a token. The
width thresholds are instead a closed ledger, enforced by
`tools/check-breakpoints.mjs` (in the `doctor` sweep): a sheet may only use a
threshold in this list, and the list may not name a threshold no sheet uses.

| Threshold | Role |
|---|---|
| `30rem` | narrow phone — single-column collapse (patterns, brand) |
| `40rem` | phone → tablet (dashboard, charts, cards, map chrome) |
| `48rem` | tablet — overlay/shell reflow (overlays, shell) |
| `52rem` | base layout step (base) |
| `56rem` | small desktop (patterns) |
| `60rem` | brand header step (brand) |
| `64rem` | desktop (patterns, dashboard) |
| `78rem` | wide desktop (patterns) |

To add a step, add it here **and** to `LEDGER` in `check-breakpoints.mjs` in the
same change; the gate fails if the two disagree. Re-typing an existing threshold
in a new sheet is allowed (the gate only checks the value is ledgered), but
prefer reusing the ledger value so the layout cannot jump at a bespoke edge.

## Motion contract — calm by default (R25-07)

`src/css/base.css` applies a universal reset in `@layer base`:
`transition-duration: 0.01ms; animation-duration: 0.01ms;
animation-iteration-count: 1`. There is **no `no-preference` restore** — an
earlier comment claimed one that never shipped. Motion is opt-in:

- **Contour components** opt in by declaring `transition:` shorthands in
  `@layer components`, which outranks the base-layer reset.
- **Consumer outer-tree rules**: unlayered author CSS already outranks any
  layered reset, so a consumer's own page-level motion is unaffected.
- **Foreign shadow hosts — the cross-tree trap**: the reset is outer-tree, and
  an outer-tree normal declaration beats an inner `:host` normal declaration
  regardless of specificity or layers. A widget's own shadow-tree motion
  (e.g. a Lit `@starting-style` entry fade) is therefore clamped by default.
  The opt-in extends the existing `[data-motion]` vocabulary — no second
  switch: `<div data-motion="running">…</div>` around the hosts, or
  `data-motion="running"` on the host itself, stops the reset matching inside
  that scope, and the consumer's declared durations run. The lift is
  outer-tree (the reset is outer-tree, so the lift must be too); it is
  implemented as a `:not(:where(…))` exclusion on the reset, which keeps the
  reset at zero specificity.
- `[data-motion="paused"]` holds `animation-play-state` (the WCAG 2.2.2 reader
  pause, driven by `[data-motion-toggle]` in `src/js/ds.js`); `auto` is the
  absence of the attribute.
- `prefers-reduced-motion: reduce` collapses everything — that block is
  `!important` and outranks the opt-in.

Enforced by `tools/audit/calm-motion.mjs`: a foreign `:host` transition stays
still by default, animates under the opt-in (duration and a mid-flight sample),
and stays still under emulated reduce.

## Inventory

- Blocks: 214 (dist/contour.components.json)
- Composition primitives: 24 (check-layout.mjs)
- Guide-only classes: 1 (chart-paper is guide-only; ridgeline removed)
- Deprecated: 3 (check-layout.mjs ledger)
