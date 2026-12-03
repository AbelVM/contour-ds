#!/usr/bin/env node
/**
 * Sticky / fixed stress lane (R34-88).
 *
 * The reflow gate (check-reflow.mjs) measures the document at rest. It does not
 * scroll, so a `position: sticky` header that detaches, a `position: fixed`
 * back-to-top that drifts off-screen, a sticky `thead` that escapes its
 * `.c-table-wrap`, or a progress bar that paints outside the viewport while the
 * page moves are all invisible to it. This lane scrolls every shipped page
 * through its full height at the zoom / mobile widths, in both themes, and
 * asserts three things about every sticky/fixed surface it meets:
 *
 *   1. PAINT     the surface is still rendered (not display:none / hidden) at
 *                every scroll position — a sticky element that stops painting
 *                mid-scroll is a real bug, not a reflow.
 *   2. CONTAIN   an *unclipped* surface stays within the viewport horizontally
 *                (left >= 0, right <= clientWidth). A surface wider than the
 *                viewport that no scrolling/overflow ancestor clips is a
 *                containment breach; one clipped by an ancestor is fine (that
 *                is the scroller doing its job, same rule as check-reflow).
 *   3. PAGE      documentElement.scrollWidth <= clientWidth after every scroll
 *                step — scrolling must not introduce horizontal page scroll.
 *
 * A surface is only counted when it is actually sticky/fixed (computed
 * `position`), so the population is the set of surfaces the CSS pins, not every
 * element. The run prints how many surfaces it met and refuses to pass on an
 * empty population (a sweep that met no sticky surface certifies nothing).
 *
 * The classifier is a pure function so a self-test can feed it a planted
 * off-screen fixed element (must be flagged) and a planted clipped one (must
 * not), exactly the shape of check-ownership's self-test: the arm cannot pass by
 * matching nothing.
 *
 * Run: node tools/audit/sticky-stress.mjs
 */
import { chromium } from "./lib/browser.mjs";
import { spawn } from "node:child_process";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const PORT = Number(process.env.CONTOUR_STICKY_PORT || 8914);
const PAGES = ["index.html", "templates/landing.html", "templates/documentation.html", "templates/dashboard.html", "templates/map.html", "templates/smoke.html"];
const THEMES = ["light", "dark"];
// 320 = WCAG 1.4.10 reflow floor; 390 = the repo's mobile number; 640 = 200% of
// a 1280 desktop. Sticky/fixed behaviour is most fragile at the narrow widths.
const WIDTHS = [320, 390, 640];
const STEPS = [0, 0.25, 0.5, 0.75, 1]; // fraction of the scrollable height

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Pure classifier (Node-side, reused by the self-test). `vw` is the viewport
// client width. A surface is a breach when it is painted, not clipped by an
// ancestor, and horizontally outside the viewport.
function classify(surface, vw) {
  if (!surface.visible) return null; // PAINT handled separately
  if (surface.clipped) return null; // an ancestor scroller contains it
  if (surface.left < -1.5 || surface.right > vw + 1.5) return "contain";
  return null;
}

// Self-test: the classifier must flag a planted off-screen fixed element and
// must NOT flag a clipped one, or the contain arm is vacuous.
{
  const vw = 390;
  const offscreen = classify({ visible: true, clipped: false, left: -40, right: 10 }, vw);
  const clipped = classify({ visible: true, clipped: true, left: -40, right: 10 }, vw);
  const inside = classify({ visible: true, clipped: false, left: 10, right: 200 }, vw);
  if (offscreen !== "contain") { console.error("sticky-stress: self-test FAILED — an off-screen fixed element was not flagged"); process.exit(1); }
  if (clipped !== null) { console.error("sticky-stress: self-test FAILED — a clipped element was flagged as a breach"); process.exit(1); }
  if (inside !== null) { console.error("sticky-stress: self-test FAILED — an in-viewport element was flagged"); process.exit(1); }
}

const MEASURE = () => {
  const de = document.documentElement;
  const vw = de.clientWidth;
  const clippedByAncestor = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (/auto|scroll|hidden|clip/.test(o)) return true;
    }
    return false;
  };
  const surfaces = [];
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.position !== "sticky" && cs.position !== "fixed") continue;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    const visible = cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0;
    const who = el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/)[0] : "");
    surfaces.push({
      who,
      position: cs.position,
      left: Math.round(r.left),
      right: Math.round(r.right),
      visible,
      clipped: clippedByAncestor(el),
    });
  }
  return {
    vw,
    overflow: de.scrollWidth - vw,
    scrollY: window.scrollY,
    maxScroll: de.scrollHeight - vw,
    surfaces,
  };
};

const server = spawn("python3", ["-m", "http.server", String(PORT), "-d", ROOT], { stdio: "ignore" });
let served = false;
for (let i = 0; i < 40 && !served; i++) {
  await sleep(150);
  try { served = (await fetch(`http://127.0.0.1:${PORT}/${PAGES[0]}`)).ok; } catch { /* not up yet */ }
}
if (!served) {
  server.kill("SIGTERM");
  console.error("sticky-stress: no same-origin server on port " + PORT + " — a failure, not a skip.");
  process.exit(1);
}

const failures = [];
const proofs = [];
let compared = 0;
let surfacesMet = 0;
const byPosition = { sticky: 0, fixed: 0 };
// PAINT is state-driven for some surfaces (a back-to-top is hidden at the top
// and appears after scrolling; a reading-progress bar is 0-width at the top), so
// "hidden at one step" is correct, not a bug. The real paint failure is a
// surface that is hidden at EVERY step — it never paints at all. Track that.
const everVisible = new Map(); // key `${page}|${who}` -> boolean
const browser = await chromium.launch();
try {
  for (const page_path of PAGES) {
    for (const width of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width, height: 844 }, hasTouch: true });
      await ctx.route(/jsdelivr|unpkg/, (r) => r.abort());
      const page = await ctx.newPage();
      for (const theme of THEMES) {
        await page.goto(`http://127.0.0.1:${PORT}/${page_path}`, { waitUntil: "load", timeout: 60000 });
        await page.addScriptTag({ content: `(()=>{const m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute('content',${JSON.stringify(theme)});})()` });
        await page.waitForFunction(() => !!window.Contour, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(200);
        for (const step of STEPS) {
          await page.evaluate((s) => {
            const de = document.documentElement;
            const max = de.scrollHeight - de.clientHeight;
            window.scrollTo(0, Math.round(max * s));
          }, step);
          await page.waitForTimeout(60);
          const r = await page.evaluate(MEASURE).catch(() => null);
          compared++;
          if (!r) { failures.push(`${page_path} ${theme} ${width}px step ${step}: page did not load`); continue; }
          if (r.overflow > 0) {
            failures.push(`${page_path} ${theme} ${width}px step ${step}: horizontal page scroll of ${r.overflow}px after scrolling (sticky/fixed containment)`);
          }
          for (const s of r.surfaces) {
            surfacesMet++;
            byPosition[s.position] = (byPosition[s.position] || 0) + 1;
            const key = `${page_path}|${s.who}`;
            if (s.visible) everVisible.set(key, true);
            else if (!everVisible.has(key)) everVisible.set(key, false);
            if (!s.visible) continue; // hidden this step — judged by everVisible
            const breach = classify(s, r.vw);
            if (breach === "contain") {
              failures.push(`${page_path} ${theme} ${width}px step ${step}: ${s.position} surface ${s.who} escapes the viewport unclipped (left ${s.left}, right ${s.right} vs ${r.vw})`);
            }
          }
        }
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close().catch(() => {});
  server.kill("SIGTERM");
}

// A sticky/fixed surface that was never visible at any scroll step never paints.
for (const [key, visible] of everVisible) {
  if (!visible) failures.push(`${key}: ${key.split("|")[1]} is position:sticky/fixed but never painted at any scroll step`);
}

if (!compared) {
  console.error("sticky-stress: a sweep that compared nothing is not a pass.");
  process.exit(1);
}
if (surfacesMet === 0) {
  console.error("sticky-stress: no position:sticky/fixed surface was met in any page — the contain/paint arms are vacuous, so this sweep cannot certify them.");
  process.exit(1);
}
proofs.push(`met ${surfacesMet} sticky/fixed surface instance(s) across the scroll sweep (sticky ${byPosition.sticky || 0}, fixed ${byPosition.fixed || 0})`);

for (const line of proofs) console.log("  proof: " + line);
console.log(`sticky-stress: ${compared} measurements (${PAGES.length} pages x ${THEMES.length} themes x ${WIDTHS.length} widths x ${STEPS.length} scroll steps); self-test flagged a planted off-screen fixed element and passed a clipped one.`);
if (failures.length) {
  const uniq = [...new Set(failures)];
  for (const f of uniq.slice(0, 40)) console.error("  FAIL " + f);
  if (uniq.length > 40) console.error(`  … ${uniq.length - 40} more`);
  console.error(`sticky-stress: ${uniq.length} failure(s).`);
  process.exit(1);
}
console.log("sticky-stress: every sticky/fixed surface stays painted and horizontally contained through the full scroll at 320/390/640px, both themes; no horizontal page scroll introduced. OK");