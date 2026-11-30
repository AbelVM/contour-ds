/**
 * @vitest-environment jsdom
 *
 * R33-43: `contour-selection-group` — a cross-component selection coordinator.
 * It broadcasts `selected` to `[data-selection]` children and rebroadcasts a
 * child's `contour:select` as `contour:selection`.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/data-series.mjs"); // contour-selection-group
}
beforeEach(async () => { document.body.innerHTML = ""; await load(); });

const group = (attrs = {}) => {
  const g = document.createElement("contour-selection-group");
  for (const [k, v] of Object.entries(attrs)) g.setAttribute(k, v);
  const a = document.createElement("div"); a.setAttribute("data-selection", "a");
  const b = document.createElement("div"); b.setAttribute("data-selection", "b");
  g.appendChild(a); g.appendChild(b);
  document.body.appendChild(g);
  return { g, a, b };
};

describe("contour-selection-group (R33-43)", () => {
  it("broadcasts selected ids to [data-selection] children", () => {
    const { a, b } = group({ selected: "a" });
    expect(a.getAttribute("data-selected")).toBe("true");
    expect(b.getAttribute("data-selected")).toBe("false");
  });

  it("adopts a child contour:select and emits contour:selection", () => {
    const { g, a, b } = group({ selected: "" });
    const events = [];
    g.addEventListener("contour:selection", (e) => events.push(e.detail));
    a.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { value: "b" } }));
    // The group does NOT write its own observed `selected` (that re-enters
    // render); the page owns `selected` and round-trips it. The group reflects
    // onto the children and emits `contour:selection`.
    expect(g.getAttribute("selected")).toBe("");
    expect(a.getAttribute("data-selected")).toBe("false");
    expect(b.getAttribute("data-selected")).toBe("true");
    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({ value: "b", mode: "single" });
  });

  it("supports a multi-select id list", () => {
    const { a, b } = group({ selected: "a,b", mode: "multi" });
    expect(a.getAttribute("data-selected")).toBe("true");
    expect(b.getAttribute("data-selected")).toBe("true");
  });
});