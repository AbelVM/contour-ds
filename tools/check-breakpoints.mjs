#!/usr/bin/env node
/**
 * R34-92: breakpoint ledger.
 *
 * A container/page threshold that is re-typed per sheet drifts — two sheets
 * pick 47rem and 48rem for "the same" layout and the page jumps at one and not
 * the other. `@media` queries cannot read `var()`, so a token cannot hold a
 * breakpoint; the next best thing is a single ledger every sheet is checked
 * against.
 *
 * This gate extracts every width threshold from `@media` preludes in `src/css`
 * (both the range form `(width < 30rem)` / `(width >= 64rem)` and the legacy
 * `(min-width:` / `max-width:` form) and fails when a threshold is not in the
 * ledger below, or the ledger names a threshold no sheet uses. Add a threshold
 * here (and to CSS-VOCABULARY.md §Breakpoint ledger) when a new layout step is
 * genuinely needed; do not re-type an existing one.
 */

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const CSS = join(ROOT, "src/css");

// The canonical width thresholds (rem). Keep in lockstep with
// CSS-VOCABULARY.md §Breakpoint ledger.
const LEDGER = [30, 40, 48, 52, 56, 60, 64, 78];

const files = readdirSync(CSS).filter((f) => f.endsWith(".css"));
const found = new Map(); // threshold -> Set(file)

for (const file of files) {
  const text = readFileSync(join(CSS, file), "utf8");
  // Width thresholds inside @media preludes. Range: (width < 30rem) or
  // (width >= 64rem). Legacy: (min-width: 30rem) / (max-width: 40rem).
  const re = /(?:width\s*[<>=]+\s*(\d+(?:\.\d+)?)rem|(?:min|max)-width\s*:\s*(\d+(?:\.\d+)?)rem)/g;
  let m;
  while ((m = re.exec(text))) {
    const value = parseFloat(m[1] || m[2]);
    if (!found.has(value)) found.set(value, new Set());
    found.get(value).add(file);
  }
}

let failures = 0;
const fail = (msg) => {
  failures += 1;
  console.log(`  FAIL ${msg}`);
};
const ok = (msg) => console.log(`  OK   ${msg}`);

console.log(`R34-92: breakpoint ledger (${files.length} sheets scanned)`);

const used = [...found.keys()].sort((a, b) => a - b);
const declared = new Set(LEDGER);

for (const value of used) {
  if (!declared.has(value)) fail(`${value}rem used in ${[...found.get(value)].join(", ")} but not in the ledger`);
}
for (const value of LEDGER) {
  if (!found.has(value)) fail(`ledger declares ${value}rem but no sheet uses it`);
}
if (!failures) {
  ok(`thresholds ${used.join(", ")}rem all ledgered; ledger has no unused entry`);
}

if (failures) {
  console.log(`\nFAIL check-breakpoints: ${failures} mismatch(es)`);
  process.exit(1);
}
console.log("OK   check-breakpoints: every width threshold is ledgered and the ledger is live");