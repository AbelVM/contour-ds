#!/usr/bin/env node
/**
 * The ::part contract guard (R37-023): does dist/contour.parts.json say
 * true things?
 *
 *     node tools/check-parts.mjs
 *
 * Re-derives the contract from shadow.mjs and compares bytes, then asserts
 * the population: every wrapper publishes the uniform `base` part, and
 * structured templates publish at least one element part beyond base/block.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { buildPartsDocument, partsJson } from "./lib/parts.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const ART = join(ROOT, "dist", "contour.parts.json");
const errors = [];

if (!existsSync(ART)) {
  console.error("check-parts: dist/contour.parts.json is missing — run `node tools/build.mjs`");
  process.exit(1);
}

const shipped = readFileSync(ART, "utf8");
let doc;
try {
  doc = JSON.parse(shipped);
} catch (e) {
  console.error(`check-parts: FAIL — artifact is not JSON (${e.message})`);
  process.exit(1);
}

if (shipped !== partsJson(buildPartsDocument())) {
  errors.push("shipped bytes differ from a fresh derivation — run `node tools/build.mjs`");
}

const entries = Object.entries(doc.parts || {});
if (!entries.length) errors.push("contract publishes no wrappers — the sweep matched nothing");
for (const [name, parts] of entries) {
  if (!Array.isArray(parts) || !parts.includes("base")) errors.push(`${name}: missing uniform base part`);
  if (!parts.length) errors.push(`${name}: publishes no parts`);
}
// Structured templates (multi-part) must keep at least one element part.
const structured = entries.filter(([, p]) => p.length > 2);
if (!structured.length) errors.push("no structured (multi-part) wrappers found — derivation matched only slot wrappers");

if (errors.length) {
  console.error("check-parts: FAIL");
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`check-parts: PASS — ${entries.length} wrappers publish ::part(base); ${structured.length} structured wrappers publish element parts`);
