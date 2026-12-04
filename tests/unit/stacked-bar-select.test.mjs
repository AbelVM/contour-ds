/**
 * @vitest-environment jsdom
 *
 * U3: `contour-stacked-bar` exposes its segments as a selection contract. The
 * segments are selectable marks (role=button, one roving tab stop), and a
 * click or Enter/Space emits `contour:select` with `{ index, key, label, value }`
 * — the same event and payload family as `contour-time-series`, so a consumer
 * can delegate a stack's interactivity without reading its DOM.
 */
import { describe, it, expect, beforeEach } from "vitest";

const segments = JSON.stringify([
  { label: "Walks", value: 30 },
  { label: "Rides", value: 70 },
]);

async function load() { await import("../../src/js/wc/data-gauge.mjs"); }

const mount = (attrs = {}) => {
  const el = document.createElement("contour-stacked-bar");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

const selectOnce = (el, fire) => {
  let detail = null;
  el.addEventListener("contour:select", (e) => { detail = e.detail; }, { once: true });
  fire();
  return detail;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("stacked-bar selection (contour-stacked-bar, U3)", () => {
  it("renders segments as buttons with one roving tab stop", () => {
    const el = mount({ segments });
    const marks = el.querySelectorAll(".c-stacked-bar__segment");
    expect(marks).toHaveLength(2);
    expect(marks[0].getAttribute("role")).toBe("button");
    expect(marks[0].getAttribute("tabindex")).toBe("0");
    expect(marks[1].getAttribute("tabindex")).toBe("-1");
    el.remove();
  });

  it("emits contour:select with index, key, label and value on click", () => {
    const el = mount({ segments });
    const detail = selectOnce(el, () => el.querySelectorAll(".c-stacked-bar__segment")[1].click());
    expect(detail).toMatchObject({ index: 1, key: "Rides", label: "Rides", value: 70 });
    el.remove();
  });

  it("emits contour:select on Enter from a focused segment", () => {
    const el = mount({ segments });
    const detail = selectOnce(el, () => {
      el.querySelectorAll(".c-stacked-bar__segment")[0].dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
      );
    });
    expect(detail).toMatchObject({ index: 0, key: "Walks", label: "Walks", value: 30 });
    el.remove();
  });
});