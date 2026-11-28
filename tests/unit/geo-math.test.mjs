/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from "vitest";

describe("geo maths", () => {
  it("wraps a longitude into [-180, 180)", async () => {
    const { normaliseLng } = await import("../../src/js/wc/core.mjs");
    expect(normaliseLng(190)).toBeCloseTo(-170, 6);
    expect(normaliseLng(-190)).toBeCloseTo(170, 6);
    expect(normaliseLng(540)).toBeCloseTo(180 - 360 + 0, 6);
    expect(normaliseLng(0)).toBe(0);
    expect(Number.isNaN(normaliseLng("east"))).toBe(true);
  });

  it("unwraps a box that crosses the antimeridian", async () => {
    const { unwrapBounds } = await import("../../src/js/wc/core.mjs");
    const crossing = unwrapBounds({ west: 170, south: -10, east: -170, north: 10 });
    // west > east is the engine's own encoding for a crossing; the unwrapped
    // box keeps the span positive and says which case it is.
    expect(crossing.crossesAntimeridian).toBe(true);
    expect(crossing.west).toBeCloseTo(170, 6);
    expect(crossing.east).toBeCloseTo(190, 6);
    expect(crossing.east - crossing.west).toBeCloseTo(20, 6);

    const ordinary = unwrapBounds({ west: -10, south: 40, east: 30, north: 60 });
    expect(ordinary.crossesAntimeridian).toBe(false);
    expect(ordinary.east - ordinary.west).toBeCloseTo(40, 6);
  });

  it("clamps a latitude to the Mercator domain", async () => {
    const { clampLat, MERCATOR_MAX_LAT } = await import("../../src/js/wc/core.mjs");
    expect(clampLat(90)).toBeCloseTo(MERCATOR_MAX_LAT, 6);
    expect(clampLat(-90)).toBeCloseTo(-MERCATOR_MAX_LAT, 6);
    expect(clampLat(45)).toBe(45);
    expect(Number.isNaN(clampLat(undefined))).toBe(true);
  });

  it("keeps mercatorResolution finite at the pole", async () => {
    const { mercatorResolution, MERCATOR_MAX_LAT } = await import("../../src/js/wc/core.mjs");
    const atPole = mercatorResolution(90, 10);
    const atLimit = mercatorResolution(MERCATOR_MAX_LAT, 10);
    expect(Number.isFinite(atPole)).toBe(true);
    expect(atPole).toBeCloseTo(atLimit, 9);
    expect(atPole).toBeGreaterThan(1);
    expect(Number.isNaN(mercatorResolution("north", 10))).toBe(true);
  });
});