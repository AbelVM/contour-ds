// Forced-GC heap gate (R33-70).
//
// A long-lived page must not grow its heap without bound. This gate churns a
// mixed set of components (mount/unmount + attribute writes), forces a
// garbage collection through the DevTools Protocol, and asserts the used heap
// returns close to the pre-churn baseline — a leak that survives GC is a real
// leak, not just uncollected garbage.
//
// Reads the shipped artifact (dist/). Exits rather than skips without a browser
// driver. Exit 1 on failure.
//
//   node tools/audit/heap-gc.mjs
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try { js = readFileSync(`${ROOT}/${WC_ESM}`, "utf8"); }
catch { console.error(`heap-gc: ${WC_ESM} is missing — run \`node tools/build.mjs\``); process.exit(1); }
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

const TAGS = ["contour-badge", "contour-input", "contour-kpi", "contour-panel", "contour-meter"];
const CHURN = 400;
// A leak that survives GC must exceed this fraction of the baseline to fail.
const GROWTH_TOLERANCE = 0.5;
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
const gc = async () => {
  await cdp.send("HeapProfiler.collectGarbage");
  await page.waitForTimeout(200);
  const { usedSize } = await cdp.send("Runtime.getHeapUsage");
  return usedSize;
};

await gc();
const baseline = await gc();

// Churn: mount + mutate + unmount many elements.
await page.evaluate(async ({ tags, churn }) => {
  const host = document.getElementById("host");
  const tick = () => new Promise((r) => requestAnimationFrame(r));
  for (let i = 0; i < churn; i++) {
    const el = document.createElement(tags[i % tags.length]);
    el.setAttribute("label", "churn " + i);
    host.appendChild(el);
    if (i % 3 === 0) el.setAttribute("variant", "primary");
    if (i % 5 === 0) el.remove();
    if (i % 50 === 0) await tick();
  }
  await tick();
  // Remove everything so the final GC measures only what genuinely leaks, not
  // the elements still mounted.
  host.textContent = "";
  await tick();
}, { tags: TAGS, churn: CHURN });

const after = await gc();

await browser.close();
server.close();

const growth = after - baseline;
const limit = baseline * GROWTH_TOLERANCE;
if (growth > limit) fail(`heap grew ${(baseline / 1048576).toFixed(1)} -> ${(after / 1048576).toFixed(1)} MB after GC (tolerance +${(limit / 1048576).toFixed(1)} MB) — a leak that survives GC`);

if (failures.length) { console.error(`heap-gc: ${failures.length} failure(s)`); process.exit(1); }
console.log(`heap-gc: OK — ${CHURN} churn ops leave heap ${(baseline / 1048576).toFixed(1)} -> ${(after / 1048576).toFixed(1)} MB after forced GC (within +${(limit / 1048576).toFixed(1)} MB).`);