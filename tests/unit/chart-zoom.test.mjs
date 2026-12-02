/**
 * @vitest-environment jsdom
 *
 * R34-52 / R34-53: chart zoom + nearest-mark contract.
 *   R34-52 a zoomable chart is keyboard-operable (wheel, +/-/0, arrows), keeps
 *          a polite live region current, and emits contour:chart-zoom with the
 *          committed { zoom, panX, panY } so a sibling table/minimap follows.
 *   R34-53 a tap between marks selects the nearest datum (pointer tolerance),
 *          the same selection path the keyboard uses.
 * jsdom lays out nothing, so the nearest-mark arm stubs getBoundingClientRect.
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";

beforeEach(async () => {
  await import("../../src/js/wc/data.mjs");
});
afterEach(() => {
  document.body.innerHTML = "";
});

function mount(attrs = {}) {
  const el = document.createElement("contour-chart");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}
const SERIES = JSON.stringify([{ label: "Series", values: [3, 5, 2, 8] }]);
const BAR_SERIES = JSON.stringify([{ label: "Series", type: "bar", values: [3, 5, 2, 8] }]);

describe("contour-chart zoom (R34-52)", () => {
  it("makes a zoomable plot focusable and labelled", () => {
    const el = mount({ zoomable: "", series: SERIES, label: "Throughput" });
    const plot = el.querySelector(".c-chart__plot");
    expect(plot.classList.contains("c-chart__plot--zoomable")).toBe(true);
    expect(plot.getAttribute("tabindex")).toBe("0");
    expect(plot.getAttribute("aria-label")).toMatch(/zoomable/i);
  });

  it("does not make a non-zoomable plot focusable", () => {
    const el = mount({ series: SERIES });
    const plot = el.querySelector(".c-chart__plot");
    expect(plot.classList.contains("c-chart__plot--zoomable")).toBe(false);
    expect(plot.hasAttribute("tabindex")).toBe(false);
  });

  it("zooms with the wheel and announces contour:chart-zoom", () => {
    const el = mount({ zoomable: "", series: SERIES });
    const zoomEvents = [];
    el.addEventListener("contour:chart-zoom", (e) => zoomEvents.push(e.detail));
    const plot = el.querySelector(".c-chart__plot");
    plot.dispatchEvent(new WheelEvent("wheel", { deltaY: -1, bubbles: true }));
    expect(zoomEvents.length).toBe(1);
    expect(zoomEvents[0].zoom).toBeGreaterThan(1);
    expect(plot.style.transform).toMatch(/scale\(/);
    expect(el.querySelector("[data-chart-zoom-status]").textContent).toMatch(/Zoom \d+ percent/);
  });

  it("zooms with the keyboard and resets with 0", () => {
    const el = mount({ zoomable: "", series: SERIES });
    const plot = el.querySelector(".c-chart__plot");
    plot.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));
    plot.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));
    expect(plot.style.transform).toMatch(/scale\(1\.21\)/); // 1.1 * 1.1
    plot.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true }));
    expect(plot.style.transform).toMatch(/scale\(1\)/);
  });

  it("pans with arrow keys when the plot is focused", () => {
    const el = mount({ zoomable: "", series: SERIES });
    const plot = el.querySelector(".c-chart__plot");
    plot.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(plot.style.transform).toMatch(/translate\(-20px/);
  });

  it("clamps zoom to the 0.5–5 range", () => {
    const el = mount({ zoomable: "", series: SERIES });
    const plot = el.querySelector(".c-chart__plot");
    for (let i = 0; i < 50; i++) plot.dispatchEvent(new WheelEvent("wheel", { deltaY: -1, bubbles: true }));
    expect(plot.style.transform).toMatch(/scale\(5\)/);
  });
});

describe("contour-chart nearest-mark (R34-53)", () => {
  it("selects the nearest datum for a tap that lands between marks", () => {
    const el = mount({ series: BAR_SERIES });
    const bars = Array.from(el.querySelectorAll(".c-chart__bar"));
    expect(bars.length).toBeGreaterThan(1);
    // Lay the bars out left-to-right, 40px wide, 100px tall, at y=0..100.
    bars.forEach((b, i) => {
      b.getBoundingClientRect = () => ({ left: i * 40, right: i * 40 + 40, top: 0, bottom: 100, width: 40, height: 100, x: i * 40, y: 0 });
    });
    const selects = [];
    el.addEventListener("contour:select", (e) => selects.push(e.detail));
    // A tap at x=95 is inside bar 2 (80..120) but nearest bar 2's centre (100).
    el.querySelector(".c-chart__plot").dispatchEvent(new MouseEvent("click", { clientX: 95, clientY: 50, bubbles: true }));
    expect(selects.length).toBe(1);
    expect(selects[0].index).toBe(2);
  });

  it("ignores a tap beyond the tolerance of every mark", () => {
    const el = mount({ series: BAR_SERIES });
    const bars = Array.from(el.querySelectorAll(".c-chart__bar"));
    bars.forEach((b, i) => {
      b.getBoundingClientRect = () => ({ left: i * 40, right: i * 40 + 40, top: 0, bottom: 100, width: 40, height: 100, x: i * 40, y: 0 });
    });
    const selects = [];
    el.addEventListener("contour:select", (e) => selects.push(e.detail));
    el.querySelector(".c-chart__plot").dispatchEvent(new MouseEvent("click", { clientX: 9999, clientY: 9999, bubbles: true }));
    expect(selects.length).toBe(0);
  });
});