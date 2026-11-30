/**
 * @vitest-environment jsdom
 *
 * R32-15: time-range presentation. `contour-time-range` is a labelled group that
 * renders a label, a set of tick marks derived from its `ticks` attribute, syncs
 * its `value` onto a slotted <input>, and emits `contour:time-range-change` when
 * the user moves the range. The gate pins that presentation contract so a
 * dashboard's time control cannot silently lose its label, ticks or change event.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/layout.mjs"); }

const mount = (attrs = {}, input = true) => {
  const el = document.createElement("contour-time-range");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (input) {
    // A text input holds the "HH:MM" value verbatim; a range input would
    // coerce it to a numeric midpoint and defeat the value-sync assertion.
    const i = document.createElement("input");
    i.type = "text";
    el.appendChild(i);
  }
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("time-range presentation (contour-time-range, R32-15)", () => {
  it("renders a labelled group with ticks and a synced value", () => {
    const el = mount({ label: "Window", ticks: "00:00, 06:00, 12:00", value: "06:00" });
    expect(el.getAttribute("role")).toBe("group");
    expect(el.getAttribute("aria-label")).toBe("Window");
    expect(el.querySelector(".c-time-range__label").textContent).toBe("Window");
    expect(el.querySelectorAll(".c-time-range__tick")).toHaveLength(3);
    expect(el.querySelector("input").value).toBe("06:00");
    el.remove();
  });

  it("emits contour:time-range-change when the slotted input changes", () => {
    const el = mount({ label: "Window" });
    const input = el.querySelector("input");
    let detail;
    el.addEventListener("contour:time-range-change", (e) => { detail = e.detail; });
    input.value = "09:00";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(detail).toEqual({ value: "09:00" });
    el.remove();
  });

  it("re-derives ticks when the ticks attribute changes", () => {
    const el = mount({ ticks: "a,b" });
    expect(el.querySelectorAll(".c-time-range__tick")).toHaveLength(2);
    el.setAttribute("ticks", "a,b,c,d");
    expect(el.querySelectorAll(".c-time-range__tick")).toHaveLength(4);
    el.remove();
  });
});