import { expect } from "storybook/test";
import "../dist/wc/data.mjs";

export default {
  title: "Contour/Data/Pivot",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    rows: { control: "text" },
    columns: { control: "text" },
    values: { control: "text" },
    data: { control: "text" },
  },
};

const render = (args = {}) => {
  const p = document.createElement("contour-pivot");
  if (args.rows) p.setAttribute("rows", args.rows);
  if (args.columns) p.setAttribute("columns", args.columns);
  if (args.values) p.setAttribute("values", args.values);
  if (args.data) p.setAttribute("data", args.data);
  return p;
};

export const Default = {
  args: {
    rows: "North,South",
    columns: "A,B",
    values: "revenue",
    data: JSON.stringify([
      { row: "North", col: "A", value: 100 },
      { row: "North", col: "B", value: 200 },
      { row: "South", col: "A", value: 150 },
    ]),
  },
  render,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-pivot");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-pivot/);
    const table = p.querySelector("table");
    await expect(table).toHaveAttribute("role", "grid");
    // Two row headers plus the corner, two column headers plus the corner.
    await expect(table).toHaveAttribute("aria-rowcount", "3");
    await expect(table).toHaveAttribute("aria-colcount", "3");
    // The toolbar is part of the component, not the author's markup.
    await expect(p.querySelector(".c-pivot__filter")).toBeTruthy();
    const agg = p.querySelector(".c-pivot__aggregate");
    await expect(agg).toBeTruthy();
    await expect(agg.querySelectorAll("option").length).toBe(5);
  },
};

export const AggregateEvent = {
  args: {
    rows: "North,South",
    columns: "A,B",
    values: "revenue",
    data: JSON.stringify([
      { row: "North", col: "A", value: 100 },
      { row: "North", col: "B", value: 200 },
    ]),
  },
  render,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-pivot");
    let aggregate = null;
    p.addEventListener("contour:aggregate", (event) => { aggregate = event.detail; });

    const select = p.querySelector(".c-pivot__aggregate");
    select.value = "avg";
    select.dispatchEvent(new Event("change", { bubbles: true }));

    await expect(p).toHaveAttribute("aggregate", "avg");
    await expect(aggregate).not.toBeNull();
    await expect(aggregate.aggregate).toBe("avg");
  },
};

export const FilterEvent = {
  args: {
    rows: "North,South",
    columns: "A,B",
    values: "revenue",
    data: JSON.stringify([
      { row: "North", col: "A", value: 100 },
      { row: "South", col: "B", value: 200 },
    ]),
  },
  render,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-pivot");
    let filtered = null;
    p.addEventListener("contour:filter", (event) => { filtered = event.detail; });

    const input = p.querySelector(".c-pivot__filter");
    input.value = "north";
    input.dispatchEvent(new Event("input", { bubbles: true }));

    await expect(p).toHaveAttribute("filter", "north");
    await expect(filtered).not.toBeNull();
    await expect(filtered.query).toBe("north");
  },
};
