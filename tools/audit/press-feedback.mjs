// Press-feedback audit (R34-119).
//
// The press model is one gesture: a control moves down 1px on :active. A jsdom
// test cannot see a transform, so this asks Chromium at a fine pointer, presses
// each control with the mouse, and asserts the computed transform is a 1px
// translateY (not none). It covers a button, an icon button, a check, a switch,
// a tab and a segmented option — the small controls the matrix names.
//
// Run: node tools/audit/press-feedback.mjs   (exit 1 on failure)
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
await page.waitForTimeout(600);

const controls = await page.evaluate(() => {
  const host = document.createElement("div");
  host.innerHTML = `
    <button class="c-btn" data-press>Button</button>
    <button class="c-btn c-btn--icon" aria-label="Icon" data-press><svg><use href="#i-plus"/></svg></button>
    <label class="c-check" data-press><input class="c-check__input" type="checkbox"></label>
    <label class="c-switch" data-press><input class="c-switch__input" type="checkbox"></label>
    <div class="c-tabs"><div class="c-tabs__list"><button role="tab" class="c-tabs__tab" data-press>Tab</button></div></div>
    <div class="c-segmented"><button class="c-segmented__option" data-press>One</button></div>`;
  document.body.appendChild(host);
  return host.querySelectorAll("[data-press]").length;
});

// Press each control and read its transform while the mouse is down.
const targets = await page.$$("[data-press]");
let checked = 0;
for (const el of targets) {
  const box = await el.boundingBox();
  if (!box) continue;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  // R35: 30ms was too short under load — the :active pseudo had not been
  // applied when the transform was read. 80ms survives a busy machine.
  await page.waitForTimeout(80);
  const t = await el.evaluate((n) => getComputedStyle(n).transform);
  const cls = await el.evaluate((n) => n.className || n.tagName.toLowerCase());
  await page.mouse.up();
  checked++;
  const m = /matrix\(([^)]+)\)/.exec(t);
  const ty = m ? Number(m[1].split(",")[5]) : 0;
  if (ty !== 1) fail(`<${cls}>: active transform is "${t}", expected translateY(1px)`);
}
if (checked < 4) fail(`pressed only ${checked} controls — the fixture did not render the set`);

await browser.close();
await new Promise((r) => server.close(r));

if (failures.length) { console.error(`press-feedback: ${failures.length} problem(s)`); process.exit(1); }
console.log(`press-feedback: ${checked} controls press down 1px on :active. OK`);
process.exit(0);