import { expect, userEvent } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Form",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    "submit-label": { control: "text" },
    submitting: { control: "boolean" },
    error: { control: "text" },
    summary: { control: "text" },
  },
};

const render = (args = {}) => {
  const f = document.createElement("contour-form");
  f.setAttribute("title", args.title || "Route form");
  f.setAttribute("submit-label", args["submit-label"] || "Save");
  if (args.submitting) f.setAttribute("submitting", "");
  if (args.error) f.setAttribute("error", args.error);
  if (args.summary) f.setAttribute("summary", args.summary);
  return f;
};

export const Default = {
  args: { title: "Route form", "submit-label": "Save" },
  render,
  play: async ({ canvasElement }) => {
    const f = canvasElement.querySelector("contour-form");
    await expect(f).toBeTruthy();
    await expect(f).toHaveClass(/c-form/);
    await expect(f.querySelector(".c-form__title")).toHaveTextContent("Route form");
    // The component owns its submit control, so an empty form still renders one.
    const submit = f.querySelector(".c-form__submit");
    await expect(submit).toHaveTextContent("Save");
    await expect(submit).toHaveAttribute("type", "submit");
  },
};

export const WithFields = {
  args: { title: "Route form", "submit-label": "Save" },
  render: (args = {}) => {
    const f = render(args);
    const input = document.createElement("contour-input");
    input.setAttribute("label", "Route name");
    input.setAttribute("placeholder", "Morning loop");
    f.appendChild(input);
    return f;
  },
  play: async ({ canvasElement }) => {
    const f = canvasElement.querySelector("contour-form");
    await expect(f).toBeTruthy();
    await expect(f.querySelector("contour-input")).toBeTruthy();
  },
};

export const SubmitState = {
  args: { title: "Route form", "submit-label": "Save", submitting: true },
  render,
  play: async ({ canvasElement }) => {
    const f = canvasElement.querySelector("contour-form");
    await expect(f).toHaveClass(/is-submitting/);
    // A submitting form must not accept a second submission.
    await expect(f.querySelector(".c-form__submit")).toBeDisabled();
  },
};

export const SubmitEvent = {
  args: { title: "Route form", "submit-label": "Save" },
  render,
  play: async ({ canvasElement }) => {
    const f = canvasElement.querySelector("contour-form");
    let detail = null;
    f.addEventListener("contour:submit", (event) => { detail = event.detail; });

    await userEvent.click(f.querySelector(".c-form__submit"));
    // The component owns submission: it emits the intent and enters the
    // submitting state rather than navigating.
    await expect(detail).not.toBeNull();
    await expect(detail.submitting).toBe(true);
    await expect(f).toHaveClass(/is-submitting/);
  },
};

export const ErrorSummary = {
  args: { title: "Route form", "submit-label": "Save", error: "Route name is required" },
  render,
  play: async ({ canvasElement }) => {
    const f = canvasElement.querySelector("contour-form");
    const summary = f.querySelector(".c-form__summary");
    await expect(summary).toHaveTextContent("Route name is required");
    // The summary is announced, not just drawn.
    await expect(summary).toHaveAttribute("role", "alert");
  },
};