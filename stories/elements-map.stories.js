import { expect } from "storybook/test";
import "../dist/wc/map.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Map",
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

export const Catchment = { ...makeStory("contour-catchment"), parameters: { contour: { maturity: "complete-widget" } } };
export const Compass = { ...makeStory("contour-compass"), parameters: { contour: { maturity: "complete-widget" } } };
export const Coordinate = { ...makeStory("contour-coordinate"), parameters: { contour: { maturity: "complete-widget" } } };
export const FlowMap = { ...makeStory("contour-flow-map"), parameters: { contour: { maturity: "complete-widget" } } };
export const Hexbin = { ...makeStory("contour-hexbin"), parameters: { contour: { maturity: "complete-widget" } } };
export const Isochrone = { ...makeStory("contour-isochrone"), parameters: { contour: { maturity: "complete-widget" } } };
export const MapFooter = { ...makeStory("contour-map-footer"), parameters: { contour: { maturity: "complete-widget" } } };
export const MapSlot = { ...makeStory("contour-map-slot"), parameters: { contour: { maturity: "complete-widget" } } };
export const Minimap = { ...makeStory("contour-minimap"), parameters: { contour: { maturity: "complete-widget" } } };
export const ScaleBar = { ...makeStory("contour-scale-bar"), parameters: { contour: { maturity: "complete-widget" } } };
export const SplitMap = { ...makeStory("contour-split-map"), parameters: { contour: { maturity: "complete-widget" } } };
