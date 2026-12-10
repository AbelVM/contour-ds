// @vitest-environment jsdom
/**
 * R37-041: auto screen-reader map description.
 * - contour-map-area keeps an empty `.c-map-area__description` (visually-hidden)
 *   node referenced by `aria-describedby` on the map container before content.
 * - On `contour:map-viewport` settle (throttled ~300 ms) it writes
 *   "Map centred {lat}, {lng} at zoom {zoom}. Visible layers: {names}."
 *   reading visible `.c-layer-panel__item` names authored in the same host.
 * - Detach clears the throttle timer.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

async function load() {
  await import("../../src/js/wc/map.mjs");
}

beforeEach(async () => {
  document.body.innerHTML = "";
  await load();
});

afterEach(() => { vi.restoreAllMocks(); });

const upgrade = (el) => new Promise((r) => { if (el.isConnected) r(el); else el.addEventListener("load", r, { once: true }); });

const stubEngine = (transform) => ({
  on() {}, off() {},
  __contourCapabilities: {},
  transform,
});

describe("R37-041 auto screen-reader map description", () => {
  it("creates an empty description node referenced by aria-describedby before content", async () => {
    const map = document.createElement("contour-map-area");
    document.body.appendChild(map);
    await upgrade(map);

    const desc = map.querySelector(".c-map-area__description");
    expect(desc).toBeTruthy();
    expect(desc.classList.contains("c-map-area__description")).toBe(true);
    expect(desc.classList.contains("visually-hidden")).toBe(true);
    expect(map.getAttribute("aria-describedby")).toBe(desc.id);
    expect(desc.textContent).toBe("");

    map.remove();
  });

  it("updates the description after a throttled viewport settle and refreshes on move", async () => {
    vi.useFakeTimers();
    try {
      const map = document.createElement("contour-map-area");
      document.body.appendChild(map);
      await upgrade(map);
      const engine = stubEngine({ zoom: 12, center: { lat: 51.505, lng: -0.09 } });
      map.attachMap(engine);

      const desc = map.querySelector(".c-map-area__description");
      // Debounced: not populated until the throttle settles.
      expect(desc.textContent).toBe("");
      expect(map.getAttribute("aria-describedby")).toBe(desc.id);

      vi.advanceTimersByTime(350);
      expect(desc.textContent).toBe("Map centred 51.505, -0.09 at zoom 12.");

      // Moving the viewport schedules a refresh; text is stale until settle.
      engine.transform.center = { lat: 48.856, lng: 2.352 };
      engine.transform.zoom = 13;
      map._emitViewport();
      expect(desc.textContent).toBe("Map centred 51.505, -0.09 at zoom 12.");
      vi.advanceTimersByTime(350);
      expect(desc.textContent).toBe("Map centred 48.856, 2.352 at zoom 13.");

      map.remove();
    } finally {
      vi.useRealTimers();
    }
  });

  it("stays empty when the engine reports no viewport", async () => {
    vi.useFakeTimers();
    try {
      const map = document.createElement("contour-map-area");
      document.body.appendChild(map);
      await upgrade(map);
      map.attachMap({ on() {}, off() {} });

      const desc = map.querySelector(".c-map-area__description");
      vi.advanceTimersByTime(500);
      expect(desc.textContent).toBe("");
      expect(map.getAttribute("aria-describedby")).toBe(desc.id);

      map.remove();
    } finally {
      vi.useRealTimers();
    }
  });

  it("lists visible layer names authored in the same host and omits disabled/out-of-range", async () => {
    vi.useFakeTimers();
    try {
      const map = document.createElement("contour-map-area");
      document.body.appendChild(map);
      await upgrade(map);
      const engine = stubEngine({ zoom: 10, center: { lat: 0, lng: 0 } });
      map.attachMap(engine);

      const panel = document.createElement("contour-layer-panel");
      panel.setAttribute("items", JSON.stringify([
        { name: "Roads", visible: true },
        { name: "Satellite", visible: true },
        { name: "Contours", visible: true },
      ]));
      map.appendChild(panel);
      await upgrade(panel);

      const desc = map.querySelector(".c-map-area__description");
      vi.advanceTimersByTime(350);
      expect(desc.textContent).toContain("Map centred 0, 0 at zoom 10.");
      expect(desc.textContent).toContain("Visible layers: Roads, Satellite, Contours.");

      // Out-of-range (and aria-disabled) layers are omitted.
      const items = panel.querySelectorAll(".c-layer-panel__item");
      const sat = items[1];
      sat.classList.add("is-out-of-range");
      sat.querySelector(".c-layer-panel__toggle").setAttribute("aria-disabled", "true");
      map._emitViewport();
      vi.advanceTimersByTime(350);
      expect(desc.textContent).toContain("Visible layers: Roads, Contours.");
      expect(desc.textContent).not.toContain("Satellite");

      map.remove();
    } finally {
      vi.useRealTimers();
    }
  });

  it("detach clears the throttle timer; no errors after remove", async () => {
    vi.useFakeTimers();
    try {
      const map = document.createElement("contour-map-area");
      document.body.appendChild(map);
      await upgrade(map);
      const engine = stubEngine({ zoom: 12, center: { lat: 51.505, lng: -0.09 } });
      map.attachMap(engine);

      map.detachMap();
      // The cleared timer must not throw or re-fire after detach/remove.
      vi.advanceTimersByTime(1000);
      map.remove();
      vi.advanceTimersByTime(1000);
    } finally {
      vi.useRealTimers();
    }
  });
});
