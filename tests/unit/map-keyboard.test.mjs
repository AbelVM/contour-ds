// @vitest-environment jsdom
/**
 * R37-042: keyboard map-navigation contract.
 * - When contour-map-area (or its map container child) is focused and
 *   capabilities.keyboardNav is not explicitly false:
 *   - Arrow keys pan (emit contour:map-control {control:"pan", value:{dx,dy}})
 *   - +/- zoom (call engine zoomIn/zoomOut if present, emit contour:map-control {control:"zoom", value:±1})
 *   - 0 resets bearing/pitch (emit contour:map-control {control:"reset"})
 * - Prevent default scrolling only when handled.
 * - Ignore when typing in inputs (guard e.target closest input/textarea/select/contentEditable).
 * - Advertise: aria-keyshortcuts on the map container/host set in attachMap when
 *   keyboardNav capability not false; update on attachMap when capabilities change.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

async function load() { await import("../../src/js/wc/map.mjs"); }

const stubEngine = (caps) => ({
  on() {}, off() {},
  getCenter: () => ({ lng: 0, lat: 0 }),
  getZoom: () => 10,
  zoomIn: vi.fn(),
  zoomOut: vi.fn(),
  loaded: () => true,
  ...(caps ? { __contourCapabilities: caps } : {}),
});

const mount = () => {
  const el = document.createElement("contour-map-area");
  document.body.appendChild(el);
  return el;
};

// In jsdom, focus() doesn't set document.activeElement; set it manually.
const focusEl = (el) => {
  el.focus();
  try { Object.defineProperty(document, 'activeElement', { value: el, writable: true, configurable: true }); } catch (e) { /* jsdom may not allow */ }
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("R37-042 keyboard map-navigation contract (contour-map-area)", () => {
  it("advertises aria-keyshortcuts when keyboardNav capability is true", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);
    expect(map.getAttribute("aria-keyshortcuts")).toBe("ArrowUp ArrowDown ArrowLeft ArrowRight + - 0");
    map.remove();
  });

  it("removes aria-keyshortcuts when keyboardNav capability is false", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: false });
    map.attachMap(engine);
    expect(map.hasAttribute("aria-keyshortcuts")).toBe(false);
    map.remove();
  });

  it("removes aria-keyshortcuts on detach", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);
    expect(map.getAttribute("aria-keyshortcuts")).toBeTruthy();
    map.detachMap();
    expect(map.hasAttribute("aria-keyshortcuts")).toBe(false);
    map.remove();
  });

  it("updates aria-keyshortcuts when engine capabilities change on re-attach", () => {
    const map = mount();
    map.attachMap(stubEngine({ keyboardNav: false }));
    expect(map.hasAttribute("aria-keyshortcuts")).toBe(false);
    map.attachMap(stubEngine({ keyboardNav: true }));
    expect(map.getAttribute("aria-keyshortcuts")).toBe("ArrowUp ArrowDown ArrowLeft ArrowRight + - 0");
    map.remove();
  });

  it("arrows pan via contour:map-control when focused and capability true", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);
    focusEl(map);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "pan", value: { dx: 1, dy: 0 } });

    controls.length = 0;
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    expect(controls[0]).toEqual({ control: "pan", value: { dx: -1, dy: 0 } });

    controls.length = 0;
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    expect(controls[0]).toEqual({ control: "pan", value: { dx: 0, dy: -1 } });

    controls.length = 0;
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(controls[0]).toEqual({ control: "pan", value: { dx: 0, dy: 1 } });

    map.remove();
  });

  it("plus and equals zoom in via engine zoomIn and contour:map-control", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);
    focusEl(map);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));
    expect(engine.zoomIn).toHaveBeenCalledTimes(1);
    expect(controls[0]).toEqual({ control: "zoom", value: 1 });

    controls.length = 0;
    engine.zoomIn.mockClear();
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "=", bubbles: true }));
    expect(engine.zoomIn).toHaveBeenCalledTimes(1);
    expect(controls[0]).toEqual({ control: "zoom", value: 1 });

    map.remove();
  });

  it("minus and underscore zoom out via engine zoomOut and contour:map-control", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);
    focusEl(map);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "-", bubbles: true }));
    expect(engine.zoomOut).toHaveBeenCalledTimes(1);
    expect(controls[0]).toEqual({ control: "zoom", value: -1 });

    controls.length = 0;
    engine.zoomOut.mockClear();
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "_", bubbles: true }));
    expect(engine.zoomOut).toHaveBeenCalledTimes(1);
    expect(controls[0]).toEqual({ control: "zoom", value: -1 });

    map.remove();
  });

  it("zero resets via contour:map-control", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);
    focusEl(map);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "reset" });

    map.remove();
  });

  it("prevents default only when a key is handled", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);
    focusEl(map);

    const arrowRight = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true });
    map.dispatchEvent(arrowRight);
    expect(arrowRight.defaultPrevented).toBe(true);

    const unhandled = new KeyboardEvent("keydown", { key: "x", bubbles: true, cancelable: true });
    map.dispatchEvent(unhandled);
    expect(unhandled.defaultPrevented).toBe(false);

    map.remove();
  });

  it("ignores keys when typing in input (guard)", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    const input = document.createElement("input");
    map.appendChild(input);
    focusEl(input);

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(controls).toHaveLength(0);

    map.remove();
  });

  it("ignores keys when typing in textarea (guard)", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    const textarea = document.createElement("textarea");
    map.appendChild(textarea);
    focusEl(textarea);

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));
    expect(controls).toHaveLength(0);

    map.remove();
  });

  it("ignores keys when typing in select (guard)", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    const select = document.createElement("select");
    map.appendChild(select);
    focusEl(select);

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "-", bubbles: true }));
    expect(controls).toHaveLength(0);

    map.remove();
  });

  it("ignores keys when target is contentEditable (guard)", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    const editable = document.createElement("div");
    editable.setAttribute("contenteditable", "true");
    map.appendChild(editable);
    focusEl(editable);

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true }));
    expect(controls).toHaveLength(0);

    map.remove();
  });

  it("does not handle keys when capability is false", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: false });
    map.attachMap(engine);
    focusEl(map);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true }));

    expect(controls).toHaveLength(0);
    expect(map.hasAttribute("aria-keyshortcuts")).toBe(false);

    map.remove();
  });

  it("does not handle keys when host is not focused", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    // Host not focused, some other element is.
    focusEl(document.body);

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));

    expect(controls).toHaveLength(0);

    map.remove();
  });

  it("handles keys when a descendant of host is focused", () => {
    const map = mount();
    const engine = stubEngine({ keyboardNav: true });
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    // A non-input descendant (e.g. a button) focused inside host.
    const btn = document.createElement("button");
    btn.textContent = "Test";
    map.appendChild(btn);
    focusEl(btn);

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "pan", value: { dx: 1, dy: 0 } });

    map.remove();
  });
});
