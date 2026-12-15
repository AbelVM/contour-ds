import { expect, userEvent } from "storybook/test";
import "../dist/wc/ui-pickers.mjs";

export default {
  title: "Contour/Forms/TimePicker",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget", block: "c-time-picker" },
  },
  argTypes: {
    label: { control: "text", description: "Visible label for the picker." },
    value: { control: "text", description: "Time value (`HH:MM`)." },
    disabled: { control: "boolean", description: "Disables the native time input." },
    error: { control: "text", description: "Error message shown under the control." },
    help: { control: "text", description: "Help text shown under the control." },
  },
};

const render = (args = {}) => {
  const el = document.createElement("contour-time-picker");
  el.setAttribute("label", args.label || "Departure");
  if (args.value) el.setAttribute("value", args.value);
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.error) el.setAttribute("error", args.error);
  if (args.help) el.setAttribute("help", args.help);
  return el;
};

export const Default = {
  args: { label: "Departure", value: "09:30" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    await expect(el).toHaveClass(/c-time-picker/);
    const input = el.querySelector("input[type='time']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("09:30");
  },
};

export const ChangeEvent = {
  args: { label: "Departure", value: "09:30" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    const input = el.querySelector("input[type='time']");
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    input.value = "17:45";
    input.dispatchEvent(new Event("change", { bubbles: true }));
    const detail = await changed;
    await expect(detail).toEqual({ value: "17:45" });
  },
};

export const ErrorState = {
  args: { label: "Departure", value: "09:30", error: "Choose a departure time" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    const input = el.querySelector("input[type='time']");
    await expect(el).toHaveClass(/is-error/);
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(el).toHaveTextContent(/Choose a departure time/);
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
  args: { label: "Departure", value: "09:30", disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    await expect(el.querySelector("input[type='time']")).toBeDisabled();
    await expect(el).toHaveClass(/is-disabled/);
  },
};

// Per-state matrix (R34-65): the picker in each state a consumer meets.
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
    const picker = (args = {}) => {
      const el = document.createElement("contour-time-picker");
      el.setAttribute("label", args.label || "Departure");
      el.setAttribute("value", args.value || "09:30");
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.error) el.setAttribute("error", args.error);
      return el;
    };

    grid.appendChild(cell("default", picker()));
    grid.appendChild(cell("empty", picker({ value: "" })));
    grid.appendChild(cell("disabled", picker({ disabled: true })));
    grid.appendChild(cell("error", picker({ error: "Choose a departure time" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(picker({ label: "وقت المغادرة" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(picker());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(picker());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-time-picker").length).toBe(7);
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-time-picker')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-time-picker')).toHaveClass(/is-error/);
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
