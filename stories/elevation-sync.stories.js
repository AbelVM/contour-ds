import { expect } from "storybook/test";
import "../dist/wc/map.mjs";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-overlays.mjs";

export default {
  title: "Contour/Map/Elevation Sync",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

// R37-028 / R37-030. The map engine is a stub: the seam is engine-agnostic and
// never imports a map library, so the story stands in for the consumer engine.
// The seam reports the crosshair as contour:elevation-marker {lat, lng}
// (there is no marker API pattern in map.mjs), which the story records.

const baseEngine = () => ({
  on() {},
  off() {},
  getCenter: () => ({ lng: 0, lat: 0 }),
  getZoom: () => 10,
});

const mount = (canvasElement, caps) => {
  const wrap = document.createElement("div");
  wrap.style.display = "flex";
  wrap.style.gap = "var(--space-sm)";
  wrap.style.padding = "var(--space-sm)";

  const profile = document.createElement("contour-elevation");
  profile.setAttribute("points", JSON.stringify([0, 100, 200, 300, 400]));
  profile.setAttribute("path", JSON.stringify([
    { distance: 0, lat: 51.500, lng: -0.100 },
    { distance: 4, lat: 51.540, lng: -0.060 },
  ]));
  profile.setAttribute("unit", "m");
  profile.setAttribute("distance-unit", "km");
  wrap.appendChild(profile);

  const map = document.createElement("contour-map-area");
  map.style.blockSize = "14rem";
  map.style.inlineSize = "20rem";
  map.style.border = "1px solid var(--color-border)";
  map.style.borderRadius = "var(--radius-md)";
  wrap.appendChild(map);

  const panel = document.createElement("contour-style-panel");
  panel.setAttribute("single", "");
  map.appendChild(panel);

  canvasElement.appendChild(wrap);
  return { profile, map, panel };
};

export const Default = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { profile, map } = mount(canvasElement, {});
    const engine = { ...baseEngine(), __contourCapabilities: {} };
    map.attachMap(engine);
    const calls = [];
    map.addEventListener("contour:elevation-marker", (e) => calls.push(e.detail));

    // Scrub the profile at its horizontal midpoint: target distance is the path
    // midpoint (2 km), which interpolates to lat 51.520, lng -0.080.
    const plot = profile.querySelector(".c-elevation__plot");
    const rect = plot.getBoundingClientRect();
    profile.dispatchEvent(new PointerEvent("pointermove", {
      clientX: rect.left + rect.width / 2,
      bubbles: true, composed: true,
    }));

    expect(calls).toHaveLength(1);
    expect(calls[0].lat).toBeCloseTo(51.520, 6);
    expect(calls[0].lng).toBeCloseTo(-0.080, 6);
  },
};

export const PitchOn = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map, panel } = mount(canvasElement, {});
    map.attachMap({ ...baseEngine(), __contourCapabilities: { pitch: true, terrain: true } });
    // The panel rendered before the engine was attached; re-render so it reads
    // the negotiated capabilities (R37-089).
    panel.attributeChangedCallback("__rerender__", null, "");

    expect(panel.querySelector(".c-style-panel__pitch")).toBeTruthy();
    expect(panel.querySelector(".c-style-panel__terrain")).toBeTruthy();

    let emitted = null;
    panel.addEventListener("contour:map-control", (e) => { emitted = e.detail; });
    const pitch = panel.querySelector(".c-style-panel__pitch");
    pitch.value = "30";
    pitch.dispatchEvent(new Event("input", { bubbles: true }));
    expect(emitted).toEqual({ control: "pitch", value: 30 });

    panel.addEventListener("contour:map-control", (e) => { emitted = e.detail; });
    const terrain = panel.querySelector(".c-style-panel__terrain");
    terrain.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(emitted).toEqual({ control: "terrain", value: true });
  },
};

export const PitchOff = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const { map, panel } = mount(canvasElement, {});
    map.attachMap({ ...baseEngine(), __contourCapabilities: {} });
    panel.attributeChangedCallback("__rerender__", null, "");

    expect(panel.querySelector(".c-style-panel__pitch")).toBeNull();
    expect(panel.querySelector(".c-style-panel__terrain")).toBeNull();
  },
};
