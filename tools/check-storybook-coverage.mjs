import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const STORIES_DIR = join(ROOT, "stories");
const INVENTORY = join(ROOT, "dist", "contour.components.json");
const WC_DIR = join(ROOT, "dist", "wc");
const STORYBOOK_DOC = join(ROOT, "STORYBOOK.md");
// R32-06: per-element visual-baseline status. Baselines are committed under
// tests/visual/baseline, named by the story-title slug, so an element's visual
// coverage is the number of baseline PNGs whose prefix matches one of its
// story titles. This turns "is this element visually covered" into a generated,
// per-element fact rather than a global count.
const BASELINE_DIR = join(ROOT, "tests", "visual", "baseline");
const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const baselineFiles = existsSync(BASELINE_DIR) ? readdirSync(BASELINE_DIR).filter((f) => f.endsWith(".png")) : [];
// R32-06: the coverage artifact is version-stamped so a consumer can tell which
// release a report describes, rather than a floating snapshot.
const PKG_VERSION = (() => {
  try { return JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version; }
  catch { return "0"; }
})();

function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else if (/\.(stories|mdx)\.(js|jsx|mjs|ts|tsx|mdx)$/.test(name)) out.push(p);
  }
  return out;
}

const files = walk(STORIES_DIR);
const errors = [];
if (files.length === 0) errors.push("no story files discovered under stories/");

// R34-65: per-state Story matrix ratchet. A `StateMatrix` export gathers a
// component's states (default/value/error/disabled/loading/rtl/compact/roomy…)
// into one story so a reviewer judges them together. The rollout across all
// state-bearing blocks is large and partly manual, so this is a floor, not a
// full-coverage demand: it fails only if coverage *drops* below the recorded
// floor. Raise STATE_MATRIX_FLOOR as the rollout proceeds (never lower it).
const STATE_MATRIX_FLOOR = 18;
const stateMatrixDetector = (src) => /export\s+const\s+StateMatrix\b/.test(src);
// Self-test the detector: it must find a planted matrix and reject a non-matrix
// source, or the floor is measured against a matcher that matches nothing.
if (!stateMatrixDetector("export const StateMatrix = { render: () => {} };")) {
  errors.push("self-test FAILED: the StateMatrix detector did not match a planted matrix export");
}
if (stateMatrixDetector("export const Default = { render: () => {} };")) {
  errors.push("self-test FAILED: the StateMatrix detector matched a non-matrix export");
}
const stateMatrixFiles = [];
for (const f of files) {
  if (stateMatrixDetector(readFileSync(f, "utf8"))) stateMatrixFiles.push(relative(ROOT, f));
}
if (stateMatrixFiles.length < STATE_MATRIX_FLOOR) {
  errors.push(`StateMatrix coverage dropped to ${stateMatrixFiles.length} file(s), below the ratchet floor of ${STATE_MATRIX_FLOOR} (${stateMatrixFiles.join(", ") || "none"}) — do not remove a StateMatrix story; raise STATE_MATRIX_FLOOR instead`);
}

const dedicatedStoryFile = join(STORIES_DIR, "registered-elements.stories.js");
const dedicatedStorySource = existsSync(dedicatedStoryFile)
  ? readFileSync(dedicatedStoryFile, "utf8")
  : "";

// registry of defined custom elements
const registrySrc = existsSync(WC_DIR)
  ? readdirSync(WC_DIR).map((f) => readFileSync(join(WC_DIR, f), "utf8")).join("\n")
  : "";
const definedTags = new Set([...registrySrc.matchAll(/define\("([^"]+)"\s*,/g)].map((m) => m[1]));
// Loop-registered shadow wrappers (`shadow(name, …)` / SHADOW_SLOTS) never match
// the literal-define regex above, so a story referencing one would be flagged
// invented. Union every `contour-shadow-*` tag literal the shadow module names.
const shadowSrc = existsSync(join(ROOT, "src", "js", "wc", "shadow.mjs"))
  ? readFileSync(join(ROOT, "src", "js", "wc", "shadow.mjs"), "utf8")
  : "";
for (const m of shadowSrc.matchAll(/"(contour-shadow-[a-z0-9-]+)"/g)) definedTags.add(m[1]);
const dedicatedTags = new Set([...dedicatedStorySource.matchAll(/makeStory\("([^"]+)"\)/g)].map((m) => m[1]));

// observed attributes per tag, parsed from src/js/wc/*.mjs
// Brace-bounded: a class that inherits `observed` (no own `static get observed`)
// must NOT pick up a later class's list. The old `[\s\S]*?` regex crossed the
// class boundary and mis-attributed the next class's observed list to it.
function classBody(src, cls) {
  const re = new RegExp("class\\s+" + cls + "\\s+extends\\s+ContourBase\\s*\\{");
  const m = re.exec(src);
  if (!m) return null;
  let i = m.index + m[0].length;
  let depth = 1;
  const start = i;
  for (; i < src.length && depth > 0; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") depth--;
  }
  return src.slice(start, i - 1);
}
const observedByTag = {};
for (const f of readdirSync(join(ROOT, "src", "js", "wc"))) {
  if (!f.endsWith(".mjs")) continue;
  const src = readFileSync(join(ROOT, "src", "js", "wc", f), "utf8");
  for (const m of src.matchAll(/define\("(contour-[a-z-]+)",\s*(\w+)\)/g)) {
    const tag = m[1]; const cls = m[2];
    const body = classBody(src, cls);
    const om = body && body.match(/static get observed\(\)\s*\{\s*return\s*\[([^\]]*)\]/s);
    if (om) {
      observedByTag[tag] = om[1].split(",").map((a) => a.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    }
  }
}

// inventory
let inventoryBlocks = [];
if (existsSync(INVENTORY)) {
  const inv = JSON.parse(readFileSync(INVENTORY, "utf8"));
  inventoryBlocks = (inv.blocks || []).map((b) => b.name);
} else {
  errors.push("dist/contour.components.json missing — run node tools/build.mjs");
}
let storyCount = 0;
let playCount = 0;
const titles = [];
const maturityCounts = {};
const a11yStatus = { error: 0, todo: 0, off: 0, unset: 0 };
// R36-019 option (c): generated catalogue stub files are ledgered separately
// from focused stories. Generic plays avoid per-element interaction across
// the diverse tag set by decision (storybook.generic_play_no_per_element_
// interaction), so stub a11y noise is expected and must not read as 96
// focused defects. The error gate stays scoped to focused files.
const CATALOGUE_FILES = new Set([
  join(STORIES_DIR, "registered-elements.stories.js"),
  join(STORIES_DIR, "catalog.stories.js"),
  join(STORIES_DIR, "promoted-elements.stories.js"),
]);
const a11yCatalogue = { files: [], stories: 0 };
const a11yTodos = [];
const perStory = [];
const inventedTags = new Set();
// R32-06: per-element story IDs — which story files exercise each element.
const elementStoryIds = {};
// Focused (non-catalog) story titles per element: the catalog stub renders every
// element in one story, so its baselines are not per-element evidence.
const elementFocusedStoryIds = {};

for (const f of files) {
  const src = readFileSync(f, "utf8");
  const exportMatches = [...src.matchAll(/export\s+(?:const|function)\s+(\w+)\s*=/g)];
  const storyNames = exportMatches.map((m) => m[1]).filter((n) => n !== "default");
  storyCount += storyNames.length;

  const titleMatch = src.match(/title\s*:\s*["'`]([^"'`]+)["'`]/);
  const title = titleMatch ? titleMatch[1] : "(untitled)";
  if (titleMatch) titles.push(title);

  // File-level maturity (fallback for stories without per-story maturity)
  const fileMaturityMatch = src.match(/maturity\s*:\s*["'`]([^"'`]+)["'`]/);
  const fileMaturity = fileMaturityMatch ? fileMaturityMatch[1] : "unspecified";

  // Per-story maturity: find each story block and search for maturity within it
  for (let i = 0; i < exportMatches.length; i++) {
    const storyName = exportMatches[i][1];
    if (storyName === "default") continue;
    const start = exportMatches[i].index;
    const end = i + 1 < exportMatches.length ? exportMatches[i + 1].index : src.length;
    const block = src.slice(start, end);
    const m = block.match(/maturity\s*:\s*["'`]([^"'`]+)["'`]/);
    const storyMaturity = m ? m[1] : fileMaturity;
    const ALLOWED_MATURITY = new Set(["primitive", "scaffold", "complete-widget", "composition", "unspecified"]);
    if (!ALLOWED_MATURITY.has(storyMaturity)) {
      errors.push(`${relative(ROOT, f)} story "${storyName}" uses unknown maturity: ${storyMaturity}`);
    }
    maturityCounts[storyMaturity] = (maturityCounts[storyMaturity] || 0) + 1;
  }

  // a11y status for this file
  let a11y = "error";
  const a11yMatch = src.match(/a11y\s*:\s*\{[^}]*test\s*:\s*["'`]([^"'`]+)["'`]/);
  if (a11yMatch) a11y = a11yMatch[1];
  else if (!/a11y/.test(src)) a11y = "unset";
  if (CATALOGUE_FILES.has(f)) {
    // Catalogue stubs: ledgered todo by design (option c). An error-gated
    // catalogue file would reintroduce the permanent-red report.
    a11yCatalogue.files.push(relative(ROOT, f));
    a11yCatalogue.stories += storyNames.length;
    if (a11y !== "todo") errors.push(`${relative(ROOT, f)} is a catalogue stub file and must be a11y todo-ledgered, not "${a11y}"`);
  } else {
    a11yStatus[a11y] = (a11yStatus[a11y] || 0) + 1;
  }
  if (a11y === "off") errors.push(`${relative(ROOT, f)} disables a11y (test: "off") — not allowed`);
  // Unset-a11y ratchet: a focused file must declare its a11y gate explicitly.
  // (time-layers shipped unset — no play, no gate — until the 2026-12 audit.)
  if (a11y === "unset" && !CATALOGUE_FILES.has(f)) {
    errors.push(`${relative(ROOT, f)} leaves a11y unset — declare a11y: { test: "error" } (or a ledgered todo)`);
  }
  if (a11y === "todo") {
    const ids = [...new Set(src.match(/SB-[A-Z0-9-]+/g) || [])];
    if (!ids.length && !/issue/i.test(src)) errors.push(`${relative(ROOT, f)} marks a11y as todo without a task/issue id`);
    const todoMatch = src.match(/a11yTodo\s*:\s*\{([^}]*)\}/);
    const metadata = {};
    for (const key of ["owner", "rootCause", "mitigation", "review"]) {
      const value = todoMatch?.[1]?.match(new RegExp(`${key}\\s*:\\s*["']([^"']+)["']`))?.[1];
      if (!value) errors.push(`${relative(ROOT, f)} a11y todo is missing ${key} metadata`);
      else metadata[key] = value;
    }
    a11yTodos.push({ file: relative(ROOT, f), ids, ...metadata });
  }

  // play functions: count stories that contain a play property in the file (heuristic)
  const hasPlay = /play\s*:/.test(src) || /play\s*\(/.test(src);
  const filePlayCount = hasPlay ? storyNames.length : 0;
  playCount += filePlayCount;

  // invented tags check. The tag must start at a word boundary: `c-contour-plot`
  // contains the substring `contour-plot`, but that is a class name, not a tag.
  const tagsInFile = [...src.matchAll(/(?<![\w-])contour-[a-z][a-z0-9-]*/g)].map((m) => m[0]);
  const fileTags = [...new Set(tagsInFile)].filter((t) => t !== "contour-ds" && !t.includes("shadow-"));
  for (const t of fileTags) {
    (elementStoryIds[t] || (elementStoryIds[t] = [])).push(title);
    if (f !== dedicatedStoryFile) (elementFocusedStoryIds[t] || (elementFocusedStoryIds[t] = [])).push(title);
  }
  for (const t of tagsInFile) {
    // contour-ds is a package name, not a custom element — ignore in code snippets
    if (t === "contour-ds") continue;
    if (!definedTags.has(t)) inventedTags.add(t);
  }
  // CSS class leak check: any c- class referenced must exist in the inventory's
  // token/var lists or be a known primitive; we at least ensure no ds- guide
  // classes leak into stories.
  const guideClasses = [...src.matchAll(/ds-[a-z][a-z0-9-]*/g)].map((m) => m[0]);
  for (const c of new Set(guideClasses)) {
    errors.push(`${relative(ROOT, f)} references guide-only class ${c} in a story`);
  }

  // argTypes validation (SB-04b): top-level keys must be observed attributes
  // of a contour-* tag used in this file.
  const argTypesIdx = src.indexOf("argTypes");
  if (argTypesIdx !== -1) {
    const braceStart = src.indexOf("{", argTypesIdx);
    if (braceStart !== -1) {
      let depth = 0;
      let end = braceStart;
      for (let i = braceStart; i < src.length; i++) {
        if (src[i] === "{") depth++;
        else if (src[i] === "}") { depth--; if (depth === 0) { end = i; break; } }
      }
      const block = src.slice(braceStart + 1, end);
      // top-level keys: identifiers followed by colon at depth 0
      const keys = [];
      let d = 0;
      let i = 0;
      while (i < block.length) {
        if (block[i] === "{") { d++; i++; continue; }
        if (block[i] === "}") { d--; i++; continue; }
        if (d === 0) {
          const m = block.slice(i).match(/^\s*["']?([\w-]+)["']?\s*:/);
          if (m) { keys.push(m[1]); i += m[0].length; continue; }
        }
        i++;
      }
      if (keys.length) {
        const tagsInFile = [...new Set([...src.matchAll(/(?<![\w-])contour-[a-z][a-z0-9-]*/g)].map((m) => m[0]))];
        const allowed = new Set();
        for (const t of tagsInFile) for (const a of (observedByTag[t] || [])) allowed.add(a);
        for (const k of keys) {
          if (allowed.size && !allowed.has(k)) {
            errors.push(`${relative(ROOT, f)} argTypes key "${k}" is not an observed attribute of ${tagsInFile.join(", ")}`);
          }
          // render-usage: the key must actually be applied in a render function.
          const referenced =
            src.includes(`args.${k}`) ||
            src.includes(`args["${k}"]`) ||
            src.includes(`args['${k}']`) ||
            new RegExp(`render:\\s*\\(\\s*\\{[^}]*\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(src);
          if (!referenced) {
            errors.push(`${relative(ROOT, f)} argTypes key "${k}" is never applied in a render function`);
          }
        }
      }
    }
  }

  // inventory block existence: every contour- tag must map to a c- block in the inventory
  for (const t of new Set(tagsInFile)) {
    // contour-ds is a package name, not a custom element — ignore in code snippets
    if (t === "contour-ds") continue;
    if (t.includes("shadow-")) continue;
    const blockName = "c-" + t.replace("contour-", "");
    if (inventoryBlocks.length && !inventoryBlocks.includes(blockName)) {
      errors.push(`${relative(ROOT, f)} references ${t} but ${blockName} is absent from contour.components.json`);
    }
  }

  // source-contract reference
  if (!/dist\/(wc|contour)/.test(src) && !/dist\/contour\.css/.test(src)) {
    errors.push(`${relative(ROOT, f)} does not reference a shipped dist/ asset`);
  }

  perStory.push({ file: relative(ROOT, f), title, stories: storyNames.length, maturity: fileMaturity, a11y, play: filePlayCount, catalog: f === dedicatedStoryFile, tags: fileTags });
}

if (inventedTags.size) {
  for (const t of inventedTags) errors.push(`story references undefined custom element: ${t}`);
}

const missingDedicated = [...definedTags].filter((tag) => !tag.includes("shadow-") && !dedicatedTags.has(tag));
if (missingDedicated.length) {
  errors.push(`registered custom elements without dedicated stories: ${missingDedicated.join(", ")}`);
}

const docSource = existsSync(STORYBOOK_DOC) ? readFileSync(STORYBOOK_DOC, "utf8") : "";
const evidence = docSource.match(/Story files: (\d+); stories: (\d+); stories with play functions: (\d+)\./);
if (!evidence) {
  errors.push("STORYBOOK.md is missing measured story counts");
} else {
  const [, documentedFiles, documentedStories, documentedPlay] = evidence;
  const actual = [files.length, storyCount, playCount].map(String);
  if ([documentedFiles, documentedStories, documentedPlay].some((value, i) => value !== actual[i])) {
    errors.push(`STORYBOOK.md measured counts are stale: expected ${actual.join("/")}`);
  }
}


const HIGH_RISK = ["c-btn", "c-input", "c-field", "c-dialog", "c-tabs", "c-command", "c-table", "c-chart", "c-toast", "c-alert", "c-kpi", "c-map-panel", "c-time-slider"];
let allSrc = "";
for (const f of files) allSrc += readFileSync(f, "utf8") + "\n";
const missingHighRisk = HIGH_RISK.filter((b) => {
  const tag = "contour-" + b.replace("c-", "");
  return !allSrc.includes(tag);
});

// Per-family interaction metric: a global play count can hide a family with no
// interaction at all, so group play by the title's family segment and report the
// distribution. A family that ships stories but zero play is called out.
const familyPlay = {};
for (const s of perStory) {
  const fam = (s.title.split("/")[1] || s.title).trim();
  familyPlay[fam] = (familyPlay[fam] || 0) + s.play;
}
const familyEntries = Object.entries(familyPlay).sort((a, b) => a[0].localeCompare(b[0]));
const familyMin = familyEntries.length ? Math.min(...familyEntries.map(([, n]) => n)) : 0;
const zeroPlayFamilies = familyEntries.filter(([, n]) => n === 0).map(([f]) => f);

// Focused vs catalog (R24-170): the registered-elements factory emits one
// existence-only stub per element (the "catalog"), while every other file is a
// hand-written "focused" story. A single total hides how much of the suite is
// stubs, so the two populations are reported separately.
const catalogStories = perStory.filter((s) => s.catalog).reduce((n, s) => n + s.stories, 0);
const focusedStories = storyCount - catalogStories;
const focusedFiles = perStory.filter((s) => !s.catalog).length;
const catalogFiles = perStory.filter((s) => s.catalog).length;

console.log("Storybook coverage report");
console.log(`  version: ${PKG_VERSION}`);
console.log(`  story files: ${files.length}`);
console.log(`  stories: ${storyCount}`);
  console.log(`  stories with play functions (estimated): ${playCount}`);
  console.log(`  focused stories: ${focusedStories} across ${focusedFiles} file(s); catalog stubs: ${catalogStories} across ${catalogFiles} file(s)`);
console.log(`  titles: ${titles.join(", ") || "(none)"}`);
console.log(`  inventory blocks: ${inventoryBlocks.length}`);
console.log(`  defined custom elements: ${definedTags.size}`);
console.log(`  dedicated element stories: ${dedicatedTags.size}`);
console.log(`  a11y status (focused files): ${JSON.stringify(a11yStatus)} — "error" means the gate is active on focused stories, not that violations were found`);
console.log(`  a11y catalogue stubs (ledgered todo, R36-019 option c): ${a11yCatalogue.files.length} file(s), ${a11yCatalogue.stories} stories (${a11yCatalogue.files.join(", ")}) — generic plays avoid per-element interaction by decision; not counted as defects`);
console.log(`  a11y todos: ${a11yTodos.map(({ file, ids, owner, review }) => `${file} (${ids.join(", ") || "issue"}; ${owner}; review ${review})`).join(", ") || "(none)"}`);
  console.log(`  maturity counts: ${JSON.stringify(maturityCounts)}`);
  console.log(`  per-family play (min ${familyMin}): ${familyEntries.map(([f, n]) => `${f}=${n}`).join(", ")}`);
  if (zeroPlayFamilies.length) console.log(`  families with no play: ${zeroPlayFamilies.join(", ")}`);

if (storyCount === 0) errors.push("zero stories discovered");
if (playCount < 5) errors.push(`only ${playCount} stories with play functions (pilot target: >=5)`);

console.log("  high-risk families covered: " + (HIGH_RISK.length - missingHighRisk.length) + "/" + HIGH_RISK.length);
if (missingHighRisk.length) console.log("  missing high-risk: " + missingHighRisk.join(", "));
console.log(`  per-state Story matrix (R34-65): ${stateMatrixFiles.length} file(s) (floor ${STATE_MATRIX_FLOOR}): ${stateMatrixFiles.join(", ") || "(none)"}`);

// R32-06 / R33-57: per-element visual-baseline status, broken down by theme
// (viewport axis) and forced-colour. A baseline filename is
// `<slug>--<story>--<theme>--<viewport>[--forced].png`, so an element's coverage
// is not a single count but a per-axis fact: which themes, which viewports, and
// whether a forced-colour variant exists. `fullCoverage` is the both-themes +
// both-viewports bar a release gate can assert against.
const elementVisualStatus = {};
let elementsWithBaseline = 0;
let elementsFullCoverage = 0;
for (const [tag, storyTitles] of Object.entries(elementStoryIds)) {
  const slugs = new Set((elementFocusedStoryIds[tag] || []).map(slug));
  const matching = baselineFiles.filter((f) => [...slugs].some((s) => f.startsWith(s + "--")));
  const themes = new Set();
  const viewports = new Set();
  let forcedColor = 0;
  for (const f of matching) {
    if (/--dark--/.test(f) || /--dark\.png$/.test(f)) themes.add("dark");
    else if (/--light--/.test(f) || /--light\.png$/.test(f)) themes.add("light");
    if (/--1440--/.test(f) || /--1440\.png$/.test(f)) viewports.add("1440");
    else if (/--390--/.test(f) || /--390\.png$/.test(f)) viewports.add("390");
    if (/forced/i.test(f)) forcedColor += 1;
  }
  const baselines = matching.length;
  const fullCoverage = themes.size === 2 && viewports.size === 2;
  elementVisualStatus[tag] = {
    stories: storyTitles.length,
    focusedStories: (elementFocusedStoryIds[tag] || []).length,
    baselines,
    covered: baselines > 0,
    themes: [...themes].sort(),
    viewports: [...viewports].sort(),
    forcedColor,
    fullCoverage,
  };
  if (baselines > 0) elementsWithBaseline += 1;
  if (fullCoverage) elementsFullCoverage += 1;
}
const elementTotal = Object.keys(elementVisualStatus).length;
console.log(`  elements with a visual baseline: ${elementsWithBaseline}/${elementTotal}; full coverage (both themes + both viewports): ${elementsFullCoverage}/${elementTotal}; baseline PNGs: ${baselineFiles.length}`);
// Full-visual ratchet: an element with a focused story must be covered in
// both themes at both viewports. Catalogue-only elements are exempt (their
// baselines are not per-element evidence). contour-annotation-list was the
// sole gap until its focused story landed (2026-12 audit).
const visualGaps = Object.entries(elementVisualStatus)
  .filter(([, s]) => s.focusedStories > 0 && !s.fullCoverage)
  .map(([tag]) => tag);
if (visualGaps.length) {
  errors.push(`elements with focused stories but incomplete visual coverage (need both themes × both viewports): ${visualGaps.join(", ")}`);
}

if (errors.length) {
  console.error("\nFAIL:");
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}

const artifact = {
  version: PKG_VERSION,
  generatedAt: new Date().toISOString(),
  storyFiles: files.length,
  stories: storyCount,
  storiesWithPlay: playCount,
  titles,
  maturityCounts,
  a11yStatus,
  a11yCatalogue,
  a11yTodos,
  perStory,
  focusedStories,
  catalogStories,
  focusedFiles,
  catalogFiles,
  familyPlay: Object.fromEntries(familyEntries),
  familyPlayMin: familyMin,
  zeroPlayFamilies,
  highRisk: { total: HIGH_RISK.length, covered: HIGH_RISK.length - missingHighRisk.length, missing: missingHighRisk },
  stateMatrix: { files: stateMatrixFiles.length, floor: STATE_MATRIX_FLOOR, list: stateMatrixFiles },
  inventoryBlocks: inventoryBlocks.length,
  definedElements: definedTags.size,
  elementStoryIds,
  elementVisualStatus,
  visualCoverage: { elementsWithBaseline, elementsFullCoverage, elementTotal, baselineFiles: baselineFiles.length },
};
try { mkdirSync(join(ROOT, "tmp", "audit"), { recursive: true }); } catch (e) {}
writeFileSync(join(ROOT, "tmp", "audit", "storybook-coverage.json"), JSON.stringify(artifact, null, 2));
console.log("\nPASS");
