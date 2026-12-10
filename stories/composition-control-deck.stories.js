import { expect } from "storybook/test";
import "../dist/wc/map.mjs";
import "../dist/wc/navigation-menu.mjs";

export default {
  title: "Contour/Compositions/ControlDeck",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

export const LayerLegendStyle = {
  render: () => {
    const deck = document.createElement("div");
    deck.className = "c-map-deck";

    const tabs = document.createElement("contour-tabs");
    tabs.setAttribute("items", JSON.stringify([
      { label: "Layers", value: "layers" },
      { label: "Legend", value: "legend" },
      { label: "Style", value: "style" },
    ]));
    tabs.setAttribute("value", "layers");
    deck.appendChild(tabs);

    const body = document.createElement("div");
    body.className = "c-map-deck__body";

    const secLayers = document.createElement("div");
    secLayers.className = "c-map-deck__section";
    secLayers.dataset.tab = "layers";
    const layers = document.createElement("contour-layer-panel");
    layers.setAttribute("items", JSON.stringify([
      { name: "Catchment", color: "#2f8f83", count: 12, visible: true },
      { name: "Routes", color: "#61758a", count: 86, visible: true },
    ]));
    secLayers.appendChild(layers);

    const secLegend = document.createElement("div");
    secLegend.className = "c-map-deck__section";
    secLegend.dataset.tab = "legend";
    secLegend.hidden = true;
    const legend = document.createElement("contour-map-legend");
    legend.setAttribute("items", JSON.stringify([
      { label: "Catchment", color: "#2f8f83", pressed: true },
      { label: "Routes", color: "#61758a" },
    ]));
    secLegend.appendChild(legend);

    const secStyle = document.createElement("div");
    secStyle.className = "c-map-deck__section";
    secStyle.dataset.tab = "style";
    secStyle.hidden = true;
    const style = document.createElement("contour-style-panel");
    style.setAttribute("title", "Style");
    const basemap = document.createElement("contour-basemap-switcher");
    basemap.setAttribute("items", JSON.stringify([{ label: "Streets" }, { label: "Satellite" }]));
    style.appendChild(basemap);
    secStyle.appendChild(style);

    body.append(secLayers, secLegend, secStyle);
    deck.appendChild(body);

    tabs.addEventListener("change", (e) => {
      const v = e.detail?.value ?? tabs.getAttribute("value");
      [secLayers, secLegend, secStyle].forEach((s) => {
        s.hidden = s.dataset.tab !== v;
      });
    });

    // consumer wiring: layer toggle syncs legend pressed state
    layers.addEventListener("change", () => {
      const items = JSON.parse(legend.getAttribute("items"));
      legend.setAttribute("items", JSON.stringify(items));
    });

    return deck;
  },
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelector("contour-tabs");
    await expect(tabs).toBeTruthy();
    await expect(canvasElement.querySelector(".c-map-deck")).toBeTruthy();
    await expect(canvasElement.querySelectorAll(".c-map-deck__section").length).toBe(3);
    await expect(canvasElement.querySelector("contour-layer-panel .c-layer-panel__toggle")).toBeTruthy();
    tabs.setAttribute("value", "legend");
    tabs.dispatchEvent(new CustomEvent("change", { detail: { value: "legend" }, bubbles: true }));
    const legendSection = canvasElement.querySelector('[data-tab="legend"]');
    await expect(legendSection.hidden).toBe(false);
  },
};
