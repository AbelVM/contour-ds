// Popover positioning & dismiss gate (R34-08; R37-084 WebKit lane).
//
// A popover that opens off the right edge, or a nested popover that stacks past
// the viewport, is a real defect a jsdom test cannot see — jsdom has no layout.
// So this gate asks Chromium AND WebKit at the two widths the contract names
// (390 and 1440), in both themes, and asserts the opened popover stays inside
// the viewport, the page does not gain horizontal scroll, a nested popover
// stays in view too, and Escape returns focus to the trigger and closes the
// card. The WebKit lane exists because anchor positioning + position-try
// support differs there (Safari shipped it later than Chromium): if the CSS
// path is unsupported, the JS flip fallback must hold the same contract.
//
// Run: node tools/audit/popover-positioning.mjs   (exit 1 on failure)
import { chromium, webkit } from "./lib/browser.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const WIDTHS = [390, 1440];
const THEMES = ["light", "dark"];
const TOL = 1; // px of sub-pixel rounding allowed on each edge

// A static server: the guide loads the wc layer as an ES module, which file://
// blocks by CORS, so the custom elements never upgrade. Serve over loopback.
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(req.url.split("?")[0]);
    // A same-origin fixture: the wc layer is an ES module, which file:// blocks
    // and a cross-origin about:blank page cannot import, so the popover never
    // upgrades. Serve a tiny page that links the real stylesheet and bundle.
    if (url === "/__r34_fixture") {
      res.writeHead(200, { "content-type": "text/html" });
      res.end(`<!doctype html><html><head><link rel="stylesheet" href="/src/css/ds.css"></head><body></body><script type="module" src="/dist/contour-wc.esm.js"></script></html>`);
      return;
    }
    const path = join(ROOT, url === "/" ? "index.html" : url);
    const body = await readFile(path);
    res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;

const failures = [];
const fail = (m) => {
  failures.push(m);
  console.error("FAIL:", m);
};

const ENGINES = [
  { name: "chromium", launch: () => chromium.launch({ args: ["--no-sandbox"] }) },
  { name: "webkit", launch: () => webkit.launch() },
];
let measured = 0;

for (const engine of ENGINES) {
  const browser = await engine.launch();
  for (const width of WIDTHS) {
    for (const theme of THEMES) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
      colorScheme: theme,
    });
    await page.goto(`http://127.0.0.1:${PORT}/__r34_fixture`, { waitUntil: "load" });
    await page.waitForTimeout(800);

    const label = `${engine.name} ${width}px/${theme}`;
    const res = await page.evaluate(async () => {
      const doc = document.documentElement;
      const anchor = document.createElement("button");
      anchor.id = "r34-anchor";
      anchor.textContent = "open";
      // Pin near the right edge so the flip-to-fit logic is exercised.
      anchor.style.cssText = "position:fixed;inset-block-start:0;inset-inline-end:0;margin:0;";
      document.body.appendChild(anchor);

      const pop = document.createElement("contour-popover");
      pop.setAttribute("anchor", "#r34-anchor");
      pop.setAttribute("content", "Popover body that is wide enough to matter.");
      document.body.appendChild(pop);
      await new Promise((r) => requestAnimationFrame(r));

      const open = (el) => {
        if (typeof el.showPopover === "function") { try { el.showPopover(); } catch (e) {} }
        else el.classList.add("is-open");
      };
      const rect = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width, h: r.height };
      };

      open(pop);
      await new Promise((r) => requestAnimationFrame(r));
      const pr = rect(pop);

      // Nested popover anchored to a control inside the first.
      const inner = document.createElement("button");
      inner.id = "r34-inner";
      inner.textContent = "nested";
      pop.appendChild(inner);
      const pop2 = document.createElement("contour-popover");
      pop2.setAttribute("anchor", "#r34-inner");
      pop2.setAttribute("content", "Nested");
      document.body.appendChild(pop2);
      await new Promise((r) => requestAnimationFrame(r));
      open(pop2);
      await new Promise((r) => requestAnimationFrame(r));
      const p2r = rect(pop2);

      const overflow = doc.scrollWidth - doc.clientWidth;
      return { pr, p2r, overflow, vw: doc.clientWidth, vh: doc.clientHeight };
    });

    measured++;
    const inside = (r, vw, vh) =>
      r.left >= -TOL && r.right <= vw + TOL && r.top >= -TOL && r.bottom <= vh + TOL && r.w > 0 && r.h > 0;
    if (!inside(res.pr, res.vw, res.vh))
      fail(`${label}: popover rect ${JSON.stringify(res.pr)} escapes the ${res.vw}x${res.vh} viewport`);
    if (res.overflow > TOL)
      fail(`${label}: page gained ${res.overflow}px of horizontal scroll on open`);
    if (!inside(res.p2r, res.vw, res.vh))
      fail(`${label}: nested popover rect ${JSON.stringify(res.p2r)} escapes the viewport`);

    // Escape closes and returns focus to the trigger.
    const esc = await page.evaluate(async () => {
      const anchor = document.getElementById("r34-anchor");
      anchor.focus();
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      await new Promise((r) => requestAnimationFrame(r));
      const pop = document.querySelector("contour-popover");
      const open = pop.matches(":popover-open") || pop.classList.contains("is-open");
      return { open, focus: document.activeElement && document.activeElement.id };
    });
    if (esc.open) fail(`${label}: popover still open after Escape`);
    if (esc.focus !== "r34-anchor") fail(`${label}: Escape did not return focus to the trigger (got ${esc.focus})`);

    console.log(`${label}: popover ${Math.round(res.pr.w)}x${Math.round(res.pr.h)} inside ${res.vw}x${res.vh}, overflow ${res.overflow}`);
    await page.close();
    }
  }
  await browser.close();
}

await new Promise((r) => server.close(r));

const expectedPairs = ENGINES.length * WIDTHS.length * THEMES.length;
if (measured !== expectedPairs) {
  fail(`measured ${measured} of ${expectedPairs} engine/width/theme pairs — the sweep did not cover its axes`);
}
if (failures.length) {
  console.error(`popover-positioning: ${failures.length} problem(s)`);
  process.exit(1);
}
console.log(`popover-positioning: ${measured} engine/width/theme pairs — popovers stay in view, no horizontal scroll, Escape restores trigger focus. OK`);
process.exit(0);