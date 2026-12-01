// State-shape audit (R34-130).
//
// A product state must not be carried by hue alone. The live badge has three
// states; this asks Chromium for each state's ::before and asserts they differ
// by SHAPE (fill / ring / hollow), not only colour: connected is a filled dot,
// stale adds a ring, disconnected is hollow. A colour-only set would pass a
// hue check but fail this.
//
// Run: node tools/audit/state-shapes.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(req.url.split("?")[0]);
    if (url === "/__r34_fixture") {
      res.writeHead(200, { "content-type": "text/html" });
      res.end(`<!doctype html><html><head><link rel="stylesheet" href="/src/css/ds.css"></head><body></body><script type="module" src="/dist/contour-wc.esm.js"></script></html>`);
      return;
    }
    const path = join(ROOT, url === "/" ? "index.html" : url);
    const body = await readFile(path);
    res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;

const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
await page.goto(`http://127.0.0.1:${PORT}/__r34_fixture`, { waitUntil: "load" });
await page.waitForTimeout(500);

const states = await page.evaluate(() => {
  const host = document.createElement("div");
  host.innerHTML = `
    <span class="c-live-badge c-live-badge--connected">Live</span>
    <span class="c-live-badge c-live-badge--stale">Stale</span>
    <span class="c-live-badge c-live-badge--disconnected">Offline</span>`;
  document.body.appendChild(host);
  const read = (cls) => {
    const el = host.querySelector("." + cls);
    const cs = getComputedStyle(el, "::before");
    return { bg: cs.backgroundColor, shadow: cs.boxShadow };
  };
  return { connected: read("c-live-badge--connected"), stale: read("c-live-badge--stale"), disconnected: read("c-live-badge--disconnected") };
});

const transparent = (c) => /rgba\(0, 0, 0, 0\)|transparent/.test(c);
// Connected: filled (not transparent), no ring.
if (transparent(states.connected.bg)) fail("connected dot is hollow — expected a filled dot");
if (states.connected.shadow && states.connected.shadow !== "none") fail("connected dot has a ring — expected a plain filled dot");
// Stale: filled AND a ring (box-shadow).
if (transparent(states.stale.bg)) fail("stale dot is hollow — expected filled + ring");
if (!states.stale.shadow || states.stale.shadow === "none") fail("stale dot has no ring — the state is colour-only");
// Disconnected: hollow (transparent fill) with an inset ring.
if (!transparent(states.disconnected.bg)) fail("disconnected dot is filled — expected a hollow ring");
if (!states.disconnected.shadow || states.disconnected.shadow === "none") fail("disconnected dot has no ring — expected a hollow ring");

await browser.close();
await new Promise((r) => server.close(r));

if (failures.length) { console.error(`state-shapes: ${failures.length} problem(s)`); process.exit(1); }
console.log("state-shapes: live-badge states differ by shape (filled / ring / hollow), not colour alone. OK");
process.exit(0);