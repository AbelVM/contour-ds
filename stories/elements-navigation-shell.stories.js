import { expect } from "storybook/test";
import "../dist/wc/navigation-shell.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Navigation Shell",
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

export const Footer = { ...makeStory("contour-footer"), parameters: { contour: { maturity: "complete-widget" } } };
export const SchemeToggle = { ...makeStory("contour-scheme-toggle"), parameters: { contour: { maturity: "complete-widget" } } };
export const Toolbar = { ...makeStory("contour-toolbar"), parameters: { contour: { maturity: "complete-widget" } } };
