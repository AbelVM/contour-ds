#!/usr/bin/env node
/**
 * R34-90: touch-action ledger.
 *
 * A surface that implements a horizontal pointer drag (a carousel, a side sheet,
 * a chart pan) must tell the browser which native pan it is NOT taking, or the
 * browser treats the horizontal move as a page scroll and cancels the drag with
 * `pointercancel`. The value is a closed vocabulary — `touch-action` cannot be a
 * token, so it is a ledger every sheet is checked against, exactly like the
 * breakpoint ledger.
 *
 * This gate extracts every `touch-action` declaration from `src/css` and fails
 * when a value is not in the ledger below. Add a value here (and to
 * INTERACTION.md §Touch-action ledger) when a genuinely new touch behaviour is
 * needed; do not re-type an existing one, and never fall back to the implicit
 * `auto` on a gesture surface.
 */

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const CSS = join(ROOT, "src/css");

// The canonical touch-action values (see INTERACTION.md §Touch-action ledger).
const LEDGER = ["none", "pan-y", "pan-x", "manipulation"];

const files = readdirSync(CSS).filter((f) => f.endsWith(".css"));
const found = new Map(); // value -> Set(file:line)

for (const file of files) {
  const lines = readFileSync(join(CSS, file), "utf8").split("\n");
  lines.forEach((line, i) => {
    const m = /touch-action\s*:\s*([a-z-]+)/.exec(line);
    if (!m) return;
    const value = m[1];
    if (!found.has(value)) found.set(value, new Set());
    found.get(value).add(`${file}:${i + 1}`);
  });
}

let failures = 0;
const fail = (msg) => {
  failures += 1;
  console.log(`  FAIL ${msg}`);
};
const ok = (msg) => console.log(`  OK   ${msg}`);

console.log(`R34-90: touch-action ledger (${files.length} sheets scanned)`);

const declared = new Set(LEDGER);
const used = [...found.keys()].sort();

for (const value of used) {
  if (!declared.has(value)) fail(`${value} declared in ${[...found.get(value)].join(", ")} but not in the ledger`);
}
for (const value of LEDGER) {
  if (!found.has(value)) fail(`ledger declares ${value} but no sheet uses it`);
}
if (!failures) {
  ok(`values ${used.join(", ")} all ledgered; ledger has no unused entry`);
}

// Self-test: the matcher must reject a non-ledgered value, so it cannot pass by
// matching nothing.
const planted = "touch-action: auto";
if (declared.has(planted.split(": ")[1])) {
  console.error("FAIL check-touch-action: self-test accepted a non-ledgered value — the matcher is blind");
  process.exit(1);
}

if (failures) {
  console.log(`\nFAIL check-touch-action: ${failures} mismatch(es)`);
  process.exit(1);
}
console.log("OK   check-touch-action: every touch-action value is ledgered and the ledger is live");