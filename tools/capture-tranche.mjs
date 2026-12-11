#!/usr/bin/env node
/**
 * Bounded tranche baseline capture (R36-020 tranche 4).
 *
 * The full check-visual capture hangs on at least one story in this
 * environment (no writes for 15+ minutes). This script captures only the
 * tranche-4 story IDs, each with a hard per-story timeout; a story that
 * times out is reported and skipped, never silently passed. Existing
 * baselines are untouched — new PNGs merge into tests/visual/baseline/.
 *
 * Usage: node tools/capture-tranche.mjs <storyId> [<storyId>…]
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "./audit/lib/browser.mjs";
import { serveStatic } from "./lib/static-server.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "tests/visual/baseline");
const ids = process.argv.slice(2);
if (!ids.length) { console.error("usage: capture-tranche.mjs <storyId>…"); process.exit(1); }

mkdirSync(OUT, { recursive: true });
const server = await serveStatic(join(ROOT, "storybook"));
const browser = await chromium.launch({ headless: true });
let ok = 0;
const failed = [];
for (const theme of ["light", "dark"]) {
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 900 },
      colorScheme: theme,
      reducedMotion: "reduce",
    });
    for (const story of ids) {
      const page = await ctx.newPage();
      const url = `${server.url}/iframe.html?id=${story}&viewMode=story&globals=theme:${theme}`;
      const out = join(OUT, `${story}--${theme}--${width}.png`);
      try {
        await Promise.race([
          (async () => {
            await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });
            await page.waitForFunction(
              () => (document.getElementById("storybook-root")?.childElementCount || 0) > 0,
              null, { timeout: 10000 },
            );
            // R38-H: freeze animations/transitions exactly as check-visual
            // does, or tranche baselines capture mid-animation states the
            // verify pass (frozen) can never reproduce — animated stories
            // (catalog, chartworker) then differ on every run.
            await page.addStyleTag({
              content: "*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }",
            });
            try { await page.evaluate(() => document.fonts?.ready); } catch {}
            await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
            await page.waitForTimeout(600);
            await page.screenshot({ path: out });
          })(),
          new Promise((_, rej) => setTimeout(() => rej(new Error("hard timeout 35s")), 35000)),
        ]);
        ok++;
      } catch (e) {
        failed.push(`${story} ${theme} ${width}: ${String(e.message).split("\n")[0]}`);
      }
      await page.close().catch(() => {});
    }
    await ctx.close();
  }
}
await browser.close();
await server.close();
console.log(`capture-tranche: ${ok} captured, ${failed.length} failed`);
for (const f of failed) console.log(`  FAIL ${f}`);
process.exit(failed.length ? 1 : 0);
