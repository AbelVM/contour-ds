import { expect } from "storybook/test";
import "../dist/wc/data.mjs";
import { booleanControls } from "./metadata.js";

export default {
  title: "Contour/Data/ChartSpec",
  tags: ["autodocs"],
  argTypes: {
    ...booleanControls("c-chart"),
    spec: { control: "text" },
    axis: { control: "text" },
  },
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" },
  },
};

const SPEC_BAR = JSON.stringify({
  mark: "bar",
  encoding: { x: "category", y: "value", color: "series" },
  data: [
    { category: "A", value: 10, series: "Group 1" },
    { category: "B", value: 20, series: "Group 1" },
    { category: "C", value: 15, series: "Group 1" },
    { category: "A", value: 12, series: "Group 2" },
    { category: "B", value: 18, series: "Group 2" },
    { category: "C", value: 22, series: "Group 2" },
  ],
});

export const SpecBar = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_BAR);
    chart.setAttribute("axis", args.axis || "Sales by category");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    await expect(chart).toHaveAttribute("aria-label", "Sales by category");
    // Two series rendered as bars
    const bars = chart.querySelectorAll(".c-chart__bar");
    await expect(bars.length).toBeGreaterThan(0);
    // Two legend entries from color field
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(2);
    await expect(legendItems[0].textContent).toContain("Group 1");
    await expect(legendItems[1].textContent).toContain("Group 2");
  },
};

const SPEC_STACKED_AREA = JSON.stringify({
  mark: "area",
  encoding: { x: "category", y: "value", color: "series" },
  data: [
    { category: "A", value: 10, series: "Group 1" },
    { category: "B", value: 20, series: "Group 1" },
    { category: "C", value: 15, series: "Group 1" },
    { category: "A", value: 12, series: "Group 2" },
    { category: "B", value: 18, series: "Group 2" },
    { category: "C", value: 22, series: "Group 2" },
  ],
  transform: [{ type: "stack" }],
});

export const SpecStackedArea = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_STACKED_AREA);
    chart.setAttribute("axis", args.axis || "Stacked area chart");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    // Area marks render as lines with style="area" on legend swatch
    const legendSwatches = chart.querySelectorAll(".c-chart__legend-swatch[data-style='area']");
    await expect(legendSwatches.length).toBe(2);
    // Two legend entries
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(2);
    await expect(legendItems[0].textContent).toContain("Group 1");
    await expect(legendItems[1].textContent).toContain("Group 2");
  },
};

const SPEC_LINE = JSON.stringify({
  mark: "line",
  encoding: { x: "month", y: "sales", color: "series" },
  data: [
    { month: "Jan", sales: 100, series: "Product A" },
    { month: "Feb", sales: 120, series: "Product A" },
    { month: "Mar", sales: 110, series: "Product A" },
    { month: "Jan", sales: 80, series: "Product B" },
    { month: "Feb", sales: 90, series: "Product B" },
    { month: "Mar", sales: 95, series: "Product B" },
  ],
});

export const SpecLine = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_LINE);
    chart.setAttribute("axis", args.axis || "Monthly sales");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    const lines = chart.querySelectorAll(".c-chart__line:not([data-style='area'])");
    await expect(lines.length).toBe(2);
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(2);
  },
};

const SPEC_SCATTER = JSON.stringify({
  mark: "scatter",
  encoding: { x: "x", y: "y", color: "series" },
  data: [
    { x: 1, y: 2, series: "Set 1" },
    { x: 2, y: 3, series: "Set 1" },
    { x: 3, y: 5, series: "Set 1" },
    { x: 1, y: 4, series: "Set 2" },
    { x: 2, y: 6, series: "Set 2" },
    { x: 3, y: 7, series: "Set 2" },
  ],
});

export const SpecScatter = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_SCATTER);
    chart.setAttribute("axis", args.axis || "Scatter plot");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    const points = chart.querySelectorAll(".c-chart__point");
    await expect(points.length).toBeGreaterThan(0);
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(2);
  },
};

const SPEC_DONUT = JSON.stringify({
  mark: "donut",
  encoding: { y: "value" },
  data: [
    { category: "A", value: 30 },
    { category: "B", value: 50 },
    { category: "C", value: 20 },
  ],
});

export const SpecDonut = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_DONUT);
    chart.setAttribute("axis", args.axis || "Donut chart");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    const slices = chart.querySelectorAll(".c-donut__slice");
    await expect(slices.length).toBe(3);
  },
};

const SPEC_MALFORMED = JSON.stringify({
  mark: "invalid",
  encoding: { y: "value" },
  data: [],
});

export const SpecMalformed = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_MALFORMED);
    chart.setAttribute("axis", args.axis || "Malformed spec");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    // Error state rendered (data-json-error)
    await expect(chart.querySelector("[data-json-error]")).toBeTruthy();
  },
};

export const SpecPrecedence = {
  render: () => {
    const chart = document.createElement("contour-chart");
    // Both spec and series present - spec should win
    chart.setAttribute("spec", SPEC_BAR);
    chart.setAttribute("series", JSON.stringify([{ label: "Should Not Appear", values: [1, 2, 3] }]));
    chart.setAttribute("axis", "Spec precedence test");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(2);
    await expect(legendItems[0].textContent).toContain("Group 1");
    await expect(legendItems[1].textContent).toContain("Group 2");
    await expect(legendItems[0].textContent).not.toContain("Should Not Appear");
  },
};