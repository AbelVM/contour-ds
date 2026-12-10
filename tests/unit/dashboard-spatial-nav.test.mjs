/**
 * @vitest-environment jsdom
 *
 * R37-104 spatial keyboard navigation for dashboard grids.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

async function load() {
  await import("../../src/js/wc/dashboard.mjs");
  await import("../../src/js/wc/layout.mjs");
}
beforeEach(async () => {
  document.body.innerHTML = "";
  await load();
});

const mount = (tag, attrs = {}, children = []) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  children.forEach((c) => el.appendChild(c));
  document.body.appendChild(el);
  return el;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makePanel(title, innerHTML = "") {
  const panel = document.createElement("div");
  panel.className = "c-panel";
  panel.style.minHeight = "150px";
  panel.innerHTML = `<header class="c-panel__header"><h3 class="c-panel__title">${title}</h3></header><div class="c-panel__body">${innerHTML}</div>`;
  return panel;
}

function stubRects(widgets, layout) {
  widgets.forEach((w, i) => {
    const r = layout[i] || { left: 0, top: 0, width: 200, height: 150 };
    w.getBoundingClientRect = vi.fn(() => ({
      left: r.left, top: r.top, width: r.width, height: r.height,
      right: r.left + r.width, bottom: r.top + r.height,
      x: r.left, y: r.top, toJSON: () => ({})
    }));
  });
}

describe("spatial navigation (R37-104)", () => {
  it("opts in via data-spatial-nav and sets roles/tabindex", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1"), makePanel("W2"), makePanel("W3"), makePanel("W4")
    ]);
    await sleep(20);
    expect(grid.getAttribute("role")).toBe("group");
    expect(grid.getAttribute("tabindex")).toBe("0");
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    expect(widgets[0].hasAttribute("role")).toBe(false);
    expect(widgets[0].getAttribute("tabindex")).toBe("0");
    expect(widgets[1].getAttribute("tabindex")).toBe("-1");
    expect(widgets[2].getAttribute("tabindex")).toBe("-1");
    expect(widgets[3].getAttribute("tabindex")).toBe("-1");
  });

  it("does nothing without data-spatial-nav", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2" }, [
      makePanel("W1"), makePanel("W2")
    ]);
    await sleep(20);
    expect(grid.getAttribute("role")).toBeNull();
    expect(grid.getAttribute("tabindex")).toBeNull();
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    expect(widgets[0].hasAttribute("role")).toBe(false);
    expect(widgets[0].hasAttribute("tabindex")).toBe(false);
  });

  it("ArrowRight moves focus to widget on the right", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1"), makePanel("W2"), makePanel("W3"), makePanel("W4")
    ]);
    await sleep(20);
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    stubRects(widgets, [
      { left: 0, top: 0, width: 200, height: 150 },
      { left: 210, top: 0, width: 200, height: 150 },
      { left: 0, top: 160, width: 200, height: 150 },
      { left: 210, top: 160, width: 200, height: 150 },
    ]);
    widgets[0].focus();
    await sleep(10);
    expect(document.activeElement).toBe(widgets[0]);
    const e = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true });
    widgets[0].dispatchEvent(e);
    await sleep(10);
    expect(document.activeElement).toBe(widgets[1]);
    expect(widgets[0].getAttribute("tabindex")).toBe("-1");
    expect(widgets[1].getAttribute("tabindex")).toBe("0");
  });

  it("ArrowDown moves focus to widget below", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1"), makePanel("W2"), makePanel("W3"), makePanel("W4")
    ]);
    await sleep(20);
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    stubRects(widgets, [
      { left: 0, top: 0, width: 200, height: 150 },
      { left: 210, top: 0, width: 200, height: 150 },
      { left: 0, top: 160, width: 200, height: 150 },
      { left: 210, top: 160, width: 200, height: 150 },
    ]);
    widgets[0].focus();
    await sleep(10);
    const e = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true });
    widgets[0].dispatchEvent(e);
    await sleep(10);
    expect(document.activeElement).toBe(widgets[2]);
    expect(widgets[0].getAttribute("tabindex")).toBe("-1");
    expect(widgets[2].getAttribute("tabindex")).toBe("0");
  });

  it("ArrowLeft and ArrowUp move focus in reverse directions", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1"), makePanel("W2"), makePanel("W3"), makePanel("W4")
    ]);
    await sleep(20);
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    stubRects(widgets, [
      { left: 0, top: 0, width: 200, height: 150 },
      { left: 210, top: 0, width: 200, height: 150 },
      { left: 0, top: 160, width: 200, height: 150 },
      { left: 210, top: 160, width: 200, height: 150 },
    ]);
    widgets[3].focus();
    await sleep(10);
    let e = new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true });
    widgets[3].dispatchEvent(e);
    await sleep(10);
    expect(document.activeElement).toBe(widgets[2]);
    e = new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true });
    widgets[2].dispatchEvent(e);
    await sleep(10);
    expect(document.activeElement).toBe(widgets[0]);
  });

  it("Enter on widget dives into first focusable child", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1", '<button class="c-btn" data-testid="btn">Action</button>'),
      makePanel("W2")
    ]);
    await sleep(20);
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    stubRects(widgets, [
      { left: 0, top: 0, width: 200, height: 150 },
      { left: 210, top: 0, width: 200, height: 150 },
    ]);
    widgets[0].focus();
    await sleep(10);
    const e = new KeyboardEvent("keydown", { key: "Enter", bubbles: true });
    widgets[0].dispatchEvent(e);
    await sleep(10);
    const btn = widgets[0].querySelector("[data-testid='btn']");
    expect(document.activeElement).toBe(btn);
    expect(widgets[0].getAttribute("tabindex")).toBe("-1");
  });

  it("Space on widget dives into first focusable child", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1", '<button class="c-btn" data-testid="btn">Action</button>'),
      makePanel("W2")
    ]);
    await sleep(20);
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    stubRects(widgets, [
      { left: 0, top: 0, width: 200, height: 150 },
      { left: 210, top: 0, width: 200, height: 150 },
    ]);
    widgets[0].focus();
    await sleep(10);
    const e = new KeyboardEvent("keydown", { key: " ", bubbles: true });
    widgets[0].dispatchEvent(e);
    await sleep(10);
    const btn = widgets[0].querySelector("[data-testid='btn']");
    expect(document.activeElement).toBe(btn);
  });

  it("Escape from inner control returns focus to widget", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1", '<button class="c-btn" data-testid="btn">Action</button>'),
      makePanel("W2")
    ]);
    await sleep(20);
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    stubRects(widgets, [
      { left: 0, top: 0, width: 200, height: 150 },
      { left: 210, top: 0, width: 200, height: 150 },
    ]);
    widgets[0].focus();
    await sleep(10);
    let e = new KeyboardEvent("keydown", { key: "Enter", bubbles: true });
    widgets[0].dispatchEvent(e);
    await sleep(10);
    const btn = widgets[0].querySelector("[data-testid='btn']");
    expect(document.activeElement).toBe(btn);
    e = new KeyboardEvent("keydown", { key: "Escape", bubbles: true });
    btn.dispatchEvent(e);
    await sleep(10);
    expect(document.activeElement).toBe(widgets[0]);
  });

  it("ignores arrow keys when typing in input (typing guard)", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1", '<input class="c-input" placeholder="Type...">'),
      makePanel("W2")
    ]);
    await sleep(20);
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    stubRects(widgets, [
      { left: 0, top: 0, width: 200, height: 150 },
      { left: 210, top: 0, width: 200, height: 150 },
    ]);
    const input = widgets[0].querySelector("input");
    input.focus();
    await sleep(10);
    expect(document.activeElement).toBe(input);
    const e = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true });
    grid.dispatchEvent(e);
    await sleep(10);
    expect(document.activeElement).toBe(input);
  });

  it("ignores arrow keys when modifier keys pressed", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1"), makePanel("W2")
    ]);
    await sleep(20);
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    stubRects(widgets, [
      { left: 0, top: 0, width: 200, height: 150 },
      { left: 210, top: 0, width: 200, height: 150 },
    ]);
    widgets[0].focus();
    await sleep(10);
    const e = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, ctrlKey: true });
    grid.dispatchEvent(e);
    await sleep(10);
    expect(document.activeElement).toBe(widgets[0]);
  });

  it("ignores arrows when focus is on descendant that handles arrows (e.g., slider)", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1", '<input type="range" class="c-slider">'),
      makePanel("W2")
    ]);
    await sleep(20);
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    stubRects(widgets, [
      { left: 0, top: 0, width: 200, height: 150 },
      { left: 210, top: 0, width: 200, height: 150 },
    ]);
    const slider = widgets[0].querySelector("input[type=range]");
    slider.focus();
    await sleep(10);
    const e = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true });
    grid.dispatchEvent(e);
    await sleep(10);
    expect(document.activeElement).toBe(slider);
  });

  it("focusin on widget updates roving tabindex", async () => {
    const grid = mount("contour-dashboard-grid", { cols: "2", "data-spatial-nav": "" }, [
      makePanel("W1"), makePanel("W2")
    ]);
    await sleep(20);
    const widgets = grid.querySelectorAll(":scope > .c-panel");
    widgets[0].focus();
    await sleep(10);
    expect(widgets[0].getAttribute("tabindex")).toBe("0");
    expect(widgets[1].getAttribute("tabindex")).toBe("-1");
    widgets[1].focus();
    await sleep(10);
    expect(widgets[0].getAttribute("tabindex")).toBe("-1");
    expect(widgets[1].getAttribute("tabindex")).toBe("0");
  });
});