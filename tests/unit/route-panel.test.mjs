/**
 * @vitest-environment jsdom
 *
 * R37-026: contour-route-panel renders itinerary legs from JSON (mode chip,
 * label, distance/duration meta), expands steps on selection in place, and
 * emits contour:route-select {index, mode, label}. The engine computes the
 * route; this element is chrome only.
 */
import { describe, it, expect, beforeEach } from "vitest";

const LEGS = JSON.stringify([
  { mode: "walk", label: "Walk to Central Station", distance: "850 m", duration: "11 min" },
  {
    mode: "transit",
    label: "Metro M2 · 4 stops",
    distance: "3.2 km",
    duration: "9 min",
    steps: [
      { instruction: "Board at Central Station", distance: "0 m" },
      { instruction: "Ride 4 stops", distance: "3.2 km" },
    ],
  },
]);

async function load() { await import("../../src/js/wc/map.mjs"); }

const mount = (attrs = {}) => {
  const el = document.createElement("contour-route-panel");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("route panel (contour-route-panel, R37-026)", () => {
  it("renders legs with mode chips and meta, steps hidden until selected", () => {
    const el = mount({ legs: LEGS, label: "Route to Museum Quarter", summary: "4.5 km · 25 min" });
    const legs = el.querySelectorAll(".c-route-panel__leg");
    expect(legs.length).toBe(2);
    expect(el.querySelector(".c-route-panel__title").textContent).toBe("Route to Museum Quarter");
    expect(legs[0].querySelector(".c-route-panel__leg-meta").textContent).toBe("850 m · 11 min");
    expect(legs[0].querySelector("use").getAttribute("href")).toBe("#i-footprints");
    expect(legs[1].querySelector("use").getAttribute("href")).toBe("#i-bus");
    expect(legs[1].getAttribute("aria-expanded")).toBe("false");
    expect(el.querySelector(".c-route-panel__steps").hidden).toBe(true);
    expect(el.querySelector(".c-route-panel__summary").textContent).toBe("4.5 km · 25 min");
    el.remove();
  });

  it("selecting a leg expands its steps in place and emits contour:route-select", () => {
    const el = mount({ legs: LEGS });
    let detail = null;
    el.addEventListener("contour:route-select", (e) => { detail = e.detail; }, { once: true });
    const legs = el.querySelectorAll(".c-route-panel__leg");
    legs[1].click();
    expect(detail).toEqual({ index: 1, mode: "transit", label: "Metro M2 · 4 stops" });
    expect(legs[1].getAttribute("aria-pressed")).toBe("true");
    expect(legs[1].getAttribute("aria-expanded")).toBe("true");
    expect(el.querySelector(".c-route-panel__steps").hidden).toBe(false);
    expect(el.querySelectorAll(".c-route-panel__step").length).toBe(2);
    el.remove();
  });

  it("tolerates malformed legs JSON without throwing", () => {
    const el = mount({ legs: "{not json" });
    expect(el.querySelectorAll(".c-route-panel__leg").length).toBe(0);
    el.remove();
  });
});
