import { expect, userEvent } from "storybook/test";
import "../dist/wc/forms.mjs";
import { fixtureArgs } from "./fixtures.js";

export default {
  title: "Contour/Forms/Select",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    label: { control: "text" },
    placeholder: { control: "text" },
    options: { control: "text" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    help: { control: "text" },
  },
};

const render = (args = {}) => {
  const s = document.createElement("contour-select");
  if (args.label) s.setAttribute("label", args.label); else s.setAttribute("label", "Country");
  if (args.placeholder) s.setAttribute("placeholder", args.placeholder);
  if (args.options) s.setAttribute("options", args.options);
  if (args.value) s.setAttribute("value", args.value);
  if (args.multiple) s.setAttribute("multiple", "");
  if (args.disabled) s.setAttribute("disabled", "");
  if (args.error) s.setAttribute("error", args.error);
  if (args.help) s.setAttribute("help", args.help);
  if (!args.options) {
    const sel = document.createElement("select");
    const opt1 = document.createElement("option"); opt1.value = "us"; opt1.textContent = "United States";
    const opt2 = document.createElement("option"); opt2.value = "ca"; opt2.textContent = "Canada";
    sel.appendChild(opt1); sel.appendChild(opt2);
    s.appendChild(sel);
  }
  return s;
};

export const Default = {
  args: { label: "Country" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-select");
    await expect(s).toBeTruthy();
    await expect(s.querySelector("select")).toHaveClass(/c-select/);
    await expect(canvasElement.textContent).toContain("United States");
  },
};

export const Reactivity = {
  args: { label: "Country" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-select");
    await expect(s).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Country");
    s.setAttribute("label", "Region");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The rendered <label> text must follow the attribute, not just the attribute.
    await expect(canvasElement.textContent).toContain("Region");
    await expect(canvasElement.textContent).not.toContain("Country");
  },
};

export const ChangeEvent = {
  args: fixtureArgs("contour-select"),
  render: ({ options }) => {
    const select = document.createElement("contour-select");
    select.setAttribute("label", "Country");
    select.setAttribute("options", options);
    return select;
  },
  play: async ({ canvasElement }) => {
    const select = canvasElement.querySelector("contour-select");
    const control = canvasElement.querySelector("select");
    const changed = new Promise((resolve) => {
      select.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.selectOptions(control, "ca");
    const detail = await changed;
    await expect(detail).toEqual({ name: null, value: "ca", checked: null });
  },
};

// Per-state matrix (R34-26 / R34-65): the select in each state a consumer meets.
const OPTIONS = JSON.stringify([
  { value: "us", label: "United States" },
  { value: "ca", label: "Canada" },
  { value: "mx", label: "Mexico" },
]);

export const StateMatrix = {
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const sel = (args = {}) => {
      const s = document.createElement("contour-select");
      s.setAttribute("label", args.label || "Country");
      s.setAttribute("options", OPTIONS);
      if (args.placeholder) s.setAttribute("placeholder", args.placeholder);
      if (args.value) s.setAttribute("value", args.value);
      if (args.disabled) s.setAttribute("disabled", "");
      if (args.required) s.setAttribute("required", "");
      if (args.error) s.setAttribute("error", args.error);
      return s;
    };

    grid.appendChild(cell("default", sel({ placeholder: "Choose a country" })));
    grid.appendChild(cell("value", sel({ value: "ca" })));
    grid.appendChild(cell("error", sel({ error: "Select a country to continue" })));
    grid.appendChild(cell("disabled", sel({ disabled: true })));
    grid.appendChild(cell("required", sel({ required: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(sel({ label: "الدولة" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(sel());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(sel());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-select").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="value"] contour-select')).toHaveAttribute("value", "ca");
    await expect(canvasElement.querySelector('[data-state="error"] contour-select')).toHaveAttribute("error", "Select a country to continue");
    await expect(canvasElement.querySelector('[data-state="disabled"] select')).toBeDisabled();
    await expect(canvasElement.querySelector('[data-state="required"] select')).toHaveAttribute("required", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
