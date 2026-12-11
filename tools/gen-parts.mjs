#!/usr/bin/env node
/**
 * Generates dist/contour.parts.json from src/js/wc/shadow.mjs (the ::part
 * contract, R37-023). Run: node tools/gen-parts.mjs
 *   node tools/gen-parts.mjs --check   fail if the committed copy is stale
 *
 * The build runs this itself; check-parts is the CI gate.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { buildPartsDocument, partsJson } from "./lib/parts.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = join(ROOT, "dist", "contour.parts.json");
const CHECK = process.argv.includes("--check");

let bytes;
try {
  bytes = partsJson(buildPartsDocument());
} catch (e) {
  console.error(String(e.message));
  process.exit(1);
}

if (CHECK) {
  const have = existsSync(OUT) ? readFileSync(OUT, "utf8") : null;
  if (have !== bytes) {
    console.error("gen-parts: FAIL — dist/contour.parts.json is stale or absent; run node tools/build.mjs");
    process.exit(1);
  }
  console.log("gen-parts: OK — dist/contour.parts.json matches a fresh derivation.");
  process.exit(0);
}

writeFileSync(OUT, bytes);
console.log("gen-parts: wrote dist/contour.parts.json");
