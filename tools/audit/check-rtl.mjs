#!/usr/bin/env node
/**
 * CDS-031: Browser RTL audit.
 *
 * Loads each shipped page with `dir="rtl"` on the root element and checks for
 * horizontal overflow at the published viewport widths, in both themes.
 * Mirrors check-reflow.mjs but adds the direction axis.
 *
 * Every (page, view, direction, theme) combination is an independent measurement
 * in its own browser context, so they run through a bounded pool rather than one
 * at a time. The assertions are unchanged — the same 48 measurements, each on a
 * fresh context — only the scheduling is concurrent. CHECK_RTL_JOBS overrides the
 * pool width (default min(8, availableParallelism())).
 *
 * Run: node tools/audit/check-rtl.mjs
 */

import { chromium } from "./lib/browser.mjs";
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const PORT = Number(process.env.CONTOUR_PORT || 8913);
const PAGES = ["index.html", "templates/landing.html", "templates/documentation.html", "templates/dashboard.html"];
const THEMES = ["light", "dark"];
const DIRECTIONS = ["ltr", "rtl"];
const VIEWS = [
  { label: "1280px", width: 1280, contract: true },
  { label: "640px@200%", width: 640, contract: true },
  { label: "390px", width: 390, contract: true },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MEASURE = () => {
  const de = document.documentElement;
  const vw = de.clientWidth;
  const wide = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (!r.width) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    // In RTL, overflow can extend to the left (negative left) or right.
    // Check both: right edge beyond viewport, or left edge negative.
    if (r.right <= vw + 1.5 && r.left >= -1.5) continue;
    const who = el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/)[0] : "");
    const sec = (el.closest("section[id]") || {}).id || "";
    wide.push({ who, sec, right: Math.round(r.right), left: Math.round(r.left) });
  }
  wide.sort((a, b) => b.right - a.right);
  return {
    overflow: de.scrollWidth - vw,
    scrollW: de.scrollWidth,
    clientW: vw,
    wide: wide.slice(0, 10),
    mask: getComputedStyle(document.body).overflowX,
    dir: document.documentElement.dir,
  };
};

const server = spawn("python3", ["-m", "http.server", String(PORT), "-d", ROOT], { stdio: "ignore" });
let served = false;
for (let i = 0; i < 40 && !served; i++) {
  await sleep(150);
  try { served = (await fetch(`http://127.0.0.1:${PORT}/${PAGES[0]}`)).ok; } catch { /* not up yet */ }
}
if (!served) {
  server.kill("SIGTERM");
  console.error("check-rtl: no same-origin server on port " + PORT + " — a failure, not a skip.");
  process.exit(1);
}

// Flatten every (page, view, direction, theme) combination into one task list.
const tasks = [];
for (const page_path of PAGES)
  for (const view of VIEWS)
    for (const dir of DIRECTIONS)
      for (const theme of THEMES) tasks.push({ page_path, view, dir, theme });

const failures = [];
const proofs = [];
const results = new Array(tasks.length);
const jobs = Math.max(1, Number(process.env.CHECK_RTL_JOBS) || Math.min(8, availableParallelism?.() ?? 1));
const browser = await chromium.launch();
try {
  let ti = 0;
  await Promise.all(
    Array.from({ length: Math.min(jobs, tasks.length) }, async () => {
      for (;;) {
        const k = ti;
        ti += 1;
        if (k >= tasks.length) return;
        const t = tasks[k];
        const ctx = await browser.newContext({ viewport: { width: t.view.width, height: 844 }, hasTouch: true });
        const page = await ctx.newPage();
        await page.goto(`http://127.0.0.1:${PORT}/${t.page_path}`, { waitUntil: "load", timeout: 60000 });
        // Set direction and theme
        await page.addScriptTag({ content: `
          (()=>{
            document.documentElement.dir = ${JSON.stringify(t.dir)};
            const m = document.querySelector('meta[name="color-scheme"]');
            if (m) m.setAttribute('content', ${JSON.stringify(t.theme)});
          })()
        `});
        // Let layout settle before measuring. A dir flip at the instant of
        // load leaves pseudo-element inline insets mid-recalc: measured on
        // 2026-11-22, the band ::before transiently reported the LTR mapping
        // (278px of phantom overflow) while a native RTL load and a settled
        // flip both measured clean. The contract is the rendered page, so the
        // gate waits two frames plus a beat — the same discipline
        // check-reflow uses — instead of photographing the recalc.
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        await sleep(150);
        results[k] = { label: `${t.page_path} ${t.view.label} ${t.theme} dir=${t.dir}`, result: await page.evaluate(MEASURE) };
        await ctx.close();
      }
    }),
  );
} finally {
  await browser.close();
  server.kill("SIGTERM");
}

const compared = results.length;
for (const { label, result } of results) {
  if (result.overflow > 0) {
    failures.push(`${label}: scrollWidth ${result.scrollW} > clientWidth ${result.clientW} (overflow ${result.overflow}px), mask=${result.mask}`);
    for (const w of result.wide) {
      failures.push(`  wide: ${w.who} (sec=${w.sec}) right=${w.right} left=${w.left}`);
    }
  } else {
    proofs.push(`${label}: no overflow (scrollW=${result.scrollW}, clientW=${result.clientW}, mask=${result.mask})`);
  }
}

console.log(`check-rtl: ${compared} measurements (${PAGES.length} pages x ${VIEWS.length} views x ${THEMES.length} themes x ${DIRECTIONS.length} directions)`);
for (const p of proofs) console.log(`  OK   ${p}`);
if (failures.length) {
  for (const f of failures) console.log(`  FAIL ${f}`);
  console.log(`check-rtl: ${failures.length} failure(s) — RTL reflow breach`);
  process.exit(1);
}
console.log("check-rtl: no horizontal overflow in LTR or RTL at any published width, both themes. OK");