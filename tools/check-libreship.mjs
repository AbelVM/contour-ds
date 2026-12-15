#!/usr/bin/env node
/**
 * LIBRESHIP.md is the integration contract a consumer codes against — unlike
 * API-CONTRACTS.md it is not a proposal, so every detail shape it publishes
 * must be true of the shipped source. R25-08 found it aliasing a phantom
 * `--color-brand`, recommending `[data-theme]` named sets that ship nowhere,
 * and publishing event details that contradict CONTOUR_EVENTS key-by-key.
 *
 * This gate reads LIBRESHIP.md and fails when:
 *   1. an event detail key documented in §5 is not in that event's payload in
 *      CONTOUR_EVENTS (src/js/wc/core.mjs), or a `contour:*` name anywhere in
 *      the doc is not in the vocabulary (wildcards like `contour:layer-*` and
 *      the generic `contour:*` are excluded);
 *   2. a `var(--token)` the doc references has no declaration in src/css;
 *   3. a paragraph mentioning `[data-theme]` does not mark it consumer-owned
 *      (it is an extension point, declared nowhere in src/ — tokens.css §17),
 *      or the doc fails to name the real theming mechanism: the
 *      meta[color-scheme] override, light-dark(), and .c-theme-scope;
 *   4. the flow-map sentence does not describe the flows/edges summary-table
 *      contract (one row per edge; marks stay node chips);
 *   5. no `@layer` statement in the doc preserves the order ds.css declares
 *      (the first statement in a document fixes the order for the whole page).
 *
 * Like check-api-contracts, it does not require the doc to be exhaustive —
 * only that what it says is real. Every arm prints how many claims it
 * compared; an arm that matched nothing is a failure, not a pass.
 *
 * Run: node tools/check-libreship.mjs
 */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const DOC = join(ROOT, "LIBRESHIP.md");
const CORE = join(ROOT, "src/js/wc/core-events.mjs");
const CSS_DIR = join(ROOT, "src/css");
const DS = join(CSS_DIR, "ds.css");

for (const f of [DOC, CORE, DS]) {
  if (!existsSync(f)) {
    console.error(`check-libreship: ${f} is absent — the contract cannot be checked.`);
    process.exit(1);
  }
}

const doc = readFileSync(DOC, "utf-8");
const core = readFileSync(CORE, "utf-8");
const failures = [];

// --- The vocabulary: event name -> payload key set, parsed from source. -----
const manifest = new Map();
for (const m of core.matchAll(/"(contour:[a-z-]+)"\s*:\s*\{\s*payload:\s*\[([^\]]*)\]/g)) {
  manifest.set(m[1], new Set([...m[2].matchAll(/"([A-Za-z_$][\w$]*)"/g)].map((k) => k[1])));
}
if (!manifest.size) {
  console.error("check-libreship: CONTOUR_EVENTS yielded no events — the vocabulary moved; update this gate.");
  process.exit(1);
}

// --- Arm 1: §5 event detail keys vs the vocabulary. -------------------------
const sec5 = doc.match(/## 5\.[\s\S]*?(?=\n## 6\.)/);
if (!sec5) {
  failures.push("§5 (events and state) not found — the gate's anchor moved; update this gate.");
}
let eventsChecked = 0;
let keysChecked = 0;
if (sec5) {
  const bullets = sec5[0].split(/\n(?=- `contour:)/).filter((b) => /^- `contour:/.test(b));
  if (!bullets.length) failures.push("§5 documents no event bullets — a sweep that matched nothing is not a pass.");
  for (const b of bullets) {
    const name = b.match(/^- `(contour:[a-z-]+)`/)[1];
    eventsChecked += 1;
    if (!manifest.has(name)) {
      failures.push(`§5 documents ${name}, which is not in CONTOUR_EVENTS.`);
      continue;
    }
    const payload = manifest.get(name);
    // Every brace group in the bullet is a documented detail shape (the
    // canonical union and any per-site subsets alike).
    for (const g of b.matchAll(/\{([^{}]*)\}/g)) {
      for (const part of g[1].split(",")) {
        const key = part.trim().match(/^[A-Za-z_$][\w$]*/);
        if (!key) continue;
        keysChecked += 1;
        if (!payload.has(key[0])) {
          failures.push(`§5 ${name}: documented detail key "${key[0]}" is not in the payload { ${[...payload].join(", ")} }.`);
        }
      }
    }
  }
  if (eventsChecked && !keysChecked) failures.push("§5 event bullets carry no detail shapes — nothing was compared.");
}
// Every literal contour:* name anywhere in the doc must be real. Wildcards
// (`contour:layer-*`) and the generic `contour:*` are not event names.
const named = new Set(
  [...doc.matchAll(/contour:[a-z-]+\*?/g)].map((m) => m[0]).filter((n) => !n.endsWith("*")),
);
for (const n of [...named].sort()) {
  if (!manifest.has(n)) failures.push(`doc names ${n}, which is not in CONTOUR_EVENTS.`);
}

// --- Arm 2: every var(--token) reference has a declaration in src/css. ------
const declared = new Set();
for (const f of readdirSync(CSS_DIR).filter((f) => f.endsWith(".css"))) {
  const css = readFileSync(join(CSS_DIR, f), "utf-8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of css.matchAll(/(--[A-Za-z0-9-]+)\s*:/g)) declared.add(m[1]);
}
const referenced = new Set([...doc.matchAll(/var\(\s*(--[A-Za-z0-9-]+)/g)].map((m) => m[1]));
if (!referenced.size) failures.push("doc references no var(--token) — nothing was compared.");
for (const t of [...referenced].sort()) {
  if (!declared.has(t)) failures.push(`doc references var(${t}) — no declaration in src/css.`);
}

// --- Arm 3: [data-theme] is consumer-owned, and the real mechanism is named. -
// Blocks are paragraphs, and a list paragraph is further split into items:
// a "consumer" marker in one bullet must not vouch for a recommendation in
// the next (the pre-correction doc hid its advice behind a neighbouring
// bullet's wording when paragraphs were the unit).
const blocks = doc.split(/\n\s*\n/).flatMap((p) => {
  if (!/^- /m.test(p)) return [p];
  const items = [];
  let cur = null;
  for (const line of p.split("\n")) {
    if (/^- /.test(line)) {
      if (cur !== null) items.push(cur);
      cur = line;
    } else if (cur !== null) cur += "\n" + line;
    else items.push(line);
  }
  if (cur !== null) items.push(cur);
  return items;
});
const themeParas = blocks.filter((b) => b.includes("[data-theme"));
const OWNED = /consumer|product|not shipped|declared nowhere|declares no|extension point/i;
for (const p of themeParas) {
  if (!OWNED.test(p)) {
    failures.push(`a doc block recommends [data-theme] without marking it consumer-owned: "${p.trim().slice(0, 90)}…"`);
  }
}
const mechanisms = [
  [/meta\[name="color-scheme"\]|meta name="color-scheme"/, 'the meta[color-scheme] override'],
  [/light-dark\(\)/, "light-dark()"],
  [/\.c-theme-scope/, ".c-theme-scope"],
];
let mechanismsFound = 0;
for (const [re, label] of mechanisms) {
  if (re.test(doc)) mechanismsFound += 1;
  else failures.push(`doc does not name ${label} — the shipped theming mechanism must be documented.`);
}

// --- Arm 4: the flow-map sentence matches the flows/edges contract. ---------
const flowLines = doc.split("\n").filter((l) => l.includes("contour-flow-map"));
const flowOk = flowLines.filter((l) => /flows/.test(l) && /summary table/i.test(l) && /per edge/i.test(l));
if (!flowLines.length) failures.push("doc never mentions contour-flow-map — nothing was compared.");
else if (!flowOk.length) {
  failures.push("the contour-flow-map sentence does not describe the flows/edges summary-table contract (one row per edge).");
}

// --- Arm 5: a published @layer statement preserves ds.css's declared order. --
const layerList = (s) => s.split(",").map((x) => x.trim()).filter(Boolean);
const dsStatement = readFileSync(DS, "utf-8").match(/@layer\s+([a-z-]+(?:\s*,\s*[a-z-]+)*)\s*;/);
if (!dsStatement) {
  console.error("check-libreship: ds.css declares no @layer order statement — the anchor moved; update this gate.");
  process.exit(1);
}
const dsOrder = layerList(dsStatement[1]);
const docStatements = [...doc.matchAll(/@layer\s+([a-z-]+(?:\s*,\s*[a-z-]+)*)\s*;/g)].map((m) => layerList(m[1]));
if (!docStatements.length) failures.push("doc publishes no @layer statement — the first-statement-wins contract is undocumented.");
const orderOk = docStatements.some(
  (list) => list.length >= dsOrder.length && dsOrder.every((l, i) => list[i] === l),
);
if (docStatements.length && !orderOk) {
  failures.push(`no @layer statement in the doc preserves ds.css's order (${dsOrder.join(", ")}) — the first statement fixes the order for the whole page.`);
}

// --- Verdict: derived from the failure set, with the comparison counts. -----
if (failures.length) {
  console.error(`check-libreship: ${failures.length} contradiction(s) between LIBRESHIP.md and the shipped source:`);
  for (const f of failures) console.error(`  ${f}`);
  console.error("  Correct the doc against src/js/wc/core.mjs + src/css, or implement what it promises.");
  process.exit(1);
}
console.log(
  `check-libreship: ${keysChecked} detail key(s) across ${eventsChecked} §5 event(s) + ${named.size} named event(s) vs CONTOUR_EVENTS (${manifest.size} events); ` +
  `${referenced.size} var() token reference(s) vs src/css declarations; ${themeParas.length} [data-theme] block(s) + ${mechanismsFound}/3 theming mechanisms; ` +
  `${flowOk.length}/${flowLines.length} flow-map line(s) on the flows contract; ${docStatements.length} @layer statement(s) vs ds.css order. OK`,
);
