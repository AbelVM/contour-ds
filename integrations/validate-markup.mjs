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
 *   - every class resolves in the shipped CSS or the component contract
 *     (a class the system does not style renders unstyled);
 *   - a table.c-table sits in a .c-table-wrap (or it overflows the page);
 *   - an icon-only button (c-btn--icon) has an aria-label;
 *   - a dialog (c-dialog) carries role, aria-modal and aria-labelledby;
 *   - an <img> has an alt;
 *   - no raw hex colour or px length in a style attribute (use tokens).
 *
 * Exit 0 = clean, 1 = errors. Warnings (raw hex/px) do not fail the run.
 */

import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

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
// `.foo` is a real selector) plus the names the contract publishes.
const defined = new Set();
for (const token of readFileSync(shipped.css, "utf8").match(/\.[a-zA-Z_-][\w-]*/g) || []) defined.add(token.slice(1));
const contract = JSON.parse(readFileSync(shipped.contract, "utf8"));
for (const block of contract.blocks || []) {
  defined.add(block.name);
  for (const list of [block.elements, block.variants, block.states]) {
    for (const name of list || []) defined.add(String(name).replace(/^\./, "").split(/[\s[]/)[0]);
  }
}

// Third-party runtime classes a page may legitimately carry (they are not styled
// by contour.css and are not supposed to be).
const THIRD_PARTY = ["hljs-", "language-", "function_", "nohighlight", "maplibregl-", "mapboxgl-", "leaflet-", "icon-", "fa-", "bi-", "material-icons"];

const files = process.argv.slice(2);
if (!files.length) {
  console.error("usage: node integrations/validate-markup.mjs <file.html> [more.html …]");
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

  // 1. class resolution
  for (const attr of html.match(/class="([^"]*)"/g) || []) {
    for (const token of attr.slice(7, -1).trim().split(/\s+/)) {
      if (!token || defined.has(token)) continue;
      if (THIRD_PARTY.some((p) => token.startsWith(p))) continue;
      errors.push(`class \`${token}\` is not defined in contour.css or the component contract — it will render unstyled`);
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

  // 6. raw hex / px in a style attribute (warning — tokens are the system)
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