/**
 * @vitest-environment jsdom
 *
 * R32-11: chart data schema and stable series identity. A chart's legend is
 * derived from `series[].label`, and each swatch wears the SAME ramp stop and
 * dash as its marks (`data-series`, `data-style`, `--c`). The gate pins that a
 * series keeps its identity — label, colour stop and dash — across a data
 * re-render, and that `legend="off"` removes the legend, so a consumer can key
 * a legend to a stable series rather than to array position after filtering.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/data-chart.mjs"); }

const seriesA = JSON.stringify([
  { label: "Pedestrians", values: [1, 2, 3], style: "line" },
  { label: "Cyclists", values: [3, 2, 1], style: "dashed" },
]);
const seriesB = JSON.stringify([
  { label: "Pedestrians", values: [9, 8, 7], style: "line" },
  { label: "Cyclists", values: [7, 8, 9], style: "dashed" },
]);

const mount = (attrs = {}) => {
  const el = document.createElement("contour-chart");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("chart series identity (contour-chart, R32-11)", () => {
  it("derives the legend from series labels with matching swatch colour and dash", () => {
    const el = mount({ series: seriesA });
    const items = el.querySelectorAll(".c-chart__legend-item");
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain("Pedestrians");
    expect(items[1].textContent).toContain("Cyclists");
    const swatches = el.querySelectorAll(".c-chart__legend-swatch");
    expect(swatches[0].dataset.style).toBe("line");
    expect(swatches[1].dataset.style).toBe("dashed");
    expect(swatches[0].style.getPropertyValue("--c")).toBeTruthy();
    el.remove();
  });

  it("keeps series identity (label, ramp stop, dash) across a data re-render", () => {
    const el = mount({ series: seriesA });
    const firstSeries = el.querySelector(".c-chart__legend-swatch").dataset.series;
    el.setAttribute("series", seriesB);
    const swatches = el.querySelectorAll(".c-chart__legend-swatch");
    expect(swatches).toHaveLength(2);
    expect(swatches[0].dataset.series).toBe(firstSeries); // stable ramp stop
    expect(el.querySelectorAll(".c-chart__legend-item")[1].textContent).toContain("Cyclists");
    el.remove();
  });

  it("removes the legend when legend=off", () => {
    const el = mount({ series: seriesA });
    expect(el.querySelector(".c-chart__legend")).toBeTruthy();
    el.setAttribute("legend", "off");
    expect(el.querySelector(".c-chart__legend")).toBeNull();
    el.remove();
  });
});