/**
 * @vitest-environment jsdom
 *
 * R37-089: capability negotiation on the attachMap seam. The engine declares
 * booleans over the contract keys (pitch/terrain/keyboardNav/featureState/
 * threeD/bearing) on the instance; attachMap merges them over all-false
 * defaults, exposes getCapabilities(), sets data-capabilities for CSS
 * gating, and reports them in the contour:map-attach detail. Undeclared
 * means unsupported — chrome must not assume.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/map.mjs"); }

const stubEngine = (caps) => ({
  on() {},
  off() {},
  getCenter: () => ({ lng: 0, lat: 0 }),
  getZoom: () => 10,
  getBearing: () => 0,
  loaded: () => true,
  ...(caps ? { __contourCapabilities: caps } : {}),
});

const mount = () => {
  const el = document.createElement("contour-map-area");
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("map capability negotiation (contour-map-area, R37-089)", () => {
  it("defaults every capability to false before attach", () => {
    const el = mount();
    expect(el.getCapabilities()).toEqual({ pitch: false, terrain: false, keyboardNav: false, featureState: false, threeD: false, bearing: false });
    el.remove();
  });

  it("merges declared capabilities, sets the attribute, and reports them on attach", () => {
    const el = mount();
    let detail = null;
    el.addEventListener("contour:map-attach", (e) => { detail = e.detail; }, { once: true });
    el.attachMap(stubEngine({ pitch: true, terrain: true, bogus: true }));
    expect(el.getCapabilities()).toMatchObject({ pitch: true, terrain: true, bearing: false });
    expect(el.getCapabilities()).not.toHaveProperty("bogus");
    expect(el.getAttribute("data-capabilities")).toBe("pitch terrain");
    expect(detail.capabilities).toMatchObject({ pitch: true, terrain: true, keyboardNav: false });
    el.remove();
  });

  it("accepts the contourCapabilities spelling and clears on detach", () => {
    const el = mount();
    const engine = stubEngine(null);
    engine.contourCapabilities = { keyboardNav: true };
    el.attachMap(engine);
    expect(el.getCapabilities().keyboardNav).toBe(true);
    expect(el.getAttribute("data-capabilities")).toBe("keyboardNav");
    el.detachMap();
    expect(el.getCapabilities().keyboardNav).toBe(false);
    expect(el.hasAttribute("data-capabilities")).toBe(false);
    el.remove();
  });

  it("treats an engine with no declaration as supporting nothing", () => {
    const el = mount();
    el.attachMap(stubEngine(null));
    expect(Object.values(el.getCapabilities()).every((v) => v === false)).toBe(true);
    expect(el.hasAttribute("data-capabilities")).toBe(false);
    el.remove();
  });
});
