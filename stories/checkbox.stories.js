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

// Per-state matrix (R34-26 / R34-65): the group in each state a consumer meets,
// in one frame, so a single story is the per-state evidence for the control.
export const StateMatrix = {
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const group = (args = {}) => {
      const g = document.createElement("contour-checkbox-group");
      g.setAttribute("legend", args.legend || "Channels");
      g.setAttribute("items", args.items || ITEMS);
      g.setAttribute("name", "channels");
      if (args.value) g.setAttribute("value", args.value);
      if (args.disabled) g.setAttribute("disabled", "");
      if (args.required) g.setAttribute("required", "");
      return g;
    };

    grid.appendChild(cell("default", group()));
    grid.appendChild(cell("selected", group({ value: "Email,Push" })));
    grid.appendChild(cell("disabled", group({ disabled: true })));
    grid.appendChild(cell("required", group({ required: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(group({ legend: "قنوات الإشعار" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(group());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(group());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    // Seven state cells, each a real group in its state.
    await expect(canvasElement.querySelectorAll("contour-checkbox-group").length).toBe(7);
    await expect(canvasElement.querySelector('[data-state="selected"] contour-checkbox-group')).toHaveAttribute("value", "Email,Push");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-checkbox-group')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="required"] contour-checkbox-group')).toHaveAttribute("required", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};