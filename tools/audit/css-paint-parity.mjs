// R34-68: the minified stylesheet must PAINT like the unminified one.
//
// `check-dist` proves the minified bundle is syntactically valid and free of the
// known corruption patterns; `check-consumer-install` proves the two forms expose
// the same custom-property and class SETS. Neither proves the browser computes the
// same styles: a minifier that flattened a `light-dark()`, dropped a `color-mix()`,
// mis-parsed a `@scope`, or collapsed a nested rule would still pass both while a
// component renders differently in the shipped (minified) file.
//
// This audit loads the SAME representative specimen twice — once against
// `dist/contour.css`, once against `dist/contour.min.css` — and compares the
// computed style of a fixed probe set (background, colour, border, radius,
// padding, font, shadow, etc.) element by element. Any difference is a paint
// regression the consumer would ship. Needs a browser driver; exits rather than
// skips when none is found (tools/audit/lib/browser.mjs).
//
// Run: node tools/audit/css-paint-parity.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const PAIRS = [
  ["dist/contour.css", "unminified"],
  ["dist/contour.min.css", "minified"],
];
for (const [f] of PAIRS) {
  if (!existsSync(join(ROOT, f))) {
    console.error(`css-paint-parity: ${f} is missing — run \`node tools/build.mjs\``);
    process.exit(1);
  }
}
// If the two sheets were byte-identical the comparison would be vacuously true.
if (readFileSync(join(ROOT, PAIRS[0][0]), "utf8") === readFileSync(join(ROOT, PAIRS[1][0]), "utf8")) {
  console.error("css-paint-parity: contour.css and contour.min.css are byte-identical — the parity check would be vacuous");
  process.exit(1);
}

// A representative specimen: one probe per component family whose paint the
// minifier could plausibly change (custom-property resolution, colour functions,
// nesting, scope, shadow, type). Each probe is `[selector, label]`.
const PROBES = [
  [".c-btn--primary", "button primary"],
  [".c-btn--ghost", "button ghost"],
  [".c-card", "card"],
  [".c-kpi", "kpi"],
  [".c-kpi__value", "kpi value"],
  [".c-input", "input"],
  [".c-badge", "badge"],
  [".c-alert", "alert"],
  [".c-table-wrap", "table wrap"],
  [".c-panel", "panel"],
];
// The computed properties compared per probe. Chosen to exercise the features a
// minifier can break: colour functions, custom props, nesting, shadow, type.
const PROPS = [
  "background-color", "color", "border-top-color", "border-top-width",
  "border-radius", "padding-top", "padding-left", "font-family", "font-size",
  "font-weight", "box-shadow", "opacity", "display",
];

const specimen = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<link rel="stylesheet" href="sheet.css"></head><body>
<button class="c-btn c-btn--primary">Compute</button>
<button class="c-btn c-btn--ghost">Ghost</button>
<div class="c-card"><div class="c-card__body">Card</div></div>
<div class="c-kpi"><div class="c-kpi__value">42</div><div class="c-kpi__label">Routes</div></div>
<input class="c-input" value="x">
<span class="c-badge">3</span>
<div class="c-alert">Notice</div>
<div class="c-table-wrap"><table class="c-table"><tr><td>a</td></tr></table></div>
<div class="c-panel">Panel</div>
</body></html>`;

const server = createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (url.endsWith("/specimen.html")) {
    res.writeHead(200, { "content-type": "text/html" }).end(specimen);
    return;
  }
  if (url.endsWith("/sheet.css")) {
    // The path encodes which sheet: /full/... -> contour.css, /min/... -> min.
    const file = url.startsWith("/full/") ? "dist/contour.css" : "dist/contour.min.css";
    res.writeHead(200, { "content-type": "text/css" }).end(readFileSync(join(ROOT, file), "utf8"));
    return;
  }
  res.writeHead(404).end("no");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const page = await browser.newPage();

/** Compute the probe map for one specimen under one theme (light). */
async function probeAt(path) {
  await page.goto(`${origin}${path}/specimen.html`, { waitUntil: "load" });
  // R38-H: settle before probing. Under machine load `load` can fire while
  // fonts/layout are still settling, and the two sequential gotos then
  // probe different frames — a spurious parity diff (observed in doctor
  // runs; the gate passes standalone). Fonts-ready + one rAF is enough:
  // computed styles are stable once text has laid out.
  await page.evaluate(() => Promise.all([
    document.fonts?.ready ?? Promise.resolve(),
    new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  ])).catch(() => {});
  return page.evaluate(({ probes, props }) => {
    const out = {};
    for (const [sel, label] of probes) {
      const el = document.querySelector(sel);
      if (!el) { out[label] = { __missing: true }; continue; }
      const cs = getComputedStyle(el);
      const rec = {};
      for (const p of props) rec[p] = cs.getPropertyValue(p).trim();
      out[label] = rec;
    }
    return out;
  }, { probes: PROBES, props: PROPS });
}

const full = await probeAt("/full");
const min = await probeAt("/min");

let compared = 0;
const diffs = [];
for (const [sel, label] of PROBES) {
  const a = full[label], b = min[label];
  if (!a || a.__missing || !b || b.__missing) {
    diffs.push(`${label} (${sel}): missing in ${a && a.__missing ? "unminified" : "minified"}`);
    continue;
  }
  for (const p of PROPS) {
    compared += 1;
    if (a[p] !== b[p]) diffs.push(`${label} (${sel}) ${p}: unminified ${JSON.stringify(a[p])} ≠ minified ${JSON.stringify(b[p])}`);
  }
}

await browser.close();
await new Promise((r) => server.close(r));

if (!compared) {
  console.error("css-paint-parity: compared no computed style — refusing to report a clean run");
  process.exit(1);
}
if (diffs.length) {
  console.error(`css-paint-parity: ${diffs.length} paint difference(s) between contour.css and contour.min.css:`);
  for (const d of diffs) console.error("  - " + d);
  process.exit(1);
}
console.log(`css-paint-parity: ${compared} computed-style value(s) across ${PROBES.length} probe(s) identical between contour.css and contour.min.css. OK`);