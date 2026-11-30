/**
 * @vitest-environment jsdom
 *
 * R32-14 / R32-17: the shared filter and scope affordances.
 *
 *   - `contour-filter-pill` renders its key/value parts and a removable button,
 *     and emits `contour:remove` with the filter identity when the button is
 *     clicked (the state a filter bar composes from).
 *   - `contour-widget-state` routes through the shared state renderers, so a
 *     widget shows loading / error / empty and keeps its slotted content when it
 *     has no state.
 *   - `contour-theme-scope` is the widget scope affordance: a titled region that
 *     re-derives the theme for its subtree and preserves slotted content.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/ui-atoms.mjs"); // contour-filter-pill
  await import("../../src/js/wc/data-series.mjs"); // contour-widget-state
  await import("../../src/js/wc/misc.mjs"); // contour-theme-scope
}
const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("filter pill state (contour-filter-pill, R32-14)", () => {
  it("renders key/value parts and a labelled remove button", () => {
    const el = mount("contour-filter-pill", { key: "Status", value: "Open", removable: "" });
    expect(el.querySelector(".c-filter-pill__key").textContent).toBe("Status");
    expect(el.querySelector(".c-filter-pill__value").textContent).toBe("Open");
    const btn = el.querySelector(".c-filter-pill__remove");
    expect(btn).toBeTruthy();
    expect(btn.getAttribute("aria-label")).toBeTruthy();
    el.remove();
  });

  it("emits contour:remove with the filter identity on click", () => {
    const el = mount("contour-filter-pill", { key: "Status", value: "Open", removable: "" });
    let detail;
    el.addEventListener("contour:remove", (e) => { detail = e.detail; });
    el.querySelector(".c-filter-pill__remove").click();
    expect(detail).toEqual({ key: "Status", value: "Open" });
    el.remove();
  });

  it("drops the key part when the key attribute is removed", () => {
    const el = mount("contour-filter-pill", { key: "Status", value: "Open" });
    el.removeAttribute("key");
    expect(el.querySelector(".c-filter-pill__key")).toBeNull();
    el.remove();
  });
});

describe("widget state surface (contour-widget-state, R32-14)", () => {
  it("shows a loading node when loading is set", () => {
    const el = mount("contour-widget-state", { loading: "" });
    expect(el.querySelector('[data-contour-state="loading"]')).toBeTruthy();
    el.remove();
  });

  it("keeps slotted content when it has no state", () => {
    const el = mount("contour-widget-state");
    const child = document.createElement("span");
    child.textContent = "content";
    el.appendChild(child);
    el.setAttribute("data-x", "1"); // trigger a re-render
    expect(el.querySelector('[data-contour-state="loading"]')).toBeNull();
    expect(el.textContent).toContain("content");
    el.remove();
  });
});

describe("widget scope (contour-theme-scope, R32-17)", () => {
  it("renders a title and preserves slotted content", () => {
    const el = mount("contour-theme-scope", { title: "Fleet" });
    const child = document.createElement("span");
    child.textContent = "body";
    el.appendChild(child);
    expect(el.querySelector(".c-theme-scope__title").textContent).toBe("Fleet");
    expect(el.textContent).toContain("body");
    el.remove();
  });
});