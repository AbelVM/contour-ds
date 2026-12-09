// R35-090: prefers-contrast border growth does not clip content.
//
// `prefers-contrast: more` changes many components to border-width: thick. The
// box is border-box, so the outer geometry is stable, but an `overflow: hidden`
// root can lose 1px of content at every edge, and a focus ring drawn at the
// border can collide. This gate emulates prefers-contrast: more, renders the
// overflow:hidden roots (code, tabs, cards, split view, dense controls) and
// asserts no focusable child is clipped by the thickened border.
//
// Run: node tools/audit/contrast-mode.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const css = readFileSync(`${ROOT}/dist/contour.min.css`, "utf8");

const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const browser = await chromium.launch({ args: ["--no-sandbox"] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.emulateMedia({ contrast: "more" });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
    <div class="c-code"><div class="c-code__head"><span class="c-code__title">x</span><button class="c-btn c-btn--ghost c-btn--sm" id="copy">Copy</button></div><pre><code>y</code></pre></div>
    <div class="c-card" id="card"><div class="c-card__body"><button class="c-btn c-btn--sm" id="cardbtn">B</button></div></div>
    <div class="c-tabs"><div class="c-tabs__list"><button class="c-tabs__tab" id="tab" role="tab">A</button></div></div>
    <div class="c-split-view" id="split"><div class="c-split-view__pane"><button class="c-btn c-btn--sm" id="splitbtn">S</button></div><div class="c-split-view__pane"><p>pane</p></div></div>
    <div class="c-card"><div class="c-card__body"><label class="c-field"><span class="c-field__label">Name</span><input class="c-input" id="dense" /></label></div></div>
  </body></html>`, { waitUntil: "load" });
  await page.waitForTimeout(120);
  const r = await page.evaluate(() => {
    const out = {};
    for (const id of ["copy", "cardbtn", "tab", "splitbtn", "dense"]) {
      const el = document.getElementById(id);
      const root = el.closest(".c-code, .c-card, .c-tabs, .c-split-view");
      const er = el.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      out[id] = { clipped: er.top < rr.top || er.left < rr.left || er.bottom > rr.bottom || er.right > rr.right, root: root.className };
    }
    // R36-013: inset/outward focus rings must not collide with the thickened
    // border — focus the copy button (inside the overflow:hidden code root)
    // and assert its ring extent stays inside the root's padding box.
    const copy = document.getElementById("copy");
    const freeze = document.createElement("style");
    freeze.textContent = "*, *::before, *::after { transition: none !important; animation: none !important; }";
    document.head.appendChild(freeze);
    copy.focus({ preventScroll: true });
    const cs = getComputedStyle(copy);
    const ow = parseFloat(cs.outlineWidth || "0") || 0;
    const off = parseFloat(cs.outlineOffset || "0") || 0;
    const extent = cs.outlineStyle && cs.outlineStyle !== "none" ? off + ow : 0;
    const cr = copy.getBoundingClientRect();
    const root = copy.closest(".c-code");
    const rr = root.getBoundingClientRect();
    const pcs = getComputedStyle(root);
    const bt = parseFloat(pcs.borderTopWidth || "0") || 0;
    const bl = parseFloat(pcs.borderLeftWidth || "0") || 0;
    out.copyRing = {
      extent,
      clipped: cr.top - extent < rr.top + bt || cr.left - extent < rr.left + bl,
    };
    copy.blur();
    freeze.remove();
    return out;
  });
  for (const [id, v] of Object.entries(r)) {
    if (id === "copyRing") continue;
    if (v.clipped) fail(`${id} inside ${v.root} is clipped under prefers-contrast: more`);
    else console.log(`  OK   ${id} inside ${v.root} not clipped`);
  }
  if (r.copyRing?.clipped) fail(`copy button focus ring (extent ${r.copyRing.extent}px) collides with the thickened border of .c-code under prefers-contrast: more`);
  else console.log(`  OK   copy focus ring (extent ${r.copyRing?.extent}px) clears the thickened .c-code border`);
} finally {
  await browser.close();
}

if (failures.length) { console.error(`contrast-mode: ${failures.length} failure(s)`); process.exit(1); }
console.log("contrast-mode: OK — prefers-contrast border growth does not clip focusable content.");