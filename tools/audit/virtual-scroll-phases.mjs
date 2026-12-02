// Virtual-scroll phase-split gate (R34-142).
//
// Existing perf gates measure whole-frame cost. This one splits a virtual
// scroll into its phases — scroll → layout (measure) → paint (rAF) — and
// asserts the LAYOUT phase stays bounded and does not grow with the dataset:
// a virtualized table must lay out only its window, so 10k rows cost the same
// layout as 1k. A phase that scales with row count means virtualization has
// silently fallen back to laying out every row.
//
// Reads the shipped artifact (dist/). Exits rather than skips without a browser
// driver. Exit 1 on failure.
//
//   node tools/audit/virtual-scroll-phases.mjs
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try { js = readFileSync(`${ROOT}/${WC_ESM}`, "utf8"); }
catch { console.error(`virtual-scroll-phases: ${WC_ESM} is missing — run \`node tools/build.mjs\``); process.exit(1); }
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

// Per-step layout budget. A virtual window is tens of rows, so a forced layout
// is sub-millisecond; 8ms leaves headroom for a slow CI box while still failing
// a layout that touches the whole dataset.
const LAYOUT_BUDGET_MS = 8;
// 10k/1k layout ratio must stay bounded — virtualization keeps layout O(window).
const SCALE_RATIO_MAX = 3;

const shell = `<!doctype html><html><head><link rel="stylesheet" href="/contour.css"></head><body><div id="host"></div><script type="module" src="/wc-esm.js"></script></body></html>`;
const server = createServer((req, res) => {
  if (req.url === "/wc-esm.js") res.writeHead(200, { "content-type": "text/javascript" }).end(js);
  else if (req.url === "/contour.css") res.writeHead(200, { "content-type": "text/css" }).end(css);
  else if (req.url === "/") res.writeHead(200, { "content-type": "text/html" }).end(shell);
  else if (req.url === "/favicon.ico" || req.url.startsWith("/fonts/")) { res.writeHead(204); res.end(); }
  else { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
await page.goto(`${origin}/`, { waitUntil: "load" });
await page.waitForTimeout(500);

// Build a virtual table of `n` rows and measure the layout phase across a
// fixed number of scroll steps. Returns { avg, max } layout milliseconds.
async function measure(n) {
  return page.evaluate(async ({ n }) => {
    const host = document.getElementById("host");
    host.textContent = "";
    const table = document.createElement("contour-data-table");
    table.setAttribute("label", "Virtual");
    table.setAttribute("virtual", "");
    table.setAttribute("columns", JSON.stringify(["id", "name"]));
    const rows = [];
    for (let i = 0; i < n; i++) rows.push({ id: i, name: "row " + i });
    table.setAttribute("rows", JSON.stringify(rows));
    host.appendChild(table);
    await new Promise((r) => requestAnimationFrame(r));
    const scroller = table.querySelector(".c-table-wrap") || table;
    const max = scroller.scrollHeight;
    const step = Math.max(1, Math.floor(max / 40));
    const samples = [];
    for (let s = 0; s < 40; s++) {
      const t0 = performance.now();
      scroller.scrollTop = s * step;
      // Force the layout phase only (read a layout property).
      void scroller.scrollHeight;
      const t1 = performance.now();
      await new Promise((r) => requestAnimationFrame(r));
      samples.push(t1 - t0);
    }
    samples.sort((a, b) => a - b);
    const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
    return { avg, max: samples[samples.length - 1] };
  }, { n });
}

const small = await measure(1000);
const large = await measure(10000);

await browser.close();
server.close();

if (small.avg > LAYOUT_BUDGET_MS) fail(`1k layout phase avg ${small.avg.toFixed(2)}ms > ${LAYOUT_BUDGET_MS}ms budget`);
if (large.avg > LAYOUT_BUDGET_MS) fail(`10k layout phase avg ${large.avg.toFixed(2)}ms > ${LAYOUT_BUDGET_MS}ms budget`);
const ratio = small.avg > 0 ? large.avg / small.avg : 0;
if (ratio > SCALE_RATIO_MAX) fail(`layout phase scales with dataset: 10k/1k ratio ${ratio.toFixed(2)} > ${SCALE_RATIO_MAX} — virtualization is laying out every row`);

if (failures.length) { console.error(`virtual-scroll-phases: ${failures.length} failure(s)`); process.exit(1); }
console.log(`virtual-scroll-phases: OK — layout phase 1k ${small.avg.toFixed(2)}ms / 10k ${large.avg.toFixed(2)}ms (ratio ${ratio.toFixed(2)}, budget ${LAYOUT_BUDGET_MS}ms).`);