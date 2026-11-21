import { expect, userEvent, within } from "storybook/test";
import "../dist/wc/interaction.mjs";
import { variantControl } from "./metadata.js";

export default {
  title: "Contour/Interaction/Button",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    variant: variantControl("c-btn"),
    size: { control: "select", options: ["", "sm", "lg"] },
    color: { control: "text" },
    label: { control: "text" },
    disabled: { control: "boolean" },
  },
};

const render = (args) => {
  const el = document.createElement("contour-btn");
  if (args.variant) el.setAttribute("variant", args.variant);
  if (args.size) el.setAttribute("size", args.size);
  if (args.color) el.setAttribute("color", args.color);
  if (args.label) el.setAttribute("label", args.label);
  if (args.disabled) el.setAttribute("disabled", "");
  if (!args.label) el.textContent = "Button";
  return el;
};

export const Default = {
  render,
  args: { label: "Save changes" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole("button");
    await expect(btn).toHaveTextContent("Save changes");
    await expect(btn).toHaveClass(/c-btn/);

    // A click that only leaves `tabindex` alone proves the element is focusable,
    // not that it does anything. `contour:activate` is the *keyboard* event —
    // the pointer path is the native `click`, which has to reach the host.
    const host = canvasElement.querySelector("contour-btn");
    let clicked = 0;
    let activated = 0;
    host.addEventListener("click", () => { clicked += 1; });
    host.addEventListener("contour:activate", () => { activated += 1; });
    await userEvent.click(btn);
    await expect(clicked).toBe(1);
    await expect(activated).toBe(0);
  },
};

export const Disabled = {
  render,
  args: { label: "Save changes", disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole("button");
    await expect(btn).toHaveAttribute("aria-disabled", "true");
    await expect(btn).toHaveAttribute("tabindex", "-1");

    // Known gap, asserted as it is: `disabled` sets `aria-disabled` and
    // `tabindex="-1"` but does not stop the native `click` — the host is a
    // custom element with role="button", not a <button>, so nothing in the
    // platform blocks the event. Recorded in tmp/review_23.md; fixing it means
    // deciding whether the component swallows the click or the consumer checks
    // `aria-disabled` first.
    const host = canvasElement.querySelector("contour-btn");
    let clicked = 0;
    host.addEventListener("click", () => { clicked += 1; });
    await userEvent.click(btn);
    await expect(clicked).toBe(1);
  },
};

export const Primary = {
  render,
  args: { label: "Save changes", variant: "primary" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole("button");
    await expect(btn).toHaveClass(/c-btn--primary/);
    // The variant must not swallow the label or the event: a variant is a
    // colour, not a different control.
    await expect(btn).toHaveTextContent("Save changes");
    const host = canvasElement.querySelector("contour-btn");
    let clicked = 0;
    host.addEventListener("click", () => { clicked += 1; });
    await userEvent.click(btn);
    await expect(clicked).toBe(1);
  },
};

export const KeyboardActivate = {
  render,
  args: { label: "Save changes" },
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector("contour-btn");
    let activated = false;
    btn.addEventListener("contour:activate", () => { activated = true; });
    btn.focus();
    await userEvent.keyboard("{Enter}");
    await expect(activated).toBe(true);
  },
};

export const Reactivity = {
  render,
  args: { label: "Save changes" },
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector("contour-btn");
    await expect(btn).not.toHaveClass(/c-btn--danger/);
    btn.setAttribute("variant", "danger");
    await expect(btn).toHaveClass(/c-btn--danger/);
  },
};
