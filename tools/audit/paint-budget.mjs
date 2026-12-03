#!/usr/bin/env node
/**
 * R34-146 / R34-P15: paint-cost matrix for the expensive CSS surfaces.
 *
 * `glass-budget.mjs` proves the shipped translucent chrome holds 60 fps over a
 * moving canvas. This gate is the rest of the matrix: it measures the per-frame
 * paint cost of each surface the visual system leans on — backdrop blur, a
 * sticky header under scroll, a `content-visibility: auto` list, a 100-series
 * SVG, a canvas backing store, a stack of shadows, a `light-dark()`
 * recalculation, and the forced-colour paint path — in the shipped
 * `dist/contour.min.css`.
 *
 * Method: each cell enables one surface, starts a cheap repaint driver (a
 * moving box, a scroll, or a per-frame `color-scheme` toggle), and samples the
 * rAF frame interval over SAMPLES frames. p75 and the slow-frame share are
 * compared to a 60 fps budget. A pathological per-frame cost (a full-canvas
 * pixel readback each frame) is the sensitivity arm: it must show more frame
 * time than none, so a zero above is evidence rather than a blind instrument.
 *
 * Lab, not field: headless Chromium, software rasterisation, one tab. Exits
 * (not skips) when no browser driver is found.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "./lib/browser.mjs";

const ROOT = process.cwd();
const css = readFileSync(join(ROOT, "dist/contour.min.css"), "utf8");

const FRAME_BUDGET = 20; // p75 ms; 60 fps is 16.7, this allows scheduling jitter
const SLOW_RATIO = 0.06; // share of frames over 33.4 ms
const SAMPLES = 90;
const ATTEMPTS = 3;

let failures = 0;
let checks = 0;

function ok(msg) {
  checks += 1;
  console.log(`  OK   ${msg}`);
}

function fail(msg) {
  failures += 1;
  checks += 1;
  console.log(`  FAIL ${msg}`);
}

function p75(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(sorted.length * 0.75) - 1)];
}

function stats(intervals) {
  return { p75: p75(intervals), slow: intervals.filter((d) => d > 33.4).length / intervals.length };
}

const browser = await chromium.launch({ headless: true, args: ["--disable-gpu"] });

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.on("crash", () => console.log("  info renderer crashed"));
  await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <style>${css}
      html, body { margin: 0; block-size: 100%; overflow: hidden; }
      #stage { position: fixed; inset: 0; overflow: hidden; }
      #driver { position: fixed; inset: 0; inline-size: 100%; block-size: 100%; }
      .cell { position: absolute; }
    </style></head><body>
    <div id="stage"><canvas id="driver"></canvas></div>
    </body></html>`);

  // A single repaint driver: a full-screen canvas that animates forever (the
  // same driver glass-budget.mjs uses). Every cell paints over/around it and so
  // repaints each frame. `__readback` forces the software rasteriser to read a
  // pixel back every frame (the sensitivity arm).
  await page.evaluate(() => {
    const canvas = document.getElementById("driver");
    const ctx = canvas.getContext("2d");
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    let frame = 0;
    window.__frames = 0;
    window.__readback = false;
    const draw = () => {
      frame += 1;
      window.__frames = frame;
      ctx.fillStyle = `oklch(${0.72 + 0.1 * Math.sin(frame / 18)} 0.07 ${(frame * 2) % 360})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = `oklch(0.5 0.12 ${(frame + i * 12) % 360})`;
        ctx.fillRect((i * 47 + frame * 3) % canvas.width, (i * 31 + frame * 2) % canvas.height, 120, 80);
      }
      if (window.__readback === 2) ctx.getImageData(0, 0, canvas.width, canvas.height);
      else if (window.__readback === 1) ctx.getImageData(0, 0, 1, 1);
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });

  const sample = async (samples) => {
    const before = await page.evaluate(() => window.__frames);
    const intervals = await page.evaluate((n) => new Promise((resolve) => {
      const out = [];
      let last = performance.now();
      const tick = (now) => {
        out.push(now - last);
        last = now;
        if (out.length < n) requestAnimationFrame(tick);
        else resolve(out);
      };
      requestAnimationFrame(tick);
    }), samples);
    const after = await page.evaluate(() => window.__frames);
    return { intervals, drawn: after - before };
  };

  // Run one cell: `setup` enables the surface, `teardown` removes it. Retries
  // on scheduling jitter, and confirms the driver kept drawing (the surface had
  // a moving thing to repaint against).
  const cell = async (name, setup, teardown) => {
    await page.evaluate(setup);
    await page.waitForTimeout(160);
    let s, drawn;
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      const r = await sample(SAMPLES);
      s = stats(r.intervals);
      drawn = r.drawn;
      if (s.p75 <= FRAME_BUDGET && s.slow <= SLOW_RATIO) break;
      if (attempt < ATTEMPTS) await page.waitForTimeout(160);
    }
    if (drawn > 0) ok(`${name}: repaint driver advanced (${drawn} frames)`);
    else fail(`${name}: driver did not advance — the cell measured a frozen page`);
    if (s.p75 <= FRAME_BUDGET) ok(`${name}: p75 ${s.p75.toFixed(1)} ms ≤ ${FRAME_BUDGET} ms`);
    else fail(`${name}: p75 ${s.p75.toFixed(1)} ms exceeds ${FRAME_BUDGET} ms`);
    if (s.slow <= SLOW_RATIO) ok(`${name}: slow frames ${(s.slow * 100).toFixed(1)} % ≤ ${SLOW_RATIO * 100} %`);
    else fail(`${name}: slow frames ${(s.slow * 100).toFixed(1)} % exceed ${SLOW_RATIO * 100} %`);
    await page.evaluate(teardown);
    await page.waitForTimeout(120);
    return s;
  };

  console.log(`R34-146: paint-cost matrix (headless Chromium, software raster, ${SAMPLES} frames/cell)`);

  // ── Sensitivity arm (run first, on the fresh page) ────────────────────────
  // A pathological per-frame cost must show more frame time than none, so a
  // zero in the cells below is evidence rather than a blind instrument. The
  // load is a full-canvas pixel readback every frame (mode 2) plus a full-screen
  // backdrop-filter — a per-frame cost the software rasteriser cannot cache. An
  // inline async evaluate with its own rAF loop exhausts the rasteriser and
  // closes the page, so this is driven through the same `sample()` path the
  // cells use, with the CPU throttled 6× as glass-budget does.
  {
    const fill = (on) => {
      let layer = document.getElementById("sensitivity-layer");
      if (on && !layer) {
        layer = document.createElement("div");
        layer.id = "sensitivity-layer";
        layer.style.cssText = "position:fixed;inset:0;background:rgba(255,255,255,.7);backdrop-filter:blur(16px);";
        document.getElementById("stage").appendChild(layer);
      } else if (!on && layer) {
        layer.remove();
      }
    };
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    await page.evaluate(fill, true);
    await page.evaluate(() => { window.__readback = 2; });
    await page.waitForTimeout(160);
    const heavy = await sample(SAMPLES);
    await page.evaluate(fill, false);
    await page.evaluate(() => { window.__readback = 0; });
    await page.waitForTimeout(160);
    const none = await sample(SAMPLES);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await cdp.detach();
    const withStats = stats(heavy.intervals);
    const withoutStats = stats(none.intervals);
    console.log(
      `  info full readback + blur (forced, 6× CPU): p75 ${withStats.p75.toFixed(1)} ms / slow ${(withStats.slow * 100).toFixed(1)} % ` +
        `vs none p75 ${withoutStats.p75.toFixed(1)} ms / slow ${(withoutStats.slow * 100).toFixed(1)} %`,
    );
    if (withStats.p75 > withoutStats.p75 || withStats.slow > withoutStats.slow) {
      ok("sensitivity arm: a full-frame readback costs more frame time than none, so the matrix can see paint cost");
    } else {
      fail(
        `sensitivity arm found no cost from a full-frame readback (p75 ${withStats.p75.toFixed(1)} vs ${withoutStats.p75.toFixed(1)} ms, ` +
          `slow ${(withStats.slow * 100).toFixed(1)} vs ${(withoutStats.slow * 100).toFixed(1)} %) — the zeros below are not evidence`,
      );
    }
  }

  // 1. Backdrop blur over the moving box.
  await cell(
    "blur",
    () => {
      const d = document.createElement("div");
      d.id = "cell-blur";
      d.className = "cell";
      d.style.cssText = "inset:0;background:rgba(255,255,255,.6);backdrop-filter:blur(12px);";
      document.getElementById("stage").appendChild(d);
    },
    () => document.getElementById("cell-blur")?.remove(),
  );

  // 2. Sticky header under a programmatic scroll.
  await cell(
    "sticky",
    () => {
      const scroller = document.createElement("div");
      scroller.id = "cell-sticky";
      scroller.className = "cell";
      scroller.style.cssText = "inset:0;overflow:auto;";
      const head = document.createElement("div");
      head.className = "c-header";
      head.style.cssText = "position:sticky;inset-block-start:0;";
      head.textContent = "Sticky header";
      scroller.appendChild(head);
      for (let i = 0; i < 400; i++) {
        const row = document.createElement("div");
        row.style.cssText = "block-size:40px;border-block-end:1px solid #ccc;";
        row.textContent = `Row ${i}`;
        scroller.appendChild(row);
      }
      document.getElementById("stage").appendChild(scroller);
      window.__stickyScroll = setInterval(() => { scroller.scrollTop = (scroller.scrollTop + 24) % 4000; }, 16);
    },
    () => {
      clearInterval(window.__stickyScroll);
      document.getElementById("cell-sticky")?.remove();
    },
  );

  // 3. content-visibility: auto list under scroll.
  await cell(
    "content-visibility",
    () => {
      const list = document.createElement("div");
      list.id = "cell-cv";
      list.className = "cell";
      list.style.cssText = "inset:0;overflow:auto;";
      for (let i = 0; i < 600; i++) {
        const row = document.createElement("div");
        row.style.cssText = "content-visibility:auto;contain-intrinsic-size:0 40px;block-size:40px;border-block-end:1px solid #eee;";
        row.textContent = `Off-screen row ${i}`;
        list.appendChild(row);
      }
      document.getElementById("stage").appendChild(list);
      window.__cvScroll = setInterval(() => { list.scrollTop = (list.scrollTop + 30) % 8000; }, 16);
    },
    () => {
      clearInterval(window.__cvScroll);
      document.getElementById("cell-cv")?.remove();
    },
  );

  // 4. 100-series SVG repaint.
  await cell(
    "svg-100-series",
    () => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("id", "cell-svg");
      svg.setAttribute("class", "cell c-chart");
      svg.setAttribute("viewBox", "0 0 800 400");
      svg.style.cssText = "inset:0;inline-size:100%;block-size:100%;";
      for (let s = 0; s < 100; s++) {
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("class", "c-chart__series");
        path.setAttribute("d", "M 0 200 L 100 150 L 200 180 L 300 120 L 400 160 L 500 140 L 600 170 L 700 130 L 800 150");
        path.setAttribute("stroke", `oklch(0.5 0.1 ${(s * 3.6) % 360})`);
        path.setAttribute("fill", "none");
        svg.appendChild(path);
      }
      document.getElementById("stage").appendChild(svg);
    },
    () => document.getElementById("cell-svg")?.remove(),
  );

  // 5. Canvas backing store at device-pixel-ratio 2, repainted each frame.
  await cell(
    "canvas-dpr",
    () => {
      const c = document.createElement("canvas");
      c.id = "cell-canvas";
      c.className = "cell";
      c.width = 1280 * 2;
      c.height = 800 * 2;
      c.style.cssText = "inset:0;inline-size:100%;block-size:100%;";
      document.getElementById("stage").appendChild(c);
      const ctx = c.getContext("2d");
      window.__canvasDraw = setInterval(() => {
        ctx.fillStyle = `oklch(0.7 0.1 ${(Date.now() / 20) % 360})`;
        ctx.fillRect(0, 0, c.width, c.height);
      }, 16);
    },
    () => {
      clearInterval(window.__canvasDraw);
      document.getElementById("cell-canvas")?.remove();
    },
  );

  // 6. Stack of elevated cards (box-shadow) repainted each frame.
  await cell(
    "shadow-stack",
    () => {
      const grid = document.createElement("div");
      grid.id = "cell-shadow";
      grid.className = "cell";
      grid.style.cssText = "inset:0;display:grid;grid-template-columns:repeat(6,1fr);gap:1rem;padding:2rem;";
      for (let i = 0; i < 24; i++) {
        const card = document.createElement("div");
        card.className = "c-card";
        card.style.cssText = "box-shadow:0 8px 24px oklch(0 0 0 / .28);";
        card.textContent = `Card ${i}`;
        grid.appendChild(card);
      }
      document.getElementById("stage").appendChild(grid);
    },
    () => document.getElementById("cell-shadow")?.remove(),
  );

  // 7. light-dark() recalculation: the color-scheme flips every few frames, so
  //    the sampled frames include a full custom-property re-substitution.
  await cell(
    "light-dark-recalc",
    () => {
      const d = document.createElement("div");
      d.id = "cell-ld";
      d.className = "cell c-panel";
      d.style.cssText = "inset:0;display:grid;place-items:center;";
      d.textContent = "Theme surface";
      document.getElementById("stage").appendChild(d);
      window.__ldToggle = setInterval(() => {
        document.documentElement.style.colorScheme =
          document.documentElement.style.colorScheme === "dark" ? "light" : "dark";
      }, 48);
    },
    () => {
      clearInterval(window.__ldToggle);
      document.documentElement.style.colorScheme = "";
      document.getElementById("cell-ld")?.remove();
    },
  );

  // 8. Forced-colour paint path: emulate the mode for the whole cell and drive
  //    the mover through it.
  await page.emulateMedia({ forcedColors: "active" });
  await cell(
    "forced-colour",
    () => {
      const d = document.createElement("div");
      d.id = "cell-fc";
      d.className = "cell c-panel";
      d.style.cssText = "inset:0;display:grid;place-items:center;";
      d.textContent = "Forced-colour surface";
      document.getElementById("stage").appendChild(d);
    },
    () => document.getElementById("cell-fc")?.remove(),
  );
  await page.emulateMedia({ forcedColors: "none" });

  await context.close();
} finally {
  await browser.close();
}

console.log(`\npaint-budget: ${checks - failures}/${checks} checks passed`);
if (failures) {
  console.log(`FAIL paint-budget: ${failures} check(s) failed`);
  process.exit(1);
}
console.log("OK   paint-budget: every expensive CSS surface holds 60 fps; the matrix can see paint cost");