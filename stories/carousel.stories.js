import { expect } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";
import "../dist/wc/ui-menus.mjs";
import "../dist/wc/ui-overlays.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-data.mjs";

export default {
  title: "Contour/Content/Carousel",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    autoplay: { control: "text" },
    index: { control: "text" },
  },
};

const render = (args = {}) => {
  const c = document.createElement("contour-carousel");
  c.setAttribute("items", args.items || JSON.stringify(["Slide 1", "Slide 2", "Slide 3"]));
  if (args.autoplay) c.setAttribute("autoplay", args.autoplay);
  if (args.index) c.setAttribute("index", args.index);
  return c;
};

export const Default = {
  args: {},
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-carousel");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-carousel/);
    const prev = c.querySelector(".c-carousel__prev");
    const next = c.querySelector(".c-carousel__next");
    await expect(prev).toBeTruthy();
    await expect(next).toBeTruthy();
  },
};

export const Autoplay = {
  args: { autoplay: "3000" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-carousel");
    await expect(c).toBeTruthy();
    await expect(c).toHaveAttribute("autoplay", "3000");
  },
};

export const Reactivity = {
  args: { index: "0" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-carousel");
    await expect(c).toBeTruthy();
    await expect(c.querySelector(".c-carousel__slide.is-active")).toHaveTextContent("Slide 1");
    c.setAttribute("index", "1");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The active slide is rendered output; a no-op re-render keeps Slide 1 active.
    await expect(c.querySelector(".c-carousel__slide.is-active")).toHaveTextContent("Slide 2");
  },
};