import { expect } from "storybook/test";
import "../dist/wc/map.mjs";
import "../dist/wc/dashboard.mjs";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/data-export.mjs";

/**
 * Map/status orchestration strip (R34-174): the map stage plus a status strip
 * that names the engine, tiles, query, viewport, selection, freshness and export
 * state. Each status light is a labelled graphic, so colour is not the only
 * carrier. No engine attaches here — the composition is the seam a host wires.
 */
export default {
  title: "Contour/Compositions/MapStatus",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" }, contour: { maturity: "composition" } },
};

export const MapWithStatus = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const stage = document.createElement("contour-map-area");
    stage.setAttribute("label", "Fleet map");
    stage.setAttribute("style", "block-size: 24rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)");
    const strip = document.createElement("div");
    strip.className = "c-map-footer";
    strip.style.display = "flex";
    strip.style.gap = "var(--space-sm)";
    strip.style.flexWrap = "wrap";
    const lights = [
      ["ready", "Engine ready"],
      ["ready", "Tiles loaded"],
      ["idle", "No query"],
      ["ready", "Viewport set"],
      ["idle", "No selection"],
    ];
    lights.forEach(([status, label]) => {
      const l = document.createElement("contour-status-light");
      l.setAttribute("status", status);
      l.setAttribute("label", label);
      strip.appendChild(l);
    });
    const freshness = document.createElement("contour-dash-freshness");
    freshness.setAttribute("label", "Updated");
    freshness.setAttribute("value", "2026-12-02T10:00:00Z");
    const exporter = document.createElement("contour-data-export");
    exporter.setAttribute("label", "Export");
    exporter.setAttribute("format", "csv");
    exporter.setAttribute("data", JSON.stringify([{ id: "r1" }]));
    strip.append(freshness, exporter);
    wrap.append(stage, strip);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-map-area")).toBeTruthy();
    const lights = canvasElement.querySelectorAll("contour-status-light");
    expect(lights.length).toBe(5);
    await expect(canvasElement.querySelector("contour-dash-freshness")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-data-export")).toBeTruthy();
  },
};