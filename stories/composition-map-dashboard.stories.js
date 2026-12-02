import { expect } from "storybook/test";
import "../dist/wc/map.mjs";
import "../dist/wc/dashboard.mjs";
import "../dist/wc/data-readout.mjs";
import "../dist/wc/data-chart.mjs";
import "../dist/wc/navigation-tree.mjs";

/**
 * Map-first dashboard reference composition (R33-29 / R32-26). The map stage is
 * the primary surface; chrome (layer panel, filter bar, KPI row, chart panel)
 * frames it. No engine is attached here — the composition is the seam a
 * Libreship page wires a real engine into, so the story stays headless-safe and
 * asserts the structure a consumer copies.
 */
export default {
  title: "Contour/Compositions/MapDashboard",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

export const MapFirst = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gridTemplateColumns = "minmax(0, 1fr) minmax(0, 22rem)";
    wrap.style.gap = "var(--space-sm)";

    // Left: the map stage with authored chrome (engine attaches at runtime).
    const stage = document.createElement("contour-map-area");
    stage.setAttribute("controls", JSON.stringify([{ label: "+" }, { label: "−" }]));
    stage.setAttribute("style", "block-size: 28rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)");

    // Right rail: filter bar, KPI row, chart panel, layer panel.
    const rail = document.createElement("div");
    rail.style.display = "grid";
    rail.style.gap = "var(--space-sm)";
    rail.style.alignContent = "start";

    const filter = document.createElement("contour-filter-bar");
    filter.setAttribute("label", "Filters");
    filter.setAttribute("scope", "viewport");
    filter.setAttribute("items", JSON.stringify([{ key: "mode", value: "drive" }]));

    const kpis = document.createElement("contour-dash-kpi-row");
    kpis.setAttribute("items", JSON.stringify([
      { label: "Sessions", value: "8,401", delta: "+2.1%" },
      { label: "Avg trip", value: "14m", delta: "-0.5%" },
    ]));

    const chartPanel = document.createElement("contour-panel");
    chartPanel.setAttribute("title", "Volume by hour");
    const chart = document.createElement("contour-chart");
    // R34-133: ContourChart reads `series`/`axis`, not `type`/`data`. A chart
    // fed `type`/`data` falls through to the empty branch and certifies nothing.
    chart.setAttribute("axis", "Volume by hour");
    chart.setAttribute("series", JSON.stringify([{ label: "Volume", type: "line", values: [3, 5, 8, 6] }]));
    chartPanel.appendChild(chart);

    const layers = document.createElement("contour-layer-panel");
    layers.setAttribute("items", JSON.stringify([
      { name: "Catchment", color: "#2f8f83", count: 12, visible: true },
      { name: "Routes", color: "#61758a", count: 86, visible: true },
    ]));

    rail.append(filter, kpis, chartPanel, layers);
    wrap.append(stage, rail);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const stage = canvasElement.querySelector("contour-map-area");
    await expect(stage).toBeTruthy();
    // The rail carries the four framing blocks.
    await expect(canvasElement.querySelector("contour-filter-bar")).toHaveClass(/c-filter-bar/);
    const kpis = canvasElement.querySelector("contour-dash-kpi-row");
    await expect(kpis).toBeTruthy();
    await expect(kpis.querySelectorAll("contour-kpi").length).toBe(2);
    await expect(canvasElement.querySelector("contour-chart")).toBeTruthy();
    // The chart must paint its series, not fall through to the empty branch.
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart.querySelector(".c-chart__empty")).toBeNull();
    await expect(chart.querySelectorAll(".c-chart__line").length).toBe(1);
    const layers = canvasElement.querySelector("contour-layer-panel");
    await expect(layers.querySelectorAll(".c-layer-panel__toggle").length).toBe(2);
  },
};

export const EngineUnavailable = {
  render: () => {
    const stage = document.createElement("contour-map-area");
    stage.setAttribute("label", "Fleet map");
    stage.setAttribute("fallback", "Map engine unavailable — showing the last known extent.");
    stage.setAttribute("style", "block-size: 20rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)");
    return stage;
  },
  play: async ({ canvasElement }) => {
    const stage = canvasElement.querySelector("contour-map-area");
    const note = stage.querySelector(".c-map-slot__fallback");
    await expect(note).toBeTruthy();
    await expect(note).toHaveAttribute("role", "note");
    await expect(note).toHaveTextContent(/Map engine unavailable/);
    // Clearing the attribute (host's `load` handler) removes the fallback.
    stage.removeAttribute("fallback");
    await expect(stage.querySelector(".c-map-slot__fallback")).toBeNull();
  },
};