import { expect } from "storybook/test";
import "../dist/wc/map.mjs";
import "../dist/wc/data-chart.mjs";
import "../dist/wc/data-table.mjs";

// R31-122: focused stories for the map/data blocks added in review 31, so the
// new components are shown (not only registered) and their events are exercised.

export default {
  title: "Contour/Data/Map overlays",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

export const BasemapSwitcher = {
  render: () => {
    const el = document.createElement("contour-basemap-switcher");
    el.setAttribute("items", JSON.stringify([{ label: "Light", value: "light" }, { label: "Dark", value: "dark" }, { label: "Satellite", value: "sat" }]));
    el.setAttribute("value", "light");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-basemap-switcher");
    await expect(el).toBeTruthy();
    const items = el.querySelectorAll(".c-basemap-switcher__item");
    await expect(items.length).toBe(3);
    let style = null;
    el.addEventListener("contour:map-style", (e) => { style = e.detail; });
    items[1].click();
    await expect(style).not.toBeNull();
    await expect(style.style).toBe("dark");
  },
};

export const MapLegend = {
  render: () => {
    const el = document.createElement("contour-map-legend");
    el.setAttribute("items", JSON.stringify([{ label: "Routes", color: "var(--chart-1)" }, { label: "Stops", color: "var(--chart-2)" }]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-map-legend");
    await expect(el).toBeTruthy();
    await expect(el.querySelectorAll(".c-map-legend__item").length).toBe(2);
    const head = el.querySelector(".c-map-legend__head");
    await expect(head).toHaveAttribute("aria-expanded", "true");
    head.click();
    // The head is a generated node the base class rebuilds on re-render, so the
    // pre-click reference is detached after the toggle; re-query to read the
    // live node's reflected state.
    await expect(el.querySelector(".c-map-legend__head")).toHaveAttribute("aria-expanded", "false");
  },
};

export const ReferenceRule = {
  render: () => {
    const el = document.createElement("contour-reference-rule");
    el.setAttribute("direction", "horizontal");
    el.setAttribute("label", "Target");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-reference-rule");
    await expect(el).toHaveAttribute("data-direction", "horizontal");
    await expect(el.querySelector(".c-reference-rule__label")).toHaveTextContent("Target");
  },
};

export const ColumnPicker = {
  render: () => {
    const el = document.createElement("contour-column-picker");
    el.setAttribute("columns", JSON.stringify(["Name", "Value", "Region"]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-column-picker");
    await expect(el).toBeTruthy();
    const boxes = el.querySelectorAll(".c-column-picker__item input");
    await expect(boxes.length).toBe(3);
    let toggled = null;
    el.addEventListener("contour:column-toggle", (e) => { toggled = e.detail; });
    boxes[1].click();
    await expect(toggled).not.toBeNull();
    await expect(toggled.column).toBe("Value");
    await expect(toggled.visible).toBe(false);
  },
};