import { expect, userEvent } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Switch",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    label: { control: "text" },
    checked: { control: "boolean" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    help: { control: "text" },
  },
};

const render = (args = {}) => {
  const s = document.createElement("contour-switch");
  if (args.label) s.setAttribute("label", args.label);
  else s.setAttribute("label", "Enable notifications");
  if (args.checked) s.setAttribute("checked", "");
  if (args.disabled) s.setAttribute("disabled", "");
  if (args.error) s.setAttribute("error", args.error);
  if (args.help) s.setAttribute("help", args.help);
  return s;
};

export const Default = {
  args: { label: "Enable notifications" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-switch");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-switch/);
    await expect(canvasElement.textContent).toContain("Enable notifications");
  },
};

export const Checked = {
  args: { label: "Enable notifications", checked: true },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-switch");
    await expect(s).toBeTruthy();
    await expect(s).toHaveAttribute("checked", "");
  },
};

export const ChangeEvent = {
  args: { label: "Enable notifications" },
  render: Default.render,
  play: async ({ canvasElement }) => {
    const switchControl = canvasElement.querySelector("contour-switch");
    const input = canvasElement.querySelector("input");
    const changed = new Promise((resolve) => {
      switchControl.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(input);
    const detail = await changed;
    await expect(detail).toEqual({ name: null, value: "on", checked: true });
    await expect(input).toBeChecked();
    await expect(input).toHaveAttribute("aria-checked", "true");
  },
};

// Per-state matrix (R34-26 / R34-65): the switch in each state a consumer meets.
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
    const sw = (args = {}) => {
      const s = document.createElement("contour-switch");
      s.setAttribute("label", args.label || "Enable notifications");
      if (args.checked) s.setAttribute("checked", "");
      if (args.disabled) s.setAttribute("disabled", "");
      if (args.error) s.setAttribute("error", args.error);
      return s;
    };

    grid.appendChild(cell("default", sw()));
    grid.appendChild(cell("checked", sw({ checked: true })));
    grid.appendChild(cell("disabled", sw({ disabled: true })));
    grid.appendChild(cell("error", sw({ error: "This setting is required" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(sw({ label: "تمكين الإشعارات" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(sw());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(sw());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-switch").length).toBe(7);
    await expect(canvasElement.querySelector('[data-state="checked"] contour-switch')).toHaveAttribute("checked", "");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-switch')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-switch')).toHaveAttribute("error", "This setting is required");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
