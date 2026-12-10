/**
 * The degradation ladder (R37-128) — per-block rung declarations, derived
 * and validated against the component contract.
 *
 *   L0 full        — the component renders its data.
 *   L1 brownout    — non-essential surface shed (skeleton, sparkline,
 *                    decoration) via `brownoutLevel()`/`shed()`; the core
 *                    value stays readable.
 *   L2 offline     — stale/queued: last-known data with an offline marker,
 *                    never a blank.
 *   L3 error       — the error boundary / error state names the failure and
 *                    offers retry; never a silent empty.
 *
 * Every data-bearing block declares its rungs here. The declaration is
 * validated against `buildComponentsDocument()`: a block that does not ship
 * cannot be declared, and a data block with no declaration fails
 * `check-degradation`. Libreship drives the rungs (BrownoutController,
 * realtime); Contour declares what each rung must look like.
 */

import { buildComponentsDocument } from "./components.mjs";

/** Blocks that carry data and must answer every rung. */
export const DATA_BLOCKS = [
  "c-kpi", "c-chart", "c-table", "c-data-grid", "c-tree", "c-tree-grid",
  "c-map-shell", "c-legend", "c-meter", "c-progress", "c-sparkline",
  "c-dash-toolbar", "c-saved-view", "c-annotation", "c-survey",
  "c-instrument", "c-delta", "c-price", "c-pivot", "c-carousel",
];

/**
 * Curated rung declarations. `sheds` names what L1 removes; `offline` and
 * `error` name the surface each rung renders. Only blocks with a real
 * degradation surface are listed; a data block absent here fails the gate.
 */
const LADDER = {
  "c-kpi": { sheds: ["sparkline", "delta decoration"], offline: "last value with offline marker", error: "error state with retry" },
  "c-chart": { sheds: ["per-mark decoration", "animation"], offline: "last render with offline marker", error: "error state with retry" },
  "c-table": { sheds: ["virtualization extras", "row decoration"], offline: "last rows with offline marker", error: "error state with retry" },
  "c-data-grid": { sheds: ["virtualization window", "column decoration"], offline: "last window with offline marker", error: "error state with retry" },
  "c-tree": { sheds: ["expansion animation"], offline: "last expansion state", error: "error state with retry" },
  "c-tree-grid": { sheds: ["virtualization window"], offline: "last window with offline marker", error: "error state with retry" },
  "c-map-shell": { sheds: ["overlay decoration", "animation"], offline: "last viewport with offline marker", error: "error state with retry" },
  "c-legend": { sheds: ["ramp decoration"], offline: "last legend with offline marker", error: "error state with retry" },
  "c-meter": { sheds: ["fill animation"], offline: "last value with offline marker", error: "error state with retry" },
  "c-progress": { sheds: ["sweep animation"], offline: "last value with offline marker", error: "error state with retry" },
  "c-sparkline": { sheds: ["whole sparkline (value text remains)"], offline: "value text with offline marker", error: "value text with error marker" },
  "c-dash-toolbar": { sheds: ["secondary actions"], offline: "last state with offline marker", error: "error state with retry" },
  "c-saved-view": { sheds: ["thumbnail"], offline: "name/meta with offline marker", error: "error state with retry" },
  "c-annotation": { sheds: ["thread decoration"], offline: "last threads with offline marker", error: "error state with retry" },
  "c-survey": { sheds: ["decoration"], offline: "last facts with offline marker", error: "error state with retry" },
  "c-instrument": { sheds: ["decoration"], offline: "last reading with offline marker", error: "error state with retry" },
  "c-delta": { sheds: ["icon"], offline: "signed value with offline marker", error: "signed value with error marker" },
  "c-price": { sheds: ["decoration"], offline: "last price with offline marker", error: "error state with retry" },
  "c-pivot": { sheds: ["decoration"], offline: "last pivot with offline marker", error: "error state with retry" },
  "c-carousel": { sheds: ["autoplay", "slide animation"], offline: "current slide with offline marker", error: "error state with retry" },
};

export function buildDegradationDocument(inv) {
  const contract = buildComponentsDocument(inv);
  const shipped = new Set(contract.blocks.map((b) => b.name));
  const entries = [];
  for (const [block, rungs] of Object.entries(LADDER)) {
    if (!shipped.has(block)) {
      throw new Error(`degradation ladder names block "${block}" which the contract does not ship`);
    }
    entries.push({
      block,
      ladder: ["L0 full", "L1 brownout", "L2 offline", "L3 error"],
      sheds: rungs.sheds,
      offline: rungs.offline,
      error: rungs.error,
    });
  }
  const missing = DATA_BLOCKS.filter((b) => !LADDER[b]);
  if (missing.length) {
    throw new Error(`degradation ladder missing data blocks: ${missing.join(", ")}`);
  }
  return {
    version: contract.version,
    statement: "Degradation ladder (R37-128): L0 full → L1 brownout shed → L2 offline stale/queued → L3 error boundary. Every data block declares its rungs; Libreship drives them.",
    blocks: entries,
  };
}

export function degradationJson(doc) {
  return JSON.stringify(doc, null, 2) + "\n";
}
