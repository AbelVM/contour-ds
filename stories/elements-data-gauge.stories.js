import { expect } from "storybook/test";
import "../dist/wc/data-gauge.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Data Gauge",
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

export const Axis = { ...makeStory("contour-axis"), parameters: { contour: { maturity: "complete-widget" } } };
export const Category = { ...makeStory("contour-category"), parameters: { contour: { maturity: "complete-widget" } } };
export const Delta = { ...makeStory("contour-delta"), parameters: { contour: { maturity: "complete-widget" } } };
export const StackedBar = { ...makeStory("contour-stacked-bar"), parameters: { contour: { maturity: "complete-widget" } } };
export const Stat = { ...makeStory("contour-stat"), parameters: { contour: { maturity: "complete-widget" } } };
