import { expect } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";

export default {
  title: "Contour/Foundations/Reactivity",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const render = (args = {}) => {
  const b = document.createElement("contour-badge");
  b.setAttribute("label", args.label || "Start");
  return b;
};

// R33-58: the `batch()` API. Three attribute writes inside one batch coalesce
// into a single render — renderCount advances by exactly one, not three.
export const BatchCoalescesRenders = {
  args: { label: "Start" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    const before = b.renderCount;
    b.batch(() => {
      b.setAttribute("label", "A");
      b.setAttribute("label", "B");
      b.setAttribute("label", "C");
    });
    await expect(b.renderCount).toBe(before + 1);
    await expect(canvasElement.textContent).toContain("C");
  },
};

// R33-59: the reactivity walkthrough. An observed-attribute change re-renders
// the element and the new value is reflected — the state the host owns travels
// through attributes, exactly as it does in a framework.
export const AttributeChangeReRenders = {
  args: { label: "Before" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Before");
    const before = b.renderCount;
    b.setAttribute("label", "After");
    await expect(b.renderCount).toBeGreaterThan(before);
    await expect(canvasElement.textContent).toContain("After");
    await expect(canvasElement.textContent).not.toContain("Before");
  },
};