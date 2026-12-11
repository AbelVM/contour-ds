/**
 * The examples layer — clean, copy-pasteable markup per block.
 *
 * The cookbook says which block, the contract says what is in it, the a11y layer
 * says how to make it correct — but an agent still has to write the markup. The
 * raw material exists (dist/contour.code-snippets) as VS Code snippets with
 * `${1:…}` placeholders, which is editor syntax, not something to paste.
 *
 * This module is a small, curated set of clean examples for the blocks an agent
 * reaches for most: real classes, real attributes, the required ARIA, no editor
 * placeholders. Each example is validated by the gate against the shipped CSS
 * and the component contract (every class must resolve), so an example cannot
 * teach a class the system does not style.
 */

import { buildComponentsDocument } from "./components.mjs";

/** block → the minimal, correct markup an agent can paste. */
const EXAMPLES = {
  "c-btn": `<button class="c-btn c-btn--primary" type="button">Compute route</button>
<button class="c-btn c-btn--icon" type="button" aria-label="Refresh results">
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M8 2a6 6 0 1 0 6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>
</button>`,

  "c-kpi": `<div class="c-kpi">
  <div class="c-kpi__value">42</div>
  <div class="c-kpi__label">Routes matched</div>
</div>`,

  "c-panel": `<section class="c-panel">
  <h3 class="c-panel__title">Network status</h3>
  <div class="c-panel__body">
    <p>All corridors nominal.</p>
  </div>
</section>`,

  "c-table": `<div class="c-table-wrap" role="region" aria-label="Road segments" tabindex="0">
  <table class="c-table">
    <caption class="visually-hidden">Road segments</caption>
    <thead><tr><th scope="col">Segment</th><th scope="col">Length</th></tr></thead>
    <tbody><tr><td>A1</td><td>12.4 km</td></tr></tbody>
  </table>
</div>`,

  "c-dialog": `<dialog class="c-dialog" aria-labelledby="dlg-title">
  <div class="c-dialog__head"><h2 class="c-dialog__title" id="dlg-title">Confirm reroute</h2></div>
  <div class="c-dialog__body"><p>Reroute 8 vehicles?</p></div>
  <div class="c-dialog__foot">
    <button class="c-btn c-btn--secondary" type="button">Cancel</button>
    <button class="c-btn c-btn--primary" type="button">Reroute</button>
  </div>
</dialog>`,

  "c-field": `<div class="c-field">
  <label class="c-field__label" for="origin">Origin</label>
  <input class="c-input" id="origin" name="origin" type="text" placeholder="Lat, lon" aria-describedby="origin-hint">
  <p class="c-field__hint" id="origin-hint">Decimal degrees, WGS84.</p>
</div>`,

  "c-alert": `<div class="c-alert c-alert--info" role="status">
  <p>Elevation tiles are loading.</p>
</div>`,

  "c-tabs": `<div class="c-tabs">
  <div class="c-tabs__list" role="tablist" aria-label="Layers">
    <button class="c-tabs__tab" role="tab" aria-selected="true" type="button">Roads</button>
    <button class="c-tabs__tab" role="tab" aria-selected="false" type="button">Elevation</button>
  </div>
  <div class="c-tabs__panel" role="tabpanel">Road layer</div>
</div>`,

  "c-badge": `<span class="c-badge c-badge--success">Live</span>`,

  "c-progress": `<div class="c-progress" role="progressbar" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100" aria-label="Tile load">
  <div class="c-progress__bar" style="inline-size:60%"></div>
</div>`,

  "c-toast": `<div class="c-toast" role="status" aria-live="polite">
  <span class="c-toast__text">Route computed.</span>
</div>`,

  "c-map-area": `<contour-map-area id="map" controls="scale,zoom">
  <div id="map-container"></div>
  <contour-coordinate slot="bottom-left" value="{ lat: 51.5, lon: -0.12, zoom: 12 }"></contour-coordinate>
  <contour-scale-bar slot="bottom-left" units="metric"></contour-scale-bar>
  <contour-map-footer slot="bottom"></contour-map-footer>
</contour-map-area>`,

  "c-layer-panel": `<contour-layer-panel label="Layers" items='[{"id":"roads","name":"Roads","visible":true}]'></contour-layer-panel>`,

  "c-coordinate": `<contour-coordinate value="{ lat: 51.5, lon: -0.12, zoom: 12 }" precision="4"></contour-coordinate>`,
};

/**
 * Build the examples document from the live inventory (the block list is the
 * contract's, so an example cannot name a block the system does not ship).
 * @param {ReturnType<import("./inventory.mjs").inventory>} inv
 * @throws if an example names a block the contract does not ship.
 */
export function buildExamples(inv) {
  const contract = buildComponentsDocument(inv);
  const blockNames = new Set(contract.blocks.map((b) => b.name));
  const problems = [];
  const examples = [];
  for (const [block, html] of Object.entries(EXAMPLES)) {
    if (!blockNames.has(block)) {
      problems.push(`example "${block}" names a block the component contract does not ship`);
      continue;
    }
    examples.push({ block, html });
  }
  if (problems.length) {
    throw new Error(`examples: ${problems.length} entry(ies) do not resolve against the contract:\n  ` + problems.join("\n  "));
  }
  return {
    version: "1.0",
    name: "contour-agent-examples",
    audience: "an agent that has picked a block and needs working markup",
    statement:
      "Clean, copy-pasteable markup for the blocks an agent reaches for most: real classes, real attributes, the required ARIA, no editor placeholders. Every example is validated by the gate against the shipped CSS and the component contract (every class must resolve), so an example cannot teach a class the system does not style. The full element/state/token slice for a block is in contour.components.json; this file is the last mile from 'which block' to 'working markup'.",
    source: "tools/lib/examples.mjs",
    examples,
  };
}

/** Serialise an examples document to the shipped bytes (pretty, trailing newline). */
export function examplesJson(doc) {
  return JSON.stringify(doc, null, 2) + "\n";
}