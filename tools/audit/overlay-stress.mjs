// Nested overlay stress gate (R33-68).
//
// A page can stack many dialogs/drawers/sheets (a confirm over a form over a
// drawer). This gate mounts 10 overlays, opens them all (nested), closes them
// all, and repeats the cycle 20 times. It asserts:
//   - no console errors,
//   - host listeners stay flat (enhance wires once, not per open),
//   - the DOM node count stays flat (no per-cycle residue).
//
// Reads the shipped artifact (dist/). Exits rather than skips without a browser
// driver. Exit 1 on failure.
//
//   node tools/audit/overlay-stress.mjs
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try { js = readFileSync(`${ROOT}/${WC_ESM}`, "utf8"); }
catch { console.error(`overlay-stress: ${WC_ESM} is missing — run \`node tools/build.mjs\``); process.exit(1); }
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

const OVERLAYS = 10;
const CYCLES = 20;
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

const result = await page.evaluate(async ({ n, cycles }) => {
  const host = document.getElementById("host");
  const tick = () => new Promise((r) => requestAnimationFrame(r));
  const els = [];
  for (let i = 0; i < n; i++) {
    const d = document.createElement("contour-dialog");
    d.setAttribute("title", "Dialog " + i);
    d.textContent = "Body " + i;
    host.appendChild(d);
    els.push(d);
  }
  await tick();
  const baselineNodes = host.querySelectorAll("*").length;
  const baselineListeners = els.map((e) => (e._contourHostListeners ? e._contourHostListeners.length : 0)).reduce((a, b) => a + b, 0);
  let maxNodes = baselineNodes;
  for (let c = 0; c < cycles; c++) {
    for (const d of els) d.show();
    await tick();
    for (const d of els) d.close();
    await tick();
    const n2 = host.querySelectorAll("*").length;
    if (n2 > maxNodes) maxNodes = n2;
  }
  const finalNodes = host.querySelectorAll("*").length;
  const finalListeners = els.map((e) => (e._contourHostListeners ? e._contourHostListeners.length : 0)).reduce((a, b) => a + b, 0);
  return { baselineNodes, finalNodes, maxNodes, baselineListeners, finalListeners };
}, { n: OVERLAYS, cycles: CYCLES });

if (result.finalNodes > result.baselineNodes + 12) fail(`DOM grew ${result.baselineNodes} -> ${result.finalNodes} across ${CYCLES} nested-overlay cycles`);
if (result.maxNodes > result.baselineNodes + 48) fail(`DOM peaked at ${result.maxNodes} (baseline ${result.baselineNodes})`);
if (result.finalListeners !== result.baselineListeners) fail(`host listeners grew ${result.baselineListeners} -> ${result.finalListeners}`);
if (consoleErrors.length) fail(`console error(s): ${consoleErrors.join(" | ")}`);

await browser.close();
server.close();

if (failures.length) { console.error(`overlay-stress: ${failures.length} failure(s)`); process.exit(1); }
console.log(`overlay-stress: OK — ${OVERLAYS} nested overlays x ${CYCLES} cycles leave DOM flat (${result.baselineNodes} -> ${result.finalNodes}, peak ${result.maxNodes}), listeners flat (${result.finalListeners}).`);