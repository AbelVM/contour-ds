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
 * Input: /tmp/attr-tables.html, written by `node tools/gen-attr-tables.mjs`.
 * Currency is checked by tools/check-attr-tables.mjs (doctor + CI).
 */
import { readFileSync, writeFileSync } from "node:fs";

const FRAGMENT = "guide/sections/webcomponents.html";
const TABLES = "/tmp/attr-tables.html";

const source = readFileSync(FRAGMENT, "utf8");
const tables = readFileSync(TABLES, "utf8").trimEnd();

// The existing region is the table-wrap whose caption names the reference.
const capAt = source.indexOf("Component attribute reference");
let out;
if (capAt >= 0) {
  const wrapStart = source.lastIndexOf('<div class="c-table-wrap">', capAt);
  let depth = 0, end = -1;
  const re = /<div\b[^>]*>|<\/div>/g;
  re.lastIndex = wrapStart;
  let m;
  while ((m = re.exec(source))) {
    if (m[0] === "</div>") { depth--; if (depth === 0) { end = m.index + 6; break; } }
    else if (!/\/>$/.test(m[0])) depth++;
  }
  if (wrapStart < 0 || end < 0) { console.error("could not bound the existing reference region"); process.exit(1); }
  out = source.slice(0, wrapStart) + tables + source.slice(end);
  console.log("Replaced the existing attribute reference region");
} else {
  out = source.replace(/\s+$/, "") + "\n\n" + tables + "\n";
  console.log("Inserted the attribute reference tables");
}

writeFileSync(FRAGMENT, out);