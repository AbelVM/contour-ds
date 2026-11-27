#!/usr/bin/env node
/**
 * Generates dist/agent-examples.json from the component contract (the examples
 * layer). Run: node tools/gen-examples.mjs
 *   node tools/gen-examples.mjs --check   fail if the committed copy is stale
 *
 * The build runs this itself; the --check form is the CI gate (check-examples).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildExamples, examplesJson } from "./lib/examples.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = join(ROOT, "dist", "agent-examples.json");
const CHECK = process.argv.includes("--check");

let bytes;
try {
  bytes = examplesJson(buildExamples(inventory()));
} catch (e) {
  console.error(String(e.message));
  process.exit(1);
}

if (CHECK) {
  const have = existsSync(OUT) ? readFileSync(OUT, "utf8") : null;
  if (have !== bytes) {
    console.error("gen-examples: FAIL — dist/agent-examples.json is stale or absent; run node tools/build.mjs");
    process.exit(1);
  }
  console.log("gen-examples: OK — dist/agent-examples.json matches a fresh derivation.");
  process.exit(0);
}

writeFileSync(OUT, bytes);
console.log("gen-examples: wrote dist/agent-examples.json");