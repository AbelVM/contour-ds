import { expect } from "storybook/test";
import "../dist/wc/data-series.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Data Series",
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

export const Donut = { ...makeStory("contour-donut"), parameters: { contour: { maturity: "complete-widget" } } };
export const Instrument = { ...makeStory("contour-instrument"), parameters: { contour: { maturity: "complete-widget" } } };
export const Survey = { ...makeStory("contour-survey"), parameters: { contour: { maturity: "complete-widget" } } };
export const Threshold = { ...makeStory("contour-threshold"), parameters: { contour: { maturity: "complete-widget" } } };
export const TimeSeries = { ...makeStory("contour-time-series"), parameters: { contour: { maturity: "complete-widget" } } };
export const WidgetState = { ...makeStory("contour-widget-state"), parameters: { contour: { maturity: "complete-widget" } } };
