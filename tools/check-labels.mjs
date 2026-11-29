#!/usr/bin/env node
/**
 * Literal-label gate (R31-164).
 *
 * Generated UI copy must go through `labelText()` (or an author attribute), not
 * a hardcoded English literal — otherwise a consumer cannot localise it. This
 * gate scans the web-component layer for the common sinks (`textContent`,
 * `placeholder`, `aria-label`) assigned a bare UI word, and fails unless the
 * line routes through `labelText`/`getAttribute` or the literal is ledgered.
 *
 * It is deliberately narrow: a denylist of action words, not a blanket ban on
 * every string (prose, numbers and "None"/"Table" defaults are legitimate).
 *
 *   node tools/check-labels.mjs
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const DIR = join(ROOT, "src/js/wc");

// Action words that are almost always UI copy, not data.
const DENY = /\b(Copy|Play|Pause|Loop|Search|Retry|Export|Clear|Add|Remove|Delete|Save|Cancel|Next|Previous|Back|Close|Open|Reset|Refresh|Load|More|Less|Show|Hide|Enable|Disable)\b/;

// Literals that are allowed even though they match (ledgered with a reason).
const ALLOW = new Set([
  // Static shadow-wrapper template defaults (shadow.mjs): no host to localise
  // against; the light-DOM component provides the localised label. R31-31.
  "Close", "Copy command", "Remove", "Remove filter",
]);

const js = [];
(function walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".mjs")) js.push(p);
  }
})(DIR);

const errors = [];
for (const p of js) {
  const lines = readFileSync(p, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (!/(textContent|placeholder|aria-label)\s*=\s*["'`]/.test(line)) return;
    if (/labelText|getAttribute|applyLabel/.test(line)) return;
    const m = line.match(/(?:textContent|placeholder|aria-label)\s*=\s*["'`]([^"'`]+)["'`]/);
    if (!m) return;
    const lit = m[1].trim();
    if (!DENY.test(lit)) return;
    if (ALLOW.has(lit)) return;
    errors.push(`${p.replace(ROOT + "/", "")}:${i + 1}: hardcoded UI label "${lit}" — route through labelText() (R31-164)`);
  });
}

if (errors.length) {
  console.error("check-labels: FAIL");
  errors.forEach((e) => console.error("  " + e));
  process.exit(1);
}
console.log(`check-labels: OK — ${js.length} module(s) scanned; no unlocalised UI literal in a label sink.`);