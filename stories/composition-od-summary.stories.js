import { expect } from "storybook/test";
import "../dist/wc/data-table.mjs";
import "../dist/wc/data-chart.mjs";
import "../dist/wc/navigation-tree.mjs";

/**
 * Origin-destination network summary (R34-171). An OD matrix table, a top-routes
 * chart and an edge filter compose into one summary: the matrix is the accessible
 * table, the chart is the ranked view, the filter narrows the edge set.
 */
export default {
  title: "Contour/Compositions/OdSummary",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" }, contour: { maturity: "composition" } },
};

const OD = [
  { from: "A", to: "B", trips: 120 },
  { from: "A", to: "C", trips: 80 },
  { from: "B", to: "C", trips: 45 },
];

export const MatrixAndRoutes = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const filter = document.createElement("contour-filter-bar");
    filter.setAttribute("label", "Edges");
    filter.setAttribute("items", JSON.stringify([{ key: "mode", value: "all" }]));
    const matrix = document.createElement("contour-data-table");
    matrix.setAttribute("label", "Origin-destination matrix");
    matrix.setAttribute("columns", JSON.stringify(["from", "to", "trips"]));
    matrix.setAttribute("rows", JSON.stringify(OD));
    const chart = document.createElement("contour-chart");
    chart.setAttribute("axis", "Top routes by trips");
    chart.setAttribute("series", JSON.stringify([{ label: "Trips", type: "bar", values: OD.map((d) => d.trips) }]));
    wrap.append(filter, matrix, chart);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-data-table")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-filter-bar")).toBeTruthy();
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart.querySelector(".c-chart__empty")).toBeNull();
    await expect(chart.querySelectorAll(".c-chart__bar").length).toBe(3);
  },
};