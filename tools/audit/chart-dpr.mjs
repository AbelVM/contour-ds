#!/usr/bin/env node
/**
 * R34-37 / R34-P15: chart off-screen / DPR / resize test.
 *
 * A chart that renders once is not a chart that survives the page. This gate
 * mounts the five chart surfaces — `contour-chart`, `contour-donut`,
 * `contour-sparkline`, `contour-gauge`, `contour-contour-plot` — in the shipped
 * `dist/contour.min.css` + `dist/contour-wc.min.js` and proves each one:
 *
 *   1. renders a real drawable mark (not an empty shell);
 *   2. survives a resize to a 390 px viewport with no horizontal page overflow;
 *   3. survives a device-pixel-ratio change (1 → 2) and still draws;
 *   4. survives a scroll off-screen and back without blanking.
 *
 * The charts are SVG (viewBox), so DPR is vector-handled; the DPR arm proves the
 * box does not collapse and the marks persist, which is the failure a canvas
 * chart would show as a blank backing store. Lab, headless Chromium. Exits (not
 * skips) when no browser driver is found.
 */

import { readFileSync } from "node:fs";
import { chromium } from "./lib/browser.mjs";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const css = readFileSync(`${ROOT}/dist/contour.min.css`, "utf8");
const wc = readFileSync(`${ROOT}/dist/contour-wc.min.js`, "utf8");

let failures = 0;
let checks = 0;
const ok = (m) => {
  checks += 1;
  console.log(`  OK   ${m}`);
};
const fail = (m) => {
  failures += 1;
  checks += 1;
  console.log(`  FAIL ${m}`);
};

const TAGS = ["contour-chart", "contour-donut", "contour-sparkline", "contour-gauge", "contour-contour-plot"];

const pageHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<style>${css}</style>
<style>
  html, body { margin: 0; padding: 0; }
  #host > * { display: block; inline-size: 100%; margin-block-end: 1rem; }
</style></head><body><div id="host"></div></body></html>`;

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: "light", reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.setContent(pageHtml, { waitUntil: "load" });
  await page.addScriptTag({ content: wc });
  await page.waitForFunction(
    () => customElements.get("contour-chart") && customElements.get("contour-contour-plot") && customElements.get("contour-donut"),
    null,
    { timeout: 15000 },
  );

  await page.evaluate(() => {
    const grid = JSON.stringify([[0.2, 0.5, 0.8], [0.3, 0.6, 0.9], [0.4, 0.7, 1.0]]);
    const series = JSON.stringify([{ name: "Volume", values: [12, 18, 15, 23, 28] }]);
    const axis = JSON.stringify({ x: ["Mon", "Tue", "Wed", "Thu", "Fri"] });
    const donut = JSON.stringify([{ label: "Open", value: 64 }, { label: "Review", value: 36 }]);
    const points = JSON.stringify([1, 3, 2, 5, 4]);
    document.getElementById("host").innerHTML = `
      <contour-chart series='${series}' axis='${axis}' data-table="true"></contour-chart>
      <contour-donut items='${donut}' label="Share"></contour-donut>
      <contour-sparkline points='${points}' aria-label="Trend"></contour-sparkline>
      <contour-gauge value="42" max="100" heading="Coverage" unit="%"></contour-gauge>
      <contour-contour-plot values='${grid}' label="Field"></contour-contour-plot>`;
  });
  await page.waitForTimeout(400);

  // Count drawable marks per tag: an SVG mark, or a canvas (1). Zero means the
  // element mounted but drew nothing — the blank-shell failure.
  const marks = (tag) =>
    page.evaluate((t) => {
      const el = document.querySelector(t);
      if (!el) return { present: false, w: 0, drawable: 0 };
      const svg = el.querySelector("svg");
      const canvas = el.querySelector("canvas");
      const drawable = svg
        ? svg.querySelectorAll("path,rect,circle,line,polyline,polygon,polyline,text").length
        : canvas
          ? 1
          : 0;
      return { present: true, w: el.offsetWidth, drawable };
    }, tag);

  console.log(`R34-37: chart off-screen / DPR / resize (${TAGS.length} surfaces, headless Chromium)`);

  // 1. Each chart renders a real mark.
  for (const tag of TAGS) {
    const m = await marks(tag);
    if (!m.present) fail(`${tag}: not mounted`);
    else if (m.w <= 0) fail(`${tag}: zero-width box`);
    else if (m.drawable <= 0) fail(`${tag}: mounted but drew no mark (blank shell)`);
    else ok(`${tag}: renders ${m.drawable} mark(s) in a ${m.w}px box`);
  }

  // 2. Resize to 390 px — no horizontal overflow, charts still draw.
  await page.setViewportSize({ width: 390, height: 800 });
  await page.waitForTimeout(300);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 0) fail(`resize 390: horizontal overflow of ${overflow}px`);
  else ok("resize 390: no horizontal page overflow");
  let blank = 0;
  for (const tag of TAGS) if ((await marks(tag)).drawable <= 0) blank += 1;
  if (blank) fail(`resize 390: ${blank} chart(s) went blank`);
  else ok("resize 390: all charts still draw");

  // 3. Device-pixel-ratio change 1 → 2 — charts still draw.
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 800, deviceScaleFactor: 2, mobile: false });
  await page.waitForTimeout(300);
  const dpr = await page.evaluate(() => window.devicePixelRatio);
  if (dpr < 2) fail(`DPR override did not apply (devicePixelRatio=${dpr})`);
  else ok(`DPR override applied (devicePixelRatio=${dpr})`);
  blank = 0;
  for (const tag of TAGS) if ((await marks(tag)).drawable <= 0) blank += 1;
  if (blank) fail(`DPR 2: ${blank} chart(s) went blank`);
  else ok("DPR 2: all charts still draw");
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  await cdp.detach();

  // 4. Off-screen round-trip — charts still draw when scrolled back.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => {
    document.getElementById("host").style.marginBlockEnd = "4000px";
    window.scrollTo(0, 3000);
  });
  await page.waitForTimeout(200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  blank = 0;
  for (const tag of TAGS) if ((await marks(tag)).drawable <= 0) blank += 1;
  if (blank) fail(`off-screen round-trip: ${blank} chart(s) blanked`);
  else ok("off-screen round-trip: all charts still draw");

  await context.close();
} finally {
  await browser.close();
}

console.log(`\nchart-dpr: ${checks - failures}/${checks} checks passed`);
if (failures) {
  console.log(`FAIL chart-dpr: ${failures} check(s) failed`);
  process.exit(1);
}
console.log("OK   chart-dpr: charts survive resize, DPR change and off-screen round-trip");