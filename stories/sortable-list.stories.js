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

export const SwipeToReveal = {
  render: () => {
    const s = document.createElement("contour-sortable-list");
    s.setAttribute("items", JSON.stringify(["First", "Second"]));
    s.setAttribute("reveal", JSON.stringify(["Archive", "Delete"]));
    return s;
  },
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sortable-list");
    const row = s.querySelector(".c-sortable-list__item.has-reveal");
    await expect(row).toBeTruthy();
    await expect(row.querySelectorAll(".c-sortable-list__reveal-btn").length).toBe(2);
    // A touch swipe left past the threshold opens the reveal layer.
    row.dispatchEvent(new PointerEvent("pointerdown", { clientX: 200, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 80, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: 80, pointerType: "touch", bubbles: true }));
    await expect(row).toHaveClass(/is-open/);
    // A reveal action emits its intent and closes the row.
    const seen = [];
    s.addEventListener("contour:row-action", (e) => seen.push(e.detail.label));
    row.querySelector(".c-sortable-list__reveal-btn").click();
    expect(seen.length).toBe(1);
    await expect(row).not.toHaveClass(/is-open/);
  },
};
