import { expect, userEvent } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Compositions/LayerPanelMap",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "composition" } },
};

export const LayerPanelEmitsVisibilityIntent = {
  render: () => {
    const wrap = document.createElement("div");
    const panel = document.createElement("contour-layer-panel");
    panel.setAttribute("items", JSON.stringify([
      { name: "Base map", color: "#61758a", count: 1, visible: true },
      { name: "Routes", color: "#2f8f83", count: 86, visible: false },
    ]));
    const status = document.createElement("p");
    status.id = "comp-layer-status";
    status.textContent = "idle";
    let detail = null;
    wrap.addEventListener("contour:layer-visibility", (event) => {
      detail = event.detail;
      status.textContent = `${detail.name}:${detail.visible}`;
    });
    wrap.append(panel, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-layer-panel");
    await expect(panel).toBeTruthy();
    const toggles = panel.querySelectorAll(".c-layer-panel__toggle");
    await expect(toggles.length).toBe(2);
    // The authored visibility is reflected in the toggle state, not just drawn.
    await expect(toggles[0]).toHaveAttribute("aria-pressed", "true");
    await expect(toggles[1]).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(toggles[1]);
    // The panel reports the intent (name + new visibility) so a map host can
    // apply it; it does not mutate the map itself.
    await expect(toggles[1]).toHaveAttribute("aria-pressed", "true");
    await expect(canvasElement.querySelector("#comp-layer-status").textContent).toBe("Routes:true");
  },
};