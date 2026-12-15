/**
 * Build the distributable version of Contour.
 *
 * The design system itself needs no build step — `src/css/ds.css` is the whole
 * thing and can be linked straight from a file system. This script exists
 * for the other case: shipping a single file, minified, with the assets
 * beside it.
 *
 *     node tools/build.mjs
 *
 * The output is the design system and nothing else: no style guide, no
 * starter templates, no guide-only artwork.
 *
 * `dist/docs/` is the one guide-derived thing that ships, and it tests the rule
 * rather than bending it: it carries the guide's prose and pointers, and no
 * markup, CSS, artwork or URL. tools/check-docs.mjs asserts exactly that, so
 * "the system and nothing else" is a checked property instead of a sentence
 * somebody has to keep honest by hand. It exists because an agent that installs
 * the package should read the documentation of the version it installed, and
 * `index.html` is a good human artifact and a poor machine one.
 *
 * Output:
 *   dist/contour.css          the bundled, readable stylesheet
 *   dist/contour.min.css      the same, minified
 *   dist/contour.js           the optional enhancement
 *   dist/contour.min.js       the same, minified
 *   dist/contour.tokens.json  the token layer, as a DTCG 2025.10 Format document
 *   dist/contour.themes.json  the dark branch of every light-dark() pair, as a
 *                             Resolver document — the Format Module gives a token
 *                             one value, so the theme axis cannot live there
 *   dist/svg/contour-mark.svg the brand mark
 */

import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import { dirname, join } from "node:path";

import { minifyCss, minifyJs } from "./lib/minify.mjs";
import { listWcFragments, listFontFiles } from "./lib/source-files.mjs";
import { buildDocuments } from "./lib/dtcg.mjs";
import { buildComponentsDocument } from "./lib/components.mjs";
import { buildDocs, guideProvenance, readGuide, stampTables } from "./lib/docs.mjs";
import { buildRegistry, registryJson } from "./lib/registry.mjs";
import { inventory } from "./lib/inventory.mjs";
import { buildAgentRules, agentRulesJson } from "./lib/agent-rules.mjs";
import { generateTypes } from "./gen-types.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const dist = join(root, "dist");

// The single source of truth for the version is package.json. The build reads
// it once and stamps it into every bundle that carries a version string, so a
// release that bumps package.json cannot ship a bundle that still reports the
// old version (the R22 review found CONTOUR_VERSION hardcoded at "1.7.0" while
// package.json was "1.7.2").
const PKG_VERSION = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;

/**
 * Replace the hardcoded `CONTOUR_VERSION = "x.y.z"` in a source fragment with
 * the version from package.json. Returns the code unchanged if the fragment
 * does not carry a version string.
 * @param {string} code
 * @returns {string}
 */
function stampVersion(code) {
  return code.replace(/(CONTOUR_VERSION\s*=\s*")[^"]+(")/, `$1${PKG_VERSION}$2`);
}

const LAYER_ORDER = "@layer tokens, base, components, utilities;";

/**
 * Read a CSS file and inline its `@import` statements.
 * @param {string} file
 * @param {Set<string>} seen
 * @returns {string}
 */
function inline(file, seen = new Set()) {
  const path = join(root, file);
  if (seen.has(path)) return "";
  seen.add(path);

  const source = readFileSync(path, "utf-8");

  const withLayer = source.replace(
    /@import\s+url\(["']?([^"')]+)["']?\)\s*layer\(([^)]+)\)\s*;/g,
    (_, target, layer) => {
      const resolved = join(dirname(file), target);
      const inlined = inline(resolved, seen);
      // If the inlined content already declares its own @layer, don't double-wrap.
      // Component files declare @layer components { ... } for standalone importability;
      // ds.css imports them with layer(components). Strip leading comments/whitespace to check.
      const trimmed = inlined.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, "").trimStart();
      if (trimmed.startsWith("@layer")) {
        return inlined;
      }
      // Preserve the layer() semantics of the @import: wrap the inlined
      // sheet in its named layer so unlayered rules in the source cannot
      // escape into the bundle's top level.
      return `@layer ${layer.trim()} {\n${inlined}\n}`;
    },
  );

  // Both forms are substituted in sequence, not one-or-the-other. A file that
  // mixes them — ds.css does — would otherwise resolve its layered imports and
  // leave the plain one sitting in the bundle as an unresolved @import, which
  // still works off a disk and silently breaks for every consumer who inlines
  // or re-hosts the stylesheet.
  return withLayer.replace(/@import\s+url\(["']?([^"')]+)["']?\)\s*;/g, (_, target) => {
    // A sheet that declares its OWN layers: the light-dark() fallback spans
    // tokens and utilities, so no single layer() clause could express it, and
    // inlining it as written is the only reading that keeps both.
    const resolved = join(dirname(file), target);
    if (seen.has(join(root, resolved))) return "";
    return inline(resolved, seen);
  });
}

/**
 * Assert that no style rule sits at the top level of a bundle outside an
 * `@layer` block. Unlayered normal declarations outrank every layered rule,
 * which is the cascade inversion this gate exists to prevent.
 * @param {string} css
 */
function assertNoUnlayeredRules(css) {
  // Strip comments.
  const src = css.replace(/\/\*[\s\S]*?\*\//g, " ");
  let depth = 0;
  let i = 0;
  // We scan for `{` and `}` tracking depth; an opening brace at depth 0 is a
  // top-level block. It is legal only if it opens an @layer (or another
  // wrapping at-rule) — never a bare selector list.
  let violations = [];
  // Find each top-level block opener.
  const re = /\{/g;
  let m;
  // We'll walk manually.
  let idx = 0;
  let buf = "";
  // Collect segments: track depth, record opener context.
  let d = 0;
  let lastNonWs = "";
  // iterate char by char
  let j = 0;
  const n = src.length;
  while (j < n) {
    const ch = src[j];
    if (ch === "{") {
      if (d === 0) {
        // gather the preceding statement
        const stmt = buf.trim();
        const isLayer = /^@layer\b/.test(stmt);
        const isWrap = /^@(media|supports|keyframes|container|scope|page|font-face|property)\b/.test(stmt);
        if (!isLayer && !isWrap && stmt.length > 0) {
          violations.push(stmt.slice(0, 80));
        }
      }
      d += 1;
      buf = "";
      j += 1;
      continue;
    }
    if (ch === "}") {
      d = Math.max(0, d - 1);
      buf = "";
      j += 1;
      continue;
    }
    if (ch === ";") {
      // statement boundary at depth 0 (e.g. @layer reset, tokens, ...;)
      buf = "";
      j += 1;
      continue;
    }
    buf += ch;
    j += 1;
  }
  if (violations.length) {
    console.error("build: unlayered top-level rules in bundle:");
    for (const v of violations.slice(0, 20)) console.error("  " + v);
    process.exit(1);
  }
}

// ---------------------------------------------------------------------------

// -- Fragment list, asserted before anything is written ----------------------
// This runs before the rmSync below on purpose: a build that refuses the tree
// must leave the last good dist/ standing. It used to sit ~130 lines further
// down, so a new fragment in src/js/wc/ that nobody had listed wiped dist/ and
// then exited 1 — and `npm pack`'s prepack, which is how the consumer tarball
// is produced, took the built package down with it.
const wcFragNames = [
  "core-events.mjs", "core-messages.mjs", "core-format.mjs", "core-geo.mjs", "core-url.mjs", "core.mjs", "svg.mjs", "glyph.mjs", "behaviours.mjs", "states.mjs", "content.mjs", "dashboard.mjs", "data.mjs", "data-readout.mjs", "data-table.mjs", "data-chart.mjs", "data-chart-extra.mjs", "data-buffer.mjs", "chart-canvas.mjs", "chart-worker.mjs", "chart-dom.mjs", "data-gauge.mjs", "data-series.mjs", "data-legend.mjs", "data-geo.mjs", "data-export.mjs", "data-glyphs.mjs", "docs.mjs",
  "feedback.mjs", "forms.mjs", "forms-field.mjs", "forms-controls.mjs", "forms-input.mjs", "forms-groups.mjs", "interaction.mjs", "layout.mjs", "map-shared.mjs", "map-controls.mjs", "map-layers.mjs", "map-area.mjs", "map-shell.mjs", "map-legend.mjs", "map.mjs",
  "misc.mjs", "navigation.mjs", "navigation-menu.mjs", "navigation-shell.mjs", "navigation-tree.mjs", "ui-atoms.mjs", "ui-feedback.mjs", "ui-menus.mjs", "ui-overlays.mjs", "ui-popovers.mjs", "ui-palettes.mjs", "ui-inputs.mjs", "ui-pickers.mjs", "ui-fields.mjs", "ui-data.mjs", "ui-lists.mjs", "ui-grids.mjs", "registration.mjs", "shadow.mjs", "device.mjs",
];
// Assert the fragment list matches the directory (BY2-I7): a new fragment
// landing in src/js/wc/ must not miss every surface bundle silently.
// Two files are deliberately not consumer fragments: index.mjs is the all-in
// entry, and hydrate.mjs is the guide's lazy-hydration hook (R26-92). core.mjs
// is concatenated into every bundle, so machinery that only a long document
// needs lives in its own module and costs consumers nothing.
const _wcDir = listWcFragments();
const _wcListed = [...wcFragNames].sort();
if (JSON.stringify(_wcDir) !== JSON.stringify(_wcListed)) {
  console.error("build: wcFragNames out of sync with src/js/wc/:");
  console.error("  in dir, not listed:", _wcDir.filter((f) => !_wcListed.includes(f)));
  console.error("  listed, not in dir:", _wcListed.filter((f) => !_wcDir.includes(f)));
  process.exit(1);
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// -- The stylesheet ---------------------------------------------------------
const bundled = inline("src/css/ds.css");
const css = `${LAYER_ORDER}\n${bundled.trim()}\n`;
assertNoUnlayeredRules(css);
writeFileSync(join(dist, "contour.css"), css, "utf-8");

const minifiedCss = minifyCss(css);
writeFileSync(join(dist, "contour.min.css"), `${minifiedCss}\n`, "utf-8");
// CSS side-effect imports: wildcard declarations so `import "contour-ds/contour.css"` type-checks with no consumer shim (P21).
writeFileSync(join(dist, "contour-css.d.ts"), 'declare module "contour-ds/*.css" { const css: string; export default css; }\ndeclare module "contour-ds/contour.css" { const css: string; export default css; }\ndeclare module "contour-ds/contour.min.css" { const css: string; export default css; }\ndeclare module "contour-ds/hljs.css" { const css: string; export default css; }\ndeclare module "contour-ds/map-chrome/*.css" { const css: string; export default css; }\ndeclare module "contour-ds/surfaces/*.css" { const css: string; export default css; }\n', "utf-8");

// -- Opt-in single-file bundle (--single) ---------------------------------
// Inlines the self-hosted fonts as data URIs so a consumer can ship ONE file.
// Off by default: it bloats the CSS by ~260 kB and defeats font caching.
if (process.argv.includes("--single")) {
  let singleCss = css;
  const fontsDir = join(root, "src/css/fonts");
  for (const f of readdirSync(fontsDir).filter((x) => x.endsWith(".woff2"))) {
    const b64 = readFileSync(join(fontsDir, f)).toString("base64");
    const dataUri = `data:font/woff2;base64,${b64}`;
    singleCss = singleCss.replace(new RegExp(`fonts/${f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "g"), dataUri);
  }
  const singleMin = minifyCss(singleCss);
  writeFileSync(join(dist, "contour.single.min.css"), `${singleMin}\n`, "utf-8");
  console.log(`  contour.single.min.css ${ (singleMin.length/1024).toFixed(1)} kB (fonts inlined)`);
}

// -- The per-surface bundles -------------------------------------------------
// The component layer is split by audience, and the README has always said a
// product that needs one surface can take one file. Until now `dist/` proved
// it: the only bundle shipped was the whole system, so the claim was about
// `src/`, not about what a consumer downloads.
//
// `patterns.css` was composition, not audience — the dash, docs and landing
// shells sat in one file, so it rode in core. It is now carved by audience
// (patterns-landing/docs/dashboard) with the recipe frame, workspace shell
// and affordance specimen left in core (patterns-core/workspace).
// The core list is DERIVED from ds.css rather than written out beside it. It was
// a hand-maintained array, which is a second enumeration of the same fact: a
// sheet added to ds.css — as the light-dark() fallback just was — lands in
// `contour.css` and in no surface bundle, and every gate stayed green while that
// happened. `inline()` resolves ds.css's own imports, so ds.css is the source of
// truth for what the system contains.
const dsImports = [
  ...readFileSync(join(root, "src/css/ds.css"), "utf8").matchAll(/@import\s+url\(["']?\.\/([^"')]+)["']?\)/g),
].map((m) => m[1]);

// A component file split by audience stays out of the bundle that does not need
// it; everything else ds.css imports is core to all four surfaces.
const SURFACE_ONLY = {
  "components-docs.css": "docs",
  "components-data-dashboard.css": "data",
  "components-data-charts.css": "data",
  "components-data-tables.css": "data",
  "components-data-maps.css": "data",
  "components-data-widgets.css": "data",
  "components-landing.css": "landing",
  "patterns-landing.css": "landing",
  "patterns-docs.css": "docs",
  "patterns-dashboard.css": "data",
};
const CORE = dsImports.filter((f) => !(f in SURFACE_ONLY));
const SURFACES = {
  core: CORE,
  docs: [...CORE, "components-docs.css", "patterns-docs.css"],
  data: [
    ...CORE,
    "components-data-dashboard.css",
    "components-data-charts.css",
    "components-data-tables.css",
    "components-data-maps.css",
    "components-data-widgets.css",
    "patterns-dashboard.css",
  ],
  landing: [...CORE, "components-landing.css", "patterns-landing.css"],
};

// The derivation is only trustworthy if it is checked. The rule is NOT "every
// import in every bundle" — that would delete the whole point of a per-surface
// bundle, and a first draft of this assertion failed the build for exactly that
// reason. The rule is: a shared sheet must reach all four surfaces, and a sheet
// split by audience must reach its own surface and no other.
const bundleErrors = [];
for (const f of dsImports) {
  if (!existsSync(join(root, "src/css", f))) bundleErrors.push(`ds.css imports ./${f}, which does not exist in src/css`);
  const home = SURFACE_ONLY[f];
  for (const [surface, files] of Object.entries(SURFACES)) {
    const inBundle = files.includes(f);
    if (home === undefined && !inBundle) bundleErrors.push(`./${f} is shared but the ${surface} bundle omits it`);
    if (home !== undefined && inBundle !== (surface === home)) {
      bundleErrors.push(
        `./${f} belongs to the ${home} surface, and the ${surface} bundle ${inBundle ? "carries it anyway" : "is missing it"}`,
      );
    }
  }
}
if (bundleErrors.length) {
  console.error("build: the surface bundles do not cover ds.css");
  for (const e of bundleErrors) console.error("  " + e);
  process.exit(1);
}

const surfacesDir = join(dist, "surfaces");
mkdirSync(surfacesDir, { recursive: true });

const bundleOf = (files) =>
  `${LAYER_ORDER}\n${files.map((f) => readFileSync(join(root, "src/css", f), "utf-8").trim()).join("\n")}\n`;

const surfaceSizes = {};
for (const [name, files] of Object.entries(SURFACES)) {
  const bundle = bundleOf(files);
  assertNoUnlayeredRules(bundle);
  // The @font-face `url("fonts/…")` paths resolve relative to the stylesheet.
  // A surface bundle lives one level deeper (dist/surfaces/) than dist/, so the
  // same relative path would resolve to dist/surfaces/fonts/ — which does not
  // ship — and the consumer's browser 404s every font (R34-66). Re-point the
  // surface copy at the package's dist/fonts/ with `../fonts/`.
  const min = minifyCss(bundle).replace(/url\((['"]?)fonts\//g, 'url($1../fonts/');
  writeFileSync(join(surfacesDir, `contour-${name}.min.css`), `${min}\n`, "utf-8");
  surfaceSizes[`surfaces/contour-${name}.min.css`] = Buffer.byteLength(min, "utf8") + 1;
}

// -- The script -------------------------------------------------------------
const js = readFileSync(join(root, "src/js/ds.js"), "utf-8");
writeFileSync(join(dist, "contour.js"), js, "utf-8");
writeFileSync(join(dist, "contour.min.js"), `${await minifyJs(js)}\n`, "utf-8");

// ESM variant of the enhancement script (side-effectful; registers behaviour on import).
const jsEsm = `${js}\nexport {};\n`;
writeFileSync(join(dist, "contour.esm.js"), jsEsm, "utf-8");
writeFileSync(join(dist, "contour.esm.min.js"), `${await minifyJs(jsEsm)}\n`, "utf-8");

// -- Web components (optional progressive enhancement) ---------------------
// Source lives as ES modules under src/js/wc/; bundle into a classic script.
// wcFragNames and its assertion live above the rmSync, so a refused tree keeps
// the previous dist/.
const wcFrags = wcFragNames;
function stripWc(code, { stripExports = false } = {}) {
  code = code.replace(/^\s*import\s+[^;]*;?\s*$/gm, "");
  // Re-exports (`export { x } from './y.mjs'`) name a module the concatenated
  // bundle inlines under a different path; drop the line (the definition is
  // inlined with its home fragment). Local `export { x }` lists stay.
  code = code.replace(/^\s*export\s*\{[^}]*\}\s*from\s*['"][^'"]+['"]\s*;?\s*$/gm, "");
  if (stripExports) {
    code = code.replace(/^\s*export\s+/gm, "");
    code = code.replace(/^\s*export\s*\{[^}]*\}\s*;?\s*$/gm, "");
  }
  return code;
}

// R24-96: publish the version, namespace and ready signal from a bundle.
// `kind` is "var" for classic/IIFE bundles, "export var" for ESM bundles.
// Mirrors what dist/wc/index.mjs publishes for ESM consumers.
function publishBlock(kind) {
  return `
if (typeof window !== "undefined") {
  window.ContourVersion = CONTOUR_VERSION;
  if (!window.Contour) window.Contour = {
    format: { value: formatValue, number: (value, format, locale) => formatValue(value, format, locale), time: (value, locale) => { try { return new Intl.DateTimeFormat(locale || undefined).format(new Date(value)); } catch (e) { return String(value); } }, locale: (locale) => locale || (typeof navigator !== "undefined" ? navigator.language : "en") },
    markers: { shapes: MARKER_SHAPES, styles: markerStyles, assign: assignMarkers },
  };
  queueMicrotask(() => { try { window.dispatchEvent(new CustomEvent("contour:ready", { detail: { version: CONTOUR_VERSION, count: REGISTERED.length } })); } catch (e) {} });
}
`;
}
const wcBody = wcFrags.map((f) => stampVersion(stripWc(readFileSync(join(root, "src/js/wc", f), "utf-8"), { stripExports: true }))).join("\n");
// The all-in bundle carries the version string so a consumer can read it from
// the shipped bytes (R24-181): index.mjs is excluded from the bundle (it is
// stamped separately), so without this the monolith had no version at all.
const wcVersionStamp = `var CONTOUR_VERSION = ${JSON.stringify(PKG_VERSION)};\n`;
// R24-96: publish the version, namespace and ready signal from the bundle
// itself, not only from the excluded index.mjs entry. A consumer loading
// contour-wc.min.js (the IIFE the guide and templates use) gets the same
// window.ContourVersion / window.Contour / contour:ready contract that
// dist/wc/index.mjs publishes for ESM consumers.
const wcPublish = publishBlock("var");
const wc = `(function () {\n  "use strict";\n${wcVersionStamp}${wcBody}\n${wcPublish}})();\n`;
writeFileSync(join(dist, "contour-wc.js"), wc, "utf-8");
writeFileSync(join(dist, "contour-wc.min.js"), `${await minifyJs(wc)}\n`, "utf-8");
console.log("  BUILD: WC IIFE minified");

// -- Web components (ESM modules, preserved for tree-shaking) --------------
// Copy the source modules verbatim so a bundler can import only what it needs.
// index.mjs carries the version string, so it is stamped rather than copied
// verbatim; the fragments are copied as-is (they carry no version).
const wcOutDir = join(dist, "wc");
mkdirSync(wcOutDir, { recursive: true });
for (const f of wcFragNames) {
  copyFileSync(join(root, "src/js/wc", f), join(wcOutDir, f));
}
writeFileSync(join(wcOutDir, "index.mjs"), stampVersion(readFileSync(join(root, "src/js/wc/index.mjs"), "utf-8")), "utf-8");
console.log("  BUILD: WC ESM modules copied");

// Version stamping assertion: the shipped index.mjs must report the package.json
// version, not the source-time fallback. A drift here means the stamp was
// skipped or the regex missed, and the published `window.ContourVersion` would
// lie (the R22 review found CONTOUR_VERSION hardcoded at "1.7.0" while
// package.json was "1.7.2").
const shippedIndex = readFileSync(join(wcOutDir, "index.mjs"), "utf-8");
const shippedVersion = shippedIndex.match(/CONTOUR_VERSION\s*=\s*"([^"]+)"/);
if (!shippedVersion || shippedVersion[1] !== PKG_VERSION) {
  console.error(`build: CONTOUR_VERSION stamp mismatch — shipped "${shippedVersion?.[1] || '(missing)'}", package.json "${PKG_VERSION}"`);
  process.exit(1);
}
console.log("  BUILD: WC version stamp verified");

// -- Web components (ESM bundle, tree-shakeable) ---------------------------
// Same fragments, but kept as an ES module: imports are dropped (everything
// is inlined) while `export` declarations survive, so a bundler can drop
// unused exports. Registration side effects still run on import.
const wcEsmBody = wcFrags.map((f) => stampVersion(stripWc(readFileSync(join(root, "src/js/wc", f), "utf-8")))).join("\n");
console.log("  BUILD: WC ESM monolith body done");
// Same version stamp as the IIFE bundle: the ESM monolith excludes index.mjs,
// so it carries the version explicitly (R24-181).
const wcEsmVersionStamp = `export var CONTOUR_VERSION = ${JSON.stringify(PKG_VERSION)};\n`;
// R24-96: same publish block as the IIFE (see above), so an ESM consumer who
// imports the monolith gets window.ContourVersion / window.Contour /
// contour:ready without also importing the excluded index.mjs.
const wcEsmPublish = publishBlock("export var");
const wcEsm = `${wcEsmVersionStamp}${wcEsmBody}\n${wcEsmPublish}`;
writeFileSync(join(dist, "contour-wc.esm.js"), wcEsm, "utf-8");
writeFileSync(join(dist, "contour-wc.esm.min.js"), `${await minifyJs(wcEsm)}\n`, "utf-8");
console.log("  BUILD: WC ESM monolith minified");

// -- Web components (per-family ESM bundles, tree-shakeable) --------------
// R31-020 option (a): the shared core (core + svg + behaviours + states) ships
// once as contour-wc-core.esm.js. Each family bundle IMPORTS it instead of
// inlining a private copy, so a page that loads two families shares one
// ContourBase, one REGISTERED and one ContourElements registry. registration.mjs
// and shadow.mjs are optional augmentations a family inlines (they register the
// simple/shadow wrappers). The monolith stays self-contained (it inlines
// everything and does not import the core).
const WC_SHARED = ["core-events.mjs", "core-messages.mjs", "core-format.mjs", "core-geo.mjs", "core-url.mjs", "core.mjs", "svg.mjs", "behaviours.mjs", "states.mjs", "device.mjs"];
const WC_AUGMENT = ["registration.mjs", "shadow.mjs"];
const WC_CORE = [...WC_SHARED, ...WC_AUGMENT];

// The names a family bundle imports from the shared core: the union of every
// name the shared modules export, so a family's inlined fragments (whose own
// imports were stripped) resolve against the core's exports.
const SHARED_EXPORTS = [
  "CLASS_ONLY", "CONTOUR_EVENTS", "ContourBase", "MERCATOR_MAX_LAT", "MODS", "OBSERVED", "REGISTERED",
  "applyLabel", "bearing", "clampLat", "contourId", "cssLength", "define", "flagOn", "flagOnValue",
  "formatValue", "haversine", "headingTag", "iconMarkup", "isRtl", "labelText", "levelFromAttributes", "brownoutLevelFrom", "shouldShed", "brownoutDetailFor",
  "mercatorResolution", "navKey", "normaliseLng", "onDispose", "safeColor", "safeHref", "sanitizeHtml",
  "setHTML", "simple", "statusIcon", "supportsUntilFound", "unwrapBounds", "warnBadJson", "wcEmitOverlay", "copyFeedback",
  "syncTabs", "wakeLock", "setBadge", "haptic", "saveFile",
  "withBrownout",
  "PROPERTY_FIELDS", "normalizeProperty", "propertyDescriptor", "propertyTypeOf",
  "contourDiagnosticsEnabled", "setContourDiagnostics",
  "MARKER_SHAPES", "arcPath", "assignMarkers", "barRects", "compassNeedle", "contourPaths", "donutSlices",
  "isMissing", "marchingSquares", "markerStyles", "niceTicks", "polylinePoints", "scaleBarTicks", "smoothPath",
  "modalContain", "wcReset", "wireCombobox", "wireCopy", "wireMenu", "wirePagination", "wireRemovable",
  "wireSegmented", "wireTabs", "wireTree",
  "STATE_FALLBACK", "loadRemote", "parseArrayAttr", "remoteData", "remoteInvalidate", "remoteRefresh",
  "remoteVisible", "renderEmpty", "renderStates", "stateLabel", "virtualRange", "watchViewport", "wireStates",
  // R38-I: Batch G/remainder additions the family bundles already used but
  // SHARED_EXPORTS lacked — every family referencing them threw
  // ReferenceError at call time (contour-chart dead in contour-wc-data).
  "renderJsonError", "clearJsonError", "readUrlState", "writeUrlState", "decimateMinMax", "setAnalysisState",
];

// R31-020 option (a): the shared core bundle. Core + svg + behaviours + states,
// with exports preserved, plus the version stamp and publish block. Family
// bundles import this instead of inlining a private copy, so one ContourBase /
// REGISTERED / ContourElements is shared across families on a page.
const wcCoreBody = WC_SHARED.map((f) => stampVersion(stripWc(readFileSync(join(root, "src/js/wc", f), "utf-8")))).join("\n");
const wcCoreEsm = `${wcEsmVersionStamp}${wcCoreBody}\n${wcEsmPublish}`;
writeFileSync(join(dist, "contour-wc-core.esm.js"), wcCoreEsm, "utf-8");
writeFileSync(join(dist, "contour-wc-core.esm.min.js"), `${await minifyJs(wcCoreEsm)}\n`, "utf-8");
console.log("  BUILD: WC shared core bundle done");

// R24-96: publish block appended to every family bundle so a consumer loading
// contour-wc-<family>.esm.js gets window.ContourVersion / window.Contour /
// contour:ready without also importing the excluded index.mjs entry. Mirrors
// wcEsmPublish (build.mjs:412) but uses export var for the ESM family context.
const familyPublish = publishBlock("export var");

const WC_FAMILIES = {
  navigation: ["navigation.mjs", "navigation-menu.mjs", "navigation-shell.mjs", "navigation-tree.mjs"],
  data: ["data.mjs", "data-readout.mjs", "data-table.mjs", "data-chart.mjs", "data-chart-extra.mjs", "data-buffer.mjs", "chart-canvas.mjs", "chart-worker.mjs", "chart-dom.mjs", "data-gauge.mjs", "data-series.mjs", "data-legend.mjs", "data-geo.mjs", "data-export.mjs", "data-glyphs.mjs", "glyph.mjs"],
  map: ["map-shared.mjs", "map-controls.mjs", "map-layers.mjs", "map-area.mjs", "map-shell.mjs", "map-legend.mjs", "map.mjs"],
  forms: ["forms.mjs", "forms-field.mjs", "forms-controls.mjs", "forms-input.mjs", "forms-groups.mjs"],
  ui: ["ui-atoms.mjs", "ui-feedback.mjs", "ui-menus.mjs", "ui-overlays.mjs", "ui-popovers.mjs", "ui-palettes.mjs", "ui-inputs.mjs", "ui-pickers.mjs", "ui-fields.mjs", "ui-data.mjs", "ui-lists.mjs", "ui-grids.mjs"],
  content: ["content.mjs"],
  dashboard: ["dashboard.mjs"],
  docs: ["docs.mjs"],
  feedback: ["feedback.mjs"],
  interaction: ["interaction.mjs"],
  layout: ["layout.mjs"],
  misc: ["misc.mjs"],
};

// A family bundle is core + its own fragment + the fragments of the families it
// depends on. `contour-dash-kpi-row` creates `contour-kpi`, which the data
// family defines; without this the dashboard bundle creates a tag it never
// defines and the row renders empty. The dependency is declared here rather
// than discovered by a consumer, and the gate below fails the build if a family
// creates a tag its bundle does not define.
const WC_DEPENDENCIES = {
  dashboard: ["data"],
};

// Shared-import audit (R38-I): a family source that imports a name from a
// shared module (core/states/behaviours/svg/device) but is missing from
// SHARED_EXPORTS ships a bundle that throws ReferenceError at call time —
// contour-chart was dead in contour-wc-data.esm.js for a release because
// renderJsonError/clearJsonError never made the list, and every gate that
// mounts elements loads the monolith (which inlines everything). Fail the
// build instead: every shared import of every family file must be listed,
// and every listed name must be declared in a shared source.
{
  const sharedSet = new Set(SHARED_EXPORTS);
  const sharedSrc = WC_SHARED.map((f) => readFileSync(join(root, "src/js/wc", f), "utf-8")).join("\n");
  const undeclared = SHARED_EXPORTS.filter((n) => !new RegExp(`(?:function|const|let|var|class)\\s+${n}\\b`).test(sharedSrc) && !new RegExp(`export\\s*\\{[^}]*\\b${n}\\b`).test(sharedSrc));
  const missing = [];
  for (const f of Object.values(WC_FAMILIES).flat()) {
    const s = readFileSync(join(root, "src/js/wc", f), "utf-8");
    for (const im of s.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/(core|states|behaviours|svg|device)\.mjs['"]/g)) {
      for (const raw of im[1].split(",")) {
        const name = raw.trim().split(/\s+as\s+/).pop().trim();
        if (name && !sharedSet.has(name)) missing.push(`${name} (imported by ${f})`);
      }
    }
  }
  if (undeclared.length || missing.length) {
    console.error("build: SHARED_EXPORTS audit failed:");
    for (const n of undeclared) console.error(`  listed but not declared in shared sources: ${n}`);
    for (const n of missing) console.error(`  used by a family but missing from SHARED_EXPORTS: ${n}`);
    process.exit(1);
  }
  console.log("  BUILD: SHARED_EXPORTS audit verified (family imports ⊆ list ⊆ shared declarations)");
}

// Verify the family map covers every fragment exactly once.
const allFamilyFiles = [...WC_CORE, ...Object.values(WC_FAMILIES).flat()].sort();
if (JSON.stringify(allFamilyFiles) !== JSON.stringify([...wcFragNames].sort())) {
  console.error("build: WC_FAMILIES does not cover wcFragNames exactly once:");
  console.error("  missing:", wcFragNames.filter((f) => !allFamilyFiles.includes(f)));
  console.error("  extra:", allFamilyFiles.filter((f) => !wcFragNames.includes(f)));
  process.exit(1);
}

const familySizes = {};
// Bundle-dependency gate (R18-50): every contour-* a family creates must be
// defined in that bundle (core + own + declared dependencies). A tag created
// but not defined renders as an unknown element, which is exactly what the
// dashboard bundle did with contour-kpi before the dependency was declared.
const tagDefsIn = (files) => {
  const tags = new Set();
  for (const f of files) {
    const s = readFileSync(join(root, "src/js/wc", f), "utf-8");
    for (const m of s.matchAll(/define\("(contour-[a-z0-9-]+)"/g)) tags.add(m[1]);
    for (const m of s.matchAll(/shadow\("contour-shadow-([a-z0-9-]+)"/g)) tags.add("contour-shadow-" + m[1]);
  }
  return tags;
};
for (const [family, files] of Object.entries(WC_FAMILIES)) {
  const depFiles = (WC_DEPENDENCIES[family] || []).flatMap((d) => WC_FAMILIES[d] || []);
  const defined = tagDefsIn([...WC_CORE, ...depFiles, ...files]);
  const created = new Set();
  for (const f of files) {
    const s = readFileSync(join(root, "src/js/wc", f), "utf-8");
    for (const m of s.matchAll(/createElement\("(contour-[a-z0-9-]+)"/g)) created.add(m[1]);
    for (const m of s.matchAll(/querySelector(?:All)?\("(contour-[a-z0-9-]+)/g)) created.add(m[1]);
  }
  const missing = [...created].filter((t) => !defined.has(t)).sort();
  if (missing.length) {
    console.error(`build: contour-wc-${family} creates tags its bundle does not define: ${missing.join(", ")}`);
    console.error("  declare the family in WC_DEPENDENCIES or stop creating the tag");
    process.exit(1);
  }
}
console.log("  BUILD: WC family dependency check done");
for (const [family, files] of Object.entries(WC_FAMILIES)) {
  const depFiles = (WC_DEPENDENCIES[family] || []).flatMap((d) => WC_FAMILIES[d] || []);
  // R31-020 option (a): the family imports the shared core (one ContourBase /
  // REGISTERED) and inlines only its augmentations (registration + shadow) and
  // its own fragments. The core's publish block fires contour:ready; the family
  // must NOT re-publish (that would fire ready twice and reset the version).
  // Tree-shaking: import only the shared names this family's inlined fragments
  // actually reference (word-boundary scan of the stripped bodies). Importing
  // all 95 names forced every bundler to retain the whole core surface.
  const inlinedSrc = [...WC_AUGMENT, ...depFiles, ...files]
    .map((f) => stripWc(readFileSync(join(root, "src/js/wc", f), "utf-8")))
    .join("\n");
  const usedShared = SHARED_EXPORTS.filter((n) => new RegExp(`\\b${n}\\b`).test(inlinedSrc));
  const coreImport = `import { ${usedShared.join(", ")} } from "./contour-wc-core.esm.js";\n`;
  const familyBody = `${coreImport}${[...WC_AUGMENT, ...depFiles, ...files].map((f) => stampVersion(stripWc(readFileSync(join(root, "src/js/wc", f), "utf-8")))).join("\n")}`;
  const familyEsm = `${familyBody}`;
  writeFileSync(join(dist, `contour-wc-${family}.esm.js`), familyEsm, "utf-8");
  const familyMin = `${await minifyJs(familyEsm)}\n`;
  writeFileSync(join(dist, `contour-wc-${family}.esm.min.js`), familyMin, "utf-8");
  familySizes[`contour-wc-${family}.esm.min.js`] = Buffer.byteLength(familyMin, "utf8");
  console.log(`  BUILD: WC family ${family} done`);
}

// -- The side-effectful register entry (U12) -------------------------------
// A single module that registers EVERY element, for a consumer that wants the
// whole system without naming a family per import. It imports the shared core
// once (the families already import it, so this is the same single instance —
// one ContourBase, one registry, one contour:ready) and then each family
// bundle. Generated from WC_FAMILIES so it cannot drift when a family is added
// or removed; `import "contour-ds/register"` resolves here via package.json.
const registerBody =
  `// Side-effectful entry: importing this registers every Contour element.\n` +
  `// Generated by tools/build.mjs from WC_FAMILIES — do not hand-edit.\n` +
  `import "./contour-wc-core.esm.js";\n` +
  Object.keys(WC_FAMILIES).map((family) => `import "./contour-wc-${family}.esm.js";`).join("\n") +
  `\n`;
writeFileSync(join(dist, "register.js"), registerBody, "utf-8");
console.log("  BUILD: register entry done, starting types");
console.log("  BUILD: WC bundles done, starting types");

// -- TypeScript definitions ------------------------------------------------
// contour.d.ts is generated by tools/gen-types.mjs, which parses src/js/wc
// for per-component observed/properties and emits typed
// HTMLElementTagNameMap entries.
const dts = generateTypes();
writeFileSync(join(dist, "contour.d.ts"), dts, "utf-8");
// A declaration a consumer cannot parse is worse than none: an unquoted
// `attribution-mark` once produced 96 parse errors and made every typed
// consumer's JSX/Vue types unusable. Check the shipped bytes, not the source.
try {
  execSync(`"${process.execPath}" "${join(root, "node_modules/typescript/bin/tsc")}" -p tools/tsconfig.types.json`, {
    cwd: root,
    stdio: "pipe",
  });
} catch (err) {
  console.error("  BUILD FAIL: dist/contour.d.ts does not parse as TypeScript");
  console.error((err.stdout?.toString() || "") + (err.stderr?.toString() || err.message));
  process.exit(1);
}
console.log("  BUILD: types done (tsc --noEmit clean), starting tokens");

if (process.argv.includes("--single") && existsSync(join(dist, "contour.single.min.css"))) {
  const singleMinCss = readFileSync(join(dist, "contour.single.min.css"), "utf-8");
  const singleHtml = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<title>Contour — single file</title>\n<style>\n${singleMinCss.trim()}\n</style>\n</head>\n<body>\n<main class="container section"><h1>Contour</h1><p>Single-file build.</p></main>\n<script>\n${await minifyJs(js)}\n</script>\n</body>\n</html>\n`;
  writeFileSync(join(dist, "contour.single.html"), singleHtml, "utf-8");
  console.log(`  contour.single.html written`);
}

// -- Opt-in single-file JS (--single-js) ----------------------------------
// The JS is already a single file (contour.min.js); this flag emits a copy
// under the single.* name so a consumer can reference one consistent prefix.
if (process.argv.includes("--single-js")) {
  writeFileSync(join(dist, "contour.single.min.js"), `${await minifyJs(js)}\n`, "utf-8");
  console.log(`  contour.single.min.js written`);
}

// -- The tokens (C-41) ------------------------------------------------------
// The census in tools/lib/inventory.mjs is the only source for WHICH tokens exist
// and WHAT they declare. This file used to parse `tokens.css` itself, and that
// second parser is exactly how the export came to hold 151 tokens while the
// census held 273 and neither looked wrong from inside.
const tokensCss = readFileSync(join(root, "src/css/tokens.css"), "utf-8");
const declared = Object.entries(inventory().tokens.census).map(([name, t]) => ({ name, value: t.value }));
// src/css stays the source of truth: the artefact is a one-way export, and the
// Format Module cannot carry `light-dark()` or the hue knob, so the dark branch
// is published as a Resolver set and the knobs are annotated, never hidden.
const dtcg = buildDocuments(declared, tokensCss);
writeFileSync(join(dist, "contour.tokens.json"), `${JSON.stringify(dtcg.tokensDoc, null, 2)}\n`, "utf-8");
writeFileSync(join(dist, "contour.themes.json"), `${JSON.stringify(dtcg.resolverDoc, null, 2)}\n`, "utf-8");
console.log("  BUILD: tokens done, starting components");

// -- The component contract (T-151, C-44) --------------------------------
// Derived from the inventory, not from a regex over `bundled`. This file used to
// keep its own idea of which blocks exist, which made three lists of one thing —
// here, in tools/lib/inventory.mjs, and in the audit harness — and they agreed
// only by luck. The shape lives in tools/lib/components.mjs, which the gate also
// calls, so a field the build invents cannot pass unnoticed.
const componentsDoc = buildComponentsDocument(inventory());
writeFileSync(join(dist, "contour.components.json"), `${JSON.stringify(componentsDoc, null, 2)}\n`, "utf-8");
console.log("  BUILD: components done, starting editor metadata");

// -- Editor integration metadata (CDS-037) ----------------------------------
// Derived from the shipped component contract and .d.ts tag map so editor
// metadata cannot drift from the registered elements and their attributes.
execSync("node tools/gen-editor-metadata.mjs", { cwd: root, stdio: "inherit" });
execSync("node tools/gen-framework-types.mjs", { cwd: root, stdio: "inherit" });
execSync("node tools/gen-cem.mjs", { cwd: root, stdio: "inherit" });
execSync("node tools/gen-snippets-editor.mjs", { cwd: root, stdio: "inherit" });
// The agent cookbook: an intent layer over the component contract, every block
// and variant validated against it. Emitted here so it cannot drift from the
// contract it routes over (check-cookbook re-derives and compares).
execSync("node tools/gen-cookbook.mjs", { cwd: root, stdio: "inherit" });
// The a11y & gotchas layer: per-block role/ARIA/keyboard/traps, every entry
// validated against the component contract. Emitted here so it cannot drift from
// the blocks it describes (check-a11y re-derives and compares).
execSync("node tools/gen-a11y.mjs", { cwd: root, stdio: "inherit" });
// The degradation ladder (R37-128): per-data-block L0–L3 rung declarations,
// every block validated against the contract (check-degradation re-derives).
execSync("node tools/gen-degradation.mjs", { cwd: root, stdio: "inherit" });
// The ::part contract (R37-023): per-wrapper part names derived from
// shadow.mjs (check-parts re-derives and compares).
execSync("node tools/gen-parts.mjs", { cwd: root, stdio: "inherit" });
// SRI manifest (R37-068) runs at the END of the build (below), after every
// other artifact is written — hashing mid-build would pin stale bytes.
// The map-wiring layer: how Contour chrome attaches to MapLibre/Mapbox/Leaflet,
// every event/block/token validated. Emitted here so it cannot drift from the
// contract it wires (check-map-wiring re-derives and compares).
execSync("node tools/gen-map-wiring.mjs", { cwd: root, stdio: "inherit" });
// The examples layer: clean, class-validated markup per block. Emitted here so it
// cannot drift from the contract it teaches (check-examples re-derives, compares,
// and refuses a class the shipped CSS does not style).
execSync("node tools/gen-examples.mjs", { cwd: root, stdio: "inherit" });
console.log("  BUILD: editor metadata done, starting docs");

// -- The docs package (C-45) -------------------------------------------------
// Generated from the guide into dist/docs/. The guide is a large human artifact
// and a poor machine one; an agent reading an installed package should get the
// prose and the pointers, not the stylesheet. The provenance recipe lives in
// tools/lib/docs.mjs because tools/check-docs.mjs has to run the SAME derivation
// to prove the shipped bytes are not an edit — two recipes for one hash is how a
// guard starts failing a current file, or passes a stale one.
const guide = guideProvenance(root);
const docs = buildDocs(readGuide(guide.source), inventory(), guide.src, stampTables(root));
const docsDir = join(dist, "docs");
mkdirSync(docsDir, { recursive: true });
writeFileSync(join(docsDir, "index.json"), `${JSON.stringify(docs.index, null, 2)}\n`, "utf-8");
for (const [rel, body] of Object.entries(docs.files)) writeFileSync(join(dist, rel), body, "utf-8");
console.log("  BUILD: docs done, starting registry");

// -- The registry export (C-46) -----------------------------------------------
// One item per surface bundle, and the input is the build's OWN output directory, so
// a fifth surface cannot appear in the registry without appearing in dist/surfaces —
// and vice versa. That is why this reads dist/ rather than re-deriving the surface
// list here: a second enumeration of the same fact is the failure this repository has
// paid for repeatedly. Pointer-only by decision (see tools/lib/registry.mjs): the
// alternative was 466,887 bytes of CSS copied into JSON beside the files it copies.
const registry = buildRegistry(dist);
mkdirSync(join(dist, "registry", "items"), { recursive: true });
writeFileSync(join(dist, "registry", "registry.json"), registryJson(registry.index), "utf-8");
for (const [rel, body] of Object.entries(registry.files)) writeFileSync(join(dist, rel), registryJson(body), "utf-8");
console.log("  BUILD: registry done, starting map chrome");

// -- The map-chrome contract (T-93) -----------------------------------------
const mapChromeContract = {
  version: "1.0",
  description: "Vendor-neutralisation contract for map chrome. A host re-keys a vendor control cluster onto Contour tokens.",
  contourTokens: { surface: "--color-surface-1", border: "--color-border", radius: "--radius-md", icon: "--color-text-muted", gap: "--space-3xs" },
  engines: {
    maplibre: { controls: ["navigation","fullscreen","compass","geolocate","scale","attribution","layer-control"] },
    mapbox: { controls: ["navigation","fullscreen","geolocate","scale","attribution","indoor"] },
  },
  // R34-75: the state contract. Each state names the CSS token a host can rely
  // on, or is marked hostOwned when the vendor's affordance is not a stable
  // class across engines (loading) and the host renders its own. check-map-chrome
  // asserts every state is either present in map-chrome.css or hostOwned.
  states: {
    active: { token: ":active", covers: "pressed control (navigation / fullscreen / geolocate)" },
    disabled: { token: ":disabled", covers: "unavailable control" },
    loading: { hostOwned: true, covers: "host renders its own busy affordance; the vendor loading class is not stable across engines" },
    popup: { token: "-popup-content", covers: "map popup surface and tip" },
    attribution: { token: "-ctrl-attrib", covers: "attribution control, button and inner" },
    compass: { token: "-ctrl-compass", covers: "compass control and icon" },
  },
};
writeFileSync(join(dist, "map-chrome-contract.json"), `${JSON.stringify(mapChromeContract, null, 2)}\n`, "utf-8");

// Vendor re-key profiles (T-143): control-class → token overrides.
// The rules live in `src/css/map-chrome.css`, not in this file. They were a
// string literal here, which is the whole reason three artifacts shipped in
// `dist/` referenced by nothing: the only copy of the CSS sat inside a build
// script, so a consumer taking `src/` alone had nothing to link, a source
// checkout had no `dist/` to link (it is gitignored), and no CSS-level gate —
// the token census, def reachability, the ownership check — could read rules
// that existed only as a JS string. Publishing a copy means `dist/` cannot
// drift from `src/` and the profile is linkable from either.
for (const engine of ["maplibre", "mapbox"]) {
  copyFileSync(
    join(root, "src/css/map-chrome.css"),
    join(dist, `map-chrome.${engine}.css`),
  );
}

// -- The highlight.js companion (optional) ----------------------------------
// Maps highlight.js token classes onto Contour tokens. Not imported by ds.css
// (highlight.js is a third-party library and Contour ships zero runtime deps),
// so it ships as a separate, opt-in sheet — same shape as map-chrome.css.
copyFileSync(
  join(root, "src/css/hljs.css"),
  join(dist, "hljs.css"),
);
console.log("  BUILD: map chrome done, starting agent-rules");



// -- The agent-rules artifact (C-47) ---------------------------------------
// Machine-readable constraints for an agent generating UI with Contour. Each rule
// names the gate that enforces it; the build throws if a cited gate is missing
// or unwired, so the artifact cannot ship with a dangling enforcement.
const agentRules = buildAgentRules(root);
writeFileSync(join(dist, "agent-rules.json"), agentRulesJson(agentRules), "utf-8");
console.log("  BUILD: agent-rules done, starting assets");

// -- The assets -------------------------------------------------------------
// The brand mark ships with the system (it is the favicon and the logo).
// `contour-field.svg` does not: it is the guide's chart-paper texture.
mkdirSync(join(dist, "svg"), { recursive: true });
copyFileSync(
  join(root, "src/svg/contour-mark.svg"),
  join(dist, "svg/contour-mark.svg"),
);
// R24-22: ship the icon sprite so a dist-only consumer has the icons the
// components reference via <use href="#i-*">. Without this the libreship
// layer has no sprite and every icon is blank.
copyFileSync(
  join(root, "src/svg/icons.svg"),
  join(dist, "svg/icons.svg"),
);

// -- Self-hosted fonts (C-52) ---------------------------------------------
// IBM Plex ships with the system so a consumer does not depend on a
// third-party font CDN (and the IP transfer that comes with it — see
// README.md "Performance / Fonts" and LG München I, 3 O 17493/20).
// The @font-face rules live in src/css/fonts.css and use relative
// `fonts/...` paths, which resolve identically from src/css/ and dist/.
mkdirSync(join(dist, "fonts"), { recursive: true });
for (const f of listFontFiles()) {
  copyFileSync(join(root, "src/css/fonts", f), join(dist, "fonts", f));
}
copyFileSync(join(root, "src/css/fonts/OFL.txt"), join(dist, "fonts/OFL.txt"));
console.log("  BUILD: assets done");

const size = (path) => (existsSync(path) ? `${(readFileSync(path).length / 1024).toFixed(1)} kB` : "—");

console.log("dist:");
console.log(`  contour.css         ${size(join(dist, "contour.css"))}`);
console.log(`  contour.min.css     ${size(join(dist, "contour.min.css"))}`);
for (const name of Object.keys(SURFACES)) {
  console.log(`  surfaces/contour-${name}.min.css ${size(join(surfacesDir, `contour-${name}.min.css`))}`);
}
console.log(`  contour.js          ${size(join(dist, "contour.js"))}`);
console.log(`  contour.min.js      ${size(join(dist, "contour.min.js"))}`);
console.log(`  contour.tokens.json ${size(join(dist, "contour.tokens.json"))}`);
console.log(`  contour.themes.json ${size(join(dist, "contour.themes.json"))}`);
console.log(`  svg/contour-mark.svg ${size(join(dist, "svg/contour-mark.svg"))}`);
console.log(`  contour-wc.esm.min.js ${size(join(dist, "contour-wc.esm.min.js"))}`);
for (const family of Object.keys(WC_FAMILIES)) {
  console.log(`  contour-wc-${family}.esm.min.js ${size(join(dist, `contour-wc-${family}.esm.min.js`))}`);
}
// -- The export accounting, printed from the build rather than from a note: every
// declared token must land on one side of this sum or the export is partial.
// Regenerate llms-full.txt and .well-known/llms.txt from dist/docs/ (C-49).
// Wired into the build so the copies cannot drift from the docs package.
execSync("node tools/gen-llms.mjs", { cwd: root, stdio: "inherit" });
// R37-095: the Libreship --ls-* alias layer, generated from the DTCG export
// written above so a renamed Contour token fails the build here, not downstream.
execSync("node tools/gen-aliases.mjs", { cwd: root, stdio: "inherit" });
// R37-038: the i18n message catalog (dist/contour.messages.json) from core.mjs.
execSync("node tools/gen-messages.mjs", { cwd: root, stdio: "inherit" });
// R37-091: per-event payload JSON Schemas for typed consumers (FilterBus binders).
execSync("node tools/gen-payload-schemas.mjs", { cwd: root, stdio: "inherit" });
// R37-068: SRI manifest last — every artifact above must be final before hashing.
execSync("node tools/gen-sri.mjs", { cwd: root, stdio: "inherit" });
