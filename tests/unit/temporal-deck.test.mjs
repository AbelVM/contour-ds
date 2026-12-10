/**
 * @vitest-environment jsdom
 *
 * R37-100: contour-temporal-deck composes transport chrome around an inner
 * contour-time-slider: prev/next seek by step (clamped, loop-aware), play
 * toggles is-playing, and the readout mirrors contour:time-change values.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/map.mjs"); }

const mount = (attrs = {}) => {
  const el = document.createElement("contour-temporal-deck");
  el.setAttribute("min", "0");
  el.setAttribute("max", "100");
  el.setAttribute("value", "20");
  el.setAttribute("step", "5");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.appendChild(document.createElement("contour-time-slider"));
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("temporal deck (contour-temporal-deck, R37-100)", () => {
  it("creates an inner slider synced from deck attributes", () => {
    const el = mount();
    const slider = el.querySelector("contour-time-slider");
    expect(slider).toBeTruthy();
    expect(slider.getAttribute("value")).toBe("20");
    expect(el.querySelector(".c-temporal-deck__readout").textContent).toBe("20");
    el.remove();
  });

  it("next/prev seek by step and clamp at bounds", async () => {
    const el = mount();
    const slider = el.querySelector("contour-time-slider");
    const flush = () => new Promise((r) => setTimeout(r, 30));
    el.querySelector(".c-temporal-deck__next").click();
    await flush();
    expect(slider.getAttribute("value")).toBe("25");
    el.querySelector(".c-temporal-deck__prev").click();
    await flush();
    el.querySelector(".c-temporal-deck__prev").click();
    await flush();
    expect(slider.getAttribute("value")).toBe("15");
    el.setAttribute("value", "100");
    el.querySelector(".c-temporal-deck__next").click();
    expect(slider.getAttribute("value")).toBe("100");
    el.remove();
  });

  it("loop wraps at bounds when loop is set", () => {
    const el = mount({ loop: "", value: "100" });
    const slider = el.querySelector("contour-time-slider");
    el.querySelector(".c-temporal-deck__next").click();
    expect(slider.getAttribute("value")).toBe("0");
    el.remove();
  });

  it("play toggles is-playing on the inner slider", () => {
    const el = mount();
    const slider = el.querySelector("contour-time-slider");
    el.querySelector(".c-temporal-deck__play").click();
    expect(slider.hasAttribute("is-playing")).toBe(true);
    el.querySelector(".c-temporal-deck__play").click();
    expect(slider.hasAttribute("is-playing")).toBe(false);
    el.remove();
  });

  it("readout follows contour:time-change from the inner slider", () => {
    const el = mount();
    const slider = el.querySelector("contour-time-slider");
    slider.dispatchEvent(new CustomEvent("contour:time-change", { bubbles: true, composed: true, detail: { value: "42" } }));
    expect(el.querySelector(".c-temporal-deck__readout").textContent).toBe("42");
    el.remove();
  });
});
