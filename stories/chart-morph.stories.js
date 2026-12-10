import { expect } from "storybook/test";
import "../dist/wc/data.mjs";

export default {
  title: "Contour/Data/ChartMorph",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

const SERIES = (values) => JSON.stringify([{ label: "Sales", type: "bar", values }]);

export const Morphing = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("series", SERIES(args.values || [1, 2, 3]));
    chart.setAttribute("data-animate", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toHaveAttribute("data-animate");
    chart.setAttribute("series", SERIES([6, 2, 9]));
    // R37-061: same series count + same mark type under data-animate → the
    // bars morph via Web Animations instead of swapping discretely.
    // (Manual poll: this Storybook expect build has no expect.poll.)
    let animations = 0;
    for (let i = 0; i < 40 && animations === 0; i++) {
      // Bars carry the animations; WebKit getAnimations() is self-only.
      const bar = chart.querySelector(".c-chart__bar");
      animations = bar ? bar.getAnimations().length : chart.getAnimations().length;
      if (animations === 0) await new Promise((r) => setTimeout(r, 25));
    }
    await expect(animations).toBeGreaterThan(0);
    await expect(chart.querySelectorAll(".c-chart__bar")).toHaveLength(3);
  },
};

export const Discrete = {
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("series", SERIES([1, 2, 3]));
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    chart.setAttribute("series", SERIES([6, 2, 9]));
    // Without data-animate the swap is discrete: no Web Animations at all.
    await expect(chart.getAnimations().length).toBe(0);
  },
};
