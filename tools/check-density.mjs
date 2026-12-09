#!/usr/bin/env node
/**
 * Density coverage ratchet (R31-010, decision §6.3).
 *
 * Density is applied by hand ~976 times (`calc(var(--space-*) * var(--density))`)
 * and skipped ~298 times. The full fix — re-declare the space scale under
 * `[data-density]` and remove the hand multiplications — is staged (R31-010).
 * This gate is step 3: it ratchets the hand-multiplication count so it cannot
 * grow, and reports the current coverage. A new block that forgets the density
 * factor on a space token is a drift the gate names; a new hand multiplication
 * is a drift the ratchet blocks.
 *
 * It is a ratchet, not a wall: the floor is the count recorded when the gate
 * landed, and the task is to lower it as the migration proceeds.
 */
import { readFileSync, readdirSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const CSS_DIR = `${ROOT}/src/css`;

const files = readdirSync(CSS_DIR).filter((f) => f.endsWith(".css"));
let handMult = 0;
let spaceUses = 0;
const perFile = {};

// R36-017: an interactive control sized by `token * var(--density)` with no
// max() floor can shrink under the 24px WCAG 2.5.8 minimum at compact
// density (0.72). The enumerated controls are measured by touch-targets,
// but the pattern must not recur in new components. Flag inline-size /
// block-size declarations (not min-*, which cannot shrink below content
// and are the sanctioned floor mechanism) on interactive selectors whose
// value multiplies by --density without a max() guard.
const INTERACTIVE = /(btn|button|input|select|textarea|__tab|option|switch|check|radio|menu__item|toolbar|fab|chip|pill|segmented|slider|thumb|toggle)/i;
function densityFloorHits(css, file) {
  const hits = [];
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = ruleRe.exec(clean)) !== null) {
    const sel = m[1].trim();
    // Glyph sizing inside a floored control is not a target-size risk.
    if (/(^|[\s>+~])svg($|[\s>+~.,:#\[])/.test(sel)) continue;
    // Pseudo-element marks (check ticks, radio dots) are decoration inside
    // the floored control box, not targets themselves.
    if (/::(before|after)/.test(sel)) continue;
    if (!INTERACTIVE.test(sel)) continue;
    for (const decl of m[2].split(";")) {
      const dm = decl.match(/^\s*(inline-size|block-size)\s*:\s*(.+)$/);
      if (!dm) continue;
      if (/var\(--density/.test(dm[2]) && !/max\(/.test(dm[2])) {
        hits.push(`${file}: ${sel.split(",").pop().trim()} { ${dm[1]}: ${dm[2].trim()} }`);
      }
    }
  }
  return hits;
}

// Self-test: the detector must catch a planted unfloored interactive size
// and pass the floored form, or the sweep below proves nothing.
const planted = densityFloorHits(".c-btn--x { block-size: calc(2rem * var(--density, 1)); } .c-btn--y { block-size: max(24px, calc(2rem * var(--density, 1))); }", "self-test.css");
if (planted.length !== 1 || !planted[0].includes(".c-btn--x")) {
  console.error(`check-density: R36-017 self-test failed — detector returned ${JSON.stringify(planted)}, expected exactly the unfloored .c-btn--x hit`);
  process.exit(1);
}

const floorHits = [];
for (const f of files) {
  const css = readFileSync(`${CSS_DIR}/${f}`, "utf8");
  const m = (css.match(/var\(--density/g) || []).length;
  const s = (css.match(/var\(--space-/g) || []).length;
  const doubleScale = css.match(/calc\(\s*var\(--space-[a-z0-9-]+\)\s*\*\s*var\(--density/g);
  if (doubleScale && doubleScale.length) {
    console.error(`check-density: ${f} has ${doubleScale.length} double-scaled calc(var(--space-*) * var(--density)) expression(s) — --space-* already scales in [data-density] scopes.`);
    process.exit(1);
  }
  floorHits.push(...densityFloorHits(css, f));
  handMult += m;
  spaceUses += s;
  if (m) perFile[f] = m;
}
if (floorHits.length) {
  console.error(`check-density: ${floorHits.length} interactive size(s) multiply by --density without a max() floor (R36-017):`);
  for (const h of floorHits.slice(0, 10)) console.error(`  ${h}`);
  process.exit(1);
}

// The floor: the hand-multiplication count when the gate landed. It may only
// fall. A rise means a new hand multiplication was added instead of using the
// scale (or a ledgered exemption).
const FLOOR = 286;

if (handMult > FLOOR) {
  console.error(`check-density: hand multiplications rose to ${handMult} (floor ${FLOOR}) — a new calc(var(--space-*) * var(--density)) was added; use the scale or ledger it`);
  process.exit(1);
}

console.log(`check-density: ${handMult}/${FLOOR} hand multiplications (${spaceUses} var(--space-*) uses); ratchet floor ${FLOOR}.`);
if (handMult < FLOOR) {
  console.log(`  coverage improved by ${FLOOR - handMult} — lower the floor in tools/check-density.mjs to lock it in.`);
}
process.exit(0);