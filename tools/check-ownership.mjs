#!/usr/bin/env node
/**
 * R34-38: the ownership boundary — no guide-only CSS leaks into `src/`.
 *
 * A consumer takes `src/` and nothing else, so a rule in `src/` must work
 * without the guide. The guide-only vocabulary is `ds-` (the guide's own class
 * prefix), the `.chart-paper` texture, the `.ridgeline` divider, and the
 * `--contour-field` / `--contour-opacity` tokens that exist only to feed those
 * two rules. None of them may appear in `src/`.
 *
 * This is the ratchet behind the manual `rg` in AGENTS.md: it scans every file
 * under `src/`, fails on any forbidden token, and prints the population it
 * scanned (a sweep that matched nothing is a failure here, not a clean report).
 * It carries an allowlist for the `contour-field` *component* (a `contour-`
 * block, not the `--contour-field` token) and a self-test arm that feeds the
 * matcher a known leak and requires it to be caught, so the gate cannot pass by
 * matching nothing.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const SRC = join(ROOT, "src");

// Precise patterns: the guide class prefix as a class selector or attribute
// value (not the "reads-but" substring), the BEM element prefix, and the three
// guide-only tokens/rules. `--contour-field` is the token; the `contour-field`
// component is a `contour-` block and is not matched.
const FORBIDDEN = [
  { re: /\.ds-[a-z]/, label: ".ds- class selector" },
  { re: /class=["']ds-[a-z]/, label: `class="ds-…"` },
  { re: /\bds__/, label: "ds__ BEM element" },
  { re: /\bridgeline\b/, label: "ridgeline" },
  { re: /\bchart-paper\b/, label: "chart-paper" },
  { re: /--contour-field\b/, label: "--contour-field token" },
  { re: /--contour-opacity\b/, label: "--contour-opacity token" },
];

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

// ── Self-test: the matcher must catch a known leak ──────────────────────────
const planted = ".ds-panel { color: red }";
const caught = FORBIDDEN.some((f) => f.re.test(planted));
if (!caught) {
  console.error("FAIL check-ownership: self-test did not catch a planted `.ds-` leak — the matcher is blind");
  process.exit(1);
}

const files = walk(SRC);
const leaks = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    for (const f of FORBIDDEN) {
      if (f.re.test(line)) {
        leaks.push(`${relative(ROOT, file)}:${i + 1}: ${f.label} — ${line.trim().slice(0, 100)}`);
      }
    }
  });
}

console.log(`R34-38: guide-only CSS ownership (${files.length} files under src/ scanned)`);
if (leaks.length) {
  for (const l of leaks) console.log(`  LEAK ${l}`);
  console.error(`\nFAIL check-ownership: ${leaks.length} guide-only token(s) leaked into src/`);
  process.exit(1);
}
console.log("OK   check-ownership: no guide-only class, texture, divider or token in src/ (self-test caught a planted leak)");