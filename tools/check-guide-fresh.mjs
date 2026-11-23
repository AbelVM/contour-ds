/**
 * check-guide-fresh — the guide's source of truth is guide/, not index.html.
 *
 * index.html is a GENERATED artifact: tools/gen-guide.mjs assembles it from
 * guide/contents.json (which owns every section's chrome — part, number, title,
 * badge, descs, band) and guide/sections/<id>.html (body only). A hand-edit to
 * index.html that the fragments do not reproduce is drift, and this gate fails it.
 *
 * Modelled on check-storybook-stale.mjs: re-derive, compare, and print what was
 * compared. It does NOT write index.html — a gate that fixed what it measures
 * would pass on a tree nobody reviewed.
 *
 * The comparison is CANONICAL DOM (tag, sorted attributes, collapsed text), not
 * bytes: emitting chrome normalises whitespace and attribute order, and a
 * byte comparison would fail on every run for no reason. Node count must match
 * exactly, so content cannot be lost or added silently.
 *
 * Run: node tools/check-guide-fresh.mjs
 */
import { readFileSync, existsSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { parse, findAll } from "./lib/html.mjs";

const GUIDE = "index.html";
const SRC = "guide";

if (!existsSync(join(SRC, "contents.json"))) {
  console.error(`check-guide-fresh: FAIL — ${SRC}/contents.json is absent. The guide's source of truth is missing; run node tools/gen-guide.mjs extract ${GUIDE} ${SRC}`);
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(join(SRC, "contents.json"), "utf8"));
const problems = [];

// every manifest entry must have a fragment, and every fragment must be listed
const listed = new Set(manifest.sections.map((e) => e.file));
const onDisk = readdirSync(join(SRC, "sections")).filter((f) => f.endsWith(".html") && !f.endsWith(".tail.html")).map((f) => `sections/${f}`);
for (const e of manifest.sections) if (!existsSync(join(SRC, e.file))) problems.push(`${e.id}: fragment ${e.file} missing`);
for (const f of onDisk) if (!listed.has(f)) problems.push(`${f}: on disk but not in the manifest — an orphan fragment`);

// regenerate into memory and compare canonically
const tmp = join("tmp", "guide-fresh");
mkdirSync(tmp, { recursive: true });
execFileSync("node", ["tools/gen-guide.mjs", "generate", SRC, join(tmp, "rebuilt.html")], { encoding: "utf8", stdio: ["ignore", "ignore", "pipe"] });
const rebuilt = readFileSync(join(tmp, "rebuilt.html"), "utf8");
const shipped = readFileSync(GUIDE, "utf8");

const canonical = (src) => {
  const root = parse(src);
  const out = [];
  (function walk(n) {
    for (const c of n.children ?? []) {
      if (c.type === "text") { const v = c.value.replace(/\s+/g, " ").trim(); if (v) out.push("T:" + v); continue; }
      if (c.type !== "element") continue;
      const attrs = Object.entries(c.attrs).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join(" ");
      out.push(`<${c.name} ${attrs}>`);
      walk(c);
      out.push(`</${c.name}>`);
    }
  })(root);
  return out;
};

const A = canonical(shipped), B = canonical(rebuilt);
let diffs = 0, first = [];
for (let i = 0; i < Math.max(A.length, B.length); i++) {
  if (A[i] !== B[i]) { diffs++; if (first.length < 6) first.push({ node: i, shipped: A[i], regenerated: B[i] }); }
}
if (A.length !== B.length) problems.push(`node count ${A.length} shipped vs ${B.length} regenerated — content was lost or added`);
if (diffs) problems.push(`${diffs} canonical node(s) differ — index.html was hand-edited, or a fragment changed without regenerating`);

console.log(`check-guide-fresh: ${manifest.sections.length} fragments, ${onDisk.length} on disk, ${A.length} canonical nodes compared (${diffs} differing)`);
if (problems.length) {
  console.error("FAIL:");
  for (const p of problems) console.error("  " + p);
  for (const f of first) console.error(`  node ${f.node}\n    shipped:     ${f.shipped}\n    regenerated: ${f.regenerated}`);
  console.error(`\nRegenerate with: node tools/gen-guide.mjs generate ${SRC} ${GUIDE}`);
  process.exit(1);
}
console.log("OK — index.html is exactly what the fragments produce");
