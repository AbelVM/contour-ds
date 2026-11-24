#!/usr/bin/env node
/**
 * Manifest-only build step (R24 build-order fix).
 *
 * `tools/build.mjs` writes `dist/build-manifest.json` at the END of a full
 * build, hashing every source it consumed — including `index.html`. But the
 * `build` script runs `build:guide` (which regenerates `index.html` from the
 * fragments) AFTER `build:core`, so the manifest written by `build:core` is
 * already stale by the time `build:guide` finishes: `check-storybook-stale`
 * then fails on a tree nobody edited.
 *
 * This step re-derives ONLY the manifest from the sources and the dist/ files
 * that already exist, so the build order can be:
 *
 *   build:core  →  build:guide  →  build:manifest  →  build:storybook
 *
 * It deliberately does not rebuild dist/: a gate that fixed what it measures
 * would pass on a tree nobody reviewed. It re-hashes the sources and re-stats
 * the outputs, exactly as build.mjs does, and writes the same shape.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { execSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const dist = join(root, "dist");

if (!existsSync(join(dist, "contour.components.json"))) {
  console.error("build-manifest: dist/ is absent — run `npm run build:core` first.");
  process.exit(1);
}

// The source list, identical to build.mjs's manifestSources.
const manifestSources = [
  ...readdirSync(join(root, "src/css")).filter((f) => f.endsWith(".css")).map((f) => join(root, "src/css", f)),
  ...readdirSync(join(root, "src/css/fonts")).map((f) => join(root, "src/css/fonts", f)),
  join(root, "src/js/ds.js"),
  ...readdirSync(join(root, "src/js/wc")).filter((f) => f.endsWith(".mjs")).map((f) => join(root, "src/js/wc", f)),
  join(root, "src/svg/contour-mark.svg"),
  join(root, "index.html"),
];

// Output sizes, recomputed from the dist/ files that already exist.
const outputs = {};
for (const f of ["contour.css", "contour.min.css", "contour.js", "contour.min.js", "contour.tokens.json", "contour.themes.json", "contour.components.json", "docs/index.json", "registry/registry.json", "svg/contour-mark.svg"]) {
  const p = join(dist, f);
  if (existsSync(p)) outputs[f] = statSync(p).size;
}
if (existsSync(join(dist, "surfaces"))) {
  for (const f of readdirSync(join(dist, "surfaces"))) {
    if (f.endsWith(".min.css")) outputs[`surfaces/${f}`] = statSync(join(dist, "surfaces", f)).size;
  }
}
for (const f of readdirSync(dist)) {
  if (/^contour-wc-.*\.esm\.min\.js$/.test(f)) outputs[f] = statSync(join(dist, f)).size;
}

let sourceRevision = null;
try {
  sourceRevision = execSync("git rev-parse HEAD", { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim() || null;
} catch (e) { sourceRevision = null; }

const manifest = {
  builtAt: new Date().toISOString(),
  sourceRevision,
  sources: Object.fromEntries(
    manifestSources.map((p) => {
      const buf = readFileSync(p);
      return [p.slice(root.length + 1), { bytes: buf.length, mtimeMs: statSync(p).mtimeMs, sha256: createHash("sha256").update(buf).digest("hex").slice(0, 16) }];
    }),
  ),
  outputs,
};

writeFileSync(join(dist, "build-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf-8");
console.log(`build-manifest: wrote dist/build-manifest.json (${Object.keys(manifest.sources).length} sources, ${Object.keys(outputs).length} outputs)`);