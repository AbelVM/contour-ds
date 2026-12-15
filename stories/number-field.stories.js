import { expect, userEvent } from "storybook/test";
import "../dist/wc/ui-fields.mjs";

export default {
  title: "Contour/Forms/NumberField",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget", block: "c-number-field" },
  },
  argTypes: {
    label: { control: "text", description: "Visible label for the field." },
    value: { control: "number", description: "Current numeric value." },
    min: { control: "number", description: "Minimum allowed value." },
    max: { control: "number", description: "Maximum allowed value." },
    step: { control: "number", description: "Step increment." },
    disabled: { control: "boolean", description: "Disables the native number input." },
    error: { control: "text", description: "Error message shown under the control." },
    help: { control: "text", description: "Help text shown under the control." },
  },
};

const render = (args = {}) => {
  const el = document.createElement("contour-number-field");
  el.setAttribute("label", args.label || "Stops");
  if (args.value != null) el.setAttribute("value", String(args.value));
  if (args.min != null) el.setAttribute("min", String(args.min));
  if (args.max != null) el.setAttribute("max", String(args.max));
  if (args.step != null) el.setAttribute("step", String(args.step));
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.error) el.setAttribute("error", args.error);
  if (args.help) el.setAttribute("help", args.help);
  return el;
};

export const Default = {
  args: { label: "Stops", value: 5, min: 1, max: 20 },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-number-field");
    await expect(el).toHaveClass(/c-number-field/);
    const input = el.querySelector("input[type='number']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("5");
    await expect(input).toHaveAttribute("role", "spinbutton");
    await expect(input).toHaveAttribute("aria-valuenow", "5");
    await expect(input).toHaveAttribute("aria-valuemin", "1");
    await expect(input).toHaveAttribute("aria-valuemax", "20");
  },
};

export const Typing = {
  args: { label: "Stops", value: 5, min: 1, max: 20 },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-number-field");
    const input = el.querySelector("input[type='number']");
    await userEvent.clear(input);
    await userEvent.type(input, "12");
    await expect(input.value).toBe("12");
  },
};

export const Disabled = {
  args: { label: "Stops", value: 5, disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-number-field");
    await expect(el.querySelector("input[type='number']")).toBeDisabled();
    await expect(el).toHaveClass(/is-disabled/);
  },
};

export const ErrorState = {
  args: { label: "Stops", value: 5, error: "Enter between 1 and 20 stops" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-number-field");
    await expect(el).toHaveClass(/is-error/);
    await expect(el).toHaveTextContent(/Enter between 1 and 20 stops/);
  },
};

// Per-state matrix (R34-65): the field in each state a consumer meets.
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
    const field = (args = {}) => {
      const el = document.createElement("contour-number-field");
      el.setAttribute("label", args.label || "Stops");
      el.setAttribute("value", String(args.value ?? 5));
      el.setAttribute("min", "1");
      el.setAttribute("max", "20");
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.error) el.setAttribute("error", args.error);
      return el;
    };

    grid.appendChild(cell("default", field()));
    grid.appendChild(cell("at-min", field({ value: 1 })));
    grid.appendChild(cell("at-max", field({ value: 20 })));
    grid.appendChild(cell("disabled", field({ disabled: true })));
    grid.appendChild(cell("error", field({ error: "Enter between 1 and 20 stops" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(field({ label: "المحطات" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(field());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(field());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-number-field").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-number-field')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-number-field')).toHaveClass(/is-error/);
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
