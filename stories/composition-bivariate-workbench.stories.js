import { expect } from "storybook/test";
import "../dist/wc/data-series.mjs";
import "../dist/wc/data-gauge.mjs";

export default {
  title: "Contour/Compositions/BivariateWorkbench",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const POINTS = [
  { x: 12, y: 34 }, { x: 24, y: 56 }, { x: 36, y: 22 },
  { x: 48, y: 78 }, { x: 60, y: 45 }, { x: 72, y: 67 },
];

export const BivariateWorkbench = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const legend = document.createElement("contour-bivariate-legend");
    legend.setAttribute("size", "3");
    legend.setAttribute("axis-x", "Income");
    legend.setAttribute("axis-y", "Density");

    const biv = document.createElement("contour-bivariate");
    biv.setAttribute("size", "3");
    biv.setAttribute("axis-x", "Income");
    biv.setAttribute("axis-y", "Density");

    const chart = document.createElement("contour-chart");
    chart.setAttribute("label", "Scatter");
    chart.setAttribute("axis", "Value");
    chart.setAttribute("brush", "");
    chart.setAttribute("brush-min", "0");
    chart.setAttribute("brush-max", "100");
    chart.setAttribute(
      "series",
      JSON.stringify([{ label: "Points", type: "scatter", values: POINTS.map((p) => p.y) }]),
    );

    const status = document.createElement("p");
    status.id = "bivariate-status";
    status.setAttribute("role", "status");
    status.textContent = "No selection";

    legend.addEventListener("contour:select", (e) => {
      const d = e.detail || {};
      status.textContent = `Selected cell ${d.row},${d.col}`;
    });

    chart.addEventListener("contour:brush-end", (e) => {
      if (!e.detail || !Array.isArray(e.detail.range)) return;
      status.textContent = `Brush range [${e.detail.range[0]}, ${e.detail.range[1]}]`;
    });

    // axis editors: changing legend axis reflects into status + bivariate
    const axisXInput = document.createElement("input");
    axisXInput.type = "text";
    axisXInput.setAttribute("aria-label", "X axis");
    axisXInput.value = "Income";
    axisXInput.addEventListener("change", () => {
      legend.setAttribute("axis-x", axisXInput.value);
      biv.setAttribute("axis-x", axisXInput.value);
      status.textContent = `X axis: ${axisXInput.value}`;
    });

    wrap.append(legend, biv, chart, axisXInput, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-bivariate-legend");
    const chart = canvasElement.querySelector("contour-chart");
    const status = canvasElement.querySelector("#bivariate-status");
    const axisXInput = canvasElement.querySelector('input[aria-label="X axis"]');
    const brush = canvasElement.querySelector("contour-brush");

    await expect(legend).toBeTruthy();
    await expect(chart).toBeTruthy();
    await expect(brush).toBeTruthy();

    // brush selection updates readout text
    brush.dispatchEvent(
      new CustomEvent("contour:brush-end", {
        bubbles: true,
        composed: true,
        detail: { start: 20, end: 60, value: 60, range: [20, 60] },
      }),
    );
    await expect(status.textContent).toContain("[20, 60]");

    // legend axis change is reflected
    axisXInput.value = "Wealth";
    axisXInput.dispatchEvent(new Event("change", { bubbles: true }));
    await expect(status.textContent).toContain("Wealth");
    await expect(legend.getAttribute("axis-x")).toBe("Wealth");
  },
};
