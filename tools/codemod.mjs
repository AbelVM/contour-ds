#!/usr/bin/env node
/**
 * Codemod CLI for majors (R37-040).
 *
 * Applies ledgered renames (component tags, CSS blocks, tokens, events)
 * across consumer markup/CSS/JS. The rename ledger is machine-readable
 * (`tools/codemods/ledger.json`); every entry names its replacement and
 * the release it lands in, so a major bump ships the migration with the
 * release instead of a prose paragraph.
 *
 *   node tools/codemod.mjs --dry-run <dir>   report, write nothing
 *   node tools/codemod.mjs <dir>             apply in place
 *
 * Dry-run is the default posture: without an explicit target dir it only
 * prints the ledger. Files are rewritten only under the given dir.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const LEDGER = join(ROOT, "tools", "codemods", "ledger.json");
const EXTS = new Set([".html", ".css", ".js", ".mjs", ".ts", ".tsx", ".jsx"]);

function loadLedger() {
  if (!existsSync(LEDGER)) return { renames: [] };
  return JSON.parse(readFileSync(LEDGER, "utf8"));
}

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".git" || e.name === "dist" || e.name === "storybook") continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (EXTS.has(extname(e.name))) out.push(p);
  }
  return out;
}

function applyRenames(text, renames) {
  let out = text;
  let count = 0;
  for (const r of renames) {
    const re = new RegExp(r.from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
    const hits = out.match(re);
    if (hits) { count += hits.length; out = out.replace(re, r.to); }
  }
  return { text: out, count };
}

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const target = args.find((a) => !a.startsWith("--"));
const ledger = loadLedger();

if (!ledger.renames.length) {
  console.log("codemod: ledger is empty (tools/codemods/ledger.json) — no renames to apply for this major.");
  process.exit(0);
}

console.log(`codemod: ${ledger.renames.length} rename(s) in ledger${ledger.release ? ` for ${ledger.release}` : ""}`);
for (const r of ledger.renames) console.log(`  ${r.from} -> ${r.to}${r.note ? ` (${r.note})` : ""}`);

if (!target) {
  console.log("\ncodemod: pass a directory to apply (or --dry-run to preview). Nothing written.");
  process.exit(0);
}

let files = 0;
let replacements = 0;
for (const file of walk(target)) {
  const before = readFileSync(file, "utf8");
  const { text, count } = applyRenames(before, ledger.renames);
  if (count > 0) {
    files++;
    replacements += count;
    console.log(`  ${dryRun ? "would rewrite" : "rewrote"} ${file} (${count})`);
    if (!dryRun) writeFileSync(file, text);
  }
}
console.log(`codemod: ${replacements} replacement(s) in ${files} file(s)${dryRun ? " (dry-run, nothing written)" : ""}`);
