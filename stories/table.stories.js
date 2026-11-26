import { expect, userEvent } from "storybook/test";
import "../dist/wc/data.mjs";

export default {
  title: "Contour/Data/Table",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    columns: { control: "text" },
    rows: { control: "text" },
    page: { control: "text" },
    "page-size": { control: "text" },
    "sort-dir": { control: "text" },
  },
};

const COLS = JSON.stringify([{ key: "name", label: "Name" }, { key: "value", label: "Value" }]);
const ROWS = JSON.stringify([["Alpha", "1"], ["Beta", "2"]]);

export const Default = {
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("columns", args.columns || COLS);
    table.setAttribute("rows", args.rows || ROWS);
    if (args.page) table.setAttribute("page", args.page);
    if (args["page-size"]) table.setAttribute("page-size", String(args["page-size"]));
    if (args["sort-dir"]) table.setAttribute("sort-dir", String(args["sort-dir"]));
    wrap.appendChild(table);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    await expect(table).toBeTruthy();
    await expect(canvasElement.querySelector("table.c-table")).toBeTruthy();
    await expect(table.textContent).toContain("Alpha");
  },
};

export const Loading = {
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("loading", args.loading || "Loading…");
    wrap.appendChild(table);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    await expect(table).toBeTruthy();
    // The loading state renders its message; assert the rendered output, not
    // just that the element exists (which an empty render also satisfies).
    await expect(table.textContent).toContain("Loading");
    await expect(canvasElement.querySelector("table.c-table")).toBeFalsy();
  },
};

export const Empty = {
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("empty", args.empty || "No rows");
    wrap.appendChild(table);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    await expect(table).toBeTruthy();
    // Distinct from Loading: the empty state renders its own message and no rows.
    await expect(table.textContent).toContain("No rows");
    await expect(table.textContent).not.toContain("Loading");
  },
};

export const TableControlledRows = {
  render: Default.render,
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    table.rows = JSON.stringify([["Gamma", "3"]]);
    await expect(table).toHaveAttribute("rows", JSON.stringify([["Gamma", "3"]]));
    await expect(table.textContent).toContain("Gamma");
    await expect(table.textContent).not.toContain("Alpha");
  },
};

export const ErrorRetry = {
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("columns", args.columns || COLS);
    table.setAttribute("rows", args.rows || ROWS);
    if (args.page) table.setAttribute("page", args.page);
    table.setAttribute("error", "Could not load rows");
    table.setAttribute("retry", "Try again");
    wrap.appendChild(table);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    const wrapper = canvasElement.querySelector(".c-table-wrap");
    let detail = null;
    wrapper.addEventListener("contour:retry", (event) => { detail = event.detail; });
    await expect(canvasElement.textContent).toContain("Could not load rows");
    await userEvent.click(table.querySelector("button[data-action='retry']"));
    await expect(detail).toEqual({ src: null });
  },
};
