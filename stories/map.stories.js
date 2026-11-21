import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Map/Panel",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    title: { control: "text" },
  },
};

const render = (args = {}) => {
  const panel = document.createElement("contour-map-panel");
  panel.setAttribute("title", args.title || "Layers");
  return panel;
};

export const Default = {
  args: { title: "Layers" },
  render,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-map-panel");
    await expect(panel).toBeTruthy();
    await expect(panel).toHaveClass(/c-map-panel/);
    await expect(panel).toHaveAttribute("role", "region");
    await expect(panel).toHaveAttribute("aria-label", "Layers");
  },
};

export const AuthorLabelWins = {
  args: { title: "Layers" },
  render: (args = {}) => {
    const panel = render(args);
    // An author-supplied name is the author's, not the component's: a later
    // `title` change must not overwrite it.
    panel.setAttribute("aria-label", "Map layers");
    return panel;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-map-panel");
    await expect(panel).toHaveAttribute("aria-label", "Map layers");
    panel.setAttribute("title", "Updated");
    await expect(panel).toHaveAttribute("aria-label", "Map layers");
  },
};

export const TitleFollows = {
  args: { title: "Layers" },
  render,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-map-panel");
    await expect(panel).toHaveAttribute("aria-label", "Layers");
    // When the name is the one the component generated, it follows the title
    // rather than going stale.
    panel.setAttribute("title", "Updated");
    await expect(panel).toHaveAttribute("aria-label", "Updated");
  },
};
