import { expect } from "storybook/test";
import "../dist/wc/ui-inputs.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Ui Inputs",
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

export const DateRange = { ...makeStory("contour-date-range"), parameters: { contour: { maturity: "complete-widget" } } };
export const PaletteEditor = { ...makeStory("contour-palette-editor"), parameters: { contour: { maturity: "complete-widget" } } };
export const ResponsiveContent = { ...makeStory("contour-responsive-content"), parameters: { contour: { maturity: "complete-widget" } } };
export const Shortcut = { ...makeStory("contour-shortcut"), parameters: { contour: { maturity: "complete-widget" } } };
