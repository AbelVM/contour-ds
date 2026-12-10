import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Data/IsolineField",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    seed: { control: "number" },
    levels: { control: "number" },
  },
};

const frame = (el) => {
  const wrap = document.createElement("div");
  wrap.style.cssText = "inline-size: 100%; block-size: 12rem; border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden;";
  wrap.appendChild(el);
  return wrap;
};

export const Default = {
  args: { seed: 7, levels: 7 },
  render: (args = {}) => {
    const el = document.createElement("contour-isoline-field");
    el.setAttribute("seed", String(args.seed ?? 7));
    el.setAttribute("levels", String(args.levels ?? 7));
    return frame(el);
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-isoline-field");
    await expect(el).toHaveClass(/c-isoline-field/);
    const paths = el.querySelectorAll(".c-isoline-field__svg path");
    await expect(paths.length).toBeGreaterThan(3);
    const svg = el.querySelector("svg");
    await expect(svg).toHaveAttribute("aria-hidden", "true");
  },
};

export const AnotherSeed = {
  args: { seed: 42, levels: 5 },
  render: (args = {}) => {
    const el = document.createElement("contour-isoline-field");
    el.setAttribute("seed", String(args.seed ?? 42));
    el.setAttribute("levels", String(args.levels ?? 5));
    return frame(el);
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-isoline-field");
    await expect(el.querySelectorAll(".c-isoline-field__svg path").length).toBe(5);
  },
};
