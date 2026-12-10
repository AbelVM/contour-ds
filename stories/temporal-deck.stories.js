import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Map/TemporalDeck",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

export const Default = {
  render: () => {
    const deck = document.createElement("contour-temporal-deck");
    deck.setAttribute("label", "Playback time");
    deck.setAttribute("min", "0");
    deck.setAttribute("max", "100");
    deck.setAttribute("value", "20");
    deck.setAttribute("step", "5");
    const slider = document.createElement("contour-time-slider");
    deck.appendChild(slider);
    const status = document.createElement("span");
    status.setAttribute("slot", "status");
    status.textContent = "All layers in range";
    deck.appendChild(status);
    return deck;
  },
  play: async ({ canvasElement }) => {
    const deck = canvasElement.querySelector("contour-temporal-deck");
    await expect(deck).toHaveClass(/c-temporal-deck/);
    const slider = deck.querySelector("contour-time-slider");
    await expect(slider).toBeTruthy();
    await expect(deck.querySelector(".c-temporal-deck__readout").textContent).toContain("20");
    deck.querySelector(".c-temporal-deck__next").click();
    await expect(slider.getAttribute("value")).toBe("25");
    await expect(deck.getAttribute("value")).toBe("25");
    deck.querySelector(".c-temporal-deck__prev").click();
    await expect(slider.getAttribute("value")).toBe("20");
    deck.querySelector(".c-temporal-deck__play").click();
    await expect(slider.hasAttribute("is-playing")).toBe(true);
    deck.querySelector(".c-temporal-deck__play").click();
    await expect(slider.hasAttribute("is-playing")).toBe(false);
  },
};
