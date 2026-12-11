import { expect } from "storybook/test";
import "../dist/wc/misc.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Misc",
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

export const Advanced = { ...makeStory("contour-advanced"), parameters: { contour: { maturity: "complete-widget" } } };
export const Affordance = { ...makeStory("contour-affordance"), parameters: { contour: { maturity: "complete-widget" } } };
export const Affordances = { ...makeStory("contour-affordances"), parameters: { contour: { maturity: "complete-widget" } } };
export const Reserved = { ...makeStory("contour-reserved"), parameters: { contour: { maturity: "complete-widget" } } };
export const ResizeObserver = { ...makeStory("contour-resize-observer"), parameters: { contour: { maturity: "complete-widget" } } };
export const ThemeScope = { ...makeStory("contour-theme-scope"), parameters: { contour: { maturity: "complete-widget" } } };
