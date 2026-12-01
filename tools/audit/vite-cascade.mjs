// R32-22: the cascade-layer contract must survive a real bundler. A consumer
// layers Tailwind (or any reset) on top of Contour; the system declares
// `@layer tokens, base, components, utilities` and the reset lands in a later
// layer (or unlayered), so it must not steal precedence from a component rule.
//
// This audit builds a tiny Vite project that imports the shipped
// `contour.min.css` plus a Tailwind-style `@layer base` reset, then asserts the
// bundled CSS still declares the layer order and keeps the reset inside the
// base layer. It needs no network and no Tailwind install — a plain `@layer`
// block is exactly what Tailwind v4 emits.
//
// Run: node tools/audit/vite-cascade.mjs   (exit 1 on failure)
import { execSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const VITE = join(ROOT, "node_modules", ".bin", "vite");
const css = readFileSync(join(ROOT, "dist", "contour.min.css"), "utf8");

const dir = mkdtempSync(join(tmpdir(), "contour-vite-"));
const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

try {
  writeFileSync(join(dir, "contour.min.css"), css);
  writeFileSync(
    join(dir, "consumer.css"),
    "/* Tailwind-style reset in the base layer */\n@layer base {\n  *, ::before, ::after { box-sizing: border-box; }\n}\n",
  );
  writeFileSync(join(dir, "main.js"), 'import "./contour.min.css";\nimport "./consumer.css";\n');
  writeFileSync(
    join(dir, "index.html"),
    '<!doctype html><html><head><meta charset="utf-8"><script type="module" src="/main.js"></script></head><body></body></html>',
  );

  execSync(`"${VITE}" build --minify false --logLevel error`, { cwd: dir, stdio: "inherit" });

  const assets = readdirSync(join(dir, "dist", "assets")).filter((f) => f.endsWith(".css"));
  if (!assets.length) fail("vite emitted no CSS asset");
  const out = assets.map((f) => readFileSync(join(dir, "dist", "assets", f), "utf8")).join("\n");

  // The layer order declaration must survive (first-declaration-wins).
  if (!/@layer\s+tokens,\s*base,\s*components,\s*utilities/.test(out)) {
    fail("bundled CSS lost the `@layer tokens, base, components, utilities` order declaration");
  }
  // The consumer reset must stay inside the base layer (not leak unlayered,
  // which would outrank every layered component rule).
  if (!/@layer\s+base\s*\{[\s\S]*?box-sizing/.test(out)) {
    fail("consumer reset did not stay inside `@layer base` after bundling");
  }
} catch (err) {
  fail(`vite build failed: ${err.message}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`vite-cascade: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log("vite-cascade: OK — cascade layer order and the base-layer reset survive a Vite build.");