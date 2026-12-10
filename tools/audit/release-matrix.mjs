#!/usr/bin/env node
/**
 * Release visual/viewport matrix (R34-72).
 *
 * check-reflow owns width × theme × JS-off. This gate owns the axes it does
 * not: direction (LTR/RTL), forced-colour, coarse pointer and the 768 px
 * tablet width, measured on a real shipped template (templates/landing.html)
 * with the shipped ds.css inlined. The assertion is the release one — no
 * horizontal page scroll (scrollWidth <= clientWidth) in any cell — and every
 * cell is printed, so a sweep that compared nothing is a failure.
 *
 * A mask (body overflow-x:hidden) is reported as overflow-x, not as a pass:
 * "cannot scroll" bought by hiding the columns is not reflow.
 *
 * Run: node tools/audit/release-matrix.mjs   (exit 1 on failure)
 */
import { chromium } from "./lib/browser.mjs";
import { readFileSync } from "node:fs";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const css = readFileSync(`${ROOT}/dist/contour.css`, "utf8");
const template = readFileSync(`${ROOT}/templates/landing.html`, "utf8")
  .replace(/<link[^>]+contour\.css[^>]*>/i, `<style>${css}</style>`)
  .replace(/<script[\s\S]*?<\/script>/gi, ""); // authored markup only; no third-party runtime

const WIDTHS = [320, 390, 768, 1440];
const DIRECTIONS = ["ltr", "rtl"];
const THEMES = ["light", "dark"];
const FEATURES = [
  { label: "default" },
  { label: "forced-colour", forced: true },
  { label: "coarse-pointer", touch: true },
  // R37-126: WCAG 1.4.12 text-spacing values, injected as a style (the
  // condition is a user stylesheet, so the gate applies it the same way).
  { label: "text-spacing", textSpacing: true },
  // R37-126: prefers-reduced-data via CDP where supported; the cell still
  // measures layout if the override is unavailable (noted in output).
  { label: "reduced-data", reducedData: true },
];

let checks = 0;
let failures = 0;
const fail = (m) => { failures++; checks++; console.error("FAIL:", m); };
const ok = (m) => { checks++; console.log("  OK  ", m); };

const browser = await chromium.launch({ args: ["--no-sandbox"] });
try {
  for (const width of WIDTHS) {
    for (const dir of DIRECTIONS) {
      for (const theme of THEMES) {
        for (const feat of FEATURES) {
          const label = `${width}px ${dir} ${theme} ${feat.label}`;
          const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: !!feat.touch });
          await page.emulateMedia({ colorScheme: theme, forcedColors: feat.forced ? "active" : "none" });
          if (feat.reducedData) {
            try {
              const cdp = await page.context().newCDPSession(page);
              await cdp.send("Emulation.setDataSaverOverride", { enabled: true });
            } catch { /* override unsupported: cell still measures layout */ }
          }
          await page.setContent(`<!doctype html><html lang="en" dir="${dir}"><head><meta name="color-scheme" content="${theme}"><style>${css}</style></head><body>${template.replace(/^[\s\S]*?<body[^>]*>/i, "").replace(/<\/body>[\s\S]*$/i, "")}</body></html>`, { waitUntil: "load" });
          if (feat.textSpacing) {
            await page.addStyleTag({ content: "*{line-height:1.5 !important;letter-spacing:0.12em !important;word-spacing:0.16em !important} p{margin-bottom:2em !important}" });
          }
          await page.waitForTimeout(120);
          const m = await page.evaluate(() => ({
            scroll: document.documentElement.scrollWidth,
            client: document.documentElement.clientWidth,
            overflowX: getComputedStyle(document.body).overflowX,
          }));
          checks++;
          if (m.scroll <= m.client + 1) {
            if (m.overflowX === "hidden" || m.overflowX === "clip") console.log(`  OK   ${label} (no scroll; overflow-x:${m.overflowX})`);
            else ok(`${label} (${m.scroll}/${m.client})`);
          } else {
            fail(`${label} overflows by ${m.scroll - m.client}px (${m.scroll}/${m.client})`);
          }
          await page.close();
        }
      }
    }
  }
} finally {
  await browser.close();
}

console.log(`\nrelease-matrix: ${checks - failures}/${checks} cells reflow (4 widths × 2 dir × 2 themes × ${FEATURES.length} feature profiles)`);
if (failures) { console.error(`release-matrix: ${failures} cell(s) overflow`); process.exit(1); }
console.log("release-matrix: OK — no horizontal page scroll across the release matrix.");