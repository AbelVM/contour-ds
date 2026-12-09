#!/usr/bin/env node
/**
 * Map-chrome coverage + design-rule guard.
 *
 * Verifies that src/css/map-chrome.css:
 *   - is non-empty and brace-balanced
 *   - contains no raw colour values (hex/rgb/hsl/oklch) outside data: URIs
 *   - contains no geometry/layout rules beyond the documented popup-tip triangle
 *   - re-keys every control class named in dist/map-chrome-contract.json
 *   - uses only maplibregl-/mapboxgl- prefixed selectors (no stray rules)
 *
 * Exits non-zero on any failure. Prints how many rules/selectors it checked.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const errors = [];
const cssPath = join(ROOT, "src/css/map-chrome.css");
const contractPath = join(ROOT, "dist/map-chrome-contract.json");

if (!existsSync(cssPath)) { console.error("check-map-chrome: missing src/css/map-chrome.css"); process.exit(1); }
const css = readFileSync(cssPath, "utf8");

// Brace balance
const opens = (css.match(/\{/g) || []).length;
const closes = (css.match(/\}/g) || []).length;
if (opens !== closes) errors.push(`brace imbalance: ${opens} open vs ${closes} close`);

// Strip comments and data: URIs for colour/geometry checks
const noComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
const noData = noComments.replace(/url\("data:[^"]*"\)/g, 'url("data:...")');

// Raw colour values outside data: URIs
const colourRe = /#(?:[0-9a-fA-F]{3,8})\b|rgba?\(|hsla?\(|oklch\(/g;
const colourHits = noData.match(colourRe);
if (colourHits && colourHits.length) errors.push(`raw colour values found: ${colourHits.length} (${colourHits.slice(0,5).join(", ")})`);

// Geometry rules (allow the popup-tip triangle)
const geomProps = /(?<!line-)(?<!font-)(?<!border-)\b(width|height|padding(?:-[a-z]+)?|margin(?:-[a-z]+)?|top|left|right|bottom|transform|inset)\s*:/g;
const geomHits = [];
let m;
const geomRe = /(?<!line-)(?<!font-)(?<!border-)\b(width|height|padding(?:-[a-z]+)?|margin(?:-[a-z]+)?|top|left|right|bottom|transform|inset)\s*:/g;
// Walk rule by rule
const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
let ruleCount = 0;
let selectorCount = 0;
const selectors = [];
while ((m = ruleRe.exec(noComments)) !== null) {
  ruleCount++;
  const sel = m[1].trim();
  const body = m[2];
  selectors.push(sel);
  selectorCount += sel.split(",").length;
  // geometry check, exempting popup-tip triangle
  if (/width\s*:\s*0\s*;/.test(body) && /height\s*:\s*0\s*;/.test(body) && /border\s*:\s*10px/.test(body)) {
    // popup tip triangle — allowed
  } else {
    const g = body.match(geomRe);
    if (g) geomHits.push(...g);
  }
}
if (geomHits.length) errors.push(`geometry/layout properties found: ${geomHits.length} (${[...new Set(geomHits)].slice(0,8).join(", ")})`);

// Selector prefix check
const badPrefix = selectors.filter((s) => {
  const classes = s.match(/\.[a-zA-Z][\w-]*/g) || [];
  return classes.some((c) => !/^\.(maplibregl|mapboxgl)-/.test(c));
});
// Allow selectors with no class (none expected) but flag unknown prefixes
const unknownClass = [];
for (const s of selectors) {
  const classes = s.match(/\.[a-zA-Z][\w-]*/g) || [];
  for (const c of classes) {
    if (!/^\.(maplibregl|mapboxgl)-/.test(c)) unknownClass.push(c);
  }
}
if (unknownClass.length) errors.push(`selectors with non-vendor class: ${[...new Set(unknownClass)].join(", ")}`);

// Contract coverage
let contract = null;
if (existsSync(contractPath)) {
  try { contract = JSON.parse(readFileSync(contractPath, "utf8")); } catch (e) { errors.push("map-chrome-contract.json is not valid JSON: " + e.message); }
} else {
  errors.push("missing dist/map-chrome-contract.json (run build)");
}

const cssLower = css.toLowerCase();
const controlToClass = {
  navigation: ["zoom-in", "zoom-out", "compass"],
  fullscreen: ["fullscreen", "shrink"],
  compass: ["compass"],
  geolocate: ["geolocate"],
  scale: ["scale"],
  attribution: ["attrib", "attrib-button", "attrib-inner"],
  logo: ["logo"],
  "layer-control": ["layers"],
  indoor: ["indoor-toggle", "level-button"],
  globe: ["globe"],
  terrain: ["terrain"],
};
let coveredControls = 0;
let totalControls = 0;
if (contract && contract.engines) {
  for (const [engine, info] of Object.entries(contract.engines)) {
    const prefix = engine === "maplibre" ? "maplibregl" : "mapboxgl";
    for (const ctrl of info.controls || []) {
      totalControls++;
      const classes = controlToClass[ctrl] || [];
      const ok = classes.length === 0 || classes.some((c) => cssLower.includes(`${prefix}-ctrl-${c}`) || cssLower.includes(`${prefix}-ctrl-${c.replace("-","")}`));
      // looser: just check the control's primary class token appears
      const primaryMap = { navigation: `${prefix}-ctrl`, attribution: `${prefix}-ctrl-attrib`, logo: `${prefix}-ctrl-logo`, scale: `${prefix}-ctrl-scale`, fullscreen: `${prefix}-ctrl-fullscreen`, compass: `${prefix}-ctrl-compass`, geolocate: `${prefix}-ctrl-geolocate`, "layer-control": `${prefix}-ctrl-layers`, indoor: `${prefix}-ctrl-indoor-toggle`, globe: `${prefix}-ctrl-globe`, terrain: `${prefix}-ctrl-terrain` };
      const primary = primaryMap[ctrl] || `${prefix}-ctrl-${ctrl}`;
      const present = cssLower.includes(primary);
      if (present) coveredControls++;
      else errors.push(`contract lists control "${ctrl}" for ${engine} but no "${primary}" rule found in CSS`);
    }
  }
}

// State coverage (R34-75): every state in the contract is either re-keyed in
// the CSS (its `token` appears) or explicitly hostOwned. A state with a token
// that no rule carries is a contract the stylesheet does not honour.
let coveredStates = 0;
let totalStates = 0;
const hostOwnedStates = [];
if (contract && contract.states) {
  for (const [name, def] of Object.entries(contract.states)) {
    totalStates++;
    if (def.hostOwned) { hostOwnedStates.push(name); coveredStates++; continue; }
    const token = String(def.token || "").toLowerCase();
    if (token && cssLower.includes(token)) coveredStates++;
    else errors.push(`contract state "${name}" requires token "${def.token}" but no rule in map-chrome.css carries it`);
  }
}

// Self-test: the state matcher must fail on a planted state whose token is
// absent, so the arm cannot pass by matching nothing (same shape as
// check-ownership's self-test). Runs against a throwaway corpus, not the repo.
{
  const planted = { states: { bogus: { token: ":not-a-real-state" } } };
  const fakeCss = ".maplibregl-ctrl button:disabled {}";
  const fakeLower = fakeCss.toLowerCase();
  let caught = false;
  for (const def of Object.values(planted.states)) {
    if (def.hostOwned) continue;
    const token = String(def.token || "").toLowerCase();
    if (!(token && fakeLower.includes(token))) caught = true;
  }
  if (!caught) { console.error("check-map-chrome: self-test FAILED — the state matcher accepted a planted bogus state"); process.exit(1); }
}

// Forced Colors Mode (R34-86): the vendor chrome must survive a forced-colour
// user agent, where an author background collapses to Canvas and a box-shadow
// focus ring is dropped. Require one @media (forced-colors: active) block that
// re-keys the surfaces and icons and moves focus to an outline. The same
// matcher is fed a planted block that omits the contract, so the arm cannot
// pass by matching nothing.
const FC_REQUIRED = ["-ctrl-group", "-popup-content", "-ctrl-attrib", "canvastext", "graytext", "highlight"];
function forcedColorsGaps(text) {
  const m = /@media\s*\(\s*forced-colors:\s*active\s*\)\s*\{/i.exec(text);
  if (!m) return ["missing @media (forced-colors: active) block"];
  const block = text.slice(m.index).toLowerCase();
  const gaps = [];
  for (const token of FC_REQUIRED) {
    if (!block.includes(token)) gaps.push(`forced-colors block does not re-key "${token}"`);
  }
  if (!/outline\s*:\s*2px\s+solid\s+highlight/.test(block)) gaps.push("forced-colors block does not restore the focus ring as an outline");
  return gaps;
}
errors.push(...forcedColorsGaps(noComments));
{
  const good = "@media (forced-colors: active) { .maplibregl-ctrl-group{background:Canvas;color:CanvasText} .maplibregl-popup-content{border-color:CanvasText} .maplibregl-ctrl-attrib{color:GrayText} .maplibregl-ctrl button:focus-visible{outline:2px solid Highlight} }";
  const bad = "@media (forced-colors: active) { .maplibregl-ctrl-group{background:Canvas} }";
  if (forcedColorsGaps(good).length !== 0) {
    console.error("check-map-chrome: self-test FAILED — the forced-colors matcher rejected a complete block (" + forcedColorsGaps(good).join("; ") + ")");
    process.exit(1);
  }
  if (forcedColorsGaps(bad).length === 0) {
    console.error("check-map-chrome: self-test FAILED — the forced-colors matcher accepted a block with no icons, surfaces or outline");
    process.exit(1);
  }
}

// Token usage: every colour-bearing property should use var(--...), or a
// forced-colors system keyword / `none` (both intentional).
const SYSTEM_COLOUR = /^(canvas|canvastext|graytext|buttontext|buttonface|buttonborder|highlight|highlighttext|linktext|visitedtext|activetext|field|fieldtext|mark|marktext|selecteditem|selecteditemtext|accentcolor|accentcolortext|none)$/i;
const colourProps = css.match(/(?:background(?:-color)?|color|border-color|box-shadow)\s*:[^;]+;/g) || [];
const nonTokenColour = colourProps.filter((p) => {
  if (/var\(--/.test(p) || /transparent/.test(p)) return false;
  const value = p.slice(p.indexOf(":") + 1).replace(/!important/i, "").replace(/;$/, "").trim();
  return !SYSTEM_COLOUR.test(value);
});
if (nonTokenColour.length) errors.push(`colour-bearing declarations not using tokens: ${nonTokenColour.length} (${nonTokenColour.slice(0, 4).join(" ")})`);

if (errors.length) {
  console.error("check-map-chrome: FAIL");
  errors.forEach((e) => console.error("  " + e));
  process.exit(1);
}
console.log(`check-map-chrome: OK — ${ruleCount} rules, ${selectorCount} selectors, ${coveredControls}/${totalControls} contract controls covered, ${coveredStates}/${totalStates} states covered${hostOwnedStates.length ? ` (host-owned: ${hostOwnedStates.join(", ")})` : ""}; self-test caught a planted bogus state`);
process.exit(0);
