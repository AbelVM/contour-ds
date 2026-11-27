#!/usr/bin/env node
/**
 * Generates dist/agent-map-wiring.json from the component contract (the map
 * engine seam). Run: node tools/gen-map-wiring.mjs
 *   node tools/gen-map-wiring.mjs --check   fail if the committed copy is stale
 *
 * The build runs this itself; the --check form is the CI gate (check-map-wiring).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildMapWiring, mapWiringJson } from "./lib/map-wiring.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = join(ROOT, "dist", "agent-map-wiring.json");
const CHECK = process.argv.includes("--check");

let bytes;
try {
  bytes = mapWiringJson(buildMapWiring(inventory()));
} catch (e) {
  console.error(String(e.message));
  process.exit(1);
}

if (CHECK) {
  const have = existsSync(OUT) ? readFileSync(OUT, "utf8") : null;
  if (have !== bytes) {
    console.error("gen-map-wiring: FAIL — dist/agent-map-wiring.json is stale or absent; run node tools/build.mjs");
    process.exit(1);
  }
  console.log("gen-map-wiring: OK — dist/agent-map-wiring.json matches a fresh derivation.");
  process.exit(0);
}

writeFileSync(OUT, bytes);
console.log("gen-map-wiring: wrote dist/agent-map-wiring.json");