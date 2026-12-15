#!/usr/bin/env node
/**
 * Generates dist/contour.a11y.json from the component contract (the a11y &
 * gotchas layer). Run: node tools/gen-a11y.mjs
 *   node tools/gen-a11y.mjs --check   fail if the committed copy is stale
 *
 * The build runs this itself; the --check form is the CI gate (check-a11y).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildA11y, a11yJson } from "./lib/a11y.mjs";
import { buildComponentsDocument } from "./lib/components.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = join(ROOT, "dist", "contour.a11y.json");
const CHECK = process.argv.includes("--check");

let bytes;
try {
  bytes = a11yJson(buildA11y(buildComponentsDocument(inventory())));
} catch (e) {
  console.error(String(e.message));
  process.exit(1);
}

if (CHECK) {
  const have = existsSync(OUT) ? readFileSync(OUT, "utf8") : null;
  if (have !== bytes) {
    console.error("gen-a11y: FAIL — dist/contour.a11y.json is stale or absent; run node tools/build.mjs");
    process.exit(1);
  }
  console.log("gen-a11y: OK — dist/contour.a11y.json matches a fresh derivation.");
  process.exit(0);
}

writeFileSync(OUT, bytes);
console.log("gen-a11y: wrote dist/contour.a11y.json");