/**
 * @vitest-environment jsdom
 *
 * R37-059: declarative chart spec. The `spec` attribute accepts a JSON
 * object {mark, encoding, data, transform?} and compiles it to the internal
 * series array. spec takes precedence over series when both present.
 * Malformed spec is tolerated via warnBadJson/renderJsonError.
 * Transform stack cumulative-sums y per x-category for bar/area.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

async function load() { await import("../../src/js/wc/data-chart.mjs"); }

const mount = (attrs = {}) => {
  const el = document.createElement("contour-chart");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

const SPEC_BAR = JSON.stringify({
  mark: "bar",
  encoding: { x: "category", y: "value", color: "series" },
  data: [
    { category: "A", value: 10, series: "Group 1" },
    { category: "B", value: 20, series: "Group 1" },
    { category: "A", value: 12, series: "Group 2" },
    { category: "B", value: 18, series: "Group 2" },
  ],
});

const SPEC_STACKED_BAR = JSON.stringify({
  mark: "bar",
  encoding: { x: "category", y: "value", color: "series" },
  data: [
    { category: "A", value: 10, series: "Group 1" },
    { category: "B", value: 20, series: "Group 1" },
    { category: "A", value: 12, series: "Group 2" },
    { category: "B", value: 18, series: "Group 2" },
  ],
  transform: [{ type: "stack" }],
});

const SPEC_AREA = JSON.stringify({
  mark: "area",
  encoding: { x: "category", y: "value", color: "series" },
  data: [
    { category: "A", value: 10, series: "Group 1" },
    { category: "B", value: 20, series: "Group 1" },
    { category: "A", value: 12, series: "Group 2" },
    { category: "B", value: 18, series: "Group 2" },
  ],
});

const SPEC_LINE = JSON.stringify({
  mark: "line",
  encoding: { x: "month", y: "sales", color: "series" },
  data: [
    { month: "Jan", sales: 100, series: "Product A" },
    { month: "Feb", sales: 120, series: "Product A" },
    { month: "Jan", sales: 80, series: "Product B" },
    { month: "Feb", sales: 90, series: "Product B" },
  ],
});

const SPEC_SCATTER = JSON.stringify({
  mark: "scatter",
  encoding: { x: "x", y: "y", color: "series" },
  data: [
    { x: 1, y: 2, series: "Set 1" },
    { x: 2, y: 3, series: "Set 1" },
    { x: 1, y: 4, series: "Set 2" },
    { x: 2, y: 5, series: "Set 2" },
  ],
});

const SPEC_DONUT = JSON.stringify({
  mark: "donut",
  encoding: { y: "value" },
  data: [
    { category: "A", value: 30 },
    { category: "B", value: 50 },
    { category: "C", value: 20 },
  ],
});

const SERIES_LEGACY = JSON.stringify([
  { label: "Legacy Series", type: "bar", values: [1, 2, 3] },
]);

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("chart declarative spec (contour-chart, R37-059)", () => {
  it("compiles spec to series and renders bars with legend entries from color field", () => {
    const el = mount({ spec: SPEC_BAR, axis: "Test", legend: "" });
    const bars = el.querySelectorAll(".c-chart__bar");
    expect(bars.length).toBe(4); // 2 categories × 2 series
    const legendItems = el.querySelectorAll(".c-chart__legend-item");
    expect(legendItems.length).toBe(2);
    expect(legendItems[0].textContent).toContain("Group 1");
    expect(legendItems[1].textContent).toContain("Group 2");
    el.remove();
  });

  it("compiles spec to series and renders lines", () => {
    const el = mount({ spec: SPEC_LINE, axis: "Test", legend: "" });
    const lines = el.querySelectorAll(".c-chart__line:not([data-style='area'])");
    expect(lines.length).toBe(2);
    const legendItems = el.querySelectorAll(".c-chart__legend-item");
    expect(legendItems.length).toBe(2);
    expect(legendItems[0].textContent).toContain("Product A");
    expect(legendItems[1].textContent).toContain("Product B");
    el.remove();
  });

  it("compiles spec to series and renders scatter points", () => {
    const el = mount({ spec: SPEC_SCATTER, axis: "Test", legend: "" });
    const points = el.querySelectorAll(".c-chart__point");
    expect(points.length).toBe(4);
    const legendItems = el.querySelectorAll(".c-chart__legend-item");
    expect(legendItems.length).toBe(2);
    el.remove();
  });

  it("compiles spec to series and renders donut slices", () => {
    const el = mount({ spec: SPEC_DONUT, axis: "Test", legend: "" });
    const slices = el.querySelectorAll(".c-donut__slice");
    expect(slices.length).toBe(3);
    el.remove();
  });

  it("renders area marks with data-style=area on legend swatch", () => {
    const el = mount({ spec: SPEC_AREA, axis: "Test", legend: "" });
    // Area mark uses line type with style="area" for legend swatch
    const legendSwatches = el.querySelectorAll(".c-chart__legend-swatch[data-style='area']");
    expect(legendSwatches.length).toBe(2);
    el.remove();
  });

  it("applies stack transform: cumulative sums y per category for bar", () => {
    const el = mount({ spec: SPEC_STACKED_BAR, axis: "Test", legend: "" });
    // Stacked bars: Group 1 values [10, 20], Group 2 values [12, 18]
    // After stack per category: A: Group1=10, Group2=10+12=22; B: Group1=20, Group2=20+18=38
    // The rendered bars should reflect stacked values
    // Check data-table for stacked values
    const table = el.querySelector(".c-chart__data-table");
    expect(table).toBeTruthy();
    const text = table.textContent;
    // Group 1 (first series) should have original values
    expect(text).toContain("10");
    expect(text).toContain("20");
    // Group 2 (second series) should have cumulative values per category
    expect(text).toContain("22"); // 10+12
    expect(text).toContain("38"); // 20+18
    el.remove();
  });

  it("ignores stack transform for non-bar/area marks with console warn", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const SPEC_STACK_LINE = JSON.stringify({
      mark: "line",
      encoding: { x: "x", y: "y", color: "series" },
      data: [{ x: 1, y: 10, series: "A" }],
      transform: [{ type: "stack" }],
    });
    const el = mount({ spec: SPEC_STACK_LINE, axis: "Test" });
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('transform "stack" ignored for mark "line"')
    );
    warnSpy.mockRestore();
    el.remove();
  });

  it("tolerates malformed spec (bad JSON) via warnBadJson path", () => {
    const el = mount({ spec: "not valid json", axis: "Test" });
    const errorNode = el.querySelector("[data-json-error]");
    expect(errorNode).toBeTruthy();
    expect(errorNode.textContent).toContain("spec");
    el.remove();
  });

  it("tolerates malformed spec (unknown mark) via warnBadJson path", () => {
    const badSpec = JSON.stringify({ mark: "unknown", encoding: { y: "v" }, data: [{ v: 1 }] });
    const el = mount({ spec: badSpec, axis: "Test" });
    const errorNode = el.querySelector("[data-json-error]");
    expect(errorNode).toBeTruthy();
    el.remove();
  });

  it("tolerates malformed spec (missing data) via warnBadJson path", () => {
    const badSpec = JSON.stringify({ mark: "bar", encoding: { y: "v" }, data: [] });
    const el = mount({ spec: badSpec, axis: "Test" });
    const errorNode = el.querySelector("[data-json-error]");
    expect(errorNode).toBeTruthy();
    el.remove();
  });

  it("tolerates malformed spec (missing encoding.y) via warnBadJson path", () => {
    const badSpec = JSON.stringify({ mark: "bar", encoding: { x: "x" }, data: [{ x: 1 }] });
    const el = mount({ spec: badSpec, axis: "Test" });
    const errorNode = el.querySelector("[data-json-error]");
    expect(errorNode).toBeTruthy();
    el.remove();
  });

  it("spec takes precedence over series when both present", () => {
    const el = mount({ spec: SPEC_BAR, series: SERIES_LEGACY, axis: "Test", legend: "" });
    const legendItems = el.querySelectorAll(".c-chart__legend-item");
    expect(legendItems.length).toBe(2);
    expect(legendItems[0].textContent).toContain("Group 1");
    expect(legendItems[1].textContent).toContain("Group 2");
    expect(legendItems[0].textContent).not.toContain("Legacy Series");
    el.remove();
  });

  it("series attribute still works when spec absent", () => {
    const el = mount({ series: SERIES_LEGACY, axis: "Test", legend: "" });
    const legendItems = el.querySelectorAll(".c-chart__legend-item");
    expect(legendItems.length).toBe(1);
    expect(legendItems[0].textContent).toContain("Legacy Series");
    el.remove();
  });

  it("legend labels derive from series field values in data rows", () => {
    const SPEC_CUSTOM_LABELS = JSON.stringify({
      mark: "bar",
      encoding: { x: "cat", y: "val", color: "series" },
      data: [
        { cat: "X", val: 5, series: "Alpha" },
        { cat: "Y", val: 10, series: "Beta" },
      ],
    });
    const el = mount({ spec: SPEC_CUSTOM_LABELS, axis: "Test", legend: "" });
    const legendItems = el.querySelectorAll(".c-chart__legend-item");
    expect(legendItems.length).toBe(2);
    expect(legendItems[0].textContent).toContain("Alpha");
    expect(legendItems[1].textContent).toContain("Beta");
    el.remove();
  });

  it("single series (no color encoding) renders correctly with legend from encoding.y", () => {
    const SPEC_SINGLE = JSON.stringify({
      mark: "bar",
      encoding: { x: "cat", y: "val" },
      data: [
        { cat: "A", val: 10 },
        { cat: "B", val: 20 },
        { cat: "C", val: 15 },
      ],
    });
    const el = mount({ spec: SPEC_SINGLE, axis: "Test", legend: "" });
    const bars = el.querySelectorAll(".c-chart__bar");
    expect(bars.length).toBe(3);
    // Single series with label from encoding.y shows in legend
    const legend = el.querySelector(".c-chart__legend");
    expect(legend).toBeTruthy();
    const legendItems = el.querySelectorAll(".c-chart__legend-item");
    expect(legendItems.length).toBe(1);
    expect(legendItems[0].textContent).toContain("val");
    el.remove();
  });
});