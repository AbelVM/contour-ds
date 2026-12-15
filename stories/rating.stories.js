import { expect, userEvent } from "storybook/test";
import "../dist/wc/ui-pickers.mjs";

export default {
  title: "Contour/Forms/Rating",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget", block: "c-rating" },
  },
  argTypes: {
    value: { control: "number", description: "Current rating (0 = unrated)." },
    max: { control: "number", description: "Number of stars." },
    color: { control: "text", description: "Fill colour for rated stars." },
    readonly: { control: "boolean", description: "Stars cannot be changed." },
    disabled: { control: "boolean", description: "Stars are disabled." },
    name: { control: "text", description: "Form field name." },
  },
};

const render = (args = {}) => {
  const el = document.createElement("contour-rating");
  el.setAttribute("value", String(args.value ?? 3));
  el.setAttribute("max", String(args.max ?? 5));
  if (args.color) el.setAttribute("color", args.color);
  if (args.readonly) el.setAttribute("readonly", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.name) el.setAttribute("name", args.name);
  return el;
};

export const Default = {
  args: { value: 3, max: 5 },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-rating");
    await expect(el).toHaveClass(/c-rating/);
    await expect(el).toHaveAttribute("role", "radiogroup");
    const stars = el.querySelectorAll(".c-rating__star");
    await expect(stars.length).toBe(5);
    await expect(stars[2]).toHaveAttribute("aria-checked", "true");
    await expect(stars[0]).toHaveClass(/c-rating__star--filled/);
    await expect(stars[4]).not.toHaveClass(/c-rating__star--filled/);
  },
};

export const SelectEvent = {
  args: { value: 3, max: 5 },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-rating");
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    const fifth = el.querySelectorAll(".c-rating__star")[4];
    await userEvent.click(fifth);
    const detail = await changed;
    await expect(detail).toEqual({ value: 5 });
    await expect(el).toHaveAttribute("value", "5");
    await expect(fifth).toHaveAttribute("aria-checked", "true");
  },
};

export const Readonly = {
  args: { value: 4, max: 5, readonly: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-rating");
    const stars = el.querySelectorAll(".c-rating__star");
    await expect(stars[0]).toBeDisabled();
    await expect(stars[0]).toHaveAttribute("aria-disabled", "true");
  },
};

export const Disabled = {
  args: { value: 2, max: 5, disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-rating");
    await expect(el.querySelector(".c-rating__star")).toBeDisabled();
  },
};

// Per-state matrix (R34-65): the rating in each state a consumer meets.
export const StateMatrix = {
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const rating = (args = {}) => {
      const el = document.createElement("contour-rating");
      el.setAttribute("value", String(args.value ?? 0));
      el.setAttribute("max", "5");
      if (args.readonly) el.setAttribute("readonly", "");
      if (args.disabled) el.setAttribute("disabled", "");
      return el;
    };

    grid.appendChild(cell("unrated", rating()));
    grid.appendChild(cell("rated", rating({ value: 4 })));
    grid.appendChild(cell("readonly", rating({ value: 4, readonly: true })));
    grid.appendChild(cell("disabled", rating({ value: 2, disabled: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(rating({ value: 3 }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(rating({ value: 3 }));
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(rating({ value: 3 }));
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-rating").length).toBe(7);
    await expect(canvasElement.querySelector('[data-state="rated"] contour-rating')).toHaveAttribute("value", "4");
    await expect(canvasElement.querySelector('[data-state="readonly"] contour-rating')).toHaveAttribute("readonly", "");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-rating')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
