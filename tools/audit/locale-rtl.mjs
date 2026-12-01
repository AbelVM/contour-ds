// Locale / RTL / long-label gate (R33-37).
//
// A design system must survive long labels and right-to-left text without
// horizontal overflow. The gate mounts components with very long labels, flips
// the document to RTL, and asserts at a 390 px viewport that:
//   - no element's scrollWidth exceeds its client width (no horizontal scroll),
//   - the long label is fully present in the DOM (not truncated away).
//
// Reads the shipped artifact (dist/). Exits rather than skips without a browser
// driver. Exit 1 on failure.
//
//   node tools/audit/locale-rtl.mjs
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try { js = readFileSync(`${ROOT}/${WC_ESM}`, "utf8"); }
catch { console.error(`locale-rtl: ${WC_ESM} is missing — run \`node tools/build.mjs\``); process.exit(1); }
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

const LONG = "Sehr lange Beschriftung die den Container füllt und umbrechen muss — 这是一个用于测试换行的长标签";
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
const page = await browser.newPage({ viewport: { width: 390, height: 900 }, reducedMotion: "reduce" });
await page.goto(`${origin}/`, { waitUntil: "load" });
await page.waitForTimeout(500);

const measure = async (dir) => page.evaluate(async ({ long, dir }) => {
  const host = document.getElementById("host");
  document.documentElement.setAttribute("dir", dir);
  host.textContent = "";
  const mk = (tag, attrs) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); host.appendChild(e); return e; };
  mk("contour-badge", { label: long });
  mk("contour-kpi", { label: long, value: "42" });
  mk("contour-input", { placeholder: long });
  const wrap = document.createElement("div"); wrap.className = "c-table-wrap";
  const t = document.createElement("contour-table");
  t.setAttribute("columns", JSON.stringify([{ key: "name", label: long }]));
  t.setAttribute("rows", JSON.stringify([{ name: long }, { name: long }]));
  wrap.appendChild(t); host.appendChild(wrap);
  await new Promise((r) => requestAnimationFrame(r));
  await new Promise((r) => requestAnimationFrame(r));
  // The widest overflow across the page (0 = no horizontal scroll).
  const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  // Any element wider than its own client box (unclipped overflow).
  let worst = 0, worstEl = "";
  for (const el of host.querySelectorAll("*")) {
    // .visually-hidden is designed to have scrollWidth > clientWidth (1px box);
    // its overflow is clipped, not a layout bug.
    if (el.classList.contains("visually-hidden")) continue;
    const o = el.scrollWidth - el.clientWidth;
    if (o > worst) { worst = o; worstEl = el.tagName + "." + (el.className || ""); }
  }
  const hasLong = host.textContent.includes(long);
  // Widest element by rendered width (the page-overflow culprit).
  let widest = 0, widestEl = "";
  for (const el of host.querySelectorAll("*")) {
    const w = el.getBoundingClientRect().width;
    if (w > widest) { widest = w; widestEl = el.tagName + "." + (el.className || ""); }
  }
  return { docOverflow, worst, worstEl, widest, widestEl, hasLong };
}, { long: LONG, dir });

for (const dir of ["ltr", "rtl"]) {
  const r = await measure(dir);
  if (r.docOverflow > 1) fail(`${dir}: page overflows horizontally by ${r.docOverflow}px at 390px with long labels (widest ${r.widest.toFixed(0)}px ${r.widestEl})`);
  if (r.worst > 1) fail(`${dir}: an element overflows its box by ${r.worst}px with long labels (${r.worstEl})`);
  if (!r.hasLong) fail(`${dir}: the long label was not rendered`);
}

await browser.close();
server.close();

if (failures.length) { console.error(`locale-rtl: ${failures.length} failure(s)`); process.exit(1); }
console.log(`locale-rtl: OK — long labels in LTR and RTL at 390px produce no horizontal overflow and render fully.`);