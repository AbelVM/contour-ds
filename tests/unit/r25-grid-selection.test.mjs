/**
 * @vitest-environment jsdom
 *
 * R25-04 grid half: contour-data-grid controlled selection (parent session,
 * mirrors agent A's table contract in tests/unit/r25-wave2.test.mjs).
 * Browser-measured virtual-spacer evidence: tmp/r25-grid-probe.mjs.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

beforeEach(async () => {
  await import("../../src/js/wc/ui-grids.mjs");
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

function mount(tag, attrs = {}) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const COLS = JSON.stringify([{ key: "id", label: "ID" }, { key: "name", label: "Name" }]);
const ROWS = JSON.stringify([{ id: "r1", name: "Alpha" }, { id: "r2", name: "Beta" }, { id: "r3", name: "Gamma" }]);

function grid(attrs = {}) {
  return mount("contour-data-grid", { columns: COLS, rows: ROWS, ...attrs });
}
function rowByKey(el, key) {
  return el.querySelector(`tr[data-row-key="${key}"]`);
}

describe("contour-data-grid controlled selection (R25-04)", () => {
  it("external selected drives aria-selected by key, rows carry data-row-key", async () => {
    const el = grid({ selected: '["r2"]' });
    await sleep(30);
    expect(rowByKey(el, "r2").getAttribute("aria-selected")).toBe("true");
    expect(rowByKey(el, "r1").getAttribute("aria-selected")).toBe("false");
    expect(rowByKey(el, "r3").getAttribute("aria-selected")).toBe("false");
  });

  it("click emits datum identity {row, key, index} and toggles the selection", async () => {
    const el = grid({ selected: '["r2"]' });
    await sleep(30);
    const events = [];
    el.addEventListener("contour:select", (e) => events.push(e.detail));
    rowByKey(el, "r1").querySelector("td").click();
    await sleep(10);
    expect(events.length).toBe(1);
    expect(events[0]).toMatchObject({ row: 0, key: "r1", index: 0 });
    expect(rowByKey(el, "r1").getAttribute("aria-selected")).toBe("true");
    expect(el.selected.sort()).toEqual(["r1", "r2"]);
    rowByKey(el, "r1").querySelector("td").click();
    await sleep(10);
    expect(rowByKey(el, "r1").getAttribute("aria-selected")).toBe("false");
    expect(el.selected).toEqual(["r2"]);
  });

  it("sort preserves selection identity (checks follow the datum, not the position)", async () => {
    const el = grid({ selected: '["r2"]' });
    await sleep(30);
    el.querySelector("thead th").click(); // sort asc by id
    await sleep(10);
    el.querySelector("thead th").click(); // sort desc: r3, r2, r1
    await sleep(10);
    const rows = [...el.querySelectorAll("tbody tr[data-row-key]")];
    expect(rows.map((r) => r.dataset.rowKey)).toEqual(["r3", "r2", "r1"]);
    expect(rowByKey(el, "r2").getAttribute("aria-selected")).toBe("true");
    expect(rowByKey(el, "r3").getAttribute("aria-selected")).toBe("false");
    expect(rowByKey(el, "r3").dataset.index).toBe("0");
    expect(rowByKey(el, "r1").dataset.index).toBe("2");
  });

  it("property push wins and re-renders aria state", async () => {
    const el = grid();
    await sleep(30);
    el.selected = ["r3"];
    await sleep(30);
    expect(rowByKey(el, "r3").getAttribute("aria-selected")).toBe("true");
    expect(rowByKey(el, "r1").getAttribute("aria-selected")).toBe("false");
    expect(el.selected).toEqual(["r3"]);
  });

  it("attribute change re-reads; unchanged attribute does not clobber click state", async () => {
    const el = grid({ selected: '["r2"]' });
    await sleep(30);
    rowByKey(el, "r1").querySelector("td").click();
    await sleep(10);
    el.setAttribute("rows", ROWS); // unrelated re-render
    await sleep(30);
    expect(rowByKey(el, "r1").getAttribute("aria-selected")).toBe("true");
    el.setAttribute("selected", '["r3"]');
    await sleep(30);
    expect(rowByKey(el, "r3").getAttribute("aria-selected")).toBe("true");
    expect(rowByKey(el, "r1").getAttribute("aria-selected")).toBe("false");
  });

  it("keying precedence: id > key field > {key:true} column > canonical JSON", async () => {
    const el = mount("contour-data-grid", {
      columns: JSON.stringify([{ key: true, label: "code" }, { key: "name", label: "Name" }]),
      rows: JSON.stringify([{ id: "i1", code: "c1", name: "A" }, { key: "k2", code: "c2", name: "B" }, { code: "c3", name: "C" }, { code: "c3", name: "C" }]),
    });
    await sleep(30);
    const keys = [...el.querySelectorAll("tbody tr")].map((r) => r.dataset.rowKey);
    expect(keys[0]).toBe("i1");
    expect(keys[1]).toBe("k2");
    expect(keys[2]).toBe("c3");
    expect(keys[3]).toBe("c3"); // duplicate content shares a key — documented
  });

  it("malformed selected JSON does not throw and selects nothing", async () => {
    const el = grid({ selected: "{not json" });
    await sleep(30);
    expect([...el.querySelectorAll("tbody tr")].every((r) => r.getAttribute("aria-selected") === "false")).toBe(true);
  });

  it("virtual window keeps identity: selected key outside the first window is checked when scrolled to", async () => {
    const rows = Array.from({ length: 150 }, (_, i) => ({ id: "k" + i, name: "N" + i }));
    const el = mount("contour-data-grid", { columns: COLS, rows: JSON.stringify(rows), virtual: "", selected: '["k120"]' });
    await sleep(30);
    expect(rowByKey(el, "k120")).toBeNull(); // outside the initial window
    el._renderDataGridWindow(120 * 32);
    await sleep(10);
    const r = rowByKey(el, "k120");
    expect(r).not.toBeNull();
    expect(r.getAttribute("aria-selected")).toBe("true");
    expect(r.dataset.index).toBe("120"); // datum index despite the top spacer
  });
});