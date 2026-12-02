/**
 * @vitest-environment jsdom
 *
 * Batch 6 resilience contracts:
 *   R34-154 withBrownout publishes contour:brownout { level, reason, shed, recovery }.
 *   R34-155 bridgeError routes an async/engine error into contour:error.
 *   R34-156 withResilience reflects data-offline and emits offline/online.
 *   R34-159 onResizeSettled debounces and cancels stale callbacks.
 *   R34-161 emitParseError types a malformed payload as contour:parse-error.
 *   R34-160 a lost WebGL context emits contour:error; restore re-announces ready.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { ContourBase, define, withBrownout } from "../../src/js/wc/core.mjs";
import {
  emitParseError, bridgeError, onResizeSettled, withResilience,
} from "../../src/js/wc/states.mjs";

const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => {
  document.body.innerHTML = "";
  await import("../../src/js/wc/map.mjs"); // contour-map-area
});
afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("R34-161 malformed payload", () => {
  it("emits a typed contour:parse-error with partial flag", () => {
    const el = mount("contour-map-area");
    const events = [];
    el.addEventListener("contour:parse-error", (e) => events.push(e.detail));
    emitParseError(el, { src: "/x", reason: "json", partial: true });
    expect(events).toEqual([{ src: "/x", reason: "json", partial: true }]);
  });
});

describe("R34-155 error boundary bridge", () => {
  it("routes an error into contour:error and the error state", () => {
    const el = mount("contour-map-area");
    const events = [];
    el.addEventListener("contour:error", (e) => events.push(e.detail));
    bridgeError(el, { name: "MapEngineError", message: "boom", status: 0 }, "engine");
    expect(events[0]).toMatchObject({ name: "engine", message: "boom", status: 0 });
    expect(el.getAttribute("aria-busy")).toBeNull();
  });
});

describe("R34-159 resize settle", () => {
  it("debounces a burst to one trailing callback and cancels on dispose", () => {
    vi.useFakeTimers();
    const cb = vi.fn();
    let roCallback;
    global.ResizeObserver = class { constructor(fn) { roCallback = fn; } observe() {} disconnect() {} };
    const el = mount("contour-map-area");
    const dispose = onResizeSettled(el, cb, { wait: 100 });
    roCallback(); roCallback(); roCallback(); // a burst
    expect(cb).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(cb).toHaveBeenCalledTimes(1);
    // A pending callback is cancelled by the disposer.
    roCallback();
    dispose();
    vi.advanceTimersByTime(200);
    expect(cb).toHaveBeenCalledTimes(1);
    delete global.ResizeObserver;
  });

  it("is a no-op without ResizeObserver", () => {
    const dispose = onResizeSettled(mount("contour-map-area"), () => {});
    expect(typeof dispose).toBe("function");
    expect(() => dispose()).not.toThrow();
  });
});

describe("R34-156 offline lifecycle", () => {
  it("reflects data-offline and emits offline/online", async () => {
    class Host extends withResilience(ContourBase) {}
    define("contour-resilience-host", Host);
    const el = mount("contour-resilience-host");
    const events = [];
    el.addEventListener("contour:offline", (e) => events.push(["offline", e.detail]));
    el.addEventListener("contour:online", () => events.push(["online"]));
    window.dispatchEvent(new Event("offline"));
    expect(el.hasAttribute("data-offline")).toBe(true);
    expect(el.isOffline()).toBe(true);
    window.dispatchEvent(new Event("online"));
    expect(el.hasAttribute("data-offline")).toBe(false);
    expect(el.isOffline()).toBe(false);
    expect(events).toEqual([["offline", { reason: "network" }], ["online"]]);
  });
});

describe("R34-154 brownout contract", () => {
  it("publishes level/reason/shed/recovery on change", () => {
    class Host extends withBrownout(ContourBase) {}
    define("contour-brownout-host", Host);
    const el = mount("contour-brownout-host", { "brownout-reason": "reduced-data", "brownout-recovery": "reload" });
    const events = [];
    el.addEventListener("contour:brownout", (e) => events.push(e.detail));
    el.setAttribute("brownout-level", "2");
    expect(events[events.length - 1]).toEqual({ level: 2, reason: "reduced-data", shed: true, recovery: "reload" });
  });
});

describe("R34-160 WebGL context loss", () => {
  const stubMap = () => {
    const handlers = {};
    const canvas = {
      addEventListener: (ev, fn) => { (handlers[ev] || (handlers[ev] = new Set())).add(fn); },
      removeEventListener: (ev, fn) => { if (handlers[ev]) handlers[ev].delete(fn); },
    };
    return {
      canvas,
      on() {}, off() {}, resize() {}, loaded: () => false,
      getBounds: () => ({ getWest: () => 0, getSouth: () => 0, getEast: () => 1, getNorth: () => 1 }),
      getCanvas: () => canvas,
      _fire: (ev) => { const s = handlers[ev]; if (s) for (const fn of s) fn({ preventDefault() {} }); },
    };
  };

  it("emits contour:error on loss and contour:map-ready on restore", () => {
    const el = mount("contour-map-area");
    const errors = [];
    let ready = 0;
    el.addEventListener("contour:error", (e) => errors.push(e.detail));
    el.addEventListener("contour:map-ready", () => ready++);
    const m = stubMap();
    el.attachMap(m);
    m._fire("webglcontextlost");
    expect(errors[0].name).toBe("webgl-context-lost");
    m._fire("webglcontextrestored");
    expect(ready).toBeGreaterThanOrEqual(1);
  });
});