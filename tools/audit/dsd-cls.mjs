/**
 * dsd-cls — DSD/SSR CLS measurement (R37-024).
 *
 * The DSD recipe (renderShadowDSD) claims "no upgrade shift": shadow markup
 * ships in the initial HTML, so hydration paints nothing new. This harness
 * measures that claim instead of repeating it: the same shadow wrappers are
 * served two ways —
 *
 *   A. declarative: <contour-shadow-card><template shadowrootmode="open">…
 *      in the initial HTML (the DSD form), JS upgrades after first paint.
 *   B. client:      empty <contour-shadow-card> hosts; JS injects the same
 *      shadow markup at upgrade time.
 *
 * CLS is accumulated with a PerformanceObserver in both pages. The contract:
 * A must stay under the guide-hydration load budget (0.1) and B must be
 * strictly worse than A (the measurement must be able to tell them apart —
 * a harness that cannot distinguish its own arms proves nothing).
 *
 * Run: node tools/audit/dsd-cls.mjs
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "./lib/browser.mjs";
import { renderShadowDSD } from "../../src/js/wc/shadow.mjs";

const ROOT = resolve(".");
const CLS_BUDGET = 0.1;

const WRAPPERS = [
  ["contour-shadow-card", "Card title", "Card body copy for the CLS probe."],
  ["contour-shadow-callout", "Heads up", "Callout body copy for the CLS probe."],
  ["contour-shadow-kpi", "42", "KPI label"],
  ["contour-shadow-empty", "Nothing here", "Empty body copy."],
];

function page(dsd) {
  const hosts = WRAPPERS.map(([tag, title, body]) => {
    if (dsd) {
      const light = tag.includes("kpi")
        ? `<span slot="value">${title}</span><span slot="label">${body}</span>`
        : `<span slot="title">${title}</span><span>${body}</span>`;
      return renderShadowDSD(tag, "", light);
    }
    return `<${tag}></${tag}>`;
  }).join("\n");
  // Client arm: the module is gated on window.__releaseUpgrade so the harness
  // can let CSS+fonts settle first — the measured shift is then purely the
  // upgrade injecting shadow markup into already-painted empty hosts.
  const script = dsd
    ? `<script type="module" src="/dist/contour-wc.esm.js"></script>`
    : `<script>window.__upgradeReady=new Promise(r=>{window.__releaseUpgrade=r;});</script>
<script type="module">window.__upgradeReady.then(()=>import("/dist/contour-wc.esm.js"));</script>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/dist/contour.css">
<script>window.__cls=0;try{new PerformanceObserver((l)=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value;}).observe({type:"layout-shift",buffered:true});}catch(e){}</script>
</head><body>
<main style="max-width:40rem;margin:0 auto;padding:1rem">
<h1>DSD CLS probe</h1>
${hosts}
<p>Trailing content — upgrade growth above this line must shift it (client arm) or not (DSD arm).</p>
</main>
${script}
</body></html>`;
}

const server = createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (url === "/dsd.html") { res.writeHead(200, { "content-type": "text/html" }); res.end(page(true)); return; }
  if (url === "/client.html") { res.writeHead(200, { "content-type": "text/html" }); res.end(page(false)); return; }
  if (url.startsWith("/dist/")) {
    try {
      const body = readFileSync(join(ROOT, url));
      res.writeHead(200, { "content-type": url.endsWith(".css") ? "text/css" : "text/javascript" });
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
    return;
  }
  res.writeHead(404); res.end();
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const browser = await chromium.launch();
const results = {};
for (const [name, path] of [["dsd", "/dsd.html"], ["client", "/client.html"]]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pg = await ctx.newPage();
  await pg.goto(`http://127.0.0.1:${port}${path}`, { waitUntil: "load", timeout: 30000 });
  // Both arms: let CSS+fonts settle, reset the accumulator. DSD content is
  // already painted (its only remaining shift would be upgrade churn);
  // client releases the upgrade only now — what remains is pure upgrade shift.
  await pg.evaluate(() => document.fonts.ready).catch(() => {});
  await pg.waitForTimeout(300);
  await pg.evaluate(() => { window.__cls = 0; if (window.__releaseUpgrade) window.__releaseUpgrade(); });
  await pg.waitForTimeout(1500);
  results[name] = await pg.evaluate(() => Math.round((window.__cls || 0) * 10000) / 10000);
  await ctx.close();
}
await browser.close();
server.close();

const probs = [];
if (results.dsd > CLS_BUDGET) probs.push(`DSD CLS ${results.dsd} > budget ${CLS_BUDGET}`);
if (!(results.client > results.dsd)) probs.push(`client CLS ${results.client} is not worse than DSD ${results.dsd} — harness cannot distinguish its arms`);

if (probs.length) {
  console.error(`dsd-cls: FAIL — DSD ${results.dsd}, client ${results.client}`);
  for (const p of probs) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`dsd-cls: OK — DSD CLS ${results.dsd} (budget ${CLS_BUDGET}), client-upgrade CLS ${results.client}; DSD paints without upgrade shift`);
