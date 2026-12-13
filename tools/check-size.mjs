#!/usr/bin/env node
/**
 * Size budget gate (T-24).
 *
 * Two independent failures, deliberately reported apart, because they need
 * different fixes:
 *
 *   STALE   `dist/` was not produced by the sources that are on disk now. A
 *           build that errors leaves the previous bundle in place, and every
 *           lane after it then certifies code that was never built — so a
 *           green byte count over a stale bundle is a lie. This is judged by
 *           the content hash `tools/build.mjs` records, not by mtime: a file
 *           restored from a backup can arrive with an *older* timestamp and
 *           different bytes, and a timestamp comparison would wave it through.
 *
 *   OVER    a bundle is bigger than its budget.
 *
 * The budgets are measured, not aspired to. Each is the size of the current
 * output plus roughly three per cent of headroom, written down so growth has
 * to be a decision someone typed rather than something that slipped in. The
 * number may only move with a line in `CHANGELOG.md` saying why.
 *
 * The per-surface budgets are the point of the exercise: a product that ships
 * one surface no longer pays for the other two, which is what the README has
 * claimed since the split was drawn in `src/css/`.
 *
 *   node tools/check-size.mjs          exit 1 on stale or over budget
 *   node tools/check-size.mjs --json   machine-readable report
 */

import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { gzipSync, brotliCompressSync } from "node:zlib";
import { join } from "node:path";

import { compareSources } from "./lib/manifest-sources.mjs";
import { SHIPPED_JSON, SHIPPED_CSS_PROFILES, COPIED_CSS_SOURCE } from "./lib/shipped-files.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const DIST = join(ROOT, "dist");

/** Budgets in bytes. Measured 2026-10-23, ~3% headroom. The step up from the
 *  previous figures is `src/css/light-dark-fallback.css` (C-51) — 452 generated
 *  declarations carried into every bundle, which is what a fallback layer costs.
 *  The figure is quoted from the build, not aspired to, so `check-size` stays
 *  able to tell a large bundle apart from a stale one.
 *
 *  The two JSON budgets moved for one reason each, and neither is a page cost:
 *  no browser loads either file, so they cannot regress the payload a consumer
 *  ships. `contour.tokens.json` grew because a spec colour is
 *  `{colorSpace, components, alpha}` rather than one CSS string, because the
 *  document now names the declared values it cannot carry instead of dropping
 *  them (C-41) — the cost of an export that accounts for itself — and because the
 *  `$description` it harvests from `tokens.css` is the export's payload rather
 *  than its overhead: the prose that makes `--color-control-edge` legible is the
 *  same text that carries its 3:1 contract. The second raise is that harvest.
 *  `contour.themes.json` is new: it is the dark branch of every light-dark() pair,
 *  which the Format Module has no legal place for (C-43). It states values only —
 *  a token's meaning is published once, in the Format document. */
const BUDGETS = {
  "contour.min.css": 356 * 1024,  // raised 2026-12-10: Batch G polish CSS (R37-112…122, 043/044/050/056/081/082); measured 349.2 kB (×1.02 headroom per R37-007)  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 339.2 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 336.9 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 328.8 kB  // raised 2026-12-09: R36 template recipe CSS; measured 328.3 kB  // raised 2026-12-06: U-11 capacity line + U-77 cluster option CSS; measured 326.3 kB  // raised 2026-12-05: U-18..U-32 CSS (bin labels, legend collapse, split-view slots, KPI value tokens); measured 325.3 kB  // raised 2026-12-05: U-16 elevation profile CSS; measured 324.6 kB  // raised 2026-12-05: U-14 .c-theme-scope re-declares surface/text light-dark tokens; measured 323.9 kB  // raised 2026-12-05: U-2/U-3 chart marker/annotation CSS; measured 320.3 kB  // raised 2026-12-04: U6/U7/U11 (map-legend toggle, skeleton variants/lines, data-quality checklist); measured 319.0 kB  // raised 2026-12-03: R35 batch 8 corner-ownership radii; measured 317.1 kB  // raised 2026-12-03: R35 batch 8 corner-ownership radii (table/code-tabs/virtual-list/filter-bar/segmented/toolbar/legend/saved-view); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 4 overlay/dialog geometry (dialog body scroll, notification clamp, focus-ring insets, divider coarse hit); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 3 core control affordances (close 44px coarse targets, carousel press, static-card opt-in lift, coordinate-copy floor); measured over prior by <0.5 kB,  // raised 2026-12-02: R34 batch 7 visual identity (empty-state severity, brand-mark contract, card semantics, print identity); measured 313.3 kB  // raised 2026-12-01: R34-130 live-badge shape-distinct states; measured 309.1 kB  // raised 2026-12-01: R33-89 --ease-spring token; measured 308.2 kB  // raised 2026-11-30: R33 out-of-box components (data-quality, offline); measured 304.4 kB  // raised 2026-11-30: R32 density-scope derived tokens (R32-05) + composition CSS; measured 302.5 kB  // raised 2026-11-29: R31-154 layer/legend shape CSS; measured 300.4 kB    // raised 2026-11-28: R31-158 activity glyph CSS; measured 299.0 kB    // raised 2026-11-28: R31-163 series 9-12 dash/legend CSS; measured 298.7 kB    // raised 2026-11-28: R31-131 map-legend CSS; measured 297.0 kB   /* 2026-11-28 R31-130 column-picker CSS; measured 296.4 kB */  /* 2026-11-28 R31-152 docs-nav chevron svg sizing; measured 295.1 kB */  /* 2026-11-28 R31 print resets (overlays hidden, sticky head static); measured 294.4 kB */  /* 2026-11-28 R31 indeterminate/compare polish; measured 293.2 kB */  // raised 2026-11-28: R31 heatmap/axis/status/polish CSS; measured 292.5 kB  // raised 2026-11-28: +review 29 follow-up (dropdown surface, combobox fixed, date-picker, carousel, panel overflow); measured 289.1 kB  // raised 2026-11-11: +R18-13 generated-class CSS; measured 265.8 kB raised 2026-11-07: +layout fixes; raised 2026-11-09: +c-scheme-toggle, c-split-map CSS blocks; raised 2026-11-09: +c-filter-bar__mode scope toggle CSS; raised 2026-11-09: +c-saved-view, c-provenance, c-feature-inspector CSS blocks; raised 2026-11-11: +CDS-070/075 workspace shell and docs drawer popover rules; measured 256.7 kB  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 280.1 kB
  "contour.min.js": 44 * 1024,  // raised 2026-11-23: +R28 palette component indexing + light-DOM tree/menu keyboard + chrome fixes (ds.js); measured 42.8 kB  // raised 2026-11-04: focus restoration + changelog; measured 38.0 kB
  "contour.d.ts": 58 * 1024,  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 56.2 kB  // raised 2026-12-06: U-11/U-77/U-86 new attributes/properties (capacity, cluster-selected, scope/disabled/loading/form/name); measured 56.0 kB  // raised 2026-12-02: R34-164 export event payload gained scope/count/total/filename/crs/provenance keys (event detail interfaces); measured 54.0 kB  // raised 2026-11-26: R24-175 dropped the global ContourProps union so each element declares its own full attribute set (216 per-component interfaces); measured 51.6 kB  // raised 2026-11-26: +contour:resize payload gained `column` key (event manifest); measured 42.2 kB  // raised 2026-11-24: +R24-84 skip-link label attr (observed/properties); measured 33.1 kB  // raised 2026-11-12: +R18-38 SSR surface (renderShadowDSD, SHADOW_MARKUP, ContourShadowMarkup, widened Window); measured 32.1 kB raised 2026-11-04: +3 new components (data-export, pull-to-refresh, split-map)
  "contour.tokens.json": 68 * 1024,  // raised 2026-12-09: R36 control-height/icon/shadow-focus/link-visited tokens + descriptions; measured 66.0 kB  // raised 2026-11-29: R31-162 $description on all 217 semantic tokens; measured 61.3 kB  // raised 2026-11-11: +R18-33 row-height tokens; measured 52.0 kB raised 2026-11-09: +5 brand color aliases (--color-tidal-500 etc.) for Tailwind v4 bridge; measured 51.3 kB
  "contour.themes.json": 25 * 1024,  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 23.7 kB  // raised 2026-11-28: R31-163 chart-9..12 theme pairs; measured 23.6 kB  
  // Measured 2026-10-23 at 128.4 kB (C-44), ~3% headroom. Large and correct:
  // the contract carries every block's elements, variants, states and the three
  // kinds of custom property it reads, plus the reverse index. No browser loads
  // this file, so it cannot regress the payload a consumer ships — the budget
  // exists to catch a jump nobody intended, not to keep the truth brief. A file
  // absent from this map is not budgeted at all, which is how an artifact can
  // grow without anyone noticing.
    "contour.components.json": 695 * 1024, // raised 2026-12-13: hexbin cell colour token read; measured 691.0 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 677.4 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 661.8 kB  // raised 2026-12-09: R36 template recipe blocks (269); measured 662.3 kB  // raised 2026-12-09: R36 fab--flow variant + control-height token reads; measured 652.4 kB  // raised 2026-12-06: U-75/U-81/U-84 deepenings (state, placed/candidate/dropped, validation); measured 650.9 kB  // raised 2026-12-06: U-11/U-77/U-86 attributes/properties/events; measured 649.7 kB  // raised 2026-12-05: U-42/U-43 (tooltip position/placement, palette presentation); measured 647.5 kB  // raised 2026-12-05: U-33 combobox list-label/autocomplete attrs; measured 646.1 kB  // raised 2026-12-05: U-18..U-32 attributes/properties/events; measured 645.8 kB  // raised 2026-12-05: U-16 elevation contract (attributes/properties/events); measured 642.3 kB  // raised 2026-12-05: U-1..U-11 new attributes/properties (colors, annotations, mean/median-marker, index-base, closable, anchor-x/y); measured 640.2 kB  // raised 2026-12-01: R34-46 complete per-property descriptor (`propertyMetadata`, 888 props, compact); measured 622.4 kB  // raised 2026-11-30: R33-07 per-block `controlledProperties` field (225 blocks); measured 418.2 kB  // raised 2026-11-30: R32-02 boolean `formAssociated` field on all 254 blocks; measured 386.3 kB  // raised 2026-11-30: R32-23 per-block events arrays; measured 378.7 kB  // raised 2026-11-30: 4th spacing sweep (var(--space-*) refs); measured 367.4 kB  // raised 2026-11-30: spacing token migration (var(--space-*) refs); measured 365.2 kB  // raised 2026-11-29: R31-154 shape classes; measured 358.1 kB    // raised 2026-11-28: R31-120 publish events array; measured 357.9 kB  // raised 2026-11-28: R31-131 map-legend block; measured 342.9 kB    // raised 2026-11-28: R31-131 map-legend block; measured 342.9 kB    // raised 2026-11-28: R31-129 reference-rule block; measured 341.0 kB  // raised 2026-11-28: R31-128 basemap-switcher block; measured 340.1 kB  // raised 2026-11-28: R31-149 stepper marker/label elements; measured 339.1 kB  // raised 2026-11-28: R31-114 map-panel `:has()` floor and split-view media rules; measured 338.3 kB  // raised 2026-11-28: R31 status/axis/numeric contracts; measured 337.7 kB  // raised 2026-11-27: split components-misc.css into 7 semantic sheets; longer sheet basenames in each block's `sheets` array; measured 335.4 kB  // raised 2026-11-19: +R22 WC4-26 custom-error attribute on contour-field; measured 322.0 kB  // raised 2026-11-19: +R20 palette-editor/pull-to-refresh/style-panel generated-class CSS; measured 321.4 kB  // raised 2026-11-11: +R18-13 generated-class CSS; measured 311.6 kB raised 2026-11-09: +maturity field on all 225 blocks (R16-47); raised 2026-11-09: +3 new blocks (c-saved-view, c-provenance, c-feature-inspector); measured 289.5 kB  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 324.1 kB
  // The docs package (C-45). Measured 2026-10-23 at 43.6 kB: 23 section files
  // (37.4 kB) plus the index (6.2 kB) — figures this gate recomputes and prints on
  // every run, so the numbers above are a dated record, not the thing enforced.
  // The budget was first reached by removing content instead of raising the limit:
  // the per-element, variant and state figures that already ship in
  // `contour.components.json`, and a four-bullet provenance block repeated in
  // every file where one line naming the source hash does the job.
  //
  // The index then grew 4.8 → 6.2 kB for one reason, and it is a deliverable
  // rather than slack: the token census table, 1,284 bytes, which is 20% of the
  // index and appears EXACTLY ONCE in the shipped package — no other artifact in
  // `dist/` carries a `**Total**` row and no section file repeats it. C-45 asks the
  // docs to carry the tables stamp computes, so the line moves; had the table been
  // restated in the section files too, the answer would have been to delete the
  // copies, not to raise the budget.
  //
  // It is budgeted as ONE directory total because its file count is the guide's
  // section count: a per-file limit would be re-typed every time a section is
  // added, which is a chore that quietly turns into a rubber stamp. The index gets
  // its own tighter line so a change there is not hidden by the files around it
  // shrinking. The two overlap on purpose — these are independent limits, not a
  // partition — and a directory key is measured by summing the files under it,
  // because `statSync` on a directory reports the inode's size, which would make
  // this budget a pass at 4 kB over a 42 kB package.
  "docs/": 80 * 1024, // raised 2026-12-13: 1.19 gaps guide prose (parts/label-door notes); measured 78.0 kB  // raised 2026-11-27: measured 77.1 kB after the §22 attribute-table regeneration (census rows now reconcile to the corrected derivation); was 77.0 kB  // raised 2026-11-23: +R26 guide restructure prose (246-entry index, grouped catalogue, contract panels); measured 76.5 kB  // raised 2026-11-19: +R20 T-32 overlay host-API prose and the full form-family participation contract in webcomponents.md; measured 72.0 kB  // raised 2026-11-10: added composition grammar sections for Landing (16a), Dashboard (17a) and Documentation (15a); measured 68.2 kB; raised 2026-11-11: +CDS-070/075 drawer prose and the workspace-shell specimen snippet; measured 70.2 kB
  "docs/index.json": 8 * 1024,
  // The registry (C-46). Measured 2026-10-24 at 16,443 bytes across 5 files:
  // registry.json 8,952 B plus four item files of 1,869–1,884 B — figures this gate
  // recomputes and prints every run, so the numbers here are a dated record, not the
  // thing enforced. The budget is deliberately small because the registry is POINTERS
  // (`files[].path`): the alternative shape the live schema also allows,
  // `files[].content`, would have copied the four stylesheets into JSON beside the
  // files that already ship — 466,887 bytes measured, a 70% jump on all of dist/. If
  // this line ever moves sharply, check whether someone inlined content before
  // reaching for a bigger budget.
  "registry/": 18 * 1024,
  // Opt-in single-file bundle (build --single): the minified CSS with the
  // self-hosted fonts inlined as data URIs. Budgeted loosely because it is
  // ~260 kB larger than contour.min.css by construction; the gate exists to
  // catch an accidental doubling, not to keep it small.
  "contour.single.min.css": 699 * 1024,  // raised 2026-12-10: R37-102/103/106/107/108/111 CSS; measured 684.5 kB;  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 667.6 kB  // raised 2026-12-09: R36 template recipe CSS; measured 667.1 kB  // raised 2026-12-06: U-11/U-77/U-86 CSS carried into the opt-in single file (1.16.0 regeneration); measured 665.2 kB  // raised 2026-12-05: U-16 elevation profile + U-17 overlay contracts CSS in the opt-in single file (1.13.0 regeneration); measured 663.5 kB  // raised 2026-12-04: U6/U7/U11 CSS carried into the opt-in single file (1.11.0 regeneration); measured 657.8 kB  // raised 2026-12-03: R35-071 mini-control 24px floors + R35-092/095 corner radii; measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 8 corner-ownership radii (table/code-tabs/virtual-list/filter-bar/segmented/toolbar/legend/saved-view); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 4 overlay/dialog geometry (dialog body scroll, notification clamp, focus-ring insets, divider coarse hit); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 3 core control affordances (close 44px coarse targets, carousel press, static-card opt-in lift, coordinate-copy floor); measured over prior by <0.5 kB,  // raised 2026-12-02: R34 batch 7 visual identity (empty-state severity, brand-mark contract, card semantics, print identity); measured 652.1 kB  // raised 2026-12-01: R34-23 thin-handle coarse hit areas; measured 648.3 kB  // raised 2026-12-01: R33-110 swipe CSS; measured 646.7 kB    // raised 2026-11-30: R32-28 24px floors + R33 outbox CSS; measured 644.1 kB  // raised 2026-11-30: R32 density-scope derived tokens (R32-05); measured 641.5 kB  // raised 2026-11-30: hljs contrast fix lengthened token names (--color-*-text); measured 640.3 kB  // raised 2026-11-29: R31-159 .c-anchor svg sizing + regenerated light-dark fallback; measured 638.4 kB  // raised 2026-11-19: +R20 batch-4c side-sheet/tour/notification rules; measured 610.0 kB  // raised 2026-11-22: +R25 CSS additions (single-file drop carries the same bytes); measured 619.2 kB
  // raised 2026-11-21: +R23 story-coverage notification-centre read state (opacity -> font-weight); measured 651.0 kB
  "contour.single.html": 735 * 1024,  // raised 2026-12-10: R37-101/105 CSS (map control deck + fullscreen host rule); measured 720.1 kB;  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 705.0 kB  // raised 2026-12-09: R36 template recipe CSS; measured 704.4 kB  // raised 2026-12-06: U-11/U-77/U-86 CSS + JS in the opt-in single file (1.16.0 regeneration); measured 702.5 kB  // raised 2026-12-05: U-16 elevation profile + U-17 overlay contracts CSS + JS in the opt-in single file (1.13.0 regeneration); measured 700.8 kB  // raised 2026-12-04: U6/U7/U11 CSS + JS in the opt-in single file (1.11.0 regeneration); measured 695.1 kB  // raised 2026-12-03: R35 batch 8 corner-ownership radii (table/code-tabs/virtual-list/filter-bar/segmented/toolbar/legend/saved-view); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 7 side-sheet single-model + chart ring + anchor/range/code reserves; measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 4 overlay/dialog geometry (dialog body scroll, notification clamp, focus-ring insets, divider coarse hit); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 3 core control affordances (close 44px coarse targets, carousel press, static-card opt-in lift, coordinate-copy floor); measured over prior by <0.5 kB,  // raised 2026-12-02: R34-63 palette provenance/recent/exact-match (ds.js inlined into the single file); measured 689.2 kB  // raised 2026-12-02: R34 batch 7 visual identity (empty-state severity, brand-mark contract, card semantics, print identity); measured 688.7 kB  // raised 2026-12-01: R34-11 closable tab wrapper CSS; measured 684.0 kB  // raised 2026-12-01: R33-110 swipe CSS; measured 682.6 kB    // raised 2026-11-30: R33 out-of-box components (data-quality, offline); measured 679.1 kB
  "contour.single.min.js": 24 * 1024,
  // The highlight.js companion (C-68). Shipped in dist/, named by README and by
  // dist/docs/install.md, and absent from this map, which is how it grew unnoticed.
  // Measured 2026-10-24 at 3,664 B.
  "hljs.css": 4 * 1024,
  // R37-095: the Libreship --ls-* alias layer (tools/gen-aliases.mjs), generated
  // from the DTCG export; measured 3.8 kB. Budgeted so a mapping-table jump is
  // noticed; the --check gate (doctor) is what catches token drift.
  "contour-aliases.css": 4 * 1024,
  // R37-038: i18n message catalog (tools/gen-messages.mjs); measured 6.4 kB.
  "contour.messages.json": 7 * 1024,
  // R37-091: per-event payload JSON Schemas (tools/gen-payload-schemas.mjs); measured 26.1 kB.
  "contour.event-schemas.json": 27 * 1024,
  "agent-rules.json": 12 * 1024,
  // The agent cookbook: the intent layer over the component contract. No browser
  // loads it, so it cannot regress the payload a consumer ships; the budget
  // exists to catch a jump nobody intended, not to keep the routing brief.
  "agent-cookbook.json": 32 * 1024,
  // The a11y & gotchas layer: per-block role/ARIA/keyboard/traps. No browser
  // loads it; the budget catches a jump nobody intended, not the cost of the
  // guidance an agent needs to generate correct markup.
  "contour.a11y.json": 24 * 1024,
  // The degradation ladder (R37-128): per-data-block L0–L3 rungs. No browser
  // loads it; the budget catches a jump nobody intended.
  "contour.degradation.json": 16 * 1024,
  // The ::part contract (R37-023): per-wrapper part names. No browser loads
  // it; the budget catches a jump nobody intended.
  "contour.parts.json": 16 * 1024,
  // SRI manifest (R37-068): one hash per shipped file. No browser loads it;
  // the budget catches a jump nobody intended.
  "contour.sri.json": 32 * 1024,
  // The map-wiring layer: how chrome attaches to MapLibre/Mapbox/Leaflet. No
  // browser loads it; the budget catches a jump nobody intended.
  "agent-map-wiring.json": 16 * 1024,
  // The examples layer: clean markup per block. No browser loads it; the budget
  // catches a jump nobody intended.
  "agent-examples.json": 16 * 1024,
  "contour.html-data.json": 330 * 1024, // raised 2026-12-12: upstream proposals P1-P21 (new attrs/parts/element); measured over prior  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 315.2 kB  // raised 2026-12-09: R36 Batch D WC changes (json-error states, titles); measured 315.2 kB  // raised 2026-12-06: U-75/U-81/U-84 deepenings observed attrs; measured 314.4 kB  // raised 2026-12-05: U-42/U-43 observed attrs; measured 313.0 kB  // raised 2026-12-05: U-18..U-32 observed attrs; measured 312.3 kB  // raised 2026-12-05: U-16 elevation observed attrs; measured 310.1 kB  // raised 2026-12-05: U-1..U-11 observed attrs (colors, annotations, mean/median-marker, index-base, closable, anchor-x/y); measured 309.3 kB  // raised 2026-12-04: U6/U7/U11 observed attrs (selectable, variant/lines, checks); measured 307.8 kB  // raised 2026-12-02: R34-167/168/169/170 attrs (inspector units/types/confidence, annotation kind/locked, legend domain/reverse, time-range high/timezone/presets/gaps/live); measured 306.1 kB  // raised 2026-11-30: R33 out-of-box components (data-quality, offline observed attrs); measured 301.9 kB  // raised 2026-11-28: R31-131 map-legend observed attrs; measured 300.0 kB    // raised 2026-11-28: R31-130 column-picker observed attrs (columns,label); measured 299.3 kB  // raised 2026-11-23: +R28 per-class observed attrs (table src, stacked-bar max, date-picker required, popover anchor, +139 attrs); measured 289.9 kB  // raised 2026-11-19: +R22 WC4-26 custom-error attribute on contour-field; measured 273.1 kB  // raised 2026-11-19: +R20 palette-editor/pull-to-refresh/style-panel attributes; measured 272.1 kB  // raised 2026-11-19: +R20 batch-4a widget attributes (date-range name/required/disabled, time-slider min/max); measured 270.3 kB  // raised 2026-11-12: +R18 pending-a11y attributes (live, controls, title, actions); measured 268.3 kB; previously 268 kB for R18-34  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 275.5 kB
  // raised 2026-11-21: +observed-attribute fixes (readout unit, pivot filter/aggregate, docs-nav current, tabs items, contour-plot empty, chart title, pressable label); measured 322.7 kB
  "contour.web-types.json": 385 * 1024, // raised 2026-12-12: upstream proposals P1-P21 (new attrs/parts/element); measured over prior  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 368.8 kB  // raised 2026-12-06: U-75/U-81/U-84 deepenings observed attrs; measured 368.0 kB  // raised 2026-12-06: U-11/U-77/U-86 observed attrs; measured 367.5 kB  // raised 2026-12-05: U-34..U-40 observed attrs (filter-bar value, combobox list-label); measured 366.0 kB  // raised 2026-12-05: U-18..U-32 observed attrs + step-select/bin-hover payloads; measured 365.5 kB  // raised 2026-12-05: U-16 elevation observed attrs; measured 363.1 kB  // raised 2026-12-05: U-1..U-11 observed attrs (colors, annotations, mean/median-marker, index-base, closable, anchor-x/y); measured 362.2 kB  // raised 2026-12-04: U6/U7/U11 observed attrs (selectable, variant/lines, checks); measured 360.5 kB  // raised 2026-12-02: R34-167/168/169/170 attrs + annotation-action/time-range-change payloads; measured 358.6 kB  // raised 2026-12-02: R34-163/165/166 lifecycle attrs (saved-view dirty/conflict/default, query-builder draft, spatial-filter crs/count/validation) + new events; measured 357.1 kB  // raised 2026-11-30: R33 out-of-box components (data-quality, offline); measured 353.9 kB  // raised 2026-11-28: R31-29 visible-columns attr; measured 352.0 kB    // raised 2026-11-23: +R28 per-class observed attrs; measured 341.1 kB  // raised 2026-11-19: +R20 batch-4c widget attributes (side-sheet mode/size, tour open/persist); measured 320.3 kB  // raised 2026-11-19: +R20 T-30 time-slider min/max properties; measured 318.1 kB  // raised 2026-11-12: +R18 pending-a11y attributes; measured 316.2 kB; previously 316 kB for R18-34 (CDS-037)  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 324.5 kB
  "contour.react.d.ts": 40 * 1024,  // raised 2026-11-26: R24-175 per-element full attribute sets flow into the React augmentation; measured 38.0 kB  // React JSX IntrinsicElements augmentation (CDS-037); measured 33.5 kB
  "contour.vue.d.ts": 26 * 1024,  // raised 2026-11-26: R24-175 per-element full attribute sets flow into the Vue augmentation; measured 24.6 kB  // raised 2026-11-23: +R24 type-gen uses define() tag (contour-version/version-banner interfaces); measured 22.0 kB  // Vue GlobalComponents augmentation (CDS-037); measured 20.6 kB
  // raised 2026-11-21: +observed-attribute fixes (readout unit, pivot filter/aggregate, docs-nav current, tabs items, contour-plot empty, chart title, pressable label); measured 805.8 kB
  "custom-elements.json": 1060 * 1024, // raised 2026-12-12: upstream proposals P1-P21 (new attrs/parts/element); measured over prior  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 1021.5 kB  // raised 2026-12-06: U-75/U-81/U-84 deepening members + state-change event; measured 1021.5 kB  // raised 2026-12-06: U-11/U-77/U-86 members; measured 1019.5 kB  // raised 2026-12-05: U-41 map-popup named body slot; measured 1016.1 kB  // raised 2026-12-05: U-42/U-43 members + U-41 slots; measured 1015.3 kB  // raised 2026-12-05: U-41 publishes contour-split-view/contour-map-popup slots; measured 1014.1 kB  // raised 2026-12-05: U-33 combobox list-label/autocomplete members; measured 1013.2 kB  // raised 2026-12-05: U-18..U-32 members (active, selected, query, collapsible, columns, delta-tone, show-inputs, label, image, unit-label); measured 1012.4 kB  // raised 2026-12-04: U4/U6 (small-multiples `multiples`, map-legend `ramp`/`breaks` observed attrs); measured 996.8 kB  // raised 2026-12-04: U6/U7/U11 members (selectable, variant/lines, checks); measured 994.8 kB  // raised 2026-12-03: R34-97 pull-to-refresh `resistance` property + state-machine docs; measured 992.1 kB  // raised 2026-12-01: R34-46 per-member `x-contour-property` descriptor; measured 975.6 kB  // raised 2026-11-26: R24-175 per-element events (each declaration lists the contour:* events its class dispatches); measured 948.3 kB  // raised 2026-11-23: +R28 per-class observed attrs (62 classes / 139 attrs documented) + reconnect lifecycle; measured 867.6 kB  // raised 2026-11-19: +R22 WC4-01..09 (banner stale variant, panel status/flush, recipe frame, landing-hero preview, comparison labels, brownout decorative, query-builder remove/connector, toast action); measured 801.4 kB  // raised 2026-11-19: +R20 batch-4b widget contracts (calendar range, carousel autoplay, sortable order, tags max, animation markers/loop); measured 797.1 kB  // raised 2026-11-19: +R20 T-01…T-08 form participation (value/name properties and form-lifecycle methods on the form family); measured 791.9 kB  // raised 2026-11-12: +R18 pending-a11y attributes; measured 786.4 kB; previously 784 kB for R18-34 (CDS-037)  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 811.7 kB
  "contour.code-snippets": 126 * 1024,  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 122.7 kB  // VS Code editor snippets (CDS-037); 400 snippets; measured 117.0 kB
  "surfaces/contour-core.min.css": 238 * 1024,  // raised 2026-12-10: R37-102/103/106/107/108/111 CSS (gesture hints, speed dial, panel sheet); measured 232.9 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 225.7 kB  // raised 2026-12-09: R36 control-height/icon/shadow-focus tokens + visited rule; measured 223.1 kB  // raised 2026-12-05: U-18..U-32 CSS in the core surface; measured 222.1 kB  // raised 2026-12-05: U-14 theme-scope tokens; measured 221.2 kB  // raised 2026-12-04: U6/U7/U11 CSS; measured 217.0 kB  // raised 2026-12-03: R35 batch 8 corner-ownership radii (table/code-tabs/virtual-list/filter-bar/segmented/toolbar/legend/saved-view); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 4 overlay/dialog geometry (dialog body scroll, notification clamp, focus-ring insets, divider coarse hit); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 3 core control affordances (close 44px coarse targets, carousel press, static-card opt-in lift, coordinate-copy floor); measured over prior by <0.5 kB,  // raised 2026-12-02: R34 batch 7 visual identity (empty-state severity, brand-mark contract, card semantics, print identity); measured 212.7 kB  // raised 2026-12-01: R34-117 coarse icon 44px target (var(--target-control)); measured 208.3 kB  // raised 2026-11-30: R33 out-of-box components (offline); measured 205.1 kB  // raised 2026-11-30: R32 density-scope derived tokens (R32-05); measured 203.4 kB  // raised 2026-11-30: 4th spacing sweep (var(--space-*) refs); measured 202.0 kB  // raised 2026-11-30: spacing token migration (var(--space-*) refs); measured 201.2 kB  // raised 2026-11-29: template inline-style utility classes (concurrent) + hexbin cell min-inline-size:0; measured 200.2 kB    // raised 2026-11-29: +hexbin cell min-inline-size:0 (narrow-viewport grid shrink) + template inline-style utility classes; measured 199.6 kB  // raised 2026-11-28: R31-163 series 9-12 tokens (core surface); measured 198.0 kB    // raised 2026-11-28: R31 stepper markers + carousel media + colour-picker empty + legend-swatch CSS; measured 197.4 kB  // raised 2026-11-28: R31 status/modal/forms polish; measured 195.9 kB  // raised 2026-11-19: +R22 query-builder remove/connector/group CSS; measured 182.2 kB  // raised 2026-11-19: +R20 palette-editor/pull-to-refresh rules; measured 181.8 kB  // raised 2026-11-11: +R18-13 generated-class CSS; measured 175.3 kB raised 2026-11-07: +layout fixes; measured 157.3 kB; raised 2026-11-10: +c-combobox, c-live-badge, c-dot variants, c-tree elements, c-split-pane, c-scheme-toggle icons CSS; measured 163.6 kB; raised 2026-11-11: +CDS-070/075 drawer rules; measured 166.2 kB  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 188.9 kB
  "surfaces/contour-docs.min.css": 256 * 1024,  // raised 2026-12-10: R37-102/103/106/107/108/111 CSS; measured 250.2 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 243.0 kB  // raised 2026-12-09: R36 template recipe CSS; measured 242.6 kB  // raised 2026-12-06: U-11/U-77 CSS in the docs surface; measured 241.0 kB  // raised 2026-12-05: U-16 elevation empty rule; measured 240.0 kB  // raised 2026-12-05: U-14 theme-scope tokens; measured 239.3 kB  // raised 2026-12-04: U6/U7/U11 CSS; measured 235.1 kB  // raised 2026-12-03: R35 batch 8 corner-ownership radii (table/code-tabs/virtual-list/filter-bar/segmented/toolbar/legend/saved-view); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 4 overlay/dialog geometry (dialog body scroll, notification clamp, focus-ring insets, divider coarse hit); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 3 core control affordances (close 44px coarse targets, carousel press, static-card opt-in lift, coordinate-copy floor); measured over prior by <0.5 kB,  // raised 2026-12-02: R34 batch 7 visual identity (empty-state severity, brand-mark contract, card semantics, print identity); measured 230.5 kB  // raised 2026-12-01: R34-117 coarse icon 44px target; measured 226.1 kB  // raised 2026-11-30: R33 small-multiples CSS; measured 223.0 kB  // raised 2026-11-30: R32 density-scope derived tokens (R32-05); measured 221.2 kB  // raised 2026-11-30: spacing token migration (var(--space-*) refs); measured 219.2 kB  // raised 2026-11-29: R31-159 .c-anchor svg sizing; measured 216.3 kB  // raised 2026-11-28: R31-152 docs-nav chevron svg sizing; measured 215.1 kB  // raised 2026-11-28: R31 docs polish; measured 213.5 kB  // raised 2026-11-19: +R22 query-builder remove/connector/group CSS; measured 199.3 kB  // raised 2026-11-11: +R18-13 generated-class CSS; measured 192.4 kB raised 2026-11-07: +layout fixes; raised 2026-11-10: +CDS-046 CSS anchor positioning (c-popover, c-hover-card, c-context-menu); raised 2026-11-10: +c-combobox, c-live-badge, c-dot variants, c-tree elements, c-split-pane, c-scheme-toggle icons CSS; measured 180.7 kB; raised 2026-11-11: +CDS-075 .c-code--numbered gutter (.c-code__line, .c-code__line-number); measured 181.1 kB; raised 2026-11-11: +CDS-070/075 drawer rules; measured 183.3 kB  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 206.2 kB
  "surfaces/contour-data.min.css": 330 * 1024,  // raised 2026-12-10: Batch G data-surface CSS (R37-114/120/129, chip); measured 323.5 kB (×1.02 headroom per R37-007)  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 313.5 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 311.1 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 303.1 kB  // raised 2026-12-09: R36 __empty/__error state rules; measured 300.8 kB  // raised 2026-12-05: U-34..U-40 CSS (command-palette metadata, x-axis ticks, category search); measured 299.3 kB  // raised 2026-12-05: U-16 elevation profile CSS; measured 298.0 kB  // raised 2026-12-05: U-14 theme-scope tokens; measured 297.4 kB  // raised 2026-12-04: U4/U6 CSS (small-multiples cells, map-legend ramp); measured 293.3 kB  // raised 2026-12-04: U6/U7/U11 CSS; measured 292.4 kB  // raised 2026-12-03: R35 batch 8 corner-ownership radii (table/code-tabs/virtual-list/filter-bar/segmented/toolbar/legend/saved-view); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 6 partial sweep (tab-strip scroll fade, RTL carousel chevrons); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 3 core control affordances (close 44px coarse targets, carousel press, static-card opt-in lift, coordinate-copy floor); measured over prior by <0.5 kB,  // raised 2026-12-02: R34 batch 7 visual identity (empty-state severity, brand-mark contract, card semantics, print identity); measured 287.1 kB  // raised 2026-12-02: R34-134 minifier wraps nested @starting-style declarations in the parent selector (valid CSS for lightningcss consumers); measured 284.1 kB  // raised 2026-12-01: R34-117 coarse icon 44px target; measured 282.3 kB  // raised 2026-12-01: R33-89 --ease-spring token; measured 281.9 kB  // raised 2026-11-30: R33 out-of-box components (data-quality); measured 278.1 kB    // raised 2026-11-30: R32 density-scope derived tokens (R32-05); measured 276.4 kB  // raised 2026-11-30: 4th spacing sweep (var(--space-*) refs); measured 275.0 kB  // raised 2026-11-29: R31-154 shape CSS (data surface); measured 273.8 kB      // raised 2026-11-28: R31-163 series 9-12 legend/dash CSS (data surface); measured 272.1 kB    // raised 2026-11-28: R31-131 map-legend CSS (data surface); measured 270.5 kB    // raised 2026-11-28: R31-129 reference-rule CSS (data surface); measured 269.4 kB  // raised 2026-11-28: R31 stepper markers CSS (data family); measured 268.5 kB  // raised 2026-11-28: R31-114 split-view stacking + map-panel floor; measured 267.4 kB  // raised 2026-11-28: R31 heatmap/axis polish; measured 266.0 kB  // raised 2026-11-28: +review 29 fixes (heatmap legend, category align, compass, map-slot height, time-slider loop); measured 262.2 kB  // raised 2026-11-25: +glyph.mjs canvas painting module in data family (C9-37/C9-38); measured 260.2 kB  // raised 2026-11-23: +R24 scale-bar units CSS; measured 258.1 kB  // raised 2026-11-23: +R24 time-series point/dash CSS; measured 256.5 kB  // raised 2026-11-21: +R24 data-surface CSS (heatmap/donut geometry); measured 248.0 kB  // raised 2026-11-11: +R18-13 generated-class CSS; measured 240.0 kB raised 2026-11-07: +layout fixes; raised 2026-11-09: +c-split-map CSS block; raised 2026-11-09: +c-filter-bar__mode scope toggle CSS; raised 2026-11-09: +c-saved-view, c-provenance, c-feature-inspector CSS blocks; raised 2026-11-10: +c-combobox, c-live-badge, c-dot variants, c-tree elements, c-split-pane, c-scheme-toggle icons CSS; measured 228.2 kB; raised 2026-11-11: +CDS-070/075 drawer rules; measured 230.8 kB
  "surfaces/contour-landing.min.css": 247 * 1024,  // raised 2026-12-10: R37-102/103/106/107/108/111 CSS; measured 241.3 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 234.2 kB  // raised 2026-12-09: R36 template recipe CSS; measured 233.7 kB  // raised 2026-12-06: U-11/U-77 CSS in the landing surface; measured 231.4 kB  // raised 2026-12-05: U-16 elevation profile CSS; measured 230.3 kB  // raised 2026-12-05: U-14 theme-scope tokens; measured 229.6 kB  // raised 2026-12-04: U4/U6 CSS carried into the landing surface; measured 226.0 kB  // raised 2026-12-04: U6/U7/U11 CSS; measured 225.4 kB  // raised 2026-12-03: R35-071 mini-control 24px floors + R35-092/095 corner radii; measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 6 partial sweep (tab-strip scroll fade, RTL carousel chevrons); measured over prior by <0.5 kB  // raised 2026-12-03: R35 batch 3 core control affordances (close 44px coarse targets, carousel press, static-card opt-in lift, coordinate-copy floor); measured over prior by <0.5 kB,  // raised 2026-12-02: R34 batch 7 visual identity (empty-state severity, brand-mark contract, card semantics, print identity); measured 221.2 kB  // raised 2026-12-01: R34-124 expandable marker reset; measured 217.1 kB  // raised 2026-12-01: R33-110 swipe CSS; measured 216.1 kB    // raised 2026-11-30: R33 out-of-box components; measured 213.5 kB  // raised 2026-11-30: R32 density-scope derived tokens (R32-05); measured 211.8 kB  // raised 2026-11-30: spacing token migration (var(--space-*) refs); measured 210.2 kB  // raised 2026-11-29: regenerated light-dark fallback; measured 207.3 kB  // raised 2026-11-28: R31 stepper markers + carousel media CSS (landing surface); measured 206.2 kB  // raised 2026-11-28: R31 landing polish; measured 204.7 kB  // raised 2026-11-19: +R22 WC4-22/23/25 (:user-invalid, field-sizing, interpolate-size); measured 191.2 kB  // raised 2026-11-19: +R20 palette-editor/pull-to-refresh rules; measured 190.5 kB  // raised 2026-11-11: +R18-13 generated-class CSS; measured 184.0 kB raised 2026-11-08: +forced-colors form controls; raised 2026-11-10: +c-combobox, c-live-badge, c-dot variants, c-tree elements, c-split-pane, c-scheme-toggle icons CSS; measured 172.3 kB; raised 2026-11-11: +CDS-070/075 drawer rules; measured 174.9 kB  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 197.6 kB
  "contour.esm.min.js": 44 * 1024,  // raised 2026-11-23: +R28 ds.js chrome/keyboard fixes (same bytes as contour.min.js); measured 42.8 kB
  // raised 2026-11-21: +contour-popover/map-popup/hover-card/drawer/sheet default content areas (authored children wrap into the block's __body, the light-DOM default slot, so infowindows and overlays can host image/slot content); measured 760.6 kB
  "contour-wc-core.esm.min.js": 185 * 1024,  // raised 2026-11-29: R31-020 option (a) shared core bundle (core+svg+behaviours+states); measured 178 kB
  "contour-wc.esm.min.js": 990 * 1024, // raised 2026-12-12: upstream proposals P1-P21 (new attrs/parts/element); measured over prior  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 949.3 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 926.1 kB  // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 894.4 kB  // raised 2026-12-09: R36 hydration chunking + composition fixes; measured 892.7 kB  // raised 2026-12-06: U-75/U-81/U-84/U-87 deepening JS; measured 890.6 kB  // raised 2026-12-06: U-11/U-77/U-86 JS  // raised 2026-12-05: U-24 authored-item adoption + list-label; measured 885.6 kB  // raised 2026-12-05: U-42/U-43 (tooltip placement + palette inline); measured 884.9 kB  // raised 2026-12-05: U-34..U-40 JS (data:image, category search, filter value, x-axis, popup clamp, palette metadata); measured 883.4 kB  // raised 2026-12-05: U-33 combobox list name + autocomplete pass-through; measured 879.1 kB  // raised 2026-12-05: U-18..U-32 JS (heatmap cap, palette query/execute, legend collapse, range inputs, slots, tabs active, bin-hover/step-select); measured 878.5 kB  // raised 2026-12-05: U-16 elevation profile + U-17 overlay contracts; measured 869.7 kB  // raised 2026-12-05: U-10 focusin-tracked focus restore (grid/pivot); measured 864.2 kB  // raised 2026-12-05: U-1..U-12 upstream change requests (chart markers/annotations/JS formatters/bins-alone, map-popup close/XY anchor, pagination 0-based, alert body, grid/pivot focus restore, input describedby, nested overlay Escape stack); measured 863.0 kB  // raised 2026-11-26: +R24-75 NAV-22/25 (tab-change label = tab text; header brand-href attribute); measured 860.0 kB  // raised 2026-11-26: minifier O(n²) fix (tools/lib/minify.mjs) unblocked builds; measured 859.9 kB  // raised 2026-11-25: +R24-153 brush keyboard (role=slider handles, arrow/Home/End range, numeric detail, pointercancel re-render); measured 832.3 kB  // raised 2026-11-25: +R24 batch completions (R24-24/35/48/49/91/96/180) + R24-93 overlay event taxonomy (wcEmitOverlay in shared core, replicated per bundle); measured 830.9 kB  // raised 2026-11-24: +R24 batch 4 (typeahead/focusout-close, rating form-assoc, coordinate precision, time-slider ticks, aria-describedby tooltips); measured 829.0 kB  // raised 2026-11-21: +R24 security/charts/data/virtual-scroll (batches 1a-1c + R24-150); measured 770.0 kB  // raised 2026-11-21: +R24 table virtual-scroll rAF cancel on dispose; measured 763.1 kB  // raised 2026-11-20: +R23 sweep-13 a11y/CSS fixes (spatial-filter + measure aria-labels via labelText, coordinate copy button → c-btn--icon, KPI flex basis, bivariate cell min-inline-size, survey overflow-wrap); measured 753.4 kB  // raised 2026-11-20: +R23 sweep-5 additions (map layer rename/reorder, coordinate copy, dialog/Escape a11y, large-data render path); measured 752.9 kB  // raised 2026-11-19: +R20 T-33 content DOM paths and all-in convenience header; measured 744.7 kB  // raised 2026-11-19: +R20 palette-editor/pull-to-refresh/style-panel completions (T-12/15/18/25); measured 743.5 kB  // raised 2026-11-19: +R20 batch-4c overlay/widget trio (T-17/19/20); measured 735.4 kB  // raised 2026-11-19: +R20 batch-4b stateful widget completions (T-10/21/22/23/24); measured 728.5 kB  // raised 2026-11-19: +R20 batch-4a shell completions (annotation drag, style-switcher writeback, split-button menu keyboard, date-range form contract); measured 720.9 kB  // raised 2026-11-19: +R20 T-30 time-slider value/playback contract; measured 715.1 kB  // raised 2026-11-19: +R20 T-01…T-08 form participation contract (user-dirty value tracking in core, form association + multi-value FormData + authored-default reset across the form family); measured 712.8 kB  // raised 2026-11-13: +R18-63 labelText/applyLabel copy pass; measured 703.8 kB  // raised 2026-11-12: +R18 pending-a11y (live-region opt-in, grid rows, unique ids, drag/value payload); measured 701.3 kB; previously 696 kB  // raised 2026-11-12: +R18-34 nine components + chart bar series; measured 689.2 kB raised 2026-11-11: +R18 review fixes (contour-plot impl, form value semantics, modal containment, safeColor/safeHref); measured 658.0 kB raised 2026-11-08: +event emission (batch); raised 2026-11-09: +data-contour-preserve-key; raised 2026-11-09: +contour:scope-change event; raised 2026-11-09: +R16-16 cross-filter contract events; raised 2026-11-09: +R16-17 map-linked table click-to-zoom; raised 2026-11-09: +R16-21 time-series series management; raised 2026-11-09: +contour-saved-view, contour-provenance, contour-feature-inspector WC classes; measured 625.0 kB  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 797.3 kB
  // raised 2026-11-20: +R23 Batch C query-builder (readRules/commit helpers, rule reordering, group add/remove UI, change dispatch with render suppression); measured 759.0 kB
  // raised 2026-11-20: +R23 Batch A/B a11y (flagOn boolean helper, geocoder combobox + c-input, bivariate legend labels/[data-selected]/visually-hidden, provenance --unknown + aria-live, saved-view thumbnail role=img, data-export c-btn, ErrorBoundary display restore, resizable shared split writer, layer-reorder stable id); measured 756.5 kB
  // The side-effectful register entry (U12): a generated module that imports the
  // shared core once and every family bundle, so `import "contour-ds/register"`
  // registers the whole system. A handful of import lines; budgeted to catch an
  // accidental inlining of a bundle into it.
  "register.js": 4 * 1024,
  // Per-family wc bundles (R16-60): each = core infrastructure + one family's
  // components, so a consumer who doesn't use a bundler can load just one family.
  // raised 2026-11-21: +code-tabs tab buttons set type="button" (form-submit guard); measured 163.0 kB
  "contour-wc-navigation.esm.min.js": 183 * 1024,  // raised 2026-11-25: +R24-38 command open/close events (wcEmitOverlay) + R24 batch completions; measured 181.4 kB  // raised 2026-11-24: +R24-40/43 filter-bar pill key/value, spatial-filter mode/active persistence; measured 177.1 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (navigation family); measured 165.0 kB  // raised 2026-11-19: +tree click-handler split (virtual/non-virtual); measured 162.2 kB  // raised 2026-11-13: +R18-63 labelText/applyLabel copy pass; measured 160.5 kB  // raised 2026-11-11: +R18 safeHref at href sinks; measured 155.2 kB raised 2026-11-10: +DSD template registry/export for SSR string emission (SHADOW_MARKUP, renderShadowDSD); measured 151.4 kB; raised 2026-11-11: +CDS-075 geometry scroll-spy; measured 152.3 kB  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 171.8 kB
  "contour-wc-data.esm.min.js": 310 * 1024,  // raised 2026-11-26: minifier O(n²) fix unblocked builds; measured 309.1 kB  // raised 2026-11-24: +R24 batch 4 (chart/time-series aria-describedby tooltips, bar roving, aria-label preserve); measured 286.7 kB  // raised 2026-11-24: +R24 bivariate roving/comparison pointer/axis ticks; measured 284.1 kB  // raised 2026-11-21: +R24 chart geometry, heatmap/donut encoding, pivot/QB/KPI, virtual-scroll (data family); measured 261.8 kB  // raised 2026-11-19: +R22 query-builder remove/connector, comparison labels, brownout decorative; measured 249.6 kB  // raised 2026-11-19: +R20 T-32 shared shadow-dialog parity surface; measured 247.3 kB  // raised 2026-11-12: +R18 pending-a11y (chart group roles, table caption, time-series title); measured 245.3 kB; previously 244 kB  // raised 2026-11-12: +R18-34 query-builder/dashboard-grid/analysis-stack + chart bar series; measured 239.8 kB raised 2026-11-11: +R18 contour-plot impl + chart brush scope fix; measured 229.3 kB raised 2026-11-10: +DSD template registry/export for SSR string emission; measured 225.8 kB  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 275.4 kB
  // raised 2026-11-20: +R23 connector reindexing (connectors belong to the gap, not the rule) and geocoder active-index init; measured 255.1 kB
  // raised 2026-11-20: +R23 Batch C query-builder (readRules/commit helpers, rule reordering, group add/remove UI, change dispatch with render suppression); measured 759.0 kB
  // raised 2026-11-20: +R23 Batch A/B a11y (flagOn boolean helper, geocoder combobox + c-input, bivariate legend labels/[data-selected]/visually-hidden, provenance --unknown + aria-live, saved-view thumbnail role=img, data-export c-btn, ErrorBoundary display restore, resizable shared split writer, layer-reorder stable id); measured 756.5 kB
  "contour-wc-map.esm.min.js": 167 * 1024,  // raised 2026-11-25: +R24 shared-core wcEmitOverlay + map batch completions; measured 165.1 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (map family); measured 151.2 kB  // raised 2026-11-19: +R20 T-30 time-slider scrub/writeback/attribute-playback contract; measured 148.1 kB  // raised 2026-11-13: +R18-63 labelText copy pass; measured 145.1 kB  // raised 2026-11-11: +R18 review fixes; measured 140.3 kB raised 2026-11-10: +DSD template registry/export for SSR string emission; measured 137.3 kB  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 157.7 kB
  "contour-wc-forms.esm.min.js": 171 * 1024,  // raised 2026-11-25: +R24 shared-core wcEmitOverlay + forms batch completions; measured 169.4 kB  // raised 2026-11-23: +R24 shared-core tree/reconnect (forms family); measured 167.3 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (forms family); measured 162.0 kB  // raised 2026-11-21: +R24 wc bug fixes (concurrent 30023c9); measured 160.1 kB  // raised 2026-11-19: +R20 T-01…T-08 form participation (textarea value/name, input-group/checkbox-group/search-field form association, select[multiple] FormData, version value, authored-default resets); measured 158.0 kB  // raised 2026-11-12: +R18 pending-a11y (date-picker grid rows); measured 148.5 kB; previously 148 kB  // raised 2026-11-12: +R18-34 fieldset/checkbox-group/search-field/density-toggle; measured 147.8 kB raised 2026-11-11: +R18 form value/label/required fixes; measured 138.6 kB measured 128.2 kB; raised 2026-11-09: +data-contour-preserve-key; measured 129.8 kB; raised 2026-11-09: +R16-16 cross-filter contract; measured 130.0 kB; raised 2026-11-10: +DSD shadow-root reuse in shadow base (ContourShadow constructor); measured 131.0 kB; raised 2026-11-11: +CDS-075 wireCopy readSource (numbered code gutter excluded from the clipboard); measured 132.1 kB
  // raised 2026-11-21: +contour-popover/map-popup/hover-card default content areas (authored children wrap into __body); measured 286.1 kB
  "contour-wc-ui.esm.min.js": 320 * 1024,  // raised 2026-11-26: minifier O(n²) fix unblocked builds; measured 319.7 kB  // raised 2026-11-23: +R28 shared-core reconnect listener tracking + hover-card anchor/tooltip timing + observed attrs; measured 299.6 kB  // raised 2026-11-23: +R26-92 two-line deferral hook in shared core (hydration machinery lives in guide-only wc/hydrate.mjs); measured 297.6 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (ui family); measured 288.3 kB  // raised 2026-11-19: +R22 banner stale variant; measured 284.1 kB  // raised 2026-11-19: +R20 palette-editor/pull-to-refresh/style-panel completions (T-12/15/18/25); measured 284.0 kB  // raised 2026-11-19: +R20 batch-4c overlay/widget trio (T-17/19/20); measured 275.9 kB  // raised 2026-11-19: +R20 batch-4b stateful widget completions (T-10/21/22/23/24); measured 269.0 kB  // raised 2026-11-19: +R20 batch-4a shell completions (T-11/12/13/14/16); measured 261.3 kB  // raised 2026-11-19: +R20 shared-core user-dirty value tracking; measured 255.2 kB  // raised 2026-11-12: +R18 pending-a11y (rating roving/aria-checked, grid rows, swatch tab stop); measured 253.0 kB; previously 250 kB  // raised 2026-11-12: +R18-34 icon/skip-link; measured 249.0 kB raised 2026-11-12: +R18-29 stepper click-to-step, carousel dots/swipe, notification read/dismiss, tour back/close/spotlight; measured 247.0 kB raised 2026-11-11: +R18 command-palette cursor, modalContain, progress pause, calendar observe; measured 237.0 kB raised 2026-11-10: +DSD template registry/export for SSR string emission; measured 232.8 kB
  "contour-wc-content.esm.min.js": 153 * 1024,  // raised 2026-11-23: +R28 shared-core reconnect listener tracking; measured 148.2 kB  // raised 2026-11-23: +R26-92 two-line deferral hook in shared core; measured 147.1 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (content family); measured 141.9 kB  // raised 2026-11-19: +R22 recipe frame, landing-hero preview, panel status/flush; measured 137.2 kB  // raised 2026-11-19: +R20 T-33 content DOM paths/composition; measured 134.5 kB  // raised 2026-11-19: +R20 shared-core user-dirty value tracking; measured 132.9 kB  // raised 2026-11-11: +R18 safeHref at href sinks; measured 127.9 kB raised 2026-11-10: +DSD template registry/export for SSR string emission; measured 123.3 kB; raised 2026-11-11: +CDS-075 contour-code `numbered` (splitCodeLines/joinCodeLines); measured 125.1 kB
  // raised 2026-11-20: +R23 Batch A/B a11y (flagOn boolean helper, geocoder combobox + c-input, bivariate legend labels/[data-selected]/visually-hidden, provenance --unknown + aria-live, saved-view thumbnail role=img, data-export c-btn, ErrorBoundary display restore, resizable shared split writer, layer-reorder stable id); measured 756.5 kB
  "contour-wc-dashboard.esm.min.js": 334 * 1024,  // raised 2026-11-26: minifier O(n²) fix unblocked builds; measured 333.8 kB  // raised 2026-11-24: +R24 batch 4 (dashboard depends on data aria/tooltip growth); measured 301.3 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (dashboard family); measured 276.2 kB  // raised 2026-11-21: +R24 table virtual-scroll rAF cancel on dispose; measured 270.0 kB  // raised 2026-11-19: +R22 dashboard depends on data (query-builder remove/connector, comparison labels, brownout decorative); measured 263.6 kB  // raised 2026-11-19: +R20 T-32 shared shadow-dialog parity surface; measured 261.2 kB  // raised 2026-11-12: +R18 pending-a11y (KPI passthrough, inspector actions); measured 259.0 kB; previously 258 kB  // raised 2026-11-12: +R18-34 dashboard-grid/analysis-stack; measured 256.6 kB raised 2026-11-11: +R18-50 dashboard depends on data (contour-kpi); measured 242.2 kB raised 2026-11-11: +R18 XSS text-node fixes; measured 106.5 kB raised 2026-11-10: +DSD template registry/export for SSR string emission; measured 103.2 kB  // raised 2026-11-22: +R25 chart/platform/selection contracts (review 25); measured 289.7 kB
  // raised 2026-11-20: +R23 connector reindexing (connectors belong to the gap, not the rule) and geocoder active-index init; measured 255.1 kB
  // raised 2026-11-20: +R23 Batch C query-builder (readRules/commit helpers, rule reordering, group add/remove UI, change dispatch with render suppression); measured 759.0 kB
  // raised 2026-11-20: +R23 Batch A/B a11y (flagOn boolean helper, geocoder combobox + c-input, bivariate legend labels/[data-selected]/visually-hidden, provenance --unknown + aria-live, saved-view thumbnail role=img, data-export c-btn, ErrorBoundary display restore, resizable shared split writer, layer-reorder stable id); measured 756.5 kB
  "contour-wc-docs.esm.min.js": 121 * 1024,  // raised 2026-11-23: +R28 shared-core reconnect listener tracking; measured 116.9 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (docs family); measured 112.5 kB  // raised 2026-11-19: +R20 shared-core user-dirty value tracking; measured 109.6 kB  // raised 2026-11-12: +R18 pending-a11y (shared OBSERVED controls); measured 108.1 kB; previously 108 kB  // raised 2026-11-11: +R18 safeHref at href sinks; measured 104.2 kB raised 2026-11-10: +DSD template registry/export for SSR string emission; measured 99.7 kB; raised 2026-11-11: +CDS-075 contour-docs-nav route matching (applyCurrent, hashchange/popstate); measured 101.4 kB
  // raised 2026-11-21: +contour-alert default content area (authored children wrap into .c-alert__body); measured 134.4 kB
  "contour-wc-feedback.esm.min.js": 145 * 1024,  // raised 2026-11-25: +R24 shared-core wcEmitOverlay + feedback batch completions; measured 143.6 kB  // raised 2026-11-23: +R24 shared-core tree/reconnect (feedback family); measured 141.7 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (feedback family); measured 136.6 kB  // raised 2026-11-19: +R20 shared-core user-dirty value tracking; measured 131.4 kB  // raised 2026-11-11: +R18 #i-x icon fix; measured 126.5 kB raised 2026-11-10: +DSD template registry/export for SSR string emission; measured 123.5 kB
  // raised 2026-11-20: +R23 Batch A/B a11y (flagOn boolean helper, geocoder combobox + c-input, bivariate legend labels/[data-selected]/visually-hidden, provenance --unknown + aria-live, saved-view thumbnail role=img, data-export c-btn, ErrorBoundary display restore, resizable shared split writer, layer-reorder stable id); measured 756.5 kB
  "contour-wc-interaction.esm.min.js": 138 * 1024,  // raised 2026-11-26: minifier O(n²) fix unblocked builds; measured 137.1 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (interaction family); measured 126.5 kB  // raised 2026-11-19: +R20 shared-core user-dirty value tracking; measured 123.6 kB  // raised 2026-11-11: +R18 shortcut-overlay modalContain; measured 118.9 kB raised 2026-11-10: +DSD template registry/export for SSR string emission; measured 115.5 kB; raised 2026-11-11: +CDS-075 wireCopy readSource (numbered code gutter excluded from the clipboard); measured 116.1 kB
  "contour-wc-layout.esm.min.js": 118 * 1024,  // raised 2026-11-23: +R28 shared-core reconnect listener tracking; measured 113.9 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (layout family); measured 109.3 kB  // raised 2026-11-19: +R20 shared-core user-dirty value tracking; measured 106.3 kB  // raised 2026-11-12: +R18 pending-a11y (single main landmark); measured 104.9 kB; previously 104 kB  // raised 2026-11-12: +R18-34 dashboard-grid/analysis-stack/skip-link/icon; measured 103.8 kB raised 2026-11-11: +R18 review fixes; measured 99.1 kB raised 2026-11-10: +DSD template registry/export for SSR string emission; measured 96.1 kB
  "contour-wc-misc.esm.min.js": 123 * 1024,  // raised 2026-11-23: +R28 shared-core reconnect listener tracking; measured 118.7 kB  // raised 2026-11-21: +R24 shared-core keepNode/teardown (misc family); measured 114.5 kB  // raised 2026-11-19: +tree click-handler split (virtual/non-virtual); measured 112.0 kB  // raised 2026-11-13: +R18-63 labelText copy pass; measured 110.5 kB  // raised 2026-11-11: +R18 activity TDZ fix; measured 106.2 kB raised 2026-11-10: +DSD template registry/export for SSR string emission; measured 103.2 kB
};

const kB = (n) => `${(n / 1024).toFixed(1)} kB`;

const manifestPath = join(DIST, "build-manifest.json");

function fail(messages, code = 1) {
  for (const m of messages) console.error(m);
  process.exit(code);
}

if (!existsSync(manifestPath)) {
  fail(["check-size: dist/build-manifest.json is missing — run `node tools/build.mjs`."]);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

// -- 1. Is this bundle the one the current sources produce? ------------------
// The manifest records each source's content hash at build time; re-hashing
// here is the independent verification that dist/ matches the current src/.
const { stale, missing } = compareSources(manifest, ROOT);

const staleWithDetail = stale.map((rel) => `${rel}: changed since the build`);
const missingWithDetail = missing.map((rel) => `${rel}: deleted since the build`);

if (staleWithDetail.length || missingWithDetail.length) {
  fail(["check-size: dist/ is STALE — the bytes below are not what the current src/ produces.", ...staleWithDetail.map((s) => "  " + s), ...missingWithDetail.map((s) => "  " + s), "\nRun: node tools/build.mjs"]);
}

// -- 2. Does each bundle fit? -------------------------------------------------
/**
 * Bytes of a shipped path, and how many files that figure was summed over.
 *
 * A budget key ending in `/` is a directory. `statSync` on a directory returns
 * the size of its inode — 4 kB on this filesystem — so a 44 kB budget over a
 * 42 kB package would have passed while measuring nothing at all. The file count
 * travels with the bytes and is printed, so a pass states what it compared
 * instead of implying it.
 */
function measure(path) {
  const st = statSync(path);
  if (!st.isDirectory()) return { bytes: st.size, files: 1 };
  let bytes = 0;
  let files = 0;
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const p = join(path, entry.name);
    if (entry.isDirectory()) {
      const nested = measure(p);
      bytes += nested.bytes;
      files += nested.files;
    } else {
      bytes += statSync(p).size;
      files += 1;
    }
  }
  return { bytes, files };
}

const rows = [];
let over = 0;
for (const [file, budget] of Object.entries(BUDGETS)) {
  const path = join(DIST, file);
  if (!existsSync(path)) {
    // Opt-in artifacts (build --single) are not required in a default build.
    if (file === "contour.single.min.css" || file === "contour.single.html" || file === "contour.single.min.js") continue;
    rows.push({ file, bytes: null, files: null, budget, status: "MISSING" });
    over += 1;
    continue;
  }
  const { bytes, files } = measure(path);
  // Compressed sizes, measured. gzip is a no-op on woff2 and a large cut on CSS,
  // so one kB column cannot describe both — and every "kB gzipped" sentence in the
  // repo is currently hand-written because no tool here ever computed one.
  let gz = null, br = null;
  if (files === 1 && /\.(css|js|json)$/.test(file)) {
    try {
      const buf = readFileSync(path);
      gz = gzipSync(buf, { level: 9 }).length;
      br = brotliCompressSync(buf).length;
    } catch { /* the row still reports raw bytes and its budget verdict */ }
  }
  // An empty directory is not "within budget", it is a budget over nothing.
  if (files === 0) {
    rows.push({ file, bytes: 0, files: 0, budget, status: "EMPTY" });
    over += 1;
    continue;
  }
  const status = bytes <= budget ? "OK" : "OVER BUDGET";
  if (bytes > budget) over += 1;
  rows.push({ file, bytes, files, gz, br, budget, status });
}

// -- 3. Nothing ships that no gate accounts for -----------------------------
// The companion sheet reached dist/, was published by `files` and documented in
// README and the docs package, and still never appeared in a size check: a file
// absent from BUDGETS is simply not looked at. So the map is closed here — a
// top-level dist/ entry is budgeted above or named below with its reason. Adding
// a shipped file now means saying what it is.
const NAMED_UNBUDGETED = {
  "contour-css.d.ts": "CSS side-effect module declarations (P21); types only, no runtime bytes",
  "contour.css": "unminified twin of contour.min.css; read for its text, not its bytes",
  "contour.js": "unminified twin of contour.min.js",
  "contour-wc.js": "unminified twin of contour-wc.min.js",
  "contour-wc.min.js": "optional progressive enhancement; not loaded by the guide",
  "contour.esm.js": "unminified twin of contour.esm.min.js",
  "contour-wc.esm.js": "unminified twin of contour-wc.esm.min.js",
  "contour-wc-core.esm.js": "unminified twin of contour-wc-core.esm.min.js",
  "contour-wc-navigation.esm.js": "unminified twin of contour-wc-navigation.esm.min.js",
  "contour-wc-data.esm.js": "unminified twin of contour-wc-data.esm.min.js",
  "contour-wc-map.esm.js": "unminified twin of contour-wc-map.esm.min.js",
  "contour-wc-forms.esm.js": "unminified twin of contour-wc-forms.esm.min.js",
  "contour-wc-ui.esm.js": "unminified twin of contour-wc-ui.esm.min.js",
  "contour-wc-content.esm.js": "unminified twin of contour-wc-content.esm.min.js",
  "contour-wc-dashboard.esm.js": "unminified twin of contour-wc-dashboard.esm.min.js",
  "contour-wc-docs.esm.js": "unminified twin of contour-wc-docs.esm.min.js",
  "contour-wc-feedback.esm.js": "unminified twin of contour-wc-feedback.esm.min.js",
  "contour-wc-interaction.esm.js": "unminified twin of contour-wc-interaction.esm.min.js",
  "contour-wc-layout.esm.js": "unminified twin of contour-wc-layout.esm.min.js",
  "contour-wc-misc.esm.js": "unminified twin of contour-wc-misc.esm.min.js",
  "contour-wc-navigation.esm.min.js": "per-family wc bundle: navigation components + core",
  "contour-wc-data.esm.min.js": "per-family wc bundle: data components + core",
  "contour-wc-map.esm.min.js": "per-family wc bundle: map components + core",
  "contour-wc-forms.esm.min.js": "per-family wc bundle: form controls + core",
  "contour-wc-ui.esm.min.js": "per-family wc bundle: UI components + core",
  "contour-wc-content.esm.min.js": "per-family wc bundle: content components + core",
  "contour-wc-dashboard.esm.min.js": "per-family wc bundle: dashboard widgets + core",
  "contour-wc-docs.esm.min.js": "per-family wc bundle: documentation components + core",
  "contour-wc-feedback.esm.min.js": "per-family wc bundle: feedback components + core",
  "contour-wc-interaction.esm.min.js": "per-family wc bundle: interaction components + core",
  "contour-wc-layout.esm.min.js": "per-family wc bundle: layout primitives + core",
  "contour-wc-misc.esm.min.js": "per-family wc bundle: miscellaneous components + core",
  "wc": "ESM modules preserved for tree-shaking; presence is check-dist's job",
  "build-manifest.json": "this gate's own input",
  "map-chrome-contract.json": "the vendor-control contract; read by check-dist",
  "map-chrome.mapbox.css": "a copy of src/css/map-chrome.css; byte-equality is check-dist's job",
  "map-chrome.maplibre.css": "a copy of src/css/map-chrome.css; byte-equality is check-dist's job",
  "registry/": "the registry directory; budgeted as a directory above",
  "registry/registry.json": "inside registry/ directory budget; check-dist asserts its shape",
  fonts: "self-hosted woff2 plus OFL text; presence is check-dist's job",
  svg: "the sprite sheets; url(#) resolution is check-defs' job",
  surfaces: "budgeted per bundle above, not as a directory",
};
{
  // BUDGETS keys a directory as "docs/", readdirSync names it "docs"; compare the
  // two on the same footing or every directory reads as an orphan.
  const accounted = new Set([
    ...Object.keys(BUDGETS).map((k) => k.replace(/\/+$/, "")),
    ...Object.keys(NAMED_UNBUDGETED),
  ]);
  const top = readdirSync(DIST);
  const unaccounted = top.filter((f) => !accounted.has(f) && !f.startsWith("contour.single"));
  if (!process.argv.includes("--json"))
    console.log(`\ndist accounted: ${top.length} top-level entries (${top.length - unaccounted.length} matched a budget or a named reason)`);
  if (unaccounted.length) {
    fail([
      "check-size: dist/ ships files no gate accounts for:",
      ...unaccounted.map((f) => "  " + f + " — add it to BUDGETS, or name why it is unbudgeted"),
    ]);
  }

  // Cross-reference: every file the shared shipped-files module declares must be
  // accounted for here too — budgeted or named unbudgeted. This keeps the two
  // gates' inventories in sync when a new artifact is added.
  const unbudgetedShipped = [
    ...SHIPPED_JSON,
    ...SHIPPED_CSS_PROFILES,
    ...Object.keys(COPIED_CSS_SOURCE),
  ].filter((f) => !accounted.has(f));
  if (unbudgetedShipped.length) {
    fail([
      "check-size: shared shipped-files list names entries this gate does not account for:",
      ...unbudgetedShipped.map((f) => "  " + f + " — add to BUDGETS or NAMED_UNBUDGETED"),
    ]);
  }
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ sourceRevision: manifest.sourceRevision, stale, rows }, null, 2));
} else {
  console.log(`dist built from revision ${String(manifest.sourceRevision).slice(0, 8)}`);
  for (const r of rows) {
    const size = r.bytes === null ? "—" : `${kB(r.bytes).padStart(9)}${r.files > 1 ? ` (${r.files} files)` : ""}`;
    const comp = r.gz == null ? "" : `  gzip ${kB(r.gz).padStart(7)}  brotli ${kB(r.br).padStart(7)}`;
    console.log(`  ${r.file.padEnd(34)} ${size}  budget ${kB(r.budget).padStart(9)}  ${r.status}${comp}`);
  }
}

if (over) {
  fail([`\ncheck-size: ${over} bundle(s) over budget.`]);
}

{
  const surf = rows.filter((r) => r.file.startsWith("surfaces/") && r.bytes !== null);
  const full = rows.find((r) => r.file === "contour.min.css");
  if (surf.length === 4 && full && !process.argv.includes("--json")) {
    const sum = surf.reduce((a, r) => a + r.bytes, 0);
    console.log(
      `\nsurfaces summed: ${kB(sum)} across 4 bundles against ${kB(full.bytes)} for the whole system. Each surface carries core in full, so the sum is what a page that loaded all four ships.`
    );
    // R35-040: a mixed-surface cold-load budget. A consumer loading all four
    // surfaces ships the sum; pin a ceiling so it cannot grow silently.
    const MIXED_BUDGET = 1077 * 1024;  // raised 2026-12-10: Batch G polish CSS carried by all surfaces; measured 1056.1 kB (×1.02 headroom per R37-007) // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 1027.2 kB // raised 2026-12-10: R37-007 headroom policy (×1.02); measured 1006.0 kB  // raised 2026-12-09: R36 template recipe CSS carried by all four surfaces; measured 1004.1 kB  // raised 2026-12-09: R36 __empty/__error state rules carried by all four surfaces; measured 996.7 kB  // raised 2026-12-06: U-11/U-77 CSS carried by all four surfaces; measured 995.2 kB  // raised 2026-12-05: U-34..U-41 CSS carried by all four surfaces; measured 993.3 kB
    if (sum > MIXED_BUDGET) {
      fail([`surfaces summed ${kB(sum)} > mixed-surface cold-load budget ${kB(MIXED_BUDGET)} — a consumer loading all four surfaces ships too much CSS`]);
    } else {
      console.log(`mixed-surface cold-load: ${kB(sum)} <= ${kB(MIXED_BUDGET)} budget. OK`);
    }
  }
  // R36-022: the committed Storybook site (GitHub Pages serves it with no
  // build step — the explicit decision is to keep committing it) carries a
  // total-size budget so clone/deploy weight cannot grow silently. The
  // maplibre (1.0 MB) and axe (0.6 MB) runtimes are separate lazy chunks,
  // verified 2026-12-09; the rest is the dist copy staticDirs mirrors.
  const sbDir = join(ROOT, "storybook");
  if (existsSync(sbDir)) {
    let sbBytes = 0;
    const walk = (d) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.isFile()) sbBytes += statSync(p).size;
      }
    };
    walk(sbDir);
    const SB_BUDGET = 32 * 1024 * 1024; // measured 30.0 MB at adoption (2026-12-09)
    if (sbBytes > SB_BUDGET) {
      fail([`storybook/ committed site is ${kB(sbBytes)} > ${kB(SB_BUDGET)} budget — trim the staticDirs dist copy or raise the budget with a dated measured comment`]);
    } else {
      console.log(`storybook/ committed site: ${kB(sbBytes)} <= ${kB(SB_BUDGET)} budget. OK`);
    }
  }
}
if (!process.argv.includes("--json")) console.log("\ncheck-size: dist/ is current and every bundle is within budget. OK");
process.exit(0);
