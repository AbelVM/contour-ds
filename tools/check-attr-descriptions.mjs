#!/usr/bin/env node
/**
 * Attribute description ratchet (R31-11).
 *
 * The API cards show each attribute's type and, where the ledger has one, a
 * one-line description. This gate ratchets coverage of the most-used attributes
 * so the published cards cannot silently lose their meaning. It reads the
 * shipped `dist/contour.components.json` and the ledger, counts how many of the
 * top-N most-frequent attributes have a description, and fails if coverage
 * falls below the floor.
 *
 * A ratchet, not a wall: the floor is the coverage recorded when the gate
 * landed; the task is to raise it by adding ledger entries.
 */
import { readFileSync } from "node:fs";
import { ATTRIBUTE_DESCRIPTIONS } from "./lib/attribute-descriptions.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const COMPONENTS = `${ROOT}/dist/contour.components.json`;

let doc;
try {
  doc = JSON.parse(readFileSync(COMPONENTS, "utf8"));
} catch {
  console.error(`check-attr-descriptions: ${COMPONENTS} is missing — run \`node tools/build.mjs\` first`);
  process.exit(1);
}

// Frequency of each attribute across blocks.
const freq = {};
for (const b of doc.blocks || []) {
  for (const a of b.attributes || []) if (a) freq[a] = (freq[a] || 0) + 1;
  for (const a of b.booleanAttributes || []) freq[a] = (freq[a] || 0) + 1;
}
const TOP_N = 70;
const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, TOP_N);
const described = top.filter(([a]) => ATTRIBUTE_DESCRIPTIONS[a]).length;

const FLOOR = 60;
if (described < FLOOR) {
  console.error(`check-attr-descriptions: ${described}/${TOP_N} top attributes described (floor ${FLOOR}) — a description was removed`);
  process.exit(1);
}
const missing = top.filter(([a]) => !ATTRIBUTE_DESCRIPTIONS[a]).map(([a]) => a);
if (missing.length) {
  console.log(`check-attr-descriptions: ${described}/${TOP_N} top attributes described (floor ${FLOOR}); ${missing.length} still need a description: ${missing.slice(0, 12).join(", ")}`);
  process.exit(0);
}
console.log(`check-attr-descriptions: OK — all ${TOP_N} most-used attributes carry a description.`);