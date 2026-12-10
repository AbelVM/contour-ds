/**
 * @vitest-environment jsdom
 *
 * R37-105: contour-map-area fullscreen mode. The fullscreen control is host
 * chrome (DOM Fullscreen API): clicking it calls requestFullscreen on the
 * host (no engine needed), fullscreenchange resizes the engine, emits
 * contour:map-fullscreen {fullscreen} and moves focus (enter: host,
 * exit: back to the trigger control).
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

async function load() { await import("../../src/js/wc/map.mjs"); }

const stubEngine = () => ({
  on() {},
  off() {},
  getCenter: () => ({ lng: 0, lat: 0 }),
  getZoom: () => 10,
  resize: vi.fn(),
});

const mount = () => {
  const map = document.createElement("contour-map-area");
  map.setAttribute("controls", JSON.stringify([
    { label: "Zoom in", action: "zoomIn" },
    { label: "Fullscreen", action: "fullscreen" },
  ]));
  document.body.appendChild(map);
  return map;
};

const setFullscreenElement = (el) => {
  Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => el });
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });
afterEach(() => { delete document.fullscreenElement; });

describe("map fullscreen (contour-map-area, R37-105)", () => {
  it("fullscreen control calls requestFullscreen on the host without an engine", () => {
    const map = mount();
    const request = vi.fn(() => Promise.resolve());
    map.requestFullscreen = request;
    const btn = map.querySelector('.c-map-slot__control[data-map-action="fullscreen"]');
    expect(btn).toBeTruthy();
    btn.click();
    expect(request).toHaveBeenCalledTimes(1);
    map.remove();
  });

  it("toggleFullscreen exits when the host is the fullscreen element", () => {
    const map = mount();
    setFullscreenElement(map);
    const exit = vi.fn(() => Promise.resolve());
    document.exitFullscreen = exit;
    map.toggleFullscreen();
    expect(exit).toHaveBeenCalledTimes(1);
    delete document.exitFullscreen;
    map.remove();
  });

  it("fullscreenchange emits contour:map-fullscreen, resizes the engine and focuses the host", () => {
    const map = mount();
    const engine = stubEngine();
    map.attachMap(engine);
    const seen = [];
    map.addEventListener("contour:map-fullscreen", (e) => seen.push(e.detail));
    setFullscreenElement(map);
    document.dispatchEvent(new Event("fullscreenchange"));
    expect(seen).toEqual([{ fullscreen: true }]);
    expect(engine.resize).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(map);
    map.remove();
  });

  it("exit restores focus to the trigger control", () => {
    const map = mount();
    const btn = map.querySelector('.c-map-slot__control[data-map-action="fullscreen"]');
    map.requestFullscreen = () => Promise.resolve();
    btn.click();
    setFullscreenElement(map);
    document.dispatchEvent(new Event("fullscreenchange"));
    setFullscreenElement(null);
    document.dispatchEvent(new Event("fullscreenchange"));
    expect(document.activeElement).toBe(btn);
    map.remove();
  });

  it("ignores fullscreenchange for other elements", () => {
    const map = mount();
    const seen = [];
    map.addEventListener("contour:map-fullscreen", (e) => seen.push(e.detail));
    setFullscreenElement(document.createElement("div"));
    document.dispatchEvent(new Event("fullscreenchange"));
    expect(seen).toEqual([]);
    map.remove();
  });
});
