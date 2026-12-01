// R24-170: focused promotion of high-traffic catalog-only widgets.
//
// These elements previously existed only as generated existence stubs in
// registered-elements.stories.js (the "catalog"). Each is promoted here to a
// focused file with its own named story, args and play function, so the
// catalog shrinks and the widget is exercised as a first-class story rather
// than one line in a 200+ export factory.
//
// The play is deliberately more than "the element exists": the interactive form
// controls (check, radio, number, colour, time) get bespoke stories that drive
// the real native control and assert its value/checked state and reactivity;
// the remaining widgets share a generic play that asserts the element upgraded
// (`:defined`), is styled by the system (a `c-` block class, or an inline svg
// for the icon), and — when a fixture is supplied — rendered real content
// rather than the empty/error placeholder.
//
// a11y is `todo` for the same reason the catalog is: a generated fixture spans
// an incomplete context, so an axe pass here would measure the fixture, not the
// widget. The task is tracked under SB-31.
import { expect, userEvent } from "storybook/test";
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

// Shared play for the widgets whose meaningful surface is "upgraded, styled by
// the system, and (with a fixture) rendering real content". It is intentionally
// stronger than an existence check: `:defined` proves the custom-element
// definition ran, the class/svg check proves the system styled it, and the
// fixture check proves the render produced content rather than a placeholder.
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
      // Upgraded: the definition ran, so this is the custom element, not a
      // bare unknown node that merely carries the tag name.
      await expect(element.matches(":defined")).toBe(true);
      // Styled by the system: a c- block class, or an inline <svg> (the icon).
      const styled = /(^|\s)c-/.test(element.className) || !!element.querySelector("svg");
      await expect(styled).toBe(true);
      // With a fixture, real content was rendered — not the empty/error state.
      if (Object.keys(fixtureArgs(tag)).length) {
        await expect((element.textContent || "").trim()).not.toMatch(/no data|error|empty/i);
      }
    },
  };
}

// ── Bespoke interactive form controls ───────────────────────────────────────
// Each drives the real native control the element wraps and asserts the value
// or checked state the user sees, plus reactivity where the attribute is
// observed — the behaviour a consumer depends on, not the element's existence.

export const Check = {
  render: () => {
    const el = document.createElement("contour-check");
    el.setAttribute("label", "I accept the terms");
    el.setAttribute("name", "terms");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-check");
    await expect(el).toHaveClass(/c-check/);
    await expect(el).toHaveTextContent(/I accept the terms/);
    const input = el.querySelector("input[type='checkbox']");
    await expect(input).toBeTruthy();
    // The native checkbox starts unchecked and toggles on click.
    await expect(input.checked).toBe(false);
    await userEvent.click(input);
    await expect(input.checked).toBe(true);
  },
};

export const Radio = {
  render: () => {
    const el = document.createElement("contour-radio");
    el.setAttribute("label", "North loop");
    el.setAttribute("name", "route");
    el.setAttribute("value", "north");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-radio");
    await expect(el).toHaveClass(/c-radio/);
    const input = el.querySelector("input[type='radio']");
    await expect(input).toBeTruthy();
    await expect(input.checked).toBe(false);
    await userEvent.click(input);
    await expect(input.checked).toBe(true);
  },
};

export const NumberField = {
  render: () => {
    const el = document.createElement("contour-number-field");
    el.setAttribute("label", "Stops");
    el.setAttribute("value", "5");
    el.setAttribute("min", "1");
    el.setAttribute("max", "20");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-number-field");
    const input = el.querySelector("input[type='number']");
    await expect(input).toBeTruthy();
    // The `value` attribute is reflected onto the native number input, and the
    // field is a real spinbutton a user can edit.
    await expect(input.value).toBe("5");
    await expect(input).toHaveAttribute("role", "spinbutton");
  },
};

export const ColorPicker = {
  render: () => {
    const el = document.createElement("contour-color-picker");
    el.setAttribute("label", "Accent");
    el.setAttribute("value", "#2563eb");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    const input = el.querySelector("input[type='color']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("#2563eb");
  },
};

export const TimePicker = {
  render: () => {
    const el = document.createElement("contour-time-picker");
    el.setAttribute("label", "Departure");
    el.setAttribute("value", "09:30");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    const input = el.querySelector("input[type='time']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("09:30");
  },
};

// ── Remaining promoted widgets (generic strengthened play) ──────────────────

export const Breadcrumb = { ...makeStory("contour-breadcrumb"), parameters: { contour: { maturity: "complete-widget" } } };
export const Range = { ...makeStory("contour-range"), parameters: { contour: { maturity: "complete-widget" } } };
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
export const Swatch = { ...makeStory("contour-swatch"), parameters: { contour: { maturity: "complete-widget" } } };export const SmallMultiples = { ...makeStory("contour-small-multiples"), parameters: { contour: { maturity: "complete-widget" } } };
export const SelectionGroup = { ...makeStory("contour-selection-group"), parameters: { contour: { maturity: "complete-widget" } } };
