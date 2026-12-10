#!/usr/bin/env node
/**
 * SRI manifest (R37-068): SHA-384 hashes for every shipped bundle, so a
 * consumer loading from a CDN can pin integrity. Run: node tools/gen-sri.mjs
 *   node tools/gen-sri.mjs --check   fail if the manifest drifts from dist/
 *
 * The build runs this itself; check-sri is the CI gate.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const DIST = join(ROOT, "dist");
const OUT = join(DIST, "contour.sri.json");
const CHECK = process.argv.includes("--check");

function sri(bytes) {
  return "sha384-" + createHash("sha384").update(bytes).digest("base64");
}

function collect(dir, prefix = "") {
  const out = {};
  for (const name of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const rel = prefix ? `${prefix}/${name.name}` : name.name;
    if (name.isDirectory()) Object.assign(out, collect(join(dir, name.name), rel));
    // build-manifest.json is excluded: build:manifest rewrites it after
    // build:core, and it is provenance, not a loadable bundle.
    else if (/\.(css|js|json|svg|woff2)$/.test(name.name) && name.name !== "contour.sri.json" && name.name !== "build-manifest.json") {
      out[rel] = sri(readFileSync(join(dir, name.name)));
    }
  }
  return out;
}

if (!existsSync(DIST)) {
  console.error("gen-sri: dist/ is missing — run `node tools/build.mjs`");
  process.exit(1);
}

const manifest = { algorithm: "sha384", files: collect(DIST) };
const bytes = JSON.stringify(manifest, null, 2) + "\n";
// The manifest cannot hash itself; a second pass after writing would still
// differ (its own bytes change). Exclude it from its own file list — the
// collect() above already skips contour.sri.json, so --check is stable.

if (CHECK) {
  const have = existsSync(OUT) ? readFileSync(OUT, "utf8") : null;
  if (have !== bytes) {
    console.error("gen-sri: FAIL — dist/contour.sri.json is stale or absent; run node tools/build.mjs");
    process.exit(1);
  }
  console.log(`gen-sri: OK — ${Object.keys(manifest.files).length} files hashed.`);
  process.exit(0);
}

writeFileSync(OUT, bytes);
console.log(`gen-sri: wrote dist/contour.sri.json (${Object.keys(manifest.files).length} files)`);
