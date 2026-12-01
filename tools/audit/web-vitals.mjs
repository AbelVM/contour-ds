// Web Vitals instrumentation gate (R33-71).
//
// Measures the three Core Web Vitals for a mounted component page using the
// browser's own Performance APIs:
//   - CLS  (layout-shift observer)  — must stay < 0.1 (good),
//   - LCP  (largest-contentful-paint) — reported (lab value, not a hard gate),
//   - INP  (event timing)           — reported (interaction latency proxy).
//
// CLS is the deterministic one (layout stability); LCP/INP are reported because
// a headless lab run is not a field measurement. The gate fails only on a CLS
// regression, which is the component-level stability contract.
//
// Reads the shipped artifact (dist/). Exits rather than skips without a browser
// driver. Exit 1 on failure.
//
//   node tools/audit/web-vitals.mjs
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try { js = readFileSync(`${ROOT}/${WC_ESM}`, "utf8"); }
catch { console.error(`web-vitals: ${WC_ESM} is missing — run \`node tools/build.mjs\``); process.exit(1); }
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

const CLS_GOOD = 0.1;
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

// Install observers before any content so buffered entries are captured.
await page.addInitScript(() => {
  window.__vitals = { cls: 0, lcp: 0, inp: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__vitals.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      window.__vitals.lcp = entries[entries.length - 1].startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__vitals.inp = Math.max(window.__vitals.inp, e.duration);
    }).observe({ type: "event", buffered: true, durationThreshold: 16 });
  } catch { /* older engine: vitals stay 0 */ }
});

await page.goto(`${origin}/`, { waitUntil: "load" });
await page.waitForTimeout(500);

// Mount content, then interact (a click produces an INP candidate).
await page.evaluate(async () => {
  const host = document.getElementById("host");
  const wrap = document.createElement("div");
  wrap.className = "c-table-wrap";
  wrap.style.height = "400px";
  const table = document.createElement("contour-table");
  table.setAttribute("columns", JSON.stringify([{ key: "id", label: "ID" }, { key: "name", label: "Name" }]));
  table.setAttribute("rows", JSON.stringify(Array.from({ length: 200 }, (_, i) => ({ id: i, name: "Row " + i }))));
  wrap.appendChild(table);
  host.appendChild(wrap);
  const btn = document.createElement("contour-btn");
  btn.textContent = "Interact";
  host.appendChild(btn);
  await new Promise((r) => requestAnimationFrame(r));
  btn.querySelector("button")?.click();
  btn.click();
});
await page.waitForTimeout(800);

const vitals = await page.evaluate(() => window.__vitals);
await browser.close();
server.close();

if (vitals.cls > CLS_GOOD) fail(`CLS ${vitals.cls.toFixed(3)} exceeds good threshold ${CLS_GOOD}`);
if (failures.length) { console.error(`web-vitals: ${failures.length} failure(s)`); process.exit(1); }
console.log(`web-vitals: OK — CLS ${vitals.cls.toFixed(3)} (< ${CLS_GOOD}); LCP ${vitals.lcp.toFixed(0)} ms; INP ${vitals.inp.toFixed(0)} ms (lab values).`);