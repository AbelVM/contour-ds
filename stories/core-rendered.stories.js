import { expect } from "storybook/test";
import "../dist/wc/feedback.mjs";

export default {
  title: "Contour/Foundations/Rendered signal",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "primitive" },
  },
};

const alert = (variant = "info") => {
  const el = document.createElement("contour-alert");
  el.setAttribute("variant", variant);
  el.setAttribute("title", "Lifecycle");
  el.setAttribute("body", "Rendered signal probe");
  return el;
};

export const UpdateComplete = {
  render: () => alert(),
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-alert");
    let announced = null;
    el.addEventListener("contour:rendered", (event) => { announced = event.detail; });

    const before = el.renderCount;
    el.setAttribute("variant", "danger");
    await el.updateComplete;

    // The promise resolves after the render the change caused — not before it,
    // and not on a timer. The event carries the count that produced it.
    await expect(el.renderCount).toBeGreaterThan(before);
    await expect(announced).not.toBeNull();
    await expect(announced.renderCount).toBe(el.renderCount);
    await expect(el.getAttribute("variant")).toBe("danger");
  },
};

export const FirstPaintEvent = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    // A listener attached before insertion still hears the first paint: the
    // event is announced one microtask after the render, not inside connect.
    const el = alert("success");
    let announced = null;
    el.addEventListener("contour:rendered", (event) => { announced = event.detail; });
    canvasElement.appendChild(el);
    await el.updateComplete;

    await expect(announced).not.toBeNull();
    await expect(announced.renderCount).toBe(1);
    await expect(el.renderCount).toBe(1);
    await expect(el.querySelector(".c-alert__title")).toBeTruthy();
  },
};