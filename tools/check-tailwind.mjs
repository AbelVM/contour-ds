#!/usr/bin/env node
/**
 * Tailwind bridge gate (R33-31 / R33-61).
 *
 * `integrations/tailwind/contour-theme.css` is a Tailwind v4 `@theme inline`
 * bridge that exposes Contour's tokens as utilities. Two things must hold and
 * neither was checked:
 *
 *   1. Every `var(--token)` the bridge references must be a declared token.
 *      A bridge that names a phantom token generates a utility that resolves to
 *      nothing — the cyclic-reference failure the file's own header warns about.
 *   2. The block must be `@theme inline`, never a plain `@theme`. A plain
 *      `@theme` re-emits each token as a `:root` variable, so
 *      `--color-primary: var(--color-primary)` redefines the variable to a
 *      cyclic reference and every utility built on it breaks.
 *
 * This gate reads the shipped bridge and the token census (the same inventory
 * that publishes every count) and fails on either violation. It needs no
 * Tailwind install: it checks the bridge's correctness, not a built stylesheet.
 *
 *   node tools/check-tailwind.mjs   (exit 1 on failure)
 */
import { readFileSync } from "node:fs";
import { inventory } from "./lib/inventory.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const BRIDGE = `${ROOT}/integrations/tailwind/contour-theme.css`;

let css;
try {
  css = readFileSync(BRIDGE, "utf8");
} catch {
  console.error(`check-tailwind: ${BRIDGE} is missing`);
  process.exit(1);
}

const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

// 1. `@theme inline`, never a plain `@theme`.
if (!/@theme\s+inline\s*\{/.test(css)) fail("bridge is not an `@theme inline` block (a plain `@theme` re-emits cyclic `:root` references)");
if (/@theme\s*\{/.test(css)) fail("bridge contains a plain `@theme {` block (cyclic-reference bug)");

// 2. Every referenced token is declared.
const census = new Set(Object.keys(inventory().tokens.census));
const refs = [...new Set([...css.matchAll(/var\(\s*(--[a-z0-9-]+)/g)].map((m) => m[1]))];
const orphans = refs.filter((t) => !census.has(t));
for (const t of orphans) fail(`bridge references undeclared token ${t}`);

if (failures.length) {
  console.error(`check-tailwind: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log(`check-tailwind: ${refs.length} token references, all declared; @theme inline correct. OK`);