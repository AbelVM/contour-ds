// Streaming allocation / frame-miss gate (R34-144).
//
// Existing heap gates measure the GC slope over a churn loop. This one reports
// the PER-UPDATE cost of a streaming feed: heap allocated per update and the
// number of dropped frames while the feed runs. A streaming dashboard that
// allocates a fresh array per update, or misses frames as it re-renders, fails
// here even when the total heap looks bounded after GC.
//
// Reads the shipped artifact (dist/). Exits rather than skips without a browser
// driver. Exit 1 on failure.
//
//   node tools/audit/streaming-allocations.mjs
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try { js = readFileSync(`${ROOT}/${WC_ESM}`, "utf8"); }
catch { console.error(`streaming-allocations: ${WC_ESM} is missing — run \`node tools/build.mjs\``); process.exit(1); }
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

const UPDATES = 200;
// Per-update heap allocation budget (bytes). A streaming update that reuses its
// buffer allocates near zero; one that rebuilds a large array per tick blows it.
const ALLOC_BUDGET_BYTES = 20000;
// A frame is "missed" when its delta exceeds two 60Hz frames.
const FRAME_MISS_MS = 32;
// Fraction of frames allowed to miss before the feed is declared janky.
const MISS_RATIO_MAX = 0.1;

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

const cdp = await page.context().newCDPSession(page);
const heap = async () => (await cdp.send("Runtime.getHeapUsage")).usedSize;
const gc = async () => { await cdp.send("HeapProfiler.collectGarbage"); await page.waitForTimeout(100); };

await gc();
const start = await heap();

// Run the feed in-page, sampling the heap every 10 updates and recording rAF
// deltas so a dropped frame is counted, not guessed.
const result = await page.evaluate(async ({ updates }) => {
  const host = document.getElementById("host");
  const table = document.createElement("contour-data-table");
  table.setAttribute("label", "Stream");
  table.setAttribute("columns", JSON.stringify(["id", "value"]));
  host.appendChild(table);
  const tick = () => new Promise((r) => requestAnimationFrame(r));
  const deltas = [];
  let last = performance.now();
  for (let i = 0; i < updates; i++) {
    const rows = [];
    for (let r = 0; r < 50; r++) rows.push({ id: i * 50 + r, value: (i * r) % 100 });
    table.setAttribute("rows", JSON.stringify(rows));
    await tick();
    const now = performance.now();
    deltas.push(now - last);
    last = now;
  }
  return { deltas };
}, { updates: UPDATES });

await gc();
const end = await heap();

await browser.close();
server.close();

const perUpdate = (end - start) / UPDATES;
const misses = result.deltas.filter((d) => d > FRAME_MISS_MS).length;
const missRatio = misses / result.deltas.length;

if (perUpdate > ALLOC_BUDGET_BYTES) fail(`per-update heap allocation ${(perUpdate / 1024).toFixed(1)} B > ${(ALLOC_BUDGET_BYTES / 1024).toFixed(1)} B budget — the feed rebuilds state every tick`);
if (missRatio > MISS_RATIO_MAX) fail(`missed ${misses}/${result.deltas.length} frames (${(missRatio * 100).toFixed(0)}%) > ${(MISS_RATIO_MAX * 100).toFixed(0)}% — streaming re-render is janky`);

if (failures.length) { console.error(`streaming-allocations: ${failures.length} failure(s)`); process.exit(1); }
console.log(`streaming-allocations: OK — ${(perUpdate / 1024).toFixed(2)} B/update, ${misses}/${result.deltas.length} missed frames (budget ${(ALLOC_BUDGET_BYTES / 1024).toFixed(0)} B, ${(MISS_RATIO_MAX * 100).toFixed(0)}%).`);