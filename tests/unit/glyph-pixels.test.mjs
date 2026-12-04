/**
 * @vitest-environment jsdom
 *
 * U8: `paintPurityRingPixels` paints the ring into an offscreen context and
 * returns the ImageData, for sprite-atlas pipelines that need pixels rather
 * than a live canvas. jsdom has no 2D context, so this drives the entry point
 * with a recording stub: the point is that the plumbing reaches
 * `getImageData(0, 0, size, size)` and returns that object, not that a pixel
 * is painted correctly (the ring painter is shared with the live glyph).
 */
import { describe, it, expect } from "vitest";
import { paintPurityRingPixels } from "../../src/js/wc/glyph.mjs";

function stubCtx() {
  const calls = [];
  const ctx = new Proxy({}, {
    get(_t, key) {
      if (key === "getImageData") {
        return (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4), x, y });
      }
      return (...args) => { calls.push([key, ...args]); };
    },
    set() { return true; },
  });
  return { ctx, calls };
}

describe("paintPurityRingPixels (U8)", () => {
  it("returns an ImageData-sized buffer for the requested sprite", () => {
    const { ctx, calls } = stubCtx();
    const out = paintPurityRingPixels({
      size: 48,
      concentration: 0.5,
      uncertainty: 1,
      canvas: { getContext: () => ctx },
    });
    expect(out.width).toBe(48);
    expect(out.height).toBe(48);
    expect(out.data.length).toBe(48 * 48 * 4);
    // It paints, not just allocates: arcs and a stroke reached the context.
    expect(calls.some(([name]) => name === "arc")).toBe(true);
    expect(calls.some(([name]) => name === "stroke")).toBe(true);
  });

  it("throws a named error when no canvas can be allocated", () => {
    const { ctx } = stubCtx();
    expect(() => paintPurityRingPixels({ size: 24, canvas: { getContext: () => ctx } })).not.toThrow();
    expect(() => paintPurityRingPixels({ size: 24, canvas: { getContext: () => null } })).toThrow(/getContext/);
  });
});