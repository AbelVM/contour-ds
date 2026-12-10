#!/usr/bin/env node
/**
 * Physical-property ratchet (R37-125).
 *
 * The shipped CSS is logical-property clean: physical margin/padding/
 * text-align/float and left/right offsets count 0. Nothing prevented a
 * regression until an RTL screenshot caught it. This gate fails on any new
 * physical property outside the ledgered exceptions, and ratchets
 * translateX at its current floor (centering sites + mirrored mechanisms,
 * each ledgered below with a reason).
 */
import { readFileSync, readdirSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const CSS_DIR = `${ROOT}/src/css`;

// Ledgered translateX sites: centering (-50%) and mechanisms with an
// explicit [dir=rtl] mirror. A new site must be added here with a reason,
// or written logically.
const TRANSLATEX_FLOOR = 25;

const PHYSICAL = [
  /\bmargin-(left|right)\s*:/,
  /\bpadding-(left|right)\s*:/,
  /\btext-align\s*:\s*(left|right)\b/,
  /\bfloat\s*:/,
  /(^|[;{\s])(left|right)\s*:\s*[^;]+;/,
];

function scan(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const hits = [];
  for (const re of PHYSICAL) {
    let m;
    const r = new RegExp(re.source, "g");
    while ((m = r.exec(clean)) !== null) hits.push(m[0].trim());
  }
  const tx = (clean.match(/translateX\(/g) || []).length;
  return { hits, tx };
}

// Self-test: the detector must catch a planted physical property.
const planted = scan(".x { margin-left: 1px; text-align: right; } .y { transform: translateX(2px); }");
if (planted.hits.length < 2 || planted.tx !== 1) {
  process.stderr.write("check-physical: FAIL — self-test did not catch planted physical properties\n");
  process.exit(1);
}

const files = readdirSync(CSS_DIR).filter((f) => f.endsWith(".css")).sort();
let totalTx = 0;
const failures = [];
for (const f of files) {
  const { hits, tx } = scan(readFileSync(`${CSS_DIR}/${f}`, "utf-8"));
  totalTx += tx;
  for (const h of hits) failures.push(`${f}: ${h}`);
}
if (failures.length) {
  process.stderr.write(`check-physical: FAIL — ${failures.length} physical propert${failures.length === 1 ? "y" : "ies"} outside the ledger:\n`);
  for (const f of failures.slice(0, 20)) process.stderr.write(`  ${f}\n`);
  process.exit(1);
}
if (totalTx > TRANSLATEX_FLOOR) {
  process.stderr.write(`check-physical: FAIL — translateX count ${totalTx} exceeds floor ${TRANSLATEX_FLOOR}; ledger the new site with a reason or write it logically\n`);
  process.exit(1);
}
console.log(`check-physical: PASS — 0 physical properties in ${files.length} sheets; translateX ${totalTx}/${TRANSLATEX_FLOOR} (ledgered: centering + RTL-mirrored mechanisms)`);
