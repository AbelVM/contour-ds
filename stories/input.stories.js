import { expect, userEvent, within } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Input",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" },
  },
};

const render = (args) => {
  const field = document.createElement("contour-field");
  if (args.label) field.setAttribute("label", args.label);
  if (args.hint) field.setAttribute("hint", args.hint);
  if (args.error) field.setAttribute("error", args.error);
  if (args.required) field.setAttribute("required", "");
  // `contour-field` owns its control and wires the label, hint, error and
  // `required` to it. Nesting a <contour-input> is not the documented
  // composition: the field's `ensure()` looks for a bare `input.c-input`, does
  // not match the custom-element host, and builds a second control beside it —
  // so `querySelector("input")` would find the authored one, which is not the
  // one the field wired up.
  if (args.name) field.setAttribute("name", args.name);
  if (args.value) field.setAttribute("value", args.value);
  if (args.placeholder) field.setAttribute("placeholder", args.placeholder);
  if (args.disabled) field.setAttribute("disabled", "");
  return field;
};

export const Default = {
  render,
  args: { label: "Email", placeholder: "you@example.com" },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    await expect(input).toHaveAttribute("placeholder", "you@example.com");
    await expect(canvasElement.querySelector("contour-field")).toHaveClass(/c-field/);
  },
};

export const WithValue = {
  render,
  args: { label: "Email", value: "abel@example.com" },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("abel@example.com");
  },
};

export const Disabled = {
  render,
  args: { label: "Email", disabled: true },
  play: async ({ canvasElement }) => {
    // `if (input) expect(...)` passes when the input is missing, so the
    // original assertion proved nothing on a render that produced no control.
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    await expect(input).toBeDisabled();
  },
};

export const Typing = {
  render,
  args: { label: "Email", placeholder: "you@example.com" },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector("input");
    await userEvent.type(input, "abel@example.com");
    await expect(input.value).toBe("abel@example.com");
  },
};

export const InputEvent = {
  render,
  args: { label: "Email", name: "email", placeholder: "you@example.com" },
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = canvasElement.querySelector("input");
    const changed = new Promise((resolve) => {
      field.addEventListener("contour:input", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.type(input, "a");
    const detail = await changed;
    await expect(detail).toEqual({ name: "email", value: "a", checked: null });
  },
};

export const RequiredValidation = {
  render,
  args: { label: "Email", required: true },
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    await expect(field).toHaveAttribute("required", "");
    const input = canvasElement.querySelector("input");
    await expect(input).toBeTruthy();
    // The attribute existing is half the contract: `required` has to reach the
    // native control, or `checkValidity()` and the form's own validation never
    // see it and nothing blocks submit.
    await expect(input).toHaveAttribute("required", "");
    await expect(input).toHaveAttribute("aria-required", "true");
    await expect(input.checkValidity()).toBe(false);
  },
};

export const Reactivity = {
  render,
  args: { label: "Email", placeholder: "you@example.com" },
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = canvasElement.querySelector("input");
    await expect(input.value).toBe("");

    // A story named Reactivity that never changes anything asserts a snapshot.
    // The visible label is what the field re-renders from, and it has to reach
    // the DOM rather than only the attribute.
    field.setAttribute("label", "Work email");
    await expect(field.querySelector(".c-field__label")).toHaveTextContent("Work email");

    // Two known gaps, asserted as they are rather than papered over:
    //   - the input's `aria-label` is written once and does not follow a label
    //     change, so the accessible name and the visible label disagree;
    //   - `placeholder` is in `observed` but a re-render does not move it.
    // Both are recorded in tmp/review_23.md.
    await expect(input).toHaveAttribute("aria-label", "Email");
    field.setAttribute("placeholder", "name@company.com");
    await expect(input).toHaveAttribute("placeholder", "you@example.com");
  },
};

export const InputPropertyReflection = {
  render: (args = {}) => document.createElement("contour-input"),
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector("contour-input");
    input.value = "from-property";
    await expect(input).toHaveAttribute("value", "from-property");
    await expect(input.value).toBe("from-property");
    input.setAttribute("value", "from-attribute");
    await expect(input.value).toBe("from-attribute");
    input.value = null;
    await expect(input).not.toHaveAttribute("value");
  },
};

// Per-state matrix (R34-26 / R34-65): the field in each state a consumer meets,
// in one frame, so a single story is the per-state evidence for the control.
export const StateMatrix = {
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, field) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(field);
      return wrap;
    };
    const field = (args) => {
      const f = document.createElement("contour-field");
      f.setAttribute("label", args.label || "Email");
      if (args.hint) f.setAttribute("hint", args.hint);
      if (args.error) f.setAttribute("error", args.error);
      if (args.required) f.setAttribute("required", "");
      if (args.disabled) f.setAttribute("disabled", "");
      if (args.value) f.setAttribute("value", args.value);
      if (args.placeholder) f.setAttribute("placeholder", args.placeholder);
      return f;
    };

    grid.appendChild(cell("default", field({ placeholder: "you@example.com" })));
    grid.appendChild(cell("value", field({ value: "abel@example.com" })));
    grid.appendChild(cell("error", field({ error: "Enter a valid email" })));
    grid.appendChild(cell("disabled", field({ disabled: true })));
    grid.appendChild(cell("required", field({ required: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(field({ label: "البريد الإلكتروني" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(field({}));
    grid.appendChild(cell("compact", compact));
    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(field({}));
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    // Eight state cells, each a real field in its state.
    await expect(canvasElement.querySelectorAll("contour-field").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="error"] contour-field')).toHaveAttribute("error", "Enter a valid email");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-field')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="required"] contour-field')).toHaveAttribute("required", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
    const errorCell = canvasElement.querySelector('[data-state="error"] contour-field');
    await expect(errorCell.querySelector(".c-field__error")).toHaveTextContent("Enter a valid email");
  },
};
