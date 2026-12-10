#!/usr/bin/env node
/**
 * CDS-065 / R34-71: adoption recipes are a tested artifact.
 *
 * The recipe docs tell a consumer what to import, which tags to write and which
 * events to listen for. Prose is not a contract, so this gate reads every recipe
 * doc and checks each concrete claim against the shipped artifacts:
 *
 *   - every `contour-ds/…` specifier resolves through `package.json` exports to
 *     a file that exists;
 *   - every `dist/…json|css|js` artifact reference names a file that shipped;
 *   - every `<contour-…>` tag is declared in `dist/custom-elements.json` (or
 *     registered by the wc layer);
 *   - every `contour:*` event is in that manifest's event vocabulary.
 *
 * It prints how many of each it compared and fails when it compared nothing: a
 * recipe file with no claims would otherwise pass by being empty, and a claim
 * family empty across the whole set means the gate no longer exercises it.
 *
 * Run: node tools/check-recipes.mjs
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const DOCS = [
  "integrations/frameworks/README.md",
  "RECIPES-SELECTION.md",
  "COMPOSITION-RECIPES.md",
  "integrations/recipes-subgrid-rum.md",
  "integrations/recipes-spatial.md",
  "integrations/recipes-seam.md",
];
const WC_DIR = join(ROOT, "src/js/wc");
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const cem = JSON.parse(readFileSync(join(ROOT, "dist/custom-elements.json"), "utf8"));

let failures = 0;
const fail = (msg) => { failures += 1; console.log(`  FAIL ${msg}`); };
const ok = (msg) => console.log(`  OK   ${msg}`);

/** All string targets an exports entry can resolve to. */
function targets(entry) {
  if (typeof entry === "string") return [entry];
  if (Array.isArray(entry)) return entry.flatMap(targets);
  if (entry && typeof entry === "object") return Object.values(entry).flatMap(targets);
  return [];
}

/** Resolve `contour-ds/…` through the package's own exports map. */
function resolveSpecifier(spec) {
  const sub = "." + spec.slice("contour-ds".length);
  const ex = pkg.exports || {};
  const candidates = [];
  if (ex[sub]) candidates.push(...targets(ex[sub]));
  for (const key of Object.keys(ex)) {
    if (!key.includes("*")) continue;
    const [pre, post] = key.split("*");
    if (!sub.startsWith(pre) || !sub.endsWith(post)) continue;
    const star = sub.slice(pre.length, sub.length - post.length);
    candidates.push(...targets(ex[key]).map((t) => t.replace("*", star)));
  }
  return candidates.filter((t) => typeof t === "string" && existsSync(join(ROOT, t)));
}

const declaredTags = new Set(
  (cem.modules || []).flatMap((m) => (m.declarations || []).map((d) => d.tagName)).filter(Boolean),
);
for (const f of readdirSync(WC_DIR).filter((x) => x.endsWith(".mjs"))) {
  for (const m of readFileSync(join(WC_DIR, f), "utf8").matchAll(/define\(\s*"(contour-[a-z0-9-]+)"/g)) declaredTags.add(m[1]);
}
const declaredEvents = new Set((cem["x-contour-events"] || []).map((e) => e.name));

const totals = { spec: 0, dist: 0, tag: 0, ev: 0 };
let compared = 0;

for (const rel of DOCS) {
  const path = join(ROOT, rel);
  if (!existsSync(path)) { fail(`${rel} is missing`); continue; }
  const text = readFileSync(path, "utf8");
  const local = { spec: 0, dist: 0, tag: 0, ev: 0 };

  const specifiers = [...new Set(text.match(/contour-ds\/[A-Za-z0-9._/*-]+/g) || [])]
    .filter((s) => !s.endsWith("/") && !s.includes("<"))
    .sort();
  for (const spec of specifiers) {
    local.spec += 1;
    const files = resolveSpecifier(spec);
    if (files.length) ok(`${rel}: ${spec} → ${files[0]}`);
    else fail(`${rel}: ${spec} does not resolve through package.json exports to a file that exists`);
  }

  const artifacts = [...new Set(text.match(/dist\/[A-Za-z0-9._/-]+\.(?:json|css|js|mjs)/g) || [])].sort();
  for (const a of artifacts) {
    local.dist += 1;
    if (existsSync(join(ROOT, a))) ok(`${rel}: ${a} shipped`);
    else fail(`${rel}: ${a} is not in dist/`);
  }

  const tags = [...new Set(text.match(/<contour-[a-z0-9-]+/g) || [])].map((t) => t.slice(1)).sort();
  for (const tag of tags) {
    local.tag += 1;
    if (declaredTags.has(tag)) ok(`${rel}: <${tag}> declared`);
    else fail(`${rel}: <${tag}> is not declared in dist/custom-elements.json`);
  }

  const events = [...new Set(text.match(/contour:[a-z0-9-]+/g) || [])].sort();
  for (const event of events) {
    local.ev += 1;
    if (declaredEvents.has(event)) ok(`${rel}: ${event} declared`);
    else fail(`${rel}: ${event} is not in the manifest event vocabulary`);
  }

  for (const k of Object.keys(local)) totals[k] += local[k];
  const made = Object.values(local).reduce((a, b) => a + b, 0);
  if (!made) fail(`${rel}: made no checkable claim — nothing was compared`);
  else ok(`${rel}: ${local.spec} specifier(s), ${local.dist} artifact(s), ${local.tag} tag(s), ${local.ev} event(s)`);
  compared += made;
}

for (const [k, label] of [["spec", "specifier"], ["tag", "tag"], ["ev", "event"]]) {
  if (!totals[k]) fail(`no ${label} claim was compared across the recipes — the gate no longer exercises the ${label} contract`);
}

console.log(
  `\ncheck-recipes: ${DOCS.length} recipe doc(s), ${compared} claim(s) compared — ` +
    `${totals.spec} specifier(s), ${totals.dist} artifact(s), ${totals.tag} tag(s), ${totals.ev} event(s)`,
);

if (compared === 0) { console.log("FAIL check-recipes: the recipe docs made no checkable claim"); process.exit(1); }
if (failures) { console.log(`FAIL check-recipes: ${failures} claim(s) do not resolve`); process.exit(1); }
console.log("OK   check-recipes: every recipe claim resolves against the shipped artifacts");