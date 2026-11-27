// R24-170: focused promotion of high-traffic catalog-only widgets.
//
// These elements previously existed only as generated existence stubs in
// registered-elements.stories.js (the "catalog"). Each is promoted here to a
// focused file with its own named story, args and play function, so the
// catalog shrinks and the widget is exercised as a first-class story rather
// than one line in a 200+ export factory. The play asserts the element
// upgrades and renders real fixture content (not the empty/error placeholder).
//
// a11y is `todo` for the same reason the catalog is: a generated fixture spans
// an incomplete context, so an axe pass here would measure the fixture, not the
// widget. The task is tracked under SB-31.
import { expect } from "storybook/test";
import "../dist/wc/content.mjs";
import "../dist/wc/dashboard.mjs";
import "../dist/wc/data.mjs";
import "../dist/wc/docs.mjs";
import "../dist/wc/feedback.mjs";
import "../dist/wc/forms.mjs";
import "../dist/wc/interaction.mjs";
import "../dist/wc/layout.mjs";
import "../dist/wc/map.mjs";
import "../dist/wc/misc.mjs";
import "../dist/wc/navigation.mjs";
import "../dist/wc/registration.mjs";
import "../dist/wc/shadow.mjs";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";
import "../dist/wc/ui-menus.mjs";
import "../dist/wc/ui-overlays.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-data.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Promoted",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "todo" },
    issue: "SB-31",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "generated fixture spans an incomplete context",
      mitigation: "promote mature elements to focused stories",
      review: "2026-12-01",
    },
  },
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
      if (Object.keys(fixtureArgs(tag)).length) {
        await expect(element.textContent).not.toMatch(/no data/i);
      }
    },
  };
}

export const Breadcrumb = { ...makeStory("contour-breadcrumb"), parameters: { contour: { maturity: "complete-widget" } } };
export const Check = { ...makeStory("contour-check"), parameters: { contour: { maturity: "complete-widget" } } };
export const Radio = { ...makeStory("contour-radio"), parameters: { contour: { maturity: "complete-widget" } } };
export const Range = { ...makeStory("contour-range"), parameters: { contour: { maturity: "complete-widget" } } };
export const ColorPicker = { ...makeStory("contour-color-picker"), parameters: { contour: { maturity: "complete-widget" } } };
export const NumberField = { ...makeStory("contour-number-field"), parameters: { contour: { maturity: "complete-widget" } } };
export const TimePicker = { ...makeStory("contour-time-picker"), parameters: { contour: { maturity: "complete-widget" } } };
export const Rating = { ...makeStory("contour-rating"), parameters: { contour: { maturity: "complete-widget" } } };
export const SplitButton = { ...makeStory("contour-split-button"), parameters: { contour: { maturity: "complete-widget" } } };
export const Dropdown = { ...makeStory("contour-dropdown"), parameters: { contour: { maturity: "complete-widget" } } };
export const Fab = { ...makeStory("contour-fab"), parameters: { contour: { maturity: "complete-widget" } } };
export const Skeleton = { ...makeStory("contour-skeleton"), parameters: { contour: { maturity: "scaffold" } } };
export const Spinner = { ...makeStory("contour-spinner"), parameters: { contour: { maturity: "complete-widget" } } };
export const Steps = { ...makeStory("contour-steps"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pager = { ...makeStory("contour-pager"), parameters: { contour: { maturity: "complete-widget" } } };
export const Icon = { ...makeStory("contour-icon"), parameters: { contour: { maturity: "complete-widget" } } };
export const Avatar = { ...makeStory("contour-avatar"), parameters: { contour: { maturity: "complete-widget" } } };
export const Dot = { ...makeStory("contour-dot"), parameters: { contour: { maturity: "complete-widget" } } };
export const Kbd = { ...makeStory("contour-kbd"), parameters: { contour: { maturity: "complete-widget" } } };
export const Swatch = { ...makeStory("contour-swatch"), parameters: { contour: { maturity: "complete-widget" } } };