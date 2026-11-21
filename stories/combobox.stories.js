import { expect, userEvent, waitFor } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Forms/Combobox",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    label: { control: "text" },
    options: { control: "text" },
    placeholder: { control: "text" },
    value: { control: "text" },
    multiple: { control: "boolean" },
    empty: { control: "text" },
    loading: { control: "boolean" },
    error: { control: "text" },
  },
};

const OPTIONS = JSON.stringify(["Apple", "Banana", "Cherry", "Date", "Elderberry"]);

const render = (args = {}) => {
  const c = document.createElement("contour-combobox");
  c.setAttribute("label", args.label || "Fruit");
  c.setAttribute("options", args.options || OPTIONS);
  if (args.placeholder) c.setAttribute("placeholder", args.placeholder);
  if (args.value) c.setAttribute("value", args.value);
  if (args.multiple) c.setAttribute("multiple", "");
  if (args.empty) c.setAttribute("empty", args.empty);
  if (args.loading) c.setAttribute("loading", "");
  if (args.error) c.setAttribute("error", args.error);
  if (args.help) c.setAttribute("help", args.help);
  return c;
};

const options = (c) => Array.from(c.querySelectorAll(".c-combobox__option"));

export const MultiSelect = {
  args: { label: "Fruit", options: OPTIONS, multiple: true },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-combobox");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-combobox/);
    const list = c.querySelector(".c-combobox__list");
    await expect(list).toBeTruthy();
    await expect(list).toHaveAttribute("aria-multiselectable", "true");
    // The field is a real combobox, not a text input with a list beside it.
    const input = c.querySelector(".c-combobox__input");
    await expect(input).toHaveAttribute("role", "combobox");
    await expect(input).toHaveAttribute("aria-controls", list.id);
  },
};

export const Filtering = {
  args: { label: "Fruit", options: OPTIONS },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    const list = c.querySelector(".c-combobox__list");

    await userEvent.click(input);
    await waitFor(() => expect(list.hasAttribute("hidden")).toBe(false));

    await userEvent.type(input, "ban");
    // Filtering hides non-matching options rather than rebuilding the list, so
    // the option nodes survive and only their `hidden` state changes.
    const banana = options(c).find((o) => o.textContent.includes("Banana"));
    const apple = options(c).find((o) => o.textContent.includes("Apple"));
    await expect(banana.hidden).toBe(false);
    await expect(apple.hidden).toBe(true);
    await expect(input).toHaveAttribute("aria-expanded", "true");
  },
};

export const Selection = {
  args: { label: "Fruit", options: OPTIONS },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    let selected = null;
    c.addEventListener("contour:select", (event) => { selected = event.detail; });

    await userEvent.click(input);
    const banana = options(c).find((o) => o.textContent.includes("Banana"));
    await userEvent.click(banana);

    // The committed value is the option's value, the field shows its label, and
    // the list closes on commit.
    await expect(c).toHaveAttribute("value", "Banana");
    await expect(input.value).toBe("Banana");
    await expect(c.querySelector(".c-combobox__list").hasAttribute("hidden")).toBe(true);
    await expect(selected).not.toBeNull();
    await expect(selected.value).toBe("Banana");
  },
};

export const Clear = {
  args: { label: "Fruit", options: OPTIONS, value: "Banana" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    const clear = c.querySelector(".c-combobox__clear");
    await expect(clear).toBeTruthy();
    await expect(input.value).toBe("Banana");

    let changed = null;
    c.addEventListener("contour:change", (event) => { changed = event.detail; });
    await userEvent.click(clear);

    // The input is rebuilt on the attribute change, so re-query it rather than
    // holding the pre-clear node.
    await expect(c.hasAttribute("value")).toBe(false);
    await expect(c.querySelector(".c-combobox__input").value).toBe("");
    await expect(changed).not.toBeNull();
    await expect(changed.value).toBeNull();
  },
};

export const NoResults = {
  args: { label: "Fruit", options: OPTIONS, empty: "No fruit found" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-combobox");
    const input = c.querySelector(".c-combobox__input");
    await userEvent.click(input);
    await userEvent.type(input, "zzz");
    // A non-virtual list filters by hiding options; the list stays open so the
    // reader can correct the query, and every option is hidden.
    const list = c.querySelector(".c-combobox__list");
    await expect(list.hasAttribute("hidden")).toBe(false);
    await expect(options(c).every((o) => o.hidden)).toBe(true);
  },
};
