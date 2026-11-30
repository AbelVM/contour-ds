/**
 * @vitest-environment jsdom
 *
 * R32-04: switching a rendered single-thumb <contour-range> into dual mode must
 * remove the stale single input (and back again), and must keep focus on the
 * control by moving it between the thumb it replaces and its successor.
 */
import { describe, it, expect } from "vitest";

// jsdom ships ElementInternals without the form-participation methods the WC
// layer uses; stub them so form-associated components can mount.
if (typeof ElementInternals !== "undefined" && ElementInternals.prototype) {
  if (!ElementInternals.prototype.setFormValue) ElementInternals.prototype.setFormValue = function () {};
  if (!ElementInternals.prototype.setValidity) ElementInternals.prototype.setValidity = function () {};
}

const singleInput = (el) =>
  el.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");

async function mount(attrs = {}) {
  await import("../../src/js/wc/forms-controls.mjs");
  const el = document.createElement("contour-range");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}

describe("contour-range single ⇄ dual transition", () => {
  it("removes the stale single input when entering dual mode", async () => {
    const el = await mount({ value: "40" });
    expect(singleInput(el)).toBeTruthy();

    el.setAttribute("range", "");
    expect(singleInput(el)).toBeNull();
    expect(el.querySelectorAll("input.c-range__low")).toHaveLength(1);
    expect(el.querySelectorAll("input.c-range__high")).toHaveLength(1);

    // Repeated same-value write must stay a fixed point (one pair, no single).
    el.setAttribute("range", "");
    expect(singleInput(el)).toBeNull();
    expect(el.querySelectorAll("input.c-range__low")).toHaveLength(1);
    expect(el.querySelectorAll("input.c-range__high")).toHaveLength(1);

    el.remove();
  });

  it("restores a single input when leaving dual mode", async () => {
    const el = await mount({ range: "", low: "20", high: "80" });
    expect(el.querySelector("input.c-range__low")).toBeTruthy();
    expect(singleInput(el)).toBeNull();

    el.removeAttribute("range");
    el.removeAttribute("low");
    el.removeAttribute("high");
    expect(singleInput(el)).toBeTruthy();
    expect(el.querySelector("input.c-range__low")).toBeNull();
    expect(el.querySelector("input.c-range__high")).toBeNull();

    el.remove();
  });

  it("moves focus from the removed single thumb to the low thumb", async () => {
    const el = await mount({ value: "40" });
    singleInput(el).focus();
    expect(document.activeElement).toBe(singleInput(el));

    el.setAttribute("range", "");
    expect(document.activeElement).toBe(el.querySelector("input.c-range__low"));

    el.remove();
  });

  it("moves focus from a removed dual thumb back to the single input", async () => {
    const el = await mount({ range: "", low: "20", high: "80" });
    el.querySelector("input.c-range__high").focus();
    expect(document.activeElement).toBe(el.querySelector("input.c-range__high"));

    el.removeAttribute("range");
    el.removeAttribute("low");
    el.removeAttribute("high");
    expect(document.activeElement).toBe(singleInput(el));

    el.remove();
  });
});