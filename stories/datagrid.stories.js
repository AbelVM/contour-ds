import { expect } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";
import "../dist/wc/ui-menus.mjs";
import "../dist/wc/ui-overlays.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-data.mjs";

export default {
  title: "Contour/Data/DataGrid",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    columns: { control: "text" },
    rows: { control: "text" },
    filter: { control: "text" },
    virtual: { control: "boolean" },
    "page-size": { control: "text" },
    resizable: { control: "boolean" },
  },
};

const COLS = JSON.stringify(["Name", "Value"]);
const ROWS = JSON.stringify(Array.from({ length: 100 }, (_, i) => ({ Name: `Row ${i}`, Value: i })));

const render = (args = {}) => {
  const g = document.createElement("contour-data-grid");
  g.setAttribute("columns", args.columns || COLS);
  g.setAttribute("rows", args.rows || ROWS);
  if (args.filter) g.setAttribute("filter", args.filter);
  if (args.virtual) g.setAttribute("virtual", "");
  if (args["page-size"]) g.setAttribute("page-size", args["page-size"]);
  if (args.resizable) g.setAttribute("resizable", "");
  return g;
};

export const Default = {
  args: { columns: COLS, rows: ROWS, "page-size": "10" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    await expect(table.querySelectorAll("tbody tr").length).toBeGreaterThan(0);
  },
};

export const Filterable = {
  args: { columns: COLS, rows: ROWS, filter: "Row 1" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    const rows = table.querySelectorAll("tbody tr");
    // The filter must actually narrow the rendered rows, not just be set.
    await expect(rows.length).toBeLessThan(100);
    await expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) await expect(row.textContent).toContain("Row 1");
  },
};

export const VirtualWindowing = {
  args: { columns: COLS, rows: ROWS, virtual: true },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    const wrap = g.querySelector(".c-data-grid__wrap");
    await expect(wrap).toBeTruthy();
    const rows = table.querySelectorAll("tbody tr");
    await expect(rows.length).toBeLessThan(100);
  },
};

export const SortAndFilter = {
  args: { columns: COLS, rows: ROWS, filter: "Row 1" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toHaveClass(/c-data-grid/);
    const table = g.querySelector(".c-data-grid__table");
    await expect(table).toBeTruthy();
    const rows = table.querySelectorAll("tbody tr");
    await expect(rows.length).toBeLessThan(100);
  },
};

export const Reactivity = {
  args: { columns: COLS, rows: JSON.stringify(Array.from({ length: 5 }, (_, i) => ({ Name: `Row ${i}`, Value: i }))) },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-data-grid");
    await expect(g).toBeTruthy();
    const before = g.querySelectorAll("tbody tr").length;
    g.setAttribute("rows", JSON.stringify(Array.from({ length: 3 }, (_, i) => ({ Name: `New ${i}`, Value: i }))));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The rendered row set must follow the attribute; a no-op re-render keeps
    // the original rows and fails this assertion.
    const after = g.querySelectorAll("tbody tr").length;
    await expect(after).toBe(3);
    await expect(after).not.toBe(before);
    await expect(g.textContent).toContain("New 0");
  },
};