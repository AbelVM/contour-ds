import { expect, userEvent, within } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Checkbox group",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    items: { control: "text" },
    name: { control: "text" },
    value: { control: "text" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};

const ITEMS = JSON.stringify(["Email", "SMS", "Push"]);

const render = (args = {}) => {
  const el = document.createElement("contour-checkbox-group");
  el.setAttribute("items", args.items || ITEMS);
  if (args.name) el.setAttribute("name", args.name);
  if (args.value) el.setAttribute("value", args.value);
  if (args.required) el.setAttribute("required", "");
  if (args.disabled) el.setAttribute("disabled", "");
  return el;
};

export const Default = {
  render,
  args: { items: ITEMS, name: "channels" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const boxes = canvasElement.querySelectorAll('input[type="checkbox"]');
    await expect(boxes.length).toBeGreaterThan(0);

    // Toggling a box flips its checked state and emits contour:change.
    const host = canvasElement.querySelector("contour-checkbox-group");
    let changes = 0;
    host.addEventListener("contour:change", () => { changes += 1; });
    const first = boxes[0];
    const before = first.checked;
    await userEvent.click(first);
    await expect(first.checked).toBe(!before);
    await expect(changes).toBeGreaterThan(0);
  },
};

export const Disabled = {
  render,
  args: { items: ITEMS, name: "channels", disabled: true },
  play: async ({ canvasElement }) => {
    const boxes = canvasElement.querySelectorAll('input[type="checkbox"]');
    await expect(boxes.length).toBeGreaterThan(0);
    for (const b of boxes) await expect(b).toBeDisabled();
  },
};