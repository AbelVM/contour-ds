import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Map/Fullscreen",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

export const Default = {
  render: () => {
    const map = document.createElement("contour-map-area");
    map.setAttribute("aria-label", "Fullscreen map");
    map.setAttribute("controls", JSON.stringify([
      { label: "Zoom in", action: "zoomIn" },
      { label: "Fullscreen", action: "fullscreen" },
    ]));
    return map;
  },
  play: async ({ canvasElement }) => {
    const map = canvasElement.querySelector("contour-map-area");
    await expect(map).toBeTruthy();
    const btn = map.querySelector('.c-map-slot__control[data-map-action="fullscreen"]');
    await expect(btn).toBeTruthy();
    await expect(btn.querySelector("use")?.getAttribute("href")).toBe("#i-maximize");

    // Stub the DOM fullscreen API: the story asserts the toggle contract,
    // not the browser's permission prompt.
    let entered = 0;
    map.requestFullscreen = () => { entered++; return Promise.resolve(); };
    btn.click();
    await expect(entered).toBe(1);

    // Simulate the browser entering fullscreen on this host: the component
    // resizes the engine, announces contour:map-fullscreen and focuses.
    const seen = [];
    map.addEventListener("contour:map-fullscreen", (e) => seen.push(e.detail));
    Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => map });
    try {
      document.dispatchEvent(new Event("fullscreenchange"));
      await expect(seen).toEqual([{ fullscreen: true }]);
    } finally {
      delete document.fullscreenElement;
    }
  },
};
