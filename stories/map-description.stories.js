import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Map/MapDescription",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

// R37-041: auto screen-reader map description. The map engine is a stub: the
// seam is engine-agnostic and never imports a map library, so the story stands
// in for the consumer engine and reports the viewport through transform.

const baseEngine = (transform) => ({
  on() {},
  off() {},
  __contourCapabilities: {},
  transform,
});

const mount = (canvasElement) => {
  const map = document.createElement("contour-map-area");
  map.style.blockSize = "14rem";
  map.style.inlineSize = "20rem";
  map.style.border = "1px solid var(--color-border)";
  map.style.borderRadius = "var(--radius-md)";
  canvasElement.appendChild(map);
  return map;
};

export const Default = {
  render: () => document.createElement("div"),
  play: async ({ canvasElement }) => {
    const map = mount(canvasElement);
    const engine = baseEngine({ zoom: 12, center: { lat: 51.505, lng: -0.09 } });
    map.attachMap(engine);

    const desc = map.querySelector(".c-map-area__description");
    await expect(desc).toBeTruthy();
    await expect(map).toHaveAttribute("aria-describedby", desc.id);
    await expect(desc).toHaveClass("visually-hidden");
    // Empty before any viewport settle.
    expect(desc.textContent).toBe("");

    // Viewport settle (debounced ~300 ms) populates the description.
    await new Promise((r) => setTimeout(r, 400));
    expect(desc.textContent).toBe("Map centred 51.505, -0.09 at zoom 12.");

    // Moving the viewport updates the description after the next settle.
    engine.transform.center = { lat: 48.856, lng: 2.352 };
    engine.transform.zoom = 13;
    map._emitViewport();
    expect(desc.textContent).toBe("Map centred 51.505, -0.09 at zoom 12.");
    await new Promise((r) => setTimeout(r, 400));
    expect(desc.textContent).toBe("Map centred 48.856, 2.352 at zoom 13.");
    await expect(map).toHaveAttribute("aria-describedby", desc.id);
  },
};
