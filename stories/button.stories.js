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

    // R24-05: the disabled guard swallows the click (capture-phase
    // stopImmediatePropagation), so a disabled button does not activate and the
    // native click does not reach a consumer's listener.
    const host = canvasElement.querySelector("contour-btn");
    let clicked = 0;
    host.addEventListener("click", () => { clicked += 1; });
    btn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect(clicked).toBe(0);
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

// R34-65 / R34-26: the per-state consistency matrix as a reference pattern.
// One control (the button) shown across the state vocabulary the system
// recognises — default, primary, error(danger), disabled, loading(busy),
// RTL and compact/roomy density — so a reviewer judges the states together
// rather than trusting that each story's default is enough. Other components
// copy this shape with their own state set.
const cell = (label, node) => {
  const wrap = document.createElement("div");
  wrap.style.display = "grid";
  wrap.style.gap = "var(--space-2xs)";
  wrap.style.justifyItems = "start";
  const cap = document.createElement("span");
  cap.className = "c-eyebrow";
  cap.textContent = label;
  wrap.appendChild(cap);
  wrap.appendChild(node);
  return wrap;
};

export const StateMatrix = {
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const mk = (variant, label, disabled) => {
      const b = document.createElement("contour-btn");
      if (variant) b.setAttribute("variant", variant);
      if (disabled) b.setAttribute("disabled", "");
      b.setAttribute("label", label);
      return b;
    };

    const busy = document.createElement("div");
    busy.setAttribute("aria-busy", "true");
    busy.appendChild(mk("", "Exporting…"));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(mk("", "حفظ التغييرات"));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(mk("", "Compact"));
    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(mk("", "Roomy"));

    grid.appendChild(cell("default", mk("", "Save changes")));
    grid.appendChild(cell("primary", mk("primary", "Save changes")));
    grid.appendChild(cell("error", mk("danger", "Delete")));
    grid.appendChild(cell("disabled", mk("", "Save changes", true)));
    grid.appendChild(cell("loading", busy));
    grid.appendChild(cell("rtl", rtl));
    grid.appendChild(cell("compact", compact));
    grid.appendChild(cell("roomy", roomy));
    return grid;
  },
  play: async ({ canvasElement }) => {
    // Eight state cells, each a real control in its state.
    await expect(canvasElement.querySelectorAll("contour-btn").length).toBe(8);
    await expect(canvasElement.querySelector('[aria-busy="true"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
    const disabled = canvasElement.querySelector('contour-btn[disabled]');
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    const danger = canvasElement.querySelector('contour-btn[variant="danger"]');
    await expect(danger).toHaveClass(/c-btn--danger/);
  },
};
