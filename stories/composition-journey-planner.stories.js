import { expect } from "storybook/test";
import "../dist/wc/content.mjs";
import "../dist/wc/map.mjs";
import "../dist/wc/ui-atoms.mjs";

export default {
  title: "Contour/Compositions/JourneyPlanner",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const legs = [
  {
    mode: "walk",
    label: "Walk to station",
    distance: "0.4 km",
    duration: "5 min",
    steps: [{ instruction: "Head north", distance: "0.2 km" }, { instruction: "Turn right", distance: "0.2 km" }],
  },
  {
    mode: "transit",
    label: "Bus 42",
    distance: "6.2 km",
    duration: "18 min",
    steps: [{ instruction: "Board at stop A", distance: "6.2 km" }, { instruction: "Alight at stop B", distance: "0 km" }],
  },
];

export const Default = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const origin = document.createElement("contour-geocoder");
    origin.setAttribute("placeholder", "Origin");
    const dest = document.createElement("contour-geocoder");
    dest.setAttribute("placeholder", "Destination");
    wrap.appendChild(origin);
    wrap.appendChild(dest);

    const panel = document.createElement("contour-route-panel");
    panel.setAttribute("legs", JSON.stringify(legs));
    wrap.appendChild(panel);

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
    map.style.border = "1px solid var(--color-border)";
    map.style.borderRadius = "var(--radius-md)";
    wrap.appendChild(map);

    const layerPanel = document.createElement("contour-layer-panel");
    wrap.appendChild(layerPanel);

    return wrap;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-route-panel");
    const profile = canvasElement.querySelector("contour-elevation");
    const map = canvasElement.querySelector("contour-map-area");

    const engine = { on() {}, off() {}, getCenter: () => ({ lng: 0, lat: 0 }), getZoom: () => 10 };
    map.attachMap(engine);

    const routeEvents = [];
    panel.addEventListener("contour:route-select", (e) => routeEvents.push(e.detail));
    const transitBtn = Array.from(panel.querySelectorAll("button")).find((b) => b.textContent.includes("Bus 42"));
    transitBtn.click();
    expect(routeEvents.length).toBe(1);
    expect(routeEvents[0].mode).toBe("transit");
    const steps = panel.querySelector(".c-route-panel__steps:not([hidden])");
    expect(steps).toBeTruthy();

    const markerEvents = [];
    map.addEventListener("contour:elevation-marker", (e) => markerEvents.push(e.detail));
    const plot = profile.querySelector(".c-elevation__plot");
    const rect = plot.getBoundingClientRect();
    profile.dispatchEvent(new PointerEvent("pointermove", {
      clientX: rect.left + rect.width / 2,
      bubbles: true, composed: true,
    }));

    expect(markerEvents.length).toBe(1);
    expect(markerEvents[0].lat).toBeCloseTo(51.520, 6);
    expect(markerEvents[0].lng).toBeCloseTo(-0.080, 6);
  },
};
