import { expect } from "storybook/test";
import "../dist/wc/layout.mjs";

/**
 * Time range — a range *display*, distinct from `contour-time-slider` (a
 * playback control). The element labels a slotted `<input>` and renders a row of
 * presentational ticks; the page owns the input, the element owns the label and
 * the `contour:time-range-change` event.
 */
export default {
  title: "Contour/Data/TimeRange",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" },
  },
  argTypes: {
    label: { control: "text" },
    value: { control: "text" },
    ticks: { control: "text" },
    disabled: { control: "boolean" },
  },
};

const render = (args = {}) => {
  const el = document.createElement("contour-time-range");
  if (args.label) el.setAttribute("label", args.label);
  if (args.value) el.setAttribute("value", args.value);
  if (args.ticks) el.setAttribute("ticks", args.ticks);
  if (args.disabled) el.setAttribute("disabled", "");
  const input = document.createElement("input");
  input.type = "range";
  input.min = "0";
  input.max = "100";
  if (args.value) input.value = args.value;
  el.appendChild(input);
  return el;
};

export const Default = {
  args: { label: "Window", value: "25", ticks: "0h,6h,12h,24h" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-range");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-time-range/);
    await expect(el).toHaveAttribute("role", "group");
    await expect(el.querySelector(".c-time-range__label")).toHaveTextContent("Window");
    // The slotted input inherits the host label when it has none of its own.
    await expect(el.querySelector("input")).toHaveAttribute("aria-label", "Window");
    await expect(el.querySelectorAll(".c-time-range__tick").length).toBe(4);
  },
};

export const TicksReflectAttribute = {
  args: { label: "Window", ticks: "0h,12h,24h" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-range");
    el.setAttribute("ticks", "Mon,Tue,Wed,Thu,Fri");
    await expect(el.querySelectorAll(".c-time-range__tick").length).toBe(5);
  },
};

export const EmitsChange = {
  args: { label: "Window", value: "25" },
  render: () => {
    const wrap = document.createElement("div");
    const el = render({ label: "Window", value: "25" });
    const out = document.createElement("p");
    out.id = "tr-out";
    out.textContent = "idle";
    wrap.addEventListener("contour:time-range-change", (e) => {
      out.textContent = String(e.detail.value);
    });
    wrap.append(el, out);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-range");
    const input = el.querySelector("input");
    input.value = "60";
    input.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await expect(canvasElement.querySelector("#tr-out")).toHaveTextContent("60");
  },
};