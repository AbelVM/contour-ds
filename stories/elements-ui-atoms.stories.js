import { expect } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements/Ui Atoms",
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

export const AvatarGroup = { ...makeStory("contour-avatar-group"), parameters: { contour: { maturity: "complete-widget" } } };
export const BadgeOverflow = { ...makeStory("contour-badge-overflow"), parameters: { contour: { maturity: "complete-widget" } } };
export const Datamark = { ...makeStory("contour-datamark"), parameters: { contour: { maturity: "complete-widget" } } };
export const DestructiveHint = { ...makeStory("contour-destructive-hint"), parameters: { contour: { maturity: "complete-widget" } } };
export const Divider = { ...makeStory("contour-divider"), parameters: { contour: { maturity: "complete-widget" } } };
export const IconBadge = { ...makeStory("contour-icon-badge"), parameters: { contour: { maturity: "complete-widget" } } };
export const Mark = { ...makeStory("contour-mark"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pill = { ...makeStory("contour-pill"), parameters: { contour: { maturity: "complete-widget" } } };
export const SkeletonGroup = { ...makeStory("contour-skeleton-group"), parameters: { contour: { maturity: "complete-widget" } } };
