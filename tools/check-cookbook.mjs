#!/usr/bin/env node
/**
 * The cookbook guard: does dist/agent-cookbook.json say true things?
 *
 *     node tools/check-cookbook.mjs
 *
 * The cookbook's whole value is that every intent points at a block the system
 * ships and a variant that block really has. That makes it a document of claims
 * about the component contract, so this guard does not read its prose — it
 * re-derives the document from the live inventory and compares bytes, then
 * asserts the population it scanned (a loop over zero intents would otherwise
 * print a clean bill forever).
 *
 *  1. POPULATION. The document has intents, and every intent names a block.
 *  2. DERIVATION. The shipped bytes equal a fresh buildCookbook(), so a
 *     hand-edit to the artifact an agent trusts fails rather than surviving as a
 *     plausible mapping. buildCookbook() itself throws if an intent names a block
 *     or variant the contract does not ship, so a stale or invented name fails
 *     here too.
 *  3. SURFACES. Every intent's surface is one the document declares.
 *
 * It reports what it compared, and exits non-zero if any check found nothing.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildCookbook, cookbookJson } from "./lib/cookbook.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const ART = join(ROOT, "dist", "agent-cookbook.json");
const errors = [];

if (!existsSync(ART)) {
  console.error("check-cookbook: dist/agent-cookbook.json is missing — run `node tools/build.mjs`");
  process.exit(1);
}

const shipped = readFileSync(ART, "utf8");
let doc;
try {
  doc = JSON.parse(shipped);
} catch (e) {
  console.error(`check-cookbook: dist/agent-cookbook.json is not valid JSON — ${String(e.message).split("\n")[0]}`);
  process.exit(1);
}

// -- 1. population -------------------------------------------------------------
const intents = Array.isArray(doc.intents) ? doc.intents : [];
if (!intents.length) errors.push("dist/agent-cookbook.json holds no intents: an empty cookbook passes every loop below by running zero times");
const surfaces = new Set(Array.isArray(doc.surfaces) ? doc.surfaces : []);
for (const it of intents) {
  if (!it.id) errors.push("an intent has no id");
  if (!it.block) errors.push(`intent ${it.id ?? "?"} names no block`);
  if (!surfaces.has(it.surface)) errors.push(`intent ${it.id ?? "?"} has surface "${it.surface}", which the document does not declare`);
}
const blueprints = Array.isArray(doc.blueprints) ? doc.blueprints : [];
if (!blueprints.length) errors.push("dist/agent-cookbook.json holds no blueprints: the composition layer is empty");
for (const bp of blueprints) {
  if (!bp.id) errors.push("a blueprint has no id");
  if (!Array.isArray(bp.blocks) || !bp.blocks.length) errors.push(`blueprint ${bp.id ?? "?"} names no blocks`);
  if (!surfaces.has(bp.surface)) errors.push(`blueprint ${bp.id ?? "?"} has surface "${bp.surface}", which the document does not declare`);
  if (bp.data !== undefined && !Array.isArray(bp.data)) errors.push(`blueprint ${bp.id ?? "?"} has a non-array data`);
  for (const d of bp.data || []) {
    if (!d.block || !d.attr) errors.push(`blueprint ${bp.id ?? "?"} has a data entry missing block or attr`);
  }
}

// -- 2. derivation (also re-validates every block/variant via buildCookbook) ---
let fresh;
try {
  fresh = cookbookJson(buildCookbook(inventory()));
} catch (e) {
  errors.push(`the cookbook does not re-derive from the current contract — ${String(e.message).split("\n")[0]}`);
}
if (fresh !== undefined && fresh !== shipped) {
  errors.push("dist/agent-cookbook.json is not what tools/lib/cookbook.mjs produces today — hand-edited, or dist/ is stale. Run: node tools/build.mjs");
}

if (errors.length) {
  console.error(`check-cookbook: ${errors.length} problem(s) in dist/agent-cookbook.json`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log(
  `check-cookbook: ${intents.length} intents + ${blueprints.length} blueprints across ${surfaces.size} surfaces; every block, variant, event, token and data attribute resolves against the component contract / CONTOUR_EVENTS / token census, ` +
    `and the shipped bytes equal a fresh derivation. OK`,
);