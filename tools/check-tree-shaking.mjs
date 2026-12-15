#!/usr/bin/env node
/**
 * Tree-shaking contract: a bundler must be able to drop unused code.
 *
 * Three arms, each measured against the shipped bytes (dist/), never the
 * source alone:
 *
 *   A. sideEffects honesty — every module with a top-level registration
 *      side effect (define("contour-…")) is covered by package.json
 *      sideEffects, and every pure shared module (no top-level side effect)
 *      is NOT covered. A blanket all-mjs glob fails arm A by covering the pure
 *      modules; an absent entry fails it by letting a bundler drop a
 *      registration.
 *
 *   B. Util-only bundle — importing { formatValue } from wc/core.mjs through
 *      esbuild must not retain the event/message vocabularies or ContourBase.
 *      This is the arm that caught the top-level Object.freeze({...}) consts:
 *      bundlers treat a top-level call as a side effect and keep the whole
 *      literal. The vocabularies are plain data consts frozen on first
 *      registration (core.mjs define()), so they drop here.
 *
 *   C. Registration bundle — importing wc/forms.mjs must retain its elements
 *      (contour-switch). Tree-shaking must never eat a registration the
 *      consumer asked for by importing the module.
 *
 * Needs dist/ built and esbuild (a devDependency). Exits rather than skips
 * when either is missing — a gate that silently does not run is a gate that
 * silently passes.
 *
 * Run: node tools/check-tree-shaking.mjs
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const DIST = join(ROOT, "dist");
const failures = [];
const fail = (m) => failures.push(m);

if (!existsSync(join(DIST, "wc", "core.mjs"))) {
  console.error("check-tree-shaking: dist/wc/core.mjs is absent — run `node tools/build.mjs` first.");
  process.exit(1);
}
const esbuild = join(ROOT, "node_modules", ".bin", "esbuild");
if (!existsSync(esbuild)) {
  console.error("check-tree-shaking: esbuild is absent — run `npm install` first.");
  process.exit(1);
}

// -- Arm A: sideEffects honesty ---------------------------------------------
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const toRe = (p) => new RegExp(
  "^" + p.replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*") + "$",
);
const globs = (Array.isArray(pkg.sideEffects) ? pkg.sideEffects : []).map(toRe);
const covered = (rel) => globs.some((g) => g.test(rel));

const wcDir = join(DIST, "wc");
const wcFiles = readdirSync(wcDir).filter((f) => f.endsWith(".mjs"));
let pureCount = 0;
let regCount = 0;
for (const f of wcFiles) {
  const rel = `dist/wc/${f}`;
  const src = readFileSync(join(wcDir, f), "utf8");
  // Barrels (data.mjs, forms.mjs, index.mjs) register nothing themselves but
  // side-effect-import registration modules — importing one must keep them.
  const registers = /\bdefine\("contour-/.test(src) || /\bshadow\("contour-shadow-/.test(src)
    || /^\s*import\s+["']\.\//m.test(src);
  if (registers) {
    regCount++;
    if (!covered(rel)) fail(`sideEffects does not cover registration module ${rel} — a bundler may drop its define() calls`);
  } else {
    pureCount++;
    if (covered(rel)) fail(`sideEffects covers pure module ${rel} — it must stay tree-shakeable (remove it from package.json sideEffects)`);
  }
}
for (const rel of ["dist/contour-wc-core.esm.js", "dist/contour-wc-core.esm.min.js"]) {
  if (covered(rel)) fail(`sideEffects covers pure bundle ${rel} — it must stay tree-shakeable`);
}
for (const rel of ["dist/contour-wc.js", "dist/contour-wc.esm.js", "dist/register.js", "dist/contour.js"]) {
  if (!covered(rel)) fail(`sideEffects does not cover registration bundle ${rel}`);
}
if (!regCount || !pureCount) fail(`arm A measured nothing (registrations=${regCount}, pure=${pureCount})`);
else console.log(`A sideEffects: ${regCount} registration module(s) covered, ${pureCount} pure module(s) uncovered`);

// -- Arms B + C: bundled output ----------------------------------------------
const tmp = mkdtempSync(join(tmpdir(), "contour-ts-"));
try {
  const nm = join(tmp, "node_modules");
  execFileSync("mkdir", ["-p", nm]);
  symlinkSync(ROOT, join(nm, "contour-ds"), "dir");
  const bundle = (name, entrySrc) => {
    const entry = join(tmp, `${name}.mjs`);
    const out = join(tmp, `${name}.out.js`);
    writeFileSync(entry, entrySrc);
    execFileSync(esbuild, [entry, "--bundle", "--minify", "--format=esm", `--outfile=${out}`, "--log-level=error"], { cwd: ROOT });
    return readFileSync(out, "utf8");
  };

  const util = bundle("util", `import { formatValue } from "contour-ds/wc/core.mjs";\nconsole.log(formatValue(42, "number"));\n`);
  if (util.includes("contour:activate")) fail("util-only bundle retained CONTOUR_EVENTS — the vocabulary must be a plain data const (frozen on first registration), not a top-level Object.freeze() call");
  if (util.includes("ContourBase")) fail("util-only bundle retained ContourBase");
  if (util.length > 4096) fail(`util-only bundle is ${util.length} bytes (budget 4096) — unused core code is being retained`);
  else console.log(`B util-only bundle: ${util.length} bytes, vocabularies and ContourBase dropped`);

  const forms = bundle("forms", `import "contour-ds/wc/forms.mjs";\n`);
  if (!forms.includes("contour-switch")) fail("registration bundle lost contour-switch — tree-shaking ate a define() the consumer imported");
  else console.log(`C registration bundle: ${forms.length} bytes, contour-switch retained`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`check-tree-shaking: FAIL — ${failures.length} finding(s):`);
  for (const f of failures) console.error("  " + f);
  process.exit(1);
}
console.log("check-tree-shaking: PASS — pure modules shake out, registrations survive");
