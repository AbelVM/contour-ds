import { expect, userEvent } from "storybook/test";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Compositions/ComboboxField",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "composition" } },
};

export const ComboboxWithLabelAndError = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "c-field";
    wrap.innerHTML = `
      <label class="c-label" for="comp-fruit">Fruit</label>
      <contour-combobox id="comp-fruit" label="Fruit" options='["Apple","Banana","Cherry"]' placeholder="Choose"></contour-combobox>
      <p class="c-field__error" id="comp-fruit-err">Select a fruit</p>
    `;
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const combo = canvasElement.querySelector("contour-combobox");
    await expect(combo).toBeTruthy();
    const input = combo.querySelector(".c-combobox__input");
    await expect(input).toBeTruthy();
    // The field's own label is the control's accessible name, and the error
    // text is present for the author to wire as a description.
    await expect(input).toHaveAttribute("role", "combobox");
    await expect(input).toHaveAttribute("aria-label", "Fruit");
    const err = canvasElement.querySelector("#comp-fruit-err");
    await expect(err.textContent).toContain("Select a fruit");

    // The composition is a working field, not a picture of one: choosing an
    // option commits the value on the host.
    await userEvent.click(input);
    const banana = Array.from(combo.querySelectorAll(".c-combobox__option"))
      .find((o) => o.textContent.includes("Banana"));
    await userEvent.click(banana);
    await expect(combo).toHaveAttribute("value", "Banana");
  },
};