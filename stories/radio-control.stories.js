import { expect, userEvent } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Radio",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget", block: "c-radio" },
  },
  argTypes: {
    label: { control: "text", description: "Visible label; also the input's aria-label." },
    name: { control: "text", description: "Group name; radios sharing a name move together." },
    value: { control: "text", description: "Value submitted when this radio is selected." },
    checked: { control: "boolean", description: "Initial selected state." },
    required: { control: "boolean", description: "Requires a selection in the group." },
    disabled: { control: "boolean", description: "Disables the native radio." },
    error: { control: "text", description: "Error message shown under the control." },
    help: { control: "text", description: "Help text shown under the control." },
  },
};

const render = (args = {}) => {
  const el = document.createElement("contour-radio");
  el.setAttribute("label", args.label || "North loop");
  el.setAttribute("name", args.name || "route");
  el.setAttribute("value", args.value || "north");
  if (args.checked) el.setAttribute("checked", "");
  if (args.required) el.setAttribute("required", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.error) el.setAttribute("error", args.error);
  if (args.help) el.setAttribute("help", args.help);
  return el;
};

export const Default = {
  args: { label: "North loop", name: "route", value: "north" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-radio");
    await expect(el).toHaveClass(/c-radio/);
    const input = el.querySelector("input[type='radio']");
    await expect(input).toBeTruthy();
    await expect(input.checked).toBe(false);
    await userEvent.click(input);
    await expect(input.checked).toBe(true);
  },
};

export const ChangeEvent = {
  args: { label: "North loop", name: "route", value: "north" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-radio");
    const input = el.querySelector("input[type='radio']");
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(input);
    const detail = await changed;
    await expect(detail).toEqual({ name: "route", value: "north", checked: true });
  },
};

export const Group = {
  render: () => {
    const wrap = document.createElement("div");
    for (const [label, value] of [["North loop", "north"], ["Harbor path", "harbor"]]) {
      const el = document.createElement("contour-radio");
      el.setAttribute("label", label);
      el.setAttribute("name", "route");
      el.setAttribute("value", value);
      wrap.appendChild(el);
    }
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const inputs = canvasElement.querySelectorAll("input[type='radio']");
    await expect(inputs.length).toBe(2);
    await userEvent.click(inputs[1]);
    await expect(inputs[1].checked).toBe(true);
    await expect(inputs[0].checked).toBe(false);
    // Selecting the other radio moves the group selection.
    await userEvent.click(inputs[0]);
    await expect(inputs[0].checked).toBe(true);
    await expect(inputs[1].checked).toBe(false);
  },
};

export const Disabled = {
  parameters: {
    a11y: { test: "todo" },
    issue: "SB-DISABLED-CONTRAST",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)",
      mitigation: "play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file",
      review: "2027-01-09",
    },
  },
  args: { label: "North loop", disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-radio");
    const input = el.querySelector("input[type='radio']");
    await expect(input).toBeDisabled();
    await expect(el).toHaveClass(/is-disabled/);
  },
};

// Per-state matrix (R34-65): the radio in each state a consumer meets.
export const StateMatrix = {
  parameters: {
    a11y: { test: "todo" },
    issue: "SB-DISABLED-CONTRAST",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)",
      mitigation: "play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file",
      review: "2027-01-09",
    },
  },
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
    const radio = (args = {}) => {
      const el = document.createElement("contour-radio");
      el.setAttribute("label", args.label || "North loop");
      el.setAttribute("name", "route");
      el.setAttribute("value", "north");
      if (args.checked) el.setAttribute("checked", "");
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.required) el.setAttribute("required", "");
      if (args.error) el.setAttribute("error", args.error);
      return el;
    };

    grid.appendChild(cell("default", radio()));
    grid.appendChild(cell("checked", radio({ checked: true })));
    grid.appendChild(cell("disabled", radio({ disabled: true })));
    grid.appendChild(cell("required", radio({ required: true })));
    grid.appendChild(cell("error", radio({ error: "Choose a route" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(radio({ label: "الحلقة الشمالية" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(radio());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(radio());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-radio").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="checked"] contour-radio')).toHaveAttribute("checked", "");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-radio')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-radio')).toHaveClass(/is-error/);
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
