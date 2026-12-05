/**
 * @vitest-environment jsdom
 *
 * Upstream (contour-ds) change requests U-1..U-11 from review_10.md. Each test
 * pins one requested capability so a later refactor cannot silently drop it.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

async function loadChart() { await import("../../src/js/wc/data-chart.mjs"); }
async function loadOverlays() { await import("../../src/js/wc/ui-overlays.mjs"); }
async function loadNav() { await import("../../src/js/wc/navigation-menu.mjs"); }
async function loadFeedback() { await import("../../src/js/wc/feedback.mjs"); }
async function loadForms() { await import("../../src/js/wc/forms-input.mjs"); }
async function loadGrid() { await import("../../src/js/wc/ui-data.mjs"); }
async function loadExport() { await import("../../src/js/wc/data-export.mjs"); }
async function loadTable() { await import("../../src/js/wc/data-table.mjs"); }

const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(() => { document.body.innerHTML = ""; });

describe("chart upstream requests (U-1..U-6)", () => {
  beforeEach(async () => { await loadChart(); });

  it("U-1: a bin's own colour reaches its bar", () => {
    const el = mount("contour-chart", {
      series: JSON.stringify([{ type: "histogram", bins: [
        { x0: 0, x1: 10, count: 3, color: "#ff0000" },
        { x0: 10, x1: 20, count: 5 },
      ] }]),
    });
    const bars = el.querySelectorAll(".c-chart__bar[data-series]");
    expect(bars.length).toBe(2);
    expect(bars[0].style.getPropertyValue("--c")).toBe("#ff0000");
    el.remove();
  });

  it("U-6: a bins-only chart (no series attribute) renders bars", async () => {
    const el = mount("contour-chart");
    el.bins = [{ x0: 0, x1: 10, count: 4 }, { x0: 10, x1: 20, count: 6 }];
    await Promise.resolve();
    const bars = el.querySelectorAll(".c-chart__bar[data-series]");
    expect(bars.length).toBe(2);
    el.remove();
  });

  it("U-2: mean-marker paints a reference marker over the plot", () => {
    const el = mount("contour-chart", {
      "mean-marker": "",
      series: JSON.stringify([{ type: "histogram", bins: [
        { x0: 0, x1: 10, count: 2 }, { x0: 10, x1: 20, count: 8 },
      ] }]),
    });
    const marker = el.querySelector(".c-chart__plot .c-chart__marker");
    expect(marker).toBeTruthy();
    expect(marker.style.left).toBeTruthy();
    el.remove();
  });

  it("U-3: annotations render as chart-owned marks", () => {
    const el = mount("contour-chart", {
      annotations: JSON.stringify([{ value: 15, label: "cut" }]),
      series: JSON.stringify([{ type: "histogram", bins: [
        { x0: 0, x1: 10, count: 2 }, { x0: 10, x1: 20, count: 8 },
      ] }]),
    });
    const ann = el.querySelector(".c-chart__plot .c-chart__annotation");
    expect(ann).toBeTruthy();
    expect(ann.textContent).toContain("cut");
    el.remove();
  });

  it("U-5: a bins-driven chart still ships an accessible data table", () => {
    const el = mount("contour-chart", {
      series: JSON.stringify([{ type: "histogram", bins: [
        { x0: 0, x1: 10, count: 4 }, { x0: 10, x1: 20, count: 6 },
      ] }]),
    });
    const table = el.querySelector(".c-chart__data-table");
    expect(table).toBeTruthy();
    expect(table.querySelectorAll("tbody tr").length).toBe(2);
    el.remove();
  });

  it("U-4: a JS tooltipFormat function builds the tip text", () => {
    const el = mount("contour-chart", {
      series: JSON.stringify([{ type: "bar", label: "S", values: [1, 2, 3] }]),
    });
    let seen = null;
    el.tooltipFormat = (d) => { seen = d; return "tip:" + d.value; };
    const mark = el.querySelector(".c-chart__bar, .c-chart__point, .c-chart__line");
    expect(mark).toBeTruthy();
    mark.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    const tip = el.querySelector(".c-chart__tooltip");
    expect(tip).toBeTruthy();
    expect(tip.textContent).toBe("tip:1");
    expect(seen).toBeTruthy();
    el.remove();
  });
});

describe("map-popup upstream request (U-7)", () => {
  beforeEach(async () => { await loadOverlays(); });

  it("renders an opt-in close button when closable", () => {
    const el = mount("contour-map-popup", { title: "P", closable: "" });
    expect(el.querySelector(".c-map-popup__close")).toBeTruthy();
    el.removeAttribute("closable");
    expect(el.querySelector(".c-map-popup__close")).toBeNull();
    el.remove();
  });

  it("anchor-x/anchor-y pin the popup with fixed pixel positioning", () => {
    const el = mount("contour-map-popup", { title: "P", "anchor-x": "120", "anchor-y": "240" });
    expect(el.style.position).toBe("fixed");
    expect(el.style.left).toBe("120px");
    expect(el.style.top).toBe("240px");
    el.remove();
  });
});

describe("pagination upstream request (U-8)", () => {
  beforeEach(async () => { await loadNav(); });

  it("index-base=0 is a 0-based controlled pager", () => {
    const el = mount("contour-pagination", { pages: "3", "index-base": "0", current: "0" });
    const labels = Array.from(el.querySelectorAll(".c-pagination__link"))
      .map((b) => b.textContent).filter((t) => /^\d+$/.test(t));
    expect(labels).toEqual(["0", "1", "2"]);
    const current = el.querySelector('.c-pagination__link[aria-current="page"]');
    expect(current.textContent).toBe("0");
    el.remove();
  });
});

describe("alert upstream request (U-9)", () => {
  beforeEach(async () => { await loadFeedback(); });

  it("keeps the body attribute authoritative across a re-render", async () => {
    const el = mount("contour-alert", { body: "first", action: "Undo" });
    expect(el.querySelector(".c-alert__body").textContent).toBe("first");
    el.setAttribute("body", "second");
    await Promise.resolve();
    const body = el.querySelector(".c-alert__body");
    expect(body.textContent).toBe("second");
    // The generated action button must not have been folded into the body.
    expect(body.querySelector(".c-alert__action")).toBeNull();
    expect(el.querySelectorAll(":scope > .c-alert__action").length).toBe(1);
    el.remove();
  });
});

describe("data-grid upstream request (U-10)", () => {
  beforeEach(async () => { await loadGrid(); });

  it("restores focus to the same column after a re-render", async () => {
    const cols = JSON.stringify([{ key: "a", label: "A" }, { key: "b", label: "B" }]);
    const rows = JSON.stringify([{ id: 1, a: "x", b: "y" }, { id: 2, a: "p", b: "q" }]);
    const el = mount("contour-data-grid", { columns: cols, rows });
    const cell = el.querySelector('tr[data-row-key="1"] td:nth-child(2)');
    expect(cell).toBeTruthy();
    cell.focus();
    expect(document.activeElement).toBe(cell);
    el.setAttribute("rows", JSON.stringify([{ id: 1, a: "x2", b: "y2" }, { id: 2, a: "p2", b: "q2" }]));
    await Promise.resolve();
    const active = document.activeElement;
    expect(active).toBeTruthy();
    expect(active.getAttribute("role")).toBe("gridcell");
    expect(Array.from(active.parentElement.children).indexOf(active)).toBe(1);
    el.remove();
  });
});

describe("nested overlay Escape stack (U-12)", () => {
  beforeEach(async () => { await loadFeedback(); });

  it("Escape closes only the topmost overlay", async () => {
    const outer = mount("contour-dialog", { title: "Outer" });
    const inner = mount("contour-drawer", { title: "Inner" });
    outer.appendChild(inner);
    outer.show();
    inner.show();
    expect(outer.hasAttribute("open")).toBe(true);
    expect(inner.hasAttribute("open")).toBe(true);
    inner.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await Promise.resolve();
    expect(inner.hasAttribute("open")).toBe(false);
    expect(outer.hasAttribute("open")).toBe(true);
    outer.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await Promise.resolve();
    expect(outer.hasAttribute("open")).toBe(false);
    outer.remove();
  });
});

describe("input upstream request (U-11)", () => {
  beforeEach(async () => { await loadForms(); });

  it("links the message with aria-describedby and sets aria-invalid from error", () => {
    const el = mount("contour-input", { label: "Email", help: "We never share it." });
    const input = el.querySelector("input");
    const msg = el.querySelector(".c-input__message");
    expect(msg.id).toBeTruthy();
    expect(input.getAttribute("aria-describedby")).toBe(msg.id);
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    el.setAttribute("error", "Required");
    expect(el.querySelector("input").getAttribute("aria-invalid")).toBe("true");
    el.remove();
  });
});

describe("column-picker / query-builder contracts (U-13)", () => {
  beforeEach(async () => { await loadTable(); await loadExport(); });

  it("column-picker: object columns yield a string key, never [object Object]", () => {
    const cols = JSON.stringify([
      { key: "engine", label: "Engine", checked: true },
      { key: "p99", label: "p99", visible: false },
    ]);
    const el = mount("contour-column-picker", { columns: cols, label: "Columns" });
    const boxes = el.querySelectorAll(".c-column-picker__item input");
    expect(boxes.length).toBe(2);
    expect(boxes[0].dataset.column).toBe("engine");
    expect(boxes[0].checked).toBe(true);
    expect(boxes[1].dataset.column).toBe("p99");
    expect(boxes[1].checked).toBe(false);
    boxes.forEach((b) => expect(b.dataset.column).not.toContain("[object Object]"));
    el.remove();
  });

  it("query-builder: an object fields map + object query renders without failing", () => {
    const fields = JSON.stringify({ status: { label: "Status", type: "enum", options: ["active", "closed"] } });
    const query = JSON.stringify({ rules: [{ field: "status", op: "=", value: "active" }] });
    const el = mount("contour-query-builder", { fields, query });
    expect(el.textContent).not.toContain("Component failed to render");
    const rows = el.querySelectorAll(".c-query-builder__row");
    expect(rows.length).toBe(1);
    const fieldSel = rows[0].querySelector(".c-query-builder__field");
    expect(fieldSel.value).toBe("status");
    expect(fieldSel.options.length).toBe(1);
    el.remove();
  });

  it("query-builder: a non-array fields value degrades to an empty list, not a crash", () => {
    const el = mount("contour-query-builder", { fields: "42", query: "[]" });
    expect(el.textContent).not.toContain("Component failed to render");
    el.remove();
  });
});
describe("dark-scope token re-resolution (U-14)", () => {
  it("the .c-theme-scope block re-declares the surface/text light-dark tokens", () => {
    const css = readFileSync("src/css/tokens.css", "utf-8");
    const start = css.indexOf(".c-theme-scope {");
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf("}", start));
    // The scope must re-declare the tokens the review cites so a dark subtree
    // re-resolves them instead of inheriting the root (light) resolution.
    expect(block).toContain("--color-surface-1: light-dark(");
    expect(block).toContain("--color-text: light-dark(");
    expect(block).toContain("--color-border: light-dark(");
    expect(block).toContain("--color-canvas: light-dark(");
  });
});

describe("contour-diff list semantics (U-15)", () => {
  beforeEach(async () => { await import("../../src/js/wc/content.mjs"); });

  it("the host is role=list and its lines are role=listitem (valid parent)", () => {
    const el = mount("contour-diff", { before: "a\nb", after: "a\nc" });
    expect(el.getAttribute("role")).toBe("list");
    const lines = el.querySelectorAll(".c-diff__line");
    expect(lines.length).toBe(4);
    lines.forEach((l) => expect(l.getAttribute("role")).toBe("listitem"));
    el.remove();
  });
});

describe("elevation profile data contract (U-16)", () => {
  beforeEach(async () => { await import("../../src/js/wc/ui-atoms.mjs"); });

  it("renders a line + area and a data table from points", () => {
    const el = mount("contour-elevation", {
      points: JSON.stringify([[0, 100], [1, 120], [2, 90]]),
      unit: "m",
      "distance-unit": "km",
    });
    expect(el.querySelector(".c-elevation__line")).toBeTruthy();
    expect(el.querySelector(".c-elevation__area")).toBeTruthy();
    const rows = el.querySelectorAll(".c-elevation__data-table tbody tr");
    expect(rows.length).toBe(3);
    el.remove();
  });

  it("normalizes number / pair / object samples", () => {
    const Cls = customElements.get("contour-elevation");
    const norm = Cls.normalizePoints([5, [1, 10], { d: 2, e: 20 }]);
    expect(norm).toEqual([{ d: 0, e: 5 }, { d: 1, e: 10 }, { d: 2, e: 20 }]);
  });
});

describe("overlay contracts (U-17)", () => {
  beforeEach(async () => { await import("../../src/js/wc/ui-overlays.mjs"); });

  it("context-menu renders items and emits contour:select with the label", () => {
    const trigger = document.createElement("button");
    trigger.id = "ctx-trigger-test";
    document.body.appendChild(trigger);
    const el = mount("contour-context-menu", {
      trigger: "#ctx-trigger-test",
      items: JSON.stringify(["Copy", "Paste"]),
    });
    const items = el.querySelectorAll(".c-menu__item");
    expect(items.length).toBe(2);
    let detail = null;
    el.addEventListener("contour:select", (e) => { detail = e.detail; });
    items[0].click();
    expect(detail).toBeTruthy();
    expect(detail.label).toBe("Copy");
    el.remove();
    trigger.remove();
  });
});
