#!/usr/bin/env node
/**
 * Generates dist/agent-cookbook.json from the component contract (the intent
 * layer). Run: node tools/gen-cookbook.mjs
 *   node tools/gen-cookbook.mjs --check   fail if the committed copy is stale
 *
 * The build runs this itself; the --check form is the CI gate (check-cookbook).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildCookbook, cookbookJson } from "./lib/cookbook.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = join(ROOT, "dist", "agent-cookbook.json");
const CHECK = process.argv.includes("--check");

let bytes;
try {
  bytes = cookbookJson(buildCookbook(inventory()));
} catch (e) {
  console.error(String(e.message));
  process.exit(1);
}

if (CHECK) {
  const have = existsSync(OUT) ? readFileSync(OUT, "utf8") : null;
  if (have !== bytes) {
    console.error("gen-cookbook: FAIL — dist/agent-cookbook.json is stale or absent; run node tools/build.mjs");
    process.exit(1);
  }
  console.log("gen-cookbook: OK — dist/agent-cookbook.json matches a fresh derivation.");
  process.exit(0);
}

writeFileSync(OUT, bytes);
console.log("gen-cookbook: wrote dist/agent-cookbook.json");