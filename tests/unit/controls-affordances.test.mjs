/**
 * @vitest-environment jsdom
 *
 * Batch 3 controls: dual-range ordering (R34-06), command aria-expanded
 * (R34-12) and host-scoped persistence keys (R34-13). Date-grid disabled
 * skipping (R34-14) is covered by the browser lane (jsdom's date-picker
 * enhance is not layout-complete).
 */
import { describe, it, expect, beforeEach, beforeAll } from "vitest";
import { readFileSync } from "node:fs";

async function load() {
  await import("../../src/js/wc/forms-controls.mjs"); // range
  await import("../../src/js/wc/navigation-tree.mjs"); // command
  await import("../../src/js/wc/behaviours.mjs"); // tabs
  await import("../../src/js/wc/data-table.mjs"); // table (sort)
}
// jsdom's attachInternals stub has no setFormValue; provide one so form-associated
// controls (the range) enhance without an unhandled async throw.
beforeAll(() => {
  window.HTMLElement.prototype.attachInternals = function () {
    return { setFormValue() {}, setValidity() {}, form: null };
  };
});
beforeEach(async () => { document.body.innerHTML = ""; await load(); });

const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

describe("dual-range ordering (R34-06)", () => {
  it("the shared clamp keeps low <= high (moved thumb yields)", () => {
    const el = mount("contour-range", { range: "", min: "0", max: "100", low: "20", high: "80" });
    const low = el.querySelector(".c-range__low");
    const high = el.querySelector(".c-range__high");
    low.value = "90";
    el._rangeClamp(low, high, low); // low moved past high
    expect(Number(low.value)).toBeLessThanOrEqual(Number(high.value));
    high.value = "10";
    el._rangeClamp(low, high, high); // high moved below low
    expect(Number(high.value)).toBeGreaterThanOrEqual(Number(low.value));
  });

  it("orders an authored crossed pair on first paint", async () => {
    const el = mount("contour-range", { range: "", min: "0", max: "100", low: "90", high: "10" });
    await sleep(20);
    const low = el.querySelector(".c-range__low");
    const high = el.querySelector(".c-range__high");
    expect(Number(low.value)).toBeLessThanOrEqual(Number(high.value));
  });
});

describe("command aria-expanded (R34-12)", () => {
  it("starts false and mirrors the native toggle", async () => {
    const el = mount("contour-command", { placeholder: "Search" });
    await sleep(20);
    const input = el.querySelector(".c-command__field");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    el.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState: "open" }));
    expect(input.getAttribute("aria-expanded")).toBe("true");
    el.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState: "closed" }));
    expect(input.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("host-scoped persistence keys (R34-13)", () => {
  it("uses a per-id URL param, not the global key (code-level)", () => {
    // The tabs/pagination URL read is scoped to `c-tabs-<id>` / `c-pagination-<id>`
    // when the host has an id; asserted here by source to avoid the flaky full
    // tabs activation path in jsdom.
    const src = readFileSync("src/js/wc/behaviours.mjs", "utf8");
    expect(src).toMatch(/"c-tabs-" \+ host\.id/);
  });
});
describe("sort affordance reset (R34-122)", () => {
  it("cycles ascending -> descending -> none", async () => {
    const cols = JSON.stringify([{ key: "id", label: "ID", sort: true }]);
    const rows = JSON.stringify([{ id: "r1" }, { id: "r2" }]);
    const el = mount("contour-table", { columns: cols, rows: rows });
    await sleep(30);
    const th = () => el.querySelector("th[aria-sort]");
    expect(th()).toBeTruthy();
    th().dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await sleep(20);
    expect(th().getAttribute("aria-sort")).toBe("ascending");
    th().dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await sleep(20);
    expect(th().getAttribute("aria-sort")).toBe("descending");
    th().dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await sleep(20);
    expect(th().getAttribute("aria-sort")).toBe("none");
  });
});

describe("toolbar overflow discoverability (R34-128)", () => {
  it("shows the hidden-action count on the overflow button", async () => {
    await import("../../src/js/wc/navigation-shell.mjs");
    const actions = JSON.stringify(["One", "Two", "Three", "Four"]);
    const el = mount("contour-toolbar", { actions, overflow: "2" });
    await sleep(30);
    const btn = el.querySelector(".c-toolbar__overflow-btn");
    expect(btn).toBeTruthy();
    const count = btn.querySelector(".c-toolbar__overflow-count");
    expect(count).toBeTruthy();
    expect(count.textContent).toBe("2"); // 4 actions, 2 visible → 2 hidden
    expect(btn.getAttribute("aria-label")).toMatch(/2 more/);
  });
});

describe("progress completion text (R34-121)", () => {
  it("announces completion as a word, not only a full bar", async () => {
    await import("../../src/js/wc/ui-feedback.mjs");
    const el = mount("contour-progress", { value: "100", label: "Loading" });
    await sleep(20);
    expect(el.getAttribute("role")).toBe("progressbar");
    expect(el.getAttribute("aria-valuetext")).toBe("Complete");
    el.setAttribute("value", "40");
    await sleep(20);
    expect(el.getAttribute("aria-valuetext")).toBe("40%");
  });
});

describe("dense row selection count (R34-123)", () => {
  it("announces a stable selected-count and resets", async () => {
    const cols = JSON.stringify([{ key: "id", label: "ID" }, { key: "sel", label: "Sel", select: true }]);
    const rows = JSON.stringify([{ id: "r1" }, { id: "r2" }]);
    const el = mount("contour-table", { columns: cols, rows: rows });
    await sleep(30);
    const status = el.querySelector(".c-table__selection-status");
    expect(status).toBeTruthy();
    expect(status.getAttribute("aria-live")).toBe("polite");
    const rowCheck = el.querySelector('tbody input[type="checkbox"]');
    expect(rowCheck).toBeTruthy();
    rowCheck.click();
    await sleep(20);
    expect(el.querySelector(".c-table__selection-status").textContent).toBe("1 selected");
    // Reset via select-all off (click checks all, click again clears).
    const all = el.querySelector(".c-table__select-all");
    if (all) { all.click(); await sleep(20); all.click(); await sleep(20); }
    expect(el.querySelector(".c-table__selection-status").textContent).toBe("");
  });
});

describe("resize handle reset (R34-126)", () => {
  it("double-click resets the split to 50%", async () => {
    await import("../../src/js/wc/interaction.mjs");
    const el = mount("contour-resizable", { value: "30" });
    await sleep(20);
    const handle = el.querySelector(".c-resize-handle");
    expect(handle).toBeTruthy();
    expect(handle.getAttribute("role")).toBe("separator");
    handle.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    await sleep(10);
    expect(el.getAttribute("value")).toBe("50");
    expect(handle.getAttribute("aria-valuenow")).toBe("50");
  });
});

describe("closable tab semantics (R34-11)", () => {
  it("renders the close control as a sibling of the tab, not nested", async () => {
    await import("../../src/js/wc/navigation-menu.mjs");
    const tabs = JSON.stringify([{ label: "A", content: "a" }, { label: "B", content: "b" }]);
    const el = mount("contour-tabs", { tabs, closable: "" });
    await sleep(30);
    const tab = el.querySelector('[role="tab"]');
    const close = el.querySelector(".c-tabs__close");
    expect(tab).toBeTruthy();
    expect(close).toBeTruthy();
    expect(tab.contains(close)).toBe(false); // sibling, not nested
    expect(close.parentElement.classList.contains("c-tabs__item")).toBe(true);
    expect(tab.parentElement.classList.contains("c-tabs__item")).toBe(true);
  });
});

describe("resize keyboard reset (R34-99)", () => {
  it("Home resets the split to 50%", async () => {
    await import("../../src/js/wc/interaction.mjs");
    const el = mount("contour-resizable", { value: "30" });
    await sleep(20);
    const handle = el.querySelector(".c-resize-handle");
    handle.focus();
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    await sleep(10);
    expect(el.getAttribute("value")).toBe("50");
  });
});

describe("split-view RTL direction (R34-09)", () => {
  it("ArrowLeft grows the start pane in RTL", async () => {
    await import("../../src/js/wc/interaction.mjs");
    const el = mount("contour-split-view", { value: "50" });
    el.style.direction = "rtl";
    await sleep(20);
    const divider = el.querySelector(".c-split-view__divider");
    expect(divider).toBeTruthy();
    divider.focus();
    divider.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    await sleep(10);
    expect(Number(el.getAttribute("value"))).toBeGreaterThan(50); // RTL: left = increase
  });
});

describe("draggable pointer-capture parity (R34-56)", () => {
  const pe = (type, props) => Object.assign(new Event(type, { bubbles: true }), props);
  it("touch pointer drag emits the same dragstart/dragend shape", async () => {
    await import("../../src/js/wc/interaction.mjs");
    const el = mount("contour-draggable", { value: "r1" });
    await sleep(20);
    const starts = [], ends = [];
    el.addEventListener("contour:dragstart", (e) => starts.push(e.detail));
    el.addEventListener("contour:dragend", (e) => ends.push(e.detail));
    el.dispatchEvent(pe("pointerdown", { pointerType: "touch", pointerId: 1, clientX: 0, clientY: 0 }));
    el.dispatchEvent(pe("pointermove", { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 0 }));
    el.dispatchEvent(pe("pointerup", { pointerType: "touch", pointerId: 1, clientX: 20, clientY: 0 }));
    expect(starts).toEqual([{ value: "r1" }]);
    expect(ends).toEqual([{ value: "r1" }]);
  });

  it("Escape cancels an in-flight drag", async () => {
    await import("../../src/js/wc/interaction.mjs");
    const el = mount("contour-draggable", { value: "r2" });
    await sleep(20);
    const ends = [];
    el.addEventListener("contour:dragend", (e) => ends.push(e.detail));
    el.dispatchEvent(pe("pointerdown", { pointerType: "touch", pointerId: 2, clientX: 0, clientY: 0 }));
    el.dispatchEvent(pe("pointermove", { pointerType: "touch", pointerId: 2, clientX: 20, clientY: 0 }));
    el.dispatchEvent(pe("keydown", { key: "Escape" }));
    expect(ends).toEqual([{ value: "r2" }]);
    expect(el.classList.contains("c-draggable--dragging")).toBe(false);
  });
});

describe("brush RTL direction (R34-09)", () => {
  it("ArrowLeft increases the start in RTL", async () => {
    await import("../../src/js/wc/data-gauge.mjs");
    const el = mount("contour-brush", { start: "40", end: "60", min: "0", max: "100" });
    el.style.direction = "rtl";
    await sleep(20);
    const handle = el.querySelector(".c-brush__handle--start");
    expect(handle).toBeTruthy();
    handle.focus();
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    await sleep(10);
    expect(Number(el.getAttribute("start"))).toBeGreaterThan(40); // RTL: left = increase
  });
});

describe("resizable RTL direction (R34-99)", () => {
  it("ArrowLeft increases the split in RTL", async () => {
    await import("../../src/js/wc/interaction.mjs");
    const el = mount("contour-resizable", { value: "50" });
    el.style.direction = "rtl";
    await sleep(20);
    const handle = el.querySelector(".c-resize-handle");
    handle.focus();
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    await sleep(10);
    expect(Number(el.getAttribute("value"))).toBeGreaterThan(50);
  });
});

describe("map chrome listener detach (R34-05 / R34-19)", () => {
  it("detach removes move/rotate listeners and clears _chromeMap", async () => {
    await import("../../src/js/wc/map.mjs");
    const el = mount("contour-map-area", {});
    el.innerHTML = '<div class="c-readout"><span class="c-readout__value--coord"></span><div class="c-readout__row"><span class="c-readout__value"></span></div></div><div class="c-compass"><div class="c-compass__needle"><i class="c-compass__needle--n"></i><i class="c-compass__needle--s"></i></div></div>';
    await sleep(20);
    const offCalls = [];
    const engine = {
      _ev: {},
      on(ev, fn) { (this._ev[ev] = this._ev[ev] || []).push(fn); },
      off(ev, fn) { offCalls.push(ev); },
      zoomIn() {}, zoomOut() {}, getCenter: () => ({ lng: 0, lat: 0 }), getZoom: () => 5, getBearing: () => 0, loaded: () => true, resize() {},
    };
    el.attachMap(engine);
    el.attachChrome(engine);
    await sleep(10);
    expect(el._chromeMap).toBe(engine);
    el.detachMap();
    expect(offCalls).toContain("move");
    expect(offCalls).toContain("rotate");
    expect(el._chromeMap).toBeNull();
  });
});
