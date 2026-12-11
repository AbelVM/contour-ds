import { expect } from "storybook/test";
import "../dist/wc/content.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Content",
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

export const Anchor = { ...makeStory("contour-anchor"), parameters: { contour: { maturity: "complete-widget" } } };
export const Brand = { ...makeStory("contour-brand"), parameters: { contour: { maturity: "complete-widget" } } };
export const Cta = { ...makeStory("contour-cta"), parameters: { contour: { maturity: "complete-widget" } } };
export const Diff = { ...makeStory("contour-diff"), parameters: { contour: { maturity: "complete-widget" } } };
export const DoDont = { ...makeStory("contour-do-dont"), parameters: { contour: { maturity: "complete-widget" } } };
export const Feature = { ...makeStory("contour-feature"), parameters: { contour: { maturity: "complete-widget" } } };
export const Flag = { ...makeStory("contour-flag"), parameters: { contour: { maturity: "complete-widget" } } };
export const Install = { ...makeStory("contour-install"), parameters: { contour: { maturity: "complete-widget" } } };
export const LandingFeatures = { ...makeStory("contour-landing-features"), parameters: { contour: { maturity: "complete-widget" } } };
export const Link = { ...makeStory("contour-link"), parameters: { contour: { maturity: "complete-widget" } } };
export const Linkish = { ...makeStory("contour-linkish"), parameters: { contour: { maturity: "complete-widget" } } };
export const Logos = { ...makeStory("contour-logos"), parameters: { contour: { maturity: "complete-widget" } } };
export const Plate = { ...makeStory("contour-plate"), parameters: { contour: { maturity: "complete-widget" } } };
export const Price = { ...makeStory("contour-price"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pricing = { ...makeStory("contour-pricing"), parameters: { contour: { maturity: "complete-widget" } } };
export const Prose = { ...makeStory("contour-prose"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pullquote = { ...makeStory("contour-pullquote"), parameters: { contour: { maturity: "complete-widget" } } };
export const SectionHead = { ...makeStory("contour-section-head"), parameters: { contour: { maturity: "complete-widget" } } };
export const Showcase = { ...makeStory("contour-showcase"), parameters: { contour: { maturity: "complete-widget" } } };
export const Testimonial = { ...makeStory("contour-testimonial"), parameters: { contour: { maturity: "complete-widget" } } };
