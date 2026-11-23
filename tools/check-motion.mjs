#!/usr/bin/env node
/**
 * The motion contract (C-27).
 *
 * WCAG 2.2.2 is Level A: moving, blinking or auto-updating content that starts
 * on its own and lasts more than five seconds needs a mechanism to pause, stop
 * or hide it. `prefers-reduced-motion` is an operating-system setting, so it is
 * not that mechanism — a reader cannot use it for one thing on one page, and
 * most readers have never opened it.
 *
 * So this gate holds two things true at once, because either alone is the
 * failure this repository keeps measuring:
 *
 *   the MECHANISM exists in src/css    — a declaration no control drives paints
 *                                        nothing a reader can reach
 *   a CONTROL ships on a page          — a control whose attribute no rule
 *                                        reads is a button that does nothing
 *
 * The list of infinite animations comes from `tools/lib/inventory.mjs`, the same
 * parser the census and the stamp use. A gate that re-derives it with its own
 * regex publishes a second number for the same thing, and the two drift.
 *
 * Run: node tools/check-motion.mjs
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { inventory, blocks } from "./lib/inventory.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const read = (...p) => readFileSync(join(ROOT, ...p), "utf8");

const errors = [];
const inv = inventory();
const infinite = inv.hygiene.infiniteAnimations;

// Finding nothing is not a pass. An animation renamed out of the parser's
// reach, or a refactor that moves motion into another file, would leave this
// gate green while the page still blinks at the reader.
if (!infinite.length) {
  console.error("check-motion: FAIL — inventory() reports no infinite animation, so the contract measured nothing");
  process.exit(1);
}

const cssSource = inv.cssBytes
  ? Object.keys(inv.cssBytes).map((f) => read("src/css", f)).join("\n")
  : "";

const hasPause = /\[data-motion=["']?paused["']?\][^{}]*\{[^{}]*animation-play-state:\s*paused/.test(cssSource);
const hasRunning = /\[data-motion=["']?running["']?\][^{}]*\{[^{}]*animation-play-state:\s*running/.test(cssSource);
// The infinite motion in this system lives on ::after — the live dot's pulse,
// the skeleton's sweep, a loading button's ring. A mechanism that selects only
// the element pauses nothing a reader can see.
const reachesPseudo = /\[data-motion=["']?paused["']?\][^{}]*::after/.test(cssSource);

if (!hasPause) errors.push('no `[data-motion="paused"]` rule setting animation-play-state in src/css');
if (!hasRunning) errors.push('no `[data-motion="running"]` rule setting animation-play-state in src/css');
if (!reachesPseudo) errors.push('[data-motion] does not reach ::before/::after, where the infinite motion actually lives');

// The producer on one side, the control on the other. `data-motion-scope` names
// the element the attribute is written to, so a page can pause one live region
// rather than the whole document.
const js = read("src/js/ds.js");
if (!/\[data-motion-toggle\]/.test(js)) errors.push("src/js/ds.js has no [data-motion-toggle] producer");

const pages = [
  ["index.html", read("index.html")],
  ["templates/dashboard.html", read("templates/dashboard.html")],
];
const withControl = pages.filter(([, html]) => /data-motion-toggle|data-freshness-control/.test(html)).map(([n]) => n);
if (!withControl.length) {
  errors.push("no shipped page carries a motion control — the mechanism exists but no reader can reach it");
}

// 2.2.2 speaks of content that lasts more than five seconds. An animation with
// no resolvable duration is a claim about the page that cannot be checked, so
// it fails rather than being skipped.
for (const a of infinite) {
  const dur = a.duration || "";
  const ms = dur.match(/^var\(--dur-([a-z-]+)\)$/);
  let seconds = null;
  if (ms) {
    const token = inv.tokens.census[`--dur-${ms[1]}`];
    if (!token) {
      errors.push(`${a.selector}: duration var(--dur-${ms[1]}) is not a declared token`);
      continue;
    }
    seconds = parseDuration(token.value);
  } else {
    seconds = parseDuration(dur);
  }
  if (seconds === null) {
    errors.push(`${a.selector} (${a.file}): infinite animation with no readable duration — cannot judge 2.2.2`);
    continue;
  }
  if (seconds > 5) {
    errors.push(`${a.selector} (${a.file}): one cycle is ${seconds}s; 2.2.2 covers content moving more than 5s`);
  }
}

function parseDuration(value) {
  const m = /^\s*([\d.]+)(ms|s)\s*$/.exec(value || "");
  if (!m) return null;
  return m[2] === "ms" ? Number(m[1]) / 1000 : Number(m[1]);
}

// -- The guide's own stylesheet (R26-63) -----------------------------------
// check-motion used to inventory src/css only, so the guide's own infinite
// motion — the hero sonar (5.5s), the chart-paper drift (120s), the easing dots
// (2.4s) in assets/css/docs.css — was invisible to the contract, and the §05
// toggle (scoped to a demo region) paused none of it. The guide is a shipped
// page too: its infinite motion needs a reader-reachable pause exactly as the
// system's does. So the same contract is held over docs.css here.
//
// Two differences from the src/css loop above, both deliberate:
//   * the >5s-cycle error is NOT applied. Guide chrome legitimately runs long
//     cycles (a 120s drift); 2.2.2 asks that the motion be PAUSABLE, not that
//     its cycle be short. The src/css micro-loop ratchet stays as it was.
//   * pausability is proven by the page-wide producer: the pause mechanism is
//     the `[data-motion="paused"] *` descendant rule (asserted above), and the
//     toggle must put the attribute on the document ROOT so it reaches chrome
//     that lives outside any demo scope. A toggle confined to data-motion-scope
//     would satisfy the mechanism check yet pause none of these.
const docsCssPath = "assets/css/docs.css";
const docsCss = read(docsCssPath);
const docsInfinite = [];
for (const b of blocks(docsCss)) {
  for (const stmt of b.body.split(";")) {
    const decl = stmt.trim();
    if (/^animation\s*:/.test(decl) && /\binfinite\b/.test(decl)) {
      docsInfinite.push({
        selector: b.selector,
        decl,
        duration: (decl.match(/var\(--dur-[a-z-]+\)|\b\d+(\.\d+)?m?s\b/) || [""])[0],
      });
    }
  }
}
if (!docsInfinite.length) {
  errors.push(`${docsCssPath}: no infinite animation found — the guide-stylesheet sweep measured nothing (a rename or move out of the parser's reach must not read as a pass)`);
}
for (const a of docsInfinite) {
  if (parseDuration(a.duration) === null) {
    errors.push(`${a.selector} (${docsCssPath}): infinite animation with no readable duration — cannot judge 2.2.2`);
  }
}
// The producer must be page-wide. Slice the motion-toggle producer and require
// the document root as an unconditional target (`[document.documentElement…`),
// which a scope-confined toggle (`… || document.documentElement`) never writes.
const motionProducer = js.slice(js.indexOf('[data-motion-toggle]'));
const pageWide = /\[\s*document\.documentElement/.test(motionProducer.slice(0, 1200));
if (!pageWide) {
  errors.push("src/js/ds.js [data-motion-toggle] does not target the document root unconditionally — the guide's own infinite motion outside any demo scope stays unpausable");
}

// README also publishes the calm half of the contract: "prefers-reduced-motion:
// reduce collapses every transition". That sentence needs an owner too, or this
// gate enforces the pause while the collapse is unenforced.
//
// Comments are prose: a reduced-motion rule written only in a comment is not a
// rule, so they come out first.
const uncomment = (t) => t.replace(/\/\*[\s\S]*?\*\//g, " ");

// The block is extracted by counting braces, not by a lazy `\}`. The reduce
// block in base.css nests two rules inside itself, so a lazy match stops at the
// first inner close and reads a body that contains neither assertion — which is
// how a gate ends up passing a file it never actually looked at.
function mediaBody(text, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") {
      depth--;
      if (depth === 0) return text.slice(openIdx + 1, i);
    }
  }
  return null;
}

const reduceBlocks = [];
for (const f of Object.keys(inv.cssBytes)) {
  const css = uncomment(read("src/css", f));
  const re = /@media[^{}]*prefers-reduced-motion[^{}]*\{/g;
  let m;
  while ((m = re.exec(css))) {
    const body = mediaBody(css, m.index + m[0].length - 1);
    if (body === null) {
      errors.push(`src/css/${f}: an unclosed @media (prefers-reduced-motion) block — depth never returned to zero`);
      continue;
    }
    reduceBlocks.push({ file: `src/css/${f}`, body });
  }
}
if (!reduceBlocks.length) {
  errors.push("no @media (prefers-reduced-motion: reduce) block in src/css — README says the media query collapses motion");
} else {
  const joined = reduceBlocks.map((b) => b.body).join("\n");
  if (!/animation-iteration-count\s*:/.test(joined)) {
    errors.push("the reduced-motion block does not cap animation-iteration-count — an infinite animation survives a 'reduce' reader");
  }
  if (!/transition-duration\s*:/.test(joined)) {
    errors.push("the reduced-motion block does not collapse transition-duration, as the README claims");
  }
}

if (errors.length) {
  console.error("check-motion: FAIL");
  errors.forEach((e) => console.error("  " + e));
  process.exit(1);
}
console.log(
  `check-motion: OK — ${infinite.length} system + ${docsInfinite.length} guide infinite animation(s) matched, all pausable by a page-wide [data-motion]; ` +
    `control shipped on ${withControl.join(", ")}.`,
);
