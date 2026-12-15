#!/usr/bin/env node
/**
 * R34-69: the cross-repository Contour→Libreship contract fixture.
 *
 * Libreship adapts to Contour, so Contour publishes one stable, machine-readable
 * fixture that pins the surface Libreship binds against — component (tag) names,
 * the `contour:*` event vocabulary with each event's payload keys, the `c-*` CSS
 * block names, the map-engine seam (attach/detach/getViewport + map events) and
 * the Contour version. Libreship validates its bindings against this file; a
 * stale pin (e.g. `contour-ds: ^1.8.1` while this says 1.10.0) is then a
 * machine-detectable drift rather than a silent mismatch.
 *
 * The fixture is DERIVED from the shipped source, never hand-edited:
 *   node tools/gen-libreship-contract.mjs          # write integrations/libreship/contract.json
 *   node tools/gen-libreship-contract.mjs --check   # CI: fail on drift
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { inventory } from "./lib/inventory.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = join(ROOT, "integrations/libreship/contract.json");
const CORE = join(ROOT, "src/js/wc/core-events.mjs");
const MAP = join(ROOT, "src/js/wc/map-area.mjs");
const WC_DIR = join(ROOT, "src/js/wc");
const PKG = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));

const SCHEMA_VERSION = "1.0.0";

// The release-tested compatibility range. LIBRESHIP.md carries the same range as
// prose; check-libreship-contract asserts the two agree and that `version`
// falls inside it, so the claim is enforced rather than merely published.
const COMPAT_RANGE = ">=1.17.0 <2.0.0";

/** The `contour:*` event vocabulary with each event's declared payload keys. */
function readEvents() {
  const src = readFileSync(CORE, "utf8");
  const events = {};
  for (const m of src.matchAll(/"(contour:[a-z-]+)"\s*:\s*\{\s*payload:\s*\[([^\]]*)\]/g)) {
    const keys = m[2].trim();
    events[m[1]] = keys ? keys.split(",").map((k) => k.trim().replace(/^"|"$/g, "")).filter(Boolean) : [];
  }
  return events;
}

/** Every custom-element tag the wc layer defines. */
function readTags() {
  const tags = new Set();
  for (const f of readdirSync(WC_DIR).filter((x) => x.endsWith(".mjs"))) {
    const src = readFileSync(join(WC_DIR, f), "utf8");
    for (const m of src.matchAll(/define\(\s*"(contour-[a-z0-9-]+)"/g)) tags.add(m[1]);
  }
  return [...tags].sort();
}

/** The map-engine seam: the methods the chrome exposes and the events it emits. */
function readMapHooks(events) {
  const src = readFileSync(MAP, "utf8");
  // Every method the seam actually implements, filtered against the source so a
  // name that is renamed or removed upstream drops out rather than being
  // published as a phantom. `attachChrome`/`fitBounds`/`flyTo` were missing here
  // through 1.11.0 (U13) even though `contour-map-area` has always implemented
  // them, so a strict consumer subset check rejected three working methods.
  const methods = ["attachMap", "detachMap", "getViewport", "getCapabilities", "attachChrome", "fitBounds", "flyTo", "jumpTo"].filter((name) =>
    new RegExp("\\b" + name + "\\b\\s*[=(]").test(src),
  );
  const mapEvents = Object.keys(events).filter((n) => n.startsWith("contour:map-")).sort();
  return { host: "contour-map-area", hostClass: "c-map-area", methods, events: mapEvents };
}

export function build() {
  const inv = inventory();
  const events = readEvents();
  return {
    schemaVersion: SCHEMA_VERSION,
    generatedFrom: "contour-ds",
    version: PKG.version,
    compatibility: COMPAT_RANGE,
    // R37-088: the tested-range matrix, machine-readable. One row per seam
    // schemaVersion; the gate asserts the row's Contour range is the single
    // COMPAT_RANGE source above and its schemaVersion matches, so the matrix
    // cannot drift from the claim LIBRESHIP.md documents.
    compatibilityMatrix: [
      { contour: COMPAT_RANGE, libreship: ">=0.1.0-alpha <1.0.0", schemaVersion: SCHEMA_VERSION },
    ],
    components: readTags(),
    cssBlocks: [...inv.components.names].sort(),
    events,
    mapHooks: readMapHooks(events),
  };
}

export function render(doc) {
  return JSON.stringify(doc, null, 2) + "\n";
}

function main() {
  const doc = build();
  const body = JSON.stringify(doc, null, 2) + "\n";
  if (process.argv.includes("--check")) {
    if (!existsSync(OUT)) {
      console.error("check-libreship-contract: integrations/libreship/contract.json is missing — run `node tools/gen-libreship-contract.mjs`.");
      return 1;
    }
    const committed = readFileSync(OUT, "utf8");
    if (committed !== body) {
      console.error("check-libreship-contract: integrations/libreship/contract.json is not what src/ produces — it is generated; run `node tools/gen-libreship-contract.mjs`.");
      return 1;
    }
    console.log(
      `check-libreship-contract: v${doc.version}, ${doc.components.length} components, ${doc.cssBlocks.length} CSS blocks, ` +
        `${Object.keys(doc.events).length} events, map seam [${doc.mapHooks.methods.join(", ")}]. OK`,
    );
    return 0;
  }
  writeFileSync(OUT, body, "utf8");
  console.log(`gen-libreship-contract: wrote integrations/libreship/contract.json (v${doc.version}, ${doc.components.length} components)`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main());
}