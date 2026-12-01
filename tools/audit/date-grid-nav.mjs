// Date-grid navigation audit (R34-14).
//
// Arrow/Home/End in the date-picker calendar must skip disabled (out-of-range)
// cells instead of focusing a disabled button. jsdom's date-picker enhance is
// not layout-complete, so this asks Chromium: open the calendar, disable the
// cell after the first, focus the first, ArrowRight, and assert focus lands on
// an enabled cell (not the disabled one).
//
// Run: node tools/audit/date-grid-nav.mjs   (exit 1 on failure)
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

const res = await page.evaluate(async () => {
  const el = document.createElement("contour-date-picker");
  el.setAttribute("value", "2024-01-15");
  el.setAttribute("min", "2024-01-01");
  el.setAttribute("max", "2024-01-31");
  document.body.appendChild(el);
  await new Promise((r) => requestAnimationFrame(r));
  const toggle = el.querySelector(".c-date-picker__calendar-toggle");
  if (toggle) toggle.click();
  await new Promise((r) => setTimeout(r, 50));
  const cells = Array.from(el.querySelectorAll('[role="gridcell"]:not([aria-hidden="true"])'))
    .filter((c) => !c.classList.contains("c-date-picker__calendar-day--empty"));
  if (cells.length < 3) return { ok: false, reason: "calendar did not render cells" };
  // Disable the cell right after the first, focus the first, arrow right.
  cells[1].disabled = true;
  cells[1].setAttribute("aria-disabled", "true");
  cells[0].focus();
  cells[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
  await new Promise((r) => requestAnimationFrame(r));
  const active = document.activeElement;
  return { ok: true, activeIsDisabled: active === cells[1] || (active && active.getAttribute && active.getAttribute("aria-disabled") === "true"), activeTabindex: cells[2] ? cells[2].getAttribute("tabindex") : null };
});

await browser.close();
await new Promise((r) => server.close(r));

if (!res.ok) fail(`date-grid-nav: ${res.reason}`);
else if (res.activeIsDisabled) fail("date-grid-nav: ArrowRight focused a disabled cell");
else if (res.activeTabindex !== "0") fail("date-grid-nav: the enabled cell after the disabled one was not focused (tabindex not moved)");

if (failures.length) { console.error(`date-grid-nav: ${failures.length} problem(s)`); process.exit(1); }
console.log("date-grid-nav: arrow navigation skips the disabled cell and focuses the next enabled one. OK");
process.exit(0);