import { expect } from "storybook/test";
import "../dist/wc/data.mjs";

export default {
  title: "Contour/Data/Gauge",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" },
  },
  argTypes: {
    value: { control: "number" },
    max: { control: "number" },
  },
};

const render = (args = {}) => {
  const g = document.createElement("contour-gauge");
  g.setAttribute("value", args.value != null ? String(args.value) : "72");
  g.setAttribute("max", args.max != null ? String(args.max) : "100");
  g.setAttribute("heading", args.heading || "CPU");
  if (args.thresholds) g.setAttribute("thresholds", args.thresholds);
  if (args.unit) g.setAttribute("unit", args.unit);
  return g;
};

export const Default = {
  args: { value: "72", max: "100", heading: "CPU" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-gauge");
    await expect(g).toBeTruthy();
    await expect(g).toHaveClass(/c-gauge/);

    // The dial is the component: a gauge that renders its heading but no arc
    // is a label, not a gauge.
    const dial = g.querySelector(".c-gauge__dial");
    await expect(dial).toBeTruthy();
    await expect(dial.querySelector(".c-gauge__track")).toBeTruthy();

    // 72 of 100 is 72%, and the value has to be readable as text — the arc
    // alone carries no number for a screen reader.
    await expect(g.querySelector(".c-gauge__value")).toHaveTextContent("72");
    await expect(g.querySelector(".c-gauge__title")).toHaveTextContent("CPU");
  },
};

export const ThresholdsSelectABand = {
  args: {
    value: "85",
    heading: "Queue depth",
    thresholds: JSON.stringify([
      { value: 0, label: "ok" },
      { value: 70, label: "warn" },
      { value: 90, label: "crit" },
    ]),
  },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-gauge");
    // 85 falls in the 70..90 band, so the warn band is the selected one.
    // The band element carries the threshold's own label as text; the class is
    // always `c-gauge__band`, so the label is the only thing that distinguishes
    // one band from another.
    const band = g.querySelector(".c-gauge__band");
    await expect(band).toBeTruthy();
    await expect(band).toHaveTextContent("warn");
    // The zones are drawn as arcs along the track, not stacked on top of it.
    await expect(g.querySelectorAll(".c-gauge__dial path").length).toBeGreaterThan(1);
  },
};

export const OutOfRangeClamps = {
  args: { value: "150", max: "100", heading: "Saturation" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-gauge");
    // The readout is the reading, not a clamped percentage — 150 of 100 is the
    // truth and hiding it would be worse than showing it. What must not happen
    // is a NaN arc, which is what an unclamped ratio produces.
    await expect(g.querySelector(".c-gauge__value")).toHaveTextContent("150");
    const arc = g.querySelector(".c-gauge__dial path");
    await expect(arc).toBeTruthy();
    await expect(await arc.getAttribute("d")).not.toContain("NaN");
  },
};

export const EmptyStateSaysSo = {
  render: () => {
    const g = document.createElement("contour-gauge");
    g.setAttribute("heading", "Coverage");
    g.setAttribute("no-data-message", "No readings in view");
    return g;
  },
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-gauge");
    // No value is a state with words, not a dial drawn at zero.
    await expect(g.querySelector(".c-gauge__empty")).toHaveTextContent("No readings in view");
    await expect(g.querySelector(".c-gauge__dial")).toBeNull();
    await expect(g.querySelector(".c-gauge__title")).toHaveTextContent("Coverage");
  },
};

export const UnitIsPublished = {
  args: { value: "72", heading: "Throughput", unit: "req/s" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-gauge");
    // The unit has to reach the readout; a bare number with no unit is
    // ambiguous in a dashboard of mixed measures.
    await expect(g.textContent).toContain("req/s");
  },
};