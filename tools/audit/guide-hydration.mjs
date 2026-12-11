/**
 * guide-hydration — the lazy-hydration contract (R26-92/93).
 *
 * The guide opts into data-hydrate="lazy": element definitions are deferred until
 * the section holding them nears the viewport. The markup is never deferred, so
 * this gate asserts the four things that must stay true:
 *
 *   1. JS-off renders every section — hydration is enhancement, not a dependency.
 *   2. Deferral is real: on load, some definitions are still pending.
 *   3. Scrolling hydrates everything: no element is left un-upgraded.
 *   4. A deep link arrives at a hydrated section without scrolling.
 *
 * Plus the registry invariant: window.ContourElements names exactly what the
 * browser has been handed, never a pending definition.
 *
 * Clauses 1, 2 and 4 are properties of the assembled page, so they run against
 * the real `index.html`. Clause 3 is the expensive one: the full guide renders to
 * ~291,000 px and upgrading every component on a single scroll costs ~170 s of
 * pure render work (the layout reads are ~0.4 s — content-visibility is doing its
 * job). That cost is proportional to how much content is rendered, not to how the
 * scroll is stepped, so the only lever is to render less of it at once. Each
 * section fragment is therefore wrapped in the shell (prefix + fragment + suffix,
 * exactly what gen-guide assembles) and scrolled in its own page; a fragment
 * larger than HYDRATE_CHUNK is split at top-level element boundaries (so no
 * element is cut mid-markup and the union of the chunks is the whole fragment),
 * and the pages run concurrently in one browser. The wall time is then the
 * tallest single chunk rather than the sum of all of them, while every section —
 * and every instance — is still covered.
 *
 * Run: node tools/audit/guide-hydration.mjs
 * Env: HYDRATE_JOBS (default min(8, availableParallelism())), HYDRATE_CHUNK (default 60000)
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join, extname, resolve } from "node:path";
import { chromium } from "./lib/browser.mjs";
import { parse, serialize } from "../lib/html.mjs";

const ROOT = resolve(".");
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const PREFIX = readFileSync(join(ROOT, "guide/shell/prefix.html"), "utf8");
const SUFFIX = readFileSync(join(ROOT, "guide/shell/suffix.html"), "utf8");
const FRAG_DIR = join(ROOT, "guide/sections");
const TARGET = Math.max(20000, Number(process.env.HYDRATE_CHUNK) || 60000);

/**
 * Split a fragment body into contiguous chunks of roughly `target` bytes, on
 * top-level element boundaries. The concatenation of the chunks is the fragment
 * (every instance appears exactly once), so no element is cut in half and the
 * per-chunk pages together cover the whole section.
 */
function splitFragment(raw) {
  if (raw.length <= TARGET) return [raw];
  const root = parse(raw);
  const chunks = [];
  let cur = [];
  let curLen = 0;
  for (const child of root.children) {
    const s = serialize(child);
    if (cur.length && curLen + s.length > TARGET) { chunks.push(cur.join("")); cur = []; curLen = 0; }
    cur.push(s);
    curLen += s.length;
    if (curLen >= TARGET) { chunks.push(cur.join("")); cur = []; curLen = 0; }
  }
  if (cur.length) chunks.push(cur.join(""));
  return chunks.length ? chunks : [raw];
}

const fragments = readdirSync(FRAG_DIR).filter((f) => f.endsWith(".html"));
const units = [];
for (const f of fragments) {
  const chunks = splitFragment(readFileSync(join(FRAG_DIR, f), "utf8"));
  chunks.forEach((html, i) => units.push({ label: chunks.length > 1 ? `${f} [${i + 1}/${chunks.length}]` : f, html }));
}

const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  // A wrapped fragment unit: the shell chrome + one chunk of a section's body,
  // served as a page. The path is flat (a sibling of index.html, not a
  // subdirectory) so the shell's relative asset URLs (src/…) resolve against the
  // document root, exactly as they do for index.html.
  if (url.startsWith("/frag-")) {
    const idx = Number(url.slice("/frag-".length));
    const unit = Number.isInteger(idx) ? units[idx] : null;
    if (!unit) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": "text/html" });
    res.end(PREFIX + unit.html + SUFFIX);
    return;
  }
  const p = join(ROOT, url);
  if (!p.startsWith(ROOT) || !existsSync(p) || !statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": MIME[extname(p)] ?? "application/octet-stream" });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const fails = [];
const seen = {};

const newPage = async (js = true, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: opts.width || 1440, height: opts.height || 900 }, javaScriptEnabled: js });
  const page = await ctx.newPage();
  if (opts.instrument) {
    // R36-037: layout-shift + longtask observers installed before any page
    // script runs, so load-time shifts and tasks are captured from t=0.
    await page.addInitScript(() => {
      window.__cls = 0; window.__long = [];
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: "longtask", buffered: true }); } catch {}
    });
  }
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  // Off-origin loads (maplibre/highlight CDNs) are not part of the hydration
  // path; aborting them keeps each page hermetic and off the network. The
  // authored canvas fallback stands in for a map, and nothing throws.
  await page.route("**/*", (route) => {
    const u = route.request().url();
    if (u.startsWith(base) || u.startsWith("data:") || u.startsWith("blob:")) route.continue();
    else route.abort();
  });
  return { ctx, page, errors };
};

// 1. JS-off: every section present and carrying its static content
{
  const { ctx, page } = await newPage(false);
  await page.goto(`${base}/index.html`, { waitUntil: "load" });
  const r = await page.evaluate(() => {
    const secs = [...document.querySelectorAll("main section[id]")];
    return {
      sections: secs.length,
      empty: secs.filter((s) => s.textContent.trim().length < 40).map((s) => s.id),
      headings: secs.filter((s) => s.querySelector("h2, .ds-hero__title")).length,
      specimens: document.querySelectorAll(".ds-spec").length,
    };
  });
  seen.jsOff = r;
  // Expected count derives from the manifest (guide/contents.json sections),
  // not a literal — a hardcoded 27 rotted when the gates section landed.
  const manifestSections = JSON.parse(readFileSync(join(ROOT, "guide/contents.json"), "utf8")).sections.length;
  if (r.sections !== manifestSections) fails.push(`JS-off: ${r.sections} sections, expected ${manifestSections} (manifest)`);
  if (r.empty.length) fails.push(`JS-off: sections with no content: ${r.empty.join(", ")}`);
  if (r.headings !== r.sections) fails.push(`JS-off: ${r.headings} of ${r.sections} sections have a heading`);
  await ctx.close();
}

// 2. deferral is real, and the registry never names a pending definition
{
  const { ctx, page, errors } = await newPage(true);
  await page.goto(`${base}/index.html`, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => ({
    lazy: document.documentElement.getAttribute("data-hydrate"),
    pending: window.ContourHydrate?.pending?.() ?? null,
    registered: window.ContourElements?.length ?? 0,
    definedButPending: (window.ContourHydrate?.pending?.() ?? []).filter((n) => customElements.get(n)),
    instances: [...document.querySelectorAll("*")].filter((e) => e.tagName.toLowerCase().startsWith("contour-")).length,
    upgraded: [...document.querySelectorAll("*")].filter((e) => e.tagName.toLowerCase().startsWith("contour-") && customElements.get(e.tagName.toLowerCase())).length,
  }));
  seen.onLoad = r;
  if (r.lazy !== "lazy") fails.push(`the guide does not opt in: data-hydrate=${r.lazy}`);
  if (!r.pending || r.pending.length === 0) fails.push("deferral is not real: nothing pending on load");
  if (r.definedButPending.length) fails.push(`registry names pending definitions: ${r.definedButPending.join(", ")}`);
  if (r.upgraded >= r.instances) fails.push(`every instance upgraded on load (${r.upgraded}/${r.instances}) — no deferral`);
  if (errors.length) fails.push(`page errors on load: ${errors.slice(0, 2).join(" | ")}`);
  await ctx.close();
}

// 3. scrolling hydrates everything — per unit, concurrently. Each step is a
// separate evaluate with a real wait: a tight in-page loop starves the
// requestAnimationFrame the handler schedules on. The height is re-read every
// step because hydration RENDERS content and the document grows.
const jobs = Math.max(1, Number(process.env.HYDRATE_JOBS) || Math.min(8, availableParallelism?.() ?? 1));
const unitResults = new Array(units.length);
let ui = 0;
await Promise.all(
  Array.from({ length: Math.min(jobs, units.length) }, async () => {
    for (;;) {
      const k = ui;
      ui += 1;
      if (k >= units.length) return;
      const unit = units[k];
      const { ctx, page, errors } = await newPage(true, { instrument: true });
      await page.goto(`${base}/frag-${k}`, { waitUntil: "load" });
      await page.waitForTimeout(800);
      let y = 0;
      for (let i = 0; i < 400; i++) {
        const height = await page.evaluate(() => document.body.scrollHeight);
        if (y >= height - 900) break;
        await page.evaluate((v) => window.scrollTo(0, v), y);
        await page.waitForTimeout(70);
        y += 1500;
      }
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(500);
      const r = await page.evaluate(() => {
        const inst = [...document.querySelectorAll("*")].filter((e) => e.tagName.toLowerCase().startsWith("contour-"));
        const tags = [...new Set(inst.map((e) => e.tagName.toLowerCase()))];
        return {
          instances: inst.length,
          upgraded: inst.filter((e) => customElements.get(e.tagName.toLowerCase())).length,
          undefinedTags: tags.filter((t) => !customElements.get(t)),
          strays: inst.filter((e) => !customElements.get(e.tagName.toLowerCase())).map((e) => e.tagName.toLowerCase()).slice(0, 4),
        };
      });
      const probs = [];
      if (r.undefinedTags.length) probs.push(`undefined tags: ${r.undefinedTags.join(", ")}`);
      if (r.upgraded !== r.instances) probs.push(`${r.instances - r.upgraded} of ${r.instances} un-upgraded: ${JSON.stringify(r.strays)}`);
      if (errors.length) probs.push(`page errors: ${errors.slice(0, 2).join(" | ")}`);
      // R36-037: scroll-hydration CLS per unit. Hydration changes some
      // specimens' heights (authored fallback vs generated scaffolding);
      // a unit whose own scroll shifts badly is a regression even if the
      // full-page total stays under budget.
      const unitCls = await page.evaluate(() => Math.round((window.__cls || 0) * 10000) / 10000).catch(() => 0);
      // Budget is a ratchet from measurement (R36-037): worst unit measured
      // 0.43 at this gate's fast scroll step (70ms/1500px, run-to-run
      // variance ±0.08); the same page scrolled at reading speed measures
      // 0.018 total. 0.5 catches gross regressions (pre-fix full-page
      // fast-scroll CLS was 9.24) without flaking on hydration timing.
      if (unitCls > 0.5) probs.push(`scroll CLS ${unitCls} > 0.5 budget`);
      // A unit with no web components has nothing to hydrate; that is a pass.
      unitResults[k] = { label: unit.label, ok: probs.length === 0, instances: r.instances, cls: unitCls, probs };
      await ctx.close();
    }
  }),
);
seen.units = {
  fragments: fragments.length,
  units: units.length,
  withInstances: unitResults.filter((r) => r.instances > 0).length,
  totalInstances: unitResults.reduce((a, r) => a + r.instances, 0),
};
for (const r of unitResults) if (!r.ok) fails.push(`unit ${r.label}: ${r.probs.join("; ")}`);

// 4. a deep link arrives hydrated, without scrolling
{
  const { ctx, page } = await newPage(true);
  await page.goto(`${base}/index.html#componentindex`, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const sec = document.getElementById("componentindex");
    const tags = [...new Set([...sec.querySelectorAll("*")].map((e) => e.tagName.toLowerCase()).filter((t) => t.startsWith("contour-")))];
    return { scrollY: window.scrollY, tags, undefined: tags.filter((t) => !customElements.get(t)) };
  });
  seen.deepLink = r;
  if (r.undefined.length) fails.push(`deep link #componentindex arrived with undefined elements: ${r.undefined.join(", ")}`);
  await ctx.close();
}

// 5. R36-039: every fragment unit reflows CSS-only (JS off) at 390px — the
// per-fragment harness. A fragment that overflows on its own page is a
// layout break the assembled page's clause 1 cannot attribute.
{
  let fi = 0;
  const fragFails = [];
  await Promise.all(
    Array.from({ length: Math.min(jobs, units.length) }, async () => {
      for (;;) {
        const k = fi;
        fi += 1;
        if (k >= units.length) return;
        const { ctx, page } = await newPage(false, { width: 390, height: 844 });
        await page.goto(`${base}/frag-${k}`, { waitUntil: "load" });
        const r = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
        }));
        if (r.sw > r.cw + 1) fragFails.push(`unit ${units[k].label}: scrollWidth ${r.sw} > clientWidth ${r.cw} at 390px (JS off)`);
        await ctx.close();
      }
    }),
  );
  seen.fragmentOverflow = fragFails;
  for (const f of fragFails) fails.push(f);
}

// 6. R36-037/R36-073: load CLS and longtask budgets on the full page @390.
// Load CLS budget 0.1 (measured 0.0001 after the pre-paint onboarding
// reveal); longtask max 300ms / total 1500ms (measured max 207ms after
// chunked hydration defines; pre-fix max was 361ms).
{
  const { ctx, page, errors } = await newPage(true, { width: 390, height: 844, instrument: true });
  await page.goto(`${base}/index.html`, { waitUntil: "load" });
  await page.waitForTimeout(6000);
  // Observer callbacks are async; under load they can lag the evaluate.
  // Poll briefly until the longtask buffer has been delivered at least once
  // (a zero count after a full guide load is a delivery failure, not data).
  for (let i = 0; i < 20; i++) {
    const n = await page.evaluate(() => (window.__long || []).length).catch(() => 0);
    if (n > 0) break;
    await page.waitForTimeout(250);
  }
  const r = await page.evaluate(() => ({
    cls: Math.round((window.__cls || 0) * 10000) / 10000,
    longMax: Math.max(0, ...(window.__long || [])),
    longTotal: (window.__long || []).reduce((a, b) => a + b, 0),
    longCount: (window.__long || []).length,
  }));
  seen.loadPerf = r;
  if (r.cls > 0.1) fails.push(`load CLS ${r.cls} > 0.1 budget @390px`);
  if (r.longMax > 300) fails.push(`longtask max ${r.longMax}ms > 300ms budget @390px load`);
  if (r.longTotal > 1500) fails.push(`longtask total ${r.longTotal}ms > 1500ms budget @390px load`);
  if (errors.length) fails.push(`page errors during perf clause: ${errors.slice(0, 2).join(" | ")}`);
  await ctx.close();
}

// 7. R36-074: time-to-hydrate under CPU throttle (4x). Measurement first —
// the budget is ratcheted from this number on the next run, not invented.
// Hydration completes when pending drains after a full scroll (IO-driven,
// R37-018); the clock runs from navigation start to that drain.
{
  const { ctx, page, errors } = await newPage(true, { width: 390, height: 844 });
  try {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  } catch { /* throttle unsupported: measurement still reports unthrottled time */ }
  const t0 = Date.now();
  await page.goto(`${base}/index.html`, { waitUntil: "load" });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  // Drain criterion: every instance upgraded (pending never reaches 0 on the
  // full guide — registrations for elements the guide does not use stay
  // pending by design, which is correct deferral, not a stall).
  let drainedMs = null;
  for (let i = 0; i < 120; i++) {
    const done = await page.evaluate(() => {
      const inst = [...document.querySelectorAll("*")].filter((e) => e.tagName.toLowerCase().startsWith("contour-"));
      const upgraded = inst.filter((e) => customElements.get(e.tagName.toLowerCase())).length;
      return inst.length > 0 && upgraded === inst.length;
    }).catch(() => false);
    if (done) { drainedMs = Date.now() - t0; break; }
    await page.waitForTimeout(500);
  }
  seen.throttledHydration = { rate: 4, drainedMs };
  if (drainedMs === null) fails.push("throttled hydration (4x CPU) did not drain within 60s");
  // R36-074 budget ratcheted from measurement: 11.5s @4x (2026-12-10, IO
  // hydration). 20s allows machine variance while still catching a
  // hydration-path regression (e.g. back to synchronous defines).
  else if (drainedMs > 20000) fails.push(`throttled hydration drained in ${drainedMs}ms > 20000ms budget @4x CPU`);
  if (errors.length) fails.push(`page errors during throttle clause: ${errors.slice(0, 2).join(" | ")}`);
  await ctx.close();
}

await browser.close();
server.close();
const brief = { jsOff: seen.jsOff, onLoad: { ...seen.onLoad, pending: seen.onLoad.pending?.length }, units: seen.units, deepLink: seen.deepLink, fragmentOverflow: seen.fragmentOverflow?.length ?? null, loadPerf: seen.loadPerf, throttledHydration: seen.throttledHydration ?? null, unitClsMax: Math.max(0, ...unitResults.map((r) => r.cls || 0)) };
console.log("guide-hydration:", JSON.stringify(brief));
if (fails.length) { console.error(`FAIL (${fails.length}):\n  ` + fails.join("\n  ")); process.exit(1); }
console.log(`PASS — JS-off renders all ${seen.jsOff.sections} sections; deferral is real; a full scroll hydrates every instance across ${units.length} unit(s) from ${fragments.length} fragments; a deep link arrives hydrated`);
// R36-037 (method stated, R37): CLS budgets are method-specific and must not
// be compared across methods. Load: full page @390, budget 0.1. Scroll: per
// unit at this gate's fast step (70ms/1500px), budget 0.5/unit. The same
// guide scrolled at reading speed (300px/400ms steps) measures 0.237 total
// @390 (R37 probe) — under the 0.25 "needs improvement" boundary, over the
// 0.1 "good" boundary; residual shifts are section-hydration height changes.
console.log("guide-hydration CLS method: load ≤0.1 @390 full-page; scroll ≤0.5/unit fast-step (reading-speed total 0.237 @390 measured R37)");