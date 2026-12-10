// @vitest-environment jsdom
/**
 * R37-028: elevation <-> map crosshair sync.
 * - contour-elevation lifts a profile selection to {lat, lng} via the optional
 *   `path` attribute and adds them as additive detail keys on
 *   contour:elevation-select.
 * - contour-map-area listens (delegated) and re-dispatches contour:elevation-marker
 *   {lat, lng} (no marker API pattern exists in the seam).
 * R37-030: pitch/terrain style-panel controls gated by map-area capabilities.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

async function load() {
  await import("../../src/js/wc/map.mjs");
  await import("../../src/js/wc/ui-atoms.mjs");
  await import("../../src/js/wc/ui-overlays.mjs");
}

// The elevation selection reader measures the plot; jsdom returns zero rects,
// so pin it to a measurable width for the pointer-move path.
const plotRect = { left: 0, top: 0, right: 300, bottom: 120, width: 300, height: 120, x: 0, y: 0 };

beforeEach(async () => {
  document.body.innerHTML = "";
  await load();
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function gbcr() {
    if (this && this.classList && this.classList.contains("c-elevation__plot")) return plotRect;
    return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 };
  });
});

afterEach(() => { vi.restoreAllMocks(); });

const upgrade = (el) => new Promise((r) => { if (el.isConnected) r(el); else el.addEventListener("load", r, { once: true }); });

describe("R37-028 elevation-select lifts to map coordinate", () => {
  it("interpolates lat/lng by distance at the midpoint and adds them to the detail", async () => {
    const el = document.createElement("contour-elevation");
    el.setAttribute("points", JSON.stringify([0, 100, 200, 300, 400]));
    el.setAttribute("path", JSON.stringify([
      { distance: 0, lat: 10, lng: 20 },
      { distance: 4, lat: 14, lng: 24 },
    ]));
    document.body.appendChild(el);
    await upgrade(el);

    let detail = null;
    el.addEventListener("contour:elevation-select", (e) => { detail = e.detail; }, { once: true });
    // clientX at half the plot width -> target distance is the path midpoint (2).
    el.dispatchEvent(new PointerEvent("pointermove", { clientX: 150, bubbles: true, composed: true }));
    expect(detail).toBeTruthy();
    expect(detail.index).toBe(2);
    expect(detail.distance).toBe(2);
    expect(detail.elevation).toBe(200);
    expect(detail.lat).toBeCloseTo(12, 6);
    expect(detail.lng).toBeCloseTo(22, 6);
    // The original payload keys are still present (additive keys).
    expect(detail.series).toBe("Profile 1");
    expect(detail.unit).toBe("m");
    el.remove();
  });

  it("omits lat/lng when no path is authored", async () => {
    const el = document.createElement("contour-elevation");
    el.setAttribute("points", JSON.stringify([0, 100, 200]));
    document.body.appendChild(el);
    await upgrade(el);

    let detail = null;
    el.addEventListener("contour:elevation-select", (e) => { detail = e.detail; }, { once: true });
    el.dispatchEvent(new PointerEvent("pointermove", { clientX: 100, bubbles: true, composed: true }));
    expect(detail.lat).toBeUndefined();
    expect(detail.lng).toBeUndefined();
    el.remove();
  });

  it("map-area re-dispatches contour:elevation-marker {lat, lng}", async () => {
    const map = document.createElement("contour-map-area");
    document.body.appendChild(map);
    await upgrade(map);
    const engine = { on() {}, off() {}, getCenter: () => ({ lng: 0, lat: 0 }), getZoom: () => 10 };
    map.attachMap(engine);

    let marker = null;
    map.addEventListener("contour:elevation-marker", (e) => { marker = e.detail; }, { once: true });
    map.dispatchEvent(new CustomEvent("contour:elevation-select", {
      bubbles: true, composed: true, detail: { distance: 2, elevation: 200, lat: 12, lng: 22 },
    }));
    expect(marker).toEqual({ lat: 12, lng: 22 });

    // Without lat/lng nothing is dispatched.
    let marker2 = null;
    map.addEventListener("contour:elevation-marker", (e) => { marker2 = e.detail; }, { once: true });
    map.dispatchEvent(new CustomEvent("contour:elevation-select", {
      bubbles: true, composed: true, detail: { distance: 2, elevation: 200 },
    }));
    expect(marker2).toBeNull();
    map.remove();
  });
});

describe("R37-030 pitch/terrain controls gated by map-area capability", () => {
  const stubEngine = (caps) => ({
    on() {}, off() {},
    getCenter: () => ({ lng: 0, lat: 0 }), getZoom: () => 10, getBearing: () => 0,
    setPitch: vi.fn((v) => { stubEngine.lastPitch = v; }),
    setTerrain: vi.fn((v) => { stubEngine.lastTerrain = v; }),
    __contourCapabilities: caps,
  });

  it("hides the pitch slider when pitch capability is false or no engine", async () => {
    const map = document.createElement("contour-map-area");
    document.body.appendChild(map);
    await upgrade(map);
    map.attachMap(stubEngine({ pitch: false, terrain: false }));

    const panel = document.createElement("contour-style-panel");
    panel.setAttribute("single", "");
    map.appendChild(panel);
    await upgrade(panel);

    expect(panel.querySelector(".c-style-panel__pitch")).toBeNull();
    expect(panel.querySelector(".c-style-panel__terrain")).toBeNull();
    map.remove();
  });

  it("shows pitch + terrain when capabilities are true, emits contour:map-control and drives the engine", async () => {
    const map = document.createElement("contour-map-area");
    document.body.appendChild(map);
    await upgrade(map);
    const engine = stubEngine({ pitch: true, terrain: true });
    map.attachMap(engine);

    const panel = document.createElement("contour-style-panel");
    panel.setAttribute("single", "");
    map.appendChild(panel);
    await upgrade(panel);

    const pitch = panel.querySelector(".c-style-panel__pitch");
    const terrain = panel.querySelector(".c-style-panel__terrain");
    expect(pitch).toBeTruthy();
    expect(terrain).toBeTruthy();

    let ctrl = null;
    panel.addEventListener("contour:map-control", (e) => { ctrl = e.detail; }, { once: true });
    pitch.value = "25";
    pitch.dispatchEvent(new Event("input", { bubbles: true }));
    expect(engine.setPitch).toHaveBeenCalledWith(25);
    expect(ctrl).toEqual({ control: "pitch", value: 25 });

    panel.addEventListener("contour:map-control", (e) => { ctrl = e.detail; }, { once: true });
    terrain.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(engine.setTerrain).toHaveBeenCalledWith(true);
    expect(ctrl).toEqual({ control: "terrain", value: true });

    map.remove();
  });
});
