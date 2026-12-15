/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach } from "vitest";

async function mount(tag, attrs = {}) {
  await import("../../src/js/wc/ui-pickers.mjs"); await import("../../src/js/wc/ui-fields.mjs");
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}

beforeEach(() => { document.body.innerHTML = ""; });

describe("temporal calendar (R37-021)", () => {
  it("date-picker renders selected day from value attr", async () => {
    const el = await mount("contour-date-picker", { value: "2026-01-15" });
    const toggle = el.querySelector(".c-date-picker__calendar-toggle");
    toggle.click();
    const sel = el.querySelector(".c-date-picker__calendar-day.is-selected");
    expect(sel).toBeTruthy();
    expect(sel.textContent).toBe("15");
  });

  it("calendar month navigation prev/next", async () => {
    const el = await mount("contour-calendar", { year: "2026", month: "0" });
    expect(el.querySelector(".c-calendar__title").textContent).toContain("January");
    el.querySelector(".c-calendar__next").click();
    expect(el.querySelector(".c-calendar__title").textContent).toContain("February");
    el.querySelector(".c-calendar__prev").click();
    expect(el.querySelector(".c-calendar__title").textContent).toContain("January");
  });

  it("calendar keyboard ArrowRight moves selection by 1 day", async () => {
    const el = await mount("contour-calendar", { year: "2026", month: "0", value: "2026-01-05" });
    const cell = el.querySelector('.c-calendar__day[data-value="2026-01-05"]');
    cell.focus();
    cell.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    const focused = document.activeElement;
    expect(focused.getAttribute("data-value")).toBe("2026-01-06");
  });

  it("calendar keyboard ArrowDown moves selection by 7 days", async () => {
    const el = await mount("contour-calendar", { year: "2026", month: "0", value: "2026-01-05" });
    const cell = el.querySelector('.c-calendar__day[data-value="2026-01-05"]');
    cell.focus();
    cell.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    const focused = document.activeElement;
    expect(focused.getAttribute("data-value")).toBe("2026-01-12");
  });
});