/**
 * @vitest-environment jsdom
 *
 * R37-031: canvas renderer for large chart series. `renderer="auto"`
 * (default) paints line/scatter/area marks on a <canvas> overlay once
 * their total points exceed CANVAS_RENDERER_THRESHOLD (5000);
 * "canvas" forces the overlay, "svg" forces SVG marks, and a malformed
 * value falls back to auto. Bar/band/donut stay SVG. The data table
 * (built from the parsed data, not from marks) and the keyboard point
 * cursor (driven by the data-index model) must keep working on canvas.
 *
 * jsdom has no 2D canvas context, so HTMLCanvasElement.getContext is
 * stubbed with a no-op recording stub.
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { CANVAS_RENDERER_THRESHOLD, canvasMarkPointTotal, isCanvasMarkSeries, resolveChartRenderer } from "../../src/js/wc/data-chart.mjs";

const originalGetContext = HTMLCanvasElement.prototype.getContext;
let contexts = new Map();

function recordingContext(canvas) {
  const calls = [];
  const record = (name) => (...args) => { calls.push([name, ...args]); };
  return {
    canvas,
    calls,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "",
    lineJoin: "",
    globalAlpha: 1,
    setTransform: record("setTransform"),
    clearRect: record("clearRect"),
    beginPath: record("beginPath"),
    moveTo: record("moveTo"),
    lineTo: record("lineTo"),
    closePath: record("closePath"),
    stroke: record("stroke"),
    fill: record("fill"),
    arc: record("arc"),
    ellipse: record("ellipse"),
    setLineDash: record("setLineDash"),
  };
}

function stubCanvasContext() {
  contexts = new Map();
  HTMLCanvasElement.prototype.getContext = function () {
    let ctx = contexts.get(this);
    if (!ctx) { ctx = recordingContext(this); contexts.set(this, ctx); }
    return ctx;
  };
}

const contextFor = (canvas) => contexts.get(canvas);
const callNames = (ctx) => (ctx ? ctx.calls.map((c) => c[0]) : []);

async function load() { await import("../../src/js/wc/data-chart.mjs"); }

const mount = (attrs = {}) => {
  const el = document.createElement("contour-chart");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

const scatterSeries = (n) => JSON.stringify([{
  label: "Field points",
  type: "scatter",
  values: Array.from({ length: n }, (_, i) => ({ x: i, y: i % 97 })),
}]);

const SMALL_LINE = JSON.stringify([{ label: "Sales", type: "line", values: [10, 20, 15] }]);

beforeEach(async () => {
  document.body.innerHTML = "";
  stubCanvasContext();
  await load();
});

afterEach(() => {
  HTMLCanvasElement.prototype.getContext = originalGetContext;
  document.body.innerHTML = "";
});

describe("chart canvas renderer selection (R37-031)", () => {
  it("documents the 5000-point threshold and resolves auto around it", () => {
    expect(CANVAS_RENDERER_THRESHOLD).toBe(5000);
    expect(resolveChartRenderer(undefined, 5000)).toBe("svg");
    expect(resolveChartRenderer(undefined, 5001)).toBe("canvas");
    expect(resolveChartRenderer("auto", 3)).toBe("svg");
    expect(resolveChartRenderer("auto", 8000)).toBe("canvas");
    expect(resolveChartRenderer("", 8000)).toBe("canvas");
  });

  it("honours explicit svg/canvas regardless of size", () => {
    expect(resolveChartRenderer("canvas", 3)).toBe("canvas");
    expect(resolveChartRenderer("svg", 99999)).toBe("svg");
    expect(resolveChartRenderer(" Canvas ", 3)).toBe("canvas");
    expect(resolveChartRenderer("SVG", 99999)).toBe("svg");
  });

  it("falls back to auto for a malformed renderer value", () => {
    expect(resolveChartRenderer("banana", 3)).toBe("svg");
    expect(resolveChartRenderer("banana", 8000)).toBe("canvas");
  });

  it("counts only line/scatter/area series toward the threshold", () => {
    const parsed = [
      { type: "line", values: [1, 2, 3] },
      { type: "scatter", values: [{ x: 1, y: 2 }, { x: 2, y: 3 }] },
      { type: "line", style: "area", values: [1, 2] },
      { type: "area", values: [1] },
      { values: [1, 2, 3, 4] },
      { type: "bar", values: [1, 2, 3, 4, 5, 6, 7] },
      { type: "donut", values: [1, 2] },
      { type: "band", lower: [1], upper: [2] },
      { type: "histogram", values: [1, 2, 3] },
    ];
    expect(canvasMarkPointTotal(parsed)).toBe(3 + 2 + 2 + 1 + 4);
    expect(isCanvasMarkSeries(parsed[5])).toBe(false);
    expect(isCanvasMarkSeries(parsed[1])).toBe(true);
    expect(canvasMarkPointTotal(null)).toBe(0);
  });
});

describe("chart canvas overlay (contour-chart, R37-031)", () => {
  it("keeps small data on SVG under auto (no canvas)", () => {
    const el = mount({ series: SMALL_LINE, label: "Small" });
    expect(el.querySelector(".c-chart__canvas")).toBeNull();
    expect(el.querySelectorAll(".c-chart__point").length).toBeGreaterThan(0);
    el.remove();
  });

  it("switches an 8000-point scatter to canvas under auto", () => {
    const el = mount({ series: scatterSeries(8000), label: "Large scatter", "data-table": "none" });
    const canvas = el.querySelector("canvas.c-chart__canvas");
    expect(canvas).toBeTruthy();
    expect(canvas.getAttribute("aria-hidden")).toBe("true");
    expect(el.querySelectorAll(".c-chart__point").length).toBe(0);
    expect(el.getAttribute("aria-label")).toBe("Large scatter");
    expect(callNames(contextFor(canvas))).toContain("fill");
    el.remove();
  });

  it("treats exactly 5000 points as SVG and 5001 as canvas under auto", () => {
    const at = mount({ series: scatterSeries(5000), "data-table": "none" });
    expect(at.querySelector(".c-chart__canvas")).toBeNull();
    at.remove();
    const over = mount({ series: scatterSeries(5001), "data-table": "none" });
    expect(over.querySelector(".c-chart__canvas")).toBeTruthy();
    over.remove();
  });

  it('forces SVG with renderer="svg" even over the threshold (no canvas)', () => {
    const el = mount({ series: scatterSeries(8000), renderer: "svg", "data-table": "none" });
    expect(el.querySelector(".c-chart__canvas")).toBeNull();
    expect(el.querySelectorAll(".c-chart__point").length).toBeGreaterThan(0);
    el.remove();
  });

  it('forces canvas with renderer="canvas" below the threshold, keeping the data table', () => {
    const el = mount({ series: SMALL_LINE, renderer: "canvas", label: "Forced canvas" });
    const canvas = el.querySelector(".c-chart__canvas");
    expect(canvas).toBeTruthy();
    expect(el.querySelectorAll(".c-chart__point").length).toBe(0);
    expect(el.querySelector(".c-chart__line")).toBeNull();
    // Data table is generated from the parsed data, not from marks.
    const table = el.querySelector(".c-chart__data-table");
    expect(table).toBeTruthy();
    expect(table.textContent).toContain("Sales");
    expect(table.textContent).toContain("20");
    expect(el.getAttribute("aria-label")).toBe("Forced canvas");
    expect(callNames(contextFor(canvas))).toContain("stroke");
    // jsdom has no layout box, so the backing store falls back to the
    // 300x120 viewBox space at devicePixelRatio 1.
    expect(canvas.width).toBe(300);
    expect(canvas.height).toBe(120);
    el.remove();
  });

  it("falls back to SVG marks where no 2d context is available (unstubbed jsdom)", () => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    const el = mount({ series: SMALL_LINE, renderer: "canvas" });
    // No paintable context: marks stay SVG instead of a blank overlay.
    expect(el.querySelector(".c-chart__canvas")).toBeNull();
    expect(el.querySelectorAll(".c-chart__point").length).toBeGreaterThan(0);
    el.remove();
  });

  it("falls back to auto for a malformed renderer value (large data still canvases)", () => {
    const el = mount({ series: scatterSeries(8000), renderer: "banana", "data-table": "none" });
    expect(el.querySelector(".c-chart__canvas")).toBeTruthy();
    el.remove();
  });

  it("paints area series as fill + stroke on canvas", () => {
    const el = mount({
      series: JSON.stringify([{ label: "Lift", type: "line", style: "area", values: [3, 7, 5, 9] }]),
      renderer: "canvas",
    });
    const canvas = el.querySelector(".c-chart__canvas");
    expect(canvas).toBeTruthy();
    expect(el._canvasModel[0].kind).toBe("area");
    const names = callNames(contextFor(canvas));
    expect(names).toContain("fill");
    expect(names).toContain("stroke");
    el.remove();
  });

  it("reuses the series colour resolution for canvas paint", () => {
    const el = mount({
      series: JSON.stringify([{ label: "Red", type: "line", color: "#ff0000", values: [1, 4, 2] }]),
      renderer: "canvas",
    });
    const ctx = contextFor(el.querySelector(".c-chart__canvas"));
    expect(ctx.strokeStyle).toBe("#ff0000");
    el.remove();
  });

  it("keeps bar series on SVG alongside a canvas line series", () => {
    const el = mount({
      series: JSON.stringify([
        { label: "Counts", type: "bar", values: [4, 9, 6] },
        { label: "Trend", type: "line", values: [1, 8, 3] },
      ]),
      renderer: "canvas",
    });
    expect(el.querySelector(".c-chart__canvas")).toBeTruthy();
    expect(el.querySelectorAll(".c-chart__bar").length).toBe(3);
    expect(el.querySelectorAll(".c-chart__line").length).toBe(0);
    el.remove();
  });

  it("creates no canvas when only bar series are forced to canvas", () => {
    const el = mount({
      series: JSON.stringify([{ label: "Counts", type: "bar", values: [4, 9, 6] }]),
      renderer: "canvas",
    });
    expect(el.querySelector(".c-chart__canvas")).toBeNull();
    expect(el.querySelectorAll(".c-chart__bar").length).toBe(3);
    el.remove();
  });
});

describe("chart canvas point cursor (R37-031 + R37-032)", () => {
  const keyDown = (el, key) => el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

  it("walks the data model, announces via the live region, and rings the point on canvas", () => {
    const el = mount({
      series: JSON.stringify([
        { label: "Sales", type: "line", values: [10, 20, 15, 30, 25] },
        { label: "Costs", type: "line", values: [5, 10, 8, 12, 11] },
      ]),
      renderer: "canvas",
      axis: "Test",
    });
    const canvas = el.querySelector(".c-chart__canvas");
    const ctx = contextFor(canvas);
    expect(ctx).toBeTruthy();
    const selects = [];
    el.addEventListener("contour:select", (e) => selects.push(e.detail));
    el.focus();

    keyDown(el, "ArrowDown");
    expect(el._activePoint).toBe(0);
    const status = el.querySelector("[data-chart-point-status]");
    expect(status.textContent).toContain("Sales");
    expect(status.textContent).toContain("point 1 of 5");
    expect(status.textContent).toContain("10");
    // The cursor ring is an ellipse/arc stroke no line paint emits.
    expect(callNames(ctx).some((n) => n === "ellipse" || n === "arc")).toBe(true);

    keyDown(el, "ArrowDown");
    expect(el._activePoint).toBe(1);
    expect(status.textContent).toContain("point 2 of 5");
    expect(status.textContent).toContain("20");

    keyDown(el, "End");
    expect(el._activePoint).toBe(4);
    expect(status.textContent).toContain("point 5 of 5");

    const pointSelects = selects.filter((s) => s.index !== undefined);
    expect(pointSelects[0]).toEqual({ series: 1, index: 0 });
    expect(pointSelects[1]).toEqual({ series: 1, index: 1 });

    // Series switching still clears the point cursor.
    keyDown(el, "ArrowRight");
    expect(el._activeSeries).toBe(1);
    expect(el._activePoint).toBeUndefined();
    expect(status.textContent).toBe("");
    el.remove();
  });

  it("announces scatter points from the data model", () => {
    const el = mount({
      series: JSON.stringify([
        { label: "Set A", type: "scatter", values: [{ x: 1, y: 2 }, { x: 2, y: 5 }, { x: 3, y: 3 }] },
      ]),
      renderer: "canvas",
      axis: "Test",
    });
    el.focus();
    keyDown(el, "ArrowDown");
    expect(el._activePoint).toBe(0);
    const status = el.querySelector("[data-chart-point-status]");
    expect(status.textContent).toContain("Set A");
    expect(status.textContent).toContain("point 1 of 3");
    expect(status.textContent).toContain("1, 2");
    el.remove();
  });
});
