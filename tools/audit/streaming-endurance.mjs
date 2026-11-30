// Streaming chart endurance gate (R33-63).
//
// The leak gate proves 1,000 mount/unmount cycles leave no residue; this gate
// proves the other axis — a single `contour-streaming-chart` fed a long run of
// updates does not accumulate DOM, listeners, or console errors. A streaming
// dashboard left open for hours is the common way a design system becomes the
// reason a laptop is warm, so the endurance is measured on one live element
// rather than on reconnects.
//
// The update count is configurable so CI runs a fast sweep and a local run can
// push tens of thousands of updates (the "hours of updates" bar):
//
//   node tools/audit/streaming-endurance.mjs              # default sweep
//   STREAMING_UPDATES=50000 node tools/audit/streaming-endurance.mjs  # long run
//
// The gate reads the shipped artifact (dist/), not src/. It exits rather than
// skips when no browser driver is found (browser.mjs), and exits 1 on failure.
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => {
  failures.push(m);
  console.error("FAIL:", m);
};

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try {
  js = readFileSync(`${ROOT}/${WC_ESM}`, "utf8");
} catch {
  console.error(`streaming-endurance: ${WC_ESM} is missing — run \`node tools/build.mjs\`; this gate reads the shipped bytes, not src/`);
  process.exit(1);
}
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

// R33-63: default sweep is fast enough for CI; raise STREAMING_UPDATES for the
// hours-long local run. The buffer is capped (capBuffer) so the assertion is
// about accumulation outside the bounded ring, not the ring's own length.
const UPDATES = Math.max(1, parseInt(process.env.STREAMING_UPDATES || "600", 10) || 600);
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
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
await page.goto(`${origin}/`, { waitUntil: "load" });
await page.waitForTimeout(500);

const result = await page.evaluate(async (updates) => {
  const host = document.getElementById("host");
  const tick = () => new Promise((r) => requestAnimationFrame(r));

  const chart = document.createElement("contour-streaming-chart");
  chart.setAttribute("label", "Endurance");
  // Seed a window so the first push has a path to extend.
  const seed = Array.from({ length: 20 }, (_, i) => Math.round(50 + 40 * Math.sin(i / 3)));
  chart.values = seed;
  host.appendChild(chart);
  await tick();

  const countNodes = () => host.querySelectorAll("*").length;
  const countHost = (el) => (el._contourHostListeners ? el._contourHostListeners.length : 0);

  const baselineNodes = countNodes();
  const baselineListeners = countHost(chart);
  const baselineHeap = performance.memory ? performance.memory.usedJSHeapSize : 0;

  // Feed the stream. A rolling window keeps the drawn series bounded; the gate
  // asserts nothing OUTSIDE that ring accumulates.
  const window = 64;
  let buf = seed.slice();
  let maxNodes = baselineNodes;
  for (let i = 0; i < updates; i++) {
    buf.push(Math.round(50 + 40 * Math.sin((seed.length + i) / 5)));
    if (buf.length > window) buf = buf.slice(buf.length - window);
    chart.values = buf;
    // Yield every N updates so the render microtask + rAF can run without
    // starving the loop; the total wall time scales with updates/yield.
    if (i % 50 === 0) await tick();
    const n = countNodes();
    if (n > maxNodes) maxNodes = n;
  }
  await tick();
  await tick();

  const finalNodes = countNodes();
  const finalListeners = countHost(chart);
  const finalHeap = performance.memory ? performance.memory.usedJSHeapSize : 0;
  const drawn = chart.values.length;

  return {
    updates,
    baselineNodes,
    finalNodes,
    maxNodes,
    baselineListeners,
    finalListeners,
    baselineHeap,
    finalHeap,
    drawn,
  };
}, UPDATES);

// DOM must stay bounded: the final node count is the baseline plus a small
// constant (the plot SVG, line, dot, pause button), never a per-update residue.
const NODE_TOLERANCE = 12;
if (result.finalNodes > result.baselineNodes + NODE_TOLERANCE) {
  fail(`DOM grew ${result.baselineNodes} -> ${result.finalNodes} nodes across ${result.updates} streaming updates (tolerance +${NODE_TOLERANCE})`);
}
// The peak must also stay bounded — a spike that never comes back is a leak the
// final sample would miss if the last update happened to prune.
if (result.maxNodes > result.baselineNodes + NODE_TOLERANCE * 4) {
  fail(`DOM peaked at ${result.maxNodes} nodes (baseline ${result.baselineNodes}) across ${result.updates} updates — unbounded growth mid-stream`);
}
// Host listeners must be flat: the streaming chart wires once, not per push.
if (result.finalListeners !== result.baselineListeners) {
  fail(`contour-streaming-chart host listeners grew ${result.baselineListeners} -> ${result.finalListeners} across ${result.updates} updates`);
}
// The drawn series stays within the cap (capBuffer), so the element is not
// retaining every value ever pushed.
if (result.drawn > 256) {
  fail(`streaming chart retained ${result.drawn} values after ${result.updates} updates — the buffer cap is not holding`);
}

if (consoleErrors.length) fail(`console error(s) during the run: ${consoleErrors.join(" | ")}`);

await browser.close();
server.close();

if (failures.length) {
  console.error(`streaming-endurance: ${failures.length} failure(s)`);
  process.exit(1);
}
const heapNote = result.baselineHeap
  ? `; heap ${(result.baselineHeap / 1048576).toFixed(1)} -> ${(result.finalHeap / 1048576).toFixed(1)} MB`
  : "";
console.log(
  `streaming-endurance: OK — ${result.updates} updates leave DOM flat (${result.baselineNodes} -> ${result.finalNodes}, peak ${result.maxNodes}), ` +
  `listeners flat (${result.finalListeners}), drawn window ${result.drawn}${heapNote}.`
);