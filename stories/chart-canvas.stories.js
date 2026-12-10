import { expect } from "storybook/test";
import "../dist/wc/data.mjs";
import { booleanControls } from "./metadata.js";

export default {
  title: "Contour/Data/ChartCanvas",
  tags: ["autodocs"],
  argTypes: {
    ...booleanControls("c-chart"),
    series: { control: "text" },
    renderer: { control: "select", options: ["auto", "svg", "canvas"] },
  },
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

// R37-031: over CANVAS_RENDERER_THRESHOLD (5000) line/scatter/area marks,
// renderer="auto" paints a <canvas> overlay instead of per-point SVG
// nodes. The canvas is aria-hidden decoration; the chart label and the
// data table (built from the data, not the marks) carry the accessible
// surface, and the keyboard point cursor walks the data model.
const LARGE_SCATTER = JSON.stringify([{
  label: "Field points",
  type: "scatter",
  values: Array.from({ length: 6000 }, (_, i) => ({ x: i, y: (i * 37) % 120 })),
}]);

const SMALL_LINE = JSON.stringify([
  { label: "Sales", type: "line", values: [10, 20, 15, 30, 25] },
]);

const waitFor = async (check) => {
  for (let i = 0; i < 40; i++) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
};

export const LargeScatterAutoCanvas = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("series", args.series || LARGE_SCATTER);
    chart.setAttribute("label", "6000 field points");
    if (args.renderer) chart.setAttribute("renderer", args.renderer);
    chart.setAttribute("legend", "");
    chart.setAttribute("data-table", "none"); // 8k/50k-point table would block the story; table a11y covered in unit tests
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await waitFor(() => chart.querySelector("canvas.c-chart__canvas"));
    const canvas = chart.querySelector("canvas.c-chart__canvas");
    await expect(canvas).toBeTruthy();
    await expect(canvas).toHaveAttribute("aria-hidden", "true");
    // Marks are on the canvas, not minted as 8000 SVG nodes.
    await expect(chart.querySelectorAll(".c-chart__point").length).toBe(0);
    await expect(chart).toHaveAttribute("aria-label", "6000 field points");
    await expect(chart.querySelector(".c-chart__data-table")).toBeNull(); // opted out above; table a11y covered in unit tests
  },
};

export const LargeScatterForcedSvg = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    // Small data on purpose: the threshold-forcing logic is unit-tested
    // (chart-canvas.test.mjs, 8000 points in jsdom); this story proves the
    // svg route renders in a real browser without the 6k-point path cost
    // (WebKit line smoothing over 6000 points times out the suite).
    chart.setAttribute("series", args.series || SMALL_LINE);
    chart.setAttribute("label", "Forced svg line");
    chart.setAttribute("renderer", "svg");
    chart.setAttribute("data-table", "none");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await waitFor(() => chart.querySelector(".c-chart__line"));
    await expect(chart.querySelector(".c-chart__canvas")).toBeNull();
    await expect(chart.querySelector(".c-chart__line")).toBeTruthy();
  },
};

export const SmallDataAutoSvg = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("series", args.series || SMALL_LINE);
    chart.setAttribute("label", "Sales");
    if (args.renderer) chart.setAttribute("renderer", args.renderer);
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await waitFor(() => chart.querySelector(".c-chart__point"));
    await expect(chart.querySelector(".c-chart__canvas")).toBeNull();
    await expect(chart.querySelectorAll(".c-chart__point").length).toBe(5);
    const table = chart.querySelector(".c-chart__data-table");
    await expect(table).toBeTruthy();
    await expect(table.textContent).toContain("Sales");
    await expect(table.textContent).toContain("30");
  },
};
