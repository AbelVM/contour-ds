#!/usr/bin/env node
/**
 * R37-091: generate `dist/contour.event-schemas.json` — a JSON Schema per
 * `contour:*` event, derived from CONTOUR_EVENTS in src/js/wc/core.mjs.
 *
 * Libreship's FilterBus (and any typed consumer) binds these events; until
 * now the payload contract was a key list in components.json. This publishes
 * machine-checkable schemas: one object schema per event, properties = the
 * manifest payload keys. Keys are required:false by design — dispatch sites
 * legitimately omit keys (e.g. elevation lat/lng only when a path exists),
 * so schemas describe the envelope, not per-site guarantees. Types per key
 * are intentionally untyped in v1 (dispatch sites disagree often enough that
 * a wrong type would be worse than none); the gate that matters is key-set
 * drift, caught by check-wc's payload comparison.
 *
 *   node tools/gen-payload-schemas.mjs           # write dist file
 *   node tools/gen-payload-schemas.mjs --check   # CI: fail on drift
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const target = resolve(ROOT, "dist", "contour.event-schemas.json");

const { CONTOUR_EVENTS } = await import(resolve(ROOT, "src/js/wc/core.mjs"));

const schemas = {};
for (const [name, def] of Object.entries(CONTOUR_EVENTS)) {
  const properties = {};
  for (const key of def.payload || []) properties[key] = {};
  schemas[name] = {
    title: name,
    type: "object",
    properties,
    additionalProperties: true,
  };
}

const output = JSON.stringify({
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "Contour event payload schemas (R37-091)",
  description: "One JSON Schema per contour:* event, generated from CONTOUR_EVENTS in src/js/wc/core.mjs by tools/gen-payload-schemas.mjs. Keys are the manifest payload; all optional (dispatch sites omit keys legitimately).",
  events: schemas,
}, null, 2) + "\n";

if (process.argv.includes("--check")) {
  if (!existsSync(target) || readFileSync(target, "utf8") !== output) {
    console.error("gen-payload-schemas: dist/contour.event-schemas.json is stale. Run without --check (after build).");
    process.exit(1);
  }
  console.log(`gen-payload-schemas: contour.event-schemas.json is up to date (${Object.keys(schemas).length} events).`);
} else {
  writeFileSync(target, output, "utf8");
  console.log(`gen-payload-schemas: wrote dist/contour.event-schemas.json (${Object.keys(schemas).length} events)`);
}
