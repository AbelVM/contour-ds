// R24-170: focused promotion of high-traffic catalog-only widgets.
//
// These elements previously existed only as generated existence stubs in
// registered-elements.stories.js (the "catalog"). Each is promoted here to a
// focused file with its own named story, args and play function, so the
// catalog shrinks and the widget is exercised as a first-class story rather
// than one line in a 200+ export factory.
//
// The interactive form controls (check, radio, number-field, colour, time,
// range, rating) now live in their own focused files (check.stories.js,
// radio-control.stories.js, number-field.stories.js, color-picker.stories.js,
// time-picker.stories.js, range.stories.js, rating.stories.js) with
// StateMatrix stories and a11y `error`. What remains here is the display /
// menu widgets, each with a bespoke play that drives its real interaction
// (open a menu, select an item, activate a step, press a swatch) and asserts
// the `contour:*` event and the visible state — not mere existence.
//
// a11y stays `todo` for this file only: several stories render menu/popover
// chrome whose axe context is the fixture, not the widget. The task is
// tracked under SB-31; promote a widget to its own file (a11y `error`) as
// its fixture matures, as the form controls above did.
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
      review: "2027-01-09",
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

// ── Bespoke interactive widgets ─────────────────────────────────────────────
// Each drives the widget's real interaction and asserts the `contour:*` event
// plus the visible state — the behaviour a consumer depends on.

export const Breadcrumb = {
  render: () => {
    const el = document.createElement("contour-breadcrumb");
    el.setAttribute("items", JSON.stringify([
      { label: "Routes", href: "#routes" },
      { label: "North loop", href: "#north-loop" },
      { label: "Stops" },
    ]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-breadcrumb");
    await expect(el).toHaveClass(/c-breadcrumb/);
    await expect(el).toHaveAttribute("role", "navigation");
    const links = el.querySelectorAll("a");
    await expect(links.length).toBe(2);
    await expect(el.querySelector('[aria-current="page"]')).toHaveTextContent("Stops");
    const stepped = new Promise((resolve) => {
      el.addEventListener("contour:step-select", (event) => resolve(event.detail), { once: true });
    });
    // A hash href would navigate the test iframe away; the host owns routing.
    el.addEventListener("click", (event) => event.preventDefault(), { capture: true });
    await userEvent.click(links[0]);
    const detail = await stepped;
    await expect(detail).toEqual({ index: 0, label: "Routes", href: "#routes" });
  },
};

export const SplitButton = {
  render: () => {
    const el = document.createElement("contour-split-button");
    el.setAttribute("label", "Export");
    el.setAttribute("menu", JSON.stringify(["CSV", "GeoJSON"]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-split-button");
    await expect(el).toHaveClass(/c-split-button/);
    const activated = new Promise((resolve) => {
      el.addEventListener("contour:activate", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(el.querySelector(".c-split-button__main"));
    await expect((await activated).label).toBe("Export");
    // The toggle opens the menu; choosing an item selects and closes it.
    await userEvent.click(el.querySelector(".c-split-button__toggle"));
    const menu = el.querySelector(".c-split-button__menu");
    await expect(menu.hidden).toBe(false);
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:select", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(menu.querySelectorAll(".c-menu__item")[1]);
    await expect(await selected).toEqual({ label: "GeoJSON", index: 1 });
    await expect(menu.hidden).toBe(true);
  },
};

export const Dropdown = {
  render: () => {
    const el = document.createElement("contour-dropdown");
    el.setAttribute("label", "Route actions");
    el.setAttribute("items", JSON.stringify(["Open", "Duplicate", "Remove"]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-dropdown");
    await expect(el).toHaveClass(/c-dropdown/);
    const trigger = el.querySelector(".c-dropdown__trigger");
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const menu = el.querySelector(".c-dropdown__menu");
    await expect(menu.hidden).toBe(false);
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:select", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(menu.querySelectorAll(".c-menu__item")[1]);
    await expect(await selected).toEqual({ index: 1, value: "Duplicate" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const Fab = {
  render: () => {
    const el = document.createElement("contour-fab");
    el.setAttribute("label", "Add route");
    el.setAttribute("icon", "i-plus");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-fab");
    await expect(el).toHaveClass(/c-fab/);
    await expect(el).toHaveAttribute("aria-label", "Add route");
    await expect(el.querySelector("svg use")).toBeTruthy();
    let activated = 0;
    el.addEventListener("contour:activate", () => { activated += 1; });
    await userEvent.click(el);
    await expect(activated).toBe(1);
  },
};

export const Steps = {
  render: () => {
    const el = document.createElement("contour-steps");
    el.setAttribute("steps", JSON.stringify([
      { title: "Plan", body: "Choose a route." },
      { title: "Review", body: "Confirm the result." },
    ]));
    el.setAttribute("current", "0");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-steps");
    await expect(el).toHaveClass(/c-steps/);
    const items = el.querySelectorAll(".c-steps__item");
    await expect(items.length).toBe(2);
    await expect(items[0]).toHaveAttribute("aria-current", "step");
    const activated = new Promise((resolve) => {
      el.addEventListener("contour:step-activate", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(items[1]);
    await expect(await activated).toEqual({ index: 1, title: "Review" });
    await expect(items[1]).toHaveAttribute("aria-current", "step");
  },
};

export const Swatch = {
  render: () => {
    const el = document.createElement("contour-swatch");
    el.setAttribute("color", "#2563eb");
    el.setAttribute("label", "Primary blue");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-swatch");
    await expect(el).toHaveClass(/c-swatch/);
    await expect(el).toHaveAttribute("aria-label", "Primary blue");
    await expect(el).toHaveAttribute("aria-pressed", "false");
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:select", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(el);
    await expect(await selected).toEqual({ value: "#2563eb" });
  },
};

export const SmallMultiples = {
  render: () => {
    const el = document.createElement("contour-small-multiples");
    el.setAttribute("label", "Routes");
    el.setAttribute("multiples", JSON.stringify([
      { label: "North loop", points: [1, 3, 2, 5] },
      { label: "Harbor path", points: [4, 2, 3, 1] },
    ]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-small-multiples");
    await expect(el).toHaveClass(/c-small-multiples/);
    const cells = el.querySelectorAll(".c-small-multiples__cell");
    await expect(cells.length).toBe(2);
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:select", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(cells[1]);
    const detail = await selected;
    await expect(detail.index).toBe(1);
    await expect(detail.label).toBe("Harbor path");
  },
};

export const SelectionGroup = {
  render: () => {
    const el = document.createElement("contour-selection-group");
    el.setAttribute("selected", "north");
    for (const [key, label] of [["north", "North loop"], ["harbor", "Harbor path"]]) {
      const child = document.createElement("button");
      child.type = "button";
      child.setAttribute("data-selection", key);
      child.textContent = label;
      el.appendChild(child);
    }
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-selection-group");
    await expect(el).toHaveClass(/c-selection-group/);
    const children = el.querySelectorAll("[data-selection]");
    await expect(children[0]).toHaveAttribute("data-selected", "true");
    await expect(children[1]).toHaveAttribute("data-selected", "false");
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:selection", (event) => resolve(event.detail), { once: true });
    });
    children[1].dispatchEvent(new CustomEvent("contour:select", {
      bubbles: true, composed: true, detail: { value: "harbor" },
    }));
    await expect(await selected).toEqual({ value: "harbor", mode: "single" });
    await expect(children[1]).toHaveAttribute("data-selected", "true");
  },
};

// ── Display widgets (generic strengthened play) ─────────────────────────────

export const Skeleton = { ...makeStory("contour-skeleton"), parameters: { contour: { maturity: "scaffold" } } };
export const Spinner = { ...makeStory("contour-spinner"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pager = { ...makeStory("contour-pager"), parameters: { contour: { maturity: "complete-widget" } } };
export const Icon = { ...makeStory("contour-icon"), parameters: { contour: { maturity: "complete-widget" } } };
export const Avatar = { ...makeStory("contour-avatar"), parameters: { contour: { maturity: "complete-widget" } } };
export const Dot = { ...makeStory("contour-dot"), parameters: { contour: { maturity: "complete-widget" } } };
export const Kbd = { ...makeStory("contour-kbd"), parameters: { contour: { maturity: "complete-widget" } } };
