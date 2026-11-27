import { expect, userEvent, waitFor } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";
import "../dist/wc/ui-menus.mjs";
import "../dist/wc/ui-overlays.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-data.mjs";

export default {
  title: "Contour/Data/VirtualList",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    items: { control: "text" },
    "item-height": { control: "text" },
    orientation: { control: "text" },
    sticky: { control: "boolean" },
  },
};

const ITEMS = JSON.stringify(Array.from({ length: 200 }, (_, i) => `Item ${i}`));

const render = (args = {}) => {
  const v = document.createElement("contour-virtual-list");
  v.setAttribute("items", args.items || ITEMS);
  if (args["item-height"]) v.setAttribute("item-height", args["item-height"]);
  if (args.orientation) v.setAttribute("orientation", args.orientation);
  if (args.sticky) v.setAttribute("sticky", "");
  return v;
};

const rows = (v) => Array.from(v.querySelectorAll(".c-virtual-list__item"));

export const Windowing = {
  args: { items: ITEMS, "item-height": "28" },
  render,
  play: async ({ canvasElement }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    await expect(v).toBeTruthy();
    await expect(v).toHaveClass(/c-virtual-list/);
    await expect(v).toHaveAttribute("role", "list");
    const scroller = v.querySelector(".c-virtual-list__scroller");
    await expect(scroller).toBeTruthy();

    // A windowed list renders a slice, not all 200 rows.
    await expect(rows(v).length).toBeGreaterThan(0);
    await expect(rows(v).length).toBeLessThan(200);
    // Each row publishes its place in the whole set, so "item 3 of 1,000" is
    // not read as "item 3 of 12".
    await expect(rows(v)[0]).toHaveAttribute("aria-setsize", "200");
    await expect(rows(v)[0]).toHaveAttribute("aria-posinset", "1");
  },
};

export const MeasuredHeights = {
  args: { items: ITEMS, "item-height": "auto" },
  render,
  play: async ({ canvasElement }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    await expect(v).toBeTruthy();
    const scroller = v.querySelector(".c-virtual-list__scroller");
    await expect(scroller).toBeTruthy();
    // Auto height measures a frame, then windows; it must settle below the
    // full set rather than keeping all 200 rows mounted.
    await waitFor(() => expect(rows(v).length).toBeLessThan(200));
    await expect(rows(v).length).toBeGreaterThan(0);
  },
};

export const Horizontal = {
  args: { items: ITEMS, orientation: "horizontal" },
  render,
  play: async ({ canvasElement }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    await expect(v).toBeTruthy();
    const scroller = v.querySelector(".c-virtual-list__scroller");
    const inner = v.querySelector(".c-virtual-list__inner");
    await expect(scroller.style.overflowX).toBe("auto");
    await expect(scroller.style.overflowY).toBe("hidden");
    await expect(inner.style.display).toBe("flex");
  },
};

export const Keyboard = {
  args: { items: ITEMS, "item-height": "28" },
  render,
  play: async ({ canvasElement }) => {
    const v = canvasElement.querySelector("contour-virtual-list");
    const first = rows(v)[0];
    first.focus();
    await expect(document.activeElement).toBe(first);

    await userEvent.keyboard("{ArrowDown}");
    // ArrowDown moves focus to the next row and moves the single tab stop.
    await expect(document.activeElement).toBe(rows(v)[1]);
    await expect(rows(v)[1]).toHaveAttribute("tabindex", "0");
    await expect(rows(v)[0]).toHaveAttribute("tabindex", "-1");
  },
};
