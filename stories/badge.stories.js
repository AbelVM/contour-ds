import { expect } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";
import "../dist/wc/ui-menus.mjs";
import "../dist/wc/ui-overlays.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-data.mjs";
import { variantControl } from "./metadata.js";

export default {
  title: "Contour/UI/Badge",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    variant: variantControl("c-badge"),
    label: { control: "text" },
    size: { control: "text" },
    removable: { control: "boolean" },
  },
};

const render = (args = {}) => {
  const b = document.createElement("contour-badge");
  if (args.variant) b.setAttribute("variant", args.variant);
  if (args.size) b.setAttribute("size", args.size);
  if (args.removable) b.setAttribute("removable", "");
  if (args.label) b.textContent = args.label;
  else b.textContent = "New";
  return b;
};

export const Default = {
  args: { label: "New" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(canvasElement.textContent).toContain("New");
  },
};

export const Count = {
  args: { variant: "primary", label: "3" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(canvasElement.textContent).toContain("3");
  },
};

export const Removable = {
  args: { removable: true, label: "Tag" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(b).toHaveAttribute("removable", "");
    const remove = b.querySelector(".c-badge__remove");
    await expect(remove).toBeTruthy();
  },
};

// Per-state matrix (R34-26 / R34-65): the badge in each state a consumer meets.
export const StateMatrix = {
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 9rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const badge = (args = {}) => {
      const b = document.createElement("contour-badge");
      if (args.variant) b.setAttribute("variant", args.variant);
      if (args.removable) b.setAttribute("removable", "");
      b.textContent = args.label || "New";
      return b;
    };

    grid.appendChild(cell("default", badge({ label: "New" })));
    grid.appendChild(cell("primary", badge({ variant: "primary", label: "3" })));
    grid.appendChild(cell("success", badge({ variant: "success", label: "Live" })));
    grid.appendChild(cell("danger", badge({ variant: "danger", label: "Error" })));
    grid.appendChild(cell("outline", badge({ variant: "outline", label: "Beta" })));
    grid.appendChild(cell("removable", badge({ removable: true, label: "Route" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(badge({ label: "جديد" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(badge({ label: "Compact" }));
    grid.appendChild(cell("compact", compact));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-badge").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="primary"] contour-badge')).toHaveAttribute("variant", "primary");
    await expect(canvasElement.querySelector('[data-state="danger"] contour-badge')).toHaveAttribute("variant", "danger");
    await expect(canvasElement.querySelector('[data-state="removable"] contour-badge')).toHaveAttribute("removable", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
  },
};
