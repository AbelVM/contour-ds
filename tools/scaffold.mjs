#!/usr/bin/env node
/**
 * tools/scaffold.mjs — R37-065 (`contour new`) + R37-071 slice (`contour generate`).
 *
 * Scaffolded output is intentionally TODO-marked: it must pass existing gates
 * unmodified only after the author fills in render/behaviour and registers the
 * new fragment in tools/build.mjs (printed as next steps). This file never edits
 * package.json, doctor, build or src/ — it only writes new stub files and prints
 * the wiring steps the author must run.
 *
 *   contour new <name> [--surface <file>] [--element <el>] [--variant <v>] [--dry-run]
 *   contour generate <intent> [--dry-run]     intent: dashboard|map|chart|table|form
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/* --------------------------------------------------------------------------- */
/*  tiny flag parser                                                           */
/* --------------------------------------------------------------------------- */

const BOOLEAN_FLAGS = new Set(["dry-run", "help"]);
function parseFlags(args, known = []) {
  const opts = { _: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      if (known.includes(key) && !BOOLEAN_FLAGS.has(key)) {
        const nxt = args[i + 1];
        if (nxt !== undefined && !nxt.startsWith("--")) { opts[key] = nxt; i += 1; }
        else opts[key] = true;
      } else opts[key] = true;
    } else opts._.push(a);
  }
  return opts;
}

function pascal(name) {
  return name.split(/[-_]/).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("");
}

function varName(tag) {
  return tag.replace(/^contour-/, "").replace(/-[a-z]/g, (m) => m.charAt(1).toUpperCase());
}

/* --------------------------------------------------------------------------- */
/*  WC census: every tag actually defined in src/js/wc (verified tags)         */
/* --------------------------------------------------------------------------- */

function buildWcCensus() {
  const tags = new Set();
  const tagFile = new Map();
  const dir = join(ROOT, "src", "js", "wc");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".mjs"))) {
    const src = readFileSync(join(dir, f), "utf8");
    for (const m of src.matchAll(/define\("(contour-[a-z0-9-]+)"/g)) {
      tags.add(m[1]);
      tagFile.set(m[1], f.replace(/\.mjs$/, ""));
    }
  }
  return { tags, tagFile };
}

/* --------------------------------------------------------------------------- */
/*  R37-065: contour new                                                       */
/* --------------------------------------------------------------------------- */

function cssStub(block, { element, variant }) {
  const lines = [
    `  /* TODO R37-065: contour-${block} — implement block + guide specimen */`,
    `  .c-${block} { display: block; }`,
  ];
  if (element) lines.push(`  .c-${block}__${element} { /* TODO R37-065: ${element} element */ }`);
  if (variant) lines.push(`  .c-${block}--${variant} { /* TODO R37-065: ${variant} variant */ }`);
  return lines.join("\n") + "\n";
}

function wcStub(block) {
  const P = pascal(block);
  return `import { ContourBase, define } from './core.mjs';

// TODO R37-065: implement contour-${block} (observed attrs, render, enhance, onDispose).
class Contour${P} extends ContourBase {
    static get observed() { return []; }
    static get properties() { return {}; }
    render() {
      // TODO R37-065: classes, parts, slotted content, accessible name
      this.classList.add("c-${block}");
    }
    enhance() {
      // TODO R37-065: wire behaviour; delegate listeners on the host (this).
    }
  }
  define("contour-${block}", Contour${P});
`;
}

function storyStub(block) {
  const P = pascal(block);
  return `import { expect } from "storybook/test";
import "../dist/wc/${block}.mjs";

export default {
  title: "Contour/${P}",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "component" },
  },
};

export const Default = {
  render: () => {
    const el = document.createElement("contour-${block}");
    // TODO R37-065: set representative attributes / slotted content
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-${block}");
    await expect(el).toBeTruthy();
    // TODO R37-065: assert rendered class / attributes / events
  },
};
`;
}

function testStub(block) {
  const P = pascal(block);
  return `/**
 * @vitest-environment jsdom
 *
 * TODO R37-065: contour-${block} — render, attributes, events, dispose.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/${block}.mjs"); }

const mount = (attrs = {}) => {
  const el = document.createElement("contour-${block}");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("contour-${block}", () => {
  it("mounts with the block class", () => {
    const el = mount();
    expect(el.classList.contains("c-${block}")).toBe(true);
    el.remove();
  });

  // TODO R37-065: attribute reflection, event emission and disconnect coverage.
});
`;
}

function newComponent(args) {
  const opts = parseFlags(args, ["surface", "element", "variant", "dry-run"]);
  const name = opts._[0];
  if (!name) {
    console.error("new: component name required (e.g. contour new widget-card)");
    console.error("       flags: --surface <file> (default components-misc-widgets.css) --element <el> --variant <v> --dry-run");
    return 1;
  }
  const block = name.startsWith("contour-") ? name.slice("contour-".length) : name;
  // R38-008: a path-like name (`contour new /tmp/x`) used to sail through and
  // write garbage (`.c-/tmp/x` CSS, a test importing a nonsense path).
  // Validate before touching any file.
  if (!/^[a-z][a-z0-9-]*$/.test(block)) {
    console.error(`new: component name must be kebab-case ([a-z][a-z0-9-]*), got "${name}"`);
    return 1;
  }
  for (const flag of ["element", "variant"]) {
    if (opts[flag] !== undefined && !/^[a-z][a-z0-9-]*$/.test(opts[flag])) {
      console.error(`new: --${flag} must be kebab-case ([a-z][a-z0-9-]*), got "${opts[flag]}"`);
      return 1;
    }
  }
  const tag = `contour-${block}`;
  const surface = opts["surface"] || "components-misc-widgets.css";
  const dryRun = !!opts["dry-run"];

  if (!/^components-.*\.css$/.test(surface)) {
    console.error(`new: --surface must be a components-*.css file, got "${surface}"`);
    return 1;
  }
  const cssPath = join(ROOT, "src", "css", surface);
  if (!existsSync(cssPath)) {
    console.error(`new: surface file not found: ${cssPath}`);
    return 1;
  }

  const wcPath = join(ROOT, "src", "js", "wc", `${block}.mjs`);
  const storyPath = join(ROOT, "stories", `${block}.stories.js`);
  const testPath = join(ROOT, "tests", "unit", `${block}.test.mjs`);

  for (const p of [wcPath, storyPath, testPath]) {
    if (existsSync(p)) {
      console.error(`new: refuses to overwrite existing file: ${p}`);
      return 1;
    }
  }

  const plan = [
    { kind: "append", path: cssPath, label: `CSS block stub -> ${surface}`, content: cssStub(block, { element: opts["element"], variant: opts["variant"] }) },
    { kind: "write", path: wcPath, label: `WC stub -> src/js/wc/${block}.mjs`, content: wcStub(block) },
    { kind: "write", path: storyPath, label: `story stub -> stories/${block}.stories.js`, content: storyStub(block) },
    { kind: "write", path: testPath, label: `unit test stub -> tests/unit/${block}.test.mjs`, content: testStub(block) },
  ];

  console.log(dryRun ? "new: --dry-run (no files written)" : "new: scaffolding contour-" + block);
  for (const p of plan) console.log(`  ${p.label}`);

  if (dryRun) return 0;

  for (const p of plan) {
    mkdirSync(dirname(p.path), { recursive: true });
    if (p.kind === "append") {
      let existing = existsSync(p.path) ? readFileSync(p.path, "utf8") : "";
      if (existing.length && !existing.endsWith("\n")) existing += "\n";
      writeFileSync(p.path, existing + p.content, "utf8");
    } else {
      writeFileSync(p.path, p.content, "utf8");
    }
  }

  console.log("\nnext steps (you own tools/build.mjs — scaffold does not edit it):");
  console.log(`  1. Add "${block}.mjs" to wcFragNames in tools/build.mjs:194`);
  console.log(`     (the build asserts the fragment list matches src/js/wc/ exactly)`);
  console.log(`  2. Add it to one family in WC_FAMILIES (tools/build.mjs:479), e.g.`);
  console.log(`     misc: ["misc.mjs", "${block}.mjs"],   // default audience; pick by domain`);
  console.log(`     WC_FAMILIES must cover every fragment exactly once.`);
  console.log(`  3. Run \`npm run build\` — regenerates dist/, custom-elements.json, contour.d.ts`);
  console.log(`  4. Add a guide specimen + section: guide/sections/<id>.html, register in`);
  console.log(`     guide/contents.json + rail link + footer, then:`);
  console.log(`     node tools/snippets.mjs && node tools/gen-guide.mjs generate guide index.html && node tools/check-guide-fresh.mjs`);
  console.log(`  5. Verify: node --check src/js/wc/${block}.mjs && node tools/check-wc.mjs && npm run test:unit`);
  return 0;
}

/* --------------------------------------------------------------------------- */
/*  R37-071 slice: contour generate                                            */
/* --------------------------------------------------------------------------- */

const INTENT_TAGS = {
  dashboard: ["contour-dash-shell", "contour-dash-kpi-row", "contour-kpi", "contour-chart", "contour-segmented", "contour-dash-toolbar", "contour-dash-freshness"],
  map: ["contour-map-area", "contour-layer-panel", "contour-map-panel", "contour-basemap-switcher", "contour-compass", "contour-scale-bar", "contour-map-legend"],
  chart: ["contour-chart", "contour-donut", "contour-time-series", "contour-bivariate", "contour-sparkline", "contour-gauge", "contour-axis"],
  table: ["contour-table", "contour-data-table", "contour-column-picker", "contour-data-grid", "contour-table-wrap"],
  form: ["contour-field", "contour-field-group", "contour-select", "contour-input", "contour-check", "contour-radio", "contour-switch", "contour-range", "contour-combobox", "contour-date-picker"],
};

function compositionStory(intent, verified, filesNeeded) {
  const Title = intent.charAt(0).toUpperCase() + intent.slice(1);
  const imports = filesNeeded.map((f) => `import "../dist/wc/${f}.mjs";`).join("\n");
  const elLines = verified.map((tag) => {
    const v = varName(tag);
    return `    const ${v} = document.createElement("${tag}");
    // TODO R37-071: set representative attributes on ${tag}`;
  }).join("\n");
  const appends = verified.map((tag) => `    wrap.appendChild(${varName(tag)});`).join("\n");
  const asserts = verified.map((tag) => `    await expect(canvasElement.querySelector("${tag}")).toBeTruthy();`).join("\n");
  return `import { expect } from "storybook/test";
${imports}

export default {
  title: "Contour/Compositions/${Title}",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

export const Default = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    // TODO R37-071: compose ${intent} from verified tags; wire contour:* events between them.
${elLines}
${appends}
    return wrap;
  },
  play: async ({ canvasElement }) => {
    // TODO R37-071: assert the composed structure and a representative contour:* event.
${asserts}
  },
};
`;
}

function generateComposition(args) {
  const opts = parseFlags(args, ["dry-run"]);
  const intent = opts._[0];
  if (!intent) {
    console.error("generate: intent required (e.g. contour generate dashboard)");
    console.error("       intents: " + Object.keys(INTENT_TAGS).join(", ") + "   flags: --dry-run");
    return 1;
  }
  const key = intent.toLowerCase();
  if (!(key in INTENT_TAGS)) {
    console.error(`generate: unknown intent "${intent}" (expected ${Object.keys(INTENT_TAGS).join("|")})`);
    return 1;
  }
  const dryRun = !!opts["dry-run"];
  const census = buildWcCensus();
  const requested = INTENT_TAGS[key];
  const verified = requested.filter((t) => census.tags.has(t));
  const missing = requested.filter((t) => !census.tags.has(t));
  const filesNeeded = [...new Set(verified.map((t) => census.tagFile.get(t)))];

  const outPath = join(ROOT, "stories", `composition-${key}.stories.js`);
  if (!dryRun && existsSync(outPath)) {
    console.error(`generate: refuses to overwrite existing file: ${outPath}`);
    return 1;
  }

  const content = compositionStory(key, verified, filesNeeded);
  console.log(`generate: ${intent} -> stories/composition-${key}.stories.js`);
  console.log(`  verified tags (${verified.length}/${requested.length}): ${verified.join(", ")}`);
  if (missing.length) console.log(`  missing from src define census (not used): ${missing.join(", ")}`);
  console.log(`  imports: ${filesNeeded.join(", ")}`);
  console.log(content);

  if (dryRun) return 0;

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, content, "utf8");

  // node --check on the generated story (syntax only; imports are not resolved)
  const check = spawnSync(process.execPath, ["--check", outPath], { stdio: "pipe", encoding: "utf8" });
  if (check.status === 0) console.log(`\nnode --check: OK  ${outPath}`);
  else {
    console.error(`\nnode --check: FAILED  ${outPath}`);
    console.error(check.stderr || check.stdout || "");
    return 1;
  }

  console.log("\ngate-relevant issues for the generated composition:");
  console.log("  - it imports ../dist/wc/<family>.mjs, so run \`npm run build\` first (dist/ must exist)");
  console.log("  - a11y: { test: \"error\" } runs under the Storybook a11y gate — keep the markup violation-free");
  console.log("  - every tag above is verified against the src/js/wc define() census (registered elements)");
  console.log("  - the new story is covered by check-storybook-coverage / check-storybook-stale");
  console.log("  - no src/ edits: composition only; fill in the TODO wiring before review");
  return 0;
}

export { newComponent, generateComposition };

// CLI entry: `contour new <name>` / `contour generate <intent>` (R37-065/071).
const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === "new") process.exit(newComponent(rest));
  else if (cmd === "generate") process.exit(generateComposition(rest));
  else {
    console.error("usage: contour new <name> [--surface <file>] [--element <el>] [--variant <v>] [--dry-run]");
    console.error("       contour generate <intent> [--dry-run]   intent: dashboard|map|chart|table|form");
    process.exit(cmd ? 1 : 0);
  }
}
