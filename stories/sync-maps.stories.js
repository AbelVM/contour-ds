import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Map/SyncMaps",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

const stubEngine = (record) => ({
  on() {},
  off() {},
  getCenter: () => ({ lng: -0.1, lat: 51.5 }),
  getZoom: () => 12,
  jumpTo(options) { record.push(options); },
  flyTo(options) { record.push(options); },
});

export const Default = {
  render: () => {
    const deck = document.createElement("contour-sync-maps");
    deck.setAttribute("label", "Synchronized maps");
    for (let i = 0; i < 2; i++) {
      const map = document.createElement("contour-map-area");
      map.setAttribute("aria-label", `Map ${i + 1}`);
      deck.appendChild(map);
    }
    return deck;
  },
  play: async ({ canvasElement }) => {
    const deck = canvasElement.querySelector("contour-sync-maps");
    await expect(deck).toHaveClass(/c-sync-maps/);
    const maps = deck.querySelectorAll("contour-map-area");
    await expect(maps.length).toBe(2);
    const callsA = [];
    const callsB = [];
    maps[0].attachMap(stubEngine(callsA));
    maps[1].attachMap(stubEngine(callsB));
    // Leader moves: dispatch the viewport event the engine seam emits.
    maps[0].dispatchEvent(new CustomEvent("contour:map-viewport", {
      bubbles: true,
      composed: true,
      detail: { center: { lng: -0.08, lat: 51.52 }, zoom: 13 },
    }));
    await expect(callsB.length).toBe(1);
    await expect(callsB[0].center).toEqual({ lng: -0.08, lat: 51.52 });
    await expect(callsB[0].zoom).toBe(13);
    await expect(callsA.length).toBe(0);
    await expect(deck.querySelector(".c-sync-maps__readout").textContent).toContain("51.520");
  },
};
