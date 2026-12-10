import { expect } from "storybook/test";
import "../dist/wc/feedback.mjs";
import "../dist/wc/shadow.mjs";

export default {
  title: "Contour/Foundations/LightVsShadow",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "primitive" } },
};

export const Default = {
  render: () => {
    const wrap = document.createElement("div");
    const light = document.createElement("contour-dialog");
    light.setAttribute("title", "light dom");
    const shadow = document.createElement("contour-shadow-dialog");
    // The shadow twin takes its title through a slot, not an attribute; the
    // light twin renders the attribute into a heading. Both must name the
    // dialog, which is the parity this story pins.
    const shadowTitle = document.createElement("span");
    shadowTitle.setAttribute("slot", "title");
    shadowTitle.textContent = "shadow dom";
    shadow.appendChild(shadowTitle);
    wrap.appendChild(light);
    wrap.appendChild(shadow);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const light = canvasElement.querySelector("contour-dialog");
    const shadow = canvasElement.querySelector("contour-shadow-dialog");
    await expect(light).toBeTruthy();
    await expect(shadow).toBeTruthy();

    // Light layer: the title is a real heading in the light DOM.
    await expect(light.querySelector(".c-dialog__title")).toHaveTextContent("light dom");
    await expect(light).toHaveAttribute("aria-labelledby", light.querySelector(".c-dialog__title").id);

    // Shadow layer: the same title arrives through the named slot.
    await expect(shadow.shadowRoot).toBeTruthy();
    await expect(shadow.shadowRoot.querySelector('dialog[part~="dialog"]')).toBeTruthy();
    const slot = shadow.shadowRoot.querySelector('slot[name="title"]');
    await expect(slot).toBeTruthy();
    await expect(slot.assignedElements()[0]).toHaveTextContent("shadow dom");
  },
};

export const Reactivity = {
  render: () => {
    const wrap = document.createElement("div");
    const light = document.createElement("contour-dialog");
    light.setAttribute("title", "light dom");
    wrap.appendChild(light);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const light = canvasElement.querySelector("contour-dialog");
    await expect(light.querySelector(".c-dialog__title")).toHaveTextContent("light dom");
    light.setAttribute("title", "updated");
    // The heading follows the attribute, and the accessible name follows it.
    await expect(light.querySelector(".c-dialog__title")).toHaveTextContent("updated");
    await expect(light).toHaveAttribute("aria-labelledby", light.querySelector(".c-dialog__title").id);
  },
};
