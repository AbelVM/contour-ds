/**
 * @vitest-environment jsdom
 *
 * R34-98 selected-tab reveal + focus preservation:
 *   - the selected tab carries aria-selected + tabindex 0;
 *   - a re-render while a tab is focused restores focus to the selected tab
 *     (the base class rebuilds the list, which would drop focus to <body>);
 *   - a re-render with no tab focused does not steal focus;
 *   - reveal never throws when scrollIntoView is unavailable (jsdom).
 */
import { describe, it, expect, beforeEach } from "vitest";
import "../../src/js/wc/navigation-menu.mjs"; // defines <contour-tabs>

const ITEMS = JSON.stringify(["One", "Two", "Three"]);

const mount = (items = ITEMS) => {
  const el = document.createElement("contour-tabs");
  el.setAttribute("items", items);
  document.body.appendChild(el);
  return el;
};

const selectedTab = (el) => el.querySelector('[role="tab"][aria-selected="true"]');

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("R34-98 tab reveal + focus", () => {
  it("marks the selected tab with aria-selected and tabindex 0", () => {
    const el = mount();
    const sel = selectedTab(el);
    expect(sel).not.toBeNull();
    expect(sel.tabIndex).toBe(0);
    const others = Array.from(el.querySelectorAll('[role="tab"]')).filter((t) => t !== sel);
    expect(others.every((t) => t.tabIndex === -1)).toBe(true);
  });

  it("restores focus to the selected tab after a re-render", () => {
    const el = mount();
    const sel = selectedTab(el);
    sel.focus();
    expect(document.activeElement).toBe(sel);
    // Re-render (observed attribute change) rebuilds the list.
    el.setAttribute("items", JSON.stringify(["One", "Two", "Three", "Four"]));
    const nextSel = selectedTab(el);
    expect(document.activeElement).toBe(nextSel);
  });

  it("does not steal focus when no tab was focused", () => {
    const el = mount();
    const outside = document.createElement("button");
    document.body.appendChild(outside);
    outside.focus();
    el.setAttribute("items", JSON.stringify(["A", "B"]));
    expect(document.activeElement).toBe(outside);
  });

  it("reveal does not throw without scrollIntoView", () => {
    // jsdom has no scrollIntoView; the try/catch must swallow it.
    expect(() => mount()).not.toThrow();
  });
});