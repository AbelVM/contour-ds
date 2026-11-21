import { expect, userEvent } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Field",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" },

  },
  argTypes: {
    label: { control: "text" },
    hint: { control: "text" },
    error: { control: "text" },
    required: { control: "boolean" },
  },
};

// `contour-field` owns its control: it renders the <input> itself and wires the
// label, hint, error and `required` to it. Nesting a <contour-input> inside is
// not the documented composition — the field's `ensure()` looks for a bare
// `input.c-input`, does not match the custom-element host, and builds a second
// control beside it, leaving the authored one unlabelled. The guide's own
// specimen is `<contour-field label placeholder>`, and that is what these
// stories use.
const render = (args = {}) => {
  const field = document.createElement("contour-field");
  if (args.label) field.setAttribute("label", args.label); else field.setAttribute("label", "Email address");
  if (args.hint) field.setAttribute("hint", args.hint); else field.setAttribute("hint", "Used for release notifications");
  if (args.error) field.setAttribute("error", args.error);
  if (args.required) field.setAttribute("required", "");
  if (args.placeholder) field.setAttribute("placeholder", args.placeholder);
  if (args.type) field.setAttribute("type", args.type);
  return field;
};

export const Default = {
  args: { label: "Email address", hint: "Used for release notifications", type: "email", placeholder: "you@example.com" },
  render,
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    await expect(field).toBeTruthy();
    await expect(field).toHaveClass(/c-field/);
    await expect(field.querySelector(".c-field__label")).toHaveTextContent("Email address");
    // Exactly one control: a field that renders two inputs labels only one of
    // them, which is the defect a presence assertion would not see.
    await expect(field.querySelectorAll("input").length).toBe(1);
    await expect(field.querySelector("input")).toHaveAttribute("type", "email");

    // The hint is only useful if it is actually linked to the input; a hint
    // that renders but is not in aria-describedby is decoration.
    const hint = field.querySelector(".c-field__hint");
    await expect(hint).toHaveTextContent("Used for release notifications");
    const describedBy = await field.querySelector("input").getAttribute("aria-describedby");
    await expect(describedBy).toContain(await hint.getAttribute("id"));
  },
};

export const ErrorIsLinkedToTheInput = {
  args: { label: "Email address", error: "That address is already registered.", type: "email" },
  render,
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = field.querySelector("input");
    const error = field.querySelector(".c-field__error");

    await expect(error).toHaveTextContent("That address is already registered.");
    // The error has to be announced with the field, not merely visible under
    // it: an unlinked message is one a screen reader never reads.
    // `toHaveAttribute` with a regex is parsed as a literal string here, so
    // assert the property and check it in JS.
    const describedBy = await input.getAttribute("aria-describedby");
    await expect(describedBy).toBeTruthy();
    await expect(describedBy).toContain(await error.getAttribute("id"));
  },
};

export const RequiredReachesThePlatform = {
  args: { label: "Email address", required: true, type: "email" },
  render,
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = field.querySelector("input");

    // ARIA alone never blocks submit. The field must reflect `required` onto
    // the native control so `checkValidity()` and the form see it.
    await expect(input).toHaveAttribute("required", "");
    await expect(input).toHaveAttribute("aria-required", "true");
    await expect(input.checkValidity()).toBe(false);
  },
};

export const CustomErrorOverridesValidity = {
  render: () => {
    const field = document.createElement("contour-field");
    field.setAttribute("label", "Access code");
    field.setAttribute("custom-error", "That code has expired.");
    field.setAttribute("name", "code");
    return field;
  },
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = field.querySelector("input");

    // `custom-error` is the declarative setCustomValidity(): the message wins
    // over the platform's own, and the field is marked invalid for styling.
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveClass(/is-invalid/);
    await expect(field).toHaveAttribute("data-invalid", "");
    await expect(field.querySelector(".c-field__error")).toHaveTextContent("That code has expired.");
    // The attribute drives ARIA and the styling hooks; it does not call
    // setCustomValidity(), so `validationMessage` stays empty. Asserting the
    // platform message here would be asserting a behaviour the component does
    // not claim.
    await expect(input.validationMessage).toBe("");
  },
};

export const ClearingTheErrorClearsTheState = {
  args: { label: "Email address", error: "Invalid.", type: "email" },
  render,
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    await expect(field.querySelector(".c-field__error")).toBeTruthy();

    // Reactivity is the half a static story cannot show: removing the
    // attribute has to remove the message and the node, not leave both behind.
    field.removeAttribute("error");
    await expect(field.querySelector(".c-field__error")).toBeNull();
  },
};

export const TypingDoesNotError = {
  args: { label: "Email address", required: true, type: "email" },
  render,
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("contour-field");
    const input = field.querySelector("input");

    await expect(input.checkValidity()).toBe(false);
    await userEvent.type(input, "abel@example.com");
    await expect(input.value).toBe("abel@example.com");
    // A required field with a value is valid; the story would catch a field
    // that only ever reports invalid.
    await expect(input.checkValidity()).toBe(true);
  },
};