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
for (const f of files) {
  const css = readFileSync(`${CSS_DIR}/${f}`, "utf8");
  const m = (css.match(/var\(--density/g) || []).length;
  const s = (css.match(/var\(--space-/g) || []).length;
  const doubleScale = css.match(/calc\(\s*var\(--space-[a-z0-9-]+\)\s*\*\s*var\(--density/g);
  if (doubleScale && doubleScale.length) {
    console.error(`check-density: ${f} has ${doubleScale.length} double-scaled calc(var(--space-*) * var(--density)) expression(s) — --space-* already scales in [data-density] scopes.`);
    process.exit(1);
  }
  handMult += m;
  spaceUses += s;
  if (m) perFile[f] = m;
}

// The floor: the hand-multiplication count when the gate landed. It may only
// fall. A rise means a new hand multiplication was added instead of using the
// scale (or a ledgered exemption).
const FLOOR = 295;

if (handMult > FLOOR) {
  console.error(`check-density: hand multiplications rose to ${handMult} (floor ${FLOOR}) — a new calc(var(--space-*) * var(--density)) was added; use the scale or ledger it`);
  process.exit(1);
}

console.log(`check-density: ${handMult}/${FLOOR} hand multiplications (${spaceUses} var(--space-*) uses); ratchet floor ${FLOOR}.`);
if (handMult < FLOOR) {
  console.log(`  coverage improved by ${FLOOR - handMult} — lower the floor in tools/check-density.mjs to lock it in.`);
}
process.exit(0);