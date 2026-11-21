import { expect, userEvent, waitFor } from "storybook/test";
import "../dist/wc/interaction.mjs";

export default {
  title: "Contour/Interaction/SortableList",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    items: { control: "text" },
  },
};

const render = (args = {}) => {
  const s = document.createElement("contour-sortable-list");
  if (args.items) s.setAttribute("items", args.items);
  return s;
};

const labels = (s) => Array.from(s.querySelectorAll(".c-sortable-list__label")).map((n) => n.textContent);

export const Default = {
  args: { items: JSON.stringify(["First", "Second", "Third"]) },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-sortable-list/);
    await expect(labels(s)).toEqual(["First", "Second", "Third"]);
    // The handle is a named control, not a bare glyph.
    const handle = s.querySelector(".c-sortable-list__handle");
    await expect(handle).toHaveAttribute("role", "button");
    await expect(handle).toHaveAttribute("aria-label", "Reorder First");
  },
};

export const KeyboardReorder = {
  args: { items: JSON.stringify(["First", "Second", "Third"]) },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    let reorder = null;
    s.addEventListener("contour:reorder", (event) => { reorder = event.detail; });

    const handle = s.querySelector(".c-sortable-list__handle");
    handle.focus();
    await userEvent.keyboard("{ArrowDown}");

    // The permutation is persisted on `order` and the DOM follows it, so a
    // later re-render cannot revert the move.
    await waitFor(() => expect(s.getAttribute("order")).toBe("[1,0,2]"));
    await expect(labels(s)).toEqual(["Second", "First", "Third"]);
    await expect(reorder).not.toBeNull();
    await expect(reorder.from).toBe(0);
    await expect(reorder.to).toBe(1);
  },
};

export const Reactivity = {
  args: { items: JSON.stringify(["A", "B"]) },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    await expect(labels(s)).toEqual(["A", "B"]);
    s.setAttribute("items", JSON.stringify(["X", "Y", "Z"]));
    await expect(labels(s)).toEqual(["X", "Y", "Z"]);
  },
};
