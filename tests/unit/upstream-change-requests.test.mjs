/**
 * @vitest-environment jsdom
 *
 * Upstream (contour-ds) change requests U-1..U-20 from review_10.md. Each test
 * pins one requested capability so a later refactor cannot silently drop it.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

async function loadChart() { await import("../../src/js/wc/data-chart.mjs"); }
async function loadOverlays() { await import("../../src/js/wc/ui-overlays.mjs"); await import("../../src/js/wc/ui-popovers.mjs"); await import("../../src/js/wc/ui-palettes.mjs"); }
async function loadNav() { await import("../../src/js/wc/navigation-menu.mjs"); }
async function loadFeedback() { await import("../../src/js/wc/feedback.mjs"); }
async function loadForms() { await import("../../src/js/wc/forms-input.mjs"); }
async function loadCombobox() { await import("../../src/js/wc/forms-field.mjs"); }
async function loadTooltip() { await import("../../src/js/wc/ui-feedback.mjs"); }
async function loadGrid() { await import("../../src/js/wc/ui-grids.mjs"); }
async function loadExport() { await import("../../src/js/wc/data-export.mjs"); }
async function loadTable() { await import("../../src/js/wc/data-table.mjs"); }
async function loadRange() { await import("../../src/js/wc/forms-controls.mjs"); }
async function loadLegend() { await import("../../src/js/wc/data-legend.mjs"); }
async function loadGeo() { await import("../../src/js/wc/data-geo.mjs"); }
async function loadGauge() { await import("../../src/js/wc/data-gauge.mjs"); }
async function loadSeries() { await import("../../src/js/wc/data-series.mjs"); }
async function loadReadout() { await import("../../src/js/wc/data-readout.mjs"); }
async function loadTree() { await import("../../src/js/wc/navigation-tree.mjs"); }
async function loadInteraction() { await import("../../src/js/wc/interaction.mjs"); }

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
  beforeEach(async () => { await import("../../src/js/wc/ui-popovers.mjs"); });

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

describe("alert body clearing (U-18)", () => {
  beforeEach(async () => { await loadFeedback(); });

  it("removing the body attribute clears the previous text", async () => {
    const el = mount("contour-alert", { title: "T", body: "hello" });
    expect(el.querySelector(".c-alert__body").textContent).toBe("hello");
    el.removeAttribute("body");
    await Promise.resolve();
    const b = el.querySelector(".c-alert__body");
    expect(b ? b.textContent : "").toBe("");
    el.remove();
  });

  it("setting body to empty clears the previous text", async () => {
    const el = mount("contour-alert", { title: "T", body: "hello" });
    el.setAttribute("body", "");
    await Promise.resolve();
    const b = el.querySelector(".c-alert__body");
    expect(b ? b.textContent : "").toBe("");
    el.remove();
  });
});

describe("chart histogram delegation gaps (U-19)", () => {
  beforeEach(async () => { await loadChart(); });
  const hist = {
    series: JSON.stringify([{ type: "histogram", bins: [
      { x0: 0, x1: 10, count: 3 }, { x0: 10, x1: 20, count: 7 },
    ] }]),
  };

  it("bin-labels renders a direct label above each bar", () => {
    const el = mount("contour-chart", { ...hist, "bin-labels": "" });
    const labels = el.querySelectorAll(".c-chart__bin-label");
    expect(labels.length).toBe(2);
    expect(Array.from(labels).map((l) => l.textContent)).toEqual(["3", "7"]);
    el.remove();
  });

  it("backgroundData renders bindable context bars", async () => {
    const el = mount("contour-chart", hist);
    el.backgroundData = [{ x0: 0, x1: 10, count: 5 }, { x0: 10, x1: 20, count: 2 }];
    await Promise.resolve();
    const ctx = el.querySelectorAll(".c-chart__bar[data-context]");
    expect(ctx.length).toBe(2);
    el.remove();
  });

  it("emits contour:bin-hover with the hovered bin", () => {
    const el = mount("contour-chart", hist);
    let detail = null;
    el.addEventListener("contour:bin-hover", (e) => { if (e.detail && e.detail.bin) detail = e.detail; });
    const bar = el.querySelector(".c-chart__bar[data-series]");
    bar.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    expect(detail).toBeTruthy();
    expect(detail.index).toBe(0);
    expect(detail.bin.count).toBe(3);
    el.remove();
  });
});

describe("map popup authored/image content (U-20)", () => {
  beforeEach(async () => { await loadOverlays(); });

  it("renders an image adapter from image/image-alt", () => {
    const el = mount("contour-map-popup", { title: "P", image: "https://example.com/a.png", "image-alt": "Photo" });
    const img = el.querySelector(".c-map-popup__image");
    expect(img).toBeTruthy();
    expect(img.getAttribute("src")).toBe("https://example.com/a.png");
    expect(img.getAttribute("alt")).toBe("Photo");
    el.remove();
  });

  it("rejects an unsafe image URL to #", () => {
    const el = mount("contour-map-popup", { image: "javascript:alert(1)" });
    expect(el.querySelector(".c-map-popup__image").getAttribute("src")).toBe("#");
    el.remove();
  });

  it("keeps authored child content in the body across a re-render", async () => {
    const el = document.createElement("contour-map-popup");
    el.setAttribute("title", "P");
    const para = document.createElement("p");
    para.textContent = "authored";
    el.appendChild(para);
    document.body.appendChild(el);
    expect(el.querySelector(".c-map-popup__body").textContent).toContain("authored");
    el.setAttribute("content", "changed");
    await Promise.resolve();
    // Authored children win over the content attribute and survive the rebuild.
    expect(el.querySelector(".c-map-popup__body").textContent).toContain("authored");
    el.remove();
  });
});

describe("heatmap shape and cell budget (U-21)", () => {
  beforeEach(async () => { await loadGeo(); });

  it("columns sets the grid width and values define the shape", () => {
    const el = mount("contour-heatmap", { values: JSON.stringify([1, 2, 3, 4, 5, 6]), columns: "3" });
    expect(el.style.gridTemplateColumns).toContain("3");
    expect(el.querySelectorAll(".c-heatmap__cell").length).toBe(6);
    el.remove();
  });

  it("emits contour:cap past the 200-cell budget", () => {
    const vals = Array.from({ length: 250 }, (_, i) => i);
    const el = document.createElement("contour-heatmap");
    el.setAttribute("values", JSON.stringify(vals));
    let cap = null;
    el.addEventListener("contour:cap", (e) => { cap = e.detail; });
    document.body.appendChild(el);
    expect(cap).toBeTruthy();
    expect(cap.total).toBe(250);
    expect(cap.shown).toBe(200);
    expect(el.querySelectorAll(".c-heatmap__cell").length).toBe(200);
    el.remove();
  });
});

describe("command palette control (U-22)", () => {
  beforeEach(async () => { await loadOverlays(); });

  it("the query attribute filters the visible items", () => {
    const el = mount("contour-command-palette", {
      items: JSON.stringify(["Zoom in", "Zoom out", "Reset"]),
      query: "zoom",
    });
    const visible = Array.from(el.querySelectorAll(".c-command-palette__item")).filter((it) => !it.hidden);
    expect(visible.length).toBe(2);
    el.remove();
  });

  it("execute(label) emits contour:select", () => {
    const el = mount("contour-command-palette", { items: JSON.stringify(["Alpha", "Beta"]) });
    let detail = null;
    el.addEventListener("contour:select", (e) => { detail = e.detail; });
    expect(el.execute("Beta")).toBe(true);
    expect(detail.label).toBe("Beta");
    el.remove();
  });
});

describe("legend selected/collapsible/aria (U-23)", () => {
  beforeEach(async () => { await loadLegend(); });

  it("selected highlights matching items and the list is named", () => {
    const el = mount("contour-legend", {
      items: JSON.stringify([{ label: "A", color: "#ff0000" }, { label: "B", color: "#0000ff" }]),
      selected: JSON.stringify(["A"]),
    });
    const sel = el.querySelector(".c-legend__item.is-selected");
    expect(sel).toBeTruthy();
    expect(sel.getAttribute("aria-current")).toBe("true");
    // The name belongs on the role="list" host, not on the inner wrapper.
    expect(el.getAttribute("aria-label")).toBeTruthy();
    el.remove();
  });

  it("collapsible renders a toggle that controls the list", async () => {
    const el = mount("contour-legend", { items: JSON.stringify(["A", "B"]), collapsible: "" });
    const toggle = el.querySelector(".c-legend__toggle");
    expect(toggle).toBeTruthy();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    toggle.click();
    await Promise.resolve();
    expect(el.querySelector(".c-legend__items").hidden).toBe(true);
    expect(el.querySelector(".c-legend__toggle").getAttribute("aria-expanded")).toBe("false");
    el.remove();
  });
});

describe("category controlled selection (U-24)", () => {
  beforeEach(async () => { await loadGauge(); });

  it("selected marks the option and each option carries a name", () => {
    const el = mount("contour-category", {
      items: JSON.stringify([{ label: "A", value: 1 }, { label: "B", value: 2 }]),
      selected: JSON.stringify(["B"]),
      sort: "alpha-asc",
    });
    const opts = el.querySelectorAll(".c-category__item");
    expect(opts[1].getAttribute("aria-selected")).toBe("true");
    expect(opts[0].getAttribute("aria-label")).toContain("A");
    el.remove();
  });

  it("adopts authored items in place instead of deleting them", () => {
    const el = document.createElement("contour-category");
    const a = document.createElement("div");
    a.className = "c-category__item";
    a.textContent = "Alpha";
    const b = document.createElement("div");
    b.className = "c-category__item";
    b.textContent = "Beta";
    el.appendChild(a);
    el.appendChild(b);
    document.body.appendChild(el);
    expect(el.contains(a)).toBe(true);
    expect(a.getAttribute("role")).toBe("option");
    expect(a.getAttribute("aria-label")).toContain("Alpha");
    el.remove();
  });

  it("list-label names the listbox", () => {
    const el = mount("contour-category", { items: JSON.stringify(["A"]), "list-label": "Regions" });
    expect(el.getAttribute("aria-label")).toBe("Regions");
    el.remove();
  });
});

describe("breadcrumb step event (U-25)", () => {
  beforeEach(async () => { await loadNav(); });

  it("a step link emits contour:step-select with index/label/href", () => {
    const el = mount("contour-breadcrumb", {
      label: "Trail",
      items: JSON.stringify([
        { label: "Home", href: "/" }, { label: "Maps", href: "/maps" }, { label: "Now" },
      ]),
    });
    let detail = null;
    el.addEventListener("contour:step-select", (e) => { detail = e.detail; });
    el.querySelector("nav a").click();
    expect(detail.index).toBe(0);
    expect(detail.label).toBe("Home");
    expect(el.querySelector("nav").getAttribute("aria-label")).toBe("Trail");
    el.remove();
  });
});

describe("range numeric input (U-26)", () => {
  beforeEach(async () => { await loadRange(); });

  it("show-inputs renders a numeric mirror of the slider value", () => {
    const el = mount("contour-range", { min: "0", max: "100", value: "40", "show-inputs": "" });
    const num = el.querySelector("input.c-range__number");
    expect(num).toBeTruthy();
    expect(num.value).toBe("40");
    el.remove();
  });
});

describe("grid/pivot table name (U-27)", () => {
  beforeEach(async () => { await loadGrid(); await loadSeries(); });

  it("data-grid table carries the label as its accessible name", () => {
    const el = mount("contour-data-grid", {
      label: "People",
      columns: JSON.stringify([{ key: "a", label: "A" }]),
      rows: JSON.stringify([{ a: 1 }]),
    });
    expect(el.querySelector("table.c-data-grid__table").getAttribute("aria-label")).toBe("People");
    el.remove();
  });

  it("pivot table carries the label as its accessible name", () => {
    const el = mount("contour-pivot", {
      label: "Pivot",
      data: JSON.stringify([{ row: "r1", col: "c1", value: 1 }]),
    });
    const table = el.querySelector("table.c-pivot__table");
    expect(table).toBeTruthy();
    expect(table.getAttribute("aria-label")).toBe("Pivot");
    el.remove();
  });
});

describe("KPI delta tone (U-28)", () => {
  beforeEach(async () => { await loadReadout(); });

  it("delta-tone overrides the polarity-derived tone", () => {
    const el = mount("contour-kpi", {
      value: "10", delta: "+5%", direction: "up", polarity: "good", "delta-tone": "bad",
    });
    expect(el.querySelector(".c-delta").className).toContain("c-delta--bad");
    el.remove();
  });
});

describe("generated control names (U-29)", () => {
  beforeEach(async () => { await loadTree(); await loadGeo(); });

  it("filter-bar input and toolbar accept labels", () => {
    const el = mount("contour-filter-bar", {
      input: "", modes: JSON.stringify(["draw", "erase"]),
      "input-label": "Search filters", "toolbar-label": "Draw modes",
    });
    expect(el.querySelector(".c-filter-bar__input").getAttribute("aria-label")).toBe("Search filters");
    expect(el.querySelector(".c-filter-bar__modes").getAttribute("aria-label")).toBe("Draw modes");
    el.remove();
  });

  it("measure unit select accepts a label", () => {
    const el = mount("contour-measure", { label: "Distance", value: "1", "unit-label": "Distance unit" });
    expect(el.querySelector(".c-measure__unit-select").getAttribute("aria-label")).toBe("Distance unit");
    el.remove();
  });
});

describe("split-view named slots (U-30)", () => {
  beforeEach(async () => { await loadInteraction(); });

  it("slot=left/right children are projected into their panes", () => {
    const el = document.createElement("contour-split-view");
    const left = document.createElement("div"); left.setAttribute("slot", "left"); left.textContent = "L";
    const right = document.createElement("div"); right.setAttribute("slot", "right"); right.textContent = "R";
    el.appendChild(left); el.appendChild(right);
    document.body.appendChild(el);
    expect(el.querySelector(".c-split-view__pane--left").contains(left)).toBe(true);
    expect(el.querySelector(".c-split-view__pane--right").contains(right)).toBe(true);
    el.remove();
  });
});

describe("tabs controlled active state (U-31)", () => {
  beforeEach(async () => { await loadNav(); });

  it("active selects an authored tab and hides the other panel", async () => {
    const el = document.createElement("contour-tabs");
    const b1 = document.createElement("button"); b1.setAttribute("role", "tab"); b1.textContent = "A";
    const b2 = document.createElement("button"); b2.setAttribute("role", "tab"); b2.textContent = "B";
    const p1 = document.createElement("div"); p1.className = "c-tabs__panel"; p1.textContent = "PA";
    const p2 = document.createElement("div"); p2.className = "c-tabs__panel"; p2.textContent = "PB";
    el.append(b1, b2, p1, p2);
    el.setAttribute("active", "1");
    document.body.appendChild(el);
    await Promise.resolve();
    expect(b2.getAttribute("aria-selected")).toBe("true");
    expect(b2.tabIndex).toBe(0);
    expect(p2.hidden).toBe(false);
    expect(p1.hidden).toBe(true);
    el.remove();
  });
});

describe("combobox list name + autocomplete (U-33)", () => {
  beforeEach(async () => { await loadCombobox(); });

  it("names the listbox and forwards autocomplete to the input", () => {
    const el = mount("contour-combobox", {
      options: JSON.stringify([{ label: "A", value: "a" }]),
      label: "Search categories",
      autocomplete: "off",
    });
    expect(el.querySelector(".c-combobox__list").getAttribute("aria-label")).toBe("Search categories");
    expect(el.querySelector(".c-combobox__input").getAttribute("autocomplete")).toBe("off");
    el.remove();
  });

  it("list-label overrides label for the listbox name", () => {
    const el = mount("contour-combobox", {
      options: JSON.stringify(["A", "B"]),
      label: "Cat",
      "list-label": "Search categories",
    });
    expect(el.querySelector(".c-combobox__list").getAttribute("aria-label")).toBe("Search categories");
    el.remove();
  });
});

describe("popup data:image source (U-34)", () => {
  beforeEach(async () => { await loadOverlays(); });

  it("keeps a data:image source instead of rewriting it to #", () => {
    const el = mount("contour-map-popup", { image: "data:image/png;base64,AAAA", "image-alt": "Inline" });
    expect(el.querySelector(".c-map-popup__image").getAttribute("src")).toBe("data:image/png;base64,AAAA");
    el.remove();
  });
});

describe("category search (U-35)", () => {
  beforeEach(async () => { await loadGauge(); });

  it("renders a search field that filters the items", () => {
    const el = mount("contour-category", {
      items: JSON.stringify([{ label: "Alpha", value: 2 }, { label: "Beta", value: 1 }]),
      search: "Filter",
      sort: "alpha-asc",
    });
    const s = el.querySelector(".c-category__search");
    expect(s).toBeTruthy();
    s.value = "alp";
    s.dispatchEvent(new Event("input", { bubbles: true }));
    const visible = Array.from(el.querySelectorAll(".c-category__item")).filter((i) => !i.hidden);
    expect(visible.length).toBe(1);
    expect(visible[0].textContent).toContain("Alpha");
    el.remove();
  });
});

describe("heatmap grid names (U-36)", () => {
  beforeEach(async () => { await loadGeo(); });

  it("gives rows and cells accessible names", () => {
    const el = mount("contour-heatmap", { values: JSON.stringify([1, 2, 3, 4]), columns: "2" });
    const rows = Array.from(el.querySelectorAll('[role="row"]'));
    const cells = Array.from(el.querySelectorAll('[role="gridcell"]'));
    expect(rows.length).toBe(2);
    rows.forEach((r) => expect(r.getAttribute("aria-label")).toBeTruthy());
    cells.forEach((c) => expect(c.getAttribute("aria-label")).toBeTruthy());
    el.remove();
  });
});

describe("filter-bar controlled value (U-37)", () => {
  beforeEach(async () => { await loadTree(); });

  it("reflects value onto the generated input", () => {
    const el = mount("contour-filter-bar", { input: "", value: "roads" });
    expect(el.querySelector(".c-filter-bar__input").value).toBe("roads");
    el.remove();
  });
});

describe("chart x-axis values (U-38)", () => {
  beforeEach(async () => { await loadChart(); });

  it("renders axis.x.values as tick labels", () => {
    const el = mount("contour-chart", {
      series: JSON.stringify([{ type: "bar", values: [1, 2, 3] }]),
      axis: JSON.stringify({ y: { domain: [0, 3] }, x: { values: ["A", "B", "C"], padding: 0.05 } }),
    });
    const ticks = el.querySelectorAll(".c-chart__x-tick");
    expect(ticks.length).toBe(3);
    expect(ticks[0].textContent).toBe("A");
    el.remove();
  });
});

describe("command palette item metadata (U-40)", () => {
  beforeEach(async () => { await loadOverlays(); });

  it("renders description and shortcut", () => {
    const el = mount("contour-command-palette", {
      items: JSON.stringify([{ label: "Zoom in", description: "Enlarge the view", shortcut: "Ctrl++" }]),
    });
    expect(el.querySelector(".c-command-palette__desc").textContent).toBe("Enlarge the view");
    expect(el.querySelector(".c-command-palette__shortcut").textContent).toBe("Ctrl++");
    el.remove();
  });
});

describe("tooltip placement (U-42)", () => {
  beforeEach(async () => { await loadTooltip(); });

  it("maps position/placement onto position-area", () => {
    const anchor = document.createElement("button");
    anchor.id = "tt-anchor";
    document.body.appendChild(anchor);
    const el = document.createElement("contour-tooltip");
    el.setAttribute("anchor", "#tt-anchor");
    el.setAttribute("text", "Tip");
    el.setAttribute("position", "bottom");
    document.body.appendChild(el);
    expect(el.style.getPropertyValue("position-area")).toBe("block-end");
    el.remove();
    anchor.remove();
  });
});

describe("command palette inline presentation (U-43)", () => {
  beforeEach(async () => { await loadOverlays(); });

  it("skips the popover top layer when presentation=inline", () => {
    const el = mount("contour-command-palette", {
      items: JSON.stringify(["Alpha"]),
      presentation: "inline",
    });
    expect(el.hasAttribute("popover")).toBe(false);
    expect(el.getAttribute("role")).toBe("region");
    expect(el.hasAttribute("aria-modal")).toBe(false);
    el.show();
    expect(el.classList.contains("is-open")).toBe(true);
    el.remove();
  });
});
