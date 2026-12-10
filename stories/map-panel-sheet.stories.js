import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Map/PanelSheet",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "composition" } },
};

export const Default = {
  render: () => {
    const area = document.createElement("contour-map-area");
    area.setAttribute("aria-label", "Map with panel sheet");
    const panel = document.createElement("div");
    panel.className = "c-map-panel c-map-panel--bottom";
    panel.setAttribute("data-snap", "half");
    const handle = document.createElement("button");
    handle.className = "c-map-panel__handle";
    handle.setAttribute("aria-label", "Drag to resize panel");
    handle.type = "button";
    panel.appendChild(handle);
    const content = document.createElement("div");
    content.className = "c-map-panel__content";
    content.textContent = "Panel content ";
    // Visible focusable content: the handle is display:none at >=40rem, and
    // a scrollable region needs keyboard access at every width (axe
    // scrollable-region-focusable).
    const action = document.createElement("button");
    action.type = "button";
    action.className = "c-btn c-btn--sm";
    action.textContent = "Panel action";
    content.appendChild(action);
    panel.appendChild(content);
    area.appendChild(panel);
    // consumer JS cycles snaps
    handle.addEventListener("click", () => {
      const snaps = ["peek", "half", "full"];
      const i = snaps.indexOf(panel.getAttribute("data-snap"));
      panel.setAttribute("data-snap", snaps[(i + 1) % snaps.length]);
    });
    return area;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector(".c-map-panel");
    await expect(panel).toBeTruthy();
    const handle = panel.querySelector(".c-map-panel__handle");
    await expect(handle).toBeTruthy();
    await expect(handle.tagName).toBe("BUTTON");
    await expect(handle.getAttribute("aria-label")).toBeTruthy();
    const content = panel.querySelector(".c-map-panel__content");
    await expect(content).toBeTruthy();
    handle.click();
    await expect(panel.getAttribute("data-snap")).toBe("full");
  },
};