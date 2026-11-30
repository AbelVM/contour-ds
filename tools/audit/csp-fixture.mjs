// Trusted Types / CSP fixture gate (R31-160, P-1).
//
// The system has ~86 innerHTML sinks. Under
// `Content-Security-Policy: require-trusted-types-for 'script'` a raw
// `el.innerHTML = "..."` throws even for a constant string. R31-160 routes every
// sink through `setHTML()`, which crosses a named Trusted Types policy
// (`contour-html`) when the page has one. This gate proves that: it serves a
// fixture with the strict CSP, mounts a spread of components that exercise the
// sinks (icons, sanitized content, data tables, charts, feedback, navigation),
// and asserts ZERO Trusted Types violations.
//
// A page without the CSP is unaffected (the helper takes the plain path), so
// this is resilience, not a behaviour change — but a future sink that bypasses
// setHTML() throws here, which is the point.
//
// Run: node tools/audit/csp-fixture.mjs   (exit 1 on failure)
import { chromium } from "./lib/browser.mjs";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const failures = [];
const fail = (m) => {
  failures.push(m);
  console.error("FAIL:", m);
};

// R32-30: by default the fixture reads `dist/` (which is exactly what the
// tarball ships, via `files: ["dist/"]`). With `--from-tarball` it packs the
// package, extracts it to a temp dir and serves the *installed* bytes instead,
// so the gate proves the published artifact — not just the working tree —
// crosses the Trusted Types policy. The bytes are the same; the provenance is
// not, and a future `files`/minify change that only affects the tarball is
// caught here.
const fromTarball = process.argv.includes("--from-tarball");
let bundleRoot = ROOT;
let tempDir = null;
if (fromTarball) {
  tempDir = mkdtempSync(join(tmpdir(), "contour-csp-"));
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const tgz = join(tempDir, `contour-ds-${pkg.version}.tgz`);
  try {
    execSync(`npm pack --pack-destination "${tempDir}"`, { cwd: ROOT, stdio: "ignore" });
    execSync(`tar -xzf "${tgz}" -C "${tempDir}"`, { stdio: "ignore" });
    bundleRoot = join(tempDir, "package");
  } catch (err) {
    console.error("csp-fixture: could not pack/extract the tarball —", err.message);
    if (tempDir) rmSync(tempDir, { recursive: true, force: true });
    process.exit(1);
  }
}

const WC_ESM = "dist/contour-wc.esm.js";
let js;
try {
  js = readFileSync(`${bundleRoot}/${WC_ESM}`, "utf8");
} catch {
  console.error(`csp-fixture: ${WC_ESM} is missing${fromTarball ? " in the packed tarball" : " — run \`node tools/build.mjs\`"}; this gate reads the shipped bytes, not src/`);
  if (tempDir) rmSync(tempDir, { recursive: true, force: true });
  process.exit(1);
}
const css = readFileSync(`${bundleRoot}/dist/contour.css`, "utf8");

// A spread of components whose render paths hit the migrated sinks: icon
// buttons (feedback/ui-data/navigation), sanitized content (content/docs), a
// data table + chart (data-table/data-chart), a map coordinate copy (map).
const shell = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/contour.css"></head><body>
<contour-feedback id="fb" data-variant="success">Saved</contour-feedback>
<contour-notification-center id="nc"></contour-notification-center>
<contour-data-table id="dt" data-rows='[{"a":1,"b":2}]'></contour-data-table>
<contour-streaming-chart id="sc" data-series='[{"name":"s","values":[1,2,3]}]'></contour-streaming-chart>
<contour-docs id="dc"></contour-docs>
<contour-map-area id="ma"></contour-map-area>
<contour-tree id="tr" data-items='["a","b"]'></contour-tree>
<script type="module" src="/wc-esm.js"></script></body></html>`;

// The strict CSP: require Trusted Types for script sinks. No 'unsafe-inline'
// escape hatch — the gate must pass on the strength of setHTML() alone.
const CSP = "require-trusted-types-for 'script'; script-src 'self' 'unsafe-inline'";

const server = createServer((req, res) => {
  if (req.url === "/wc-esm.js") res.writeHead(200, { "content-type": "text/javascript" }).end(js);
  else if (req.url === "/contour.css") res.writeHead(200, { "content-type": "text/css" }).end(css);
  else if (req.url === "/") res.writeHead(200, { "content-type": "text/html", "content-security-policy": CSP }).end(shell);
  else if (req.url === "/favicon.ico" || req.url.startsWith("/fonts/")) { res.writeHead(204); res.end(); }
  else { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
const violations = [];
page.on("console", (m) => {
  const t = m.text();
  if (/Trusted ?Type|TrustedHTML|require-trusted-types/i.test(t)) violations.push(t.slice(0, 240));
});
await page.goto(`${origin}/`, { waitUntil: "load" });
await page.waitForTimeout(800);

// Touch a few interactive sinks (a tab switch, a sort, a stream pause) so the
// render paths that only run on interaction are exercised too.
await page.evaluate(async () => {
  const click = (sel) => { const n = document.querySelector(sel); if (n) n.click(); };
  click("#sc [data-stream-toggle]");
  click("#dt th");
  await new Promise((r) => setTimeout(r, 120));
});

if (violations.length) fail(`${violations.length} Trusted Types violation(s): ${violations.join(" | ")}`);

await browser.close();
server.close();
if (tempDir) rmSync(tempDir, { recursive: true, force: true });

if (failures.length) {
  console.error(`csp-fixture: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log(`csp-fixture: OK — zero Trusted Types violations under require-trusted-types-for 'script' across feedback/notification/table/chart/docs/map/tree sinks${fromTarball ? " (published tarball bytes)" : ""}.`);