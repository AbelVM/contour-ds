#!/usr/bin/env node
/**
 * The examples guard: does dist/agent-examples.json teach only real classes?
 *
 *     node tools/check-examples.mjs
 *
 * An example's whole value is that an agent can paste it and get styled markup.
 * That makes every class in every example a claim about the shipped CSS, so this
 * guard reads the *shipped* bytes (dist/contour.css, dist/hljs.css — minified,
 * so every `.foo` is a selector) plus the names in dist/contour.components.json,
 * and refuses a class that resolves in neither. It also re-derives the document
 * and compares bytes, and asserts the population it scanned.
 *
 *  1. POPULATION. The document has examples, each with a block and markup.
 *  2. CLASSES. Every class token resolves in the shipped CSS or the contract.
 *  3. DERIVATION. The shipped bytes equal a fresh buildExamples().
 *
 * It reports what it compared, and exits non-zero if any check found nothing.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildExamples, examplesJson } from "./lib/examples.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const ART = join(ROOT, "dist", "agent-examples.json");
const errors = [];

if (!existsSync(ART)) {
  console.error("check-examples: dist/agent-examples.json is missing — run `node tools/build.mjs`");
  process.exit(1);
}

const shipped = readFileSync(ART, "utf8");
let doc;
try {
  doc = JSON.parse(shipped);
} catch (e) {
  console.error(`check-examples: dist/agent-examples.json is not valid JSON — ${String(e.message).split("\n")[0]}`);
  process.exit(1);
}

// -- 1. population -------------------------------------------------------------
const examples = Array.isArray(doc.examples) ? doc.examples : [];
if (!examples.length) errors.push("dist/agent-examples.json holds no examples: an empty layer passes every loop below by running zero times");
for (const ex of examples) {
  if (!ex.block) errors.push("an example has no block");
  if (!ex.html || !ex.html.trim()) errors.push(`example ${ex.block ?? "?"} has no markup`);
}

// -- 2. classes resolve in the shipped CSS or the contract ---------------------
const SHIPPED = ["dist/contour.css", "dist/hljs.css", "dist/contour.components.json"];
const missing = SHIPPED.filter((f) => !existsSync(join(ROOT, ...f.split("/"))));
if (missing.length) {
  errors.push(`the class check reads the shipped bytes and these are absent: ${missing.join(", ")}. Run node tools/build.mjs first`);
} else {
  const defined = new Set();
  for (const sheet of ["dist/contour.css", "dist/hljs.css"]) {
    for (const token of readFileSync(join(ROOT, sheet), "utf8").match(/\.[a-zA-Z_-][\w-]*/g) || []) defined.add(token.slice(1));
  }
  const inv = JSON.parse(readFileSync(join(ROOT, "dist/contour.components.json"), "utf8"));
  for (const block of inv.blocks) {
    defined.add(block.name);
    for (const list of [block.elements, block.variants, block.states]) {
      for (const name of list || []) defined.add(String(name).replace(/^\./, "").split(/[\s[]/)[0]);
    }
  }
  let classChecked = 0;
  for (const ex of examples) {
    for (const attr of ex.html.match(/class="([^"]*)"/g) || []) {
      for (const token of attr.slice(7, -1).trim().split(/\s+/)) {
        if (!token) continue;
        classChecked++;
        if (!defined.has(token)) errors.push(`example ${ex.block}: class \`${token}\` is not defined in the shipped CSS or the component contract — a reader pastes markup that renders unstyled`);
      }
    }
  }
  if (!classChecked) errors.push("no class tokens were checked — the class rule measured nothing");

  // -- 3. derivation ----------------------------------------------------------
  let fresh;
  try {
    fresh = examplesJson(buildExamples(inventory()));
  } catch (e) {
    errors.push(`the examples do not re-derive from the current contract — ${String(e.message).split("\n")[0]}`);
  }
  if (fresh !== undefined && fresh !== shipped) {
    errors.push("dist/agent-examples.json is not what tools/lib/examples.mjs produces today — hand-edited, or dist/ is stale. Run: node tools/build.mjs");
  }
}

if (errors.length) {
  console.error(`check-examples: ${errors.length} problem(s) in dist/agent-examples.json`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log(
  `check-examples: ${examples.length} examples; every class resolves in the shipped CSS or the component contract, ` +
    `and the shipped bytes equal a fresh derivation. OK`,
);