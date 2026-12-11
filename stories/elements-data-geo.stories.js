import { expect } from "storybook/test";
import "../dist/wc/data-geo.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Data Geo",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" } },
};

function makeStory(tag) {
  return {
    args: fixtureArgs(tag),
    argTypes: controlsForTag(tag),
    render: (args) => {
      const element = applyFixture(document.createElement(tag), tag);
      for (const [name, value] of Object.entries(args)) {
        if (value === undefined) continue;
        element.setAttribute(name, String(value));
      }
      return element;
    },
    play: async ({ canvasElement }) => {
      const element = canvasElement.querySelector(tag);
      await expect(element).toBeTruthy();
      await expect(customElements.get(tag)).toBeTruthy();
    },
  };
}

export const ChartGrid = { ...makeStory("contour-chart-grid"), parameters: { contour: { maturity: "complete-widget" } } };
export const Compare = { ...makeStory("contour-compare"), parameters: { contour: { maturity: "complete-widget" } } };
export const Plot = { ...makeStory("contour-contour-plot"), parameters: { contour: { maturity: "complete-widget" } } };
export const Heatmap = { ...makeStory("contour-heatmap"), parameters: { contour: { maturity: "complete-widget" } } };
export const Measure = { ...makeStory("contour-measure"), parameters: { contour: { maturity: "complete-widget" } } };
