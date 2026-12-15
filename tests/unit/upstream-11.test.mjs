/**
 * @vitest-environment jsdom
 *
 * Upstream (contour-ds) change requests from review_11.md section 10 that
 * landed as real Contour-DS gaps in 1.16.0. Each test pins one requested
 * capability so a later refactor cannot silently drop it.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function loadList() { await import("../../src/js/wc/ui-lists.mjs"); }
async function loadOverlays() { await import("../../src/js/wc/ui-overlays.mjs"); }
async function loadShell() { await import("../../src/js/wc/navigation-shell.mjs"); }

const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(() => { document.body.innerHTML = ""; });

describe("virtual-list capacity indicator (U-11)", () => {
  beforeEach(async () => { await loadList(); });

  it("caps the data set and renders a status line past the cap", () => {
    const items = Array.from({ length: 10 }, (_, i) => "row " + i);
    const el = mount("contour-virtual-list", { items: JSON.stringify(items), capacity: "4" });
    const line = el.querySelector(".c-virtual-list__capacity");
    expect(line).toBeTruthy();
    expect(line.getAttribute("role")).toBe("status");
    expect(line.textContent).toContain("4");
    expect(line.textContent).toContain("10");
    el.remove();
  });

  it("emits contour:cap once with shown/total", async () => {
    const items = Array.from({ length: 10 }, (_, i) => i);
    const el = document.createElement("contour-virtual-list");
    el.setAttribute("items", JSON.stringify(items));
    let cap = null;
    el.addEventListener("contour:cap", (e) => { cap = e.detail; });
    document.body.appendChild(el);
    el.setAttribute("capacity", "4");
    await Promise.resolve();
    expect(cap).toBeTruthy();
    expect(cap.shown).toBe(4);
    expect(cap.total).toBe(10);
    el.remove();
  });

  it("shows no capacity line when the list fits", () => {
    const el = mount("contour-virtual-list", { items: JSON.stringify(["a", "b"]), capacity: "4" });
    expect(el.querySelector(".c-virtual-list__capacity")).toBeNull();
    el.remove();
  });
});

describe("map-popup cluster list/detail contract (U-77)", () => {
  beforeEach(async () => { await loadOverlays(); });

  it("renders cluster items as selectable options with stable ids", () => {
    const el = mount("contour-map-popup", {
      title: "P",
      "cluster-count": "3",
      "cluster-expanded": "",
      "cluster-items": JSON.stringify([{ id: "a", label: "Alpha" }, { id: "b", label: "Beta" }]),
    });
    const opts = el.querySelectorAll(".c-map-popup__cluster-item");
    expect(opts.length).toBe(2);
    const list = el.querySelector(".c-map-popup__cluster-list");
    expect(list.getAttribute("role")).toBe("listbox");
    opts.forEach((o) => {
      expect(o.getAttribute("role")).toBe("option");
      expect(o.dataset.clusterId).toBeTruthy();
    });
    expect(opts[0].dataset.clusterId).toBe("a");
    el.remove();
  });

  it("selecting an option reflects cluster-selected and emits contour:cluster-select", () => {
    const el = mount("contour-map-popup", {
      title: "P",
      "cluster-count": "3",
      "cluster-expanded": "",
      "cluster-items": JSON.stringify([{ id: "a", label: "Alpha" }, { id: "b", label: "Beta" }]),
    });
    let detail = null;
    el.addEventListener("contour:cluster-select", (e) => { detail = e.detail; });
    const opts = el.querySelectorAll(".c-map-popup__cluster-item");
    opts[1].click();
    expect(detail).toBeTruthy();
    expect(detail.id).toBe("b");
    expect(detail.label).toContain("Beta");
    expect(el.getAttribute("cluster-selected")).toBe("b");
    expect(opts[1].getAttribute("aria-selected")).toBe("true");
    expect(opts[0].getAttribute("aria-selected")).toBe("false");
    el.remove();
  });
});

describe("toolbar scope / form / disabled / loading (U-86)", () => {
  beforeEach(async () => { await loadShell(); });

  it("reflects the app-level scope as data-scope", async () => {
    const el = mount("contour-toolbar", { actions: JSON.stringify(["Save"]), scope: "editor" });
    expect(el.getAttribute("data-scope")).toBe("editor");
    el.removeAttribute("scope");
    await Promise.resolve();
    expect(el.hasAttribute("data-scope")).toBe(false);
    el.remove();
  });

  it("associates generated buttons with a form and name", () => {
    const el = mount("contour-toolbar", {
      actions: JSON.stringify([{ label: "Save" }]),
      form: "f1",
      name: "commit",
    });
    const btn = el.querySelector(".c-toolbar__btn");
    expect(btn.getAttribute("form")).toBe("f1");
    expect(btn.getAttribute("name")).toBe("commit");
    el.remove();
  });

  it("host disabled/loading disables every action and marks aria-busy", async () => {
    const el = mount("contour-toolbar", { actions: JSON.stringify(["A", "B"]), loading: "" });
    expect(el.getAttribute("aria-busy")).toBe("true");
    Array.from(el.querySelectorAll(".c-toolbar__btn")).forEach((b) => expect(b.disabled).toBe(true));
    el.setAttribute("disabled", "");
    el.removeAttribute("loading");
    await Promise.resolve();
    expect(el.hasAttribute("aria-busy")).toBe(false);
    el.remove();
  });

  it("per-action disabled flag disables only that action", () => {
    const el = mount("contour-toolbar", {
      actions: JSON.stringify([{ label: "A", disabled: true }, { label: "B" }]),
    });
    const btns = el.querySelectorAll(".c-toolbar__btn");
    expect(btns[0].disabled).toBe(true);
    expect(btns[1].disabled).toBe(false);
    el.remove();
  });
});

describe("widget-state controlled state machine (U-75)", () => {
  beforeEach(async () => { await import("../../src/js/wc/data-series.mjs"); });

  it("derives data-state from the load flags", async () => {
    const el = mount("contour-widget-state", { loading: "" });
    expect(el.getAttribute("data-state")).toBe("loading");
    el.setAttribute("state", "error");
    await Promise.resolve();
    expect(el.getAttribute("data-state")).toBe("error");
    el.remove();
  });

  it("emits contour:state-change when the effective state changes", async () => {
    const el = document.createElement("contour-widget-state");
    let detail = null;
    el.addEventListener("contour:state-change", (e) => { detail = e.detail; });
    document.body.appendChild(el);
    el.setAttribute("state", "partial");
    await Promise.resolve();
    expect(detail).toBeTruthy();
    expect(detail.state).toBe("partial");
    el.remove();
  });
});

describe("map-legend collision/capacity accounting (U-81)", () => {
  beforeEach(async () => { await import("../../src/js/wc/map.mjs"); });

  it("renders a role=status collision line from placed/candidate/dropped", () => {
    const el = mount("contour-map-legend", {
      label: "Labels",
      placed: "12",
      candidate: "40",
      dropped: "28",
    });
    const line = el.querySelector(".c-map-legend__collision");
    expect(line).toBeTruthy();
    expect(line.getAttribute("role")).toBe("status");
    expect(line.textContent).toContain("12");
    expect(line.textContent).toContain("28");
    el.remove();
  });

  it("shows no collision line without counts", () => {
    const el = mount("contour-map-legend", { label: "Labels" });
    expect(el.querySelector(".c-map-legend__collision")).toBeNull();
    el.remove();
  });
});

describe("spatial-filter validation state (U-84)", () => {
  beforeEach(async () => { await import("../../src/js/wc/navigation-tree.mjs"); });

  it("reflects data-validation and renders a role=alert message", () => {
    const el = mount("contour-spatial-filter", { validation: "Self-intersecting polygon" });
    expect(el.getAttribute("data-validation")).toBe("Self-intersecting polygon");
    const alert = el.querySelector(".c-spatial-filter__validation");
    expect(alert.getAttribute("role")).toBe("alert");
    el.remove();
  });
});

describe("tooltip Escape fallback (U-87)", () => {
  beforeEach(async () => { await import("../../src/js/wc/ui-feedback.mjs"); });

  it("closes the non-popover fallback on Escape", async () => {
    const el = mount("contour-tooltip", { text: "Hint", trigger: "click" });
    // Force the non-popover fallback path.
    el.showPopover = undefined;
    el.classList.add("is-open");
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(el.classList.contains("is-open")).toBe(false);
    el.remove();
  });
});