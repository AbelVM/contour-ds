// Nested-interactive audit (R34-120).
//
// A link, row or card that wraps another interactive control is invalid HTML
// and an accessibility trap: the inner control is unreachable or the outer
// action fires when the reader means the inner one. This asks Chromium to
// flag any interactive element nested inside another interactive element in
// the shipped guide, so "one primary action per row/card" is enforced rather
// than asserted.
//
// Run: node tools/audit/nested-interactive.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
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

const failures = [];
const fail = (m) => { failures.push(m); console.error("FAIL:", m); };

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: "load" });
await page.waitForTimeout(800);

const nested = await page.evaluate(() => {
  const SEL = 'a[href], button, [role="button"], [role="link"], input, select, textarea';
  const out = [];
  document.querySelectorAll(SEL).forEach((outer) => {
    outer.querySelectorAll(SEL).forEach((inner) => {
      // A control inside a <label> is fine (label wraps its input); ignore that.
      if (outer.tagName === "LABEL") return;
      out.push(`${outer.tagName.toLowerCase()}.${outer.className} > ${inner.tagName.toLowerCase()}.${inner.className}`);
    });
  });
  return out;
});

let checked = 0;
const seen = new Set();
for (const n of nested) {
  if (seen.has(n)) continue; // the guide repeats specimens; report each shape once
  seen.add(n);
  checked++;
  fail(`nested interactive: ${n}`);
}

await browser.close();
await new Promise((r) => server.close(r));

if (failures.length) { console.error(`nested-interactive: ${failures.length} problem(s)`); process.exit(1); }
console.log(`nested-interactive: no interactive control is nested inside another in the guide. OK`);
process.exit(0);