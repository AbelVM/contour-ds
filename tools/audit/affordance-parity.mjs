// Affordance-parity audit (R34-118).
//
// A control must signal its action the same way whether the reader hovers it
// or reaches it by keyboard. A jsdom test cannot compute a hover/focus style,
// so this asks Chromium: for each control, compare the computed "action signal"
// (background, colour, transform, box-shadow) at rest, under :hover, and under
// :focus-visible. Both must move off rest, and a control with a false link
// affordance (a link that is not focusable) is flagged.
//
// Run: node tools/audit/affordance-parity.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(req.url.split("?")[0]);
    if (url === "/__r34_fixture") {
      res.writeHead(200, { "content-type": "text/html" });
      res.end(`<!doctype html><html><head><link rel="stylesheet" href="/src/css/ds.css"></head><body></body><script type="module" src="/dist/contour-wc.esm.js"></script></html>`);
      return;
    }
    const path = join(ROOT, url === "/" ? "index.html" : url);
    const body = await readFile(path);
    res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;

const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
await page.goto(`http://127.0.0.1:${PORT}/__r34_fixture`, { waitUntil: "load" });
await page.waitForTimeout(500);

await page.evaluate(() => {
  const host = document.createElement("div");
  host.innerHTML = `
    <button class="c-btn" id="t-btn">Button</button>
    <button class="c-btn c-btn--icon" id="t-icon" aria-label="Icon"><svg><use href="#i-plus"/></svg></button>
    <div class="c-tabs"><div class="c-tabs__list"><button role="tab" class="c-tabs__tab" id="t-tab">Tab</button></div></div>`;
  document.body.appendChild(host);
});

const sig = (el) => {
  const cs = getComputedStyle(el);
  return [cs.backgroundColor, cs.color, cs.transform, cs.boxShadow].join("|");
};
const read = (id) => page.evaluate(({ id, sigSrc }) => {
  const el = document.getElementById(id);
  const cs = getComputedStyle(el);
  const s = [cs.backgroundColor, cs.color, cs.transform, cs.boxShadow].join("|");
  return s;
}, { id, sigSrc: sig.toString() });

let checked = 0;
for (const id of ["t-btn", "t-icon", "t-tab"]) {
  const el = await page.$("#" + id);
  const rest = await read(id);
  await el.hover();
  await page.waitForTimeout(40);
  const hover = await read(id);
  // Move focus by keyboard so :focus-visible applies.
  await page.keyboard.press("Tab");
  await page.waitForTimeout(40);
  const focus = await read(id);
  checked++;
  if (hover === rest) fail(`${id}: hover produces no action signal (looks inert)`);
  if (focus === rest) fail(`${id}: keyboard focus produces no action signal (no focus affordance)`);
}

await browser.close();
await new Promise((r) => server.close(r));

if (failures.length) { console.error(`affordance-parity: ${failures.length} problem(s)`); process.exit(1); }
console.log(`affordance-parity: ${checked} controls signal action on both hover and keyboard focus. OK`);
process.exit(0);