import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Map/MapKeyboard",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

// R37-042: keyboard map-navigation contract. The map engine is a stub;
// the seam is engine-agnostic and never imports a map library.

const baseEngine = (caps = {}) => ({
  on() {},
  off() {},
  getCenter: () => ({ lng: 0, lat: 0 }),
  getZoom: () => 10,
  zoomIn: () => {},
  zoomOut: () => {},
  __contourCapabilities: { keyboardNav: true, ...caps },
});

const mount = (canvasElement, caps) => {
  const wrap = document.createElement("div");
  wrap.style.display = "flex";
  wrap.style.gap = "var(--space-sm)";
  wrap.style.padding = "var(--space-sm)";

  const map = document.createElement("contour-map-area");
  map.style.blockSize = "14rem";
  map.style.inlineSize = "20rem";
  map.style.border = "1px solid var(--color-border)";
  map.style.borderRadius = "var(--radius-md)";
  wrap.appendChild(map);

  canvasElement.appendChild(wrap);
  return { map };
};

export const KeyboardNavEnabled = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map } = mount(canvasElement, {});
    const engine = baseEngine();
    map.attachMap(engine);

    // Verify aria-keyshortcuts is advertised.
    expect(map.getAttribute("aria-keyshortcuts")).toBe("ArrowUp ArrowDown ArrowLeft ArrowRight + - 0");

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    // Focus the map container.
    map.focus();

    // ArrowRight → pan recorded.
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "pan", value: { dx: 1, dy: 0 } });

    // "+" → zoom.
    controls.length = 0;
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true, composed: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "zoom", value: 1 });

    // "0" → reset.
    controls.length = 0;
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true, composed: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "reset" });
  },
};

export const KeyboardNavDisabled = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map } = mount(canvasElement, {});
    const engine = baseEngine({ keyboardNav: false });
    map.attachMap(engine);

    // No aria-keyshortcuts when capability is false.
    expect(map.hasAttribute("aria-keyshortcuts")).toBe(false);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.focus();
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true, composed: true }));
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true, composed: true }));

    // No controls emitted when capability is false.
    expect(controls).toHaveLength(0);
  },
};

export const TypingGuard = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map } = mount(canvasElement, {});
    const engine = baseEngine();
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    // Focus an input inside the host, then press ArrowRight — should not pan.
    const input = document.createElement("input");
    input.setAttribute("aria-label", "Search places");
    map.appendChild(input);
    input.focus();

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(controls).toHaveLength(0);

    // Focus the map itself, ArrowRight should pan.
    map.focus();
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(controls).toHaveLength(1);
    expect(controls[0]).toEqual({ control: "pan", value: { dx: 1, dy: 0 } });
  },
};

export const AllArrowKeys = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map } = mount(canvasElement, {});
    const engine = baseEngine();
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.focus();

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "pan", value: { dx: 0, dy: -1 } });

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "pan", value: { dx: 0, dy: 1 } });

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "pan", value: { dx: -1, dy: 0 } });

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "pan", value: { dx: 1, dy: 0 } });
  },
};

export const ZoomKeys = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map } = mount(canvasElement, {});
    const engine = baseEngine();
    map.attachMap(engine);

    const controls = [];
    map.addEventListener("contour:map-control", (e) => controls.push(e.detail));

    map.focus();

    // "+" and "=" both zoom in.
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "zoom", value: 1 });

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "=", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "zoom", value: 1 });

    // "-" and "_" both zoom out.
    map.dispatchEvent(new KeyboardEvent("keydown", { key: "-", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "zoom", value: -1 });

    map.dispatchEvent(new KeyboardEvent("keydown", { key: "_", bubbles: true, composed: true }));
    expect(controls[controls.length - 1]).toEqual({ control: "zoom", value: -1 });
  },
};
