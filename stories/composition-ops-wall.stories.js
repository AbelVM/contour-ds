import { expect } from "storybook/test";
import "../dist/wc/dashboard.mjs";
import "../dist/wc/data.mjs";
import "../dist/wc/misc.mjs";
import "../dist/wc/data-export.mjs";

export default {
  title: "Contour/Compositions/OpsWall",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

export const OpsWall = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const shell = document.createElement("contour-dash-shell");
    shell.id = "ow-shell";

    const chart = document.createElement("contour-streaming-chart");
    chart.id = "ow-chart";
    chart.setAttribute("line", "M0 100 30 90 60 95 90 80 120 85");
    chart.setAttribute("dot", "120 85");

    const feed = document.createElement("contour-activity-feed");
    feed.id = "ow-feed";

    const freshness = document.createElement("contour-dash-freshness");
    freshness.id = "ow-freshness";

    const brownout = document.createElement("div");
    brownout.className = "c-brownout";
    brownout.id = "ow-brownout";
    brownout.setAttribute("data-level", "0");
    const brownoutLabel = document.createElement("span");
    brownoutLabel.className = "c-brownout__label";
    brownoutLabel.textContent = "Level 0";
    brownout.appendChild(brownoutLabel);

    const levelControl = document.createElement("input");
    levelControl.type = "range";
    levelControl.id = "ow-level";
    levelControl.min = "0";
    levelControl.max = "3";
    levelControl.value = "0";
    levelControl.setAttribute("aria-label", "Brownout level");
    levelControl.addEventListener("input", () => {
      brownout.setAttribute("data-level", levelControl.value);
      brownoutLabel.textContent = "Level " + levelControl.value;
    });

    const boundary = document.createElement("contour-error-boundary");
    boundary.id = "ow-boundary";
    boundary.setAttribute("fallback", "Widget failed");
    const child = document.createElement("p");
    child.textContent = "Widget content";
    boundary.appendChild(child);

    const wakeBtn = document.createElement("button");
    wakeBtn.className = "c-button c-button--secondary";
    wakeBtn.id = "ow-wake";
    wakeBtn.type = "button";
    wakeBtn.setAttribute("aria-pressed", "false");
    wakeBtn.textContent = "Wake lock: off";
    let wakeActive = false;
    wakeBtn.addEventListener("click", async () => {
      try {
        if (!wakeActive) {
          if (navigator.wakeLock && navigator.wakeLock.request) {
            await navigator.wakeLock.request("screen");
          }
          wakeActive = true;
        } else {
          wakeActive = false;
        }
      } catch (e) {
        wakeActive = !wakeActive;
      }
      wakeBtn.setAttribute("aria-pressed", String(wakeActive));
      wakeBtn.textContent = wakeActive ? "Wake lock: on" : "Wake lock: off";
    });

    shell.append(chart, feed, freshness, brownout, levelControl, boundary, wakeBtn);
    wrap.append(shell);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const level = canvasElement.querySelector("#ow-level");
    const brownout = canvasElement.querySelector("#ow-brownout");
    const wake = canvasElement.querySelector("#ow-wake");
    const boundary = canvasElement.querySelector("#ow-boundary");

    await expect(canvasElement.querySelector("#ow-chart")).toBeTruthy();
    await expect(canvasElement.querySelector("#ow-feed")).toBeTruthy();
    await expect(canvasElement.querySelector("#ow-freshness")).toBeTruthy();
    await expect(boundary).toBeTruthy();

    level.value = "2";
    level.dispatchEvent(new Event("input", { bubbles: true }));
    await expect(brownout).toHaveAttribute("data-level", "2");

    if (!navigator.wakeLock) {
      Object.defineProperty(navigator, "wakeLock", { value: { request: async () => ({ release: async () => {} }) }, configurable: true });
    }
    wake.click();
    // The wake-lock handler awaits navigator.wakeLock.request() — poll briefly.
    for (let i = 0; i < 40 && wake.getAttribute("aria-pressed") !== "true"; i++) {
      await new Promise((r) => setTimeout(r, 25));
    }
    await expect(wake).toHaveAttribute("aria-pressed", "true");
    await expect(wake.textContent).toBe("Wake lock: on");
    wake.click();
    for (let i = 0; i < 40 && wake.getAttribute("aria-pressed") !== "false"; i++) {
      await new Promise((r) => setTimeout(r, 25));
    }
    await expect(wake).toHaveAttribute("aria-pressed", "false");
    await expect(wake.textContent).toBe("Wake lock: off");

    boundary.setAttribute("error", "boom");
    await expect(canvasElement.querySelector("[data-fallback]")).toBeTruthy();
  },
};
