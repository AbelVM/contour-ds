/**
 * Shared source-file utilities for build and audit tools.
 *
 * Multiple scripts re-read `src/css`, `src/js/wc`, and `src/css/fonts`
 * directories independently. This module owns those enumerations in one
 * place so a new source file is discovered by every consumer consistently.
 */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");

const CSS_DIR = join(root, "src/css");
const FONTS_DIR = join(CSS_DIR, "fonts");
const WC_DIR = join(root, "src/js", "wc");

/** List every CSS sheet in src/css, sorted. */
export const listCssSheets = () =>
  readdirSync(CSS_DIR).filter((f) => f.endsWith(".css")).sort();

/** List every font file in src/css/fonts, sorted (excludes OFL.txt). */
export const listFontFiles = () =>
  readdirSync(FONTS_DIR).filter((f) => f !== "OFL.txt").sort();

/** List every WC fragment in src/js/wc, sorted (excludes index.mjs and hydrate.mjs). */
export const listWcFragments = () => {
  const nonFragments = new Set(["index.mjs", "hydrate.mjs"]);
  return readdirSync(WC_DIR)
    .filter((f) => f.endsWith(".mjs") && !nonFragments.has(f))
    .sort();
};

/** Read a CSS sheet from src/css by basename. */
export const readCssSheet = (name) =>
  readFileSync(join(CSS_DIR, name), "utf8");

/** Read a WC fragment from src/js/wc by basename. */
export const readWcFragment = (name) =>
  readFileSync(join(WC_DIR, name), "utf8");

/** Read ds.js from src/js. */
export const readDsJs = () =>
  readFileSync(join(root, "src/js/ds.js"), "utf8");

/** Read index.html from the project root. */
export const readIndexHtml = () =>
  readFileSync(join(root, "index.html"), "utf8");

/** Read the contour-mark.svg from src/svg. */
export const readContourMarkSvg = () =>
  readFileSync(join(root, "src/svg/contour-mark.svg"), "utf8");
