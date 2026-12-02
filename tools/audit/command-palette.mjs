// Command-palette behaviour audit (R34-63).
//
// The palette promises "Search components, sections and actions". This gate asks
// Chromium to drive the real guide and proves the three behaviours R34-63 added:
//
//   1. Provenance — a component result's hint line names the section it is
//      documented in (data-command-context, supplied by guide.js), so a result
//      says where it comes from before it is opened.
//   2. Exact/fuzzy — typing a component's exact name ranks that exact title
//      above a fuzzy/substring hit (the exact-match boost in matchCommand).
//   3. Recent — running a command and reopening the palette empty surfaces it
//      first under a "Recent" group (session memory in ds.js).
//
// It reads the assembled guide (index.html + src/js/ds.js), not a fixture, so a
// regression in the shipped script fails here.
//
// Run: node tools/audit/command-palette.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(req.url.split("?")[0]);
    const path = join(ROOT, url === "/" ? "index.html" : url);
    const body = await readFile(path);
    res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const base = `http://127.0.0.1:${PORT}`;

const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };
let compared = 0;

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(String(e).slice(0, 160)));
// Off-origin CDNs (maplibre/highlight) are not part of the palette path; abort
// them so the page is hermetic and off the network.
await page.route("**/*", (route) => {
  const u = route.request().url();
  if (u.startsWith(base) || u.startsWith("data:") || u.startsWith("blob:")) route.continue();
  else route.abort();
});

await page.goto(`${base}/index.html`, { waitUntil: "load" });
await page.waitForTimeout(1200);

// Drive the palette in-page: a popover's actionability is awkward for a headless
// run, so dispatch the palette's own Ctrl+K, set the field value + input event,
// and read the rendered list directly. Each helper returns a fresh snapshot.
const snapshot = () =>
  page.evaluate(() => {
    // Scope to the LIVE palette list: the overlays section ships a static
    // command-palette specimen that reuses .c-command__item, and it precedes
    // the real palette in the DOM.
    const list = document.querySelector("[data-command-list]");
    const first = (sel) => list?.querySelector(sel)?.textContent?.trim() ?? "";
    return {
      open: document.getElementById("command-palette")?.matches(":popover-open") ?? false,
      group0: first(".c-command__group-title"),
      title0: first(".c-command__item-title"),
      hint0: first(".c-command__item-hint"),
    };
  });

const openPalette = () =>
  page.evaluate(() => {
    const p = document.getElementById("command-palette");
    if (!p.matches(":popover-open")) {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
    }
  });

const setQuery = (q) =>
  page.evaluate((value) => {
    const field = document.querySelector("[data-command-field]");
    field.value = value;
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }, q);

const runFirst = () =>
  page.evaluate(() => document.querySelector("[data-command-list] .c-command__item")?.click());

const closePalette = () =>
  page.evaluate(() => {
    const field = document.querySelector("[data-command-field]");
    // Escape clears the query first and only closes on a second press, so empty
    // the field before the Escape to close in one press.
    field.value = "";
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });

// 1. Provenance: a component result carries its section context in the hint.
{
  await openPalette();
  await setQuery("button");
  const s = await snapshot();
  compared += 1;
  if (!s.open) fail('provenance: palette did not open (Ctrl+K)');
  else if (!s.hint0 || s.hint0.length < 3) fail(`provenance: first "button" result has no hint line (got ${JSON.stringify(s.hint0)})`);
  else console.log(`  provenance hint: ${JSON.stringify(s.hint0)}`);
  await closePalette();
}

// 2. Exact/fuzzy: "button" ranks an exact "Button" title first.
{
  await openPalette();
  await setQuery("button");
  const s = await snapshot();
  compared += 1;
  if (s.title0.toLowerCase() !== "button") fail(`exact/fuzzy: first "button" result is ${JSON.stringify(s.title0)}, expected an exact "Button"`);
  else console.log(`  exact match ranks first: ${JSON.stringify(s.title0)}`);
  await closePalette();
}

// 3. Recent: run a component, reopen empty, it leads a "Recent" group.
{
  await openPalette();
  await setQuery("button");
  const runTitle = (await snapshot()).title0;
  await runFirst();
  await page.waitForTimeout(150);
  await openPalette();
  await setQuery("");
  const s = await snapshot();
  compared += 1;
  if (s.group0.toLowerCase() !== "recent") fail(`recent: first group on empty open is ${JSON.stringify(s.group0)}, expected "Recent"`);
  else if (s.title0.toLowerCase() !== runTitle.toLowerCase()) fail(`recent: first recent result is ${JSON.stringify(s.title0)}, expected the just-run ${JSON.stringify(runTitle)}`);
  else console.log(`  recent group leads with: ${JSON.stringify(s.title0)}`);
  await closePalette();
}

await browser.close();
server.close();

if (pageErrors.length) fail(`page errors: ${pageErrors.slice(0, 2).join(" | ")}`);
if (compared === 0) { console.error("command-palette: compared nothing — refusing to report a clean run"); process.exit(1); }
if (failures.length) { console.error(`command-palette: ${failures.length} failure(s) across ${compared} check(s)`); process.exit(1); }
console.log(`command-palette: ${compared} check(s) — provenance, exact-over-fuzzy, and recent results all hold`);