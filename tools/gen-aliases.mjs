#!/usr/bin/env node
/**
 * R37-095: generate `dist/contour-aliases.css` from Contour's DTCG token export.
 *
 * The `--ls-*` alias namespace is Libreship's (its widgets/themes keep those
 * names), but the mapping is derived from Contour's published tokens, so
 * Contour generates and gates it: a renamed Contour token fails here instead
 * of drifting silently in the consumer. Libreship consumes this file instead
 * of generating its own copy.
 *
 *   node tools/gen-aliases.mjs           # write dist/contour-aliases.css
 *   node tools/gen-aliases.mjs --check   # CI: fail on drift
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tokensPath = resolve(ROOT, "dist", "contour.tokens.json");
const cssPath = resolve(ROOT, "dist", "contour.css");
const target = resolve(ROOT, "dist", "contour-aliases.css");

// --ls-*  ->  Contour token (single source of truth for the alias layer)
const MAPPING = [
  ['--ls-surface-primary', '--color-surface-1'],
  ['--ls-surface-secondary', '--color-surface-2'],
  ['--ls-surface-tertiary', '--color-surface-3'],
  ['--ls-surface-raised', '--color-surface-raised'],
  ['--ls-text-primary', '--color-text-strong'],
  ['--ls-text-secondary', '--color-text'],
  ['--ls-text-muted', '--color-text-muted'],
  ['--ls-border-subtle', '--color-border-subtle'],
  ['--ls-border-strong', '--color-border-strong'],
  ['--ls-control-edge', '--color-control-edge'],
  ['--ls-color-primary', '--color-primary'],
  ['--ls-color-primary-soft', '--color-primary-soft'],
  ['--ls-color-danger-soft', '--color-danger-soft'],
  ['--ls-color-danger-contrast', '--color-danger-text'],
  ['--ls-color-warning-soft', '--color-warning-soft'],
  ['--ls-color-warning-contrast', '--color-warning-text'],
  ['--ls-color-success-soft', '--color-success-soft'],
  ['--ls-color-success-contrast', '--color-success-text'],
  ['--ls-color-info-soft', '--color-info-soft'],
  ['--ls-color-info-contrast', '--color-info-text'],
  ['--ls-color-primary-hover', '--color-primary-hover'],
  ['--ls-color-primary-active', '--color-primary-active'],
  ['--ls-color-primary-subtle', '--color-primary-soft'],
  ['--ls-color-secondary', '--color-accent'],
  ['--ls-color-danger', '--color-danger'],
  ['--ls-color-warning', '--color-warning'],
  ['--ls-color-success', '--color-success'],
  ['--ls-color-info', '--color-info'],
  ['--ls-color-data', '--color-data'],
  ['--ls-color-selection', '--color-selection'],
  ['--ls-focus-ring', '--color-focus-ring'],
  ['--ls-modal-overlay', '--color-scrim'],
  ['--ls-font-family', '--font-sans'],
  ['--ls-font-weight-regular', '--weight-regular'],
  ['--ls-font-weight-medium', '--weight-medium'],
  ['--ls-font-weight-bold', '--weight-bold'],
  ['--ls-font-weight-semibold', '--weight-semibold'],
  ['--ls-row-height', '--target-option'],
  ['--ls-control-size', '--target-control'],
  ['--ls-option-height', '--target-option'],
  ['--ls-spinner-duration', '--dur-spin'],
  ['--ls-space-xs', '--space-xs'],
  ['--ls-space-sm', '--space-sm'],
  ['--ls-space-md', '--space-md'],
  ['--ls-space-lg', '--space-lg'],
  ['--ls-space-xl', '--space-xl'],
  ['--ls-radius-sm', '--radius-sm'],
  ['--ls-radius-md', '--radius-md'],
  ['--ls-radius-lg', '--radius-lg'],
  ['--ls-radius-xl', '--radius-xl'],
  ['--ls-shadow-sm', '--shadow-sm'],
  ['--ls-shadow-md', '--shadow-md'],
  ['--ls-shadow-lg', '--shadow-lg'],
  ['--ls-transition-fast', '--dur-fast'],
  ['--ls-font-size-xs', '--type-xs'],
  ['--ls-font-size-xl', '--type-h2'],
  ['--ls-font-size-2xl', '--type-h1'],
  ['--ls-space-6', '--space-lg'],
  ['--ls-space-8', '--space-xl'],
  ['--ls-line-height-tight', '--leading-snug'],
  ['--ls-line-height-dense', '--leading-normal'],
  ['--ls-line-height-normal', '--leading-normal'],
  ['--ls-ease-enter', '--ease-standard'],
  ['--ls-ease-exit', '--ease-exit'],
  ['--ls-pulse-duration', '--dur-ping'],
  ['--ls-font-size-2xs', '--type-micro'],
  ['--ls-font-size-sm', '--type-xs'],
  ['--ls-font-size-md', '--type-sm'],
  ['--ls-font-size-lg', '--type-body'],
  ['--ls-space-1', '--space-3xs'],
  ['--ls-space-2', '--space-2xs'],
  ['--ls-space-3', '--space-xs'],
  ['--ls-space-4', '--space-sm'],
  ['--ls-space-5', '--space-md'],
  ['--ls-focus-width', '--focus-width'],
  ['--ls-color-primary-contrast', '--color-on-primary'],
  ['--ls-radius-full', '--radius-pill']
];

const tokens = JSON.parse(readFileSync(tokensPath, "utf8"));
const declared = new Set();
function collect(obj, prefix = "") {
  if (!obj || typeof obj !== "object") return;
  if (obj.$value !== undefined && prefix) { declared.add("--" + prefix); return; }
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith("$")) continue;
    collect(v, prefix ? `${prefix}-${k}` : k);
  }
}
collect(tokens);

const cssTokens = new Set([...readFileSync(cssPath, "utf8").matchAll(/--[a-z0-9-]+/g)].map((m) => m[0]));

let failures = 0;
for (const [, contourToken] of MAPPING) {
  if (!declared.has(contourToken) && !cssTokens.has(contourToken)) {
    console.error(`  FAIL  Contour does not declare ${contourToken} (DTCG or CSS)`);
    failures += 1;
  }
}
if (failures > 0) {
  console.error(`gen-aliases: ${failures} missing Contour token(s).`);
  process.exit(1);
}
const fromDtcg = MAPPING.filter(([, t]) => declared.has(t)).length;
console.log(`gen-aliases: ${MAPPING.length} mappings — ${fromDtcg} from DTCG, ${MAPPING.length - fromDtcg} CSS-only.`);

const lines = MAPPING.map(([ls, contour]) => `  ${ls}: var(${contour});`).join("\n");
const output = `/*
 * Contour-ds token aliases (--ls-* namespace, owned by Libreship).
 *
 * Generated by tools/gen-aliases.mjs from Contour's published token layer.
 * Do not hand-edit; run the script. Libreship consumes this file as-is.
 *
 * The alias is declared on \`:where(:root, [data-theme], [data-theme] *)\` so
 * it recomputes per themed subtree, while Contour's base values come from
 * \`light-dark()\` pairs. Tokens with no Contour equivalent are intentionally
 * left to the consumer's own token layer.
 */
:where(:root, [data-theme], [data-theme] *) {
${lines}
}
`;

if (process.argv.includes("--check")) {
  if (!existsSync(target) || readFileSync(target, "utf8") !== output) {
    console.error("gen-aliases: dist/contour-aliases.css is stale. Run without --check (after build).");
    process.exit(1);
  }
  console.log("gen-aliases: contour-aliases.css is up to date.");
} else {
  writeFileSync(target, output, "utf8");
  console.log(`gen-aliases: wrote dist/contour-aliases.css (${MAPPING.length} aliases)`);
}
