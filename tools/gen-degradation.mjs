#!/usr/bin/env node
/**
 * Generates dist/contour.degradation.json from the component contract (the
 * degradation ladder, R37-128). Run: node tools/gen-degradation.mjs
 *   node tools/gen-degradation.mjs --check   fail if the committed copy is stale
 *
 * The build runs this itself; the --check form is the CI gate (check-degradation).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildDegradationDocument, degradationJson } from "./lib/degradation.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = join(ROOT, "dist", "contour.degradation.json");
const CHECK = process.argv.includes("--check");

let bytes;
try {
  bytes = degradationJson(buildDegradationDocument(inventory()));
} catch (e) {
  console.error(String(e.message));
  process.exit(1);
}

if (CHECK) {
  const have = existsSync(OUT) ? readFileSync(OUT, "utf8") : null;
  if (have !== bytes) {
    console.error("gen-degradation: FAIL — dist/contour.degradation.json is stale or absent; run node tools/build.mjs");
    process.exit(1);
  }
  console.log("gen-degradation: OK — dist/contour.degradation.json matches a fresh derivation.");
  process.exit(0);
}

writeFileSync(OUT, bytes);
console.log("gen-degradation: wrote dist/contour.degradation.json");
