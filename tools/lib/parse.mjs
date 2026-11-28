/**
 * Shared parsing utilities for build tools.
 *
 * `gen-editor-metadata.mjs` and `gen-cem.mjs` both parsed
 * `HTMLElementTagNameMap` from `contour.d.ts` with identical logic. This
 * module owns that parsing in one place.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Extract "tag-name": InterfaceName pairs from HTMLElementTagNameMap in a .d.ts file. */
export const parseRegisteredTags = (dts) => {
  const mapMatch = dts.match(/interface HTMLElementTagNameMap\s*\{([\s\S]*?)\n\s*\}/);
  if (!mapMatch) throw new Error("HTMLElementTagNameMap not found in contour.d.ts");
  const tags = new Map();
  for (const m of mapMatch[1].matchAll(/"([^"]+)":\s*([^;]+);/g)) tags.set(m[1], m[2].trim());
  return tags;
};

/** Read a JSON file from dist/ and parse it. */
export const readDistJson = (root, name) => {
  const DIST = join(root, "dist");
  return JSON.parse(readFileSync(join(DIST, name), "utf8"));
};
