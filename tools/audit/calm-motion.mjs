#!/usr/bin/env node
/**
 * calm-motion.mjs — the calm-by-default motion consumer contract (R25-07 / UG-07).
 *
 * base.css applies a universal `* { transition-duration: 0.01ms; … }` reset in
 * @layer base. The reset is OUTER-tree, and an outer-tree normal declaration
 * beats an inner `:host` normal declaration regardless of specificity or
 * layers — so a foreign custom element's own shadow-tree motion is clamped by
 * default. The contract measured here:
 *
 *   1. a foreign shadow host declaring `:host { transition: opacity 400ms }`
 *      stays still by default (calm-by-default holds);
 *   2. the documented opt-in — the existing [data-motion] vocabulary, value
 *      `running`, on an ancestor scope OR on the host itself — lets the
 *      consumer's declared motion run cross-tree (duration AND a mid-flight
 *      opacity sample, so a computed-style-only pass cannot fake it);
 *   3. emulated `prefers-reduced-motion: reduce` collapses everything again,
 *      opt-in or not (the reduce block is !important);
 *   4. regression guards: the reset keeps zero specificity (the base-layer
 *      `a` transition still runs) and the reader pause still holds
 *      ([data-motion="paused"] → animation-play-state: paused).
 *
 * Needs a browser driver (lib/browser.mjs exits rather than skips without one).
 * Run: node tools/audit/calm-motion.mjs
 */
import { chromium } from "./lib/browser.mjs";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };

const FIXTURE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>calm-motion consumer contract fixture</title>
<link rel="stylesheet" href="/src/css/ds.css" />
</head>
<body>
<main>
  <x-b-foreign id="h-default"></x-b-foreign>
  <div data-motion="running" id="scope-on">
    <x-b-foreign id="h-optin"></x-b-foreign>
  </div>
  <x-b-foreign id="h-self" data-motion="running"></x-b-foreign>
  <a id="link" href="#target">a link with its own base-layer transition</a>
  <button class="c-btn" id="btn" type="button">button</button>
  <div data-motion="paused" id="scope-paused">
    <span class="u-spin" id="spin" aria-hidden="true"></span>
  </div>
  <div id="target"></div>
</main>
<script>
  class XBForeign extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const r = this.attachShadow({ mode: "open" });
      r.innerHTML = "<style>:host{display:block;inline-size:8rem;block-size:2rem;background:gray;opacity:1;transition:opacity 400ms linear;}:host([data-dim]){opacity:0.2;}</style><div>foreign host</div>";
    }
  }
  customElements.define("x-b-foreign", XBForeign);
  window.__motionReady = true;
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
const ms = (v) => parseFloat(v) * (v.endsWith("ms") ? 1 : 1000);
let measurements = 0;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(`http://127.0.0.1:${PORT}/__fixture`, { waitUntil: "load", timeout: 60000 });
  await page.waitForFunction(() => window.__motionReady === true && !!document.querySelector("#h-default").shadowRoot, null, { timeout: 30000 });
  if (errors.length) fail("fixture page errors: " + errors.join(" | "));

  const durations = () => page.evaluate(() => {
    const d = (sel) => getComputedStyle(document.querySelector(sel)).transitionDuration;
    return {
      default: d("#h-default"), optin: d("#h-optin"), self: d("#h-self"),
      link: d("#link"), btn: d("#btn"),
      spinState: getComputedStyle(document.querySelector("#spin")).animationPlayState,
    };
  });
  const midOpacity = async (sel) => {
    await page.evaluate((s) => {
      const el = document.querySelector(s);
      el.removeAttribute("data-dim");
      void el.offsetWidth;
      el.setAttribute("data-dim", "");
    }, sel);
    await page.waitForTimeout(150); // 150ms into a 400ms fade: ~0.7 if running
    return page.evaluate((s) => parseFloat(getComputedStyle(document.querySelector(s)).opacity), sel);
  };

  // -- Arm 1: no-preference --------------------------------------------------
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const d1 = await durations();
  measurements += 5;
  console.log(`arm1 durations (ms): default=${ms(d1.default)} optin=${ms(d1.optin)} self=${ms(d1.self)} link=${ms(d1.link)} btn=${ms(d1.btn)}; paused spinner play-state=${d1.spinState}`);
  if (ms(d1.default) > 1) fail(`calm default broken: bare foreign host transition-duration ${d1.default} — the reset must hold without an opt-in`);
  if (ms(d1.optin) < 100) fail(`opt-in scope inert: [data-motion="running"] ancestor leaves foreign :host transition at ${d1.optin} — the consumer's declared motion must run`);
  if (ms(d1.self) < 100) fail(`opt-in on host inert: data-motion="running" on the host itself leaves transition at ${d1.self}`);
  const o1 = await midOpacity("#h-optin");
  const o1d = await midOpacity("#h-default");
  measurements += 2;
  console.log(`arm1 mid-flight opacity: opt-in=${o1} (expect 0.2<o<1), default=${o1d} (expect 0.2)`);
  if (!(o1 > 0.21 && o1 < 0.99)) fail(`opt-in scope: opacity ${o1} at 150ms of a 400ms fade — transition did not run cross-tree`);
  if (Math.abs(o1d - 0.2) > 0.01) fail(`calm default: bare host opacity ${o1d} mid-flight — it should have jumped straight to 0.2`);
  if (ms(d1.link) <= 1) fail(`base-layer regression: <a> transition collapsed to ${d1.link} — the reset now outranks the a rule`);
  if (d1.spinState !== "paused") fail(`reader pause regression: [data-motion="paused"] spinner play-state is ${d1.spinState}`);

  // -- Arm 2: emulated reduce ------------------------------------------------
  await page.emulateMedia({ reducedMotion: "reduce" });
  const d2 = await durations();
  const o2 = await midOpacity("#h-optin");
  measurements += 4;
  console.log(`arm2 (reduce) durations (ms): default=${ms(d2.default)} optin=${ms(d2.optin)} self=${ms(d2.self)}; mid-flight opacity=${o2}`);
  if (ms(d2.optin) > 1 || ms(d2.self) > 1) fail(`reduce ignored under opt-in: durations ${d2.optin}/${d2.self} — reduce must collapse everything`);
  if (Math.abs(o2 - 0.2) > 0.01) fail(`reduce + opt-in: opacity ${o2} mid-flight — motion ran despite reduce`);
} finally {
  await browser.close();
  server.close();
}

console.log(`calm-motion: ${measurements} measurements compared (no-preference + reduce arms)`);
if (failures.length) {
  console.error(`calm-motion: FAIL — ${failures.length} finding(s):`);
  for (const f of failures) console.error("  " + f);
  process.exit(1);
}
console.log("calm-motion: PASS — calm by default, opt-in runs cross-tree, reduce collapses everything, no regressions");
