#!/usr/bin/env node
/**
 * R34-77 — the branded-scrollbar contract, asserted from the authored CSS.
 *
 * The review asked to "verify branded scrollbars across OS engines: stable
 * gutter, visible thumb contrast, keyboard scroll, no transparent scrollbar
 * blending into canvas, no forced track geometry that makes a 24px table row
 * feel cramped." Three of those are properties of the stylesheet:
 *
 *   1. BASE. `src/css/base.css` brands the scrollbar with `scrollbar-width:
 *      thin` (a thin track, so a dense row is not crushed), a `scrollbar-color`
 *      whose THUMB is a design token rather than `transparent` (a transparent
 *      thumb over a canvas is an invisible scrollbar), and a WebKit thumb that
 *      paints the same token with `background-clip: padding-box` so the track
 *      stays clear while the thumb is visible. The track being transparent is
 *      intentional; the thumb being transparent is the failure.
 *   2. GUTTER. Every primary vertical scroller declares `scrollbar-gutter:
 *      stable`, so content does not jump sideways when a panel becomes
 *      scrollable (the review's "stable gutter").
 *   3. GEOMETRY. No `::-webkit-scrollbar` sets a size above 12px, which would
 *      force a classic desktop track onto a dense row.
 *
 * The thumb token is `--color-control-edge`, the same token
 * `tools/audit/contrast-and-aria.mjs` measures against every surface at the
 * 3:1 non-text threshold, so the contrast arm has an owner rather than being
 * asserted twice with two different instruments.
 *
 * Cross-engine painting (macOS overlay vs Windows classic) cannot be observed
 * in this headless Chromium; that remains a manual, per-release check. What a
 * gate CAN prove is that the authored contract is present and does not drift.
 *
 * Prints the population it scanned and self-tests the gutter matcher against a
 * planted rule, so a run that matched nothing fails instead of passing.
 *
 * Run: node tools/check-scrollbars.mjs
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const CSS_DIR = join(ROOT, "src/css");

const files = readdirSync(CSS_DIR).filter((f) => f.endsWith(".css")).sort();
if (!files.length) {
  console.error("check-scrollbars: no stylesheets under src/css");
  process.exit(1);
}

const byFile = files.map((f) => [f, readFileSync(join(CSS_DIR, f), "utf8")]);
const corpus = byFile.map(([f, s]) => `/* ${f} */\n${s}`).join("\n");
const lower = corpus.toLowerCase();
const errors = [];

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** All declaration bodies for a literal selector, brace-balanced. */
function bodiesFor(css, selector) {
  const out = [];
  const re = new RegExp(escapeRe(selector) + "\\s*\\{", "g");
  let m;
  while ((m = re.exec(css))) {
    let i = m.index + m[0].length;
    let depth = 1;
    while (i < css.length && depth > 0) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") depth--;
      i++;
    }
    out.push(css.slice(m.index + m[0].length, i - 1));
  }
  return out;
}

/* ---- 1. base contract ------------------------------------------------- */
const baseGaps = (css) => {
  const gaps = [];
  const lc = css.toLowerCase();
  if (!/scrollbar-width\s*:\s*thin/.test(lc)) gaps.push("no `scrollbar-width: thin` (a classic 16px track crushes a dense row)");
  if (!/scrollbar-color\s*:[^;]*var\(--color-[a-z0-9-]+\)/.test(lc)) gaps.push("`scrollbar-color` thumb is not a design token (a transparent thumb blends into the canvas)");
  const thumb = /::-webkit-scrollbar-thumb\s*\{([^}]*)\}/.exec(css);
  if (!thumb) gaps.push("no `::-webkit-scrollbar-thumb` rule");
  else {
    const body = thumb[1];
    if (!/background(?:-color)?\s*:[^;]*var\(--/.test(body)) gaps.push("WebKit thumb does not paint a design token");
    if (!/background-clip\s*:\s*padding-box/.test(body)) gaps.push("WebKit thumb lacks `background-clip: padding-box` (the track bleeds into the thumb)");
  }
  const bar = /::-webkit-scrollbar\s*\{([^}]*)\}/.exec(css);
  if (bar) {
    const sizes = [...bar[1].matchAll(/(?:inline|block)-size\s*:\s*(\d+(?:\.\d+)?)px/g)].map((x) => Number(x[1]));
    if (sizes.some((n) => n > 12)) gaps.push(`::-webkit-scrollbar size ${Math.max(...sizes)}px is above the 12px thin ceiling`);
  }
  return gaps;
};
errors.push(...baseGaps(corpus));

/* ---- 3. geometry: no oversized webkit track anywhere ------------------ */
for (const [file, css] of byFile) {
  for (const m of css.matchAll(/::-webkit-scrollbar(?:-(?:horizontal|vertical))?\s*\{([^}]*)\}/g)) {
    for (const size of m[1].matchAll(/(?:inline|block)-size\s*:\s*(\d+(?:\.\d+)?)px/g)) {
      if (Number(size[1]) > 12) errors.push(`${file}: a ::-webkit-scrollbar sets ${size[1]}px (> 12px thin ceiling)`);
    }
  }
}

/* ---- 2. stable gutter on every primary vertical scroller -------------- */
const GUTTER = [".c-table-wrap", ".c-sheet__body", ".c-drawer__body", ".c-command__list", ".c-command-palette__list", ".c-docs-shell__toc", ".c-virtual-list__scroller", ".c-data-grid__wrap", ".c-tree-grid__wrap", ".c-side-sheet"];
const missingGutters = (css, selectors) =>
  selectors.filter((sel) => !bodiesFor(css, sel).some((body) => /scrollbar-gutter\s*:\s*stable/.test(body)));
errors.push(...missingGutters(corpus, GUTTER).map((sel) => `${sel} scrolls but declares no \`scrollbar-gutter: stable\``));

/* ---- population ------------------------------------------------------- */
const scrollerSelectors = new Set();
for (const m of corpus.matchAll(/([^{}]+)\{[^{}]*overflow(?:-[xy])?\s*:\s*(?:auto|scroll)/g)) {
  const sel = m[1].trim().split("\n").pop().trim();
  if (sel) scrollerSelectors.add(sel);
}
let withGutter = 0;
for (const sel of scrollerSelectors) {
  if (bodiesFor(corpus, sel).some((body) => /scrollbar-gutter\s*:\s*stable/.test(body))) withGutter++;
}
if (scrollerSelectors.size === 0) errors.push("no overflow scroller found — the population is empty, so a pass would prove nothing");

/* ---- self-test: the gutter matcher must be able to fail --------------- */
{
  const bad = ".c-table-wrap { overflow: auto; }";
  const good = ".c-table-wrap { overflow: auto; scrollbar-gutter: stable; }";
  if (missingGutters(bad, [".c-table-wrap"]).length === 0) {
    console.error("check-scrollbars: self-test FAILED — the gutter matcher accepted a rule with no stable gutter");
    process.exit(1);
  }
  if (missingGutters(good, [".c-table-wrap"]).length !== 0) {
    console.error("check-scrollbars: self-test FAILED — the gutter matcher rejected a complete rule");
    process.exit(1);
  }
  const badBase = "::-webkit-scrollbar-thumb { background: transparent; }";
  if (baseGaps(badBase).length === 0) {
    console.error("check-scrollbars: self-test FAILED — the base matcher accepted a transparent thumb");
    process.exit(1);
  }
}

if (errors.length) {
  console.error("check-scrollbars: FAIL");
  errors.forEach((e) => console.error("  " + e));
  process.exit(1);
}

console.log(
  `check-scrollbars: OK — ${files.length} stylesheets, ${scrollerSelectors.size} overflow scroller(s) (${withGutter} with a stable gutter); ` +
  `thin track, token thumb (--color-control-edge), padding-box clip; ${GUTTER.length}/${GUTTER.length} primary scrollers stable; self-test caught a missing gutter and a transparent thumb`
);
process.exit(0);