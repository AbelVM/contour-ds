/**
 * @vitest-environment jsdom
 *
 * R37-060: uncertainty bands. A `band` series ({type:"band", lower, upper})
 * renders a filled path between its edges (dashed edge via CSS, never
 * colour-alone), centre points named with centre + bounds, and lower/upper
 * columns in the data-table fallback. Malformed band data is tolerated.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/data-chart.mjs"); }

const mount = (attrs = {}) => {
  const el = document.createElement("contour-chart");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

const BAND = JSON.stringify([
  { label: "Observed", type: "line", values: [12, 15, 14, 18] },
  { label: "Forecast", type: "band", lower: [16, 17, 18, 20], upper: [22, 26, 30, 36] },
]);

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("chart uncertainty band (contour-chart, R37-060)", () => {
  it("renders a closed band path and centre points with bounds in their names", () => {
    const el = mount({ series: BAND, axis: "Forecast" });
    const band = el.querySelector(".c-chart__band");
    expect(band).toBeTruthy();
    expect(band.getAttribute("d")).toContain("Z");
    const centres = el.querySelectorAll(".c-chart__band-centre");
    expect(centres.length).toBe(4);
    expect(centres[0].getAttribute("aria-label")).toContain("19");
    expect(centres[0].getAttribute("aria-label")).toContain("16");
    expect(centres[0].getAttribute("aria-label")).toContain("22");
    el.remove();
  });

  it("exposes lower and upper bounds in the data-table fallback", () => {
    const el = mount({ series: BAND, axis: "Forecast" });
    const table = el.querySelector(".c-chart__data-table");
    expect(table).toBeTruthy();
    expect(table.textContent).toContain("Lower");
    expect(table.textContent).toContain("Upper");
    expect(table.textContent).toContain("36");
    el.remove();
  });

  it("tolerates a band series with missing edges without throwing", () => {
    const el = mount({ series: JSON.stringify([{ label: "Broken", type: "band" }]), axis: "Forecast" });
    expect(el.querySelector(".c-chart__band")).toBeFalsy();
    el.remove();
  });
});
