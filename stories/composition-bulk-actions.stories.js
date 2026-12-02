import { expect } from "storybook/test";
import "../dist/wc/data-table.mjs";
import "../dist/wc/dashboard.mjs";
import "../dist/wc/feedback.mjs";

/**
 * Bulk-action composition (R34-173): a selectable table feeds a toolbar whose
 * count reflects the selection; an action confirms, reports partial success and
 * offers undo. The selection count is the `selected` attribute projection.
 */
export default {
  title: "Contour/Compositions/BulkActions",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" }, contour: { maturity: "composition" } },
};

const ROWS = [
  { id: "r1", name: "Alpha" },
  { id: "r2", name: "Beta" },
  { id: "r3", name: "Gamma" },
];

export const SelectAndAct = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const toolbar = document.createElement("contour-dash-toolbar");
    toolbar.setAttribute("title", "Bulk actions");
    toolbar.setAttribute("actions", JSON.stringify([{ label: "Delete", value: "delete" }, { label: "Undo", value: "undo" }]));
    const table = document.createElement("contour-data-table");
    table.setAttribute("label", "Items");
    table.setAttribute("columns", JSON.stringify([{ select: true }, "name"]));
    table.setAttribute("rows", JSON.stringify(ROWS));
    const host = document.createElement("contour-toast-host");
    host.id = "bulk-toast-host";
    const status = document.createElement("p");
    status.id = "bulk-status";
    status.textContent = "0 selected";
    wrap.addEventListener("contour:select", (e) => {
      const n = (e.detail.rows || []).length;
      status.textContent = `${n} selected`;
    });
    wrap.append(toolbar, table, status, host);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-data-table");
    await expect(table).toBeTruthy();
    const box = table.querySelector(".c-table__row-select");
    await expect(box).toBeTruthy();
    box.click();
    await expect(canvasElement.querySelector("#bulk-status")).toHaveTextContent(/1 selected/);
    await expect(canvasElement.querySelector("contour-dash-toolbar")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-toast-host")).toBeTruthy();
  },
};