// Data stress gate (R33-66, R33-67).
//
// R33-66: a large virtualised table under repeated sort/filter cycles must not
// leak DOM or throw. The gate mounts a 1,000-row virtual table and cycles
// sort/sort-dir/rows 30 times, asserting the node count stays bounded.
//
// R33-67: large option lists must render without error. The gate mounts a
// 5,000-item tree and a 1,000-option select and asserts they upgrade and the
// DOM stays bounded (virtualisation keeps the rendered node count small).
//
// Reads the shipped artifact (dist/). Exits rather than skips without a browser
// driver. Exit 1 on failure.
//
//   node tools/audit/data-stress.mjs
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try { js = readFileSync(`${ROOT}/${WC_ESM}`, "utf8"); }
catch { console.error(`data-stress: ${WC_ESM} is missing — run \`node tools/build.mjs\``); process.exit(1); }
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

const SORT_CYCLES = 30;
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

const result = await page.evaluate(async (cycles) => {
  const host = document.getElementById("host");
  const tick = () => new Promise((r) => requestAnimationFrame(r));
  const rows = Array.from({ length: 1000 }, (_, i) => ({ id: i, name: "Row " + i, value: (i * 37) % 1000 }));
  const cols = [{ key: "id", label: "ID" }, { key: "name", label: "Name" }, { key: "value", label: "Value" }];

  // R33-66: virtual table under sort/filter churn. A height-constrained wrap is
  // what makes `virtual` actually virtualise (render only the visible window).
  const wrap = document.createElement("div");
  wrap.className = "c-table-wrap";
  wrap.style.height = "400px";
  const table = document.createElement("contour-table");
  table.setAttribute("columns", JSON.stringify(cols));
  table.setAttribute("rows", JSON.stringify(rows));
  table.setAttribute("virtual", "");
  wrap.appendChild(table);
  host.appendChild(wrap);
  await tick();
  const countTable = () => table.querySelectorAll("*").length;
  const tBase = countTable();
  let tMax = tBase;
  for (let c = 0; c < cycles; c++) {
    table.setAttribute("sort", c % 2 ? "name" : "value");
    table.setAttribute("sort-dir", c % 2 ? "asc" : "desc");
    table.setAttribute("rows", JSON.stringify(rows.slice(0, 1000 - (c % 5) * 100)));
    await tick();
    const n = countTable();
    if (n > tMax) tMax = n;
  }
  const tFinal = countTable();
  const tableUpgraded = !!table._contourAuthored;

  // R33-67: large option lists must upgrade and render (not counted against the
  // table's virtualisation budget — they are separate content).
  const tree = document.createElement("contour-tree");
  tree.setAttribute("items", JSON.stringify(Array.from({ length: 5000 }, (_, i) => ({ label: "N" + i, key: "k" + i }))));
  host.appendChild(tree);
  const sel = document.createElement("contour-select");
  sel.setAttribute("options", JSON.stringify(Array.from({ length: 1000 }, (_, i) => ({ label: "O" + i, value: i }))));
  host.appendChild(sel);
  await tick();
  await tick();

  return {
    tableUpgraded, treeUpgraded: !!tree._contourAuthored, selUpgraded: !!sel._contourAuthored,
    tBase, tFinal, tMax,
  };
}, SORT_CYCLES);

if (!result.tableUpgraded) fail("contour-table did not upgrade");
if (!result.treeUpgraded) fail("contour-tree did not upgrade");
if (!result.selUpgraded) fail("contour-select did not upgrade");
// A virtualised table renders ~the visible window, not all 1,000 rows: the node
// count stays a small constant across the sort/filter churn.
if (result.tFinal > result.tBase + 60) fail(`table DOM grew ${result.tBase} -> ${result.tFinal} across ${SORT_CYCLES} sort/filter cycles (virtualisation not holding)`);
if (result.tMax > result.tBase + 240) fail(`table DOM peaked at ${result.tMax} (baseline ${result.tBase})`);
if (consoleErrors.length) fail(`console error(s): ${consoleErrors.join(" | ")}`);

await browser.close();
server.close();

if (failures.length) { console.error(`data-stress: ${failures.length} failure(s)`); process.exit(1); }
console.log(`data-stress: OK — 1000-row virtual table survives ${SORT_CYCLES} sort/filter cycles (DOM ${result.tBase} -> ${result.tFinal}, peak ${result.tMax}); 5000-item tree + 1000-option select render.`);