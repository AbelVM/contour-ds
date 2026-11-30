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
  await import("../../src/js/wc/forms-input.mjs");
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
});