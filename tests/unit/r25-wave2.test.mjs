/**
 * @vitest-environment jsdom
 *
 * R25 agent-A wave 2:
 *   R25-04 contour-table controlled selection (keying, round-trip, identity)
 *   R25-09 streaming-chart numeric values door
 *   R25-10 contour-plot mark contract
 * The contour-data-grid half of R25-04 lives in ui.mjs (another agent's
 * scope) and is not tested here. Browser-measured evidence:
 * tmp/r25-agent-a2-probe.mjs and tmp/r25-agent-c-plot.mjs.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { smoothPath, polylinePoints } from "../../src/js/wc/svg.mjs";

beforeEach(async () => {
  await import("../../src/js/wc/data.mjs");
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
const COLS = '[{"select":true},{"key":true,"label":"ID","sort":true},{"label":"Name","sort":true}]';
const ROWS = '[[null,"r1","Alpha"],[null,"r2","Beta"],[null,"r3","Gamma"]]';
const checkedKeys = (host) => Array.from(host.querySelectorAll("tbody tr"))
  .filter((tr) => { const cb = tr.querySelector(".c-table__row-select"); return cb && cb.checked; })
  .map((tr) => tr.dataset.rowKey);
const rowBoxes = (host) => Array.from(host.querySelectorAll(".c-table__row-select"));

describe("R25-04 keying", () => {
  it("keys rows by the {key:true} column and rides data-row-key", () => {
    const host = mount("contour-table", { columns: COLS, rows: ROWS });
    expect(Array.from(host.querySelectorAll("tbody tr")).map((tr) => tr.dataset.rowKey)).toEqual(["r1", "r2", "r3"]);
  });
  it("object rows key by id, then key, then content", () => {
    const host = mount("contour-table", {
      columns: '[{"select":true},{"label":"V"}]',
      rows: JSON.stringify([{ id: "a", 0: null, 1: "x" }, { key: "b", 0: null, 1: "y" }, { 0: null, 1: "z" }]),
    });
    const keys = Array.from(host.querySelectorAll("tbody tr")).map((tr) => tr.dataset.rowKey);
    expect(keys[0]).toBe("a");
    expect(keys[1]).toBe("b");
    expect(keys[2]).toBe(JSON.stringify({ 0: null, 1: "z" }));
  });
  it("checkboxes carry the preserve key so control-state restore is identity-based", () => {
    const host = mount("contour-table", { columns: COLS, rows: ROWS });
    expect(rowBoxes(host).map((cb) => cb.dataset.contourPreserveKey)).toEqual(["r1", "r2", "r3"]);
    expect(host.querySelector(".c-table__select-all").dataset.contourPreserveKey).toBe("select-all");
  });
});

describe("R25-04 controlled selection", () => {
  it("selected attribute drives checks from an external store", () => {
    const host = mount("contour-table", { columns: COLS, rows: ROWS });
    host.setAttribute("selected", '["r2"]');
    expect(checkedKeys(host)).toEqual(["r2"]);
    host.setAttribute("selected", '["r1","r3"]');
    expect(checkedKeys(host)).toEqual(["r1", "r3"]);
  });
  it("the selected property pushes and reads back keys", async () => {
    const host = mount("contour-table", { columns: COLS, rows: ROWS });
    host.selected = ["r3"];
    await sleep(0); // requestRender is microtask-deferred
    expect(checkedKeys(host)).toEqual(["r3"]);
    expect(host.selected).toEqual(["r3"]);
  });
  it("checkbox change emits key alongside positional fields; round-trip is stable", () => {
    const host = mount("contour-table", { columns: COLS, rows: ROWS, selected: '["r2"]' });
    const events = [];
    host.addEventListener("contour:select", (e) => events.push({ type: "select", detail: e.detail }));
    host.addEventListener("contour:filter-change", (e) => events.push({ type: "filter", detail: e.detail }));
    const cb = rowBoxes(host)[0]; // r1
    cb.checked = true;
    cb.dispatchEvent(new Event("change", { bubbles: true }));
    const sel = events.find((e) => e.type === "select").detail;
    expect(sel.key).toBe("r1");
    expect(sel.index).toBe(0);
    expect(sel.rows).toEqual([0, 1]); // legacy positional field kept
    const filter = events.find((e) => e.type === "filter").detail.filter;
    expect(filter.selectedKeys.sort()).toEqual(["r1", "r2"]);
    expect(filter.selectedRows).toEqual([0, 1]);
    // round-trip: write the event's keys back
    host.setAttribute("selected", JSON.stringify(filter.selectedKeys));
    expect(checkedKeys(host)).toEqual(["r1", "r2"]);
  });
  it("sort preserves selection identity", async () => {
    const host = mount("contour-table", { columns: COLS, rows: ROWS, selected: '["r1"]' });
    const th = host.querySelector('th[aria-sort][data-sort-index="2"]');
    th.dispatchEvent(new MouseEvent("click", { bubbles: true })); // ascending
    await sleep(0); // handleSort re-renders via the deferred requestRender
    th.dispatchEvent(new MouseEvent("click", { bubbles: true })); // descending
    await sleep(0);
    const order = Array.from(host.querySelectorAll("tbody tr")).map((tr) => tr.dataset.rowKey);
    expect(order).toEqual(["r3", "r2", "r1"]);
    expect(checkedKeys(host)).toEqual(["r1"]);
  });
  it("select-all adds rendered keys and keeps selections outside the window", () => {
    const big = JSON.stringify(Array.from({ length: 150 }, (_, i) => [null, "k" + i, i]));
    const host = mount("contour-table", {
      virtual: "", selected: '["k120"]',
      columns: '[{"select":true},{"key":true,"label":"ID"},{"label":"V"}]',
      rows: big,
    });
    const all = host.querySelector(".c-table__select-all");
    all.checked = true;
    all.dispatchEvent(new Event("change", { bubbles: true }));
    expect(host.selected).toContain("k120"); // out-of-window selection survives
    expect(host.selected).toContain("k0");    // rendered window added
    expect(host.selected.length).toBeGreaterThan(30);
  });
  it("virtual windowing checks the keyed row when it scrolls into view", async () => {
    const big = JSON.stringify(Array.from({ length: 150 }, (_, i) => [null, "k" + i, i]));
    const host = mount("contour-table", {
      virtual: "", selected: '["k120"]',
      columns: '[{"select":true},{"key":true,"label":"ID"},{"label":"V"}]',
      rows: big,
    });
    const wrap = host.querySelector(".c-table-wrap");
    wrap.scrollTop = 120 * 32; // jsdom has no layout: the 32px token fallback
    wrap.dispatchEvent(new Event("scroll", { bubbles: true }));
    await sleep(40);
    const tr = host.querySelector('tr[data-row-key="k120"]');
    expect(tr).toBeTruthy();
    expect(tr.querySelector(".c-table__row-select").checked).toBe(true);
  });
  it("legacy mode keeps the positional contract and adds identity fields", () => {
    const host = mount("contour-table", { columns: COLS, rows: ROWS });
    let detail = null;
    host.addEventListener("contour:select", (e) => { detail = e.detail; });
    const cb = rowBoxes(host)[1];
    cb.checked = true;
    cb.dispatchEvent(new Event("change", { bubbles: true }));
    expect(detail.rows).toEqual([1]);
    expect(detail.key).toBe("r2");
    expect(detail.index).toBe(1);
    expect(rowBoxes(host).map((c) => c.checked)).toEqual([false, true, false]);
  });
  it("malformed selected warns and does not crash", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const host = mount("contour-table", { columns: COLS, rows: ROWS, selected: "{not json" });
    expect(host.querySelectorAll("tbody tr").length).toBe(3);
    expect(warn).toHaveBeenCalled();
  });
});

describe("R25-09 streaming values door", () => {
  const VALUES = [1, 4, 2, 8, 3];
  const box = { width: 300, height: 192 };
  const lineOf = (host) => { const p = host.querySelector(".c-streaming-chart__line"); return p ? p.getAttribute("d") : null; };
  const dotOf = (host) => { const c = host.querySelector(".c-streaming-chart__live-dot"); return c ? c.getAttribute("cx") + "," + c.getAttribute("cy") : null; };

  it("values render the svg helper's own path and last-point dot", () => {
    const host = mount("contour-streaming-chart", { values: JSON.stringify(VALUES) });
    expect(lineOf(host)).toBe(smoothPath(VALUES, box));
    const pts = polylinePoints(VALUES, box).split(" ");
    expect(dotOf(host)).toBe(pts[pts.length - 1]);
    expect(host.values).toEqual(VALUES);
  });
  it("line wins when both doors are set; explicit dot wins over the computed one", () => {
    const host = mount("contour-streaming-chart", { line: "M0,0 L300,192", values: JSON.stringify(VALUES), dot: "10,20" });
    expect(lineOf(host)).toBe("M0,0 L300,192");
    expect(dotOf(host)).toBe("10,20");
    expect(host.values).toEqual([]); // the values door is not driving
  });
  it("values change re-renders a new helper-matching path", () => {
    const host = mount("contour-streaming-chart", { values: JSON.stringify(VALUES) });
    const before = host.renderCount;
    const next = [9, 2, 7, 1, 5, 4];
    host.setAttribute("values", JSON.stringify(next));
    expect(host.renderCount).toBeGreaterThan(before);
    expect(lineOf(host)).toBe(smoothPath(next, box));
  });
  it("the values property pushes numbers", async () => {
    const host = mount("contour-streaming-chart", {});
    host.values = VALUES;
    await sleep(0); // requestRender is microtask-deferred
    expect(lineOf(host)).toBe(smoothPath(VALUES, box));
  });
  it("line-only door still works (regression)", () => {
    const host = mount("contour-streaming-chart", { line: "M0,100 L150,40 L300,90", dot: "150,40" });
    expect(lineOf(host)).toBe("M0,100 L150,40 L300,90");
    expect(dotOf(host)).toBe("150,40");
  });
  it("too few values draw nothing; malformed values warn", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const host = mount("contour-streaming-chart", { values: "[1]" });
    expect(lineOf(host)).toBeNull();
    host.setAttribute("values", "{oops");
    expect(lineOf(host)).toBeNull();
    expect(warn).toHaveBeenCalled();
  });
});

describe("R25-10 contour-plot mark contract", () => {
  const FIELD = "[[0,0,0,0],[0,1,1,0],[0,1,1,0],[0,0,0,0]]";
  const LEVELS = "[0.3,0.5,0.7]";
  const paths = (host) => Array.from(host.querySelectorAll(".c-contour-plot__contour"));

  it("host is a named group; svg no longer hides the marks", () => {
    const host = mount("contour-contour-plot", { label: "Field", values: FIELD, levels: LEVELS });
    expect(host.getAttribute("role")).toBe("group");
    expect(host.querySelector("svg").hasAttribute("aria-hidden")).toBe(false);
    const authored = mount("contour-contour-plot", { role: "img", values: FIELD, levels: LEVELS });
    expect(authored.getAttribute("role")).toBe("img"); // author wins
  });
  it("every isoline is focusable, named and carries its identity", () => {
    const host = mount("contour-contour-plot", { values: FIELD, levels: LEVELS });
    const ps = paths(host);
    expect(ps.length).toBe(3);
    expect(ps.map((p) => p.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    ps.forEach((p, i) => {
      expect(p.getAttribute("role")).toBe("button");
      expect(p.getAttribute("aria-label")).toContain("Level " + (i + 1));
      expect(p.dataset.level).toBe(String(i + 1));
      expect(p.dataset.value).toBe(["0.3", "0.5", "0.7"][i]);
    });
  });
  it("click and Enter/Space emit contour:select {level,value,index}", () => {
    const host = mount("contour-contour-plot", { values: FIELD, levels: LEVELS });
    const events = [];
    host.addEventListener("contour:select", (e) => events.push(e.detail));
    const p = paths(host)[1];
    p.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    p.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true }));
    p.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, composed: true }));
    expect(events.length).toBe(3);
    for (const d of events) expect(d).toEqual({ level: 2, value: 0.5, index: 1 });
  });
  it("handlers survive a redraw that regenerates every path", () => {
    const host = mount("contour-contour-plot", { values: FIELD, levels: LEVELS });
    host.setAttribute("values", "[[0,0,0],[0,2,0],[0,0,0]]"); // re-render -> draw() rebuilds paths
    let detail = null;
    host.addEventListener("contour:select", (e) => { detail = e.detail; });
    paths(host)[0].dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    expect(detail).toBeTruthy();
    expect(detail.level).toBe(1);
  });
  it("arrow keys rove when the environment can focus SVG marks", () => {
    const host = mount("contour-contour-plot", { values: FIELD, levels: LEVELS });
    const ps = paths(host);
    ps[0].focus();
    if (document.activeElement !== ps[0]) return; // jsdom without SVG focus: browser probe covers roving
    ps[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }));
    expect(ps.map((p) => p.getAttribute("tabindex"))).toEqual(["-1", "0", "-1"]);
  });
});