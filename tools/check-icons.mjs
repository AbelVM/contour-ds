#!/usr/bin/env node
/**
 * Icon sprite contract (R31-140, R31-141).
 *
 * The icon sprite ships twice: as `src/svg/icons.svg` (the consumer copy) and
 * inlined in `guide/shell/prefix.html` (so the guide works on a file:// origin
 * where a cross-document <use> paints nothing). Two copies of one sprite drift,
 * and a drift is invisible: the guide shows an icon the consumer never gets, or
 * the reverse.
 *
 * This gate holds three things and deliberately NOT the fourth:
 *
 *   1. PARITY — the two copies define exactly the same symbol ids.
 *   2. UNUSED — a symbol nothing references is dead weight; it must be ledgered
 *      with a reason (R31-141: i-database / i-trending-up predate the curated
 *      subset and are kept until R31-135 replaces the sprite).
 *   3. NOTICE — the sprite is vendored Lucide (ISC) with Feather-derived glyphs
 *      (MIT); the header must carry both, because a vendored asset without its
 *      licence is a compliance bug.
 *
 * It does NOT re-check that every `<use href="#i-x">` resolves — `check-defs`
 * already owns that reference check (rules 3 and 5), and duplicating it is how
 * two gates disagree about the same file.
 *
 *   node tools/check-icons.mjs
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const read = (...p) => readFileSync(join(ROOT, ...p), "utf8");

const errors = [];

// ---- 1. the two copies -------------------------------------------------
const consumer = read("src/svg/icons.svg");
const prefix = read("guide/shell/prefix.html");

const symbolsIn = (text) => new Set([...text.matchAll(/<symbol\s+id="([^"]+)"/g)].map((m) => m[1]));
const consumerIds = symbolsIn(consumer);
const prefixIds = symbolsIn(prefix);

if (!consumerIds.size) {
  console.error("check-icons: FAIL — src/svg/icons.svg defines no <symbol>, so parity measured nothing");
  process.exit(1);
}

const onlyConsumer = [...consumerIds].filter((id) => !prefixIds.has(id));
const onlyPrefix = [...prefixIds].filter((id) => !consumerIds.has(id));
if (onlyConsumer.length) errors.push(`src/svg/icons.svg defines ${onlyConsumer.join(", ")} but the guide prefix does not — the consumer ships an icon the guide cannot show`);
if (onlyPrefix.length) errors.push(`guide/shell/prefix.html defines ${onlyPrefix.join(", ")} but src/svg/icons.svg does not — the guide shows an icon the consumer never gets`);

// ---- 2. unused symbols (ledgered) --------------------------------------
// A symbol is referenced either by a <use href="#i-x"> or by a bare "i-x"
// string (ds.js hands icon ids to the command palette as data, not markup).
const js = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(p);
    else if (/\.(mjs|js)$/.test(e.name)) js.push(p);
  }
})(`${ROOT}/src/js`);

const referenced = new Set();
for (const p of js) {
  const text = readFileSync(p, "utf8");
  for (const m of text.matchAll(/href="#(i-[a-z0-9-]+)"/g)) referenced.add(m[1]);
  for (const m of text.matchAll(/["'`](i-[a-z0-9-]+)["'`]/g)) referenced.add(m[1]);
}
for (const page of ["index.html", "templates/landing.html", "templates/dashboard.html", "templates/docs.html"]) {
  let text;
  try { text = read(page); } catch { continue; }
  for (const m of text.matchAll(/href="#(i-[a-z0-9-]+)"/g)) referenced.add(m[1]);
}

// Ledger: symbols kept on purpose. A reason is mandatory — an unledgered unused
// symbol fails, a ledgered one is a decision someone can revisit.
const UNUSED_LEDGER = {
  "i-database": "kept for the curated subset (R31-135); no current call site",
  "i-trending-up": "kept for the curated subset (R31-135); no current call site",
};
const unused = [...consumerIds].filter((id) => !referenced.has(id));
for (const id of unused) {
  if (!UNUSED_LEDGER[id]) errors.push(`symbol ${id} is defined but nothing references it — remove it or add it to UNUSED_LEDGER with a reason`);
}

// ---- 3. NOTICE ---------------------------------------------------------
const header = (consumer.match(/<!--[\s\S]*?-->/) || [""])[0];
if (!/ISC/i.test(header)) errors.push("src/svg/icons.svg: vendored Lucide glyphs are ISC — the header must say so");
if (!/(Feather|MIT)/i.test(header)) errors.push("src/svg/icons.svg: Feather-derived glyphs are MIT — the header must say so");

// ---- 4. single-glyph gate (R31-147) ------------------------------------
// A control must not carry a Unicode glyph (‹ › « » ▶ ⏸ …) as its icon: those
// render differently per platform and cannot be recoloured. They belong in the
// sprite. This is a precise check for the glyphs the system used to ship, not a
// blanket ban on every non-ASCII character (prose legitimately has them).
const GLYPHS = "‹›«»▶⏸";
const glyphRe = new RegExp(`(?:textContent\\s*=\\s*|navBtn\\([^,]+,\\s*)["'\`]([${GLYPHS}])["'\`]`, "g");
for (const p of js) {
  const text = readFileSync(p, "utf8");
  for (const m of text.matchAll(glyphRe)) {
    errors.push(`${p.replace(ROOT + "/", "")}: uses the Unicode glyph "${m[1]}" as an icon — use iconMarkup("i-…") / a sprite <use> instead (R31-147)`);
  }
}

if (errors.length) {
  console.error("check-icons: FAIL");
  errors.forEach((e) => console.error("  " + e));
  process.exit(1);
}
console.log(
  `check-icons: OK — ${consumerIds.size} symbols, both copies in parity; ` +
    `${unused.length} unused (all ledgered); ISC + Feather/MIT NOTICE present. ` +
    `(<use> resolution is owned by check-defs.)`,
);