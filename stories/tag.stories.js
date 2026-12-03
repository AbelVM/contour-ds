import { expect, userEvent } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";
import "../dist/wc/ui-menus.mjs";
import "../dist/wc/ui-overlays.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-data.mjs";
import { variantControl } from "./metadata.js";

export default {
  title: "Contour/UI/Tag",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    variant: variantControl("c-tag"),
    removable: { control: "boolean" },
    label: { control: "text" },
  },
};

const render = (args = {}) => {
  const t = document.createElement("contour-tag");
  if (args.variant) t.setAttribute("variant", args.variant);
  if (args.removable) t.setAttribute("removable", "");
  if (args.label) t.setAttribute("label", args.label);
  else t.setAttribute("label", "v1.2");
  return t;
};

export const Default = {
  args: { label: "v1.2" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tag");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tag/);
    await expect(t).toHaveTextContent("v1.2");
    // A static tag is not a control: no remove button unless asked for.
    await expect(t.querySelector(".c-tag__remove")).toBeNull();
  },
};

export const Removable = {
  args: { removable: true, label: "beta" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tag");
    const remove = t.querySelector(".c-tag__remove");
    await expect(remove).toBeTruthy();
    await expect(remove).toHaveAttribute("aria-label", "Remove");

    let removed = null;
    t.addEventListener("contour:remove", (event) => { removed = event.detail; });
    await userEvent.click(remove);

    // The remove control reports what it removed and detaches the tag.
    await expect(removed).not.toBeNull();
    await expect(removed.label).toBe("beta");
    await expect(t.isConnected).toBe(false);
  },
};

export const WithIcon = {
  args: { label: "Route" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tag");
    await expect(t).toBeTruthy();
    await expect(t).toHaveTextContent("Route");
  },
};

// Per-state matrix (R34-26 / R34-65): the tag in each state a consumer meets.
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
    const tag = (args = {}) => {
      const t = document.createElement("contour-tag");
      if (args.variant) t.setAttribute("variant", args.variant);
      if (args.removable) t.setAttribute("removable", "");
      t.setAttribute("label", args.label || "v1.2");
      return t;
    };

    grid.appendChild(cell("default", tag({ label: "v1.2" })));
    grid.appendChild(cell("primary", tag({ variant: "primary", label: "Route" })));
    grid.appendChild(cell("removable", tag({ removable: true, label: "beta" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(tag({ label: "مسار" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(tag({ label: "Compact" }));
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(tag({ label: "Roomy" }));
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-tag").length).toBe(6);
    await expect(canvasElement.querySelector('[data-state="primary"] contour-tag')).toHaveAttribute("variant", "primary");
    await expect(canvasElement.querySelector('[data-state="removable"] contour-tag')).toHaveAttribute("removable", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};