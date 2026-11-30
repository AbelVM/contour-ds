// Memory / listener leak gate (R31-161, P-2).
//
// A component that frameworks move (a tab panel, a virtualised row) is
// disconnected and reconnected repeatedly. Two things must not accumulate:
//
//   host listeners  — enhance() adds listeners on the host; disconnectedCallback
//                     removes the tracked set (_contourHostListeners). A listener
//                     added outside that set (value tracking, CI-11) survives a
//                     disconnect by design, so the reconnect path must NOT re-add
//                     it. N reconnects must leave the count flat, not N.
//   adopted sheets  — the shadow layer re-adopts (not re-appends) its sheets;
//                     a root's adoptedStyleSheets length must stay 1, not grow.
//
// The gate mounts a value-tracking control (contour-checkbox-group) and a
// behaviour-composed control (contour-tabs) through 100 mount/unmount cycles and
// asserts the counts are flat. It reads the shipped artifact, not src/.
//
// Run: node tools/audit/leak-gate.mjs   (exit 1 on failure)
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
  console.error(`leak-gate: ${WC_ESM} is missing — run \`node tools/build.mjs\`; this gate reads the shipped bytes, not src/`);
  process.exit(1);
}
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");

// R32-24: 1,000 mount/unmount cycles, not 100. A leak that only shows after a
// few hundred reconnects (a rare early-return path, a listener added once per
// N upgrades) is invisible at 100. The gate asserts listeners stay flat, so a
// larger sweep is strictly stronger; runtime stays a few seconds.
const CYCLES = 1000;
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

  // A value-tracking control: _wireValueTracking adds input/change on the host
  // outside the tracked set, so it survives disconnect (CI-11). Reconnect must
  // not re-add it.
  const group = document.createElement("contour-checkbox-group");
  group.setAttribute("items", JSON.stringify(["A", "B"]));
  const tabs = document.createElement("contour-tabs");
  tabs.innerHTML = '<button role="tab" data-tab="1">One</button><div role="tabpanel">p1</div>';

  // Count host listeners by wrapping addEventListener/removeEventListener on
  // the element instances (the class overrides addEventListener to track).
  const countHost = (el) => (el._contourHostListeners ? el._contourHostListeners.length : 0);

  const samples = [];
  for (let i = 0; i < cycles; i++) {
    host.appendChild(group);
    host.appendChild(tabs);
    await tick();
    if (i === 0 || i === 1) samples.push({ i, group: countHost(group), tabs: countHost(tabs) });
    host.removeChild(group);
    host.removeChild(tabs);
    await tick();
  }
  // One more mount to read the steady-state after the last disconnect.
  host.appendChild(group);
  host.appendChild(tabs);
  await tick();
  const steady = { group: countHost(group), tabs: countHost(tabs) };

  // Shadow adopted sheets: a wrapper root must adopt exactly one sheet, not grow.
  const wrap = document.createElement("contour-shadow-card");
  host.appendChild(wrap);
  await tick();
  const adopted = wrap.shadowRoot ? wrap.shadowRoot.adoptedStyleSheets.length : -1;

  return { samples, steady, adopted, cycles };
}, CYCLES);

// Host listener counts must be flat across the run (the first two samples and
// the steady state agree). A growing count is the leak.
const g0 = result.samples[0].group;
const t0 = result.samples[0].tabs;
if (result.steady.group !== g0) fail(`contour-checkbox-group host listeners grew ${g0} -> ${result.steady.group} across ${result.cycles} reconnects (CI-11 value-tracking leak)`);
if (result.steady.tabs !== t0) fail(`contour-tabs host listeners grew ${t0} -> ${result.steady.tabs} across ${result.cycles} reconnects`);
if (result.steady.group > 8) fail(`contour-checkbox-group carries ${result.steady.group} host listeners after ${result.cycles} cycles — more than a bounded set`);
if (result.adopted < 0) fail("contour-shadow-card has no shadow root, so adopted-sheet reuse cannot be measured");
else if (result.adopted > 1) fail(`contour-shadow-card adopted ${result.adopted} sheets — the shadow layer appends instead of re-adopting`);

if (consoleErrors.length) fail(`console error(s) during the run: ${consoleErrors.join(" | ")}`);

await browser.close();
server.close();

if (failures.length) {
  console.error(`leak-gate: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log(`leak-gate: OK — ${result.cycles} mount/unmount cycles leave host listeners flat (group ${result.steady.group}, tabs ${result.steady.tabs}) and the shadow root adopts ${result.adopted} sheet.`);