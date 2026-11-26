#!/usr/bin/env node
/**
 * Generates llms-full.txt and .well-known/llms.txt from dist/docs/ (C-49).
 * Run: node tools/gen-llms.mjs
 *   node tools/gen-llms.mjs --check   fail if the committed copies are stale (CI)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const read = (...p) => readFileSync(join(ROOT, ...p), "utf8");
const CHECK = process.argv.includes("--check");

const docsDir = join(ROOT, "dist", "docs");
const index = JSON.parse(read("dist", "docs", "index.json"));

let full = "# Contour — full documentation\n\n";
full += "Generated from dist/docs/. See llms.txt for the index.\n\n";
for (const sec of index.sections) {
  const content = read("dist", "docs", sec.file.replace("docs/", ""));
  full += `\n---\n\n# ${sec.title || sec.id}\n\n${content}\n`;
}

const wellKnownSrc = read("llms.txt");
const targets = [
  ["llms-full.txt", full],
  [".well-known/llms.txt", wellKnownSrc],
];

if (CHECK) {
  const stale = [];
  for (const [rel, want] of targets) {
    const p = join(ROOT, rel);
    const have = existsSync(p) ? readFileSync(p, "utf8") : null;
    if (have !== want) stale.push(rel);
  }
  if (stale.length) {
    console.error(`gen-llms: FAIL — stale or absent: ${stale.join(", ")}; run node tools/gen-llms.mjs`);
    process.exit(1);
  }
  console.log(`gen-llms: OK — ${targets.length} file(s) match dist/docs/.`);
  process.exit(0);
}

writeFileSync(join(ROOT, "llms-full.txt"), full);

const wellKnown = join(ROOT, ".well-known");
if (!existsSync(wellKnown)) mkdirSync(wellKnown, { recursive: true });
writeFileSync(join(wellKnown, "llms.txt"), wellKnownSrc);

console.log("gen-llms: wrote llms-full.txt and .well-known/llms.txt");
