#!/usr/bin/env node
/**
 * Inserts the generated attribute reference tables into §22 (webcomponents).
 *
 * It used to anchor on a guide-only shortcut-overlay chrome marker that no
 * longer exists — the restructure deleted it as docs-coverage padding — so it
 * exited 1 on a tree where the table was already present. It now finds the
 * section by id and replaces the existing reference region, or appends before
 * the section close when there is none.
 *
 * Input: /tmp/attr-tables.html, written by `node tools/gen-attr-tables.mjs`.
 * Currency is checked by tools/check-attr-tables.mjs (doctor + CI).
 */
import { readFileSync, writeFileSync } from "node:fs";

const INDEX = "index.html";
const TABLES = "/tmp/attr-tables.html";
const SECTION = "webcomponents";

let index = readFileSync(INDEX, "utf8");
const tables = readFileSync(TABLES, "utf8").trimEnd();

const open = new RegExp(`<section[^>]*\\bid="${SECTION}"[^>]*>`).exec(index);
if (!open) { console.error(`section #${SECTION} not found`); process.exit(1); }
const bodyStart = open.index + open[0].length;
const close = index.indexOf("</section>", bodyStart);
if (close < 0) { console.error(`no </section> for #${SECTION}`); process.exit(1); }
const body = index.slice(bodyStart, close);

// The existing region is the table-wrap whose caption names the reference.
const capAt = body.indexOf("Component attribute reference");
let replaced;
if (capAt >= 0) {
  const wrapStart = body.lastIndexOf('<div class="c-table-wrap">', capAt);
  let depth = 0, end = -1;
  const re = /<div\b[^>]*>|<\/div>/g;
  re.lastIndex = wrapStart;
  let m;
  while ((m = re.exec(body))) {
    if (m[0] === "</div>") { depth--; if (depth === 0) { end = m.index + 6; break; } }
    else if (!/\/>$/.test(m[0])) depth++;
  }
  if (wrapStart < 0 || end < 0) { console.error("could not bound the existing reference region"); process.exit(1); }
  replaced = body.slice(0, wrapStart) + tables + body.slice(end);
  console.log("Replaced the existing attribute reference region");
} else {
  replaced = body.replace(/\s+$/, "") + "\n\n" + tables + "\n\n          ";
  console.log("Inserted the attribute reference tables");
}

index = index.slice(0, bodyStart) + replaced + index.slice(close);
writeFileSync(INDEX, index);
