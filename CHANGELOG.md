# Changelog

Notable changes to Contour, in [Keep a Changelog](https://keepachangelog.com/)
form. The project follows [Semantic Versioning](https://semver.org/).

## [1.21.1] - 2026-12-15

Patch release: light-theme colour punch retune plus Storybook workshop
improvements. No component, token-name, event or attribute changes;
compatibility range `>=1.17.0 <2.0.0` unchanged. Census unchanged:
278 components, 337 tokens, 422 custom elements. Dark-theme values and
the `#14b8a6` / `#f20084` 500 anchors are untouched.

### Changed

- **Light theme colours deepened and saturated:** the light branches of
  the 600/700/800 primitive steps (Tidal, Lumen, Plasma, Sol, Clay), the
  brand ramp (`--brand-600/700/800`, in both `:root` and
  `.c-theme-scope` — the scope had drifted to a paler 61% step), chart
  series 1–12, the sequential and cyclic ramps, and the heat scale's
  light steps now sit deeper with more chroma, so they read as vivid
  signals on near-white surfaces instead of toned-down tints. Worst
  light pairs move from below the 3:1 non-text floor to clear margins
  (data/info 2.96→3.71:1, warning 2.65→3.64:1, chart-10 2.96→3.61:1
  against surface-3; primary 3.55→4.79:1 against white). Soft tints
  (`--color-*-soft`, selection, focus halo, chart selection) deepen
  from ~94% to 90–93% lightness, and canvas/surface-2/code/track gain
  a step of separation. Text pairs keep their floors with margin
  (text-subtle 6.69:1, on-primary 4.68:1 on surface-3/primary).
  `@property` initial-values for the chart ramps move with the tokens.
- **Storybook workshop:** typed attribute controls (number attributes
  get number controls, JSON-valued attributes are labelled as text),
  an RTL (`dir`) toolbar toggle, and a fuller story sort order.
  Dev-only; no shipped surface changes.

### Fixed

- **`.c-theme-scope` brand drift:** the scope's `--brand-600` was
  `oklch(61% …)` while `:root` declared 50%, so scoped primaries
  rendered paler than root primaries in light theme. Both now declare
  the same ramp.

## [1.20.0] - 2026-12-15

Minor release: tree-shaking overhaul and god-file splits. No component,
token, event or attribute changes; compatibility range `>=1.17.0 <2.0.0`
unchanged. Census unchanged: 278 components, 337 tokens, 422 custom
elements.

### Added

- **Tree-shaking gate (`tools/check-tree-shaking.mjs`, doctor + CI):**
  proves pure shared modules drop out of consumer bundles while
  registration modules survive. A `formatValue`-only import now bundles
  at 1,345 bytes (was 15,246) under esbuild and 2,002 bytes under Vite.
- **Per-fragment WC entry points:** every family fragment is importable
  on its own (`contour-ds/wc/map-area.mjs`, `wc/ui-grids.mjs`,
  `wc/ui-pickers.mjs`, …); family barrels (`wc/map.mjs`, `wc/data.mjs`)
  keep registering the whole family. Family bundles
  (`contour-wc-<family>.esm.js`) now import only the shared-core names
  they reference (21–50 of 95).
- **Per-surface pattern sheets:** `patterns.css` carved into
  `patterns-core.css`, `patterns-workspace.css` (core),
  `patterns-landing.css` (landing), `patterns-docs.css` (docs) and
  `patterns-dashboard.css` (data). Surface bundles shrink accordingly
  (core 238→230 kB, docs 255→250 kB, data 327→322 kB, landing 246→242 kB
  minified).

### Changed

- **`sideEffects` narrowed:** `package.json` no longer declares blanket
  `**/*.js`/`**/*.mjs`. Only registration bundles/modules are listed;
  pure modules (`wc/core*`, `svg`, `behaviours`, `states`, `device`,
  `glyph`, `map-shared`, `data-buffer`, `chart-*` and the
  `contour-wc-core` bundle) are tree-shakeable. `window.ContourEvents` /
  `window.ContourMessages` now publish (frozen) on first element
  registration instead of at import, and the remote-data document
  lifetime policy wires on first `loadRemote()` — importing a pure
  helper no longer runs either.
- **God-files split along section boundaries** (barrels preserve every
  existing import path): `map.mjs` → `map-controls/-layers/-area/
  -shell/-legend` + `map-shared`; `data-chart.mjs` → `data-chart-extra`
  + `data-buffer`, `chart-canvas`, `chart-worker`, `chart-dom`;
  `ui-overlays.mjs` → `ui-popovers` + `ui-palettes`; `ui-data.mjs` →
  `ui-lists` + `ui-grids`; `ui-inputs.mjs` → `ui-pickers` + `ui-fields`;
  `core.mjs` → `core-events/-messages/-format/-geo/-url` (re-exported).

### Removed

- **`patterns.css`** — replaced by the five `patterns-*.css` sheets
  above. Consumers linking `src/css/patterns.css` directly should link
  `ds.css` or the surface bundle instead. (The component contract's
  sheet lists move with it; `check-api-compat` baseline regenerated.)

### Fixed

- **Dead imports:** ~180 unused imported names removed across WC
  fragments, tools and tests (copy-pasted import blocks).
- **Import cycle:** `tools/lib/a11y.mjs` ↔ `tools/lib/components.mjs`
  broken by passing the contract into `buildA11y(contract)`.
- **`stripWc` re-exports:** the build now drops `export {…} from` lines
  when concatenating fragments (caught by the `data-buffer` split).

## [1.19.2] - 2026-12-14

Patch release: four fixes from the round-3/4 catalog audit follow-ups
(contour-1.19-gaps.md items 8-11). No API changes; compatibility range
`>=1.17.0 <2.0.0` unchanged.

### Fixed

- **KPI count-up widened the page:** the count-up overlay layer (`.c-kpi__count`) now clips its text (`overflow: hidden`). Mid-animation it held an unformatted float (`20.672116000202376`) whose unbreakable string overflowed the layer box and widened `scrollWidth` by 56-67px at narrow widths for the ~900ms count — intermittent horizontal page scroll, caught by `sticky-stress`.
- **Hexbin cell text failed AA (gap 8/9):** the value ramp narrows from 20-80% to 20-55% primary and cell text is `--color-text-strong`. Worst case over the ramp is now 6.7:1 (light) / 4.9:1 (dark), up from 3.15:1 on the primary tint. The legend swatch follows the new top step.
- **Tabs observer microtask loop (gap 10):** `contour-tabs`' child observer now ignores nodes already in the base class's authored snapshot. The reset/restore path re-inserts the same authored tab/panel nodes every render; each re-insertion read as a fresh authored append and re-queued a render — a self-sustaining `notifyMutationObservers` loop that starved timers (jsdom hang). Genuine late appends still re-render.
- **Time-series band scale NaN (gap 11):** the plot scale is computed over numeric values and band bounds, unwrapping `{x, y}` points to their `y`. Previously `Math.max(...values)` over objects was `NaN`, collapsing the range so the band path drew nothing (`M 0.00,NaN`). Line, point and bar geometry unwrap `{x, y}` identically.

## [1.19.1] - 2026-12-13

Patch release: closes the eight round-3 gaps from Libreship's catalog
audit of 1.19.0 (contour-1.19-gaps.md). No API changes; compatibility
range `>=1.17.0 <2.0.0` unchanged.

### Fixed

- **Chart grid span (Gap 1):** `.c-chart-grid--sparkline-grid` rules now follow the span-12 child rule in the sheet, so equal specificity resolves by order and sparkline cells take their column span instead of full width.
- **Stacked bar track (Gap 2):** `.c-stacked-bar__track` is `flex: 1` — it was shrink-wrapping to zero width, collapsing the bar.
- **Chart data table cap (Gap 3):** the generated data table samples columns evenly past 50 points per series (stride, not truncation) and the caption discloses the sample (`Showing a sample: N of M points`). `data-table="none"` remains the host-table escape hatch.
- **Visually-hidden tables (Gap 4):** `.visually-hidden` and `.c-chart__data-table` carry `table-layout: fixed` so the 1px box holds against auto-layout max-content sizing.

### Added

- **Label door (Gap 5):** `label` attribute → aria-label fallback on `contour-sparkline`, `contour-coordinate`, `contour-context-menu` and `contour-tour`, matching the panel/chart/fab pattern. Explicit `aria-label` still wins.

### Documentation

- **Parts collision, legend semantics, panel density (Gaps 6-8):** the §22 contract paragraph now states that `::part()` queries must be scoped by element (host parts collide across instances), confirms the legend `aria-selected` change is deliberate, and documents `density="label"` as the first-class label-weight title with token overrides still supported.

## [1.19.0] - 2026-12-13

Minor release: closes the 21 upstream proposals from Libreship's
blueprint_5 spikes (contour-upstream-proposals.md) — style-panel apply
semantics, map-popup focus, typed map seam, snap behaviour, legend
parts/semantics, docked overlays, and the data-display residuals.
Census: 278 components, 337 tokens, 422 custom elements. Compatibility
range `>=1.17.0 <2.0.0` unchanged; all changes are additive except the
legend selectable semantics and the focus-ring token values (below).

### Added

- **Style panel apply contract (P1):** `contour-style-panel[single]` Apply omits untouched `colors` (palette authority) and reports `edited: {colors}`; classification gains ckmeans/head-tail/logarithmic/bins/standard-deviation/symmetrical/categorical; palette is a datalist picker of known ids (matplotlib/colorbrewer/crameri/carto/nicopal families).
- **Map seam types (P8):** `ContourMapAreaElement` declares `attachMap`/`detachMap`/`getCapabilities`/`fitBounds`/`flyTo`/`jumpTo`/`toggleFullscreen`/`getViewport`/`map`, plus `ContourMapCapabilities` and `ContourMapViewport` — no consumer casts needed.
- **Map panel snap (P9):** `contour-map-panel` owns `data-snap` — the handle cycles peek/full by click, keyboard and drag, emitting `contour:map-snap`.
- **Docked overlays (P4/P5):** `mode="docked"` on drawer/sheet/side-sheet keeps authored children in place (in-flow at wide viewports, overlay below 64rem); drawer/sheet size via `--drawer-*`/`--sheet-*` hook tokens instead of specificity overrides.
- **Category colour/shape (P3):** per-item `color`/`shape` (JSON or authored `data-color`/`data-shape`) tints the bar via `--category-color` and marks the label.
- **Panel label density (P6):** `density="label"` renders the title at label weight for instrument widgets.
- **Find-in-page (P7):** collapsed `contour-panel` body uses `hidden="until-found"` where supported; `contour-disclosure` opens on `beforematch`.
- **Annotation list (P18):** new `contour-annotation-list` — add/remove/select over pins, emitting `contour:annotation-action` and `contour:select`.
- **Data residuals (P18):** heatmap `headers`/`row-headers`; time-series `band` series kind; chart-grid `layout="sparkline-grid"`; small-multiples authored cells win over generated; skeleton-group `variant`/`variants` proportions; stacked-bar controlled `selected` with `is-selected`/`aria-current`.
- **Brownout for framework bases (P20):** `brownoutLevelFrom`/`shouldShed`/`brownoutDetailFor` framework-neutral helpers (Lit-compatible); `withBrownout` remains the vanilla path.
- **CSS side-effect types (P21):** `dist/contour-css.d.ts` wildcard declarations + `types` conditions on CSS exports — `import "contour-ds/contour.css"` type-checks with no consumer shim.

### Changed

- **Legend semantics (P11):** selectable items are now `role="option"` in a `listbox` with `aria-selected` (was button/`aria-pressed`); parts `items`/`item`/`swatch`/`label`/`glyph` published, and contour applies the glyph shape to the swatch itself. Event payloads unchanged (`pressed` still reported). Authored `aria-pressed` markup keeps its dimming CSS.
- **Focus ring (P15):** `--color-focus-ring` is now `light-dark(oklch(18% …), oklch(60% …))` with a surface-colour dark halo — clears 3:1 on surfaces in both schemes (gate-measured) and on primary fill in light; dark fill pairing is the ring+halo composite. Token name unchanged, so name-resolving consumer gates keep working.
- **Split view (P13):** `--split-view-block-size` token replaces the 30rem override; pane/divider parts published; `contour-split-map` projects `slot="left/right"` (verified real, as is `contour-sync-maps` viewport propagation).
- **Map popup (P2):** focus moves into the popup on open and restores on close; standalone mode (no anchor) is visibly placed. Canonical seam documented: imperative `attachMap` for embedders, events as notification surface, `contour:map-ready` for readiness (P10).
- **Tabs (P12):** late-appended authored tabs/panels re-render — declarative markup no longer needs create-before-connect ordering.
- **Table (P16):** authored-wins-over-JSON composition documented as a stable contract; `part="header"/`"body"` published.

### Compatibility

- **Range:** unchanged — `>=1.17.0 <2.0.0` covers 1.19.0; seam `schemaVersion` stays `1.0.0`.
- **Breaking-adjacent:** legend `aria-pressed` → `aria-selected` on generated items (event detail unchanged); focus-ring colour values changed (name stable).

## [1.18.1] - 2026-12-11

Patch release: fixes a shipped family-bundle break (charts dead in
`contour-wc-data.esm.js`), two bare-mount axe violations, and the guide's
landmark names; adds the six missing guide specimens. No API changes;
compatibility range `>=1.17.0 <2.0.0` unchanged.

### Fixed

- **Family bundles threw `ReferenceError` (reported by Libreship):** `SHARED_EXPORTS` in the build was missing 12 names the family sources import from shared modules (`renderJsonError`, `clearJsonError`, `readUrlState`, `writeUrlState`, `decimateMinMax`, `setAnalysisState`, and their siblings) — so `contour-wc-data.esm.js` called `clearJsonError(this)` in `ContourChart.render()` without importing it, and every chart render threw. Affected families: data, content, dashboard, data-series, map. The monolith was unaffected. The build now audits `SHARED_EXPORTS` against family imports and fails instead of shipping a dead bundle, and wc-contract gained a family-bundle smoke arm.
- **Bare-mount axe violations:** `contour-row-action` claimed `role="button"` with no accessible name when mounted without a label (`aria-command-name`); it now claims the role/tab stop only when a name source exists. `contour-shortcut-row` claimed `role="listitem"` standalone (`aria-required-parent`); it now claims it only inside a list, and `contour-shortcut-list` stamps its rows.
- **Guide landmark names:** 26 `unique-landmark` html-validate errors (pre-existing; doctor's markup gate covers templates only) — every table-wrap specimen was `aria-label="Table"`. All guide regions now carry unique, context-specific names.

### Added

- **Six guide specimens** for blocks that shipped without one: presence cursors, synchronized maps, map control deck, temporal deck, speed dial, gesture hints. `component-inventory` now reports 0 blocks without a specimen.

### Changed

- **css-paint-parity gate:** settles fonts/layout before probing computed styles (spurious diffs under load).

## [1.18.0] - 2026-12-11

Closes review_37 Batch G (step-ahead ecosystem + polish), the R37 remainder
pass, and review_38 (Batches H–K): device APIs, state-in-URL for maps and
dashboards, a tooling surface (scaffold, codemod, critical CSS, Figma sync,
VS Code extension, SRI/CSP kit), the parts and degradation contracts, visual
baselines at 255/255 elements, and a gate-discipline pass that turned the
long-red browser lane green — catching two shipped carousel bugs on the way
(a render-path throw and an invalid transform string). Census: 277
components, 337 tokens.

### Added

- **State in the URL (R37-058):** `contour-map-area` writes viewport + style to a hash param on move-end and restores on attach; `contour-dash-shell` persists widget states and the last applied filters, restoring via the new `contour:dash-state-restore` event. Anchor hashes are preserved.
- **Device APIs (R37-076…080):** `src/js/wc/device.mjs` — cross-tab sync, wake lock, app badge, haptics, file save — feature-detected, no-ops where unsupported.
- **Tooling:** `contour new`/`generate` scaffolder with kebab-case name validation (R38-008); codemod CLI with an empty ledger for the next major (R37-040); critical-CSS extractor (landing ≈32 kB, budget-gated); Figma token sync (dry-run); VS Code extension (token/component completion); stylelint preset; SRI manifest + CSP kit; mutation harness; release-notes and gate-dashboard generators.
- **Contracts:** `dist/contour.parts.json` (165 wrappers: slot + structured, R37-023) and `dist/contour.degradation.json` (20 data blocks × L0–L3, R37-128), both gated byte-for-byte.
- **Polish surfaces:** carousel transform-track slide (R37-112), segmented sliding indicator (R37-113), progress unitless-fraction contract with legacy `%` fallback (R37-114), KPI count-up with an `aria-hidden` visual layer and instant reduced-motion rendering (R37-115, specimen R38-007), overlay exit choreography, unified `copyFeedback()` live-region confirmations (R37-119), generated spot illustrations (R37-044).
- **Platform ladder (R38-011):** customizable select — inside `@supports (appearance: base-select)` the option list is a themed `::picker` popover with `::picker-icon`; elsewhere the native list and styled closed control stand (AGENTS rule 11 amended). `::details-content` recorded as Baseline 2025 contract styling (R38-012).
- **Gates guide section (§25):** the gate dashboard as a guide section, generated from the size budgets and doctor inventory.
- **RFC process (R37-087)** and **RFC 0001** (R38-013): shipped locale packs deferred past v1.0 with a flip trigger; consumers localize via the documented `labelText`/`Intl` hooks.

### Changed

- **Primary derivation (R37-124):** button and time-slider hover/active colours derive at the use site from `--color-primary` via `light-dark(color-mix(...))`, so subtree brand overrides propagate; `--color-primary-text` stays token-based (contrast-gated).
- **Dialog invokers (R37-017):** remaining guide dialog foot buttons use `commandfor`/`command="close"`.
- **Listener hygiene (R37-019):** mount-scoped document/window listeners migrated to `ContourBase.listen()` (AbortController teardown) across nine WC modules.
- **Map panel sheet (R38-H):** below 40rem the panel keeps `--space-2xs` inline/block-end clearance so its focus ring is never clipped by the map area.
- **Doctor verdict (R38-018):** the summary line names unmeasured lanes — a `--node-only` run no longer reads as a full pass.
- **Visual harness (R38-017):** 45s per-story budget with heartbeat (a wedged story is a named failure, not a silent hang), an 8/255 antialiasing jitter band, a narrow chartworker tolerance override for dense-chart raster variance, and captures pinned to scroll 0. `capture-tranche` gained freeze parity with the verify pass.

### Fixed

- **Carousel render throw (R38-001):** the R37-112 transform block referenced `items`/`idx` before declaration — `ContourCarousel.render()` threw and the WC carousel never rendered. Caught by failing unit tests; wc-contract now asserts the track and transform directly (R38-002).
- **Carousel slide never ran (R38-H):** the transform string `translateX(-1 * Npx)` is invalid CSS (multiplication needs `calc()`) and was silently dropped. Now a signed px value; the new wc-contract arm caught it.
- **Reflow lane (R38-003…006):** 23 pre-existing failures fixed — playground grid min-content overflow, inoperable `.c-table-wrap` scrollers (data-grid and flow-map wraps now named + focusable, as are the attribute-table, gates, and example specimens), the map-sheet focus-ring clip, and a wordmark-arm false positive on ellipsis fragment rects. `check-reflow` and `guide-hydration` are green.
- **Font-zoom grid collapse (R36-048):** percentage-capped gaps + `min-inline-size: 0` on chart-grid items; 200% zoom at 390px no longer crushes tracks to zero.
- **Live-badge reactivity:** `data-no-badge` is now observed (read-but-never-observed meant attribute changes never re-rendered).
- **Map style restore:** URL-state restore no longer writes the observed `style` attribute (drives the seam event instead).

### Compatibility

- **Range:** unchanged — `>=1.17.0 <2.0.0` covers 1.18.0; seam `schemaVersion` stays `1.0.0`.
- **Visual baselines:** recaptured for the map-sheet, carousel, and select-ladder changes (1180 captures, 0 differ).

## [1.17.1] - 2026-12-10

Closes review_37 Batch F3 (spatial UX & composites): map control deck,
spatial keyboard navigation, fullscreen map mode, bivariate workbench,
ops wall, panel→bottom-sheet, gesture hints, FAB speed dial, and the
analysis bar. Census: 276 components, 333 tokens.

### Added

- **Map control deck (R37-101):** `.c-map-deck` shell — tabbed layers/legend/style/basemap sections in one dock with a shared scroll body.
- **Spatial keyboard navigation (R37-104):** opt-in `data-spatial-nav` on `contour-dashboard-grid` — roving-tabindex group with arrow-key widget hopping, Enter dive, Escape return, typing/modifier guards, RTL-aware.
- **Fullscreen map mode (R37-105):** `fullscreen` control on `contour-map-area` (new `i-maximize` glyph), `toggleFullscreen()`, `contour:map-fullscreen` event, focus enter/exit contract, `:fullscreen` host CSS.
- **Bivariate workbench (R37-102):** composition recipe — bivariate map + legend axis editors + scatter + brush under the crossfilter selection contract.
- **Ops wall (R37-103):** composition recipe — streaming chart, activity feed, freshness, brownout levels, error boundary, guarded wake-lock toggle.
- **Panel→bottom-sheet (R37-106):** `.c-map-panel` transforms below 40rem with peek/half/full snaps and a handle button; the map stays interactive at peek.
- **Gesture hints (R37-107):** `.c-gesture-hints` first-visit coaching overlay; dismiss persists (consumer localStorage), static under reduced motion.
- **FAB speed dial (R37-108):** `.c-speed-dial` labelled action cluster with staggered reveal, Escape/click-outside close, arrow cycling, R36-009 clearance.
- **Analysis bar (R37-111):** composition recipe — filter pills, query-builder toggle, spatial filter, saved-view apply, share readout.

### Changed

- **Compatibility range:** unchanged — `>=1.17.0 <2.0.0` covers 1.17.1.

## [1.17.0] - 2026-12-09

Closes review_36 (118 findings) across five batches: guide stability and
performance budgets, scroller/focus operability gates, a shared
control-height/icon/focus-shadow token layer, template recipes replacing
inline styles, WC error-state and i18n seams, and honest Storybook
evidence (a11y scoping, visual baselines 37 → 62 elements, published
bundle economics). Two shipped bugs were caught by the new composition
arms and fixed (combobox Escape throw; field submit focus).

### Added

- **Shared control heights (R36-091):** `--control-height` (3rem), `--control-height-sm` (2.125rem) and `--control-height-lg` (3.25rem), re-derived per density scope; buttons, inputs, selects and segmented controls derive their height from the one token per size step so mixed rows align by construction.
- **Icon scale (R36-099):** `--icon-xs` … `--icon-xl` (0.75–1.5rem); 44 raw rem svg sizes swept onto the scale.
- **Focus shadow token (R36-094):** `--shadow-focus` (2px ring + 4px halo) shared by inputs, range thumbs, spatial filter and map chrome; the chart 3px halo remains the one documented plot-edge exception.
- **Visited links (R36-107):** `--color-link-visited` and an `a:visited` rule stepping toward muted text for wayfinding.
- **In-flow FAB (R36-009):** `.c-fab--flow` — static placement with a documented ≥4px clearance contract; the fixed `.c-fab` stays viewport-edge only.
- **Template recipes (R36-014/R36-115):** dashboard/map/landing/documentation layout that lived in template `<style>` blocks and inline styles now ships as recipe classes in `patterns.css` (`c-dash-*`, `c-map-shell`, `c-landing-field`, `c-docs-nav__pager-arrow`) plus a `u-mis-auto` utility. Chart-colour host vars stay inline by design.
- **Guide workflow specimen (R36-021):** a worked route-planning composition (map + layer panel + readout + KPI + compute + provenance) in the recipes section.
- **Gate arms:** scroller-operability and focus-in-clip arms in `check-reflow` (planted self-tests); fragment JS-off overflow, load-CLS and longtask budgets in `guide-hydration`; flush-shell clearance in `press-feedback`; density-floor lint in `check-density`; sighted category-label arm in `chart-names`; clipped-root fixtures in `contrast-mode`; behaviour-composition arms in `wc-contract`.
- **Visual baselines (R36-020):** 22 + 15 priority-family stories added to `check-visual` (overlays, map chrome, data charts/tables, everyday controls); 408 baseline PNGs covering 62/250 elements with a generated element × theme × viewport matrix.
- **Bundle economics (R36-024/R36-035):** per-surface CSS/WC weights and canonical mixed loads (landing ≈83 kB, docs ≈105 kB, map dashboard ≈191 kB gzipped) published in the README; mixed-surface cold-load budget gated in `check-size`.

### Changed

- **Onboarding reveal (R36-016/R36-037):** the guide banner reveals pre-paint (no layout shift) and its column-direction height bug is fixed (502px → 206px at 390px settled).
- **Install command (R36-051):** wraps below 30rem instead of scrolling behind an invisible edge.
- **Hydration (R36-073):** element definitions are chunked across frames (8ms budget); longtask max on guide load 361ms → 207ms.
- **Deferral hook (R36-034):** namespaced to `window.ContourDefineDefer` (the legacy `__contourDefineDefer` name is still read for compatibility).
- **Density (R36-064/R36-092):** toggles are discrete by design (documented at the `@property` registration); `--density-type` is table-only by design (documented at the token).
- **Retune traps (R36-061):** `--radius-scale` (root-only) and `--color-primary` (not subtree-retunable) documented at their tokens.
- **Field errors (R36-067):** error-slot push-down decided explicitly as accepted behaviour (documented at `.c-field__error`).
- **Storybook size (R36-022):** the committed site (~29 MB) is kept by explicit decision for no-build GitHub Pages serving; maplibre/axe verified as separate lazy chunks; total-size budget (32 MB) added to `check-size`.
- **Storybook a11y reporting (R36-019):** coverage now scopes honestly — focused files are error-gated (96), catalogue stubs are ledgered separately as todo (3 files, 274 stories) instead of reading as 96 defects.
- **Compatibility range:** the Libreship contract publishes and enforces `>=1.17.0 <2.0.0`.

### Fixed

- **Combobox Escape threw** `getList is not defined` (renamed helper), so Escape in any combobox failed to close the listbox and leaked to enclosing dialogs (R36-071).
- **Field submit focus never fired:** validation dispatches `invalid` on the form-associated host, but the handler only accepted the inner input (R36-071).
- **Guide CLS:** load CLS 0.485 → 0.0001 at 390px (pre-paint onboarding reveal); scroll CLS 9.24 → 0.32 fast-scroll / 0.018 slow-scroll (guide `.ds-example` content-visibility removed; pre-upgrade tabs/dashboard-grid layout rules).
- **Element count (R36-108):** the stamp counter now counts `define()` + `shadow()` literals + the `SHADOW_SLOTS` loop — 416 elements (250 light + 166 shadow), replacing the stale 251.
- **Malformed JSON (R36-078):** bad `items`/`series`/`values` attributes now render the block’s `__error` state instead of a silent empty region (all 9 `warnBadJson` sites).
- **Validation i18n (R36-084):** field error messages route through the `labels` seam (`validation-required/-type/-pattern/-length/-range/-step`) with the native message as fallback.
- **Ellipsis full values (R36-011):** `title` attributes at every WC-generated truncation site; header-nav and `.u-truncate` documented as the authored-markup exceptions.
- **Empty states (R36-033):** the 11 ledgered `__empty` classes now carry real `__empty/__loading/__error` rules in their home sheets.
- **Brand header container step (R36-059):** the `@container` gap step targeted the container itself and never fired; container-type moved to `.c-header`.
- **Landing hero (R36-086/R36-027):** the hero now carries the contour motif via the shipped `.c-plate--contour` treatment instead of empty quadrants.
- **Starters (R36-118):** KPI label/value order corrected; “Compute route” marked as a demo placeholder.
- **Spatial chart fixture (R36-040):** category labels added via `axis.x.values`; `chart-names` gained the sighted-label arm.

### Removed

- **`.c-card--feed` content-visibility (R36-018):** variable-height cards no longer carry `content-visibility: auto` (the 200px estimate caused scroll-anchor jumps); CV is restricted to fixed-geometry surfaces. Consumers with fixed-height card grids may opt in locally.
- **Map template `<style>` block (R36-014):** moved to `patterns.css` as `.c-map-shell` recipes (panel background corrected from the undefined `--color-surface` to `--color-surface-1`).

## [1.16.0] - 2026-12-06

Closes the remaining Contour-DS upstream gaps from Libreship review_11 section
10 that 1.15.0 did not already ship. Each item is wired and tested in
`tests/unit/upstream-11.test.mjs`; the rest of the section 10 ledger is either
already present in 1.15.0 or is a Libreship-side (non-Contour) concern.

### Added

- **Large-list capacity indicator (U-11):** `contour-virtual-list` accepts `capacity` — a hard cap on the data set distinct from the render window. Past the cap it shows the first `capacity` rows and a `role="status"` line ("Showing {shown} of {total}"), and emits `contour:cap` once per change, so a consumer drops its ad hoc capped label.
- **Cluster list/detail contract (U-77):** the `contour-map-popup` cluster list is a `role="listbox"` of selectable options with stable `data-cluster-id`, a controlled `cluster-selected` id, roving keyboard, and a `contour:cluster-select` event (`id`, `index`, `label`).
- **Toolbar scope / form / disabled / loading (U-86):** `contour-toolbar` accepts `scope` (reflected as `data-scope`), `form`/`name` (associated onto generated buttons), and host-level `disabled`/`loading` (plus per-action `disabled`/`loading` object flags), with `aria-busy` while loading.
- **Controlled widget state machine (U-75):** `contour-widget-state` accepts a canonical `state` (`ready`/`loading`/`error`/`empty`/`offline`/`partial`), derives it from the load flags when absent, reflects `data-state`, and emits `contour:state-change`.
- **Map-legend collision accounting (U-81):** `contour-map-legend` accepts `placed`/`candidate`/`dropped` and renders a `role="status"` collision line so a reader knows a dense map dropped overlapping labels.
- **Spatial-filter validation state (U-84):** `contour-spatial-filter` reflects `data-validation` and includes `validation` in the `contour:spatial-filter` commit payload.
- **Tooltip Escape fallback (U-87):** `contour-tooltip` closes the non-popover `position:fixed` fallback on Escape (a `popover:auto` tooltip already light-dismisses natively).

### Changed

- **Compatibility range:** the Libreship contract publishes and enforces `>=1.16.0 <2.0.0`.

## [1.15.0] - 2026-12-05

Closes upstream change requests U-33…U-44 against Contour 1.14.0. Each item
ships the attribute, property or contract a downstream host asked for, wired
and tested in `tests/unit/upstream-change-requests.test.mjs`.

### Added

- **Combobox list name and autocomplete (U-33):** `contour-combobox` accepts `list-label` (defaulting to `label`) as the `role="listbox"` name and forwards `autocomplete` to the generated search input (default `off`), removing the consumer's post-render patch on the internal nodes.
- **Popup inline images (U-34):** `contour-map-popup` `image` accepts `data:image/*` in addition to the link schemes `safeHref` allows, so inline thumbnails render instead of being rewritten to `#`.
- **Category search (U-35):** `contour-category` renders a search field when `search` is present and filters the rendered items, emitting `contour:filter`.
- **Filter-bar controlled value (U-37):** `contour-filter-bar` accepts `value`, reflected onto the generated input so a host drives the field without querying the internal node.
- **Chart x-axis values/ticks/padding (U-38):** `contour-chart` `axis.x` accepts `values` (explicit labels), `ticks` (count or label array) and `padding` (number or `[left,right]`), rendered as an x-axis label row.
- **Command palette item metadata (U-40):** `contour-command-palette` item objects render `description` and `shortcut` beside the label (and `group` as headers).
- **Tooltip placement (U-42):** `contour-tooltip` accepts `position`/`placement` (`top`/`bottom`/`left`/`right`), mapped to `position-area` with an axis-appropriate flip fallback.
- **Command palette inline presentation (U-43):** `contour-command-palette` `presentation="inline"` embeds the palette as a `region` without the popover top layer or modal containment, for an in-panel list.

### Changed

- **Compatibility range:** the Libreship contract publishes and enforces `>=1.15.0 <2.0.0`.

### Fixed

- **Heatmap grid names (U-36):** `contour-heatmap` generated rows and cells carry `aria-label` row/column/value names instead of relying on `data-title` alone.
- **Pixel-anchor viewport clamp (U-39):** `contour-map-popup` clamps an `anchor-x`/`anchor-y` pixel position into the viewport and reports the adjustment via `contour:map-popup-reposition`.
- **Published authored slots (U-41):** `custom-elements.json` and `contour.components.json` now declare `contour-split-view` `left`/`right` and `contour-map-popup`'s default plus named `body` slot, so contract consumers and generators see the slots the runtime projects.
- **KPI value box under text-spacing (U-44):** verified the `.c-kpi__value` box grows with its content (no `calc-size`/fixed `block-size`; the cross-fade stays opacity/transform), and added `tests/unit/kpi-value-box.test.mjs` so a future fixed-height or `calc-size` transition cannot reintroduce clipping.

## [1.14.0] - 2026-12-05

Closes the remaining upstream change requests (U-18…U-32) against Contour
1.13.0. Each item ships the attribute, property or contract a downstream host
asked for, wired and tested in `tests/unit/upstream-change-requests.test.mjs`.

### Added

- **Histogram delegation (U-19):** `contour-chart` exposes bindable `backgroundData` (context bars), a `bin-labels` attribute for direct per-bar counts, and a `contour:bin-hover` event carrying `{ index, series, value, bin }`.
- **Map popup media (U-20):** `contour-map-popup` keeps its authored body slot and adds `image` / `image-alt` for a safeHref-guarded `<img class="c-map-popup__image">` above the body.
- **Heatmap geometry and budget (U-21):** `contour-heatmap` `columns` sets an arbitrary row width, `values` defines the cell count, and a documented 200-cell budget samples and emits `contour:cap` with `{ series, total, shown }`.
- **Command palette control (U-22):** `contour-command-palette` gains a controlled `query`, a custom `filter` predicate, an `execute(index|label)` method, and a `contour:filter` event; keyboard ownership (arrows/Home/End/Enter/Escape) is documented.
- **Legend selection and collapse (U-23):** `contour-legend` gains a controlled `selected` highlight, `collapsible`/`collapsed` toggle, an accessible name on the list and ramp, and decorative swatches (`aria-hidden`).
- **Category controlled selection and authored items (U-24):** `contour-category` accepts a controlled `selected` set, adopts authored `.c-category__item` children in place (previously deleted before they were read), names its listbox via `list-label`/`label`, and gives each option an `aria-label` of "label: value".
- **Breadcrumb step event (U-25):** `contour-breadcrumb` emits `contour:step-select` with `{ index, label, href }` and accepts `label` as the nav's accessible name.
- **Range numeric input (U-26):** `contour-range` `show-inputs` renders numeric mirror(s) bound to the slider value(s).
- **Grid / pivot table name (U-27):** `contour-data-grid` and `contour-pivot` accept `label`, applied to the generated table as its `aria-label`.
- **KPI delta tone (U-28):** `contour-kpi` accepts `delta-tone` (`good`/`bad`/`neutral`) as an explicit override of the `polarity`-derived tone.
- **Generated control names (U-29):** `contour-filter-bar` accepts `input-label`/`toolbar-label`; `contour-measure` accepts `unit-label` for its unit select.
- **Split-view named slots (U-30):** `contour-split-view` projects `slot="left"` / `slot="right"` children into their panes and sizes pane content to fill and clip.
- **Tabs controlled active (U-31):** `contour-tabs` accepts `active` (index, id or label) and owns `aria-selected`/`tabindex`/panel visibility for authored tabs.
- **KPI value tokens (U-32):** `.c-kpi__value` colour and typography are retunable via `--kpi-value-color`, `--kpi-value-size` and `--kpi-value-line-height`.

### Changed

- **Compatibility range:** the Libreship contract publishes and enforces `>=1.14.0 <2.0.0`.

### Fixed

- **Alert body clearing (U-18):** an absent or empty `body` now clears the previous text instead of letting the lifted body node resurface as authored content.

## [1.13.0] - 2026-12-05

Closes the upstream change requests (U-1…U-17) filed while migrating Libreship
onto Contour 1.12.0. Each item ships the attribute, property or contract a
downstream host asked for, wired and tested in
`tests/unit/upstream-change-requests.test.mjs`.

### Added

- **Histogram colour by value (U-1):** `contour-chart` accepts a `colors` JSON array (chart-level, or per-series `s.colors`) aligned to bins, plus `bins[].color`, so a histogram can colour by value range instead of one hue per series.
- **Histogram reference markers (U-2):** `mean-marker` / `median-marker` (boolean) paint chart-owned reference lines positioned on the bins' x-domain.
- **Chart annotations (U-3):** `annotations` accepts a JSON array of `{ value, label }` (chart-level or per-series) rendered as chart-owned vertical marks.
- **Accessible chart data table (U-5):** `data-table` makes `contour-chart` render its own accessible table (values, and a range/count table for histogram bins), so a host no longer carries a parallel table.
- **Controlled pagination (U-8):** `contour-pagination` supports `index-base="0"` for a controlled, 0-based in-memory pager (`current`/`pages`, no `src`), emitting the page without owning fetch state.
- **Map popup affordances (U-7):** `contour-map-popup` gains `closable` (a close button), focus restore on close, and `anchor-x` / `anchor-y` for a fixed pixel anchor alongside the CSS-anchor top-layer mode.
- **Elevation data contract (U-16):** `contour-elevation` accepts `points` / `series` (number, `[distance, elevation]` or object samples) plus `unit` / `distance-unit`, renders an area+line profile with an accessible data table, and emits `contour:elevation-select` with `{ index, distance, elevation, series, unit }`.
- **Overlay open-state contracts (U-17):** `contour-context-menu`, `contour-tooltip`, `contour-hover-card` and `contour-shadow-menu` document their open state (`is-open` / `popover-open`), pointer and keyboard triggers, and focus-return target, with a minimal right-click context-menu example.
- **Column-picker / query-builder contracts (U-13):** `contour-column-picker` `columns` object items yield a string key (`data-column`) instead of `[object Object]`; `contour-query-builder` accepts an array or `{ rules }` query and an array or `{ key: meta }` fields shape without crashing. Both contracts and examples are published in the guide.

### Changed

- **Compatibility range:** the Libreship contract publishes and enforces `>=1.13.0 <2.0.0`.
- **Dark-scope token re-resolution (U-14):** `.c-theme-scope` re-declares the surface, text, border and control `light-dark()` tokens, so a `color-scheme: dark` subtree re-resolves inherited tokens instead of keeping the `:root` (light) resolution. The `light-dark()` fallback is regenerated.

### Fixed

- **Bins-only rendering (U-6):** `contour-chart` `render()` falls back to the pushed `bins` when no `series` attribute is present, so a bins-only instance renders instead of going inert.
- **Alert body across re-renders (U-9):** the `body` attribute stays authoritative on re-render; generated action/close controls are no longer folded into `.c-alert__body`, and lifted body text is dropped.
- **Grid and pivot focus / a11y (U-10):** `contour-data-grid` and `contour-pivot` restore focus to the same row/column after a re-render via a `focusin`-tracked key; empty cells carry an `aria-label`.
- **Input help/error association (U-11):** `contour-input` gives the message element a stable per-instance `id` linked with `aria-describedby`, and sets `aria-invalid` from `error`; the interaction state that activates `:user-valid` / `:user-invalid` is documented.
- **Nested overlay Escape order (U-12):** a shared open-overlay stack closes only the topmost overlay on Escape, restoring focus to the opener inside the parent overlay and then to the outer trigger.
- **Diff list semantics (U-15):** `contour-diff`'s host is now `role="list"`, so its `role="listitem"` lines have a valid list parent across the shadow boundary.

## [1.12.0] - 2026-12-04

### Added

- **Small-multiples data contract (U4):** `contour-small-multiples` accepts a `multiples` JSON array (`[{ label, points, key?, value? }]`); each entry renders a focusable cell (caption + inline sparkline) that emits `contour:select` with `{ index, key, label, value }`. Slotted children remain the alternative for per-cell marks.
- **Map-legend ramp (U6):** `contour-map-legend` gains `ramp` (a colour/token, or a JSON array of colour stops) and `breaks` (a JSON array or comma list) for a continuous value scale beside the discrete layer list, mirroring `contour-legend`.
- **Register entry (U12):** a generated `dist/register.js` imports the shared core once and every family bundle, exposed as `contour-ds/register` for a zero-config "register everything" import.

### Changed

- **Compatibility range:** the Libreship contract publishes and enforces `>=1.12.0 <2.0.0`.

### Fixed

- **Map seam method list (U13):** `mapHooks.methods` now lists all six implemented methods — `attachMap`, `detachMap`, `getViewport`, `attachChrome`, `fitBounds`, `flyTo` — so a strict consumer subset check no longer rejects three working methods.

## [1.11.0] - 2026-12-04

### Added

- **Stacked-bar selection (U3):** `contour-stacked-bar` segments are selectable marks (`role="button"`, one roving tab stop); click and Enter/Space emit `contour:select` with `{ index, key, label, value }`.
- **Selectable map legend (U6):** `contour-map-legend selectable` turns each layer row into an `aria-pressed` visibility toggle that emits `contour:select`; a value ramp stays with `contour-legend` (`ramp`/`continuous`/`breaks`).
- **Skeleton variants (U7):** `contour-skeleton` gains `variant` (`text`, `title`, `text-short`, `circle`, `rect`) and `lines="N"`, and is promoted from `scaffold` to `complete-widget`.
- **Data-quality checklist (U11):** `contour-data-quality variant="checklist"` renders pass/warn/fail rows from a `checks` JSON array, each with a status word, label and detail.
- **Pixel-buffer glyph entry (U8):** `paintPurityRingPixels()` returns `ImageData` for sprite atlases, with optional canvas reuse.
- **Small-multiples recipe (U4):** COMPOSITION-RECIPES documents the "children supply the marks" contract with a `contour-sparkline` example, and the doc is now inside `check-recipes`.
- **Import-once guidance (U12):** LIBRESHIP.md names the stable per-family entry targets and forbids mixing a second bundled core into the same page.

### Changed

- **Map seam host (U9):** `mapHooks.host` and `seam.host` are `contour-map-area` in both the Libreship contract and `agent-map-wiring.json`, with `hostClass: "c-map-area"` beside them.
- **Layout atoms (U10):** `contour-box`, `contour-cluster`, `contour-container`, `contour-row`, `contour-scrim` and `contour-stack` are documented as inert by design.
- **Compatibility range:** the Libreship contract publishes and enforces `>=1.11.0 <2.0.0`.

### Fixed

- **TypeScript declarations (U1):** the generated `contour.d.ts` quotes hyphenated attribute names and no longer redeclares inherited DOM members (`title`, `role`, `after`, `before`); the declaration went from 96 parse errors — with 48 semantic errors hidden behind them — to a clean `tsc --noEmit`, now enforced in `tools/build.mjs`.
- **Libreship range enforcement (U2):** `check-libreship-contract` parses the documented range, asserts the fixture agrees and that `version` falls inside it, with a comparator self-test.
- **Hexbin scope (U5):** documented as a hexagonal-bin density grid, not a geographic layer; engine-side binning stays with `contour-map-area`.

## [1.10.0] - 2026-12-03

### Added

- **R34 audit hardening (batches 1–11):** the R34 review (`tmp/review_34.md`) drove a full instrumentation and hardening pass across lifecycle/state, data and virtualization, resilience, Storybook/guide/templates, packaging and framework adoption, performance/memory, and release sign-off. Highlights below; the review ledger carries the per-task status.
- **Per-family render budgets (R34-141):** `tools/audit/perf-budget.mjs` now mounts and re-renders one representative component per `PERFORMANCE.md` family and asserts mount + re-render p75 against the family ceiling, painted frame reported beside (16/16 in Chromium).
- **Paint-cost matrix (R34-146):** new `tools/audit/paint-budget.mjs` measures the per-frame paint cost of blur, sticky-under-scroll, `content-visibility: auto`, 100-series SVG, canvas DPR, a shadow stack, `light-dark()` recalculation and the forced-colour paint path (25/25), with a full-frame-readback sensitivity arm at 6× CPU so the zeros are evidence.
- **Guide-only CSS ownership ratchet (R34-38):** `tools/check-ownership.mjs` (in the `doctor` sweep) forbids the `ds-` guide class family and the `ridgeline` / `chart-paper` / `--contour-field` / `--contour-opacity` tokens from `src/`, prints the population scanned, and self-tests against a planted leak.
- **Cold bundle cost report (R34-147):** parse / execute / first-upgrade cost per bundle, not only compressed bytes.
- **Authored widget & resource lifecycle contract (R34-148/149/150):** `onDispose()` teardown runs exactly once per mount, host-owned child widgets are preserved across re-render, and canvas/image resources have an explicit disposal path.
- **Native token fixtures (R34-140):** deterministic Swift / Android / Flutter fixtures generated from the DTCG export.
- **Release visual/viewport matrix (R34-72):** `tools/audit/release-matrix.mjs` — 4 widths × LTR/RTL × light/dark × default/forced-colour/coarse-pointer on the shipped templates (96/96 reflow).
- **Catalogue a11y coverage (R34-131):** `check-storybook-coverage.mjs` enforces the isolation — a11y is `error` on focused mature-element stories and `todo` (with required owner/rootCause/mitigation/review + issue id) on the auto-generated catalogue stubs; `off` is forbidden.

### Changed

- **Cross-component composition event schema (R34-176):** selection, viewport, filter, export, freshness and engine-status events published as a schema with a cross-component fixture test.
- **Split dashboard empty states (R34-175):** selection, viewport, filter, saved view, permission and setup are distinct states rather than one generic empty panel.
- **Browser paint parity (R34-68):** `contour.css` and `contour.min.css` measured to paint identically.
- **Command palette provenance (R34-63):** a component result names its section, an exact title outranks a fuzzy hit, and a just-run command leads a "Recent" group on the next empty open.
- **Guide font preload (R34-61):** only the first paint-critical face is preloaded, with anonymous `crossorigin`, so no "preloaded but not used" warning remains.

### Fixed

- **Data widget class parity (R33-15):** `contour-spatial-filter` operator select now carries the `c-input` class (focus ring, hover, invalid states) and `contour-measure` unit select now carries the `c-select` class, matching the system's form control contract. `contour-geocoder` input and `contour-data-export` button were verified to already carry `c-input` and `c-btn` respectively.
- **Version stamp (R33-38):** `CONTOUR_VERSION` in `src/js/wc/index.mjs` stamped to `1.10.0` to match `package.json`; the `contour:ready` event now reports the correct version.
- **Disabled-state pattern (R33-128):** Disabled buttons now layer a tokenized hatch overlay (`--fill-hatch-1`) over the opacity-reduced surface, so unavailability is carried by shape as well as opacity, per `.impeccable.md §60–61`.
- **Content-visibility on `.c-panel` (R33-78, reviewed):** `content-visibility: auto` retained — it is load-bearing paint containment (removing it caused measured `.c-panel` overflow in `check-reflow`); the chart-init risk is low because Contour charts draw in a fixed viewBox.
- **Fixed `contain-intrinsic-size` (R33-79):** `.c-panel` now uses `contain-intrinsic-size: 300px 200px` (fixed) instead of `auto 200px`, avoiding content measurement on first render for off-screen panels.
- **Templates import from `dist/` (R33-51):** All five starter templates (`dashboard`, `landing`, `documentation`, `map`, `smoke`) now link `dist/contour.min.css`, `dist/map-chrome.maplibre.css` and `dist/fonts/` instead of `../src/css/`, so a copied template runs against the built package rather than only inside the repo.
- **Storybook a11y enforced (R33-55):** `registered-elements.stories.js` moved from `a11y: { test: "todo" }` to `a11y: { test: "error" }`, so the a11y gate fails on violations for the auto-generated catalogue.
- **Per-element Storybook coverage (R33-57):** `check-storybook-coverage.mjs` now reports per-element `themes`, `viewports`, `forcedColor` and `fullCoverage` in `elementVisualStatus`, and prints the full-coverage count, turning visual coverage into a per-element, per-axis fact.
- **Per-component perf budgets (R33-62):** `PERFORMANCE.md` gained a per-component mount/render budget table (nine families, 4–60 ms ceilings) alongside the existing page-level budgets.
- **Remote-load circuit breaker (R33-73):** `states.mjs` now opens a per-URL circuit after three consecutive failures (fail-fast for a 30 s cooldown, then a single half-open probe; a success closes it). `remoteInvalidate` also closes the circuit so an admin action or websocket can force an immediate re-probe.
- **Button busy state (R33-98):** `.c-btn[aria-busy="true"]` now matches `.c-btn[data-loading="true"]` for the integrated spinner, so the standard ARIA busy state drives the same visual.
- **Overlay entrance animation (R33-101):** Dialog (scale 0.95→1 + translateY 4px→0), drawer (translateX −12px→0) and sheet (translateY 12px→0) now animate in via `@starting-style` with opacity+transform transitions.
- **Focus return on close (R33-107):** Verified dialog, drawer and sheet all store `_lastFocus` on open and restore it on close.
- **Loading reuses the meter ring (R33-129):** `.c-meter__loading::before` renders a conic-gradient ring sweep in the same visual language as `.c-meter::before`, collapsing under `prefers-reduced-motion`, rather than introducing a new spinner.
- **Streaming endurance gate (R33-63):** New `tools/audit/streaming-endurance.mjs` browser gate feeds a `contour-streaming-chart` a configurable run (`STREAMING_UPDATES`) and asserts DOM, listeners and the drawn window stay bounded; wired into the `contract` job.
- **Scope-reactive density tokens (R33-06):** Both density scopes in `tokens.css` now also re-declare the space-derived `--map-attribution-padding-inline` / `--map-attribution-gap`, so every token that reads `var(--space-*)` moves with density (R32-05).
- **Per-element Storybook snapshot (R33-08):** The coverage artifact's `elementVisualStatus` (R33-57) reconciles coverage/maturity per element, closing the per-element snapshot gap.
- **Authoritative per-element API contracts (R33-07):** `contour.components.json` now emits `controlledProperties` per block (the reflected `properties`-map keys that write an attribute — the author-controlled surface, 225 blocks), alongside the existing `attributes`/`booleanAttributes`/`slots`/`parts`/`events`/`formAssociated`/`keyboard`. The machine contract is authoritative; `API-CONTRACTS.md` remains a human proposal validated against `CONTOUR_EVENTS`.
- **Per-commit SHA in build manifest (R33-39):** `dist/build-manifest.json` records `sourceRevision` (git `rev-parse HEAD`) and `builtAt`; the committed guide is deliberately untouched.
- **Vanilla HTML starter (R33-54):** New `templates/vanilla.html` — the smallest possible page (one `dist/contour.min.css`, the self-contained WC monolith, a few elements), no build step and no framework.
- **Attribute-churn test (R33-64):** New `tests/unit/attribute-churn.test.mjs` drives a real element through 200-write attribute bursts — no throw, final value reflected, `batch()` coalesces to one render, unbatched renders per change, rapid toggle leaves a consistent state.
- **Overlay focus-return coverage (R33-35):** `tests/unit/overlay-focus.test.mjs` now verifies focus return for `contour-context-menu`, `contour-drawer` and `contour-sheet` (R33-107), closing the overlay focus-return gap.
- **Endurance arms complete (R33-32):** 1,000-cycle `leak-gate` + `streaming-endurance` (R33-63) together cover the lifecycle + long-lived streaming endurance contract.
- **Complete-page recipes (R33-28):** The `templates/` set (`dashboard`, `documentation`, `landing`, `map`, `vanilla`) are complete, working pages per surface — html-validate clean and reflow-green.
- **Tailwind bridge gate (R33-61):** New `tools/check-tailwind.mjs` (in the `doctor` sweep) verifies `integrations/tailwind/contour-theme.css` is an `@theme inline` block (never a plain `@theme`) and that all 82 `var(--token)` references are declared tokens.
- **Reactivity stories (R33-58 / R33-59):** New `stories/reactivity.stories.js` demonstrates `batch()` coalescing (three writes → one render) and the attribute-change → re-render walkthrough; auto-generated story `play()` now also asserts the element is upgraded (R33-56).
- **Deepened auto-generated play (R33-56):** `makeStory` play() now verifies upgrade (`customElements.get`), re-render (`requestRender()` advances renderCount) and state preservation — a generic walkthrough safe across all 247 catalog stubs; the re-render mechanism is pinned by a unit test in `attribute-churn.test.mjs`.
- **Remote resilience signalling (R33-74 / R33-75):** `remote-loader.test.mjs` now pins the `AbortController` semantics (abort on last leave, timeout→error) and the busy/error policy (`aria-busy` toggles on loading and clears on settle; `contour:error` fires with the failing `src`).
- **Toast action + expiry (R33-99 / R33-100):** `contour-toast` emits `contour:toast-action` (new `CONTOUR_EVENTS` entry) when its action button is clicked, and auto-dismisses after `duration` with a CSS progress bar (`.c-toast__progress`, `--toast-ms`) that pauses on hover/focus and collapses under reduced motion. Pinned in `overlay-focus.test.mjs`.
- **Hover card + error boundary verified (R33-109 / R33-114):** `contour-hover-card` (delay + WCAG 1.4.13 pointer transfer) and `contour-error-boundary` (`.c-error-boundary__fallback` UI) already ship; ledger updated.
- **Empty-state brand mark (R33-120):** `contour-empty` now defaults its icon to the `i-mark` glyph when no `icon`/`illustration` is given (explicit icon still wins) — a restrained reuse of the existing mark, no new art. Pinned in `overlay-focus.test.mjs`.
- **Print layout verified (R33-47):** `@media print` (base.css) forces the light scheme, strips animation/shadow and sets paper colours — print layout ships (shared with R33-130).
- **Data quality + offline indicators (R33-46 / R33-48):** New `contour-data-quality` (completeness/freshness/accuracy bars) and `contour-offline` (online/offline/queued connectivity) components with CSS and unit tests (`outbox-atoms.test.mjs`); component count now 256.
- **State serialization (R33-42):** `ContourBase` gains `toJSON()` / `fromJSON(obj)` — the author-controlled attribute surface a host copies, shares or undoes (null clears). Pinned in `serialization.test.mjs`.
- **Small multiples + annotation verified (R33-44 / R33-45):** New `contour-small-multiples` (responsive shared-axis grid) with CSS and tests (`outbox-charts.test.mjs`); `contour-annotation` already ships (ui-overlays.mjs). Component count now 258.
- **Simplify mode + theme extension + native token test (R33-49 / R33-50 / R33-60):** `[data-simplify]` (roomy density) and `[data-theme]` (colour-scheme alias / brand hook) scopes in tokens.css; `native-tokens.test.mjs` guards the DTCG source + Style Dictionary config (iOS/Android/Flutter).
- **Streaming tab-visibility (R33-72):** `data-chart.mjs` — the stream loop pauses while `document.hidden` and resumes on `visibilitychange`; the document listener is removed on dispose (`stream-visibility.test.mjs`).
- **Density + theme transitions (R33-104 / R33-105):** `[data-density]` scopes transition `padding`/`gap` and `body` transitions `background-color`/`color` (reduced-motion-safe).
- **Verified already-shipped (R33-05 / R33-77 / R33-91 / R33-106 / R33-108 / R33-111 / R33-112 / R33-113 / R33-115 / R33-116):** `contour-theme-scope` scope (R33-05), brownout degraded mode (R33-77), `:user-valid`/`:user-invalid` (R33-91), `interpolate-size` accordion (R33-106), inert pairing (R33-108), undo toast via `contour-toast` action (R33-111), confirm dialog = `contour-dialog` + `.c-btn--danger` (R33-112), inline `aria-describedby` validation (R33-113), `aria-busy` + `contour:error` (R33-115/116).
- **Mixed-page + theme/density stress (R33-65 / R33-69):** New `tools/audit/mixed-page-stress.mjs` browser gate — 12 families mounted together all upgrade and render; 60 light/dark × compact/roomy churns leave DOM flat. Wired into the `contract` job.
- **Nested-overlay stress (R33-68):** New `tools/audit/overlay-stress.mjs` browser gate — 10 nested overlays × 20 open/close cycles leave DOM and host listeners flat. Wired into the `contract` job.
- **Data stress (R33-66 / R33-67):** New `tools/audit/data-stress.mjs` browser gate — a 1,000-row virtual table survives 30 sort/filter cycles (rendered nodes flat); a 5,000-item tree and 1,000-option select render. Wired into the `contract` job.
- **Forced-GC heap gate (R33-70):** New `tools/audit/heap-gc.mjs` browser gate (CDP) — 400 churn ops then `HeapProfiler.collectGarbage`; used heap returns within tolerance of baseline. Wired into the `contract` job.
- **Web Vitals gate (R33-71):** New `tools/audit/web-vitals.mjs` browser gate — PerformanceObserver measures CLS (gate < 0.1), LCP, INP for a mounted component page. Wired into the `contract` job.
- **Locale / RTL / long-label gate (R33-37):** New `tools/audit/locale-rtl.mjs` browser gate — long labels in LTR + RTL at 390px, no horizontal overflow; `.c-btn` hardened to wrap long labels. Wired into the `contract` job.
- **KPI value cross-fade (R33-102):** `.c-kpi__value` gets `is-updating` on value change (opacity/translateY cross-fade, reduced-motion-safe); last value tracked on host (`kpi-value.test.mjs`).
- **Content-visibility expansion (R33-80 / R33-83 / R33-86):** `.c-dash-kpi-row` and `.c-tabs__panel` get `content-visibility: auto` + fixed `contain-intrinsic-size`; R33-81/82/84 reviewed (map-init risk / already `display:none` / `[hidden]`), R33-86 covered by `contour:view-enter`. `contract` job.
- **Streaming tab-visibility + verified-already-shipped (R33-72 / R33-05 / R33-91 / R33-106 / R33-108 / R33-115 / R33-116):** streaming chart pauses while the tab is hidden (R33-72, `stream-visibility.test.mjs`); `contour-theme-scope` (R33-05), `:user-valid`/`:user-invalid` (R33-91), `interpolate-size` accordion (R33-106), inert pairing (R33-108), `aria-busy` + `contour:error` (R33-115/116) verified already ship.
- **Density + theme transitions, degraded/undo/inline-validation verified (R33-104 / R33-105 / R33-77 / R33-111 / R33-113):** `[data-density]` padding/gap and `body` colour transitions (R33-104/105, reduced-motion-safe); brownout degraded mode (R33-77), undo toast via `contour-toast` action (R33-111), inline `aria-describedby` validation (R33-113) verified.

## [1.9.2] - 2026-11-30

### Added

- **Remote-loader lifecycle coverage (R32-08):** `tests/unit/remote-loader.test.mjs` exercises the shared loader (`src/js/wc/states.mjs`) through its public surface with a stubbed `fetch`: in-flight dedupe by URL, abort only on the last host leaving (a sibling keeps the request alive), a 404 landing on the error state rather than empty, a malformed body mapped to `ParseError`, an empty array reported as ready with a zero count, a cache hit serving a second host without a second request, and the `timeout` attribute resolving to the error state.
- **Data-state contract coverage (R32-34):** `tests/unit/states-contract.test.mjs` pins the shared state renderers every data widget inherits — loading wins over error, error wins over skeleton, an error is never rendered as empty (and empty is never an error), the retry affordance is a real `<button>`, and a state node carries the block-scoped class the sheet already styles.
- **Form-control contract coverage (R32-09):** `tests/unit/form-controls.test.mjs` pins the form-associated contract — `contour-input` / `contour-textarea` reflect `value` / `disabled` / `required` / `name` onto the inner native control, emit `contour:input` with the current value, reset to the authored default on `formResetCallback()`, and disable their inner control via `formDisabledCallback()`.
- **Lifecycle-matrix seed (R32-07):** `tests/unit/lifecycle-matrix.test.mjs` drives real registered elements from three layers — light-DOM (`contour-badge`), form (`contour-input`), data (`contour-table`) — through mount, attribute-change, batch coalescing, disconnect/reconnect and controlled form reset, complementing the synthetic-subclass coverage in `wc-core.test.mjs`. Browser-only states (shadow adoption, forced-colors, theme, RTL, SSR) stay with the browser gates.
- **Keyboard-contract coverage (R32-02):** `tests/unit/keyboard-contract.test.mjs` pins the shared `navKey` model every composite control routes through — arrow advance/back with wrap, Home/End jump, RTL axis flip, Enter commit, and the no-op when focus is outside the item set.
- **Freshness / provenance contract (R32-16):** `tests/unit/freshness-provenance.test.mjs` pins the data-freshness composition — `contour-dash-freshness` is a polite status region with a live dot that re-announces on value change, and `contour-provenance` exposes labelled source/confidence/resolution/coverage parts, drops a part when its attribute is removed, and maps an unknown confidence to `--unknown`.
- **Filter / scope affordances (R32-14, R32-17):** `tests/unit/filter-scope.test.mjs` pins the shared filter and scope composition — `contour-filter-pill` renders key/value parts and a labelled remove button and emits `contour:remove` with the filter identity, `contour-widget-state` shows the shared loading/error/empty states and keeps slotted content, and `contour-theme-scope` is the titled widget-scope region that preserves slotted content.
- **Time-range presentation (R32-15):** `tests/unit/time-range.test.mjs` pins `contour-time-range` as a labelled group distinct from time playback — it renders its label, re-derives tick marks from `ticks`, syncs `value` onto a slotted input, and emits `contour:time-range-change` when the input changes.
- **Chart series identity (R32-11):** `tests/unit/chart-series.test.mjs` pins the chart data schema — the legend is derived from `series[].label`, each swatch keeps its ramp stop (`data-series`), dash (`data-style`) and colour (`--c`) across a data re-render, and `legend="off"` removes the legend.
- **Widget frame primitive (R32-13):** `tests/unit/panel-frame.test.mjs` pins `contour-panel` as the widget frame — a labelled region with title/subtitle/status, an author-chosen heading level, a body that wraps authored content, and a collapsible header that reports its state via `contour:collapse`.
- **CSS consumer contracts (R32-22, R32-28):** `tests/unit/css-contracts.test.mjs` statically pins the two facts a consumer layering a reset on top relies on — the cascade order `tokens, base, components, utilities` in `ds.css` with the universal `margin:0` reset in the `base` layer — and the density scopes (`[data-density="compact"|"roomy"]`) re-declaring `--density` / `--density-type` / `--density-row` alongside the `--space-*` scale.
- **Overlay focus return (R32-29):** `tests/unit/overlay-focus.test.mjs` pins that `contour-context-menu` returns focus to its trigger when dismissed with Escape (WCAG 2.4.3 focus-not-lost).
- **Composition recipes (R32-11, R32-13, R32-14, R32-15, R32-16, R32-17, R32-34):** `COMPOSITION-RECIPES.md` documents the dashboard composition patterns — chart series schema and stable identity, the `contour-panel` widget frame, a filter bar from `contour-filter-pill`, `contour-time-range` as distinct from playback, data freshness/provenance, widget scope, and the state/announcement policy (no blanket `aria-live`; route `contour:error` to `#toast-host`) — each with the elements, attributes and `contour:*` events that wire them.
- **Per-element visual status (R32-06):** `tools/check-storybook-coverage.mjs` now records, per element, whether a committed visual baseline exercises its focused stories (`elementVisualStatus`, `visualCoverage`) — 37/246 elements have a direct baseline across 264 PNGs — so visual coverage is a generated per-element fact rather than a global count.
- **Per-block keyboard in the contract (R32-23):** `dist/contour.components.json` now carries a `keyboard` array per block (18 blocks), read from the a11y layer via `a11yKeyboard()`, so the combined artifact names the keys that must operate each block. `check-components` and `check-a11y` stay green (393.5 kB / 400 kB).
- **Touch-target audit (R32-28):** `tools/audit/touch-target.mjs` (standalone) measures every rendered interactive control in the guide at default / compact / roomy density against the WCAG 2.5.8 floors. Default and roomy clear 24px on all 310 controls (131 / 147 clear 44px); compact leaves icon buttons (21px) and drag handles (17px) below 24px — recorded as a density follow-up.
- **Workspace-shell inspector overflow (R32-28):** `.c-workspace-shell__inspector` now `inline-size: 100%` so a long panel title cannot push the fixed 16rem grid column past the viewport (was a 44px horizontal overflow at 1440). `workspace-shell` 20/20.
- **Nested overlay focus (R32-29):** `tests/unit/overlay-focus.test.mjs` now also covers focus return to a trigger nested inside a panel, and the invoker-removal case (the trigger is removed while the menu is open — Escape must not throw or lose focus). 5/5.
- **Complete-page recipes (R32-27) + framework fixtures (R32-21):** `COMPOSITION-RECIPES.md` adds docs-site and landing-page complete-page recipes (referencing `templates/documentation.html` / `templates/landing.html`); `integrations/frameworks/README.md` carries the React / Vue / Svelte recipes validated by `check-recipes`.
- **Map-first dashboard recipe (R32-26):** `COMPOSITION-RECIPES.md` adds the map-first dashboard reference (map stage + layer panel + legend + KPI row + table sharing viewport/selection), referencing `templates/dashboard.html` and the `Contour/Workflows/Dashboard` story.
- **R33 wc-contract green (tree ownership):** add the missing `.c-offline--online` / `.c-offline__text` rules (the text truncates — R32-33); stop `contour-selection-group` writing its own observed `selected` (re-entrant render) — it now reflects onto children and emits `contour:selection` for the page to own; add `c-offline` / `c-data-quality` / `c-selection-group` / `c-small-multiples` specimens to `templates/dashboard.html`. Full doctor 68/68.
- **Compact touch-target floor (R32-28):** `.c-btn--icon` / `.c-btn--icon--sm`, `.c-time-slider__play` and `.c-code-tabs__tab` now enforce a 24px minimum (`max(24px, …)` / `min-block-size: 24px`), so compact density no longer drops icon buttons to 21px or tabs to 22px. `touch-target` audit: 0 controls below the WCAG 2.5.8 24px floor at default / compact / roomy (drag grips ledgered as a spacing exception).
- **Per-attribute types in the contract (R32-02):** `dist/contour.components.json` now carries `numberAttributes` alongside `booleanAttributes` (14 blocks with numeric properties), completing the type picture (string is the default). `check-components` green (258 blocks, 430.7 / 440 kB).
- **Form-control audit expanded (R32-09):** `tests/unit/form-controls.test.mjs` now covers 11 control types — input / textarea / select / check / switch / combobox / date-picker / color-picker / rating / file-upload / tags-input (value / checked / disabled / required / name reflection, `contour:input`, `formResetCallback` to authored default, `formDisabledCallback`, `validity.valueMissing`) — 14/14. `COMPOSITION-RECIPES.md` documents the validity / reset / IME / autofill policy.
- **Lifecycle matrix extended (R32-07):** `tests/unit/lifecycle-matrix.test.mjs` now drives 7 layers — light-DOM (badge), form (input), data (table), feedback (alert), content (card/panel), overlay (dialog) — through 9 jsdom states: mount / attribute-change / batch / disconnect-reconnect / form reset / controlled (`selected`) / light-DOM (slotted content) / a11y (role) / reconfigured (batched writes) — 10/10. The 5 browser-only states (shadow, forced-colors, theme, RTL, SSR) stay with the browser gates.
- **IME / autofill browser audit (R32-09):** `tools/audit/ime-autofill.mjs` (in the `doctor` sweep) proves in Chromium that IME composition candidates and browser autofill reach the inner native control and emit `contour:input` — the real-browser behaviours jsdom cannot exercise.
- **Vite cascade audit (R32-22):** `tools/audit/vite-cascade.mjs` (in the `doctor` sweep) builds a tiny Vite project importing `contour.min.css` + a Tailwind-style `@layer base` reset and asserts the bundled CSS keeps the `@layer tokens, base, components, utilities` order and the reset inside the base layer — the cascade contract survives a real bundler.
- **AT accessibility-tree audit (R32-25):** `tools/audit/at-a11y-tree.mjs` (in the `doctor` sweep) walks the Chromium AX tree (the surface NVDA/VoiceOver consume) and asserts tabs / combobox / menu / switch expose the expected roles + accessible names, and the dialog host carries `role=dialog` + a name — the automatable half of the AT pass.
- **Per-control default values (R32-02):** `dist/contour.components.json` now carries `defaultValue` for 14 form controls, generated by `tools/gen-form-defaults.mjs` (mounts each control in Chromium, reads the inner native control's default). The API contract is now type- and default-complete. `check-components` green.
- **Visual coverage completed (R32-06):** add dedicated `Contour/Promoted` stories for `contour-small-multiples` and `contour-selection-group` (the R33 blocks that were catalog-only), refresh `STORYBOOK.md` measured counts (92/562/562; 297 elements / 258 blocks) and rebuild the static site. `check-storybook-coverage` PASS.
- **Real Tailwind build gate (R32-22):** `tools/audit/tailwind-build.mjs` builds a Vite + `@tailwindcss/vite` project importing Tailwind, `contour.css` and the `contour-theme.css` bridge, and asserts `bg-primary` generates `var(--color-primary)`, the cascade order (theme → tokens) holds, and the system token survives. Dev-only (needs `npm install --no-save tailwindcss @tailwindcss/vite`); skips clearly when absent.

### Fixed

- **`contour-range` single ⇄ dual mode (R32-04):** switching a rendered single-thumb range into dual mode now removes the stale single input instead of leaving it beside the low/high thumbs; switching back removes the pair. Focus follows the control across the transition. New regression test `tests/unit/range-mode.test.mjs` covers single → dual → single, repeated attribute writes and focus hand-off.
- **`contour-range` events in the API reference (R32-10):** the API card now lists `contour:input` / `contour:change`. `tools/gen-api-cards.mjs` also scans methods patched onto the prototype (`Cls.prototype.enhance`), not only the class body, so an emitter defined outside `class { … }` is no longer invisible to the Events row.
- **Scope-reactive density (R32-05):** `[data-density="compact|roomy"]` now re-declares the tokens derived from the space scale (`--density`, `--density-type`, `--density-row`) alongside the `--space-*` primitives. A custom property is substituted eagerly at its declaring element, so a nested density scope previously kept the `:root` derived values; a nested compact table cell now pads 11.52px vs 16px at the root and 20.48px roomy. The duplicate `[data-density]` declarations in `components-display.css` move to the token layer.
- **Streaming-chart decimation keeps extrema (R32-12):** the 600-point stream cap now reduces a numeric series with min/max bucket sampling (`decimateMinMax` in `svg.mjs`) instead of a fixed stride, so a one-sample spike or trough survives downsampling. Endpoints are always kept; histogram bins keep the stride. New test `tests/unit/chart-decimate.test.mjs`.
- **Package `sideEffects` covers `dist/` (R32-31):** the previous root-level globs (`*.js`, `*.mjs`, `*.css`) never match `dist/…`, so a bundler could treat a shipped bundle as side-effect-free and drop its `customElements.define` registration. Now `**/*.js` / `**/*.mjs` / `**/*.css`. `check-consumer-install` asserts every shipped JS/MJS/CSS export target is covered, `types` resolves, and min/unmin pairs ship (82 checks across 4 clean fixtures).
- **Minified/unminified content parity (R32-31):** `check-consumer-install` now compares the public surface the two bundle forms expose, not just that both are non-empty — the CSS custom-property and `.c-*` class sets (comments stripped, so prose that names a token is not counted) and the 247 custom-element `define(...)` names in the WC monolith. A minifier that silently dropped a definition or declaration now fails the gate instead of shipping a quietly smaller bundle.

### Changed

- **Docs: light-DOM vs shadow parts (R32-03):** `CSS-VOCABULARY.md` now states that the light-DOM layer has no `::part()` hooks (a `part=` on a light node is inert; theme via descendant selectors) and that only the shadow layer exposes real `::part()` hooks, matching `INVENTORY.md`.
- **Per-block events in the component contract (R32-23):** `dist/contour.components.json` now publishes each block's emitted `contour:*` events alongside its `slots` and `parts`, derived from the same WC source as `observed` (prototype-patched emitters included). `check-components` and `check-api-compat` stay green.
- **Form association in the component contract (R32-02, R32-23):** each block now carries a boolean `formAssociated`, derived from whether its wrapper uses `ElementInternals` / `attachInternals` (20 controls: input, textarea, select, check, radio, switch, range, combobox, pickers, file-upload, …). A consumer or agent reading the contract can tell a native form control from a presentational block without a hand-maintained list; `check-components` still fails if the shipped bytes are not a fresh derivation.
- **Endurance gate at 1,000 cycles (R32-24):** `leak-gate` now mounts/unmounts the lifecycle fixtures 1,000 times (was 100) and asserts host listeners stay flat, so a rare reconnect leak that only appears after hundreds of cycles is caught.
- **Locale formatting coverage (R32-33):** `tests/unit/format-value.test.mjs` pins locale output for `formatValue` — de-DE group/decimal separators, currency, percent (with NBSP normalisation), compact notation, units, dates, a JSON options object and an invalid-locale fallback.
- **Release identity (R32-01, R32-32):** `dist/build-manifest.json` now carries the package `version` next to `sourceRevision` (the commit SHA), so every surface derived from the build names the same release. `DESIGN.md` drops the stale "320+ custom elements" count, and `STORYBOOK.md`'s measured block is date-stamped and reconciled with `tools/check-storybook-coverage.mjs`.
- **Version-stamped Storybook coverage report (R32-06):** `tools/check-storybook-coverage.mjs` now stamps the artifact (`tmp/audit/storybook-coverage.json`) with the package `version` and maps each element to the story titles that exercise it (`elementStoryIds`, 246 elements), so a coverage snapshot names the release it describes and every element's story IDs are machine-readable rather than inferred from a global count.
- **CSP fixture against the published tarball (R32-30):** `tools/audit/csp-fixture.mjs --from-tarball` packs the package, extracts it and serves the *installed* bytes under `require-trusted-types-for 'script'`, proving the published artifact (not only the working tree) crosses the Trusted Types policy with zero violations. The `contract` CI job runs both the `dist/` and the tarball forms.

## [1.9.1]

- Minor fixes

## [1.9.0]

### Added

- Glyph-scale canvas primitives (`paintDonutGlyph`, `paintSparklineGlyph`, `paintPurityRing`) and the `contour-donut-glyph`, `contour-sparkline-glyph`, `contour-purity-ring` elements, for canvas-first surfaces such as MapLibre symbol layers.
- Chart colour ramps are registered `<color>` properties, so `getPropertyValue('--chart-N')` returns a resolved colour; `contour-chart` gains per-series `color`, a `label`, `legend="off"` and a brownout shed table, and `contour-brownout` sheds light-DOM children.
- Controlled `selected` rows on `contour-table` / `contour-data-grid`, focusable isolines and a captioned flow-map summary table, and a more accessible tour (announced steps, focus management).
- Streaming buffer cap (`capBuffer`, default 600) and keyed chart-mark reconciliation, so a one-value edit reuses the SVG and mark nodes instead of wiping the subtree.
- Gate coverage for the behaviours the R24 audit found unmeasured: `wc-contract` gains per-class observed-vs-read, native-IDL-shadow, reconnect-liveness, authored-child-survival, disabled-activation and stacked-modal arms; `guide-contract` gains a paint arm; `check-reflow` gains a standalone-host arm; `check-tokens` scans JS `var()` strings; `check-api-compat` is now owned. `doctor` is 50/50.
- Twenty catalog widgets promoted to interactive stories; `custom-elements.json` now lists the events each element emits.
- Map-engine seam: `contour-map-area` gains `attachChrome(map)` (wires the authored zoom / readout / compass to the engine), `fitBounds()` / `flyTo()` camera passthroughs, a `contour:map-viewport` event on every moveend, and `attribution="engine"` / `scale="engine"` to defer the credit and scale to the engine's own controls (no doubling).
- **Shared web-component core (R31-20):** the shared infrastructure (core + svg + behaviours + states) ships once as `contour-wc-core.esm.js`; each `contour-wc-<family>.esm.js` imports it, so a page that loads two families shares one `ContourBase` / `REGISTERED` / `ContourElements` registry. The monolith stays self-contained.
- **Trusted Types (R31-160):** a `setHTML()` helper routes every innerHTML sink through a named Trusted Types policy, so the components no longer throw under `require-trusted-types-for 'script'`; a CSP fixture gate proves zero violations.
- **Semantic token descriptions (R31-162):** all 217 semantic tokens carry a `$description` in the DTCG Format export, so a consumer or agent reading `contour.tokens.json` learns what each token is for.
- **Attribute semantics in the API cards (R31-11):** each card's Attributes row shows the type and a one-line description for the most-used attributes.
- **Layer/legend shape (R31-154):** a map layer is a shape first, a colour second — `point`/`line`/`polygon`/`raster`/`heatmap`/`symbol` swatches drawn with `currentColor` + tokens, colour as the second channel.
- **Container queries (R31-27):** chart, data-table and layer-panel adapt to their own box (legend stacks, ticks shrink, items stack) rather than the viewport.
- Interaction stories for `contour-checkbox-group` and `contour-radio-list` (toggle emits `contour:change`; disabled state), closing the 20 most-used widgets.
- New gates: `map-contract` (stub-engine attach/ready/resize/viewport), `shadow-content-model` (deleted control shells stay gone; label wrappers name + toggle), `leak-gate` (100 mount/unmount cycles, flat listeners/sheets), `csp-fixture` (zero Trusted Types violations), `check-token-descriptions`, `check-density`, `check-attr-descriptions`.

### Changed

- **Breaking:** the global `.label` eyebrow class is now `.c-eyebrow` / `.c-eyebrow--plain`.
- **Breaking:** the global `ContourProps` union is removed from the element base; every component declares exactly the attributes it reads, so a typed consumer gets an error for a foreign attribute.
- **Density is a property of the space scale (R31-10):** the `--space-*` scale is re-declared under `[data-density="compact"]` (×0.72) and `[data-density="roomy"]` (×1.28), and the explicit `* var(--density)` is removed from 423 space-token declarations (426 hand multiplications gone). `--density` remains for non-space geometry (row heights, fixed dimensions).
- **Per-tag attribute types for subclasses (R31-118):** `gen-types` matches `extends Contour\w+` and inherits the base's properties, so `contour-data-table` types `columns`/`rows`/`page`/`pageSize` instead of a bare `ContourElement`.
- **Guide-only overrides scoped (R31-116):** bare `.c-*` rules in the guide's `docs.css` are scoped to a guide frame (`.ds-panel`/`.ds-example`/`.section`), so they no longer falsify a src-only render; a `guide-coherence` arm fails on any unscoped override.
- Storybook catalog slimmed to one existence-only stub per element (previously a duplicate playground twin); `package.json` scripts consolidated (`build:storybook`, `build:stories`, `doctor`, `test:storybook`; `npm test` runs the unit project).
- Release plumbing: CHANGELOG dated, `CONTOUR_VERSION` stamped into the bundles, unit lane green (175/175), and all-in bundle headroom restored.

### Fixed

- Chart marks now encode data: bars sized by value, heatmap value→colour, donut filled slices, axis ticks positioned by value (previously equal-height bars, one heat colour, monochrome outlines).
- **Shadow label association (R31-19):** a slotted checkbox/radio/switch/field is now named (explicit `aria-label` from the slotted text) and its label click toggles it — `label[for]` does not cross the shadow boundary.
- **Value-tracking listener leak (R31-161):** the reconnect path no longer re-adds the host value-tracking listeners (CI-11), so N reconnects leave the count flat.
- **Docs anchor glyph (R31-159):** the docs section anchors use a `link-2` sprite glyph instead of a literal `#`, keeping the `aria-label`.
- **Conflicting CSS deduped (R31-112):** removed a duplicate `.c-switch__input:disabled`, a redundant `.c-btn:disabled` (the component covers it via `--opacity-disabled`), and a no-op `.c-btn--secondary:hover` border.
- Virtual tables re-window and scroll instead of pinning to the first rows.
- Reconnect: the light layer re-wires its disposables and re-renders, the shadow layer no longer duplicates listeners per connect, and an in-flight readout no longer sticks on "loading".
- Sanitizer closes the control-character `javascript:` and SVG SMIL `href` bypasses (proven non-executing across Chromium/Firefox/WebKit); raw `style.background` / `url()` sinks route through `safeColor` / `safeHref`.
- Authored content survives re-render in dropdown/split menus, resizable/split panes, app main, fieldsets, filter pills and heatmap cells.
- Flagship controls: light dialog is a real fixed modal, scheme-toggle drives `meta[color-scheme]`, tooltip anchors on its default hover path, table-wrap scrolls instead of overflowing the page, disabled controls no longer activate, and closing a stacked modal releases the one below.
- Forms and maps: required fields block submit, pagination windows with ellipsis, code-tabs copy, combobox uses `c-input`, menu checkbox/radio items toggle, layer ids are stable across re-render and carried on every layer event, scale-bar uses `mercatorResolution`, map-popup re-resolves its anchor, and the resize grip has a hit band and ARIA.
- `map.mjs` missing `mercatorResolution` import fixed; guide specimens (icon, data-grid, tree-grid, carousel) paint.
- **Modal re-entry (review 31):** `contour-dialog` / `contour-drawer` / `contour-sheet` `show()` and `close()` guard their own `open` write, so `syncDeclarativeOpen` cannot re-enter them — `contour:open` / `contour:close` fire once per transition, the `modalContain` depth no longer leaks (the document stays locked while a lower modal is open), and an external `open` removal still releases the inert siblings.
- **Radio-list focus (review 31):** a `contour-radio-list` selection no longer rebuilds the list (a self-written `value` is flagged), so the focused radio survives the change and an arrow move emits `contour:change` once with the newly checked value.
- **Hexbin overflow (review 31):** `contour-hexbin` grid tracks are `minmax(0, 1fr)` and cells `min-inline-size: 0`, so the grid shrinks to its host on a narrow viewport instead of overflowing (the numeric cell labels clip to the hexagon).
- **Observed/IDL contract (review 31):** per-class observed lists cover the attributes each class reads (`contour-toast` `icon`, `contour-map-area` `src`, `contour-date-picker` `name`); `contour-map-area` no longer declares `style` as a property (it shadowed the native IDL `style`); dead `normalize` and the re-entrant `range-start` / `range-end` are dropped from the shared `OBSERVED`.
- **`wc-contract` / `map-contract` gates restored:** the map fixture serves the shared `contour-wc-core.esm.js` the family bundle imports (so the module graph resolves and the seam is measured, not an `attachMap is not a function` load failure); the orphan ledger gains `c-map-legend__head` / `c-column-picker__trigger` and drops the no-longer-orphaned `c-toast--success`.
- **Guide specimen (review 31):** the layer-panel + map composition wraps at narrow widths instead of clipping the map at 390px.

## [1.8.1] - 2026-11-21

### Added

- Component-by-component review fixes across the light-DOM and shadow layers (variant classes, scaffolded chrome, form-association, ARIA, event emission).
- Measured behaviour gates for performance, glass blur, workspace shell, docs behaviours, RTL, DSD/SSR and shipped-HTML diagnostics — each asserts the behaviour rather than describing it.
- Visual regression over 36 story ids × 2 themes × 2 widths, plus composition-level Storybook tests (60 files, 627 tests) and a cross-browser contrast/ARIA pass (Chromium, Firefox, WebKit).
- Framework adoption recipes under `integrations/frameworks/`, three composition grammars in the guide, and a distinct API card separating `c-table` from `.c-data-grid`.
- Editor metadata: `contour.html-data.json`, `contour.web-types.json`, `contour.react.d.ts`, `contour.vue.d.ts`, `custom-elements.json`, `contour.code-snippets`.
- Form association and forced-colors fallbacks for the form family; ARIA and `contour:*` events added to the interactive components that lacked them.

### Changed

- Size budgets raised for the release batches; `contour-feature-inspector` is hidden while closed; `contour-query-builder` emits `contour:change`; `flagOn()` joins the `core.mjs` surface.
- `doctor` dispatches 35 gates (was 23); `PERFORMANCE.md` names the p75 the gate enforces; consumer install paths reconciled with the `exports` map.

### Fixed

- Release hygiene: dated version, and `CONTOUR_VERSION` stamped into the all-in bundles.
- Virtual table scroller no longer snaps back to row 0 (row-height tokens on `:root`, `content-visibility` cleared on the wrap, scroll offset captured before the clear, scroller kept alive across rebuilds).
- Data-widget, feedback and interaction hardening; alert announcement volume, radiogroup and date-grid semantics, and generated-table captions.
- The `labels` surface reaches every component; visible copy routed through one helper; runtime crashes, security sinks and form semantics fixed.

## [1.7.1] - 2026-11-04

### Added

- `contour-changelog` element; command-palette focus restoration; component API reference promoted to guide §24.
- CSS nesting infrastructure (nesting-aware inventory parser and gate, nesting flattener in the minifier). Source adoption deferred: only browser-valid nesting forms are used.

## [1.6.0] - 2026-11-04

### Added

- `content-visibility: auto` on `.ds-example` for off-screen specimen optimization, without breaking anchor navigation.

## [1.5.1] - 2026-11-04

### Added

- `contour:brush` generic event; `window.Contour.format` / `markers`; `withBrownout()` mixin and `brownoutLevel()` / `shed()` helpers; editable class-break inputs in single-mode `contour-style-panel`; open/close transition on `contour-sheet`.

### Fixed

- Accessible names on the pivot corner and empty data-grid cells; `aria-label` on the filter-bar region; listbox/option pattern for selectable legends; colour serialisation preserves the original hex spelling.

## [1.5.0] - 2026-11-02

### Added

- Web-component enhancements: skeleton shimmer + `aria-busy`; toast queue/dedup/action; tooltip touch + placement flip; popover focus trap + nesting; file-upload thumbnails; `contour-field` inline validation on blur.

### Fixed

- Listener loss on re-render in seven components (delegated on the host); stale instance ref in `contour-dash-freshness`; unobserved `state`/`live` on `contour-live-badge`; property reflection on Kpi/Card/Alert; stale modifier classes; inline styles cleared on null value; shadow `enhance()` re-runs on `slotchange`.

## [1.2.0] - 2026-11-01

### Added

- Component index section covering every shipped CSS block with specimens; `c-legend__swatch` base rule; `c-time-slider` wraps and compact controls for narrow viewports.

### Fixed

- 390 px horizontal overflow (time-slider loop button) in both themes; undefined `c-legend__swatch` in snippets; global listener cleanup for dropdown, split-button, shortcut, notification center, modal trap, chart zoom/pan and shortcut overlay.

## [1.0.1] - 2026-10-31

### Added

- 21 new web components (gauge, donut, brush, bivariate-legend, style-panel, layer-panel, layer-switch, minimap, scale-bar, streaming-chart, time-slider, catchment, flow-map, hexbin, isochrone, contour-plot, heatmap, annotation, measure, coordinate, compass, axis, category, stacked-bar), each with CSS state classes, ARIA roles, brownout shedding and published events.
- Eight new event types; `contour-coordinate` DMS and web-mercator conversions; time-slider loop/speed; layer-panel rename/duplicate/zoom/projection; style-panel classification/palette/breaks/opacity; KPI threshold badge and sparkline.

### Fixed

- Gauge zones now parameterised by threshold range; donut clears stale empty state; comparison respects consumer height; brush handles positioned; minimap listeners host-delegated; time-slider interval cleaned up on disconnect; bivariate-legend axis elements removed with attributes; KPI drops the orphaned foot container.

## [1.0.0] - 2026-10-29

First public release.

### Added

- The async states contract: one loader with four data states (`loading`, `error` + `retry`, `empty`, `skeleton`), request dedup, caching, abort on disconnect, and `contour:error` reporting.
- The published event vocabulary (`CONTOUR_EVENTS`, frozen `window.ContourEvents`), gated in both directions.
- `contour-streaming-chart` live contract; light-layer ARIA parity; custom states (`:state(...)`) for the form family and loader; open/close transitions for the command palette and drawer.
- DTCG 2025.10 token export (Format + Resolver documents) validated by an independent implementation; `contour.components.json` as a full component contract; `dist/docs/` as a machine-readable guide package; a shadcn registry; `agent-rules.json`; per-surface CSS bundles; self-hosted fonts; `light-dark()` fallback sheet.
- A claims register, a token census with a shrink-only ledger, a size budget, a layout ratchet, and the browser-measured contrast/reflow/motion/chart gates that hold the accessibility contract.

### Changed

- Canonical composition layout names are the `.c-*` set; `.container` and `.section` stay unprefixed as document furniture. `.stack`/`.c-stack` and `.cluster`/`.c-cluster` are not merged — they gap by different tokens.
- `--color-scale-1…6` renamed to `--color-heat-1…6`; `--gradient-heat` draws all six stops; control-edge and focus-ring tokens retuned to clear 3:1 and 4.5:1 on every surface; target sizes raised to the WCAG 2.5.8 floor; density moves the type scale as well as spacing.

### Removed

- The four `[data-theme]` sets (positron, dark-matter, voyager, high-contrast) — a named theme is a product decision; `src/` keeps the `[data-theme]` extension point and ships the two system themes.
