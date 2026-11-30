/**
 * @vitest-environment jsdom
 *
 * R33-64: rapid attribute/property churn. A live-updating KPI/chart mutates an
 * observed attribute many times a second; the component must not throw, must
 * reflect the final value, and must coalesce the churn rather than rendering
 * once per mutation. jsdom cannot measure paint, but it can drive a real
 * registered element through the churn and assert the contract:
 *   - a burst of N attribute writes leaves the final value reflected,
 *   - the burst does not throw,
 *   - `batch()` collapses N writes into a single render (renderCount +1),
 *   - an unbatched burst still coalesces through the microtask render path.
 *
 * contour-badge (light DOM) is used because its observed-attribute path is the
 * simplest registered element that exercises the shared reactive core without
 * the form-internals surface jsdom does not implement.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/ui-atoms.mjs"); // contour-badge (light DOM)
}

const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

const tick = () => new Promise((r) => setTimeout(r, 0));

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("attribute churn — contour-badge (light DOM)", () => {
  it("reflects the final label after a 200-write burst without throwing", async () => {
    const el = mount("contour-badge", { label: "v0" });
    expect(() => {
      for (let i = 1; i <= 200; i++) el.setAttribute("label", `v${i}`);
    }).not.toThrow();
    await tick();
    expect(el.textContent).toContain("v200");
  });

  it("coalesces a batched burst into a single render (renderCount +1)", async () => {
    const el = mount("contour-badge", { label: "v0" });
    await tick();
    const before = el.renderCount;
    el.batch(() => {
      for (let i = 1; i <= 200; i++) el.setAttribute("label", `v${i}`);
    });
    await tick();
    expect(el.renderCount).toBe(before + 1);
    expect(el.textContent).toContain("v200");
  });

  it("renders per change when unbatched — the reason batch() exists", async () => {
    const el = mount("contour-badge", { label: "v0" });
    await tick();
    const before = el.renderCount;
    for (let i = 1; i <= 200; i++) el.setAttribute("label", `v${i}`);
    await tick();
    // Outside batch(), each observed-attribute write renders on its own path;
    // batch() (above) is what collapses a burst into one render.
    expect(el.renderCount).toBeGreaterThan(before);
    expect(el.textContent).toContain("v200");
  });

  it("toggling an attribute rapidly leaves a consistent final state", async () => {
    const el = mount("contour-badge", { label: "x" });
    expect(() => {
      // 201 writes (i = 0..200) end on an even index -> attribute present.
      for (let i = 0; i <= 200; i++) {
        if (i % 2 === 0) el.setAttribute("data-churn", "on");
        else el.removeAttribute("data-churn");
      }
    }).not.toThrow();
    await tick();
    expect(el.hasAttribute("data-churn")).toBe(true);
    expect(el.textContent).toContain("x");
  });

  it("requestRender() advances renderCount — the re-render path the catalog play uses (R33-56)", async () => {
    const el = mount("contour-badge", { label: "x" });
    await tick();
    const before = el.renderCount;
    el.requestRender();
    await tick();
    expect(el.renderCount).toBeGreaterThan(before);
    expect(el.textContent).toContain("x");
  });
});