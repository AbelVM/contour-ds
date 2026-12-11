import { expect } from "storybook/test";
import "../dist/wc/layout.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Layout",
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

export const AnalysisStack = { ...makeStory("contour-analysis-stack"), parameters: { contour: { maturity: "complete-widget" } } };
export const App = { ...makeStory("contour-app"), parameters: { contour: { maturity: "complete-widget" } } };
export const AppBody = { ...makeStory("contour-app-body"), parameters: { contour: { maturity: "complete-widget" } } };
export const BtnGroup = { ...makeStory("contour-btn-group"), parameters: { contour: { maturity: "complete-widget" } } };
export const RangeScale = { ...makeStory("contour-range-scale"), parameters: { contour: { maturity: "complete-widget" } } };
export const SkipLink = { ...makeStory("contour-skip-link"), parameters: { contour: { maturity: "complete-widget" } } };
