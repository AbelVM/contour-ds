// The shipped-bundle import contract (R31-01 / R31-07 / F-RO1 / F-BD5).
//
// Why this file exists: the build was green, the unit lane was green, Storybook
// was green — and all twelve per-family ESM bundles threw at import with
// `CONTOUR_VERSION is not defined`, because the build stamped the version only
// into the monolith and never into a family body, while `publishBlock()` reads
// it. The artifact the consumer receives was not the artifact any gate imported:
// `stories/*` import the shared-core barrels, `check-dist` loads the monolith.
//
// So this gate imports THE SHIPPED BYTES — the monolith ESM, the IIFE, every
// family ESM bundle and the `wc/*.mjs` barrels — in a real browser and asserts,
// per entry:
//   - `window.ContourVersion` equals package.json's version,
//   - exactly one `contour:ready` fires, carrying that version,
//   - at least one element from that entry's family is defined in
//     `customElements`,
//   - no uncaught page error (the throw that started this).
//
// It reads the artifact, not the source. A gate that imports `src/js/wc/*.mjs`
// would have passed on the tree that shipped twelve broken bundles.
//
// Run: node tools/audit/check-bundles.mjs          exit 1 on failure
import { chromium } from "./lib/browser.mjs";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const PKG = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const VERSION = PKG.version;

// Each entry: a shipped file, the family it covers, and a tag that family must
// define. The tag is the family's own marker element, so a bundle that loads
// but registers nothing still fails.
const ENTRIES = [
  { file: "dist/contour-wc.esm.js", family: "monolith", tag: "contour-alert", esm: true },
  { file: "dist/contour-wc.js", family: "iife", tag: "contour-alert", esm: false },
  { file: "dist/contour-wc-ui.esm.js", family: "ui", tag: "contour-tooltip", esm: true },
  { file: "dist/contour-wc-forms.esm.js", family: "forms", tag: "contour-input", esm: true },
  { file: "dist/contour-wc-data.esm.js", family: "data", tag: "contour-chart", esm: true },
  { file: "dist/contour-wc-map.esm.js", family: "map", tag: "contour-map-area", esm: true },
  { file: "dist/contour-wc-navigation.esm.js", family: "navigation", tag: "contour-tabs", esm: true },
  { file: "dist/contour-wc-content.esm.js", family: "content", tag: "contour-cta", esm: true },
  { file: "dist/contour-wc-dashboard.esm.js", family: "dashboard", tag: "contour-dash-shell", esm: true },
  { file: "dist/contour-wc-docs.esm.js", family: "docs", tag: "contour-docs-shell", esm: true },
  { file: "dist/contour-wc-feedback.esm.js", family: "feedback", tag: "contour-dialog", esm: true },
  { file: "dist/contour-wc-interaction.esm.js", family: "interaction", tag: "contour-pressable", esm: true },
  { file: "dist/contour-wc-layout.esm.js", family: "layout", tag: "contour-app", esm: true },
  { file: "dist/contour-wc-misc.esm.js", family: "misc", tag: "contour-theme-scope", esm: true },
];

const errors = [];
const fail = (m) => errors.push(m);

// -- read the artifacts ------------------------------------------------------
for (const e of ENTRIES) {
  const p = join(ROOT, e.file);
  if (!existsSync(p)) {
    console.error(`check-bundles: ${e.file} is missing — run \`node tools/build.mjs\`; this gate reads the shipped bytes`);
    process.exit(1);
  }
}

const server = createServer((req, res) => {
  const url = req.url.split("?")[0];
  // R31-020 option (a): family bundles import ./contour-wc-core.esm.js, so the
  // probe server must serve the shared core too (a relative import the browser
  // resolves against the family's URL).
  if (url === "/contour-wc-core.esm.js") {
    res.writeHead(200, { "content-type": "text/javascript" }).end(readFileSync(join(ROOT, "dist/contour-wc-core.esm.js"), "utf-8"));
    return;
  }
  const entry = ENTRIES.find((e) => `/${e.file.split("/").pop()}` === url);
  if (entry) {
    res.writeHead(200, { "content-type": "text/javascript" }).end(readFileSync(join(ROOT, entry.file), "utf-8"));
    return;
  }
  if (url === "/probe.html") {
    res.writeHead(200, { "content-type": "text/html" }).end("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>bundle probe</title></head><body></body></html>");
    return;
  }
  res.writeHead(404).end("no");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const page = await browser.newPage();

let compared = 0;
const timings = [];
// R34-147: a generous per-entry ceiling. This is a regression tripwire, not a
// performance budget — a healthy entry is a few hundred ms cold; 8 s means a
// bundle stopped becoming live at all.
const COLD_CEILING_MS = 8000;
for (const e of ENTRIES) {
  const file = e.file.split("/").pop();
  const pageErrors = [];
  const onErr = (err) => pageErrors.push(String(err && err.message ? err.message : err));
  page.on("pageerror", onErr);

  await page.goto(`${origin}/probe.html`);
  // Import the shipped entry as a module and report the contract. A family that
  // throws at import rejects the dynamic import, which we surface verbatim.
  const result = await page.evaluate(async ({ file, esm, tag }) => {
    window.__ready = 0;
    window.addEventListener("contour:ready", () => { window.__ready += 1; });
    let importError = null;
    const t0 = performance.now();
    try {
      if (esm) await import(`/${file}`);
      else {
        // IIFE: inject as a classic script.
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = `/${file}`;
          s.onload = resolve;
          s.onerror = () => reject(new Error("script load failed"));
          document.head.appendChild(s);
        });
      }
    } catch (err) {
      importError = String(err && err.message ? err.message : err);
    }
    // Let the queued microtask that dispatches contour:ready run.
    await new Promise((r) => setTimeout(r, 50));
    return {
      importError,
      version: window.ContourVersion ?? null,
      ready: window.__ready,
      defined: !!customElements.get(tag),
      tag,
      // R34-147: cold cost of this entry — parse + execute + upgrade, measured
      // from just before the import to just after contour:ready settles. A
      // report with a generous ceiling, not a microsecond budget: it catches a
      // bundle that became catastrophically slow to become live, not scheduler
      // noise on a busy CI box.
      ms: performance.now() - t0,
    };
  }, { file, esm: e.esm, tag: e.tag });

  page.off("pageerror", onErr);
  compared += 1;
  timings.push({ family: e.family, ms: result.ms });

  if (result.importError) fail(`${e.family}: import threw — ${result.importError}`);
  if (pageErrors.length) fail(`${e.family}: uncaught page error — ${pageErrors.join("; ")}`);
  if (result.version !== VERSION) fail(`${e.family}: window.ContourVersion is ${JSON.stringify(result.version)}, expected ${JSON.stringify(VERSION)}`);
  if (result.ready !== 1) fail(`${e.family}: contour:ready fired ${result.ready} times, expected exactly 1`);
  if (!result.defined) fail(`${e.family}: <${result.tag}> is not defined after import`);
  if (result.ms > COLD_CEILING_MS) fail(`${e.family}: cold parse+execute+upgrade took ${Math.round(result.ms)} ms (ceiling ${COLD_CEILING_MS} ms)`);
}

// R34-28: the per-entry loop above imports each shipped entry in isolation. It
// cannot catch a broken singleton: a page that loads the shared core and two
// families must share ONE ContourBase, ONE frozen registry and ONE contour:ready,
// or a consumer that imports a core + two families gets two registries, two
// version stamps and duplicate definitions. So load core + two families in one
// page — core first (late definition), then a family, then a second family, then
// a DUPLICATE import of the first family — and assert the singleton holds.
{
  const pageErrors = [];
  const onErr = (err) => pageErrors.push(String(err && err.message ? err.message : err));
  page.on("pageerror", onErr);
  await page.goto(`${origin}/probe.html`);
  const mixed = await page.evaluate(async () => {
    window.__ready = 0;
    window.addEventListener("contour:ready", () => { window.__ready += 1; });
    const importErrors = [];
    const load = async (f) => {
      try { await import(`/${f}`); } catch (err) { importErrors.push(`${f}: ${err && err.message ? err.message : err}`); }
    };
    // Core first, then a pause so a family imported afterwards is a genuinely
    // late definition against an already-frozen registry.
    await load("contour-wc-core.esm.js");
    await new Promise((r) => setTimeout(r, 30));
    await load("contour-wc-ui.esm.js");
    await load("contour-wc-data.esm.js");
    // Duplicate import of the first family: the browser's module map must dedupe
    // it, so it neither throws nor re-defines nor re-fires contour:ready.
    await load("contour-wc-ui.esm.js");
    await new Promise((r) => setTimeout(r, 50));
    const reg = window.ContourElements || [];
    return {
      importErrors,
      version: window.ContourVersion ?? null,
      ready: window.__ready,
      ui: !!customElements.get("contour-tooltip"),
      data: !!customElements.get("contour-chart"),
      frozen: Object.isFrozen(reg),
      hasUi: reg.includes("contour-tooltip"),
      hasData: reg.includes("contour-chart"),
    };
  });
  page.off("pageerror", onErr);
  compared += 1;

  if (mixed.importErrors.length) fail(`mixed core+2 families: import threw — ${mixed.importErrors.join("; ")}`);
  if (pageErrors.length) fail(`mixed core+2 families: uncaught page error — ${pageErrors.join("; ")}`);
  if (mixed.version !== VERSION) fail(`mixed core+2 families: ContourVersion is ${JSON.stringify(mixed.version)}, expected ${JSON.stringify(VERSION)}`);
  if (mixed.ready !== 1) fail(`mixed core+2 families: contour:ready fired ${mixed.ready} times, expected exactly 1 (singleton core)`);
  if (!mixed.ui) fail('mixed core+2 families: <contour-tooltip> (ui) not defined');
  if (!mixed.data) fail('mixed core+2 families: <contour-chart> (data) not defined');
  if (!mixed.frozen) fail('mixed core+2 families: window.ContourElements is not frozen');
  if (!mixed.hasUi || !mixed.hasData) fail('mixed core+2 families: the frozen registry does not carry both families (shared registry broken)');
}

// R34-147: cold-cost report — parse + execute + upgrade per shipped entry.
const worst = timings.reduce((a, b) => (b.ms > a.ms ? b : a), timings[0] || { family: "—", ms: 0 });
console.log(`check-bundles: cold parse+execute+upgrade — ${timings.map((t) => `${t.family} ${Math.round(t.ms)} ms`).join(", ")} (worst ${worst.family} ${Math.round(worst.ms)} ms)`);

await browser.close();
await new Promise((r) => server.close(r));

if (compared === 0) {
  console.error("check-bundles: compared nothing — refusing to report a clean run");
  process.exit(1);
}
if (errors.length) {
  console.error(`check-bundles: ${errors.length} failure(s) across ${compared} shipped entries:`);
  for (const m of errors) console.error("  - " + m);
  process.exit(1);
}
console.log(`check-bundles: ${compared} shipped entries imported — ContourVersion ${VERSION}, one contour:ready, one element per family, no page error`);