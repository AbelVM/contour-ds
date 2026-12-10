/**
 * @vitest-environment jsdom
 *
 * R37-027: contour-choropleth-legend renders class rows (swatch + label +
 * count) from `classes`, a histogram from `histogram`, one range handle per
 * interior break (`breaks` is the full edge list), and the classification
 * method switch. A handle change emits contour:break-change {breaks, value,
 * index} and never writes its own `breaks` (controlled); a method switch
 * emits contour:break-change {method, breaks} and sets `method` locally.
 */
import { describe, it, expect, beforeEach } from "vitest";

const BREAKS = JSON.stringify([0, 25, 50, 100]);
const CLASSES = JSON.stringify([
  { label: "Low", color: "var(--chart-seq-2)", count: 140 },
  { label: "Moderate", color: "var(--chart-seq-4)", count: 96 },
  { label: "High", color: "var(--chart-seq-6)", count: 41 },
]);
const HISTOGRAM = JSON.stringify([
  { from: 0, to: 25, count: 140 },
  { from: 25, to: 50, count: 96 },
  { from: 50, to: 100, count: 41 },
]);

async function load() { await import("../../src/js/wc/map.mjs"); }

const mount = (attrs = {}) => {
  const el = document.createElement("contour-choropleth-legend");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("choropleth legend (contour-choropleth-legend, R37-027)", () => {
  it("renders class rows, histogram, interior break handles and method switch from attrs", () => {
    const el = mount({ label: "Population density", method: "quantile", breaks: BREAKS, classes: CLASSES, histogram: HISTOGRAM, min: "0", max: "100" });
    expect(el.classList.contains("c-choropleth-legend")).toBe(true);
    expect(el.querySelector(".c-choropleth-legend__title").textContent).toBe("Population density");
    const rows = el.querySelectorAll(".c-choropleth-legend__class");
    expect(rows.length).toBe(3);
    expect(rows[0].querySelector(".c-choropleth-legend__class-label").textContent).toBe("Low");
    expect(rows[0].querySelector(".c-choropleth-legend__class-count").textContent).toBe("140");
    expect(rows[0].querySelector(".c-choropleth-legend__swatch").style.getPropertyValue("--c")).toBe("var(--chart-seq-2)");
    expect(rows[0].getAttribute("aria-pressed")).toBe("true");
    expect(el.querySelectorAll(".c-choropleth-legend__histogram rect").length).toBe(3);
    expect(el.querySelectorAll(".c-choropleth-legend__histogram-break").length).toBe(2);
    const handles = el.querySelectorAll(".c-choropleth-legend__break-input");
    expect(handles.length).toBe(2);
    expect(handles[0].getAttribute("min")).toBe("0");
    expect(handles[0].getAttribute("max")).toBe("100");
    expect(handles[0].value).toBe("25");
    expect(handles[0].getAttribute("aria-label")).toBe("Break between Low and Moderate");
    const methods = el.querySelectorAll(".c-choropleth-legend__method");
    expect(methods.length).toBe(3);
    expect(methods[0].dataset.method).toBe("quantile");
    expect(methods[0].getAttribute("aria-pressed")).toBe("true");
    expect(methods[1].getAttribute("aria-pressed")).toBe("false");
    el.remove();
  });

  it("changing a range handle emits contour:break-change with the updated breaks and keeps breaks controlled", () => {
    const el = mount({ breaks: BREAKS, classes: CLASSES, min: "0", max: "100" });
    let detail = null;
    el.addEventListener("contour:break-change", (e) => { detail = e.detail; }, { once: true });
    const handle = el.querySelector(".c-choropleth-legend__break-input");
    handle.value = "30";
    handle.dispatchEvent(new Event("change", { bubbles: true }));
    expect(detail).toEqual({ breaks: [0, 30, 50, 100], value: 30, index: 1 });
    expect(el.querySelector(".c-choropleth-legend__break-value").textContent).toBe("30");
    expect(el.getAttribute("breaks")).toBe(BREAKS);
    el.remove();
  });

  it("clamps a handle between its neighbouring breaks", () => {
    const el = mount({ breaks: BREAKS, classes: CLASSES });
    let detail = null;
    el.addEventListener("contour:break-change", (e) => { detail = e.detail; }, { once: true });
    const handle = el.querySelector(".c-choropleth-legend__break-input");
    handle.value = "80";
    handle.dispatchEvent(new Event("change", { bubbles: true }));
    expect(detail).toEqual({ breaks: [0, 50, 50, 100], value: 50, index: 1 });
    el.remove();
  });

  it("switching method emits contour:break-change {method} without writing its own attribute (controlled)", () => {
    const el = mount({ method: "quantile", breaks: BREAKS, classes: CLASSES });
    let detail = null;
    el.addEventListener("contour:break-change", (e) => { detail = e.detail; }, { once: true });
    el.querySelectorAll(".c-choropleth-legend__method")[2].click();
    expect(detail).toEqual({ method: "natural", breaks: [0, 25, 50, 100] });
    // Controlled like breaks: the consumer owns `method` and writes it back;
    // the element updates pressed state in place and never self-writes
    // (wc-contract re-entrancy arm).
    expect(el.getAttribute("method")).toBe("quantile");
    expect(el.querySelectorAll(".c-choropleth-legend__method")[2].getAttribute("aria-pressed")).toBe("true");
    el.remove();
  });

  it("toggling a class row flips aria-pressed and emits contour:select", () => {
    const el = mount({ breaks: BREAKS, classes: CLASSES });
    let detail = null;
    el.addEventListener("contour:select", (e) => { detail = e.detail; }, { once: true });
    const row = el.querySelectorAll(".c-choropleth-legend__class")[1];
    row.click();
    expect(detail).toEqual({ index: 1, key: "Moderate", label: "Moderate", value: false });
    expect(row.getAttribute("aria-pressed")).toBe("false");
    el.remove();
  });

  it("omits the histogram when the histogram attr is absent", () => {
    const el = mount({ breaks: BREAKS, classes: CLASSES });
    expect(el.querySelector(".c-choropleth-legend__histogram")).toBeNull();
    el.remove();
  });

  it("tolerates malformed JSON without throwing", () => {
    const el = mount({ breaks: "{not json", classes: "{not json", histogram: "{not json" });
    expect(el.querySelectorAll(".c-choropleth-legend__class").length).toBe(0);
    expect(el.querySelectorAll(".c-choropleth-legend__break-input").length).toBe(0);
    expect(el.querySelector(".c-choropleth-legend__histogram")).toBeNull();
    el.remove();
  });
});
