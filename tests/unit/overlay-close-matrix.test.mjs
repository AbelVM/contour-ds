/**
 * @vitest-environment jsdom
 *
 * R34-07 / R34-36: a close matrix across the popover families and a remount
 * stress for their triggers. jsdom has no native popover, so the native toggle
 * transition is dispatched by hand — the component's canonical open/close path
 * is what is under test. The remount arm spies on document keydown listeners to
 * prove they stay flat (trigger identity + document listeners must not grow).
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/ui-overlays.mjs"); // popover, hover-card
  await import("../../src/js/wc/ui-feedback.mjs"); // tooltip
}
beforeEach(async () => { document.body.innerHTML = ""; await load(); });

const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const fire = (el, type, newState) => el.dispatchEvent(Object.assign(new Event(type), { newState }));

describe("native close matrix (R34-07)", () => {
  it("contour-popover: beforetoggle open then closed emits one close, clears is-open", () => {
    const el = mount("contour-popover", { content: "x" });
    const opens = [], closes = [];
    el.addEventListener("contour:open", () => opens.push(1));
    el.addEventListener("contour:close", () => closes.push(1));
    fire(el, "beforetoggle", "open");
    expect(opens.length).toBe(1);
    fire(el, "beforetoggle", "closed");
    expect(closes.length).toBe(1);
    expect(el.classList.contains("is-open")).toBe(false);
    fire(el, "beforetoggle", "closed"); // repeated close is a no-op
    expect(closes.length).toBe(1);
  });

  it("contour-hover-card: Escape closes an open card and emits one close", () => {
    const anchor = document.createElement("button");
    anchor.id = "hc-anchor";
    document.body.appendChild(anchor);
    const el = mount("contour-hover-card", { anchor: "#hc-anchor", content: "hi" });
    const closes = [];
    el.addEventListener("contour:close", () => closes.push(1));
    el.classList.add("is-open"); // simulate open (no native popover in jsdom)
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(closes.length).toBe(1);
    expect(el.classList.contains("is-open")).toBe(false);
  });
});

describe("remount stress (R34-36)", () => {
  it("contour-popover: document keydown listeners stay flat across 40 remounts", () => {
    const anchor = document.createElement("button");
    anchor.id = "pop-anchor";
    document.body.appendChild(anchor);
    const el = mount("contour-popover", { anchor: "#pop-anchor", content: "x" });

    const realAdd = document.addEventListener.bind(document);
    const realRemove = document.removeEventListener.bind(document);
    let added = 0, removed = 0;
    document.addEventListener = (t, fn, o) => { if (t === "keydown") added++; return realAdd(t, fn, o); };
    document.removeEventListener = (t, fn, o) => { if (t === "keydown") removed++; return realRemove(t, fn, o); };
    try {
      for (let i = 0; i < 40; i++) { el.remove(); document.body.appendChild(el); }
    } finally {
      document.addEventListener = realAdd;
      document.removeEventListener = realRemove;
    }
    // Every keydown listener added on (re)connect is removed on disconnect.
    expect(added).toBe(removed);
  });
});