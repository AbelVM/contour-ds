/**
 * @vitest-environment jsdom
 *
 * R34-04 / R34-16: the virtual data grid sizes its rendered window to the
 * *measured* scroller height (not a 400px guess) and lets the arrow keys walk
 * into rows that are not yet rendered. jsdom reports clientHeight 0, so the
 * scroller's height is pinned by hand to prove the window follows it.
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";

beforeEach(async () => {
  await import("../../src/js/wc/ui-grids.mjs");
});
afterEach(() => {
  document.body.innerHTML = "";
});

const COLS = JSON.stringify([{ key: "id", label: "ID" }, { key: "name", label: "Name" }]);
const ROWS = JSON.stringify(Array.from({ length: 1000 }, (_, i) => ({ id: "r" + i, name: "Row " + i })));

function mount(attrs = {}) {
  const el = document.createElement("contour-data-grid");
  el.setAttribute("columns", COLS);
  el.setAttribute("rows", ROWS);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dataRows = (el) => el.querySelectorAll("tbody tr[data-index]");

describe("contour-data-grid virtual window (R34-04 / R34-16)", () => {
  it("sizes the rendered window to the measured scroller height", async () => {
    const el = mount({ virtual: "", "row-height": "20" });
    await sleep(30);
    const wrap = el.querySelector(".c-data-grid__wrap");
    expect(wrap).toBeTruthy();

    // Pin a 200px viewport: ceil(200/20)+6 = 16 rendered rows (of 1000).
    Object.defineProperty(wrap, "clientHeight", { get: () => 200, configurable: true });
    el._renderDataGridWindow(0);
    expect(dataRows(el).length).toBe(16);
    // A bottom spacer carries the unrendered remainder.
    const spacer = el.querySelector('tbody tr:not([data-index]) td[style*="block-size"]');
    expect(spacer).toBeTruthy();

    // A taller viewport renders more rows — the window follows the measurement,
    // it is not pinned to the 400px fallback.
    Object.defineProperty(wrap, "clientHeight", { get: () => 1000, configurable: true });
    el._renderDataGridWindow(0);
    expect(dataRows(el).length).toBe(56); // ceil(1000/20)+6
  });

  it("arrow-down at the window edge steps the window and focuses the new row (R34-16)", async () => {
    const el = mount({ virtual: "", "row-height": "20" });
    await sleep(30);
    const wrap = el.querySelector(".c-data-grid__wrap");
    Object.defineProperty(wrap, "clientHeight", { get: () => 200, configurable: true });
    el._renderDataGridWindow(0);

    const rows = dataRows(el);
    const lastRow = rows[rows.length - 1];
    const lastIndex = Number(lastRow.dataset.index);
    const cell = lastRow.querySelector("td");
    cell.setAttribute("tabindex", "0");
    cell.focus();

    cell.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
    await sleep(10);

    const next = el.querySelector('tr[data-index="' + (lastIndex + 1) + '"] td');
    expect(next).toBeTruthy();
    expect(document.activeElement).toBe(next);
    expect(next.getAttribute("tabindex")).toBe("0");
  });
});