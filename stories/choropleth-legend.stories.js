import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

const BREAKS = JSON.stringify([0, 25, 50, 75, 100]);
const CLASSES = JSON.stringify([
  { label: "Low", color: "var(--chart-seq-2)", count: 140 },
  { label: "Moderate", color: "var(--chart-seq-4)", count: 96 },
  { label: "High", color: "var(--chart-seq-6)", count: 41 },
  { label: "Very high", color: "var(--chart-seq-7)", count: 12 },
]);
const HISTOGRAM = JSON.stringify([
  { from: 0, to: 25, count: 140 },
  { from: 25, to: 50, count: 96 },
  { from: 50, to: 75, count: 41 },
  { from: 75, to: 100, count: 12 },
]);

export default {
  title: "Contour/Data/ChoroplethLegend",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    label: { control: "text" },
    method: { control: "text" },
    breaks: { control: "text" },
    classes: { control: "text" },
    histogram: { control: "text" },
    min: { control: "text" },
    max: { control: "text" },
  },
};

const render = (args = {}) => {
  const legend = document.createElement("contour-choropleth-legend");
  legend.setAttribute("label", args.label || "Population density");
  legend.setAttribute("method", args.method || "quantile");
  legend.setAttribute("breaks", args.breaks || BREAKS);
  legend.setAttribute("classes", args.classes || CLASSES);
  legend.setAttribute("histogram", args.histogram || HISTOGRAM);
  legend.setAttribute("min", args.min ?? "0");
  legend.setAttribute("max", args.max ?? "100");
  return legend;
};

export const Default = {
  args: { label: "Population density", method: "quantile", breaks: BREAKS, classes: CLASSES, histogram: HISTOGRAM, min: "0", max: "100" },
  render,
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-choropleth-legend");
    await expect(legend).toHaveClass(/c-choropleth-legend/);
    await expect(legend.querySelector(".c-choropleth-legend__title")).toHaveTextContent("Population density");
    const rows = legend.querySelectorAll(".c-choropleth-legend__class");
    await expect(rows.length).toBe(4);
    await expect(rows[0]).toHaveAttribute("aria-pressed", "true");
    await expect(rows[0].querySelector(".c-choropleth-legend__class-count")).toHaveTextContent("140");
    await expect(legend.querySelectorAll(".c-choropleth-legend__histogram rect").length).toBe(4);
    const handles = legend.querySelectorAll(".c-choropleth-legend__break-input");
    await expect(handles.length).toBe(3);
    await expect(handles[0]).toHaveAttribute("min", "0");
    await expect(handles[0]).toHaveAttribute("max", "100");
    let detail = null;
    legend.addEventListener("contour:break-change", (e) => { detail = e.detail; }, { once: true });
    handles[0].value = "30";
    handles[0].dispatchEvent(new Event("change", { bubbles: true }));
    await expect(detail).toEqual({ breaks: [0, 30, 50, 75, 100], value: 30, index: 1 });
  },
};

export const MethodSwitch = {
  args: { label: "Population density", method: "quantile", breaks: BREAKS, classes: CLASSES, histogram: HISTOGRAM, min: "0", max: "100" },
  render,
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-choropleth-legend");
    const methods = legend.querySelectorAll(".c-choropleth-legend__method");
    await expect(methods.length).toBe(3);
    await expect(methods[0]).toHaveAttribute("aria-pressed", "true");
    let detail = null;
    legend.addEventListener("contour:break-change", (e) => { detail = e.detail; }, { once: true });
    methods[2].click();
    await expect(detail.method).toBe("natural");
    // Controlled: the element never writes its own observed `method`
    // attribute (wc-contract re-entrancy arm); the consumer writes it back.
    await expect(legend).toHaveAttribute("method", "quantile");
    await expect(legend.querySelectorAll(".c-choropleth-legend__method")[2]).toHaveAttribute("aria-pressed", "true");
  },
};
