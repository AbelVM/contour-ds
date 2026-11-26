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
