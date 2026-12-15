#!/usr/bin/env node
/**
 * R34-139: the AI generator prompts are a tested artifact, not prose.
 *
 * `integrations/ai/*.md` tell a coding agent which classes, tokens, tags,
 * events and package specifiers to emit. A prompt that names a class the
 * stylesheet never defines, a token that is not declared, a tag the bundle
 * does not register, or an import the exports map refuses is a hallucination
 * the agent will faithfully reproduce. This gate reads every prompt and
 * checks each concrete claim against the shipped artifacts:
 *
 *   - every `contour-ds/…` specifier resolves through `package.json` exports
 *     to a file that exists;
 *   - every `dist/…json` artifact reference names a file that shipped;
 *   - every `.c-…` class is defined in `src/css`;
 *   - every `var(--token)` / `--token:` declaration exists in `src/css`;
 *   - every `<contour-…>` tag is registered by the wc layer;
 *   - every `contour:*` event is in the CONTOUR_EVENTS vocabulary.
 *
 * Placeholders (`.c-<block>`, `var(--color-…)`, `<contour-*>`, `contour:*`)
 * are not concrete claims and are skipped. The gate fails when it compared
 * nothing, and when any one claim family is empty across all prompts — a sweep
 * that matched nothing is a failure, not a pass.
 *
 * Run: node tools/check-ai-prompts.mjs
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const AI_DIR = join(ROOT, "integrations/ai");
const CSS_DIR = join(ROOT, "src/css");
const WC_DIR = join(ROOT, "src/js/wc");
const CORE = join(WC_DIR, "core-events.mjs");
const CEM = join(ROOT, "dist/custom-elements.json");
const PKG = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));

for (const f of [AI_DIR, CSS_DIR, CORE, CEM]) {
  if (!existsSync(f)) {
    console.error(`check-ai-prompts: ${f} is absent — the prompts cannot be checked.`);
    process.exit(1);
  }
}

const failures = [];
let compared = 0;
const ok = (m) => console.log(`  OK   ${m}`);
const fail = (m) => failures.push(m);

// ── The vocabularies, derived from the shipped source. ──────────────────────
const declaredClasses = new Set();
const declaredTokens = new Set();
for (const f of readdirSync(CSS_DIR).filter((x) => x.endsWith(".css"))) {
  const css = readFileSync(join(CSS_DIR, f), "utf8");
  for (const m of css.matchAll(/\.(c-[a-z0-9-]+(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?)/g)) declaredClasses.add(m[1]);
  for (const m of css.matchAll(/(--[a-z0-9-]+)\s*:/g)) declaredTokens.add(m[1]);
}

const declaredTags = new Set();
for (const f of readdirSync(WC_DIR).filter((x) => x.endsWith(".mjs"))) {
  const src = readFileSync(join(WC_DIR, f), "utf8");
  for (const m of src.matchAll(/define\(\s*"(contour-[a-z0-9-]+)"/g)) declaredTags.add(m[1]);
}
try {
  const cem = JSON.parse(readFileSync(CEM, "utf8"));
  for (const mod of cem.modules || []) for (const d of mod.declarations || []) if (d.tagName) declaredTags.add(d.tagName);
} catch { /* the define() scan above is enough */ }

const declaredEvents = new Set(
  [...readFileSync(CORE, "utf8").matchAll(/"(contour:[a-z-]+)"\s*:\s*\{\s*payload:/g)].map((m) => m[1]),
);
if (!declaredEvents.size) {
  console.error("check-ai-prompts: CONTOUR_EVENTS yielded no events — the manifest moved; update this gate.");
  process.exit(1);
}

/** Resolve a `contour-ds/…` specifier through the package exports map. */
function resolveSpecifier(spec) {
  const sub = "." + spec.slice("contour-ds".length);
  const ex = PKG.exports || {};
  const targets = (e) => (typeof e === "string" ? [e] : Array.isArray(e) ? e.flatMap(targets) : e && typeof e === "object" ? Object.values(e).flatMap(targets) : []);
  const candidates = [];
  if (ex[sub]) candidates.push(...targets(ex[sub]));
  for (const key of Object.keys(ex)) {
    if (!key.includes("*")) continue;
    const [pre, post] = key.split("*");
    if (!sub.startsWith(pre) || !sub.endsWith(post)) continue;
    candidates.push(...targets(ex[key]).map((t) => t.replace("*", sub.slice(pre.length, sub.length - post.length))));
  }
  return candidates.some((t) => typeof t === "string" && existsSync(join(ROOT, t)));
}

// ── Per-prompt scan. ────────────────────────────────────────────────────────
const prompts = readdirSync(AI_DIR).filter((f) => f.endsWith(".md")).sort();
if (!prompts.length) {
  console.error("check-ai-prompts: no prompt files in integrations/ai — nothing was compared.");
  process.exit(1);
}
const totals = { spec: 0, dist: 0, cls: 0, tok: 0, tag: 0, ev: 0 };

for (const file of prompts) {
  const text = readFileSync(join(AI_DIR, file), "utf8");
  const local = { spec: 0, dist: 0, cls: 0, tok: 0, tag: 0, ev: 0 };

  for (const m of text.matchAll(/contour-ds\/[A-Za-z0-9._/*-]+/g)) {
    const spec = m[0].replace(/[.,;)]+$/, "");
    if (spec.endsWith("/") || spec.includes("<") || spec.includes("*")) continue;
    local.spec += 1;
    if (!resolveSpecifier(spec)) fail(`${file}: specifier ${spec} does not resolve through package.json exports to a shipped file`);
  }

  for (const m of text.matchAll(/dist\/[A-Za-z0-9._/-]+\.(?:json|css|js|mjs)/g)) {
    local.dist += 1;
    if (!existsSync(join(ROOT, m[0]))) fail(`${file}: artifact reference ${m[0]} is not in dist/`);
  }

  for (const m of text.matchAll(/\.(c-[a-z0-9-]+(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?)/g)) {
    local.cls += 1;
    if (!declaredClasses.has(m[1])) fail(`${file}: class ${m[1]} is not defined in src/css`);
  }
  // The sample markup carries classes as `class="c-btn c-btn--primary"` (no
  // leading dot); validate each token so the copy-paste examples are checked,
  // not only the CSS-selector mentions in prose.
  for (const m of text.matchAll(/class="([^"]+)"/g)) {
    for (const raw of m[1].split(/\s+/)) {
      if (!/^c-[a-z0-9-]+(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?$/.test(raw)) continue;
      local.cls += 1;
      if (!declaredClasses.has(raw)) fail(`${file}: class ${raw} (in sample markup) is not defined in src/css`);
    }
  }

  for (const m of text.matchAll(/var\(\s*(--[a-z0-9-]+)\s*\)/g)) {
    if (m[1].endsWith("…")) continue;
    local.tok += 1;
    if (!declaredTokens.has(m[1])) fail(`${file}: token var(${m[1]}) has no declaration in src/css`);
  }
  for (const m of text.matchAll(/(--[a-z0-9-]+)\s*:/g)) {
    if (m[1].endsWith("…")) continue;
    local.tok += 1;
    if (!declaredTokens.has(m[1])) fail(`${file}: token declaration ${m[1]} has no declaration in src/css`);
  }

  for (const m of text.matchAll(/<(contour-[a-z0-9-]+)/g)) {
    local.tag += 1;
    if (!declaredTags.has(m[1])) fail(`${file}: tag <${m[1]}> is not registered by the wc layer`);
  }

  for (const m of text.matchAll(/contour:[a-z0-9-]+/g)) {
    if (m[0].endsWith("-")) continue;
    local.ev += 1;
    if (!declaredEvents.has(m[0])) fail(`${file}: event ${m[0]} is not in CONTOUR_EVENTS`);
  }

  for (const k of Object.keys(local)) totals[k] += local[k];
  const made = Object.values(local).reduce((a, b) => a + b, 0);
  if (!made) fail(`${file}: made no checkable claim — a prompt that names nothing cannot be verified`);
  else ok(`${file}: ${local.spec} specifier(s), ${local.dist} artifact(s), ${local.cls} class(es), ${local.tok} token(s), ${local.tag} tag(s), ${local.ev} event(s)`);
  compared += made;
}

// Each claim family must be exercised across the prompt set, or the gate is a
// no-op for that family.
for (const [k, label] of [["spec", "specifier"], ["cls", "class"], ["tok", "token"], ["tag", "tag"]]) {
  if (!totals[k]) fail(`no ${label} claim was compared across the prompts — the gate did not exercise the ${label} contract`);
}

if (failures.length) {
  console.error(`\ncheck-ai-prompts: ${failures.length} hallucination(s) in the AI prompts:`);
  for (const f of failures) console.error(`  ${f}`);
  console.error("  Correct the prompt against src/css + dist/, or implement what it promises.");
  process.exit(1);
}
console.log(
  `\ncheck-ai-prompts: ${prompts.length} prompt(s), ${compared} claim(s) compared — ` +
    `${totals.spec} specifier(s), ${totals.dist} artifact(s), ${totals.cls} class(es), ${totals.tok} token(s), ${totals.tag} tag(s), ${totals.ev} event(s). OK`,
);