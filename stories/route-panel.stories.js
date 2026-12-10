import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

const LEGS = JSON.stringify([
  { mode: "walk", label: "Walk to Central Station", distance: "850 m", duration: "11 min" },
  {
    mode: "transit",
    label: "Metro M2 · 4 stops",
    distance: "3.2 km",
    duration: "9 min",
    steps: [
      { instruction: "Board at Central Station", distance: "0 m" },
      { instruction: "Ride 4 stops toward Northgate", distance: "3.2 km" },
      { instruction: "Exit at Museum Quarter", distance: "0 m" },
    ],
  },
  { mode: "walk", label: "Walk to destination", distance: "400 m", duration: "5 min" },
]);

export default {
  title: "Contour/Data/RoutePanel",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    label: { control: "text" },
    legs: { control: "text" },
    summary: { control: "text" },
  },
};

export const Default = {
  args: { label: "Route to Museum Quarter", legs: LEGS, summary: "4.5 km · 25 min · 1 transfer" },
  render: (args = {}) => {
    const panel = document.createElement("contour-route-panel");
    panel.setAttribute("label", args.label || "Route to Museum Quarter");
    panel.setAttribute("legs", args.legs || LEGS);
    if (args.summary) panel.setAttribute("summary", args.summary);
    return panel;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-route-panel");
    await expect(panel).toHaveClass(/c-route-panel/);
    const legs = panel.querySelectorAll(".c-route-panel__leg");
    await expect(legs.length).toBe(3);
    await expect(legs[1]).toHaveAttribute("aria-expanded", "false");
    legs[1].click();
    await expect(legs[1]).toHaveAttribute("aria-pressed", "true");
    await expect(legs[1]).toHaveAttribute("aria-expanded", "true");
    const steps = panel.querySelector(".c-route-panel__steps");
    await expect(steps.hidden).toBe(false);
    await expect(panel.querySelector(".c-route-panel__summary")).toHaveTextContent("4.5 km");
  },
};

export const NoSteps = {
  args: {
    label: "Route",
    legs: JSON.stringify([{ mode: "bike", label: "Cycle via riverside path", distance: "2.1 km", duration: "8 min" }]),
  },
  render: (args = {}) => {
    const panel = document.createElement("contour-route-panel");
    panel.setAttribute("label", args.label || "Route");
    panel.setAttribute("legs", args.legs);
    return panel;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-route-panel");
    await expect(panel.querySelectorAll(".c-route-panel__leg").length).toBe(1);
    await expect(panel.querySelector(".c-route-panel__steps")).toBeFalsy();
    await expect(panel.querySelector(".c-route-panel__summary")).toBeFalsy();
  },
};
