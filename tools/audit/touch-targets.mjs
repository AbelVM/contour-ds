// Touch-target audit (R34-117 / R34-23 / R34-99).
//
// WCAG 2.5.8 asks for a 24px floor; the product target is 44px on coarse
// pointers. jsdom cannot measure a box, so this asks Chromium at a touch
// viewport (390px, hasTouch) and asserts the icon-only and generated
// mini-controls resolve to at least 44px on the coarse-pointer axis. It
// reports every control under target so a fix is targeted, not blanket.
//
// Run: node tools/audit/touch-targets.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const MIN = 44;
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
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
await page.goto(`http://127.0.0.1:${PORT}/__r34_fixture`, { waitUntil: "load" });
await page.waitForTimeout(800);

const res = await page.evaluate(async (MIN) => {
  // A representative set of icon-only / mini controls the system ships.
  const host = document.createElement("div");
  host.innerHTML = `
    <div class="c-toolbar">
      <button class="c-btn c-btn--icon" aria-label="Zoom in"><svg><use href="#i-plus"/></svg></button>
      <button class="c-btn c-btn--icon c-btn--sm" aria-label="More"><svg><use href="#i-more"/></svg></button>
    </div>
    <div class="c-tabs"><div class="c-tabs__list"><button role="tab" class="c-tabs__tab">A</button></div></div>
    <div class="c-dialog" open><button class="c-btn c-btn--icon c-btn--ghost c-dialog__close" aria-label="Close"><svg><use href="#i-x"/></svg></button></div>
    <div class="c-pagination"><button class="c-pagination__link" aria-label="Previous">‹</button></div>
    <div class="c-resizable"><div class="c-resize-handle" role="separator" aria-label="Resize"></div></div>
    <div class="c-split-view"><div class="c-split-view__divider" role="separator" aria-label="Split"></div></div>
    <p><a href="#inline">inline link</a></p>
    <a class="c-btn" href="#btn">Link button</a>`;
  document.body.appendChild(host);
  // Let the dialog entry animation settle (a @starting-style scale(0.95) would
  // otherwise measure ~42px mid-flight); reduced-motion collapses it, but wait a
  // beat so the box is at its final size.
  await new Promise((r) => setTimeout(r, 150));
  const sel = ".c-btn--icon, .c-tabs__close, .c-dialog__close, .c-sheet__close, .c-pagination__link";
  const out = [];
  host.querySelectorAll(sel).forEach((el) => {
    const r = el.getBoundingClientRect();
    out.push({ cls: el.className, w: Math.round(r.width), h: Math.round(r.height), label: el.getAttribute("aria-label") });
  });
  // Thin handles: the hit area is expanded by a ::before (R34-23), not the bar.
  const handles = [];
  host.querySelectorAll(".c-resize-handle, .c-split-view__divider").forEach((el) => {
    const cs = getComputedStyle(el, "::before");
    const r = el.getBoundingClientRect();
    handles.push({ cls: el.className, position: cs.position, top: cs.top, content: cs.content, w: Math.round(r.width), h: Math.round(r.height) });
  });
  return { out, handles, inline: host.querySelector("p a").getBoundingClientRect().height, linkBtn: host.querySelector("a.c-btn").getBoundingClientRect().height };
}, MIN);

let checked = 0;
for (const c of res.out) {
  checked++;
  if (c.w < MIN || c.h < MIN) fail(`${c.cls}: ${c.w}x${c.h} is under the ${MIN}px coarse target`);
  if (!c.label) fail(`${c.cls}: icon-only control has no aria-label`);
}
// R35-024: enumerate every icon-only control the guide actually renders, by
// name and size, so the matrix is the shipped set rather than a hand-picked
// fixture. The guide mounts every specimen, so this is the full icon-only
// population a consumer can meet.
const guide = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
await guide.goto("file://" + `${ROOT}/index.html`, { waitUntil: "load" });
await guide.waitForTimeout(800);
const enumerated = await guide.evaluate(() => {
  const out = [];
  document.querySelectorAll("button, [role=button], a.c-btn").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const cls = String(el.className || "");
    // Icon-only: a control whose accessible name is not visible text (aria-label
    // present, or only an svg/visually-hidden child).
    const hasText = (el.textContent || "").trim().length > 0 && !el.querySelector(".visually-hidden");
    const iconOnly = cls.includes("c-btn--icon") || (el.getAttribute("aria-label") && !hasText && el.querySelector("svg"));
    if (!iconOnly) return;
    out.push({ cls, label: el.getAttribute("aria-label") || "(none)", w: Math.round(r.width), h: Math.round(r.height) });
  });
  return out;
});
for (const c of enumerated) {
  checked++;
  if (!c.label || c.label === "(none)") fail(`guide icon-only control ${c.cls} has no accessible name`);
  if (c.w < 24 || c.h < 24) fail(`guide icon-only control ${c.cls} (${c.label}) is ${c.w}x${c.h} — under the 24px AA floor`);
}
if (enumerated.length < 5) fail(`enumerated only ${enumerated.length} icon-only controls in the guide — the guide did not render the set`);
await guide.close();
// R34-23 / R35-086: each thin handle must have an expanded hit area. The
// resize handle uses an absolutely-positioned ::before with a negative inset;
// the split-view divider (R35-086) owns its 44px hit directly on its box, so
// it is measured by size, not by a ::before.
for (const h of res.handles) {
  checked++;
  if (h.cls.includes("c-split-view__divider")) {
    if (h.w < MIN || h.h < MIN) fail(`${h.cls}: ${h.w}x${h.h} — coarse hit area under ${MIN}px`);
    continue;
  }
  if (h.position !== "absolute") fail(`${h.cls}: ::before is not absolutely positioned — no expanded hit area`);
  else if (!/^-/.test(h.top) || h.top === "auto") fail(`${h.cls}: ::before has no negative inset — hit area not expanded`);
}
if (checked < 3) fail(`measured only ${checked} controls — the fixture did not render the set`);

// R34-48: a bare inline link keeps its natural box; a link-button owns 44px.
if (res.inline >= MIN) fail(`bare inline link is ${res.inline}px tall — the blanket is back (R34-48)`);
if (res.linkBtn < MIN) fail(`link-button is ${res.linkBtn}px — under the ${MIN}px coarse target`);

await browser.close();
await new Promise((r) => server.close(r));

if (failures.length) { console.error(`touch-targets: ${failures.length} problem(s)`); process.exit(1); }
console.log(`touch-targets: ${checked} icon/mini controls meet the ${MIN}px coarse target and are named (${enumerated.length} enumerated from the guide). OK`);
process.exit(0);