import { expect } from "storybook/test";
import "../dist/wc/data-readout.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Data Readout",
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

export const Readout = { ...makeStory("contour-readout"), parameters: { contour: { maturity: "complete-widget" } } };
