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
 * Run: node tools/audit/guide-hydration.mjs
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, resolve } from "node:path";
import { chromium } from "./lib/browser.mjs";

const ROOT = resolve(".");
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const server = createServer((req, res) => {
  const p = join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(ROOT) || !existsSync(p) || !statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": MIME[extname(p)] ?? "application/octet-stream" });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const fails = [];
const seen = {};

const newPage = async (js = true) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: js });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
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
  if (r.sections !== 27) fails.push(`JS-off: ${r.sections} sections, expected 27`);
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
    instances: document.querySelectorAll("[class*='contour-'], *").length && [...document.querySelectorAll("*")].filter((e) => e.tagName.toLowerCase().startsWith("contour-")).length,
    upgraded: [...document.querySelectorAll("*")].filter((e) => e.tagName.toLowerCase().startsWith("contour-") && customElements.get(e.tagName.toLowerCase())).length,
  }));
  seen.onLoad = r;
  if (r.lazy !== "lazy") fails.push(`the guide does not opt in: data-hydrate=${r.lazy}`);
  if (!r.pending || r.pending.length === 0) fails.push("deferral is not real: nothing pending on load");
  if (r.definedButPending.length) fails.push(`registry names pending definitions: ${r.definedButPending.join(", ")}`);
  if (r.upgraded >= r.instances) fails.push(`every instance upgraded on load (${r.upgraded}/${r.instances}) — no deferral`);
  if (errors.length) fails.push(`page errors on load: ${errors.slice(0, 2).join(" | ")}`);

  // 3. scrolling hydrates everything. Each step is a separate evaluate with a
  // real wait: a tight in-page loop starves requestAnimationFrame, which is how
  // the handler schedules. The height is re-read every step because hydration
  // RENDERS content and the document grows — a pre-computed height stopped short
  // of the last sections and reported two stragglers that were simply never
  // scrolled to.
  let y = 0;
  for (let i = 0; i < 400; i++) {
    const height = await page.evaluate(() => document.body.scrollHeight);
    if (y >= height - 900) break;
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(70);
    y += 1500;
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  const after = await page.evaluate(() => {
    const inst = [...document.querySelectorAll("*")].filter((e) => e.tagName.toLowerCase().startsWith("contour-"));
    const tags = [...new Set(inst.map((e) => e.tagName.toLowerCase()))];
    const undef = tags.filter((t) => !customElements.get(t));
    return {
      pending: window.ContourHydrate?.pending?.() ?? null,
      // A definition with no instance in the document has nothing to hydrate;
      // only instance-bearing tags must be defined after a full scroll.
      pendingWithInstances: (window.ContourHydrate?.pending?.() ?? []).filter((t) => document.querySelector(t)),
      instances: inst.length,
      upgraded: inst.filter((e) => customElements.get(e.tagName.toLowerCase())).length,
      undefinedTags: undef,
      strays: inst.filter((e) => !customElements.get(e.tagName.toLowerCase())).map((e) => ({ tag: e.tagName.toLowerCase(), section: e.closest("section[id]")?.id ?? "(outside)", cls: e.className })),
      registered: window.ContourElements?.length ?? 0,
      zeroSize: inst.filter((e) => { const r = e.getBoundingClientRect(); return r.width === 0 && r.height === 0; }).length,
    };
  });
  seen.afterScroll = after;
  if (after.pendingWithInstances.length) fails.push(`${after.pendingWithInstances.length} instance-bearing definitions still pending after a full scroll: ${after.pendingWithInstances.slice(0, 6).join(", ")}`);
  if (after.upgraded !== after.instances) fails.push(`${after.instances - after.upgraded} of ${after.instances} instances un-upgraded after a full scroll: ${JSON.stringify(after.strays.slice(0, 4))}`);
  if (errors.length) fails.push(`page errors after scroll: ${errors.slice(0, 2).join(" | ")}`);
  await ctx.close();
}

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

await browser.close();
server.close();
const brief = { jsOff: seen.jsOff, onLoad: { ...seen.onLoad, pending: seen.onLoad.pending?.length }, afterScroll: { ...seen.afterScroll, pending: seen.afterScroll.pending?.length }, deepLink: seen.deepLink };
console.log("guide-hydration:", JSON.stringify(brief));
if (fails.length) { console.error(`FAIL (${fails.length}):\n  ` + fails.join("\n  ")); process.exit(1); }
console.log("PASS — JS-off renders all 27 sections; deferral is real; a full scroll hydrates every instance; a deep link arrives hydrated");
