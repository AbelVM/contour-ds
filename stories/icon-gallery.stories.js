import { expect } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";

// R31-138: an icon gallery so the Lucide subset is browsable in one place and
// the CTA tiers are visible. The sprite is inlined by the preview, so each
// <use> resolves.

export default {
  title: "Contour/Foundation/Icon gallery",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

const ICONS = [
  "i-arrow-right", "i-chevron-down", "i-check", "i-x", "i-plus", "i-search",
  "i-sun", "i-moon", "i-monitor", "i-copy", "i-external", "i-info",
  "i-alert", "i-check-circle", "i-layers", "i-gauge", "i-route", "i-pin",
  "i-download", "i-sliders", "i-grid", "i-crosshair", "i-terminal", "i-pen",
  "i-zoom", "i-zap", "i-file", "i-hash", "i-refresh", "i-filter",
  "i-play", "i-pause", "i-folder", "i-bell", "i-menu", "i-upload",
];

export const Gallery = {
  render: () => {
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(4rem,1fr));gap:1rem";
    for (const id of ICONS) {
      const cell = document.createElement("div");
      cell.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:.25rem;font-size:var(--type-xs)";
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("width", "24");
      svg.setAttribute("height", "24");
      svg.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#" + id);
      svg.appendChild(use);
      cell.appendChild(svg);
      const label = document.createElement("code");
      label.textContent = id;
      cell.appendChild(label);
      grid.appendChild(cell);
    }
    return grid;
  },
  play: async ({ canvasElement }) => {
    const uses = canvasElement.querySelectorAll("use");
    await expect(uses.length).toBe(ICONS.length);
  },
};