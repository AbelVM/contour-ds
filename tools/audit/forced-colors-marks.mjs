#!/usr/bin/env node
/**
 * forced-colors-marks.mjs — mark-level Forced Colors contract (R25-05 / UG-05).
 *
 * The centralized forced-colors block in utilities.css borders chart
 * CONTAINERS and form states. This gate measures the MARKS: under
 * `forced-colors: active` the UA forces author backgrounds to Canvas and SVG
 * fill/stroke to CanvasText, so a mark painted only by background collapses
 * into the surface and becomes invisible, and a filled SVG mark loses its
 * per-series distinction. The contract asserted here:
 *
 *   1. heatmap value cells carry a CanvasText border, and each value band
 *      carries a DISTINCT border style/width signature (non-color redundancy;
 *      the cell's title text is the second channel and is asserted too);
 *   2. donut slices are separated from their neighbours (stroke != fill,
 *      stroke is the Canvas system colour — never forced-color-adjust:none);
 *   3. legend swatches (legend, chart auto-legend, donut list) and div-bars
 *      carry a CanvasText border so they survive the background collapse;
 *   4. line legend keys read as lines (border), not as collapsed fills;
 *   5. per-series stroke-dasharray on chart lines is RETAINED;
 *   6. SVG rect bars stay visible (fill forced to CanvasText, not Canvas);
 *   7. none of this leaks into the normal (no forced colors) rendering.
 *
 * Needs a browser driver (lib/browser.mjs exits rather than skips without one).
 * Run: node tools/audit/forced-colors-marks.mjs
 */
import { chromium } from "./lib/browser.mjs";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png" };

const FIXTURE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>forced-colors marks fixture</title>
<link rel="stylesheet" href="/src/css/ds.css" />
</head>
<body>
<main>
  <contour-heatmap id="hm" cells="9" values="[1,2,3,4,5,6,7,8,9]" legend label="Heatmap"></contour-heatmap>
  <contour-donut id="dn" items='[{"label":"Alpha","value":30},{"label":"Beta","value":20},{"label":"Gamma","value":50}]' label="Donut"></contour-donut>
  <contour-chart id="cl" series='[{"label":"Line A","values":[3,5,2,6]},{"label":"Line B","values":[4,2,6,3]}]'></contour-chart>
  <contour-chart id="cb" series='[{"label":"Bars","type":"bar","values":[3,5,2,6]}]'></contour-chart>
  <div class="c-chart" id="dv">
    <div class="c-chart__plot" style="position:relative;block-size:6rem">
      <div class="c-chart__bar" style="--h:40%;--x:5%;--w:18%"></div>
      <div class="c-chart__bar" style="--h:70%;--x:30%;--w:18%"></div>
    </div>
  </div>
  <contour-time-series id="ts" values="[2,5,3,8,4]"></contour-time-series>
  <contour-legend id="lg" items='[{"label":"One","color":"var(--chart-1)"},{"label":"Two","color":"var(--chart-2)"}]'></contour-legend>
  <div class="c-legend" id="ln" role="list">
    <div class="c-legend__item" role="listitem"><span class="c-legend__swatch c-legend__swatch--line" data-series="1"></span><span class="c-legend__label">Solid</span></div>
    <div class="c-legend__item" role="listitem"><span class="c-legend__swatch c-legend__swatch--line" data-series="2"></span><span class="c-legend__label">Dashed</span></div>
    <div class="c-legend__item" role="listitem"><span class="c-legend__swatch c-legend__swatch--line" data-series="3"></span><span class="c-legend__label">Dotted</span></div>
  </div>
</main>
<script type="module">
  import "/src/js/wc/data.mjs";
  window.__marksReady = true;
</script>
</body>
</html>
`;

const server = http.createServer(async (req, res) => {
  try {
    const path = req.url.split("?")[0];
    if (path === "/__fixture") {
      res.writeHead(200, { "content-type": "text/html" });
      return res.end(FIXTURE);
    }
    const p = join(ROOT, normalize(decodeURIComponent(path)));
    if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    const body = await readFile(p);
    res.writeHead(200, { "content-type": MIME[extname(p)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;

const failures = [];
const fail = (m) => failures.push(m);
let measurements = 0;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(`http://127.0.0.1:${PORT}/__fixture`, { waitUntil: "load", timeout: 60000 });
  await page.waitForFunction(() => window.__marksReady === true, null, { timeout: 30000 });
  await page.waitForFunction(() =>
    document.querySelectorAll("#hm .c-heatmap__cell").length === 9 &&
    document.querySelectorAll("#dn .c-donut__slice").length === 3 &&
    document.querySelectorAll("#ts .c-time-series__bar").length >= 4 &&
    document.querySelectorAll("#lg .c-legend__swatch").length === 2 &&
    document.querySelectorAll("#cl .c-chart__line").length >= 2,
  null, { timeout: 30000 });
  if (errors.length) fail("fixture page errors: " + errors.join(" | "));

  const collect = () => page.evaluate(() => {
    const canon = (color) => {
      const d = document.createElement("div");
      d.style.color = color;
      document.body.appendChild(d);
      const v = getComputedStyle(d).color;
      d.remove();
      return v;
    };
    const cs = (el) => getComputedStyle(el);
    const border = (el) => ({
      w: parseFloat(cs(el).borderTopWidth) || 0,
      style: cs(el).borderTopStyle,
      color: cs(el).borderTopColor,
    });
    return {
      CT: canon("CanvasText"),
      CV: canon("Canvas"),
      cells: [...document.querySelectorAll("#hm .c-heatmap__cell")].map((c) => ({
        band: c.dataset.band || null, title: c.getAttribute("data-title") || c.getAttribute("title"), ...border(c),
      })),
      slices: [...document.querySelectorAll("#dn .c-donut__slice")].map((s) => ({
        fill: cs(s).fill, stroke: cs(s).stroke,
      })),
      swatches: [...document.querySelectorAll("#lg .c-legend__swatch, #dn .c-donut__swatch, #cl .c-chart__legend-swatch, #cb .c-chart__legend-swatch")].map((s) => ({
        cls: s.className, ...border(s),
      })),
      lineKeys: [...document.querySelectorAll("#ln .c-legend__swatch--line")].map((s) => ({
        series: s.dataset.series, ...border(s), bgImage: cs(s).backgroundImage,
      })),
      divBars: [...document.querySelectorAll("div.c-chart__bar, #ts .c-time-series__bar")].map((b) => ({
        cls: b.className, ...border(b),
      })),
      rectBars: [...document.querySelectorAll("#cb rect.c-chart__bar")].map((b) => ({ fill: cs(b).fill })),
      lines: [...document.querySelectorAll("#cl .c-chart__line")].map((l) => ({
        series: l.dataset.series, dash: cs(l).strokeDasharray,
      })),
    };
  });

  // -- Arm 1: forced colors active -----------------------------------------
  await page.emulateMedia({ forcedColors: "active" });
  const fc = await collect();

  const valueCells = fc.cells.filter((c) => c.band !== null);
  measurements += valueCells.length;
  if (valueCells.length !== 9) fail(`heatmap: expected 9 value cells, found ${valueCells.length}`);
  for (const c of valueCells) {
    if (c.w < 1 || c.color !== fc.CT) fail(`heatmap band ${c.band}: border ${c.w}px ${c.style} ${c.color} — need >=1px solid CanvasText (${fc.CT})`);
    if (!c.title) fail(`heatmap band ${c.band}: no title text redundancy`);
  }
  const sig = new Map();
  for (const c of valueCells) {
    const k = `${c.style}|${c.w}`;
    if (sig.has(c.band) && sig.get(c.band) !== k) fail(`heatmap band ${c.band}: inconsistent border signature`);
    sig.set(c.band, k);
  }
  const distinct = new Set(sig.values());
  if (distinct.size !== sig.size) fail(`heatmap bands: ${sig.size} bands share only ${distinct.size} border signatures — value bands must be distinguishable without colour`);

  measurements += fc.slices.length;
  if (fc.slices.length !== 3) fail(`donut: expected 3 slices, found ${fc.slices.length}`);
  for (const s of fc.slices) {
    if (s.stroke !== fc.CV) fail(`donut slice: stroke ${s.stroke} — need Canvas (${fc.CV}) to separate slices`);
    if (s.fill === s.stroke || s.fill === fc.CV) fail(`donut slice: fill ${s.fill} collapses into its stroke/Canvas — slice invisible`);
  }

  measurements += fc.swatches.length;
  if (fc.swatches.length < 5) fail(`swatches: expected >=5 (legend 2 + donut 3 + chart auto-legends), found ${fc.swatches.length}`);
  for (const s of fc.swatches) {
    if (s.w < 1 || s.color !== fc.CT) fail(`swatch ${s.cls}: border ${s.w}px ${s.color} — need >=1px CanvasText`);
  }

  measurements += fc.lineKeys.length;
  for (const k of fc.lineKeys) {
    if (k.w < 1 || k.color !== fc.CT) fail(`line key series ${k.series}: border ${k.w}px ${k.color} — the key must read as a line under forced colors`);
    if (k.series !== "1" && k.style === "solid") fail(`line key series ${k.series}: solid border — non-solid series need a broken key`);
  }

  measurements += fc.divBars.length;
  if (fc.divBars.length < 6) fail(`div bars: expected >=6 (2 authored + 4 time-series), found ${fc.divBars.length}`);
  for (const b of fc.divBars) {
    if (b.w < 1 || b.color !== fc.CT) fail(`div bar ${b.cls}: border ${b.w}px ${b.color} — background collapses to Canvas, need a CanvasText border`);
  }

  measurements += fc.rectBars.length;
  if (!fc.rectBars.length) fail("rect bars: chart bar series rendered no SVG rect marks");
  for (const b of fc.rectBars) {
    if (b.fill === fc.CV) fail(`rect bar: fill ${b.fill} collapses to Canvas — mark invisible`);
  }

  measurements += fc.lines.length;
  const dashed = fc.lines.filter((l) => l.series && l.series !== "1");
  if (!dashed.length) fail("chart lines: no non-solid series rendered — dash retention untestable");
  for (const l of dashed) {
    if (!l.dash || l.dash === "none") fail(`chart line series ${l.series}: stroke-dasharray lost under forced colors`);
  }

  // -- Arm 2: normal rendering — the fallbacks must not leak ----------------
  await page.emulateMedia({ forcedColors: "none" });
  const normal = await collect();
  measurements += normal.cells.length + normal.swatches.length;
  for (const c of normal.cells) {
    if (c.w !== 0) fail(`normal mode: heatmap cell grew a ${c.w}px border — forced-colors rules leaked`);
  }
  for (const s of normal.swatches) {
    // A line-style swatch (R31-53) carries an intentional chart-coloured top
    // border as its line sample, so "any border" is not a leak. The forced-colors
    // fallback is specifically a CanvasText border; only that colour leaking into
    // normal mode is the regression this arm guards against.
    if (s.w > 0 && s.color === normal.CT) fail(`normal mode: swatch ${s.cls} grew a ${s.w}px CanvasText border — forced-colors rules leaked`);
  }
} finally {
  await browser.close();
  server.close();
}

console.log(`forced-colors-marks: ${measurements} mark measurements compared (forced-colors active + normal)`);
console.log(`  canonical CanvasText/Canvas resolved from the emulated environment, not hard-coded`);
if (failures.length) {
  console.error(`forced-colors-marks: FAIL — ${failures.length} finding(s):`);
  for (const f of failures) console.error("  " + f);
  process.exit(1);
}
console.log("forced-colors-marks: PASS — marks visible and distinguishable without colour, dashes retained, no leak into normal mode");
