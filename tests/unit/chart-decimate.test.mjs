/**
 * R32-12: the streaming buffer must preserve the shape of a numeric series —
 * its endpoints and its extrema — instead of stepping over short spikes with a
 * fixed stride. `decimateMinMax` is the pure helper the chart's capBuffer uses.
 */
import { describe, it, expect } from "vitest";
import { decimateMinMax } from "../../src/js/wc/svg.mjs";

describe("decimateMinMax", () => {
  it("returns a copy untouched when the input already fits", () => {
    const input = [1, 2, 3];
    const out = decimateMinMax(input, 10);
    expect(out).toEqual(input);
    expect(out).not.toBe(input);
  });

  it("never exceeds the cap and keeps the endpoints", () => {
    const input = Array.from({ length: 5000 }, (_, i) => Math.sin(i / 50));
    const out = decimateMinMax(input, 600);
    expect(out.length).toBeLessThanOrEqual(600);
    expect(out[0]).toBe(input[0]);
    expect(out[out.length - 1]).toBe(input[input.length - 1]);
  });

  it("keeps a one-sample spike and trough that a fixed stride would skip", () => {
    const input = Array.from({ length: 5000 }, (_, i) => Math.sin(i / 50));
    input[1234] = -999; // trough
    input[2500] = 999; // spike
    const out = decimateMinMax(input, 600);
    expect(out).toContain(999);
    expect(out).toContain(-999);
    expect(Math.max(...out)).toBe(999);
    expect(Math.min(...out)).toBe(-999);
  });

  it("preserves input order (indices are emitted ascending)", () => {
    const input = Array.from({ length: 2000 }, (_, i) => (i % 7 === 0 ? 100 : i % 13 === 0 ? -100 : 0));
    const out = decimateMinMax(input, 300);
    // Every emitted value must exist at an index strictly after the previous
    // picked one; verify against the original sequence.
    let cursor = -1;
    for (const v of out) {
      let found = -1;
      for (let i = cursor + 1; i < input.length; i++) {
        if (input[i] === v) { found = i; break; }
      }
      expect(found).toBeGreaterThan(cursor);
      cursor = found;
    }
    expect(out.length).toBeLessThanOrEqual(300);
  });

  it("handles a tiny cap with a stride fallback", () => {
    const input = Array.from({ length: 100 }, (_, i) => i);
    const out = decimateMinMax(input, 3);
    expect(out.length).toBeLessThanOrEqual(4);
    expect(out[0]).toBe(0);
    expect(out[out.length - 1]).toBe(99);
  });
});