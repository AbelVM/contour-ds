import { expect } from "storybook/test";
import "../dist/wc/data-table.mjs";
import "../dist/wc/dashboard.mjs";
import "../dist/wc/interaction.mjs";

/**
 * Master-detail composition (R34-172): a selectable table (master) drives a
 * feature inspector (detail) inside a split view. The deep-link state is the
 * `selected`/`open` attributes, so a host can restore it from the URL.
 */
export default {
  title: "Contour/Compositions/MasterDetail",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" }, contour: { maturity: "composition" } },
};

const ROWS = [
  { id: "r1", name: "Route 1", features: 12 },
  { id: "r2", name: "Route 2", features: 8 },
];

export const TableToInspector = {
  render: () => {
    const split = document.createElement("contour-split-view");
    split.setAttribute("left-label", "Routes");
    const table = document.createElement("contour-data-table");
    table.setAttribute("label", "Routes");
    table.setAttribute("columns", JSON.stringify([{ select: true }, "name", "features"]));
    table.setAttribute("rows", JSON.stringify(ROWS));
    const inspector = document.createElement("contour-feature-inspector");
    inspector.setAttribute("title", "Route detail");
    split.append(table, inspector);
    return split;
  },
  play: async ({ canvasElement }) => {
    const split = canvasElement.querySelector("contour-split-view");
    await expect(split).toBeTruthy();
    await expect(split.querySelector("contour-data-table")).toBeTruthy();
    await expect(split.querySelector("contour-feature-inspector")).toBeTruthy();
    // Selecting a row is the deep-link hook a host writes to the URL.
    const box = split.querySelector("contour-data-table input[type='checkbox']");
    await expect(box).toBeTruthy();
    box.click();
  },
};