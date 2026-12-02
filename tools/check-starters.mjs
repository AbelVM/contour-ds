#!/usr/bin/env node
/**
 * R34-134: the Vite and Astro starters prove BOTH adoption modes.
 *
 * A starter that only ever resolves `contour-ds` through a local alias certifies
 * nothing about the published package: the alias hides a broken `exports` map, a
 * missing file or a bad specifier until a real consumer installs from the
 * registry. So this gate builds each starter twice:
 *
 *   local mode  (CONTOUR_LOCAL=1) — the alias resolves contour-ds from ../../dist,
 *                 the in-checkout path a contributor runs before publishing;
 *   npm mode    (CONTOUR_LOCAL=0) — the alias is dropped and contour-ds is the
 *                 packed tarball installed into node_modules, exactly what
 *                 `npm install contour-ds` gives a consumer.
 *
 * Both builds must emit their entry document. The gate installs from the locally
 * generated tarball (no network), so it runs the same way in CI as on a laptop.
 * It fails loudly rather than skipping when a build or install fails — a starter
 * that does not build is the finding, not a reason to go green.
 */

import { exec } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const STARTERS = ["vite", "astro"];
const _pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const TARBALL = join(ROOT, `contour-ds-${_pkg.version}.tgz`);

let failures = 0;
let passes = 0;
const ok = (m) => { passes += 1; console.log(`  OK   ${m}`); };
const fail = (m, err) => { failures += 1; console.log(`  FAIL ${m}`); if (err) console.log(`         ${err.message}`); };

function run(cmd, opts = {}) {
  return new Promise((resolve, reject) => {
    exec(cmd, { stdio: "pipe", encoding: "utf8", ...opts }, (err, stdout, stderr) => {
      if (err) { err.stdout = stdout; err.stderr = stderr; reject(err); }
      else resolve(stdout);
    });
  });
}

// ── Step 1: pack the published artifact (reuse a fresh one if present) ────
console.log("Step 1: generating npm tarball from dist/");
try {
  if (!existsSync(TARBALL)) {
    await run("npm pack --pack-destination .", { cwd: ROOT });
  }
  if (!existsSync(TARBALL)) { fail(`tarball was not produced at ${TARBALL}`); process.exit(1); }
  ok(`tarball ready (${(readFileSync(TARBALL).length / 1024).toFixed(1)} kB)`);
} catch (err) {
  fail("npm pack failed", err);
  process.exit(1);
}

// ── Step 2: build each starter in both modes ──────────────────────────────
console.log(`\nStep 2: building ${STARTERS.length} starter(s) in local + npm modes`);

async function buildStarter(name) {
  const dir = join(ROOT, "templates", name);
  console.log(`\n  Starter: ${name}`);
  const nm = join(dir, "node_modules");
  const lock = join(dir, "package-lock.json");

  // Clean slate so a prior mode's node_modules cannot satisfy the next mode.
  rmSync(nm, { recursive: true, force: true });
  rmSync(lock, { force: true });

  // Shared dependency install (react/vite/astro) — from cache, no network.
  try {
    await run("npm install --prefer-offline --no-audit --no-fund", { cwd: dir });
    ok(`${name}: dependencies installed`);
  } catch (err) { fail(`${name}: npm install failed`, err); return; }

  // Local mode: the alias resolves contour-ds from ../../dist.
  try {
    await run("npm run build:local", { cwd: dir });
    if (existsSync(join(dir, "dist", "index.html"))) ok(`${name}: local build emitted dist/index.html`);
    else fail(`${name}: local build produced no dist/index.html`);
  } catch (err) { fail(`${name}: local build failed`, err); }

  // npm mode: drop the alias, install the packed tarball as contour-ds.
  try {
    await run(`npm install "${TARBALL}" --no-save --no-audit --no-fund --prefer-offline`, { cwd: dir });
    await run("npm run build:npm", { cwd: dir });
    if (existsSync(join(dir, "dist", "index.html"))) ok(`${name}: npm build emitted dist/index.html`);
    else fail(`${name}: npm build produced no dist/index.html`);
  } catch (err) { fail(`${name}: npm build failed`, err); }

  // Leave the tree as we found it (node_modules + lock are gitignored, but the
  // lock is not, so remove it explicitly).
  rmSync(nm, { recursive: true, force: true });
  rmSync(lock, { force: true });
  rmSync(join(dir, "dist"), { recursive: true, force: true });
}

for (const name of STARTERS) await buildStarter(name);

console.log(`\ncheck-starters: ${passes} passed, ${failures} failed`);
process.exit(failures === 0 ? 0 : 1);