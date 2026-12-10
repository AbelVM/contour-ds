import { expect } from "storybook/test";
import "../dist/wc/data.mjs";
import { booleanControls } from "./metadata.js";

export default {
  title: "Contour/Data/ChartCanvas",
  tags: ["autodocs"],
  argTypes: {
    ...booleanControls("c-chart"),
    series: { control: "text" },
    axis: { control: "text" },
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
  values: Array.from({ length: 8000 }, (_, i) => ({ x: i, y: (i * 37) % 120 })),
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
    chart.setAttribute("label", "8000 field points");
    if (args.renderer) chart.setAttribute("renderer", args.renderer);
    chart.setAttribute("legend", "");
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
    await expect(chart).toHaveAttribute("aria-label", "8000 field points");
    await expect(chart.querySelector(".c-chart__data-table")).toBeTruthy();
  },
};

export const LargeScatterForcedSvg = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("series", args.series || LARGE_SCATTER);
    chart.setAttribute("label", "8000 field points (svg)");
    chart.setAttribute("renderer", "svg");
    // The 8k-column table is covered by the unit suite; keep this story
    // about the renderer route, with the SVG scatter cap (2000 marks).
    chart.setAttribute("data-table", "none");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await waitFor(() => chart.querySelector(".c-chart__point"));
    await expect(chart.querySelector(".c-chart__canvas")).toBeNull();
    await expect(chart.querySelectorAll(".c-chart__point").length).toBeGreaterThan(0);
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
