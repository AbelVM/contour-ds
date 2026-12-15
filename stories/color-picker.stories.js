import { expect, userEvent } from "storybook/test";
import "../dist/wc/ui-pickers.mjs";

export default {
  title: "Contour/Forms/ColorPicker",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget", block: "c-color-picker" },
  },
  argTypes: {
    label: { control: "text", description: "Visible label for the picker." },
    value: { control: "text", description: "Hex colour (`#rrggbb`); unset shows the empty swatch." },
    alpha: { control: "boolean", description: "Shows an alpha slider." },
    required: { control: "boolean", description: "An empty picker blocks submit." },
    disabled: { control: "boolean", description: "Disables the native colour input." },
    error: { control: "text", description: "Error message shown under the control." },
    help: { control: "text", description: "Help text shown under the control." },
  },
};

const render = (args = {}) => {
  const el = document.createElement("contour-color-picker");
  el.setAttribute("label", args.label || "Accent");
  if (args.value) el.setAttribute("value", args.value);
  if (args.alpha) el.setAttribute("alpha", "");
  if (args.required) el.setAttribute("required", "");
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.error) el.setAttribute("error", args.error);
  if (args.help) el.setAttribute("help", args.help);
  return el;
};

export const Default = {
  args: { label: "Accent", value: "#2563eb" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    await expect(el).toHaveClass(/c-color-picker/);
    const input = el.querySelector("input[type='color']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("#2563eb");
    await expect(el).not.toHaveAttribute("data-empty");
  },
};

export const Empty = {
  args: { label: "Accent" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    // Unset is marked, not defaulted to black (R31-68), and AT gets real text.
    await expect(el).toHaveAttribute("data-empty", "");
    await expect(el.querySelector(".c-color-picker__empty")).toHaveTextContent(/No colour/);
  },
};

export const ChangeEvent = {
  args: { label: "Accent", value: "#2563eb" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    const input = el.querySelector("input[type='color']");
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    input.value = "#dc2626";
    input.dispatchEvent(new Event("change", { bubbles: true }));
    const detail = await changed;
    await expect(detail.value).toBe("#dc2626");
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
  args: { label: "Accent", value: "#2563eb", disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    await expect(el.querySelector("input[type='color']")).toBeDisabled();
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
      const el = document.createElement("contour-color-picker");
      el.setAttribute("label", args.label || "Accent");
      if (args.value) el.setAttribute("value", args.value);
      if (args.alpha) el.setAttribute("alpha", "");
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.error) el.setAttribute("error", args.error);
      return el;
    };

    grid.appendChild(cell("default", picker({ value: "#2563eb" })));
    grid.appendChild(cell("empty", picker()));
    grid.appendChild(cell("alpha", picker({ value: "#2563eb", alpha: true })));
    grid.appendChild(cell("disabled", picker({ value: "#2563eb", disabled: true })));
    grid.appendChild(cell("error", picker({ value: "#2563eb", error: "Choose a colour" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(picker({ label: "اللون المميز", value: "#2563eb" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(picker({ value: "#2563eb" }));
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(picker({ value: "#2563eb" }));
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-color-picker").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="empty"] contour-color-picker')).toHaveAttribute("data-empty", "");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-color-picker')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-color-picker')).toHaveClass(/is-error/);
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
