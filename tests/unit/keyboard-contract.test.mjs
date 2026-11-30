/**
 * @vitest-environment jsdom
 *
 * R32-02: the per-element keyboard contract. Composite controls (tabs, menu,
 * command, radio group, …) all route their arrow/Home/End/Enter handling through
 * the shared `navKey` helper, so pinning it pins the keyboard model every one of
 * them inherits: arrows move focus (and wrap), Home/End jump, Enter/Space commit,
 * and RTL flips the horizontal axis. A regression here is a regression in every
 * composite control at once.
 */
import { describe, it, expect } from "vitest";
import { navKey } from "../../src/js/wc/core.mjs";

const key = (k) => new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true });

function setup(n = 3) {
  document.body.innerHTML = "";
  const items = [];
  for (let i = 0; i < n; i++) {
    const b = document.createElement("button");
    b.textContent = String(i);
    document.body.appendChild(b);
    items.push(b);
  }
  return items;
}

describe("shared keyboard contract — navKey (R32-02)", () => {
  it("ArrowRight/ArrowDown advance focus and wrap at the end", () => {
    const items = setup();
    items[0].focus();
    let nav = [];
    navKey(key("ArrowRight"), items, { onNavigate: (i) => nav.push(i) });
    expect(document.activeElement).toBe(items[1]);
    items[2].focus();
    navKey(key("ArrowRight"), items, {});
    expect(document.activeElement).toBe(items[0]); // wrapped
  });

  it("ArrowLeft/ArrowUp move back and wrap at the start", () => {
    const items = setup();
    items[0].focus();
    navKey(key("ArrowLeft"), items, {});
    expect(document.activeElement).toBe(items[2]); // wrapped back
    items[1].focus();
    navKey(key("ArrowUp"), items, {});
    expect(document.activeElement).toBe(items[0]);
  });

  it("Home/End jump to the ends when wrapping is on", () => {
    const items = setup();
    items[1].focus();
    navKey(key("End"), items, {});
    expect(document.activeElement).toBe(items[2]);
    navKey(key("Home"), items, {});
    expect(document.activeElement).toBe(items[0]);
  });

  it("RTL flips the horizontal axis (ArrowLeft advances)", () => {
    const items = setup();
    items[0].focus();
    navKey(key("ArrowLeft"), items, { rtl: true });
    expect(document.activeElement).toBe(items[1]);
  });

  it("Enter commits the current item via onKey", () => {
    const items = setup();
    items[1].focus();
    let committed = null;
    navKey(key("Enter"), items, { onKey: (k, idx) => { committed = idx; } });
    expect(committed).toBe(1);
  });

  it("is a no-op when focus is outside the item set", () => {
    const items = setup();
    const outside = document.createElement("button");
    document.body.appendChild(outside);
    outside.focus();
    let navigated = false;
    navKey(key("ArrowRight"), items, { onNavigate: () => { navigated = true; } });
    expect(navigated).toBe(false);
    expect(document.activeElement).toBe(outside);
  });
});