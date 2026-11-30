#!/usr/bin/env node
/**
 * Run a Lighthouse audit against the guide (index.html) across themes and
 * devices.
 *
 * The guide is a static page at the repository root that links `src/css/ds.css`
 * and `assets/`, so it cannot be opened over `file://` — Lighthouse drives a
 * real browser over HTTP. This harness serves the repository root on loopback,
 * rewrites the `<meta name="color-scheme">` content per theme so the audit is
 * deterministic (the page otherwise follows the OS), and runs Lighthouse once
 * per theme × device combination:
 *
 *   themes:  light, dark
 *   devices: desktop (--preset=desktop), mobile (Lighthouse default)
 *
 * Four runs total. Each writes its own JSON report; the script prints every
 * category score and exits non-zero when any category in any run falls below
 * the passing threshold (default 0.9, override with LIGHTHOUSE_PASS).
 *
 * Usage:
 *   node tools/lighthouse-guide.mjs [url-path] [out-dir]
 *
 * Arguments:
 *   url-path  Path under the served root to audit (default: /index.html).
 *   out-dir   Directory for the per-run JSON reports
 *             (default: tmp/lighthouse).
 *
 * Extra flags after the two positional arguments are forwarded to every
 * Lighthouse invocation, e.g.:
 *   node tools/lighthouse-guide.mjs /index.html tmp/lighthouse \
 *     --only-categories=performance,accessibility,best-practices,seo
 *
 * Lighthouse is resolved through `npx`, so a clean checkout needs no global
 * install; the first run fetches it.
 */

import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const ROOT = process.cwd();
const [, , pathArg = "/index.html", outArg = "tmp/lighthouse", ...forwarded] = process.argv;
const OUT_DIR = resolve(ROOT, outArg);
const PASS = Number(process.env.LIGHTHOUSE_PASS ?? "0.9");

const THEMES = ["light", "dark"];
const DEVICES = [
  { id: "desktop", preset: "--preset=desktop" },
  { id: "mobile", preset: null },
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".map": "application/json",
  ".ico": "image/x-icon",
};

if (!existsSync(join(ROOT, "index.html"))) {
  console.error("lighthouse-guide: index.html is missing at the repository root — nothing to audit.");
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });

/**
 * Serve the repository root, rewriting the color-scheme meta on index.html so a
 * run is pinned to one theme instead of following the OS. The rewrite is a
 * single targeted string replacement; every other byte is served verbatim, so
 * relative asset paths keep resolving against the root.
 */
function serveRoot() {
  const server = createServer((req, res) => {
    const raw = decodeURIComponent((req.url || "/").split("?")[0]);
    let file = join(ROOT, raw === "/" ? "index.html" : raw);
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    try {
      if (statSync(file).isDirectory()) file = join(file, "index.html");
    } catch {
      res.writeHead(404); res.end(); return;
    }
    try {
      let body = readFileSync(file);
      if (extname(file) === ".html" && req.url?.includes("theme=")) {
        const theme = new URL(req.url, "http://x").searchParams.get("theme");
        if (theme === "light" || theme === "dark") {
          body = Buffer.from(
            body.toString("utf-8").replace(
              /(<meta\s+name="color-scheme"\s+content=")[^"]*(")/,
              `$1${theme}$2`,
            ),
          );
        }
      }
      res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404); res.end();
    }
  });
  return new Promise((resolveServer, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () =>
      resolveServer({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => server.close(r)) }),
    );
  });
}

function runLighthouse(url, outPath, preset) {
  const args = [
    "lighthouse",
    url,
    "--output=json",
    `--output-path=${outPath}`,
    "--chrome-flags=--headless --no-sandbox --disable-gpu",
    ...(preset ? [preset] : []),
    ...forwarded,
  ];
  const child = spawn("npx", args, { stdio: "inherit", env: process.env });
  return new Promise((resolveExit) =>
    child.on("exit", (c, signal) => resolveExit(c == null ? (signal ? 1 : 0) : c)),
  );
}

const server = await serveRoot();
console.log(`lighthouse-guide: serving ${ROOT} at ${server.url}`);

let failed = false;
const summary = [];

try {
  for (const theme of THEMES) {
    for (const device of DEVICES) {
      const url = `${server.url}${pathArg.startsWith("/") ? "" : "/"}${pathArg}?theme=${theme}`;
      const outPath = join(OUT_DIR, `guide-${theme}-${device.id}.json`);
      console.log(`\nlighthouse-guide: auditing ${theme} / ${device.id} → ${url}`);
      const code = await runLighthouse(url, outPath, device.preset);
      if (code !== 0) {
        console.error(`lighthouse-guide: Lighthouse exited ${code} for ${theme}/${device.id}.`);
        failed = true;
        continue;
      }
      const report = JSON.parse(readFileSync(outPath, "utf-8"));
      const scores = Object.entries(report.categories ?? {}).map(([id, c]) => ({ id, score: c.score ?? 1 }));
      for (const s of scores) {
        console.log(`  ${s.id.padEnd(16)} ${(s.score * 100).toFixed(0)}/100`);
        summary.push({ run: `${theme}/${device.id}`, id: s.id, score: s.score });
        if (s.score < PASS) failed = true;
      }
    }
  }
} finally {
  await server.close();
}

console.log(`\nlighthouse-guide: reports written to ${outArg}/`);
const failing = summary.filter((s) => s.score < PASS);
if (failing.length) {
  console.error(
    `lighthouse-guide: FAIL — ${failing.length} score(s) below ${(PASS * 100).toFixed(0)}:`,
  );
  for (const f of failing) console.error(`  ${f.run}  ${f.id}  ${(f.score * 100).toFixed(0)}/100`);
  process.exit(1);
}
if (failed) process.exit(1);
console.log("lighthouse-guide: OK — every category in every theme/device run at or above the passing threshold.");