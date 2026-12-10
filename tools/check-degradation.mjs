#!/usr/bin/env node
/**
 * The degradation-ladder guard (R37-128): does dist/contour.degradation.json
 * say true things?
 *
 *     node tools/check-degradation.mjs
 *
 * Re-derives the document from the live contract and compares bytes, then
 * asserts the population: every data block declares all four rungs. A
 * hand-edit to the artifact, a data block with no declaration, or a rung
 * dropped from a declaration fails here.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildDegradationDocument, degradationJson, DATA_BLOCKS } from "./lib/degradation.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const ART = join(ROOT, "dist", "contour.degradation.json");
const errors = [];

if (!existsSync(ART)) {
  console.error("check-degradation: dist/contour.degradation.json is missing — run `node tools/build.mjs`");
  process.exit(1);
}

const shipped = readFileSync(ART, "utf8");
let doc;
try {
  doc = JSON.parse(shipped);
} catch (e) {
  console.error(`check-degradation: FAIL — artifact is not JSON (${e.message})`);
  process.exit(1);
}

const fresh = degradationJson(buildDegradationDocument(inventory()));
if (shipped !== fresh) errors.push("shipped bytes differ from a fresh derivation — run `node tools/build.mjs`");

const declared = new Set((doc.blocks || []).map((b) => b.block));
for (const b of DATA_BLOCKS) {
  if (!declared.has(b)) errors.push(`data block ${b} declares no degradation rungs`);
}
for (const b of doc.blocks || []) {
  if (!Array.isArray(b.ladder) || b.ladder.length !== 4) errors.push(`${b.block}: ladder must declare 4 rungs`);
  if (!b.offline || !b.error) errors.push(`${b.block}: offline and error rungs must be named`);
}

if (errors.length) {
  console.error("check-degradation: FAIL");
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`check-degradation: PASS — ${doc.blocks.length} data blocks declare the 4-rung ladder (L0 full → L1 brownout → L2 offline → L3 error)`);
