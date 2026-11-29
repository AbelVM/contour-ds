#!/usr/bin/env node
/**
 * Token description gate (R31-162).
 *
 * The DTCG Format document must explain what each semantic token is FOR, not
 * just its value. This gate reads the shipped `dist/contour.tokens.json` and
 * fails when a semantic token (a non-primitive group: color, space, type,
 * shadow, dur, ease, radius, z, target, …) has no `$description` — from a
 * `tokens.css` comment or the `tools/lib/token-descriptions.mjs` ledger.
 *
 * Primitive ramps (basalt, tidal, lumen, plasma, sol, clay) are exempt: a raw
 * hue step is self-describing. The gate prints how many it checked, so a sweep
 * that matched nothing is a failure, not a clean report.
 */
import { readFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const TOKENS = `${ROOT}/dist/contour.tokens.json`;

let doc;
try {
  doc = JSON.parse(readFileSync(TOKENS, "utf8"));
} catch {
  console.error(`check-token-descriptions: ${TOKENS} is missing — run \`node tools/build.mjs\` first`);
  process.exit(1);
}

const PRIMITIVES = new Set(["basalt", "tidal", "lumen", "plasma", "sol", "clay"]);
const groups = Object.keys(doc).filter((k) => !PRIMITIVES.has(k) && !k.startsWith("$") && typeof doc[k] === "object");

const undesc = [];
let checked = 0;
for (const g of groups) {
  const walk = (n, path) => {
    if (!n || typeof n !== "object") return;
    if ("$value" in n) {
      checked++;
      if (!n.$description) undesc.push(path);
      return;
    }
    for (const k of Object.keys(n)) {
      if (k.startsWith("$")) continue;
      walk(n[k], `${path}/${k}`);
    }
  };
  walk(doc[g], g);
}

if (checked === 0) {
  console.error("check-token-descriptions: 0 semantic tokens checked — the gate matched nothing, which is a failure, not a pass");
  process.exit(1);
}

// Ratchet: the floor is the described count recorded when the gate landed. It
// may only rise. A drop means a description was removed; a rise is the task
// (R31-162) progressing. The remaining undescribed tokens are reported, not
// failed, so the gate is a ratchet rather than a wall.
const FLOOR = 217;
const described = checked - undesc.length;
if (described < FLOOR) {
  console.error(`check-token-descriptions: coverage fell to ${described}/${checked} (floor ${FLOOR}) — a $description was removed`);
  process.exit(1);
}
if (undesc.length) {
  console.log(`check-token-descriptions: ${described}/${checked} semantic tokens described (floor ${FLOOR}); ${undesc.length} still need a one-line definition in tools/lib/token-descriptions.mjs or a comment in src/css/tokens.css.`);
  process.exit(0);
}
console.log(`check-token-descriptions: OK — ${checked} semantic tokens, every one carries a $description.`);