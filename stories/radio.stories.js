import { expect, userEvent, within } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Radio list",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    items: { control: "text" },
    name: { control: "text" },
    value: { control: "text" },
    required: { control: "boolean" },
  },
};

const ITEMS = JSON.stringify(["Standard", "Express", "Overnight"]);

const render = (args = {}) => {
  const el = document.createElement("contour-radio-list");
  el.setAttribute("items", args.items || ITEMS);
  if (args.name) el.setAttribute("name", args.name);
  if (args.value) el.setAttribute("value", args.value);
  if (args.required) el.setAttribute("required", "");
  return el;
};

export const Default = {
  render,
  args: { items: ITEMS, name: "shipping" },
  play: async ({ canvasElement }) => {
    const radios = canvasElement.querySelectorAll('input[type="radio"]');
    await expect(radios.length).toBeGreaterThan(0);

    // Selecting a radio checks it and emits contour:change.
    const host = canvasElement.querySelector("contour-radio-list");
    let changes = 0;
    host.addEventListener("contour:change", () => { changes += 1; });
    const target = radios[radios.length - 1];
    await userEvent.click(target);
    await expect(target.checked).toBe(true);
    await expect(changes).toBeGreaterThan(0);
  },
};