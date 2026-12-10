import { expect } from "storybook/test";
import "../dist/wc/data.mjs";

export default {
  title: "Contour/Data/ChartPointCursor",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

const SERIES_LINE = JSON.stringify([
  { label: "Sales", values: [10, 20, 15, 30, 25] },
]);

export const LineChartFivePoints = {
  render: () => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Sales over time");
    chart.setAttribute("series", SERIES_LINE);
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    // Focus the chart host
    chart.focus();
    // ArrowRight to ensure series 0 is active (it is by default)
    chart.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    // ArrowDown x3: first press lands on point 1, then advances to point 3
    chart.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    chart.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    chart.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    // Assert live region text
    const live = chart.querySelector("[data-chart-point-status]");
    await expect(live).toBeTruthy();
    await expect(live.textContent).toContain("Sales");
    await expect(live.textContent).toContain("point 3 of 5");
    await expect(live.textContent).toContain("15");
    // Assert cursor class/attr on the third point (index 2)
    const points = chart.querySelectorAll('.c-chart__point[data-series="1"]');
    await expect(points[2].classList.contains("c-chart__point--cursor")).toBe(true);
    await expect(points[2].getAttribute("aria-current")).toBe("true");
    // Other points should not have cursor
    await expect(points[0].classList.contains("c-chart__point--cursor")).toBe(false);
    await expect(points[4].classList.contains("c-chart__point--cursor")).toBe(false);
  },
};

export const HomeEndNavigation = {
  render: () => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Sales over time");
    chart.setAttribute("series", SERIES_LINE);
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    chart.focus();
    // End should jump to last point (index 4)
    chart.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    const live = chart.querySelector("[data-chart-point-status]");
    await expect(live.textContent).toContain("point 5 of 5");
    await expect(live.textContent).toContain("25");
    const points = chart.querySelectorAll('.c-chart__point[data-series="1"]');
    await expect(points[4].classList.contains("c-chart__point--cursor")).toBe(true);
    // Home should jump to first point (index 0)
    chart.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    await expect(live.textContent).toContain("point 1 of 5");
    await expect(live.textContent).toContain("10");
    await expect(points[0].classList.contains("c-chart__point--cursor")).toBe(true);
  },
};

export const SeriesSwitchingClearsCursor = {
  render: () => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Sales vs Costs");
    chart.setAttribute("series", JSON.stringify([
      { label: "Sales", values: [10, 20, 15] },
      { label: "Costs", values: [5, 10, 8] },
    ]));
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    chart.focus();
    // Move point cursor in series 0 (first press lands on point 1)
    chart.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    chart.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    chart.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    let live = chart.querySelector("[data-chart-point-status]");
    await expect(live.textContent).toContain("Sales");
    await expect(live.textContent).toContain("point 3 of 3");
    // Switch to series 1 with ArrowRight
    chart.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    // Point cursor should be cleared
    live = chart.querySelector("[data-chart-point-status]");
    await expect(live.textContent).toBe("");
    const cursorPoints = chart.querySelectorAll(".c-chart__point--cursor");
    await expect(cursorPoints.length).toBe(0);
    // New series should be active
    await expect(chart._activeSeries).toBe(1);
  },
};
