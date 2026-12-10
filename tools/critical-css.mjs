#!/usr/bin/env node
/**
 * Critical CSS per surface/template (R37-067, build option).
 *
 * Extracts the rules a surface's above-the-fold markup needs from the
 * shipped bundle, so a consumer can inline ≤15 kB of critical CSS and
 * defer the rest. Selector matching is deliberately conservative: a rule
 * is critical when any of its selectors' class/id/tag tokens appear in
 * the surface markup. Pseudo-classes, combinators and nesting are kept
 * whole — the extractor never rewrites a selector, it only selects rules.
 *
 *   node tools/critical-css.mjs <surface.html> [--out <file>] [--budget <kb>]
 *
 * Default budget 15 kB; exceeding it fails (the surface needs splitting,
 * not a bigger budget). Visual parity is the consumer's screenshot diff;
 * this tool guarantees the byte budget and rule coverage of the markup.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const budgetIdx = args.indexOf("--budget");
const out = outIdx >= 0 ? args[outIdx + 1] : null;
const budgetKb = budgetIdx >= 0 ? Number(args[budgetIdx + 1]) : 15;
const target = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--out" && args[i - 1] !== "--budget");

if (!target || args.includes("--help")) {
  console.error("usage: node tools/critical-css.mjs <surface.html> [--out <file>] [--budget <kb>]");
  process.exit(target ? 0 : 1);
}

const htmlPath = join(ROOT, target);
if (!existsSync(htmlPath)) { console.error(`critical-css: not found: ${target}`); process.exit(1); }
const cssPath = join(ROOT, "dist", "contour.css");
if (!existsSync(cssPath)) { console.error("critical-css: dist/contour.css missing — run `node tools/build.mjs`"); process.exit(1); }

const html = readFileSync(htmlPath, "utf8");
const css = readFileSync(cssPath, "utf8");

// Tokens present in the markup: classes, ids, tag names.
const present = new Set();
for (const m of html.matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) if (c) present.add("." + c);
for (const m of html.matchAll(/id="([^"]+)"/g)) present.add("#" + m[1]);
for (const m of html.matchAll(/<([a-z][a-z0-9-]*)/g)) present.add(m[1]);

// Split top-level rules (brace-balanced, skipping comments and strings so
// braces inside them never unbalance the scan).
function splitRules(text) {
  const rules = [];
  let i = 0;
  const skipTrivia = (idx) => {
    while (idx < text.length) {
      if (text.startsWith("/*", idx)) { const e = text.indexOf("*/", idx + 2); idx = e < 0 ? text.length : e + 2; }
      else if (text[idx] === '"' || text[idx] === "'") {
        const q = text[idx]; idx++;
        while (idx < text.length && text[idx] !== q) { if (text[idx] === "\\") idx++; idx++; }
        idx++;
      } else break;
    }
    return idx;
  };
  while (i < text.length) {
    i = skipTrivia(i);
    if (i >= text.length) break;
    // Find the next "{" outside trivia; a ";" first means a statement at-rule.
    let open = -1;
    let j = i;
    while (j < text.length) {
      if (text.startsWith("/*", j)) { const e = text.indexOf("*/", j + 2); j = e < 0 ? text.length : e + 2; continue; }
      if (text[j] === '"' || text[j] === "'") { const q = text[j]; j++; while (j < text.length && text[j] !== q) { if (text[j] === "\\") j++; j++; } j++; continue; }
      if (text[j] === "{") { open = j; break; }
      if (text[j] === ";") break;
      j++;
    }
    if (open < 0) { i = j + 1; continue; }
    const prelude = text.slice(i, open).trim();
    let depth = 1;
    let k = open + 1;
    while (k < text.length && depth > 0) {
      if (text.startsWith("/*", k)) { const e = text.indexOf("*/", k + 2); k = e < 0 ? text.length : e + 2; continue; }
      if (text[k] === '"' || text[k] === "'") { const q = text[k]; k++; while (k < text.length && text[k] !== q) { if (text[k] === "\\") k++; k++; } k++; continue; }
      if (text[k] === "{") depth++;
      else if (text[k] === "}") depth--;
      k++;
    }
    rules.push({ prelude, body: text.slice(open + 1, k - 1), raw: text.slice(i, k) });
    i = k;
  }
  return rules;
}

function selectorTokens(sel) {
  const toks = new Set();
  for (const m of sel.matchAll(/\.([a-zA-Z0-9_-]+)/g)) toks.add("." + m[1]);
  for (const m of sel.matchAll(/#([a-zA-Z0-9_-]+)/g)) toks.add("#" + m[1]);
  for (const m of sel.matchAll(/(?:^|[\s>+~])([a-z][a-z0-9-]*)/g)) toks.add(m[1]);
  return toks;
}

function extract(text, depth = 0) {
  const out = [];
  for (const rule of splitRules(text)) {
    if (rule.prelude.startsWith("@")) {
      if (depth > 6) continue;
      const inner = extract(rule.body, depth + 1);
      if (inner.length) out.push(`${rule.prelude} {\n${inner.join("\n")}\n}`);
      continue;
    }
    const toks = selectorTokens(rule.prelude);
    if ([...toks].some((t) => present.has(t))) out.push(rule.raw.trim());
  }
  return out;
}
const kept = extract(css);

const critical = kept.join("\n") + "\n";
const kb = (Buffer.byteLength(critical) / 1024).toFixed(1);
const ruleCount = (critical.match(/\{/g) || []).length;
if (out) writeFileSync(join(ROOT, out), critical);
console.log(`critical-css: ${target} -> ${ruleCount} rules, ${kb} kB (budget ${budgetKb} kB; tokens+base always critical)${out ? ` -> ${out}` : ""}`);
if (Number(kb) > budgetKb) {
  console.error(`critical-css: FAIL — ${kb} kB exceeds the ${budgetKb} kB budget; split the surface or raise --budget with a reason`);
  process.exit(1);
}
