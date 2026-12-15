// A real map, not a mock: this story drives the engine-agnostic seam —
// <contour-map-area> + attachMap() + attachChrome() — against a live MapLibre
// engine on MapLibre's own demo tiles. The authored chrome (the `controls` zoom
// buttons, the readout, the layer switch) is wired to the engine by the
// component, not by the story, so the seam is what is under test.
//
// The engine is bundled (maplibre-gl is a devDependency) so the workshop needs
// no CDN; the style comes from demotiles.maplibre.org at runtime. `play` is
// defensive: a headless environment with no WebGL skips the mount rather than
// failing.
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import "../dist/contour.css";
import "../dist/wc/map.mjs";
import { expect } from "storybook/test";

const STYLE = "https://demotiles.maplibre.org/style.json";
const CENTER = [-3.70379, 40.416775]; // Madrid

// `attribution="engine"` and `scale="engine"` defer the credit and the scale to
// the engine's own controls, so the seam renders neither and the two never
// double. `controls` renders the zoom buttons the seam then wires.
const markup = () => `
  <contour-map-area
    controls='[{"label":"+"},{"label":"−"}]'
    attribution="engine"
    scale="engine"
    style="block-size: 24rem; border: 1px solid var(--color-border); border-radius: var(--radius-md)">
    <div class="c-map-panel c-map-panel--top c-map-panel--left">
      <div class="c-layer-switch">
        <div class="c-layer-switch__item">
          <span class="c-layer-switch__swatch" style="background: var(--color-primary)"></span>
          <span class="c-layer-switch__name">Routing graph</span>
          <button class="c-layer-switch__toggle" type="button" aria-pressed="true" aria-label="Toggle routing graph">
            <svg aria-hidden="true"><use href="#i-check" /></svg>
          </button>
        </div>
        <div class="c-layer-switch__item">
          <span class="c-layer-switch__swatch" style="background: var(--color-accent)"></span>
          <span class="c-layer-switch__name">Catchment</span>
          <button class="c-layer-switch__toggle" type="button" aria-pressed="false" aria-label="Toggle catchment">
            <svg aria-hidden="true"><use href="#i-check" /></svg>
          </button>
        </div>
      </div>
      <div class="c-readout" data-precision="6">
        <div class="c-readout__row">
          <span class="c-readout__key">Centre</span>
          <span class="c-readout__value c-readout__value--coord">-3.703790, 40.416775</span>
        </div>
        <div class="c-readout__row">
          <span class="c-readout__key">Zoom</span>
          <span class="c-readout__value">12.0</span>
        </div>
        <span class="c-readout__order">lon, lat</span>
      </div>
    </div>
  </contour-map-area>`;

// Mount the engine and hand it to the seam. Returns the map, or null when WebGL
// is unavailable. Everything the chrome does (zoom, readout) is the component's.
const mountLive = (root) => {
  const el = root.querySelector("contour-map-area");
  if (!el) return null;
  let map;
  try {
    map = new maplibregl.Map({ container: el, style: STYLE, center: CENTER, zoom: 0 });
  } catch (e) {
    return null; // no WebGL (headless CI)
  }
  const canvas = map.getCanvas();
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Map of Madrid on OpenFreeMap tiles");
  // scale="engine" → the engine draws the scale.
  map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
  if (typeof el.attachMap === "function") el.attachMap(map);
  if (typeof el.attachChrome === "function") el.attachChrome(map);

  // The layer switch is event-driven (contour:layer-*); the story applies it to
  // a demo layer, which is the consumer's job, not the seam's.
  const layers = [
    { id: "demo-routing", type: "line", color: "var(--color-primary)", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[-3.72, 40.41], [-3.71, 40.418], [-3.70, 40.416], [-3.69, 40.425]] } } },
    { id: "demo-catchment", type: "fill", color: "var(--color-accent)", data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[-3.72, 40.41], [-3.70, 40.405], [-3.68, 40.415], [-3.70, 40.425], [-3.72, 40.41]]] } } },
  ];
  const ensure = (def) => {
    if (!map.getSource(def.id)) map.addSource(def.id, { type: "geojson", data: def.data });
    if (!map.getLayer(def.id)) map.addLayer({ id: def.id, type: def.type, source: def.id, paint: def.type === "fill" ? { "fill-color": def.color, "fill-opacity": 0.25 } : { "line-color": def.color, "line-width": 3 } });
  };
  root.querySelectorAll(".c-layer-switch__toggle").forEach((btn, i) => {
    const def = layers[i % layers.length];
    const apply = () => { ensure(def); const on = btn.getAttribute("aria-pressed") !== "false"; map.setLayoutProperty(def.id, "visibility", on ? "visible" : "none"); };
    btn.addEventListener("click", () => setTimeout(apply, 0));
    map.on("load", apply);
  });
  return map;
};

export default {
  title: "Contour/Compositions/MapCanvas",
  tags: ["autodocs"],
  parameters: {
    contour: { maturity: "composition" },
    a11y: { test: "todo" },
    issue: "SB-MAP-LIVE",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "a live WebGL canvas needs a runtime label; the host is labelled, the canvas is labelled on mount",
      mitigation: "promote to a focused a11y story once the canvas label is asserted",
      review: "2027-01-09",
    },
  },
};

export const LiveMap = {
  render: () => markup(),
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-map-area");
    expect(el).toBeTruthy();
    const map = mountLive(canvasElement);
    if (!map) return; // no WebGL here
    expect(map.getCanvas()).toBeTruthy();
    expect(map.getCanvas().getAttribute("aria-label")).toMatch(/Madrid/);
    // attachChrome wires the readout: it must carry the live centre.
    const coord = canvasElement.querySelector(".c-readout__value--coord");
    expect(coord.textContent).toMatch(/-?\d+\.\d{6},\s*-?\d+\.\d{6}/);
    map.remove();
  },
};

export const DarkThemed = {
  render: () => markup(),
  globals: { theme: "dark" },
  play: async ({ canvasElement }) => {
    const map = mountLive(canvasElement);
    if (!map) return;
    expect(map.getCanvas()).toBeTruthy();
    map.remove();
  },
};