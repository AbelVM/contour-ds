/**
 * @vitest-environment jsdom
 *
 * R33-42: component state serialization. `toJSON()` captures the
 * author-controlled surface (present observed attributes) and `fromJSON()`
 * restores it — the state a host copies, shares or undoes.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/ui-atoms.mjs"); // contour-badge
  await import("../../src/js/wc/forms-input.mjs"); // contour-input
}
const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("state serialization (R33-42)", () => {
  it("toJSON captures present observed attributes only", () => {
    const el = mount("contour-badge", { label: "New", variant: "primary" });
    const json = el.toJSON();
    expect(json).toEqual({ label: "New", variant: "primary" });
    expect(json.size).toBeUndefined(); // absent attribute omitted
  });

  it("fromJSON restores state onto a fresh element", () => {
    const a = mount("contour-badge", { label: "Hello", variant: "accent" });
    const snapshot = a.toJSON();
    const b = mount("contour-badge", { label: "Default" });
    b.fromJSON(snapshot);
    expect(b.getAttribute("label")).toBe("Hello");
    expect(b.getAttribute("variant")).toBe("accent");
    expect(b.textContent).toContain("Hello");
  });

  it("fromJSON clears attributes set to null and ignores non-objects", () => {
    const el = mount("contour-badge", { label: "X", variant: "primary" });
    el.fromJSON({ variant: null });
    expect(el.hasAttribute("variant")).toBe(false);
    expect(() => el.fromJSON(null)).not.toThrow();
    expect(el.getAttribute("label")).toBe("X");
  });

  it("round-trips through JSON.stringify", () => {
    const el = mount("contour-badge", { label: "Persist", size: "sm" });
    const restored = mount("contour-badge");
    restored.fromJSON(JSON.parse(JSON.stringify(el.toJSON())));
    expect(restored.getAttribute("label")).toBe("Persist");
    expect(restored.getAttribute("size")).toBe("sm");
  });
});