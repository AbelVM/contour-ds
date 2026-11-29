#!/usr/bin/env node
/**
 * Inserts the generated attribute reference tables into §22 (webcomponents).
 *
 * It writes the *fragment* (`guide/sections/webcomponents.html`), not
 * `index.html`: the artifact is generated from fragments, so a table inserted
 * into `index.html` is deleted by the next `gen-guide generate` and
 * `check-attr-tables` goes red on a tree that was green when the tool ran.
 * Order is therefore: gen-attr-tables → this → gen-guide generate.
 *
 * Idempotent (R31-11 fix): the reference is always the LAST panel of the
 * fragment, so the tool truncates everything from the first reference panel
 * onward and appends a single fresh table. A previous run that appended without
 * finding its own caption (the cause of a 26-deep nesting loop) is cleaned up
 * here rather than nested again.
 *
 * Input: /tmp/attr-tables.html, written by `node tools/gen-attr-tables.mjs`.
 * Currency is checked by tools/check-attr-tables.mjs (doctor + CI).
 */
import { readFileSync, writeFileSync } from "node:fs";

const FRAGMENT = "guide/sections/webcomponents.html";
const TABLES = "/tmp/attr-tables.html";

const source = readFileSync(FRAGMENT, "utf8");
const tables = readFileSync(TABLES, "utf8").trimEnd();

// The reference is the last panel. Find the FIRST reference heading (the
// outermost panel's h3, "Attribute & property reference"), then the panel that
// holds it, and truncate there (the reference is always the tail of the
// fragment, so everything after is old nested copies + closes).
const capAt = source.indexOf("Attribute &amp; property reference");
let out;
if (capAt >= 0) {
  const panelStart = source.lastIndexOf('<div class="c-panel">', capAt);
  if (panelStart < 0) { console.error("could not find the reference panel start"); process.exit(1); }
  out = source.slice(0, panelStart).replace(/\s+$/, "") + "\n\n" + tables + "\n";
  console.log("Replaced the existing attribute reference region (idempotent)");
} else {
  out = source.replace(/\s+$/, "") + "\n\n" + tables + "\n";
  console.log("Inserted the attribute reference tables");
}

writeFileSync(FRAGMENT, out);