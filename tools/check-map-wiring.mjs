#!/usr/bin/env node
/**
 * The map-wiring guard: does dist/agent-map-wiring.json say true things?
 *
 *     node tools/check-map-wiring.mjs
 *
 * The wiring's value is that every vendor maps only events a component emits,
 * mounts only blocks the system ships, and themes only with declared tokens.
 * That makes it a document of claims about the contract / event vocabulary /
 * token census, so this guard re-derives the document from the live inventory
 * and compares bytes, then asserts the population it scanned.
 *
 *  1. POPULATION. The document has vendors, each with at least one event.
 *  2. DERIVATION. The shipped bytes equal a fresh buildMapWiring(), so a
 *     hand-edit fails; buildMapWiring() itself throws on an unknown event, block
 *     or token, so an invented name fails here too.
 *
 * It reports what it compared, and exits non-zero if any check found nothing.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildMapWiring, mapWiringJson } from "./lib/map-wiring.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const ART = join(ROOT, "dist", "agent-map-wiring.json");
const errors = [];

if (!existsSync(ART)) {
  console.error("check-map-wiring: dist/agent-map-wiring.json is missing — run `node tools/build.mjs`");
  process.exit(1);
}

const shipped = readFileSync(ART, "utf8");
let doc;
try {
  doc = JSON.parse(shipped);
} catch (e) {
  console.error(`check-map-wiring: dist/agent-map-wiring.json is not valid JSON — ${String(e.message).split("\n")[0]}`);
  process.exit(1);
}

// -- 1. population -------------------------------------------------------------
const vendors = Array.isArray(doc.vendors) ? doc.vendors : [];
if (!vendors.length) errors.push("dist/agent-map-wiring.json holds no vendors: an empty layer passes every loop below by running zero times");
for (const v of vendors) {
  if (!v.id) errors.push("a vendor has no id");
  if (!Array.isArray(v.events) || !v.events.length) errors.push(`vendor ${v.id ?? "?"} maps no events`);
  if (!Array.isArray(v.chrome)) errors.push(`vendor ${v.id ?? "?"} has a non-array chrome`);
}

// -- 2. derivation (also re-validates every event/block/token via buildMapWiring)
let fresh;
try {
  fresh = mapWiringJson(buildMapWiring(inventory()));
} catch (e) {
  errors.push(`the map wiring does not re-derive from the current contract — ${String(e.message).split("\n")[0]}`);
}
if (fresh !== undefined && fresh !== shipped) {
  errors.push("dist/agent-map-wiring.json is not what tools/lib/map-wiring.mjs produces today — hand-edited, or dist/ is stale. Run: node tools/build.mjs");
}

if (errors.length) {
  console.error(`check-map-wiring: ${errors.length} problem(s) in dist/agent-map-wiring.json`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
const eventCount = vendors.reduce((n, v) => n + v.events.length, 0);
console.log(
  `check-map-wiring: ${vendors.length} vendors, ${eventCount} event mapping(s); every event, chrome block and token resolves against CONTOUR_EVENTS / the component contract / the token census, ` +
    `and the shipped bytes equal a fresh derivation. OK`,
);