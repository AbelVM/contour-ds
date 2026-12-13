import { expect, waitFor } from "storybook/test";
import "../dist/wc/data.mjs";

/**
 * Sparkline-in-table: a data table where one column renders a sparkline per row.
 *
 * The sparkline is decorative SVG; its wrapper carries an `aria-label` summary
 * (e.g. "Trend up, 12% over 7 days") so screen readers get the trend without
 * reading the glyph. The table uses `contour-table`; the sparkline cells are
 * enhanced after render by injecting `contour-sparkline` elements.
 */
export default {
  title: "Contour/Compositions/SparklineTable",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const REGIONS = [
  { region: "North", volume: 842, trend: [12, 15, 14, 18, 22, 20, 24], delta: "+12%" },
  { region: "South", volume: 617, trend: [8, 9, 7, 10, 11, 12, 11], delta: "+5%" },
  { region: "East", volume: 423, trend: [20, 18, 19, 17, 16, 15, 14], delta: "-8%" },
  { region: "West", volume: 291, trend: [5, 6, 5, 7, 8, 9, 10], delta: "+15%" },
  { region: "Central", volume: 156, trend: [3, 3, 4, 3, 2, 3, 2], delta: "-2%" },
];

const trendLabel = (points, delta) => {
  if (!points.length) return "No trend data";
  const first = points[0];
  const last = points[points.length - 1];
  const dir = last > first ? "up" : last < first ? "down" : "flat";
  const pct = first ? Math.round(((last - first) / first) * 100) : 0;
  return `Trend ${dir}, ${Math.abs(pct)}% over ${points.length} days (${delta})`;
};

export const SparklineInTable = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Trend", "Change"]));
    table.setAttribute("rows", JSON.stringify(
      REGIONS.map((r) => [r.region, r.volume.toLocaleString(), "", r.delta])
    ));
    table.id = "sparkline-table";

    const status = document.createElement("p");
    status.id = "sparkline-status";
    status.setAttribute("role", "status");
    status.textContent = `Showing ${REGIONS.length} regions`;

    wrap.append(table, status);

    // Enhance the Trend column (index 2) with sparklines after render.
    const enhanceTrendCells = () => {
      const tbody = table.querySelector("tbody");
      if (!tbody) return;
      const rows = tbody.querySelectorAll("tr[data-row-index]");
      rows.forEach((tr, i) => {
        const region = REGIONS[i];
        const cells = tr.querySelectorAll("td");
        const trendCell = cells[2]; // Trend column
        if (!trendCell || trendCell.querySelector("contour-sparkline")) return;
        trendCell.innerHTML = "";
        const spark = document.createElement("contour-sparkline");
        spark.setAttribute("points", JSON.stringify(region.trend));
        spark.setAttribute("aria-label", trendLabel(region.trend, region.delta));
        spark.style.inlineSize = "8rem";
        spark.style.blockSize = "2rem";
        trendCell.appendChild(spark);
      });
    };

    // Initial enhance after first paint
    setTimeout(enhanceTrendCells, 0);
    // Re-enhance after re-render (sort, page, filter): the table dispatches
    // contour:sort BEFORE its async re-render, so enhance on double-rAF to
    // run against the new rows, not the outgoing ones.
    const scheduleEnhance = () => requestAnimationFrame(() => requestAnimationFrame(enhanceTrendCells));
    table.addEventListener("contour:sort", scheduleEnhance);
    table.addEventListener("contour:page", scheduleEnhance);
    table.addEventListener("contour:filter-change", scheduleEnhance);

    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    const status = canvasElement.querySelector("#sparkline-status");

    await expect(table).toBeTruthy();
    await expect(status.textContent).toContain("5 regions");

    // Wait for sparklines to render
    await new Promise((r) => setTimeout(r, 100));

    // Assert sparklines render (SVG present in Trend column)
    const trendCells = canvasElement.querySelectorAll("contour-table tbody tr td:nth-child(3)");
    await expect(trendCells.length).toBe(5);

    for (const cell of trendCells) {
      const sparkline = cell.querySelector("contour-sparkline");
      await expect(sparkline).toBeTruthy();
      const svg = sparkline?.querySelector("svg");
      await expect(svg).toBeTruthy();
      const ariaLabel = sparkline?.getAttribute("aria-label");
      await expect(ariaLabel).toBeTruthy();
      await expect(ariaLabel).toMatch(/Trend (up|down|flat)/);
    }

    // Table has correct rows
    const rows = canvasElement.querySelectorAll("contour-table tbody tr[data-row-index]");
    await expect(rows.length).toBe(5);

    // First row: North, 842
    await expect(rows[0].querySelector("td").textContent).toContain("North");
    await expect(rows[0].querySelectorAll("td")[1].textContent).toContain("842");
  },
};

export const SparklineInTableWithSort = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify([
      { label: "Region", sort: true },
      { label: "Volume", sort: true, type: "number" },
      { label: "Trend" },
      { label: "Change" },
    ]));
    table.setAttribute("rows", JSON.stringify(
      REGIONS.map((r) => [r.region, r.volume, "", r.delta])
    ));
    table.id = "sparkline-table-sort";

    const status = document.createElement("p");
    status.id = "sparkline-sort-status";
    status.setAttribute("role", "status");
    status.textContent = `Showing ${REGIONS.length} regions`;

    wrap.append(table, status);

    const enhanceTrendCells = () => {
      const tbody = table.querySelector("tbody");
      if (!tbody) return;
      const rows = tbody.querySelectorAll("tr[data-row-index]");
      rows.forEach((tr) => {
        const regionName = tr.querySelector("td")?.textContent;
        const region = REGIONS.find((r) => r.region === regionName);
        if (!region) return;
        const cells = tr.querySelectorAll("td");
        const trendCell = cells[2];
        if (!trendCell || trendCell.querySelector("contour-sparkline")) return;
        trendCell.innerHTML = "";
        const spark = document.createElement("contour-sparkline");
        spark.setAttribute("points", JSON.stringify(region.trend));
        spark.setAttribute("aria-label", trendLabel(region.trend, region.delta));
        spark.style.inlineSize = "8rem";
        spark.style.blockSize = "2rem";
        trendCell.appendChild(spark);
      });
    };

    setTimeout(enhanceTrendCells, 0);
    const scheduleEnhance = () => requestAnimationFrame(() => requestAnimationFrame(enhanceTrendCells));
    table.addEventListener("contour:sort", scheduleEnhance);
    table.addEventListener("contour:page", scheduleEnhance);
    table.addEventListener("contour:filter-change", scheduleEnhance);

    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");

    await expect(table).toBeTruthy();

    await new Promise((r) => setTimeout(r, 100));

    // Sparklines present initially
    const trendCells = canvasElement.querySelectorAll("contour-table tbody tr td:nth-child(3)");
    await expect(trendCells.length).toBe(5);
    for (const cell of trendCells) {
      const sparkline = cell.querySelector("contour-sparkline");
      await expect(sparkline).toBeTruthy();
      const svg = sparkline?.querySelector("svg");
      await expect(svg).toBeTruthy();
    }

    // Sort by Volume: first click ascending (Central first), second
    // descending (North first) — the table's three-state sort cycle.
    const volumeHeader = canvasElement.querySelector("contour-table th:nth-child(2)");
    await expect(volumeHeader).toBeTruthy();
    volumeHeader.click();
    await new Promise((r) => setTimeout(r, 100));
    volumeHeader.click();

    await new Promise((r) => setTimeout(r, 100));

    // Sparklines should still be present and correct after sort. The table
    // re-renders async (microtask + double-rAF enhance), so poll until every
    // trend cell has its sparkline instead of sleeping a fixed 100ms — WebKit
    // under load lands the re-render after the sleep.
    await waitFor(() => {
      const cells = canvasElement.querySelectorAll("contour-table tbody tr td:nth-child(3)");
      expect(cells.length).toBe(5);
      for (const cell of cells) {
        expect(cell.querySelector("contour-sparkline")).toBeTruthy();
        expect(cell.querySelector("contour-sparkline svg")).toBeTruthy();
      }
    });
    const sortedTrendCells = canvasElement.querySelectorAll("contour-table tbody tr td:nth-child(3)");
    for (const cell of sortedTrendCells) {
      const sparkline = cell.querySelector("contour-sparkline");
      const ariaLabel = sparkline?.getAttribute("aria-label");
      await expect(ariaLabel).toBeTruthy();
    }

    // First row should now be North (highest volume 842)
    const firstRow = canvasElement.querySelector("contour-table tbody tr[data-row-index]");
    await expect(firstRow?.querySelector("td").textContent).toContain("North");
  },
};
