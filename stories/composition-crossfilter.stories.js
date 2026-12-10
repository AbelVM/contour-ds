import { expect } from "storybook/test";
import "../dist/wc/data.mjs";

export default {
  title: "Contour/Compositions/Crossfilter",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

// Crossfilter wiring: a brushed bar chart narrows a data table and a KPI.
//
// The chart/brush own the range; the story owns the filter state and fans it
// to the other views. That is the Libreship split: FilterBus is the production
// filter engine (consumer side); Contour owns the chrome and the contour:*
// events, and this story is the wiring.
//
// Event contract, verbatim from src:
//   contour:brush-start / contour:brush / contour:brush-end
//     composed: true; payload ["end", "range", "start", "value"] (core.mjs CONTOUR_EVENTS)
//     detail { start: number|null, end: number|null, value: number|null,
//              range: [number, number] | null } (ContourBrush._brushDetail,
//     data-gauge.mjs; value mirrors end)
//   contour:clear-all — composed: true, no payload (core.mjs)
//     chart: removes `brush`, re-publishes contour:filter-change
//       { source: "chart", filter: { brush: null } } (data-chart.mjs)
//     brush: clears start/end, publishes
//       { source: "brush", filter: { start: null, end: null } } (data-gauge.mjs)
//   contour:filter-change — composed: true; payload ["source", "filter"] (core.mjs)
const REGIONS = [
  { region: "North", volume: 842, status: "Open" },
  { region: "South", volume: 617, status: "Review" },
  { region: "East", volume: 423, status: "Closed" },
  { region: "West", volume: 291, status: "Open" },
  { region: "Central", volume: 156, status: "Pending" },
];

const FULL = [0, 1000];
const TOTAL = REGIONS.reduce((s, r) => s + r.volume, 0);

export const CrossfilterBrushTableKpi = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const chart = document.createElement("contour-chart");
    chart.setAttribute("label", "Volume by region");
    chart.setAttribute("axis", "Volume");
    chart.setAttribute("brush", "");
    chart.setAttribute("brush-min", "0");
    chart.setAttribute("brush-max", "1000");
    chart.setAttribute(
      "series",
      JSON.stringify([{ label: "Volume", type: "bar", values: REGIONS.map((r) => r.volume) }]),
    );

    const kpi = document.createElement("contour-kpi");
    kpi.setAttribute("label", "Matching volume");
    kpi.setAttribute("value", TOTAL.toLocaleString("en-US"));

    const count = document.createElement("contour-kpi");
    count.setAttribute("label", "Regions");
    count.setAttribute("value", String(REGIONS.length));

    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify(REGIONS.map((r) => [r.region, r.volume, r.status])));

    const status = document.createElement("p");
    status.id = "crossfilter-status";
    status.setAttribute("role", "status");
    status.textContent = `Showing all ${REGIONS.length} regions`;

    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "c-button";
    clear.textContent = "Clear all";

    const applies = [];
    const selects = [];
    wrap.addEventListener("contour:filter-change", (e) => applies.push(e.detail));
    wrap.addEventListener("contour:select", (e) => selects.push(e.detail));

    const applyRange = ([lo, hi]) => {
      const rows = REGIONS.filter((r) => r.volume >= lo && r.volume <= hi);
      table.setAttribute("rows", JSON.stringify(rows.map((r) => [r.region, r.volume, r.status])));
      const sum = rows.reduce((t, r) => t + r.volume, 0);
      kpi.setAttribute("value", sum.toLocaleString("en-US"));
      count.setAttribute("value", String(rows.length));
      status.textContent = rows.length
        ? `${rows.length} region(s) in range [${lo}, ${hi}]`
        : "No regions in this range";
    };

    // contour:brush commits the drag live; contour:brush-end commits it.
    // The chart re-broadcasts brush-end as contour:select with the brush detail.
    chart.addEventListener("contour:brush-end", (e) => {
      if (!e.detail || !Array.isArray(e.detail.range)) return;
      applyRange(e.detail.range);
    });
    chart.addEventListener("contour:brush", (e) => {
      if (!e.detail || !Array.isArray(e.detail.range)) return;
      applyRange(e.detail.range);
    });

    clear.addEventListener("click", () => {
      chart.dispatchEvent(new CustomEvent("contour:clear-all", { bubbles: true, composed: true }));
    });

    // Clear-all resets chart + brush and they re-publish contour:filter-change;
    // the composition re-opens the window when it sees filter.brush === null.
    wrap.addEventListener("contour:filter-change", (e) => {
      const f = e.detail && e.detail.filter;
      if (f && f.brush === null) {
        applyRange(FULL);
        status.textContent = `Showing all ${REGIONS.length} regions`;
      }
    });

    wrap.append(chart, kpi, count, table, status, clear);
    wrap.__applies = applies;
    wrap.__selects = selects;
    chart.__applies = applies;
    chart.__selects = selects;
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    const table = canvasElement.querySelector("contour-table");
    const kpis = canvasElement.querySelectorAll("contour-kpi");
    const status = canvasElement.querySelector("#crossfilter-status");
    const applies = chart.__applies;
    const selects = chart.__selects;

    await expect(chart).toBeTruthy();
    await expect(table).toBeTruthy();
    await expect(chart.querySelectorAll(".c-chart__bar").length).toBe(5);
    await expect(JSON.parse(table.getAttribute("rows")).length).toBe(5);
    await expect(kpis[0]).toHaveAttribute("value", "2,329");
    await expect(kpis[1]).toHaveAttribute("value", "5");

    const brush = canvasElement.querySelector("contour-brush");
    await expect(brush).toBeTruthy();

    // Commit a range through the real event the brush emits, detail shape
    // copied from ContourBrush._brushDetail (data-gauge.mjs).
    brush.dispatchEvent(
      new CustomEvent("contour:brush-end", {
        bubbles: true,
        composed: true,
        detail: { start: 300, end: 700, value: 700, range: [300, 700] },
      }),
    );

    await expect(JSON.parse(table.getAttribute("rows")).length).toBe(2);
    await expect(kpis[0]).toHaveAttribute("value", "1,040");
    await expect(kpis[1]).toHaveAttribute("value", "2");
    await expect(status.textContent).toContain("[300, 700]");
    await expect(selects.some((d) => d && d.range && d.range[0] === 300 && d.range[1] === 700)).toBe(
      true,
    );

    // Clear-all resets chart + brush and restores every view.
    chart.dispatchEvent(
      new CustomEvent("contour:clear-all", { bubbles: true, composed: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    await expect(chart.hasAttribute("brush")).toBe(false);
    await expect(JSON.parse(table.getAttribute("rows")).length).toBe(5);
    await expect(kpis[0]).toHaveAttribute("value", "2,329");
    await expect(kpis[1]).toHaveAttribute("value", "5");
    await expect(
      applies.some((d) => d && d.source === "chart" && d.filter && d.filter.brush === null),
    ).toBe(true);
  },
};
