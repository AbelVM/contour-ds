import { expect, userEvent } from "storybook/test";

export default {
  title: "Contour/Foundations/LateDefinition",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "primitive" } },
};

export const NativeFallback = {
  render: () => {
    const btn = document.createElement("button");
    btn.className = "c-btn";
    btn.setAttribute("type", "button");
    btn.textContent = "Native fallback";
    return btn;
  },
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector("button");
    await expect(btn).toBeTruthy();
    await expect(btn).toHaveTextContent("Native fallback");
    // The fallback is a real, operable control before any component loads.
    await expect(btn).toHaveAttribute("type", "button");
  },
};

export const LateUpgrade = {
  render: () => {
    const el = document.createElement("contour-btn");
    el.setAttribute("label", "Upgraded");
    return el;
  },
  play: async ({ canvasElement }) => {
    // The element is defined after the fact; the upgrade must not require a
    // reload or a re-parent.
    await import("../dist/wc/interaction.mjs");
    const el = canvasElement.querySelector("contour-btn");
    await expect(el).toBeTruthy();
    await expect(el).toHaveAttribute("role", "button");
    await expect(el).toHaveTextContent("Upgraded");

    let activated = 0;
    el.addEventListener("contour:activate", () => { activated += 1; });
    el.focus();
    await userEvent.keyboard("{Enter}");
    await expect(activated).toBe(1);
  },
};