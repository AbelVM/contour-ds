import { expect } from "storybook/test";
import "../dist/wc/docs.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Docs",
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

export const Changelog = { ...makeStory("contour-changelog"), parameters: { contour: { maturity: "complete-widget" } } };
export const DocsShell = { ...makeStory("contour-docs-shell"), parameters: { contour: { maturity: "complete-widget" } } };
