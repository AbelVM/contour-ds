/**
 * @vitest-environment jsdom
 *
 * R37-098: contour-sync-maps propagates viewport changes between child
 * contour-map-area elements (jumpTo, loop-guarded) and mirrors the leader's
 * centre/zoom in its readout. Engines are stubs recording jumpTo calls.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/map.mjs"); }

const stubEngine = (record) => ({
  on() {},
  off() {},
  getCenter: () => ({ lng: 0, lat: 0 }),
  getZoom: () => 10,
  jumpTo(options) { record.push(options); },
  flyTo(options) { record.push(options); },
});

const mount = () => {
  const deck = document.createElement("contour-sync-maps");
  const maps = [];
  for (let i = 0; i < 3; i++) {
    const m = document.createElement("contour-map-area");
    deck.appendChild(m);
    maps.push(m);
  }
  document.body.appendChild(deck);
  return { deck, maps };
};

const viewportEvent = (detail) => new CustomEvent("contour:map-viewport", { bubbles: true, composed: true, detail });

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("sync maps deck (contour-sync-maps, R37-098)", () => {
  it("propagates a leader viewport to followers via jumpTo and updates the readout", () => {
    const { deck, maps } = mount();
    const calls = [[], [], []];
    maps.forEach((m, i) => m.attachMap(stubEngine(calls[i])));
    maps[0].dispatchEvent(viewportEvent({ center: { lng: -0.08, lat: 51.52 }, zoom: 13 }));
    expect(calls[0].length).toBe(0);
    expect(calls[1]).toEqual([{ center: { lng: -0.08, lat: 51.52 }, zoom: 13 }]);
    expect(calls[2]).toEqual([{ center: { lng: -0.08, lat: 51.52 }, zoom: 13 }]);
    expect(deck.querySelector(".c-sync-maps__readout").textContent).toContain("51.520");
    deck.remove();
  });

  it("loop guard: follower viewport events inside the sync window do not ping-pong", () => {
    const { deck, maps } = mount();
    const calls = [[], [], []];
    maps.forEach((m, i) => m.attachMap(stubEngine(calls[i])));
    maps[0].dispatchEvent(viewportEvent({ center: { lng: 1, lat: 2 }, zoom: 11 }));
    // Follower's own moveend fires right after the jump — must be ignored.
    maps[1].dispatchEvent(viewportEvent({ center: { lng: 1, lat: 2 }, zoom: 11 }));
    expect(calls[0].length).toBe(0);
    expect(calls[1].length).toBe(1);
    expect(calls[2].length).toBe(1);
    deck.remove();
  });

  it("derives centre from bounds detail when no centre is present", () => {
    const { deck, maps } = mount();
    const calls = [[], [], []];
    maps.forEach((m, i) => m.attachMap(stubEngine(calls[i])));
    maps[2].dispatchEvent(viewportEvent({ west: -0.2, east: 0, south: 51.4, north: 51.6 }));
    expect(calls[0][0].center.lng).toBeCloseTo(-0.1, 6);
    expect(calls[0][0].center.lat).toBeCloseTo(51.5, 6);
    deck.remove();
  });
});
