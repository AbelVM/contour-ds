/**
 * @vitest-environment jsdom
 *
 * R37-019: ContourBase.listen() registers through one per-mount
 * AbortController. Disconnect aborts every registration; reconnect
 * re-creates the controller lazily (connectedCallback resets _wired*
 * flags and re-runs enhance()), so migrated families keep working
 * across detach/reattach without duplicate listeners.
 */
import { describe, it, expect, beforeEach } from "vitest";

const ITEMS = JSON.stringify([
  { label: "Routing graph", color: "var(--color-primary)" },
  { label: "Contour lines", color: "var(--color-accent)" },
]);

async function load() { await import("../../src/js/wc/map.mjs"); }

const mount = () => {
  const el = document.createElement("contour-map-legend");
  el.setAttribute("items", ITEMS);
  el.setAttribute("selectable", "");
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("AbortController listen() (ContourBase, R37-019)", () => {
  it("migrated listeners fire while connected", () => {
    const el = mount();
    const row = el.querySelectorAll(".c-map-legend__item")[1];
    row.click();
    expect(row.getAttribute("aria-pressed")).toBe("false");
    el.remove();
  });

  it("disconnect aborts registrations (no toggle, no throw)", () => {
    const el = mount();
    const row = el.querySelectorAll(".c-map-legend__item")[1];
    el.remove();
    row.click();
    expect(row.getAttribute("aria-pressed")).toBe("true");
  });

  it("reconnect re-wires exactly once (no duplicate toggle)", () => {
    const el = mount();
    el.remove();
    document.body.appendChild(el);
    // Reconnect re-renders the list, so re-query the live row.
    const row = el.querySelectorAll(".c-map-legend__item")[1];
    row.click();
    // One toggle: true -> false. A duplicated listener would flip twice.
    expect(row.getAttribute("aria-pressed")).toBe("false");
    el.remove();
  });
});
