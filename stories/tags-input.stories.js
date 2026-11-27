import { expect, userEvent } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";
import "../dist/wc/ui-menus.mjs";
import "../dist/wc/ui-overlays.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-data.mjs";

export default {
  title: "Contour/Forms/TagsInput",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" },
  },
  argTypes: {
    value: { control: "text" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    help: { control: "text" },
  },
};

const render = (args = {}) => {
  const t = document.createElement("contour-tags-input");
  if (args.label) t.setAttribute("label", args.label); else t.setAttribute("label", "Tags");
  if (args.value) t.setAttribute("value", args.value);
  if (args.placeholder) t.setAttribute("placeholder", args.placeholder);
  if (args.disabled) t.setAttribute("disabled", "");
  if (args.error) t.setAttribute("error", args.error);
  if (args.help) t.setAttribute("help", args.help);
  return t;
};

const tags = (t) => Array.from(t.querySelectorAll(".c-tags-input__tag")).map((n) => n.childNodes[0].textContent);

export const Default = {
  args: { label: "Tags", value: JSON.stringify(["Route A", "Route B"]) },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tags-input/);
    await expect(t.querySelectorAll(".c-tag").length).toBe(2);
    await expect(tags(t)).toEqual(["Route A", "Route B"]);
  },
};

export const AddTag = {
  args: { label: "Tags", value: JSON.stringify(["Route A"]) },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    const input = t.querySelector(".c-tags-input__input");
    let added = null;
    t.addEventListener("contour:add", (event) => { added = event.detail; });

    await userEvent.type(input, "Route B{Enter}");
    // Enter commits the typed segment into the value and reports it.
    await expect(tags(t)).toEqual(["Route A", "Route B"]);
    await expect(added).not.toBeNull();
    await expect(added.value).toBe("Route B");
  },
};

export const RemoveTag = {
  args: { label: "Tags", value: JSON.stringify(["Route A", "Route B"]) },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    const remove = t.querySelector('.c-tags-input__remove[data-value="Route A"]');
    let removed = null;
    t.addEventListener("contour:remove", (event) => { removed = event.detail; });

    await userEvent.click(remove);
    await expect(tags(t)).toEqual(["Route B"]);
    await expect(removed).not.toBeNull();
    await expect(removed.value).toBe("Route A");
  },
};

export const Empty = {
  args: { label: "Tags", placeholder: "Add tag" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tags-input/);
    await expect(t.querySelectorAll(".c-tags-input__tag").length).toBe(0);
    await expect(t.querySelector(".c-tags-input__input")).toHaveAttribute("placeholder", "Add tag");
  },
};

export const WithMax = {
  args: { label: "Tags", value: JSON.stringify(["A", "B", "C"]) },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tags-input");
    await expect(t).toBeTruthy();
    await expect(t.querySelectorAll(".c-tag").length).toBe(3);
  },
};