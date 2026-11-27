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