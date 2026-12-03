import { expect, userEvent } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Textarea",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" },

  },
  argTypes: {
    placeholder: { control: "text" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    help: { control: "text" },
  },
};

const render = (args = {}) => {
  const t = document.createElement("contour-textarea");
  if (args.label) t.setAttribute("label", args.label); else t.setAttribute("label", "Notes");
  if (args.placeholder) t.setAttribute("placeholder", args.placeholder); else t.setAttribute("placeholder", "Write something…");
  if (args.value) t.setAttribute("value", args.value);
  if (args.required) t.setAttribute("required", "");
  if (args.disabled) t.setAttribute("disabled", "");
  if (args.error) t.setAttribute("error", args.error);
  if (args.help) t.setAttribute("help", args.help);
  return t;
};

export const Default = {
  args: { label: "Notes", placeholder: "Write something…" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-textarea");
    await expect(t).toBeTruthy();
    await expect(canvasElement.querySelector("textarea.c-textarea")).toBeTruthy();
    const ta = canvasElement.querySelector("textarea");
    if (ta) await expect(ta).toHaveAttribute("placeholder", "Write something…");
  },
};

export const Reactivity = {
  args: { label: "Notes" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-textarea");
    await expect(t).toBeTruthy();
    const ta = canvasElement.querySelector("textarea");
    await expect(ta).toHaveAttribute("aria-label", "Notes");
    t.setAttribute("label", "Comments");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The label is rendered as the textarea's aria-label; a no-op re-render
    // leaves the old accessible name and fails this assertion.
    await expect(canvasElement.querySelector("textarea")).toHaveAttribute("aria-label", "Comments");
  },
};

export const InputEvent = {
  args: { label: "Notes", placeholder: "Write something…" },
  render: Default.render,
  play: async ({ canvasElement }) => {
    const textarea = canvasElement.querySelector("contour-textarea");
    const control = canvasElement.querySelector("textarea");
    const changed = new Promise((resolve) => {
      textarea.addEventListener("contour:input", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.type(control, "N");
    const detail = await changed;
    await expect(detail).toEqual({ name: null, value: "N", checked: null });
  },
};

// Per-state matrix (R34-26 / R34-65): the textarea in each state a consumer meets.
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
    const ta = (args = {}) => {
      const t = document.createElement("contour-textarea");
      t.setAttribute("label", args.label || "Notes");
      if (args.placeholder) t.setAttribute("placeholder", args.placeholder);
      if (args.value) t.setAttribute("value", args.value);
      if (args.required) t.setAttribute("required", "");
      if (args.disabled) t.setAttribute("disabled", "");
      if (args.error) t.setAttribute("error", args.error);
      return t;
    };

    grid.appendChild(cell("default", ta({ placeholder: "Write something…" })));
    grid.appendChild(cell("value", ta({ value: "Route 1 closed between 9 and 11." })));
    grid.appendChild(cell("error", ta({ error: "An operator note is required" })));
    grid.appendChild(cell("disabled", ta({ disabled: true })));
    grid.appendChild(cell("required", ta({ required: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(ta({ label: "ملاحظات" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(ta({}));
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(ta({}));
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-textarea").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="error"] contour-textarea')).toHaveAttribute("error", "An operator note is required");
    await expect(canvasElement.querySelector('[data-state="disabled"] textarea')).toBeDisabled();
    await expect(canvasElement.querySelector('[data-state="required"] textarea')).toHaveAttribute("required", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
