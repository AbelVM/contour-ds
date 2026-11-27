/**
 * The agent cookbook — an intent layer over the component contract.
 *
 * `contour.components.json` answers "what does c-table contain?". It does not
 * answer the question an agent actually starts with: "I am building a data
 * dashboard — which block do I reach for?". This module is that missing map: a
 * curated list of common UI intents, each pointing at the one block (and the
 * variants) that serves it, on the surface it belongs to.
 *
 * It is deliberately thin. Every block and variant named here is validated
 * against the SAME `buildComponentsDocument()` the shipped contract is built
 * from, so the cookbook cannot name a block the system does not ship or a
 * variant a block does not have — the failure is at build time, not in an
 * agent's generated markup. The full element/state/token/attribute slice for a
 * block stays in `contour.components.json`; the cookbook only carries the
 * routing, which is the part that was missing and the part that drifts if it is
 * hand-copied per block.
 *
 * No counts live here: the totals an agent needs are in the contract and the
 * token export, and a second copy is how a document starts disagreeing with
 * itself (the same rule `agent-rules.json` holds itself to).
 */

import { buildComponentsDocument } from "./components.mjs";
import { CONTOUR_EVENTS } from "../../src/js/wc/core.mjs";

const SURFACES = ["landing", "docs", "data", "all"];

/**
 * The curated intent list. `block` is required and must be a real block;
 * `use` is an optional subset of that block's real variants; `surface` is one
 * of SURFACES. Order is the reading order an agent meets the surfaces in.
 */
const INTENTS = [
  // -- cross-cutting: actions, status, forms, overlays -----------------------
  { id: "button", task: "A button that performs an action", surface: "all", block: "c-btn", use: ["c-btn--primary", "c-btn--secondary", "c-btn--outline", "c-btn--ghost", "c-btn--danger"] },
  { id: "icon-button", task: "A button whose only content is an icon (give it an aria-label)", surface: "all", block: "c-btn", use: ["c-btn--icon"] },
  { id: "badge", task: "A small status or count label beside content", surface: "all", block: "c-badge", use: ["c-badge--primary", "c-badge--success", "c-badge--warning", "c-badge--danger", "c-badge--data"] },
  { id: "chip", task: "An interactive or removable token (filter, tag, selection)", surface: "all", block: "c-chip" },
  { id: "avatar", task: "A person or team avatar", surface: "all", block: "c-avatar" },
  { id: "status-light", task: "A labelled live/online/offline status indicator", surface: "all", block: "c-status-light" },
  { id: "tabs", task: "Switch between sibling panels of content", surface: "all", block: "c-tabs" },
  { id: "segmented", task: "A compact single-choice switch between 2–4 options", surface: "all", block: "c-segmented" },
  { id: "field", task: "A labelled form control with help and error text", surface: "all", block: "c-field" },
  { id: "text-input", task: "A single-line text, number, email or password input", surface: "all", block: "c-input" },
  { id: "select", task: "Choose one option from a native select", surface: "all", block: "c-select" },
  { id: "textarea", task: "A multi-line text input", surface: "all", block: "c-textarea" },
  { id: "switch", task: "A binary on/off setting that takes effect immediately", surface: "all", block: "c-switch" },
  { id: "checkbox", task: "A single on/off choice or a group of independent choices", surface: "all", block: "c-check" },
  { id: "radio", task: "A single choice from a small exclusive set", surface: "all", block: "c-radio" },
  { id: "combobox", task: "A filterable, editable single-choice list", surface: "all", block: "c-combobox" },
  { id: "search-field", task: "A search input with a submit affordance", surface: "all", block: "c-search-field" },
  { id: "range", task: "Choose a numeric value within a range", surface: "all", block: "c-range" },
  { id: "tooltip", task: "A short label revealed on hover/focus of a control", surface: "all", block: "c-tooltip" },
  { id: "popover", task: "A small floating panel anchored to a control", surface: "all", block: "c-popover" },
  { id: "dialog", task: "A modal that interrupts and requires a decision", surface: "all", block: "c-dialog" },
  { id: "drawer", task: "A panel that slides in from an edge for a focused task", surface: "all", block: "c-drawer" },
  { id: "sheet", task: "A bottom/top sheet for a contextual set of actions", surface: "all", block: "c-sheet" },
  { id: "menu", task: "A dropdown menu of commands attached to a trigger", surface: "all", block: "c-menu" },
  { id: "context-menu", task: "A right-click / long-press menu of actions on an item", surface: "all", block: "c-context-menu" },
  { id: "command-palette", task: "A keyboard-driven command/search palette", surface: "all", block: "c-command" },
  { id: "toast", task: "A transient confirmation or error message", surface: "all", block: "c-toast" },
  { id: "alert", task: "A persistent inline message with a severity", surface: "all", block: "c-alert", use: ["c-alert--info", "c-alert--success", "c-alert--warning", "c-alert--danger"] },
  { id: "pagination", task: "Move through paged results", surface: "all", block: "c-pagination" },
  { id: "breadcrumb", task: "Show the path to the current page", surface: "all", block: "c-breadcrumb" },
  { id: "toolbar", task: "A row of controls scoped to a region or table", surface: "all", block: "c-toolbar" },
  { id: "tag", task: "A static keyword/label attached to content", surface: "all", block: "c-tag" },
  { id: "tree", task: "A hierarchical, navigable list", surface: "all", block: "c-tree" },
  { id: "disclosure", task: "A show/hide toggle for a section", surface: "all", block: "c-disclosure" },

  // -- landing surface -------------------------------------------------------
  { id: "landing-hero", task: "The landing page's opening hero", surface: "landing", block: "c-landing-hero" },
  { id: "logo-wall", task: "A wall of customer/partner logos", surface: "landing", block: "c-logos" },
  { id: "feature-showcase", task: "A product feature showcase", surface: "landing", block: "c-landing-features" },
  { id: "metrics-band", task: "A band of headline numbers", surface: "landing", block: "c-metrics" },
  { id: "testimonial", task: "A customer quote / testimonial", surface: "landing", block: "c-testimonial" },
  { id: "pricing", task: "A pricing table / plan comparison", surface: "landing", block: "c-pricing" },
  { id: "comparison", task: "A feature comparison matrix", surface: "landing", block: "c-comparison" },
  { id: "faq", task: "A frequently-asked-questions list", surface: "landing", block: "c-faq" },
  { id: "cta", task: "A closing call-to-action band", surface: "landing", block: "c-cta" },
  { id: "section-head", task: "A titled section heading with optional lede", surface: "all", block: "c-section-head" },

  // -- documentation surface -------------------------------------------------
  { id: "docs-nav", task: "The documentation navigation tree", surface: "docs", block: "c-docs-nav" },
  { id: "toc", task: "A table of contents for the current page", surface: "docs", block: "c-toc" },
  { id: "callout", task: "A note/tip/warning callout in prose", surface: "docs", block: "c-callout", use: ["c-callout--note", "c-callout--tip", "c-callout--warning", "c-callout--danger"] },
  { id: "do-dont", task: "A do/don't comparison pair", surface: "docs", block: "c-do-dont" },
  { id: "steps", task: "An ordered step-by-step procedure", surface: "docs", block: "c-steps" },
  { id: "code-tabs", task: "Switch between language variants of a code sample", surface: "docs", block: "c-code-tabs" },
  { id: "code-block", task: "A syntax-highlighted code block (add line numbers with the variant)", surface: "docs", block: "c-code", use: ["c-code--numbered"] },
  { id: "install-block", task: "A copyable install command block", surface: "docs", block: "c-install" },
  { id: "diff", task: "A before/after diff of code", surface: "docs", block: "c-diff" },
  { id: "pager", task: "Previous/next links between doc pages", surface: "docs", block: "c-pager" },
  { id: "version-picker", task: "A documentation version selector", surface: "docs", block: "c-version" },
  { id: "file-tree", task: "A file/directory tree browser", surface: "docs", block: "c-file-tree" },
  { id: "prose", task: "The body copy column of a documentation page", surface: "docs", block: "c-prose" },

  // -- data / dashboard surface ----------------------------------------------
  { id: "kpi-tile", task: "A key-metric tile (value + label + delta)", surface: "data", block: "c-kpi" },
  { id: "panel", task: "A titled container for a dashboard widget", surface: "data", block: "c-panel" },
  { id: "chart-frame", task: "A chart frame with axes and a legend slot", surface: "data", block: "c-chart", use: ["c-chart--donut", "c-chart--histogram"] },
  { id: "legend", task: "A chart legend (interactive, graduated or inline)", surface: "data", block: "c-legend", use: ["c-legend--interactive", "c-legend--graduated", "c-legend--inline"] },
  { id: "sparkline", task: "A small inline trend line", surface: "data", block: "c-sparkline" },
  { id: "filter-bar", task: "A horizontal bar of active filters", surface: "data", block: "c-filter-bar" },
  { id: "data-table", task: "A dense, sortable data table (wrap it in .c-table-wrap)", surface: "data", block: "c-table", use: ["c-table--compact", "c-table--dense", "c-table--virtual"] },
  { id: "activity-feed", task: "A chronological feed of events", surface: "data", block: "c-activity" },
  { id: "timeline", task: "A timestamped timeline of events", surface: "data", block: "c-timeline" },
  { id: "readout", task: "A labelled numeric readout / gauge value", surface: "data", block: "c-readout" },
  { id: "empty-state", task: "The placeholder shown when a region has no data", surface: "data", block: "c-empty" },
  { id: "skeleton", task: "A loading placeholder that mirrors the content shape", surface: "data", block: "c-skeleton", use: ["c-skeleton--text", "c-skeleton--title", "c-skeleton--static"] },
  { id: "spinner", task: "An indeterminate loading spinner", surface: "data", block: "c-spinner" },
  { id: "progress", task: "A determinate or indeterminate progress bar", surface: "data", block: "c-progress", use: ["c-progress--indeterminate", "c-progress--paused"] },
  { id: "meter", task: "A bounded gauge/meter against a target", surface: "data", block: "c-meter" },
];

/**
 * Composition recipes — the layer above a single block.
 *
 * An intent says "use c-table". A blueprint says "a spatial workspace is
 * c-map-area hosting chrome in its slots, with a layer panel, a coordinate
 * readout and a split to a data grid, wired by these events, threaded by these
 * tokens". This is the part an agent building a geospatial / location-
 * intelligence app actually needs and the part that, hand-copied, drifts.
 *
 * Every block, event and token a blueprint names is validated against the live
 * contract / event vocabulary / token census at build time, so a blueprint
 * cannot route an agent to a block the system does not ship, an event nothing
 * emits, or a token that is not declared.
 *
 *   blocks   the blocks the composition is built from, in reading order
 *   events   the contour:* events that wire it (validated against CONTOUR_EVENTS)
 *   tokens   the design tokens that thread it (validated against the census)
 *   data     the data inputs the composition consumes: { block, attr, shape },
 *            where attr must be a real attribute of that block
 *   notes    the one or two things that make the composition correct
 */
const BLUEPRINTS = [
  {
    id: "map-workspace",
    task: "The full spatial workspace: a map with chrome, a layer panel and a data split",
    surface: "data",
    blocks: ["c-map-area", "c-map-panel", "c-layer-panel", "c-coordinate", "c-scale-bar", "c-map-footer", "c-split-map", "c-data-grid"],
    events: ["contour:map-attach", "contour:map-viewport", "contour:layer-visibility", "contour:layer-reorder", "contour:select", "contour:split-change"],
    tokens: ["--color-surface-1", "--color-border", "--header-height", "--space-sm"],
    data: [
      { block: "c-map-area", attr: "controls", shape: "which chrome to mount (compass, scale, zoom)" },
      { block: "c-layer-panel", attr: "items", shape: "layer descriptors: [{ id, name, visible }]" },
      { block: "c-coordinate", attr: "value", shape: "{ lat, lon, zoom } read from the attached map's viewport" },
      { block: "c-scale-bar", attr: "value", shape: "{ distance, resolution, latitude, zoom } from the viewport" },
    ],
    notes: ["c-map-area is the composition host: call attachMap(mapInstance) on it and put chrome in its slots (top-right, bottom-left, bottom).", "The map engine, tile pipeline and projection stay consumer-owned — Contour stops at chrome."],
  },
  {
    id: "choropleth",
    task: "A choropleth map with a graduated legend and a provenance readout",
    surface: "data",
    blocks: ["c-map-area", "c-legend", "c-provenance", "c-layer-panel"],
    events: ["contour:map-attach", "contour:legend-toggle", "contour:select"],
    tokens: ["--gradient-heat", "--chart-grid", "--color-surface-1"],
    data: [
      { block: "c-map-area", attr: "attribution", shape: "attribution string for the data source" },
      { block: "c-provenance", attr: "source", shape: "source name; confidence is high | medium | low (else unknown)" },
    ],
    notes: ["Use c-legend--graduated for a continuous ramp; the legend is the accessible-name surface for the ramp."],
  },
  {
    id: "temporal-playback",
    task: "A time-slider driving a map and a streaming chart over a temporal range",
    surface: "data",
    blocks: ["c-map-area", "c-time-slider", "c-streaming-chart", "c-coordinate"],
    events: ["contour:time-change", "contour:play", "contour:pause", "contour:speed-change", "contour:map-viewport"],
    tokens: ["--dur-sweep", "--color-primary", "--color-surface-1"],
    data: [
      { block: "c-time-slider", attr: "value", shape: "current time (ms or ISO) within min..max" },
      { block: "c-time-slider", attr: "is-playing", shape: "boolean playhead state (also a boolean attribute)" },
    ],
    notes: ["contour:time-change carries { progress, value }; the playhead is is-playing / current-time on the slider."],
  },
  {
    id: "spatial-filter-panel",
    task: "A spatial filter (draw/select an area) feeding a filter bar and a combobox",
    surface: "data",
    blocks: ["c-spatial-filter", "c-filter-bar", "c-filter-pill", "c-combobox", "c-map-area"],
    events: ["contour:spatial-filter", "contour:filter-change", "contour:filter"],
    tokens: ["--color-primary-soft", "--color-border"],
    data: [
      { block: "c-spatial-filter", attr: "bounds", shape: "the drawn/selected area as a bbox or polygon" },
      { block: "c-spatial-filter", attr: "mode", shape: "draw | select | pan" },
    ],
    notes: ["contour:filter-change carries { source, filter }; the filter bar renders active filters as removable pills."],
  },
  {
    id: "feature-inspector",
    task: "Click a map feature to inspect it in a popup and a drawer, with provenance",
    surface: "data",
    blocks: ["c-feature-inspector", "c-map-popup", "c-provenance", "c-drawer"],
    events: ["contour:select", "contour:inspect-action", "contour:map-popup-reposition"],
    tokens: ["--color-surface-raised", "--z-tooltip"],
    data: [
      { block: "c-feature-inspector", attr: "data", shape: "the selected feature's properties as a flat object" },
      { block: "c-feature-inspector", attr: "open", shape: "boolean; set true to show the inspector (also a boolean attribute)" },
      { block: "c-map-popup", attr: "content", shape: "popup body markup for the selected feature" },
    ],
    notes: ["contour:select on a map mark carries { index, label }; the popup repositions on contour:map-popup-reposition."],
  },
  {
    id: "split-compare",
    task: "Two maps side by side in a resizable split for before/after comparison",
    surface: "data",
    blocks: ["c-split-map", "c-map-area", "c-map-area", "c-coordinate"],
    events: ["contour:split-change", "contour:map-viewport"],
    tokens: ["--color-border", "--space-sm"],
    data: [{ block: "c-map-area", attr: "controls", shape: "which chrome to mount on each map" }],
    notes: ["contour:split-change reports the split ratio; keep both map areas' viewports in sync in consumer code."],
  },
  {
    id: "bivariate-matrix",
    task: "A bivariate choropleth matrix with its legend",
    surface: "data",
    blocks: ["c-bivariate", "c-bivariate-legend", "c-legend"],
    events: ["contour:select", "contour:legend-toggle"],
    tokens: ["--chart-cyc-1", "--color-data", "--color-surface-1"],
    data: [
      { block: "c-bivariate", attr: "axis-x", shape: "the x variable's label and domain" },
      { block: "c-bivariate", attr: "axis-y", shape: "the y variable's label and domain" },
      { block: "c-bivariate", attr: "colors", shape: "the n×n colour matrix for the two variables" },
      { block: "c-bivariate", attr: "selected", shape: "the active cell { x, y }" },
    ],
    notes: ["c-bivariate encodes two variables into one cell colour; c-bivariate-legend decodes the 3×3 (or n×n) grid."],
  },
  {
    id: "origin-destination",
    task: "An origin–destination flow map with an accessible edge table",
    surface: "data",
    blocks: ["c-flow-map", "c-data-grid", "c-legend"],
    events: ["contour:select", "contour:filter-change"],
    tokens: ["--color-data", "--color-border"],
    data: [
      { block: "c-flow-map", attr: "nodes", shape: "node chips: [{ id, label }]" },
      { block: "c-flow-map", attr: "flows", shape: "edges: [{ source, target, magnitude }] — also rendered as an accessible summary table" },
    ],
    notes: ["c-flow-map renders node chips and a flows/edges JSON attribute as an accessible summary table; WebGL edge geometry stays consumer-owned."],
  },
  {
    id: "isochrone-cluster",
    task: "Isochrone rings and clustered points on a map with a legend",
    surface: "data",
    blocks: ["c-isochrone", "c-cluster", "c-legend", "c-map-area"],
    events: ["contour:cluster-toggle", "contour:select", "contour:map-attach"],
    tokens: ["--color-primary-soft", "--chart-grid"],
    data: [
      { block: "c-isochrone", attr: "center", shape: "the origin { lat, lon }" },
      { block: "c-isochrone", attr: "rings", shape: "isochrone rings: [{ minutes, polygon }]" },
    ],
    notes: ["c-isochrone and c-cluster are accessible hosts: they render item readouts and emit contour:select; rendering stays in the engine."],
  },
  {
    id: "elevation-profile",
    task: "An elevation profile with a contour plot and a numeric readout",
    surface: "data",
    blocks: ["c-elevation", "c-contour-plot", "c-chart", "c-readout"],
    events: ["contour:select", "contour:read", "contour:map-viewport"],
    tokens: ["--color-data", "--chart-grid", "--color-surface-1"],
    data: [
      { block: "c-contour-plot", attr: "values", shape: "the scalar field samples the contours are generated from" },
      { block: "c-contour-plot", attr: "levels", shape: "the contour levels to extract" },
    ],
    notes: ["Contour lines are generated, never drawn — every contour in the system comes from the field generator."],
  },
  {
    id: "layer-stack",
    task: "A layer visibility/reorder panel with a tree and a toolbar",
    surface: "data",
    blocks: ["c-layer-panel", "c-layer-switch", "c-tree", "c-toolbar"],
    events: ["contour:layer-visibility", "contour:layer-toggle", "contour:layer-reorder", "contour:layer-opacity"],
    tokens: ["--color-surface-1", "--color-border", "--space-sm"],
    data: [{ block: "c-layer-panel", attr: "items", shape: "layer descriptors: [{ id, name, visible }]" }],
    notes: ["contour:layer-reorder carries { layerIds } — the full ordered array after the move, not a from/to pair."],
  },
  {
    id: "map-chrome",
    task: "The floating map chrome: scale bar, coordinate readout, footer and status",
    surface: "data",
    blocks: ["c-scale-bar", "c-coordinate", "c-map-footer", "c-provenance", "c-status-light"],
    events: ["contour:map-viewport", "contour:bearing", "contour:zoom"],
    tokens: ["--color-surface-1", "--color-border", "--z-tooltip"],
    data: [
      { block: "c-coordinate", attr: "value", shape: "{ lat, lon, zoom }" },
      { block: "c-scale-bar", attr: "distance", shape: "the on-screen distance the bar represents" },
      { block: "c-scale-bar", attr: "units", shape: "metric | imperial" },
    ],
    notes: ["Scale bar and coordinate readout are viewport-responsive; feed them from the attached map's viewport events."],
  },
];

/**
 * Build the cookbook document from the live inventory.
 * @param {ReturnType<import("./inventory.mjs").inventory>} inv
 * @returns {object} the cookbook document
 * @throws if any intent or blueprint names a block, variant, event or token the
 *   system does not ship / emit / declare
 */
export function buildCookbook(inv) {
  const contract = buildComponentsDocument(inv);
  const byName = new Map(contract.blocks.map((b) => [b.name, b]));
  const declaredTokens = new Set(Object.keys(inv.tokens.census));
  const eventNames = new Set(Object.keys(CONTOUR_EVENTS));
  const problems = [];

  const intents = [];
  for (const it of INTENTS) {
    const block = byName.get(it.block);
    if (!block) {
      problems.push(`intent "${it.id}" names block ${it.block}, which the component contract does not ship`);
      continue;
    }
    if (!SURFACES.includes(it.surface)) {
      problems.push(`intent "${it.id}" has surface "${it.surface}", which is not one of ${SURFACES.join(", ")}`);
    }
    const variants = it.use || [];
    const have = new Set(block.variants || []);
    for (const v of variants) {
      if (!have.has(v)) problems.push(`intent "${it.id}" names variant ${v}, which ${it.block} does not have`);
    }
    const entry = { id: it.id, task: it.task, surface: it.surface, block: it.block };
    if (variants.length) entry.variants = variants;
    intents.push(entry);
  }

  const blueprints = [];
  for (const bp of BLUEPRINTS) {
    if (!SURFACES.includes(bp.surface)) {
      problems.push(`blueprint "${bp.id}" has surface "${bp.surface}", which is not one of ${SURFACES.join(", ")}`);
    }
    for (const name of bp.blocks) {
      if (!byName.has(name)) problems.push(`blueprint "${bp.id}" names block ${name}, which the component contract does not ship`);
    }
    for (const ev of bp.events) {
      if (!eventNames.has(ev)) problems.push(`blueprint "${bp.id}" wires ${ev}, which no component emits (not in CONTOUR_EVENTS)`);
    }
    for (const tok of bp.tokens) {
      if (!declaredTokens.has(tok)) problems.push(`blueprint "${bp.id}" threads ${tok}, which no src/css sheet declares`);
    }
    const data = [];
    for (const d of bp.data || []) {
      if (!bp.blocks.includes(d.block)) {
        problems.push(`blueprint "${bp.id}" data names ${d.block}.${d.attr}, but ${d.block} is not one of the blueprint's blocks`);
        continue;
      }
      const block = byName.get(d.block);
      const own = new Set([...(block?.attributes || []), ...(block?.booleanAttributes || [])]);
      if (!own.has(d.attr)) problems.push(`blueprint "${bp.id}" data names ${d.block}.${d.attr}, which is not an attribute of ${d.block}`);
      data.push({ block: d.block, attr: d.attr, shape: d.shape });
    }
    blueprints.push({ id: bp.id, task: bp.task, surface: bp.surface, blocks: bp.blocks, events: bp.events, tokens: bp.tokens, ...(data.length ? { data } : {}), ...(bp.notes ? { notes: bp.notes } : {}) });
  }

  if (problems.length) {
    // Fail loud at build time: a cookbook that points at a block/event/token the
    // system does not ship is worse than no cookbook, because an agent trusts it.
    throw new Error(`cookbook: ${problems.length} entry(ies) do not resolve against the contract:\n  ` + problems.join("\n  "));
  }

  return {
    version: "1.0",
    name: "contour-agent-cookbook",
    audience: "an agent choosing which Contour block serves a UI intent",
    statement:
      "A routing layer over contour.components.json. `intents` map a single UI task to the one block (and variants) that serves it; `blueprints` compose several blocks into a working region — a map workspace, a choropleth, a time-slider playback — with the contour:* events that wire it, the tokens that thread it, and the `data` inputs each block consumes (the attribute and its shape). Every block, variant, event, token and data attribute named here is validated against the component contract, the CONTOUR_EVENTS vocabulary and the token census at build time, so the cookbook cannot route an agent to a name the system does not ship. The full element/state/token/attribute slice for a block is in contour.components.json; this file carries only the routing. No counts are stated here — those live in the contract and the token export.",
    source: "tools/lib/cookbook.mjs",
    surfaces: SURFACES,
    intents,
    blueprints,
  };
}

/** Serialise a cookbook document to the shipped bytes (pretty, trailing newline). */
export function cookbookJson(doc) {
  return JSON.stringify(doc, null, 2) + "\n";
}