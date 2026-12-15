#!/usr/bin/env node
/**
 * R34-31: the published event declarations must agree with the runtime manifest.
 *
 * `dist/contour.d.ts` emits `ContourEventName` and `ContourEventMap` from
 * CONTOUR_EVENTS (src/js/wc/core.mjs). The values are `unknown` on purpose —
 * the source declares field *names*, not their types, so inventing value types
 * would be a claim the component does not make — but the *keys* are a contract:
 * a consumer who writes `e.detail.foo` must find `foo` in the manifest's payload
 * for that event, and an event in the union must exist at runtime.
 *
 * This gate re-derives both sides and fails when they disagree in either
 * direction: an event in one and not the other, or a detail key in one and not
 * the other. It reads the shipped artifact, not the source generator, so a
 * hand-edit or a generator that drifted both fail here. An arm that matched
 * nothing is a failure, not a pass.
 *
 * Run: node tools/check-event-types.mjs
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const CORE = join(ROOT, "src/js/wc/core-events.mjs");
const DTS = join(ROOT, "dist/contour.d.ts");

for (const f of [CORE, DTS]) {
  if (!existsSync(f)) {
    console.error(`check-event-types: ${f} is absent — run \`node tools/build.mjs\` first.`);
    process.exit(1);
  }
}

// ── Runtime manifest: event -> payload key set. ─────────────────────────────
const manifest = new Map();
for (const m of readFileSync(CORE, "utf8").matchAll(/"(contour:[a-z-]+)"\s*:\s*\{\s*payload:\s*\[([^\]]*)\]/g)) {
  const keys = m[2].trim();
  manifest.set(m[1], new Set(keys ? keys.split(",").map((k) => k.trim().replace(/^"|"$/g, "")).filter(Boolean) : []));
}
if (!manifest.size) {
  console.error("check-event-types: CONTOUR_EVENTS yielded no events — the manifest moved; update this gate.");
  process.exit(1);
}

// ── Declared map: event -> detail key set, parsed from the shipped d.ts. ────
const dts = readFileSync(DTS, "utf8");
const mapBlock = dts.match(/export interface ContourEventMap\s*\{([\s\S]*?)\n\}/);
if (!mapBlock) {
  console.error("check-event-types: ContourEventMap not found in dist/contour.d.ts — the declaration surface moved; update this gate.");
  process.exit(1);
}
const declared = new Map();
for (const line of mapBlock[1].split("\n")) {
  const m = line.match(/^\s*"(contour:[a-z-]+)":\s*(.+?);?\s*$/);
  if (!m) continue;
  const body = m[2];
  if (/^Record\s*</.test(body)) { declared.set(m[1], null); continue; } // open shape
  const keys = new Set();
  for (const k of body.matchAll(/(?:"([^"]+)"|([A-Za-z_$][\w$]*))\s*:\s*unknown/g)) keys.add(k[1] || k[2]);
  declared.set(m[1], keys);
}
if (!declared.size) {
  console.error("check-event-types: ContourEventMap declared no events — nothing was compared.");
  process.exit(1);
}

// ── Declared union: the event-name union must match the map's keys. ─────────
const nameUnion = dts.match(/export type ContourEventName\s*=\s*([^;]+);/);
if (!nameUnion) {
  console.error("check-event-types: ContourEventName union not found in dist/contour.d.ts.");
  process.exit(1);
}
const unionNames = new Set([...nameUnion[1].matchAll(/"(contour:[a-z-]+)"/g)].map((m) => m[1]));

const failures = [];
let keysChecked = 0;

// Events present in one surface but not the other.
for (const name of manifest.keys()) if (!declared.has(name)) failures.push(`${name} is in CONTOUR_EVENTS but not in ContourEventMap`);
for (const name of declared.keys()) if (!manifest.has(name)) failures.push(`${name} is in ContourEventMap but not in CONTOUR_EVENTS`);
for (const name of manifest.keys()) if (!unionNames.has(name)) failures.push(`${name} is in CONTOUR_EVENTS but not in the ContourEventName union`);
for (const name of unionNames) if (!manifest.has(name)) failures.push(`${name} is in the ContourEventName union but not in CONTOUR_EVENTS`);

// Detail keys, event by event (skip the open `Record<string, unknown>` shape).
for (const [name, keys] of manifest) {
  const decl = declared.get(name);
  if (decl === null || decl === undefined) continue; // open shape or absent (already reported)
  for (const k of keys) {
    keysChecked += 1;
    if (!decl.has(k)) failures.push(`${name}: manifest payload key "${k}" is missing from the declared detail`);
  }
  for (const k of decl) {
    if (!keys.has(k)) failures.push(`${name}: declared detail key "${k}" is not in the manifest payload`);
  }
}
if (!keysChecked) failures.push("no detail key was compared — the event map is empty or all-open; the contract was not exercised");

if (failures.length) {
  console.error(`check-event-types: ${failures.length} disagreement(s) between dist/contour.d.ts and CONTOUR_EVENTS:`);
  for (const f of failures) console.error(`  ${f}`);
  console.error("  Regenerate with `node tools/gen-types.mjs` (or `npm run build:core`), or fix the manifest.");
  process.exit(1);
}
console.log(
  `check-event-types: ${manifest.size} event(s), ${declared.size} declared, ${unionNames.size} in the union, ` +
    `${keysChecked} detail key(s) agree between dist/contour.d.ts and CONTOUR_EVENTS. OK`,
);