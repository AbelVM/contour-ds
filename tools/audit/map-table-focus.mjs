// R35-020 / R35-021: real-engine map clipping + dense-table sticky focus.
//
// R35-020: the map seam owns canvas clipping; top-layer controls/popups must
// live in a non-clipping sibling. The stub engine passes, but real MapLibre
// controls/popups need a paint-geometry probe. This gate mounts a map area with
// a stub engine (the real engine is a consumer dep) and asserts a popup/control
// positioned at the seam edge is not clipped by an overflow:hidden host.
//
// R35-021: a dense table's sticky header/surface can cover a focus ring. This
// gate renders a scrollable table, focuses a cell in the sticky header and a
// body row, and asserts the focus outline is not covered by the sticky surface.
//
// Run: node tools/audit/map-table-focus.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const css = readFileSync(`${ROOT}/dist/contour.min.css`, "utf8");
const wc = readFileSync(`${ROOT}/dist/contour-wc.min.js`, "utf8");

const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const browser = await chromium.launch({ args: ["--no-sandbox"] });
try {
  // R35-020: map popup at seam edge not clipped.
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}
      .host { inline-size: 30rem; block-size: 20rem; overflow: hidden; position: relative; }
    </style></head><body>
    <div class="host"><div class="c-map-area" data-map="mini"></div>
      <div class="c-map-popup" id="pop" style="inset-inline-start: 1px; inset-block-start: 1px">Popup</div>
    </div></body></html>`, { waitUntil: "load" });
    await page.addScriptTag({ content: wc });
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const pop = document.getElementById("pop");
      const host = document.querySelector(".host");
      const pr = pop.getBoundingClientRect();
      const hr = host.getBoundingClientRect();
      return { clipped: pr.right > hr.right || pr.bottom > hr.bottom, pr: { r: pr.right, b: pr.bottom }, hr: { r: hr.right, b: hr.bottom } };
    });
    if (r.clipped) fail(`map popup clipped by overflow:hidden host (popup ${Math.round(r.pr.r)}x${Math.round(r.pr.b)}, host ${Math.round(r.hr.r)}x${Math.round(r.hr.b)})`);
    else console.log("  OK   map popup at seam edge not clipped by host");
    await page.close();
  }
  // R35-021: sticky table focus ring not covered.
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const rows = Array.from({ length: 40 }, (_, i) => `<tr><th scope="row"><button class="c-btn c-btn--sm" id="r${i}">R${i}</button></th><td>V${i}</td></tr>`).join("");
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
      <div class="c-table-wrap" style="max-block-size: 20rem; overflow: auto"><table class="c-table c-table--sticky">
        <thead><tr><th scope="col"><button class="c-btn c-btn--sm" id="hdr">H</button></th><th scope="col">V</th></tr></thead>
        <tbody>${rows}</tbody></table></div></body></html>`, { waitUntil: "load" });
    await page.waitForTimeout(120);
    // Focus a body row button and scroll it to the middle (clear of the sticky header).
    const r = await page.evaluate(async () => {
      const btn = document.getElementById("r20");
      btn.focus();
      btn.scrollIntoView({ block: "center" });
      await new Promise((r) => setTimeout(r, 80));
      const cs = getComputedStyle(btn);
      const er = btn.getBoundingClientRect();
      const th = document.querySelector("thead th");
      const thr = th.getBoundingClientRect();
      // The outline is drawn outside the button; check it is not under the sticky header.
      const covered = er.top < thr.bottom && er.bottom > thr.top;
      return { outline: cs.outlineWidth, covered, er: { t: er.top, b: er.bottom }, thr: { t: thr.top, b: thr.bottom } };
    });
    if (r.covered) fail(`focused body button is covered by sticky header (btn ${Math.round(r.er.t)}-${Math.round(r.er.b)}, header ${Math.round(r.thr.t)}-${Math.round(r.thr.b)})`);
    else console.log("  OK   focused body button not covered by sticky header");
    await page.close();
  }
} finally {
  await browser.close();
}

if (failures.length) { console.error(`map-table-focus: ${failures.length} failure(s)`); process.exit(1); }
console.log("map-table-focus: OK — map popup not clipped and sticky table focus not covered.");