/**
 * @vitest-environment jsdom
 *
 * R37-032: point-level chart keyboard cursor. When a series is active,
 * ArrowUp/Down/Home/End move a point cursor within the series; the live
 * region announces "Series label, point N of M: value"; contour:select fires
 * with {series, index}. ArrowLeft/Right continue to switch series.
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";

async function load() { await import("../../src/js/wc/data-chart.mjs"); }

beforeEach(async () => { document.body.innerHTML = ""; await load(); });
afterEach(() => { document.body.innerHTML = ""; });

const SERIES_LINE = JSON.stringify([
  { label: "Sales", values: [10, 20, 15, 30, 25] },
  { label: "Costs", values: [5, 10, 8, 12, 11] },
]);

const mount = (attrs = {}) => {
  const el = document.createElement("contour-chart");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

function keyDown(el, key) {
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
}

describe("chart point cursor (contour-chart, R37-032)", () => {
  it("initializes _activeSeries to 0 and allows point navigation with ArrowDown", () => {
    const el = mount({ series: SERIES_LINE, axis: "Test" });
    // Focus the chart host
    el.focus();
    // ArrowRight to activate series 0 (already active) and move to series 1
    keyDown(el, "ArrowRight");
    expect(el._activeSeries).toBe(1);
    // ArrowLeft back to series 0
    keyDown(el, "ArrowLeft");
    expect(el._activeSeries).toBe(0);
    // Now ArrowDown should move point cursor in series 0
    keyDown(el, "ArrowDown");
    expect(el._activePoint).toBe(0); // first point
    keyDown(el, "ArrowDown");
    expect(el._activePoint).toBe(1); // second point
    // Live region should announce
    const status = el.querySelector("[data-chart-point-status]");
    expect(status.textContent).toContain("Sales");
    expect(status.textContent).toContain("point 2 of 5");
    expect(status.textContent).toContain("20");
    el.remove();
  });

  it("ArrowUp moves point cursor backward", () => {
    const el = mount({ series: SERIES_LINE, axis: "Test" });
    el.focus();
    keyDown(el, "ArrowDown"); // point 0
    keyDown(el, "ArrowDown"); // point 1
    keyDown(el, "ArrowUp");   // back to point 0
    expect(el._activePoint).toBe(0);
    const status = el.querySelector("[data-chart-point-status]");
    expect(status.textContent).toContain("point 1 of 5");
    expect(status.textContent).toContain("10");
    el.remove();
  });

  it("Home jumps to first point, End jumps to last point", () => {
    const el = mount({ series: SERIES_LINE, axis: "Test" });
    el.focus();
    keyDown(el, "End");
    expect(el._activePoint).toBe(4);
    const status = el.querySelector("[data-chart-point-status]");
    expect(status.textContent).toContain("point 5 of 5");
    expect(status.textContent).toContain("25");
    keyDown(el, "Home");
    expect(el._activePoint).toBe(0);
    expect(status.textContent).toContain("point 1 of 5");
    expect(status.textContent).toContain("10");
    el.remove();
  });

  it("contour:select fires with series and index on point cursor move", () => {
    const el = mount({ series: SERIES_LINE, axis: "Test" });
    el.focus();
    const selects = [];
    el.addEventListener("contour:select", (e) => selects.push(e.detail));
    keyDown(el, "ArrowDown"); // point 0
    keyDown(el, "ArrowDown"); // point 1
    // Should have fired for each point move
    const pointSelects = selects.filter(s => s.index !== undefined);
    expect(pointSelects.length).toBe(2);
    expect(pointSelects[0]).toEqual({ series: 1, index: 0 });
    expect(pointSelects[1]).toEqual({ series: 1, index: 1 });
    el.remove();
  });

  it("series switching with ArrowLeft/Right still works and clears point cursor", () => {
    const el = mount({ series: SERIES_LINE, axis: "Test" });
    el.focus();
    // Move to point 2 in series 0
    keyDown(el, "ArrowDown");
    keyDown(el, "ArrowDown");
    keyDown(el, "ArrowDown");
    expect(el._activePoint).toBe(2);
    // Switch to series 1 with ArrowRight
    keyDown(el, "ArrowRight");
    expect(el._activeSeries).toBe(1);
    expect(el._activePoint).toBeUndefined();
    // Point cursor should be cleared
    const status = el.querySelector("[data-chart-point-status]");
    expect(status.textContent).toBe("");
    // Cursor class should be removed
    const cursorPoints = el.querySelectorAll(".c-chart__point--cursor");
    expect(cursorPoints.length).toBe(0);
    el.remove();
  });

  it("cursor visual class and aria-current are set on active point", () => {
    const el = mount({ series: SERIES_LINE, axis: "Test" });
    el.focus();
    keyDown(el, "ArrowDown"); // point 0
    const points = el.querySelectorAll('.c-chart__point[data-series="1"]');
    expect(points[0].classList.contains("c-chart__point--cursor")).toBe(true);
    expect(points[0].getAttribute("aria-current")).toBe("true");
    expect(points[1].classList.contains("c-chart__point--cursor")).toBe(false);
    expect(points[1].getAttribute("aria-current")).toBe("false");
    keyDown(el, "ArrowDown"); // point 1
    expect(points[0].classList.contains("c-chart__point--cursor")).toBe(false);
    expect(points[1].classList.contains("c-chart__point--cursor")).toBe(true);
    el.remove();
  });

  it("works with scatter points", () => {
    const SCATTER = JSON.stringify([
      { label: "Set A", type: "scatter", values: [{ x: 1, y: 2 }, { x: 2, y: 5 }, { x: 3, y: 3 }] },
    ]);
    const el = mount({ series: SCATTER, axis: "Test" });
    el.focus();
    keyDown(el, "ArrowDown");
    expect(el._activePoint).toBe(0);
    const status = el.querySelector("[data-chart-point-status]");
    expect(status.textContent).toContain("Set A");
    expect(status.textContent).toContain("point 1 of 3");
    // data-title for scatter is "x, y"
    expect(status.textContent).toContain("1, 2");
    el.remove();
  });

  it("works with band centre points", () => {
    const BAND = JSON.stringify([
      { label: "Forecast", type: "band", values: [], lower: [10, 12, 14], upper: [20, 22, 24] },
    ]);
    const el = mount({ series: BAND, axis: "Test" });
    el.focus();
    keyDown(el, "ArrowDown");
    expect(el._activePoint).toBe(0);
    const status = el.querySelector("[data-chart-point-status]");
    expect(status.textContent).toContain("Forecast");
    expect(status.textContent).toContain("point 1 of 3");
    // Band centre points have title like "15 (10–20)"
    expect(status.textContent).toContain("15");
    el.remove();
  });
});
