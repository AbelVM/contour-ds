#!/usr/bin/env node
/**
 * Token census gate (T-77).
 *
 * Fails the build on a custom property declared in src/css/tokens.css that
 * nothing reads. A token nothing reads is not a token, it is a wish.
 *
 * WHY THIS FILE WAS REWRITTEN
 *
 * The previous version exempted whole families by regex:
 *
 *   /^--(basalt|tidal|lumen|plasma|sol|clay|brand|color-heat|chart)-[0-9]+$/
 *   /^--(space-|z-|container-|shadow-|dur-|ease-|border-width)/
 *
 * Measured against the current tree, every unread token fell inside those two
 * patterns, so the gate printed "all tokens are referenced" while a fifth of
 * the layer had no reader at all. A probe showed the mechanism was sound — a
 * dead token *outside* those families was caught — so the gate was not broken,
 * it was aimed at the wrong thing: the exempted families are exactly the ones
 * the review counted as dead.
 *
 * The replacement is a ledger, not a pattern. Every exemption names one token,
 * one action and one task. The ledger can only shrink: a newly dead token fails
 * the build, and a ledger entry whose token has found a consumer must be
 * deleted.
 *
 *   node tools/check-tokens.mjs            gate
 *   node tools/check-tokens.mjs --report   print the census
 *   node tools/check-tokens.mjs --json     machine-readable
 */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const CSS = join(ROOT, "src/css");

/**
 * Unread tokens that are deliberately kept, each with the work that removes it.
 * One line, one token — never a family.
 *
 * `verified` marks the entries whose consumer (or absence of one) was checked
 * in the source during this change; the rest carry a reviewer's judgement and
 * should be re-checked before the token is deleted.
 */
// Sixteen of the eighteen entries that opened this session are gone: the
// basalt steps are rendered by the guide's neutral ramp, --border-width-thick
// is used by the eight real 2px borders, and the remaining nine had no consumer
// anywhere — including `assets/`, which was checked before deleting so nothing
// in the guide's own chrome would break. This list is what is genuinely left.
const LEDGER = {
  "--color-tidal-500": { action: "wire", task: "R16-33", verified: true, note: "Tailwind v4 bridge color alias; read by integrations/tailwind/contour-theme.css" },
  "--color-plasma-500": { action: "wire", task: "R16-33", verified: true, note: "Tailwind v4 bridge color alias; read by integrations/tailwind/contour-theme.css" },
  "--color-lumen-500": { action: "wire", task: "R16-33", verified: true, note: "Tailwind v4 bridge color alias; read by integrations/tailwind/contour-theme.css" },
  "--color-sol-500": { action: "wire", task: "R16-33", verified: true, note: "Tailwind v4 bridge color alias; read by integrations/tailwind/contour-theme.css" },
  "--color-clay-500": { action: "wire", task: "R16-33", verified: true, note: "Tailwind v4 bridge color alias; read by integrations/tailwind/contour-theme.css" },
  "--data-grid-row-height": { action: "wire", task: "R18-33", verified: true, note: "read by JS via getComputedStyle for the virtualized data grid" },
  "--combobox-row-height": { action: "wire", task: "R18-33", verified: true, note: "read by JS via getComputedStyle for the virtualized combobox" },
  "--virtual-list-item-height": { action: "wire", task: "R18-33", verified: true, note: "read by JS via getComputedStyle for the virtual list and tree" },
  "--dur-count-up": { action: "wire", task: "R37-115", verified: true, note: "read by JS via getComputedStyle for the KPI count-up duration" },
  "--color-primary-active": { action: "wire", task: "R37-124", verified: true, note: "public token kept for consumers; shipped buttons derive active at the use site so subtree --color-primary overrides propagate" },
  "--dur-panel-enter": { action: "wire", task: "R37-045", verified: true, note: "public choreography preset (timing contract for consumers); aliases --dur-base" },
  "--dur-panel-exit": { action: "wire", task: "R37-045", verified: true, note: "public choreography preset (timing contract for consumers); aliases --dur-fast" },
};

// Referenced-but-undefined tokens that are deliberate author hooks (component-scoped
// custom properties with fallbacks). These are not declared in tokens.css on
// purpose; they are documented hooks, not dead tokens.
const HOOK_LEDGER = new Set([
  "--bleed-left", "--bleed-right",
  "--annotation-x", "--annotation-y", "--sm-cols",
  "--swatch-color",
  "--bv-cell", "--bv-cols", "--bv-rows",
  "--depth",
  "--c", "--fill", "--h", "--w", "--x", "--value", "--progress", "--target", "--toast-ms", "--dq",
  "--sheet-swipe-x", "--reveal-x", "--reveal-w",
  "--graticule-pitch", "--field-line",
  "--btn-border", "--btn-bg", "--btn-fg", "--btn-shadow",
  "--map-ctrl-gap", "--map-ctrl-size", "--map-ctrl-surface", "--map-ctrl-border", "--map-ctrl-radius", "--map-ctrl-icon",
  "--meter-size", "--meter-value", "--meter-color",
  "--donut-stroke-width",
  "--kbd-padding", "--kbd-font-size",
  "--flow-space",
  "--dot-color", "--live-color", "--live-text", "--view-transition-name",
  "--comparison-pos",
  // R24-34: contour-comparison writes each axis tick's position as a percent
  // of the numeric range; read by .c-axis--value-ticks .c-axis__tick.
  "--tick-pos",
  "--color-surface-0",
  // Host-set layout inputs (R18-34): contour-dashboard-grid writes these from
  // its `cols` / `gap` attributes, so they are inputs the author sets on the
  // element, not tokens the system declares.
  "--dashboard-grid-cols", "--dashboard-grid-gap",
  // Pull-to-refresh offset (R20 T-25): written dynamically by contour-pull-to-refresh
  // during gesture and read by .c-pull-to-refresh__indicator.
  "--ptr-offset",
  // Tree-grid depth (R24): contour-tree-grid writes each cell's nesting depth as
  // a unitless count; read by .c-tree-grid__table td[role="gridcell"] to indent.
  "--tree-depth",
  // U-32: KPI value colour/typography are host-set inputs read by
  // .c-kpi__value with a token fallback, not declared tokens.
  "--kpi-value-color", "--kpi-value-size", "--kpi-value-line-height",
  // U-38: chart x-axis padding is set inline by _renderValueAxis and read by
  // .c-chart__x-ticks as a percentage inset (host/JS-set hook).
  "--chart-x-pad-left", "--chart-x-pad-right",
  // Batch G (R37-112…122): host/JS-set hooks with fallbacks.
  "--chart-index", "--drawer-dir", "--sweep-dir", "--progress-pct", "--space-illustration", "--y", "--play-hover-bg", "--category-color", "--split-view-block-size", "--drawer-block-size", "--drawer-inline-size", "--sheet-inline-size", "--sheet-block-size",
]);

const escapeRe = (s) => s.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");

/** Comments are prose: a token named in one is not read by one. String-aware:
 *  a `/*` inside a quoted string (e.g. a speculation-rules href_matches) must
 *  not open a comment that eats the rest of the file. */
const withoutComments = (text) => {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < text.length && text[j] !== c) { if (text[j] === "\\") j++; j++; }
      out += text.slice(i, j + 1);
      i = j + 1;
    } else if (c === "/" && text[i + 1] === "*") {
      const e = text.indexOf("*/", i + 2);
      i = e < 0 ? text.length : e + 2;
      out += " ";
    } else if (c === "/" && text[i + 1] === "/") {
      const e = text.indexOf("\n", i);
      i = e < 0 ? text.length : e;
    } else {
      out += c;
      i++;
    }
  }
  return out;
};

function readIf(path) {
  return existsSync(path) ? withoutComments(readFileSync(path, "utf8")) : "";
}

function haystack() {
  const css = readdirSync(CSS)
    .filter((f) => f.endsWith(".css"))
    .map((f) => readFileSync(join(CSS, f), "utf8"))
    .join("\n");
  const templates = readdirSync(join(ROOT, "templates"))
    .filter((f) => f.endsWith(".html"))
    .map((f) => readFileSync(join(ROOT, "templates", f), "utf8"))
    .join("\n");
  // `assets/` is deliberately NOT searched. It is the guide's own shell, and
  // the ownership rule is that a token a consumer cannot reach from `src/` is
  // not in use, however much the guide leans on it. Measured on the current
  // tree the exclusion costs nothing — zero tokens are read only by `assets/` —
  // but leaving it in is where future dead weight would hide.
  return [
    withoutComments(css),
    readIf(join(ROOT, "index.html")),
    withoutComments(templates),
    readIf(join(ROOT, "src/js/ds.js")),
  ].join("\n");
}

function census() {
  const tokensSource = withoutComments(readFileSync(join(CSS, "tokens.css"), "utf8"));
  const names = [...new Set([...tokensSource.matchAll(/(--[a-z0-9][a-z0-9-]*)\s*:/g)].map((m) => m[1]))];
  const text = haystack();
  const unread = names.filter((name) => !new RegExp(`var\\(\\s*${escapeRe(name)}\\s*[,)]`).test(text));
  return { names, unread };
}

function main() {
  const { names, unread } = census();
  const ledgerKeys = Object.keys(LEDGER);

  // An entry whose token now has a consumer is paid-off debt: delete the line,
  // or the ledger keeps an exemption nobody needs.
  const staleEntries = ledgerKeys.filter((k) => !unread.includes(k));
  const unledgered = unread.filter((k) => !ledgerKeys.includes(k));

  // Two-way: referenced-but-undefined must be in the hook ledger.
  const cssText = readdirSync(CSS).filter((f) => f.endsWith(".css")).map((f) => readFileSync(join(CSS, f), "utf8")).join("\n");
  const jsText = readIf(join(ROOT, "src/js/ds.js"));
  const htmlText = readIf(join(ROOT, "index.html"));
  // R24-72: scan WC JS string literals for literal var(--name) refs to
  // undeclared tokens. Dynamic template strings (var(--chart-${i+1})) are
  // skipped — the regex requires a complete token name, not a prefix.
  const wcDir = join(ROOT, "src/js/wc");
  const wcJsText = readdirSync(wcDir).filter((f) => f.endsWith(".mjs"))
    .map((f) => withoutComments(readFileSync(join(wcDir, f), "utf8"))).join("\n");
  const allSrc = cssText + "\n" + jsText + "\n" + htmlText + "\n" + wcJsText;
  const referenced = new Set([...allSrc.matchAll(/var\(\s*(--[a-z0-9][a-z0-9-]*)\s*[,)]/g)].map((m) => m[1]));
  const declaredSet = new Set(names);
  const orphanRefs = [...referenced].filter((t) => !declaredSet.has(t) && !HOOK_LEDGER.has(t));
  const widening = unledgered.length > 0 || staleEntries.length > 0 || orphanRefs.length > 0;

  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ declaredUnique: names.length, unread: unread.length, ledger: ledgerKeys.length, unledgered, staleEntries, widening }, null, 2));
  } else if (process.argv.includes("--report")) {
    console.log(`census: ${names.length} declared, ${unread.length} unread, ${ledgerKeys.length} ledger entries`);
    for (const t of unread) {
      const e = LEDGER[t];
      console.log(`  ${t.padEnd(22)} ${e ? `${e.action}  ${e.task}${e.verified ? "" : "  (unverified)"}  ${e.note}` : "*** NOT IN THE LEDGER ***"}`);
    }
  }

  if (widening) {
    console.error(`check-tokens: ${unledgered.length + staleEntries.length + orphanRefs.length} ledger discrepancy(ies).`);
    for (const t of unledgered) console.error(`  dead token with no reader and no ledger entry: ${t}`);
    for (const t of staleEntries) console.error(`  ledger entry is paid off — delete the line: ${t}`);
    for (const t of orphanRefs) console.error(`  referenced-but-undefined token not in hook ledger: ${t}`);
    console.error("\nWire the token to a consumer, ledger it with a task, or remove it.");
    process.exit(1);
  }

  if (!process.argv.includes("--json")) {
    console.log(`check-tokens: ${names.length} declared; ${unread.length} unread, every one accounted for in the ledger. OK`);
  }
  process.exit(0);
}

main();
