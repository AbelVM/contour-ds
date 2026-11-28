/**
 * Shared build-manifest source list and hash helpers.
 *
 * `tools/build.mjs`, `tools/build-manifest.mjs`, `tools/check-size.mjs` and
 * `tools/check-storybook-stale.mjs` all consume the same source list and the
 * same sha256-compare pattern. This module owns them in one place so a new
 * build input is added once, not in three files.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { listCssSheets, listFontFiles, listWcFragments } from "./source-files.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");

/** Every file the build consumes, so a change to any of them trips the
 *  stale-dist guard. Identical in build.mjs and build-manifest.mjs. */
export const manifestSources = [
  ...listCssSheets().map((f) => join(root, "src/css", f)),
  ...listFontFiles().map((f) => join(root, "src/css/fonts", f)),
  join(root, "src/js/ds.js"),
  // WC fragments (excludes index.mjs and hydrate.mjs — those are listed below
  // because they are build inputs even though they are not consumer fragments).
  ...listWcFragments().map((f) => join(root, "src/js/wc", f)),
  // index.mjs is stamped with the package version by the build; hydrate.mjs is
  // the guide's lazy-hydration hook. Both affect shipped output and must be
  // tracked for staleness detection.
  join(root, "src/js/wc/index.mjs"),
  join(root, "src/js/wc/hydrate.mjs"),
  join(root, "src/svg/contour-mark.svg"),
  join(root, "index.html"),
];

/** sha256, truncated the way the manifest records it. */
export const digest = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 16);

/** Compare every source named in a manifest against what is on disk now.
 *  Returns { stale: string[], missing: string[] }. */
export const compareSources = (manifest, rootDir = root) => {
  const sources = manifest.sources || {};
  const names = Object.keys(sources);
  const stale = [];
  const missing = [];
  for (const rel of names) {
    const abs = join(rootDir, rel);
    if (!existsSync(abs)) { missing.push(rel); continue; }
    const recorded = sources[rel].sha256;
    const actual = digest(readFileSync(abs));
    if (recorded && recorded !== actual) stale.push(rel);
  }
  return { stale, missing };
};
