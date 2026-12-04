/**
 * @vitest-environment jsdom
 *
 * U6: `contour-map-legend selectable` turns each layer row into a visibility
 * toggle that emits `contour:select` with `{ index, key, label, value }`
 * (`value` is the new visibility). A value ramp is not this element's job —
 * `contour-legend` with ramp/continuous/breaks draws that — so the contract
 * here is deliberately just "the layer list is selectable".
 */
import { describe, it, expect, beforeEach } from "vitest";

const items = JSON.stringify([
  { label: "Routing graph", color: "var(--color-primary)" },
  { label: "Contour lines", color: "var(--color-accent)" },
]);

async function load() { await import("../../src/js/wc/map.mjs"); }

const mount = (attrs = {}) => {
  const el = document.createElement("contour-map-legend");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("map legend selection (contour-map-legend, U6)", () => {
  it("makes each row a toggle with one roving tab stop", () => {
    const el = mount({ items, selectable: "" });
    const rows = el.querySelectorAll(".c-map-legend__item");
    expect(rows).toHaveLength(2);
    expect(rows[0].getAttribute("role")).toBe("button");
    expect(rows[0].getAttribute("aria-pressed")).toBe("true");
    expect(rows[0].getAttribute("tabindex")).toBe("0");
    expect(rows[1].getAttribute("tabindex")).toBe("-1");
    el.remove();
  });

  it("emits contour:select and flips aria-pressed on click", () => {
    const el = mount({ items, selectable: "" });
    const rows = el.querySelectorAll(".c-map-legend__item");
    let detail = null;
    el.addEventListener("contour:select", (e) => { detail = e.detail; }, { once: true });
    rows[1].click();
    expect(detail).toMatchObject({ index: 1, key: "Contour lines", label: "Contour lines", value: false });
    expect(rows[1].getAttribute("aria-pressed")).toBe("false");
    el.remove();
  });

  it("stays a plain list when selectable is absent", () => {
    const el = mount({ items });
    const rows = el.querySelectorAll(".c-map-legend__item");
    expect(rows[0].hasAttribute("role")).toBe(false);
    expect(rows[0].hasAttribute("aria-pressed")).toBe(false);
    el.remove();
  });

  it("emits contour:select on Enter from a focused row", () => {
    const el = mount({ items, selectable: "" });
    let detail = null;
    el.addEventListener("contour:select", (e) => { detail = e.detail; }, { once: true });
    el.querySelectorAll(".c-map-legend__item")[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    expect(detail).toMatchObject({ index: 0, key: "Routing graph", value: false });
    el.remove();
  });
});