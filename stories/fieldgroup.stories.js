import { expect } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/FieldGroup",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    label: { control: "text" },
    hint: { control: "text" },
  },
};

const render = (args = {}) => {
  const g = document.createElement("contour-field-group");
  if (args.label) g.setAttribute("label", args.label); else g.setAttribute("label", "Coordinates");
  if (args.hint) g.setAttribute("hint", args.hint); else g.setAttribute("hint", "Decimal degrees");
  if (args.error) g.setAttribute("error", args.error);
  if (args.required) g.setAttribute("required", "");
  return g;
};

export const Default = {
  args: { label: "Coordinates", hint: "Decimal degrees" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g).toBeTruthy();
    await expect(g).toHaveClass(/c-field-group/);
    await expect(g).toHaveAttribute("role", "group");
    await expect(g.querySelector(".c-field-group__label")).toHaveTextContent("Coordinates");
    await expect(g.querySelector(".c-field-group__hint")).toHaveTextContent("Decimal degrees");
  },
};

export const WithFields = {
  args: { label: "Coordinates", hint: "Decimal degrees" },
  render: (args = {}) => {
    const g = render(args);
    const lat = document.createElement("input");
    lat.className = "c-input";
    lat.setAttribute("placeholder", "Lat");
    const lon = document.createElement("input");
    lon.className = "c-input";
    lon.setAttribute("placeholder", "Lon");
    g.appendChild(lat);
    g.appendChild(lon);
    return g;
  },
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g).toBeTruthy();
    await expect(g.querySelectorAll("input").length).toBe(2);
  },
};

export const ErrorState = {
  args: { label: "Coordinates", hint: "Decimal degrees", error: "Both fields are required" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g).toHaveClass(/is-error/);
    await expect(g.querySelector(".c-field-group__error")).toHaveTextContent("Both fields are required");
  },
};

export const Required = {
  args: { label: "Coordinates", hint: "Decimal degrees", required: true },
  render: (args = {}) => {
    const g = render(args);
    const lat = document.createElement("input");
    lat.className = "c-input";
    lat.setAttribute("placeholder", "Lat");
    g.appendChild(lat);
    return g;
  },
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-field-group");
    // `aria-required` belongs on the control, not on role="group": the group
    // stays a plain group and the inner input carries the required state.
    await expect(g).not.toHaveAttribute("aria-required");
    await expect(g.querySelector("input")).toHaveAttribute("aria-required", "true");
  },
};

export const Reactivity = {
  args: { label: "Coordinates", hint: "Decimal degrees", error: "Invalid" },
  render,
  play: async ({ canvasElement }) => {
    const g = canvasElement.querySelector("contour-field-group");
    await expect(g.querySelector(".c-field-group__error")).toBeTruthy();
    g.removeAttribute("error");
    // Clearing the error removes the message and the error state together.
    await expect(g.querySelector(".c-field-group__error")).toBeNull();
    await expect(g.classList.contains("is-error")).toBe(false);
  },
};
