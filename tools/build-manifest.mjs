#!/usr/bin/env node
/**
 * Manifest-only build step (R24 build-order fix).
 *
 * `tools/build.mjs` no longer writes the manifest — it is produced here, after
 * `build:guide` regenerates `index.html`, so the manifest always records the
 * post-guide source hashes. The build order is:
 *
 *   build:core  →  build:guide  →  build:manifest  →  build:storybook
 *
 * It deliberately does not rebuild dist/: a gate that fixed what it measures
 * would pass on a tree nobody reviewed. It re-hashes the sources and re-stats
 * the outputs, exactly as build.mjs did, and writes the same shape.
 *
 * With `--storybook-only` it writes only `storybook/build-manifest.json`, for
 * use after `storybook build` which may have cleared the storybook/ directory.
 * `dist/build-manifest.json` is left untouched (it was already written by
 * `build:manifest` and nothing in the storybook build changes dist/).
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";
import { execSync } from "node:child_process";

import { manifestSources, digest } from "./lib/manifest-sources.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const dist = join(root, "dist");

const storybookOnly = process.argv.includes("--storybook-only");

if (!storybookOnly && !existsSync(join(dist, "contour.components.json"))) {
  console.error("build-manifest: dist/ is absent — run `npm run build:core` first.");
  process.exit(1);
}

// Output sizes, recomputed from the dist/ files that already exist.
const outputs = {};
if (!storybookOnly) {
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
}

let sourceRevision = null;
try {
  sourceRevision = execSync("git rev-parse HEAD", { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim() || null;
} catch (e) { sourceRevision = null; }

// R32-01/R32-32: one generated identity artifact. The package version travels
// with the commit SHA so every surface stamped from this manifest names the
// same release, rather than a hand-maintained count that drifts.
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

const manifest = {
  version: pkg.version,
  // R37-011: no wall-clock `builtAt` — it churned the committed manifest on
  // every rebuild, breaking byte fixed-point. Provenance is sourceRevision
  // plus the per-source sha256 hashes below, which is what gates compare.
  sourceRevision,
  sources: Object.fromEntries(
    manifestSources.map((p) => {
      const buf = readFileSync(p);
      return [p.slice(root.length + 1), { bytes: buf.length, mtimeMs: statSync(p).mtimeMs, sha256: digest(buf) }];
    }),
  ),
  outputs,
};

// R35-037: the Storybook *site* is built from more than src/ — the stories and
// the .storybook config are inputs too, and the overview prose (stories/*.mdx)
// is where the published component/token counts live. The dist manifest must
// not name them (they are not dist inputs, so check-size would read a story
// edit as a stale dist), so they ride in a separate key the storybook copy
// carries and check-storybook-stale compares.
const storybookSources = {};
for (const dir of ["stories", ".storybook"]) {
  const abs = join(root, dir);
  if (!existsSync(abs)) continue;
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else {
        const buf = readFileSync(p);
        storybookSources[relative(root, p)] = { bytes: buf.length, mtimeMs: statSync(p).mtimeMs, sha256: digest(buf) };
      }
    }
  };
  walk(abs);
}

const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
const storybookManifestText = `${JSON.stringify({ ...manifest, storybookSources }, null, 2)}\n`;

// storybook/ is a committed, deployed artifact served by GitHub Pages with no
// build step. The Storybook builder does not produce a build-manifest.json, so
// it is derived here from dist/ rather than copied by hand — a manual copy is
// exactly how the committed site's manifest goes stale, and check-storybook-stale
// then measures an old hash set against the live sources.
const storybookDir = join(root, "storybook");
if (!existsSync(storybookDir)) mkdirSync(storybookDir, { recursive: true });
writeFileSync(join(storybookDir, "build-manifest.json"), storybookManifestText, "utf-8");

if (!storybookOnly) {
  writeFileSync(join(dist, "build-manifest.json"), manifestText, "utf-8");
  console.log(`build-manifest: wrote dist/build-manifest.json and storybook/build-manifest.json (${Object.keys(manifest.sources).length} sources, ${Object.keys(outputs).length} outputs)`);
} else {
  console.log(`build-manifest: wrote storybook/build-manifest.json (${Object.keys(manifest.sources).length} sources, ${Object.keys(outputs).length} outputs)`);
}
