/**
 * Shared inventory of files the build ships in `dist/`.
 *
 * `tools/check-dist.mjs` and `tools/check-size.mjs` both enumerate the same
 * shipped artifacts. This module owns the lists in one place so a new shipped
 * file is added once, not in two gates.
 */

/** JSON artifacts shipped in dist/, each of which must be named by a document
 *  (check-dist) and budgeted (check-size). */
export const SHIPPED_JSON = [
  "map-chrome-contract.json",
  "contour.tokens.json",
  "contour.themes.json",
  "contour.components.json",
  "docs/index.json",
  "registry/registry.json",
  "agent-rules.json",
  "agent-cookbook.json",
  "contour.a11y.json",
  "contour.degradation.json",
  "contour.parts.json",
  "contour.sri.json",
  "agent-map-wiring.json",
  "agent-examples.json",
  "contour.d.ts",
  "contour.html-data.json",
  "contour.web-types.json",
  "contour.react.d.ts",
  "contour.vue.d.ts",
  "custom-elements.json",
  "contour.code-snippets",
];

/** CSS profiles copied from src/css/map-chrome.css. check-dist asserts
 *  byte-equality; check-size lists them as unbudgeted with a reason. */
export const SHIPPED_CSS_PROFILES = ["map-chrome.maplibre.css", "map-chrome.mapbox.css"];

/** CSS files copied verbatim from a src/ source, not emitted by the CSS
 *  pipeline. check-dist compares bytes against the source. */
export const COPIED_CSS_SOURCE = { "hljs.css": "src/css/hljs.css" };
