#!/usr/bin/env node
/**
 * The a11y guard: does dist/contour.a11y.json say true things?
 *
 *     node tools/check-a11y.mjs
 *
 * The a11y layer's value is that every entry names a block the system ships and
 * requires only attributes that block can actually carry. That makes it a
 * document of claims about the component contract, so this guard re-derives the
 * document from the live inventory and compares bytes, then asserts the
 * population it scanned (a loop over zero blocks would otherwise pass forever).
 *
 *  1. POPULATION. The document has blocks, and every block names a real one.
 *  2. DERIVATION. The shipped bytes equal a fresh buildA11y(), so a hand-edit to
 *     the artifact an agent trusts fails rather than surviving as plausible
 *     guidance. buildA11y() itself throws if an entry names an unknown block or
 *     a required attribute that is not real, so a stale or invented name fails
 *     here too.
 *
 * It reports what it compared, and exits non-zero if any check found nothing.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildA11y, a11yJson } from "./lib/a11y.mjs";
import { buildComponentsDocument } from "./lib/components.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const ART = join(ROOT, "dist", "contour.a11y.json");
const errors = [];

if (!existsSync(ART)) {
  console.error("check-a11y: dist/contour.a11y.json is missing — run `node tools/build.mjs`");
  process.exit(1);
}

const shipped = readFileSync(ART, "utf8");
let doc;
try {
  doc = JSON.parse(shipped);
} catch (e) {
  console.error(`check-a11y: dist/contour.a11y.json is not valid JSON — ${String(e.message).split("\n")[0]}`);
  process.exit(1);
}

// -- 1. population -------------------------------------------------------------
const blocks = Array.isArray(doc.blocks) ? doc.blocks : [];
if (!blocks.length) errors.push("dist/contour.a11y.json holds no blocks: an empty layer passes every loop below by running zero times");
for (const b of blocks) {
  if (!b.name) errors.push("a block entry has no name");
  if (b.role !== undefined && typeof b.role !== "string") errors.push(`block ${b.name ?? "?"} has a non-string role`);
  for (const key of ["requiredAttrs", "keyboard", "gotchas"]) {
    if (b[key] !== undefined && !Array.isArray(b[key])) errors.push(`block ${b.name ?? "?"} has a non-array ${key}`);
  }
}

// -- 2. derivation (also re-validates every block/attr via buildA11y) ----------
let fresh;
try {
  fresh = a11yJson(buildA11y(buildComponentsDocument(inventory())));
} catch (e) {
  errors.push(`the a11y layer does not re-derive from the current contract — ${String(e.message).split("\n")[0]}`);
}
if (fresh !== undefined && fresh !== shipped) {
  errors.push("dist/contour.a11y.json is not what tools/lib/a11y.mjs produces today — hand-edited, or dist/ is stale. Run: node tools/build.mjs");
}

if (errors.length) {
  console.error(`check-a11y: ${errors.length} problem(s) in dist/contour.a11y.json`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
const withGotchas = blocks.filter((b) => (b.gotchas || []).length).length;
console.log(
  `check-a11y: ${blocks.length} blocks (${withGotchas} with gotchas); every block and required attribute resolves against the component contract, ` +
    `and the shipped bytes equal a fresh derivation. OK`,
);