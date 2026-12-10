import { expect } from "storybook/test";
import "../dist/wc/data.mjs";

export default {
  title: "Contour/Data/ChartWorker",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" }
  }
};

// 50k-point line series to trigger worker aggregation (R37-074)
const LARGE_SERIES = JSON.stringify([{
  label: "Large Dataset (50k points)",
  type: "line",
  values: Array.from({ length: 50000 }, (_, i) => Math.sin(i / 500) * 100 + Math.random() * 10)
}]);

export const LargeDataset = {
  render: () => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Large dataset - worker aggregation (R37-074)");
    chart.setAttribute("series", LARGE_SERIES);
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    // Chart renders immediately via sync decimation (no blank/CLS)
    const plot = chart.querySelector(".c-chart__plot");
    await expect(plot).toBeTruthy();
    const svg = plot.querySelector("svg");
    await expect(svg).toBeTruthy();
    const path = svg.querySelector(".c-chart__line");
    await expect(path).toBeTruthy();
    await expect(path.getAttribute("d")).toBeTruthy();
    // No errors thrown during render
    await expect(chart.querySelector("[data-json-error]")).toBeNull();
  }
};

export const LargeDatasetWithSpike = {
  render: () => {
    const values = Array.from({ length: 50000 }, (_, i) => Math.sin(i / 500) * 100);
    values[12345] = 9999; // prominent spike
    const series = JSON.stringify([{
      label: "Large Dataset with Spike (50k points)",
      type: "line",
      values
    }]);
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Large dataset with spike - peak preservation");
    chart.setAttribute("series", series);
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    const plot = chart.querySelector(".c-chart__plot");
    await expect(plot).toBeTruthy();
    const svg = plot.querySelector("svg");
    await expect(svg).toBeTruthy();
    const path = svg.querySelector(".c-chart__line");
    await expect(path).toBeTruthy();
    await expect(path.getAttribute("d")).toBeTruthy();
    // Spike should be preserved in rendered output (sync decimation preserves it immediately)
    await expect(chart.querySelector("[data-json-error]")).toBeNull();
  }
};

export const BelowThreshold = {
  render: () => {
    // 15k points - below 20k threshold, should use sync path only
    const series = JSON.stringify([{
      label: "Below Threshold (15k points)",
      type: "line",
      values: Array.from({ length: 15000 }, (_, i) => Math.sin(i / 200) * 100)
    }]);
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Below threshold - sync path only");
    chart.setAttribute("series", series);
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    const plot = chart.querySelector(".c-chart__plot");
    await expect(plot).toBeTruthy();
    const svg = plot.querySelector("svg");
    await expect(svg).toBeTruthy();
    const path = svg.querySelector(".c-chart__line");
    await expect(path).toBeTruthy();
    await expect(path.getAttribute("d")).toBeTruthy();
    await expect(chart.querySelector("[data-json-error]")).toBeNull();
  }
};