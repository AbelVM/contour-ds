#!/usr/bin/env node
/**
 * registry-publish.mjs — registry reachability on every import path (R25-06 / UG-06).
 *
 * Two contracts, both measured:
 *
 *   A. window.ContourElements / window.ContourEvents publish from core.mjs, so
 *      ANY subset import exposes them — including the raw-fragment path
 *      (dist/wc/data.mjs) LIBRESHIP.md recommends, which never loads
 *      shadow.mjs. A late shadow.mjs import must EXTEND the frozen registry,
 *      not clobber it, and shadow.mjs must still publish its own vocabulary
 *      (ContourShadowTemplates). The expected data-family tag list is derived
 *      from the define() calls in src/js/wc/data.mjs at run time, never
 *      hand-written.
 *
 *   B. package.json exports reaches every family bundle tools/build.mjs
 *      emits (contour-wc-<family>.esm(.min).js). The file list is derived from
 *      the build's own WC_FAMILIES map + emit loop — dist/ may be stale under
 *      concurrent work, so existence on disk is reported, not trusted. A
 *      resolver anchored at the ROOT package.json proves the real Node
 *      resolver agrees with the map (a pattern match alone does not prove the
 *      target exists). The anchor matters: tools/audit/package.json is named
 *      contour-audit, so import.meta.resolve from this file would not
 *      self-reference contour-ds at all.
 *
 * Needs a browser driver for part A (lib/browser.mjs exits rather than skips).
 * Run: node tools/audit/registry-publish.mjs
 */
import { chromium } from "./lib/browser.mjs";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };

const FIXTURE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>registry publish fixture — raw fragment path</title>
<link rel="stylesheet" href="/src/css/ds.css" />
</head>
<body>
<main><contour-kpi id="k" label="Reach" value="42"></contour-kpi></main>
<script type="module">
  import "/src/js/wc/data.mjs";
  window.__dataLoaded = true;
  window.__loadShadow = () => import("/src/js/wc/shadow.mjs");
</script>
</body>
</html>
`;

const server = http.createServer(async (req, res) => {
  try {
    const path = req.url.split("?")[0];
    if (path === "/__fixture") {
      res.writeHead(200, { "content-type": "text/html" });
      return res.end(FIXTURE);
    }
    const p = join(ROOT, normalize(decodeURIComponent(path)));
    if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    const body = await readFile(p);
    res.writeHead(200, { "content-type": MIME[extname(p)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;

const failures = [];
const fail = (m) => failures.push(m);

// -- Part A: browser — raw fragment import publishes the registry ------------
const dataDir = join(ROOT, "src/js/wc");
const dataSrc = readdirSync(dataDir)
  .filter((f) => /^data-.*\.mjs$/.test(f))
  .map((f) => readFileSync(join(dataDir, f), "utf-8"))
  .join("\n");
const expectedDataTags = [...dataSrc.matchAll(/define\("(contour-[a-z0-9-]+)"/g)].map((m) => m[1]);
if (!expectedDataTags.length) fail("src/js/wc/data-*.mjs defines no tags — the expected list is empty and part A would prove nothing");
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(`http://127.0.0.1:${PORT}/__fixture`, { waitUntil: "load", timeout: 60000 });
  await page.waitForFunction(() => window.__dataLoaded === true && !!customElements.get("contour-kpi"), null, { timeout: 30000 });
  if (errors.length) fail("fixture page errors: " + errors.join(" | "));

  const armA = await page.evaluate(() => ({
    elements: window.ContourElements ? Array.from(window.ContourElements) : null,
    frozen: window.ContourElements ? Object.isFrozen(window.ContourElements) : false,
    events: window.ContourEvents ? Object.keys(window.ContourEvents).length : 0,
    eventsFrozen: window.ContourEvents ? Object.isFrozen(window.ContourEvents) : false,
    shadowTemplates: typeof window.ContourShadowTemplates,
  }));
  if (!armA.elements) fail(`raw data.mjs import: window.ContourElements is ${armA.elements} — the registry global must exist on ANY subset import`);
  else {
    const missing = expectedDataTags.filter((t) => !armA.elements.includes(t));
    if (missing.length) fail(`raw data.mjs import: ContourElements missing ${missing.length}/${expectedDataTags.length} data-family tags: ${missing.slice(0, 5).join(", ")}`);
    if (!armA.frozen) fail("raw data.mjs import: ContourElements is not frozen");
    console.log(`A1 raw-fragment registry: ${armA.elements.length} tags published (data family defines ${expectedDataTags.length}), frozen=${armA.frozen}`);
  }
  if (!armA.events || !armA.eventsFrozen) fail(`raw data.mjs import: ContourEvents missing or unfrozen (keys=${armA.events}, frozen=${armA.eventsFrozen})`);
  else console.log(`A2 raw-fragment events: ${armA.events} event names published, frozen=true`);
  if (armA.shadowTemplates !== "undefined") fail("shadow templates published before shadow.mjs was imported — publish leaked");

  await page.evaluate(() => window.__loadShadow());
  await page.waitForFunction(() => !!window.ContourShadowTemplates, null, { timeout: 30000 });
  const armB = await page.evaluate(() => ({
    elements: Array.from(window.ContourElements || []),
    frozen: Object.isFrozen(window.ContourElements),
    shadowTags: Array.from(window.ContourElements || []).filter((t) => t.startsWith("contour-shadow-")).length,
    templates: Object.keys(window.ContourShadowTemplates || {}).length,
    events: Object.keys(window.ContourEvents || {}).length,
  }));
  const stillMissing = expectedDataTags.filter((t) => !armB.elements.includes(t));
  if (stillMissing.length) fail(`after shadow.mjs import: data tags lost from registry: ${stillMissing.slice(0, 5).join(", ")}`);
  if (!armB.shadowTags) fail("after shadow.mjs import: no contour-shadow-* tags in registry");
  if (!armB.frozen) fail("after shadow.mjs import: ContourElements not frozen");
  if (!armB.templates) fail("shadow.mjs no longer publishes ContourShadowTemplates");
  console.log(`A3 late shadow import: registry=${armB.elements.length} tags (${armB.shadowTags} shadow), templates=${armB.templates}, events=${armB.events}, frozen=${armB.frozen}`);
} finally {
  await browser.close();
  server.close();
}

// -- Part B: node — exports reachability for every built family bundle -------
const buildSrc = readFileSync(join(ROOT, "tools/build.mjs"), "utf-8");
const famBlock = /const WC_FAMILIES = \{([\s\S]*?)\n\};/.exec(buildSrc);
if (!famBlock) fail("build.mjs: WC_FAMILIES map not found — cannot derive the bundle file list");
const families = famBlock ? [...famBlock[1].matchAll(/^\s*([a-z]+):/gm)].map((m) => m[1]) : [];
if (families.length !== 12) fail(`build.mjs: expected 12 families, derived ${families.length}`);
const emitsEsm = /writeFileSync\(join\(dist, `contour-wc-\$\{family\}\.esm\.js`\)/.test(buildSrc);
const emitsMin = /writeFileSync\(join\(dist, `contour-wc-\$\{family\}\.esm\.min\.js`\)/.test(buildSrc);
if (!emitsEsm || !emitsMin) fail(`build.mjs: family emit loop missing (esm=${emitsEsm}, min=${emitsMin})`);

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf-8"));
const exportsMap = pkg.exports || {};
const rootRequire = createRequire(join(ROOT, "package.json"));
const resolveViaExports = (sub) => {
  if (Object.prototype.hasOwnProperty.call(exportsMap, sub)) {
    const t = exportsMap[sub];
    return typeof t === "string" ? t : (t && t.default) || null;
  }
  let best = null;
  for (const [k, v] of Object.entries(exportsMap)) {
    if (!k.includes("*") || typeof v !== "string") continue;
    const [pre, suf] = k.split("*");
    if (sub.startsWith(pre) && sub.endsWith(suf) && sub.length >= pre.length + suf.length) {
      if (!best || pre.length > best.pre.length) best = { pre, suf, v };
    }
  }
  if (!best) return null;
  const capture = sub.slice(best.pre.length, sub.length - best.suf.length);
  return best.v.replace("*", capture);
};

let resolved = 0, onDisk = 0;
for (const family of families) {
  for (const suffix of ["esm.js", "esm.min.js"]) {
    const sub = `./contour-wc-${family}.${suffix}`;
    const want = `./dist/contour-wc-${family}.${suffix}`;
    const got = resolveViaExports(sub);
    if (got !== want) {
      fail(`exports: "${sub}" maps to ${got === null ? "NOTHING (no exports entry)" : got} — expected ${want}`);
      continue;
    }
    let realPath;
    try { realPath = rootRequire.resolve(`contour-ds/contour-wc-${family}.${suffix}`); }
    catch (e) { fail(`resolve("contour-ds/contour-wc-${family}.${suffix}") threw ${e.code || e.message}`); continue; }
    if (realPath !== join(ROOT, "dist", `contour-wc-${family}.${suffix}`)) fail(`resolver landed on ${realPath}, expected the dist family bundle`);
    resolved++;
    if (existsSync(realPath)) onDisk++;
  }
}
console.log(`B1 exports: ${resolved}/${families.length * 2} family-bundle specifiers resolve to the build's emitted paths; ${onDisk}/${families.length * 2} exist in the current dist/`);
for (const sub of ["./contour-wc.esm.js", "./contour-wc.esm.min.js", "./wc/data.mjs"]) {
  const got = resolveViaExports(sub);
  if (!got) fail(`exports regression: existing entry "${sub}" stopped resolving`);
}

if (failures.length) {
  console.error(`registry-publish: FAIL — ${failures.length} finding(s):`);
  for (const f of failures) console.error("  " + f);
  process.exit(1);
}
console.log("registry-publish: PASS — registry on every import path, every family bundle reachable by package name");
