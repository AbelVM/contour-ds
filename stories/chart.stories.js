import { expect } from "storybook/test";
import "../dist/wc/data.mjs";
import { booleanControls } from "./metadata.js";

export default {
  title: "Contour/Data/Chart",
  tags: ["autodocs"],
  argTypes: {
    ...booleanControls("c-chart"),
    series: { control: "text" },
    axis: { control: "text" },
  },
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

const DATA = JSON.stringify({ labels: ["A", "B", "C"], values: [3, 7, 5] });
const SERIES = JSON.stringify([{ label: "Sales", type: "donut", values: [3, 7, 5] }]);

export const Default = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", args.type || "bar");
    chart.setAttribute("axis", args.axis || "Sales by category");
    chart.setAttribute("data", args.data || DATA);
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    await expect(chart).toHaveAttribute("aria-label", "Sales by category");
  },
};

export const Loading = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "bar");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("loading", args.loading || "Loading chart…");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    await expect(chart.textContent).toContain("Loading");
  },
};

export const Empty = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "bar");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("empty", args.empty || "No data");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
  },
};

export const DataTable = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "bar");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("series", args.series || SERIES);
    chart.setAttribute("data-table", args["data-table"] || "true");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await new Promise((resolve) => setTimeout(resolve, 150));
    await expect(chart.querySelector(".c-chart__data-table")).toBeTruthy();
    await expect(chart.textContent).toContain("Sales");
    await expect(chart.textContent).toContain("3");
  },
};

export const Legend = {
  parameters: { } ,
  render: (args = {}) => {
    const legend = document.createElement("contour-legend");
    legend.setAttribute("title", "Routes");
    legend.setAttribute("selectable", "");
    legend.setAttribute("items", JSON.stringify([
      { key: "walking", label: "Walking", color: "var(--chart-1)" },
      { key: "cycling", label: "Cycling", color: "var(--chart-2)" },
    ]));
    return legend;
  },
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-legend");
    const item = legend.querySelector(".c-legend__item");
    await expect(item).toHaveAttribute("aria-selected", "true");
    item.click();
    await expect(item).toHaveAttribute("aria-selected", "false");
  },
};

export const Reactivity = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", args.type || "bar");
    chart.setAttribute("axis", args.axis || "Sales by category");
    chart.setAttribute("data", args.data || DATA);
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toHaveAttribute("aria-label", "Sales by category");
    chart.setAttribute("axis", "Updated axis");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The aria-label is rendered output derived from the attribute; a no-op
    // re-render leaves the old label and fails this assertion.
    await expect(chart).toHaveAttribute("aria-label", "Updated axis");
  },
};

// R34-112: the eight-series CVD/dash matrix. Eight hues cannot all be told
// apart, so each line also carries its own dash pattern (WCAG 1.4.1); this
// story renders all eight in both themes (Storybook theme globals) so the
// swatches and the labelled dash samples can be judged together.
const SERIES_8 = JSON.stringify(
  Array.from({ length: 8 }, (_, i) => ({
    label: "Series " + (i + 1),
    type: "line",
    values: [3, 5, 4, 7, 6, 8].map((v) => v + i),
  })),
);

// R37-060: uncertainty band — a forecast fan (lower/upper edges) with centre
// points. The band fill is never colour-alone: dashed edges + centre marks +
// bounds in the data table.
export const UncertaintyBand = {
  render: () => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Pedestrian forecast with uncertainty");
    chart.setAttribute(
      "series",
      JSON.stringify([
        { label: "Observed", type: "line", values: [12, 15, 14, 18] },
        { label: "Forecast", type: "band", lower: [16, 17, 18, 20], upper: [22, 26, 30, 36] },
      ]),
    );
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toHaveClass(/c-chart/);
    const band = chart.querySelector(".c-chart__band");
    await expect(band).toBeTruthy();
    await expect(band.getAttribute("d")).toContain("Z");
    const centres = chart.querySelectorAll(".c-chart__band-centre");
    await expect(centres.length).toBe(4);
    await expect(centres[0].getAttribute("aria-label")).toContain("16");
    const table = chart.querySelector(".c-chart__data-table");
    await expect(table.textContent).toContain("Lower");
    await expect(table.textContent).toContain("36");
  },
};

export const SeriesMatrix = {
  render: () => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Eight-series CVD / dash matrix");
    chart.setAttribute("series", SERIES_8);
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toHaveClass(/c-chart/);
    const lines = chart.querySelectorAll(".c-chart__line");
    await expect(lines.length).toBe(8);
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(8);
    // Each line names its series index, which is what selects its dash pattern.
    const seen = new Set();
    lines.forEach((l) => seen.add(l.getAttribute("data-series")));
    await expect(seen.size).toBe(8);
  },
};
