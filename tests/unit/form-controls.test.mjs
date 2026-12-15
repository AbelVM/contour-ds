/**
 * @vitest-environment jsdom
 *
 * R32-09: form-associated controls are a contract, not just a look. A control
 * that reports `formAssociated` must reflect its authored value / disabled /
 * required onto the inner native control, emit `contour:input` / `contour:change`
 * with the current value, and reset to the authored default on
 * `formResetCallback()`. These are the behaviours a consumer's form relies on;
 * the gate pins them so a refactor cannot silently drop one.
 */
import { describe, it, expect, beforeEach } from "vitest";

// jsdom ships ElementInternals without the form-participation methods the WC
// layer calls; stub them so form-associated components can mount (the base
// class guards on `typeof this.attachInternals === "function"`).
if (typeof ElementInternals !== "undefined" && ElementInternals.prototype) {
  if (!ElementInternals.prototype.setFormValue) ElementInternals.prototype.setFormValue = function () {};
  if (!ElementInternals.prototype.setValidity) ElementInternals.prototype.setValidity = function () {};
}

async function mount(tag, attrs = {}) {
  await import("../../src/js/wc/forms-input.mjs"); // contour-input / contour-textarea
  await import("../../src/js/wc/forms-controls.mjs"); // contour-select / check / switch
  await import("../../src/js/wc/forms-field.mjs"); // contour-combobox
  await import("../../src/js/wc/ui-pickers.mjs"); await import("../../src/js/wc/ui-fields.mjs"); // contour-date-picker / color-picker
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}

beforeEach(() => { document.body.innerHTML = ""; });

describe("form-associated controls (R32-09)", () => {
  it("contour-input reflects value / disabled / required / name onto the inner input", async () => {
    const el = await mount("contour-input", { value: "hello", disabled: "", required: "", name: "q" });
    const input = el.querySelector("input");
    expect(input).toBeTruthy();
    expect(input.value).toBe("hello");
    expect(input.disabled).toBe(true);
    expect(input.required).toBe(true);
    expect(input.name).toBe("q");
    expect(el.constructor.formAssociated).toBe(true);
  });

  it("contour-input emits contour:input with the typed value and resets on formResetCallback", async () => {
    const el = await mount("contour-input", { value: "hello" });
    const input = el.querySelector("input");
    let detail;
    el.addEventListener("contour:input", (e) => { detail = e.detail; });
    input.value = "typed";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(detail && detail.value).toBe("typed");
    el.formResetCallback();
    expect(el.querySelector("input").value).toBe("hello");
  });

  it("contour-textarea reflects and resets its authored value", async () => {
    const el = await mount("contour-textarea", { value: "draft" });
    const ta = el.querySelector("textarea");
    expect(ta).toBeTruthy();
    expect(ta.value).toBe("draft");
    ta.value = "edited";
    el.formResetCallback();
    expect(el.querySelector("textarea").value).toBe("draft");
  });

  it("a disabled control disables its inner native control (formDisabledCallback)", async () => {
    const el = await mount("contour-input", { value: "x" });
    el.formDisabledCallback(true);
    expect(el.querySelector("input").disabled).toBe(true);
    el.formDisabledCallback(false);
    expect(el.querySelector("input").disabled).toBe(false);
  });

  it("contour-select reflects value / disabled onto the inner native select", async () => {
    const options = JSON.stringify(["a", "b", "c"]);
    const el = await mount("contour-select", { options, value: "b", disabled: "" });
    const sel = el.querySelector("select");
    expect(sel).toBeTruthy();
    expect(sel.value).toBe("b");
    expect(sel.disabled).toBe(true);
    expect(sel.tagName).toBe("SELECT");
  });

  it("contour-check reflects checked / disabled and resets to its authored checked", async () => {
    const el = await mount("contour-check", { label: "Accept", checked: "", disabled: "" });
    const input = el.querySelector("input.c-check__input");
    expect(input).toBeTruthy();
    expect(input.checked).toBe(true);
    expect(input.disabled).toBe(true);
    input.checked = false;
    el.formResetCallback();
    expect(el.querySelector("input.c-check__input").checked).toBe(true); // authored default
  });

  it("contour-switch reflects checked and toggles its inner control", async () => {
    const el = await mount("contour-switch", { label: "On", checked: "" });
    const input = el.querySelector("input");
    expect(input).toBeTruthy();
    expect(input.checked).toBe(true);
    input.checked = false;
    el.formResetCallback();
    expect(el.querySelector("input").checked).toBe(true);
  });

  it("a required empty control reports invalid (validity contract)", async () => {
    const el = await mount("contour-input", { required: "", value: "" });
    // The inner input carries the constraint; the browser/jsdom
    // validity surface must reflect it.
    const input = el.querySelector("input");
    expect(input.required).toBe(true);
    expect(input.validity.valueMissing).toBe(true);
  });

  it("contour-combobox reflects its value onto the inner input", async () => {
    const options = JSON.stringify(["a", "b", "c"]);
    const el = await mount("contour-combobox", { options, value: "b", label: "Pick" });
    const input = el.querySelector(".c-combobox__input");
    expect(input).toBeTruthy();
    expect(input.value).toBe("b");
    expect(input.getAttribute("role")).toBe("combobox");
  });

  it("contour-date-picker reflects value / disabled onto its inner input", async () => {
    const el = await mount("contour-date-picker", { value: "2026-01-15", disabled: "", label: "Date" });
    const input = el.querySelector(".c-date-picker__input");
    expect(input).toBeTruthy();
    expect(input.value).toBe("2026-01-15");
    expect(input.disabled).toBe(true);
  });

  it("contour-color-picker reflects value / required onto its inner color input", async () => {
    const el = await mount("contour-color-picker", { value: "#ff0000", required: "", label: "Colour" });
    const input = el.querySelector(".c-color-picker__input");
    expect(input).toBeTruthy();
    expect(input.value).toBe("#ff0000");
    expect(input.required).toBe(true);
  });

  it("contour-rating reflects value as filled stars", async () => {
    const el = await mount("contour-rating", { value: "3", max: "5" });
    expect(el.querySelectorAll(".c-rating__star--filled")).toHaveLength(3);
    expect(el.querySelectorAll(".c-rating__star")).toHaveLength(5);
  });

  it("contour-file-upload reflects accept / multiple onto the file input", async () => {
    const el = await mount("contour-file-upload", { accept: ".png", multiple: "" });
    const input = el.querySelector(".c-file-upload__input");
    expect(input).toBeTruthy();
    expect(input.accept).toBe(".png");
    expect(input.multiple).toBe(true);
  });

  it("contour-tags-input disables its inner text input", async () => {
    const el = await mount("contour-tags-input", { disabled: "", value: '["a"]' });
    const input = el.querySelector(".c-tags-input__input");
    expect(input).toBeTruthy();
    expect(input.disabled).toBe(true);
  });

  it("rebinds form listeners when the form owner changes (R34-45)", async () => {
    const el = await mount("contour-input", { name: "q", value: "v" });
    const calls = [];
    // jsdom has no real form association; drive the owner by hand.
    el._internals = { form: null, setFormValue: (v) => calls.push(v), setValidity: () => {} };
    const formA = document.createElement("form");
    const formB = document.createElement("form");
    el._internals.form = formA;
    el._wireFormData();
    // Move to a different form: the platform fires formAssociatedCallback.
    el._internals.form = formB;
    el.formAssociatedCallback();
    // The old owner no longer drives the host; the new one does.
    formA.dispatchEvent(new Event("formdata"));
    expect(calls).toHaveLength(0);
    formB.dispatchEvent(new Event("formdata"));
    expect(calls).toHaveLength(1);
  });
});