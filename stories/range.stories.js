import { expect, userEvent } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Range",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget", block: "c-range" },
  },
  argTypes: {
    label: { control: "text", description: "Accessible name for the slider." },
    min: { control: "number", description: "Minimum value." },
    max: { control: "number", description: "Maximum value." },
    value: { control: "number", description: "Single-thumb value." },
    step: { control: "number", description: "Step increment." },
    name: { control: "text", description: "Form field name." },
    disabled: { control: "boolean", description: "Disables the slider." },
    error: { control: "text", description: "Error message shown under the control." },
    help: { control: "text", description: "Help text shown under the control." },
  },
};

const render = (args = {}) => {
  const el = document.createElement("contour-range");
  el.setAttribute("label", args.label || "Volume");
  el.setAttribute("min", String(args.min ?? 0));
  el.setAttribute("max", String(args.max ?? 100));
  el.setAttribute("value", String(args.value ?? 40));
  if (args.step != null) el.setAttribute("step", String(args.step));
  if (args.name) el.setAttribute("name", args.name);
  if (args.disabled) el.setAttribute("disabled", "");
  if (args.error) el.setAttribute("error", args.error);
  if (args.help) el.setAttribute("help", args.help);
  return el;
};

const singleInput = (el) => el.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");

export const Default = {
  args: { label: "Volume", value: 40 },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-range");
    await expect(el).toHaveClass(/c-range/);
    const input = singleInput(el);
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("40");
    await expect(input.min).toBe("0");
    await expect(input.max).toBe("100");
  },
};

export const InputEvent = {
  args: { label: "Volume", value: 40, name: "volume" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-range");
    const input = singleInput(el);
    const seen = new Promise((resolve) => {
      el.addEventListener("contour:input", (event) => resolve(event.detail), { once: true });
    });
    input.value = "65";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const detail = await seen;
    await expect(detail).toEqual({ name: "volume", value: "65", checked: null });
  },
};

export const DualRange = {
  render: () => {
    const el = document.createElement("contour-range");
    el.setAttribute("label", "Price window");
    el.setAttribute("min", "0");
    el.setAttribute("max", "100");
    el.setAttribute("low", "20");
    el.setAttribute("high", "80");
    el.setAttribute("name", "price");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-range");
    const low = el.querySelector("input.c-range__low");
    const high = el.querySelector("input.c-range__high");
    await expect(low).toBeTruthy();
    await expect(high).toBeTruthy();
    await expect(low.value).toBe("20");
    await expect(high.value).toBe("80");
    // The moved thumb cannot cross the other (R34-06): dragging low past
    // high clamps at high, and the committed change carries ordered values.
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    low.value = "95";
    low.dispatchEvent(new Event("input", { bubbles: true }));
    low.dispatchEvent(new Event("change", { bubbles: true }));
    const detail = await changed;
    await expect(detail.low).toBeLessThanOrEqual(detail.high);
  },
};

export const Disabled = {
  args: { label: "Volume", value: 40, disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-range");
    await expect(singleInput(el)).toBeDisabled();
  },
};

// Per-state matrix (R34-65): the range in each state a consumer meets.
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
    const range = (args = {}) => {
      const el = document.createElement("contour-range");
      el.setAttribute("label", args.label || "Volume");
      el.setAttribute("min", "0");
      el.setAttribute("max", "100");
      el.setAttribute("value", String(args.value ?? 40));
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.error) el.setAttribute("error", args.error);
      return el;
    };

    grid.appendChild(cell("default", range()));
    grid.appendChild(cell("low", range({ value: 5 })));
    grid.appendChild(cell("high", range({ value: 95 })));
    grid.appendChild(cell("disabled", range({ disabled: true })));
    grid.appendChild(cell("error", range({ error: "Choose a volume" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(range({ label: "مستوى الصوت" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(range());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(range());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-range").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-range')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-range')).toHaveAttribute("error", "Choose a volume");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
};
