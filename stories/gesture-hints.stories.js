import { expect } from "storybook/test";
import "../dist/wc/map.mjs";

/**
 * Gesture hint overlay (R37-107) — first-visit coaching for map gestures.
 * Lists pinch-to-zoom, drag-to-pan, rotate hints with a dismiss button.
 * Dismiss hides the overlay and persists a flag in localStorage (guarded).
 * Icons are decorative (aria-hidden) with visible text labels.
 */
export default {
  title: "Contour/Map/GestureHints",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const HINTS = [
  { icon: "i-drag", text: "Drag to pan" },
  { icon: "i-zoom", text: "Pinch to zoom" },
  { icon: "i-refresh", text: "Two-finger rotate" },
];

export const Default = {
  render: () => {
    const map = document.createElement("contour-map-area");
    map.setAttribute("aria-label", "Map with gesture hints");
    map.style.position = "relative";
    map.style.inlineSize = "100%";
    map.style.blockSize = "30rem";

    const hints = document.createElement("div");
    hints.className = "c-gesture-hints";
    hints.setAttribute("role", "region");
    hints.setAttribute("aria-label", "Map gestures");

    const list = document.createElement("ul");
    list.className = "c-gesture-hints__list";

    for (const h of HINTS) {
      const item = document.createElement("li");
      item.className = "c-gesture-hints__item";
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("class", "c-gesture-hints__icon");
      icon.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", `#${h.icon}`);
      icon.appendChild(use);
      const span = document.createElement("span");
      span.textContent = h.text;
      item.append(icon, span);
      list.appendChild(item);
    }

    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.className = "c-gesture-hints__dismiss";
    dismiss.textContent = "Got it";
    dismiss.addEventListener("click", () => {
      hints.hidden = true;
      try { localStorage.setItem("gesture-hints-dismissed", "1"); } catch {}
    });

    hints.append(list, dismiss);
    map.appendChild(hints);

    // Restore dismissed state on load (guarded)
    try {
      if (localStorage.getItem("gesture-hints-dismissed") === "1") {
        hints.hidden = true;
      }
    } catch {}

    return map;
  },
  play: async ({ canvasElement }) => {
    const map = canvasElement.querySelector("contour-map-area");
    await expect(map).toBeTruthy();

    const hints = map.querySelector(".c-gesture-hints");
    await expect(hints).toBeTruthy();
    await expect(hints.hidden).toBe(false);

    // At least 3 hint items with text alternatives
    const items = hints.querySelectorAll(".c-gesture-hints__item");
    await expect(items.length).toBeGreaterThanOrEqual(3);
    for (const item of items) {
      const icon = item.querySelector(".c-gesture-hints__icon");
      await expect(icon).toHaveAttribute("aria-hidden", "true");
      const text = item.textContent.trim();
      await expect(text.length).toBeGreaterThan(0);
    }

    // Dismiss button exists and works
    const dismiss = hints.querySelector(".c-gesture-hints__dismiss");
    await expect(dismiss).toBeTruthy();
    dismiss.click();
    await expect(hints.hidden).toBe(true);

    // localStorage flag is set (guarded)
    let flag = null;
    try { flag = localStorage.getItem("gesture-hints-dismissed"); } catch {}
    await expect(flag).toBe("1");
  },
};

export const DismissedOnLoad = {
  render: () => {
    // Pre-set the dismissed flag
    try { localStorage.setItem("gesture-hints-dismissed", "1"); } catch {}

    const map = document.createElement("contour-map-area");
    map.setAttribute("aria-label", "Map with dismissed gesture hints");
    map.style.position = "relative";
    map.style.inlineSize = "100%";
    map.style.blockSize = "30rem";

    const hints = document.createElement("div");
    hints.className = "c-gesture-hints";
    hints.setAttribute("role", "region");
    hints.setAttribute("aria-label", "Map gestures");

    const list = document.createElement("ul");
    list.className = "c-gesture-hints__list";

    for (const h of HINTS) {
      const item = document.createElement("li");
      item.className = "c-gesture-hints__item";
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("class", "c-gesture-hints__icon");
      icon.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", `#${h.icon}`);
      icon.appendChild(use);
      const span = document.createElement("span");
      span.textContent = h.text;
      item.append(icon, span);
      list.appendChild(item);
    }

    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.className = "c-gesture-hints__dismiss";
    dismiss.textContent = "Got it";
    dismiss.addEventListener("click", () => {
      hints.hidden = true;
      try { localStorage.setItem("gesture-hints-dismissed", "1"); } catch {}
    });

    hints.append(list, dismiss);
    map.appendChild(hints);

    // Restore dismissed state on load (guarded)
    try {
      if (localStorage.getItem("gesture-hints-dismissed") === "1") {
        hints.hidden = true;
      }
    } catch {}

    return map;
  },
  play: async ({ canvasElement }) => {
    const map = canvasElement.querySelector("contour-map-area");
    await expect(map).toBeTruthy();

    const hints = map.querySelector(".c-gesture-hints");
    await expect(hints).toBeTruthy();
    // Should be hidden on load due to persisted flag
    await expect(hints.hidden).toBe(true);

    // Clean up for other stories
    try { localStorage.removeItem("gesture-hints-dismissed"); } catch {}
  },
};
