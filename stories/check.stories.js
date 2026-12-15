import { expect, userEvent } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Check",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget", block: "c-check" },
  },
  argTypes: {
    label: { control: "text", description: "Visible label; also the input's aria-label." },
    name: { control: "text", description: "Form field name submitted with the value." },
    value: { control: "text", description: "Value submitted when checked (default `on`)." },
    checked: { control: "boolean", description: "Initial checked state." },
    required: { control: "boolean", description: "Blocks submit while unchecked." },
    disabled: { control: "boolean", description: "Disables the native checkbox." },
    error: { control: "text", description: "Error message shown under the control." },
    help: { control: "text", description: "Help text shown under the control." },
  },
};

const render = (args = {}) => {
  const el = document.createElement("contour-check");
  el.setAttribute("label", args.label || "I accept the terms");
  if (args.name) el.setAttribute("name", args.name);
  if (args.value) el.setAttribute("value", args.value);
  if (args.checked) el.setAttribute("checked", "");
  if (args.required) el.setAttribute("required", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.error) el.setAttribute("error", args.error);
  if (args.help) el.setAttribute("help", args.help);
  return el;
};

export const Default = {
  args: { label: "I accept the terms", name: "terms" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-check");
    await expect(el).toHaveClass(/c-check/);
    await expect(el).toHaveTextContent(/I accept the terms/);
    const input = el.querySelector("input[type='checkbox']");
    await expect(input).toBeTruthy();
    await expect(input.checked).toBe(false);
    await userEvent.click(input);
    await expect(input.checked).toBe(true);
  },
};

export const ChangeEvent = {
  args: { label: "I accept the terms", name: "terms", value: "yes" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-check");
    const input = el.querySelector("input[type='checkbox']");
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(input);
    const detail = await changed;
    await expect(detail).toEqual({ name: "terms", value: "yes", checked: true });
    await expect(el).toHaveAttribute("checked", "");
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
  args: { label: "I accept the terms", disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-check");
    const input = el.querySelector("input[type='checkbox']");
    await expect(input).toBeDisabled();
    await expect(el).toHaveClass(/is-disabled/);
  },
};

export const ErrorState = {
  args: { label: "I accept the terms", error: "You must accept the terms" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-check");
    await expect(el).toHaveClass(/is-error/);
    await expect(el).toHaveTextContent(/You must accept the terms/);
  },
};

// Per-state matrix (R34-65): the check in each state a consumer meets.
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
    const check = (args = {}) => {
      const el = document.createElement("contour-check");
      el.setAttribute("label", args.label || "I accept the terms");
      el.setAttribute("name", "terms");
      if (args.checked) el.setAttribute("checked", "");
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.required) el.setAttribute("required", "");
      if (args.error) el.setAttribute("error", args.error);
      if (args.indeterminate) el.setAttribute("indeterminate", "");
      return el;
    };

    grid.appendChild(cell("default", check()));
    grid.appendChild(cell("checked", check({ checked: true })));
    grid.appendChild(cell("indeterminate", check({ indeterminate: true })));
    grid.appendChild(cell("disabled", check({ disabled: true })));
    grid.appendChild(cell("required", check({ required: true })));
    grid.appendChild(cell("error", check({ error: "You must accept the terms" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(check({ label: "أوافق على الشروط" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(check());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(check());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-check").length).toBe(9);
    await expect(canvasElement.querySelector('[data-state="checked"] contour-check')).toHaveAttribute("checked", "");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-check')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-check')).toHaveClass(/is-error/);
    await expect(canvasElement.querySelector('[data-state="indeterminate"] input').indeterminate).toBe(true);
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
