/**
 * @vitest-environment jsdom
 *
 * R37-025: contour-isoline-field traces a seeded field with marching squares.
 * Deterministic per seed (screenshot-stable), level count honoured, and the
 * SVG is decorative (aria-hidden). Lines of one field never cross by
 * construction (level sets of a continuous field are disjoint).
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/map.mjs"); }

const mount = (attrs = {}) => {
  const el = document.createElement("contour-isoline-field");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("isoline field (contour-isoline-field, R37-025)", () => {
  it("renders one path per level inside an aria-hidden svg", () => {
    const el = mount({ seed: "7", levels: "7" });
    const svg = el.querySelector("svg");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("viewBox")).toBe("0 0 400 300");
    const paths = el.querySelectorAll("path");
    expect(paths.length).toBeGreaterThan(3);
    expect(paths.length).toBeLessThanOrEqual(7);
    for (const p of paths) expect(p.getAttribute("d")).toMatch(/^M[\d.]+ [\d.]+L/);
    el.remove();
  });

  it("is deterministic per seed and differs across seeds", () => {
    const a = mount({ seed: "7" });
    const dA = a.querySelector("path").getAttribute("d");
    const b = mount({ seed: "7" });
    const dB = b.querySelector("path").getAttribute("d");
    const c = mount({ seed: "42" });
    const dC = c.querySelector("path").getAttribute("d");
    expect(dB).toBe(dA);
    expect(dC).not.toBe(dA);
    a.remove(); b.remove(); c.remove();
  });

  it("honours the levels attribute (clamped 1..12)", () => {
    const el = mount({ seed: "3", levels: "3" });
    expect(el.querySelectorAll("path").length).toBeLessThanOrEqual(3);
    el.setAttribute("levels", "99");
    expect(el.querySelectorAll("path").length).toBeLessThanOrEqual(12);
    el.remove();
  });
});
