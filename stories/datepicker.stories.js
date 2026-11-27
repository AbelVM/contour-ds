import { expect, userEvent, waitFor } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";
import "../dist/wc/ui-menus.mjs";
import "../dist/wc/ui-overlays.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-data.mjs";

export default {
  title: "Contour/Forms/DatePicker",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    label: { control: "text" },
    value: { control: "text" },
    range: { control: "boolean" },
    "range-start": { control: "text" },
    "range-end": { control: "text" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    help: { control: "text" },
    time: { control: "boolean" },
    min: { control: "text" },
    max: { control: "text" },
    locale: { control: "text" },
  },
};

const render = (args = {}) => {
  const d = document.createElement("contour-date-picker");
  if (args.label) d.setAttribute("label", args.label); else d.setAttribute("label", "Start date");
  if (args.value) d.setAttribute("value", args.value); else d.setAttribute("value", "2026-06-15");
  if (args.range) d.setAttribute("range", "");
  if (args["range-start"]) d.setAttribute("range-start", args["range-start"]);
  if (args["range-end"]) d.setAttribute("range-end", args["range-end"]);
  if (args.disabled) d.setAttribute("disabled", "");
  if (args.error) d.setAttribute("error", args.error);
  if (args.help) d.setAttribute("help", args.help);
  if (args.time) d.setAttribute("time", "");
  if (args.min) d.setAttribute("min", args.min);
  if (args.max) d.setAttribute("max", args.max);
  if (args.locale) d.setAttribute("locale", args.locale);
  return d;
};

export const CalendarToggle = {
  args: { label: "Start date", value: "2026-06-15" },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-date-picker");
    await expect(d).toBeTruthy();
    await expect(d).toHaveClass(/c-date-picker/);
    const toggle = d.querySelector(".c-date-picker__calendar-toggle");
    const cal = d.querySelector(".c-date-picker__calendar");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(cal.hasAttribute("hidden")).toBe(true);

    await userEvent.click(toggle);
    await waitFor(() => expect(cal.hasAttribute("hidden")).toBe(false));
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    // The grid is a real grid: rows of gridcells, not thirty loose buttons.
    await expect(cal.querySelector('[role="grid"]')).toBeTruthy();
    await expect(cal.querySelectorAll('[role="gridcell"]').length).toBeGreaterThan(0);
  },
};

export const SelectDay = {
  args: { label: "Start date", value: "2026-06-15" },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-date-picker");
    const input = d.querySelector(".c-date-picker__input");
    const toggle = d.querySelector(".c-date-picker__calendar-toggle");
    const cal = d.querySelector(".c-date-picker__calendar");
    let changed = null;
    d.addEventListener("contour:change", (event) => { changed = event.detail; });

    await userEvent.click(toggle);
    await waitFor(() => expect(cal.hasAttribute("hidden")).toBe(false));

    const day = cal.querySelector('.c-date-picker__calendar-day:not(.c-date-picker__calendar-day--empty)');
    await userEvent.click(day);

    // Picking a day writes the ISO date into the native input, closes the
    // calendar, and announces the change.
    await expect(input.value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    await expect(cal.hasAttribute("hidden")).toBe(true);
    await expect(changed).not.toBeNull();
    await expect(changed.value).toBe(input.value);
  },
};

export const RangeMode = {
  args: { label: "Range", range: true, "range-start": "2026-06-01", "range-end": "2026-06-30" },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-date-picker");
    const inputs = d.querySelectorAll(".c-date-picker__input");
    await expect(inputs.length).toBe(2);
    await expect(inputs[0].value).toBe("2026-06-01");
    await expect(inputs[1].value).toBe("2026-06-30");

    let changed = null;
    d.addEventListener("contour:change", (event) => { changed = event.detail; });
    inputs[1].value = "2026-07-15";
    inputs[1].dispatchEvent(new Event("change", { bubbles: true }));

    // A range picker reports both ends, not just the field that changed.
    await expect(changed).not.toBeNull();
    await expect(changed.start).toBe("2026-06-01");
    await expect(changed.end).toBe("2026-07-15");
  },
};
