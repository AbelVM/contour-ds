#!/usr/bin/env node
/**
 * SRI guard (R37-068): does dist/contour.sri.json hash the shipped bytes?
 *
 *     node tools/check-sri.mjs
 *
 * Re-derives every hash from dist/ and compares. A stale manifest, a
 * missing file, or a hand-edited hash fails here.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = join(ROOT, "dist", "contour.sri.json");

if (!existsSync(OUT)) {
  console.error("check-sri: dist/contour.sri.json is missing — run `node tools/build.mjs`");
  process.exit(1);
}

// Reuse gen-sri's derivation by running its --check form.
import { execSync } from "node:child_process";
try {
  execSync("node tools/gen-sri.mjs --check", { cwd: ROOT, stdio: "inherit" });
} catch (e) {
  process.exit(1);
}
const doc = JSON.parse(readFileSync(OUT, "utf8"));
console.log(`check-sri: PASS — ${Object.keys(doc.files).length} SRI hashes match the shipped bytes`);
