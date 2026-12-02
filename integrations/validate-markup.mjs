#!/usr/bin/env node
/**
 * Contour markup validator — the consumer-facing half of the repo's own gates.
 *
 * Every check in tools/audit and tools/check-*.mjs runs inside this repository,
 * against the guide. An agent generating a page in *its* project has none of
 * them, so it cannot tell correct Contour markup from markup that renders
 * unstyled. This script is that missing check, pointed outward:
 *
 *   node integrations/validate-markup.mjs your-page.html [more.html …]
 *
 * It resolves the installed `contour-ds` package (its dist/contour.css and
 * dist/contour.components.json); run from this repository it falls back to the
 * local dist/. It then asserts the rules an agent most often gets wrong:
 *
 *   - every class resolves in the shipped CSS, the component contract, or the
 *     page's own inline <style> (a class the system does not style and the page
 *     does not define renders unstyled);
 *   - a table.c-table sits in a .c-table-wrap (or it overflows the page);
 *   - an icon-only button (c-btn--icon) has an aria-label;
 *   - a dialog (c-dialog) carries role, aria-modal and aria-labelledby;
 *   - an <img> has an alt;
 *   - no duplicate id attributes (ids are the page's anchors and label targets);
 *   - no raw hex colour or px length in a style attribute (use tokens).
 *
 * Exit 0 = clean, 1 = errors. Warnings (raw hex/px) do not fail the run.
 */

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join, extname } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));

/** Locate the shipped CSS + contract: the installed package, else the local dist/. */
function resolveShipped() {
  const req = createRequire(import.meta.url);
  const candidates = [];
  try {
    candidates.push(join(dirname(req.resolve("contour-ds/package.json")), "dist"));
  } catch { /* not installed — fall back to the repo's dist/ */ }
  candidates.push(join(HERE, "..", "dist"));
  for (const dir of candidates) {
    const css = join(dir, "contour.css");
    const contract = join(dir, "contour.components.json");
    if (existsSync(css) && existsSync(contract)) return { dir, css, contract };
  }
  return null;
}

const shipped = resolveShipped();
if (!shipped) {
  console.error("validate-markup: cannot find contour-ds dist/ (install the package, or run from the Contour repository).");
  process.exit(1);
}

// The defined-class set: every selector in the shipped CSS (minified, so each
// `.foo` is a real selector) plus the names the contract publishes, plus any
// class the page defines in its own inline <style> (a consumer page legitimately
// ships local layout classes that contour.css does not and should not style).
const defined = new Set();
for (const token of readFileSync(shipped.css, "utf8").match(/\.[a-zA-Z_-][\w-]*/g) || []) defined.add(token.slice(1));
const contract = JSON.parse(readFileSync(shipped.contract, "utf8"));
for (const block of contract.blocks || []) {
  defined.add(block.name);
  for (const list of [block.elements, block.variants, block.states]) {
    for (const name of list || []) defined.add(String(name).replace(/^\./, "").split(/[\s[]/)[0]);
  }
}

/** Collect class names the page defines in its own inline <style> blocks. */
function localClasses(html) {
  const out = new Set();
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    for (const sel of m[1].match(/\.[a-zA-Z_-][\w-]*/g) || []) out.add(sel.slice(1));
  }
  return out;
}

/**
 * Every class-token string a file carries, across HTML and framework source.
 *
 * Rendered framework output is plain HTML (`class="…"`), so it is scanned the
 * same way authored HTML is. Authored framework source is not HTML: React/JSX
 * writes `className="…"`, Vue writes `:class="'…'"` or `class="…"`, and Astro/
 * Svelte write `class="…"`. A quoted, space-separated value is a static class
 * list the validator can check; a dynamic `{…}` / `{{…}}` binding is skipped
 * (its classes are not knowable from source). This is what lets the validator
 * check rendered output AND authored components (R34-138).
 */
function classTokens(src) {
  const out = [];
  const add = (value) => {
    const v = value.trim();
    if (v && !/[{}]/.test(v)) out.push(v);
  };
  for (const m of src.matchAll(/\bclass="([^"]*)"/g)) add(m[1]);
  for (const m of src.matchAll(/\bclassName="([^"]*)"/g)) add(m[1]);
  for (const m of src.matchAll(/\bclassName='([^']*)'/g)) add(m[1]);
  for (const m of src.matchAll(/\b:class="([^"]*)"/g)) add(m[1]);
  for (const m of src.matchAll(/\bclass='([^']*)'/g)) add(m[1]);
  return out;
}

/** Framework-authored source extensions, validated when no build output exists. */
const FRAMEWORK_EXT = new Set([".jsx", ".tsx", ".vue", ".astro", ".svelte"]);

/**
 * Expand the CLI arguments into a file list. A directory is walked for rendered
 * build output (.html) and authored framework source, so a consumer can point
 * the validator at `dist/` (the rendered DOM a framework actually ships) rather
 * than only at hand-written HTML (R34-138).
 */
function collectFiles(args) {
  const out = [];
  const walk = (p) => {
    let st;
    try { st = statSync(p); } catch { return; }
    if (st.isDirectory()) {
      for (const name of readdirSync(p).sort()) walk(join(p, name));
      return;
    }
    const ext = extname(p).toLowerCase();
    if (ext === ".html" || ext === ".htm" || FRAMEWORK_EXT.has(ext)) out.push(p);
  };
  for (const a of args) walk(a);
  return out;
}

// Third-party runtime classes a page may legitimately carry (they are not styled
// by contour.css and are not supposed to be).
const THIRD_PARTY = ["hljs-", "language-", "function_", "nohighlight", "maplibregl-", "mapboxgl-", "leaflet-", "icon-", "fa-", "bi-", "material-icons"];

const files = collectFiles(process.argv.slice(2));
if (!files.length) {
  console.error("usage: node integrations/validate-markup.mjs <file.html | dir> [more …]");
  process.exit(1);
}

let errorCount = 0;
let warnCount = 0;
let fileCount = 0;

for (const file of files) {
  if (!existsSync(file)) {
    console.error(`validate-markup: ${file} not found`);
    errorCount++;
    continue;
  }
  fileCount++;
  const html = readFileSync(file, "utf8");
  const errors = [];
  const warns = [];
  const local = localClasses(html);

  // 1. class resolution (HTML class= and framework className= / :class=)
  for (const value of classTokens(html)) {
    for (const token of value.split(/\s+/)) {
      if (!token || defined.has(token) || local.has(token)) continue;
      if (THIRD_PARTY.some((p) => token.startsWith(p))) continue;
      errors.push(`class \`${token}\` is not defined in contour.css, the component contract, or this page's own <style> — it will render unstyled`);
    }
  }

  // 2. a bare table.c-table with no .c-table-wrap anywhere in the file
  if (/class="[^"]*\bc-table\b/.test(html) && !/class="[^"]*\bc-table-wrap\b/.test(html)) {
    errors.push("a table.c-table has no .c-table-wrap ancestor — wrap it in <div class=\"c-table-wrap\"> so it scrolls instead of overflowing");
  }

  // 3. icon-only button needs an accessible name
  for (const tag of html.match(/<button\b[^>]*>/g) || []) {
    if (/c-btn--icon/.test(tag) && !/aria-label=/.test(tag)) {
      errors.push("an icon-only button (c-btn--icon) has no aria-label — it has no text to name it");
    }
  }

  // 4. dialog needs role + aria-modal + aria-labelledby
  for (const tag of html.match(/<dialog\b[^>]*>/g) || []) {
    if (/c-dialog/.test(tag)) {
      for (const need of ["role=", "aria-modal", "aria-labelledby"]) {
        if (!tag.includes(need)) errors.push(`a c-dialog is missing ${need} — a modal dialog must name itself and declare it is modal`);
      }
    }
  }

  // 5. <img> needs alt
  for (const tag of html.match(/<img\b[^>]*>/g) || []) {
    if (!/\balt=/.test(tag)) errors.push("an <img> has no alt attribute");
  }

  // 6. duplicate id attributes (anchors, label targets and aria-controls collide)
  const seenIds = new Map();
  for (const m of html.matchAll(/\bid="([^"]+)"/g)) {
    const id = m[1];
    seenIds.set(id, (seenIds.get(id) || 0) + 1);
  }
  for (const [id, count] of seenIds) {
    if (count > 1) errors.push(`duplicate id \`${id}\` appears ${count} times — ids must be unique (anchors, <label for>, aria-controls all resolve by id)`);
  }

  // 7. raw hex / px in a style attribute (warning — tokens are the system)
  for (const style of html.match(/style="([^"]*)"/g) || []) {
    if (/#[0-9a-fA-F]{3,8}\b/.test(style)) warns.push(`raw hex colour in a style attribute — use a var(--color-…) token`);
    if (/\b\d+px\b/.test(style)) warns.push(`raw px in a style attribute — use a var(--space-…) / var(--type-…) token`);
  }

  if (errors.length || warns.length) {
    console.log(`\n${file}:`);
    for (const e of errors) console.log(`  ERROR  ${e}`);
    for (const w of warns) console.log(`  warn   ${w}`);
  }
  errorCount += errors.length;
  warnCount += warns.length;
}

if (!fileCount) {
  console.error("validate-markup: no files checked");
  process.exit(1);
}
console.log(`\nvalidate-markup: ${fileCount} file(s), ${errorCount} error(s), ${warnCount} warning(s). ${errorCount ? "FAIL" : "OK"}`);
process.exit(errorCount ? 1 : 0);