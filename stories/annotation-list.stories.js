import { expect, userEvent } from "storybook/test";
import "../dist/wc/ui-overlays.mjs";

export default {
  title: "Contour/Overlays/AnnotationList",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget", block: "c-annotation-list" },
  },
  argTypes: {
    label: { control: "text", description: "Accessible name for the list." },
    items: { control: "text", description: "JSON array of `{ label, kind }` annotations." },
    selected: { control: "text", description: "Label of the selected annotation." },
  },
};

const ITEMS = JSON.stringify([
  { label: "Gate A", kind: "pin" },
  { label: "Gate B", kind: "pin" },
]);

const render = (args = {}) => {
  const el = document.createElement("contour-annotation-list");
  el.setAttribute("label", args.label || "Annotations");
  el.setAttribute("items", args.items || ITEMS);
  if (args.selected) el.setAttribute("selected", args.selected);
  return el;
};

export const Default = {
  args: { label: "Annotations", items: ITEMS },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-annotation-list");
    await expect(el).toHaveClass(/c-annotation-list/);
    await expect(el).toHaveAttribute("role", "list");
    await expect(el).toHaveAttribute("aria-label", "Annotations");
    const rows = el.querySelectorAll(".c-annotation-list__item");
    await expect(rows.length).toBe(2);
    await expect(rows[0]).toHaveTextContent(/Gate A/);
    await expect(rows[1]).toHaveTextContent(/Gate B/);
  },
};

export const Selected = {
  args: { label: "Annotations", items: ITEMS, selected: "Gate B" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-annotation-list");
    const rows = el.querySelectorAll(".c-annotation-list__item");
    await expect(rows[0]).not.toHaveClass(/is-selected/);
    await expect(rows[1]).toHaveClass(/is-selected/);
  },
};

export const SelectEvent = {
  args: { label: "Annotations", items: ITEMS },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-annotation-list");
    const selected = new Promise((resolve) => {
      el.addEventListener("contour:select", (event) => resolve(event.detail), { once: true });
    });
    const secondRow = el.querySelectorAll(".c-annotation-list__item")[1];
    await userEvent.click(secondRow.querySelector('button[data-action="select"]'));
    const detail = await selected;
    await expect(detail).toEqual({ index: 1, label: "Gate B", key: "Gate B" });
    // Selection re-renders the rows, so re-query before asserting the class.
    const rows = el.querySelectorAll(".c-annotation-list__item");
    await expect(rows[1]).toHaveClass(/is-selected/);
  },
};

export const RemoveEvent = {
  args: { label: "Annotations", items: ITEMS },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-annotation-list");
    const removed = new Promise((resolve) => {
      el.addEventListener("contour:annotation-action", (event) => resolve(event.detail), { once: true });
    });
    const firstRow = el.querySelector(".c-annotation-list__item");
    await userEvent.click(firstRow.querySelector('button[data-action="remove"]'));
    const detail = await removed;
    await expect(detail).toEqual({ action: "remove", label: "Gate A", kind: "pin" });
    await expect(el.querySelectorAll(".c-annotation-list__item").length).toBe(1);
    await expect(el).toHaveTextContent(/Gate B/);
  },
};

// Per-state matrix (R34-65): the list in each state a consumer meets.
export const StateMatrix = {
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const list = (args = {}) => {
      const el = document.createElement("contour-annotation-list");
      el.setAttribute("label", args.label || "Annotations");
      el.setAttribute("items", args.items || ITEMS);
      if (args.selected) el.setAttribute("selected", args.selected);
      return el;
    };

    grid.appendChild(cell("default", list()));
    grid.appendChild(cell("selected", list({ selected: "Gate A" })));
    grid.appendChild(cell("single", list({ items: JSON.stringify([{ label: "Only gate" }]) })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(list({ label: "التعليقات", items: JSON.stringify([{ label: "البوابة أ" }, { label: "البوابة ب" }]) }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(list());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(list());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-annotation-list").length).toBe(6);
    await expect(canvasElement.querySelector('[data-state="selected"] .c-annotation-list__item')).toHaveClass(/is-selected/);
    await expect(canvasElement.querySelector('[data-state="single"] .c-annotation-list__item')).toBeTruthy();
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
