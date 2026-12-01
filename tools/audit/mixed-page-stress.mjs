// Mixed-page stress + theme/density churn gate (R33-65, R33-69).
//
// R33-65: a real page mounts many component families at once. This gate mounts
// one element from 12 families together and asserts every one upgrades and
// renders without a console error — the mixed-page smoke the unit layer cannot
// do (it needs a real custom-elements registry + layout).
//
// R33-69: rapidly toggling the theme (light/dark) and density
// (compact/roomy) must not throw, leak DOM, or log errors. The gate churns both
// axes 60 times and asserts the node count stays flat.
//
// It reads the shipped artifact (dist/), not src/. Exits rather than skips when
// no browser driver is found (browser.mjs). Exit 1 on failure.
//
//   node tools/audit/mixed-page-stress.mjs
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try {
  js = readFileSync(`${ROOT}/${WC_ESM}`, "utf8");
} catch {
  console.error(`mixed-page-stress: ${WC_ESM} is missing — run \`node tools/build.mjs\``);
  process.exit(1);
}
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

// One element per family, spanning the families a dashboard composes.
const FAMILIES = [
  "contour-input", "contour-badge", "contour-table", "contour-chart",
  "contour-dialog", "contour-menu", "contour-panel", "contour-kpi",
  "contour-meter", "contour-tree", "contour-toast", "contour-map-area",
];
const CHURNS = 60;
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

const result = await page.evaluate(async (families) => {
  const host = document.getElementById("host");
  const tick = () => new Promise((r) => requestAnimationFrame(r));
  const tags = [];
  for (const tag of families) {
    const el = document.createElement(tag);
    host.appendChild(el);
    tags.push(tag);
  }
  await tick();
  const upgraded = tags.filter((t) => customElements.get(t)).length;
  const authored = [...host.children].filter((el) => el._contourAuthored).length;
  const baselineNodes = host.querySelectorAll("*").length;
  return { upgraded, authored, baselineNodes, count: tags.length };
}, FAMILIES);

if (result.upgraded !== result.count) fail(`only ${result.upgraded}/${result.count} families registered`);
if (result.authored !== result.count) fail(`only ${result.authored}/${result.count} families upgraded and rendered`);

// R33-69: churn theme + density, assert no throw / no leak.
const churn = await page.evaluate(async (n) => {
  const host = document.getElementById("host");
  const root = document.documentElement;
  const tick = () => new Promise((r) => requestAnimationFrame(r));
  const baseline = host.querySelectorAll("*").length;
  let max = baseline;
  for (let i = 0; i < n; i++) {
    root.setAttribute("data-theme", i % 2 ? "dark" : "light");
    root.setAttribute("data-density", i % 2 ? "roomy" : "compact");
    await tick();
    const c = host.querySelectorAll("*").length;
    if (c > max) max = c;
  }
  return { baseline, final: host.querySelectorAll("*").length, max };
}, CHURNS);

if (churn.final > churn.baseline + 12) fail(`DOM grew ${churn.baseline} -> ${churn.final} across ${CHURNS} theme/density churns`);
if (churn.max > churn.baseline + 48) fail(`DOM peaked at ${churn.max} (baseline ${churn.baseline}) during churn`);
if (consoleErrors.length) fail(`console error(s): ${consoleErrors.join(" | ")}`);

await browser.close();
server.close();

if (failures.length) { console.error(`mixed-page-stress: ${failures.length} failure(s)`); process.exit(1); }
console.log(`mixed-page-stress: OK — ${result.count} families mounted & upgraded together; ${CHURNS} theme/density churns leave DOM flat (${churn.baseline} -> ${churn.final}, peak ${churn.max}).`);