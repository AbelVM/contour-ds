import { expect } from "storybook/test";
import "../dist/wc/docs.mjs";

export default {
  title: "Contour/Docs/FileTree",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    items: { control: "text" },
  },
};

const TREE = JSON.stringify([
  { label: "src", dir: true, children: [{ label: "index.mjs" }, { label: "core.mjs" }, { label: "utils", dir: true, children: [{ label: "helpers.mjs" }] }] },
  { label: "package.json" },
]);

const render = (args = {}) => {
  const t = document.createElement("contour-file-tree");
  if (args.items) t.setAttribute("items", args.items);
  return t;
};

const rows = (t) => Array.from(t.querySelectorAll(".c-file-tree__row"));

export const Default = {
  args: { items: TREE },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-file-tree");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-file-tree/);
    // src, index.mjs, core.mjs, utils, helpers.mjs, package.json
    await expect(rows(t).length).toBe(6);
    await expect(rows(t)[0]).toHaveClass(/c-file-tree__row--dir/);
    await expect(rows(t)[0]).toHaveTextContent("src");
    // Depth is carried by the row's inline start, so nesting is visible. The
    // component writes --depth; the sheet computes padding-inline-start from it
    // (depth 2 = 2rem = 32px at the default root size).
    const helpers = rows(t).find((r) => r.textContent.trim() === "helpers.mjs");
    await expect(getComputedStyle(helpers).paddingInlineStart).toBe("32px");
  },
};

export const Reactivity = {
  args: { items: JSON.stringify([{ label: "a.mjs" }]) },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-file-tree");
    await expect(rows(t).length).toBe(1);
    t.setAttribute("items", JSON.stringify([{ label: "b.mjs" }, { label: "c.mjs" }]));
    // A new payload replaces the old rows rather than appending to them.
    await expect(rows(t).length).toBe(2);
    await expect(t.textContent).toContain("b.mjs");
    await expect(t.textContent).not.toContain("a.mjs");
  },
};
