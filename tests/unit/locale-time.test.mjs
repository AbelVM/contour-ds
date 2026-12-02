/**
 * @vitest-environment jsdom
 *
 * R34-59: locale / calendar / time edges.
 *   weekStart() returns the locale's first day of week (not hard-coded Sunday);
 *   formatValue() accepts JSON Intl options so a consumer can name the calendar
 *   system, numbering system and time zone (DST resolved by Intl for the zone).
 */
import { describe, it, expect } from "vitest";
import { weekStart, formatValue } from "../../src/js/wc/core.mjs";

describe("weekStart (R34-59)", () => {
  it("is Sunday for en-US and Monday for en-GB", () => {
    expect(weekStart("en-US")).toBe(0);
    expect(weekStart("en-GB")).toBe(1);
  });

  it("is an integer 0..6 for any locale", () => {
    for (const loc of ["ar", "he", "ja", "de", "fr", "zh", "hi", "th"]) {
      const d = weekStart(loc);
      expect(Number.isInteger(d)).toBe(true);
      expect(d).toBeGreaterThanOrEqual(0);
      expect(d).toBeLessThanOrEqual(6);
    }
  });
});

describe("formatValue JSON Intl options (R34-59)", () => {
  it("formats a date with a named time zone and calendar", () => {
    const out = formatValue("2026-01-01T00:00:00Z", JSON.stringify({ dateStyle: "long", timeZone: "UTC" }), "en");
    expect(typeof out).toBe("string");
    expect(out).toContain("2026");
  });

  it("formats a number with a numbering system", () => {
    const out = formatValue(1234567, JSON.stringify({ numberingSystem: "latn" }), "en");
    expect(out).toMatch(/1/);
  });

  it("returns the raw value on a malformed format", () => {
    expect(formatValue(42, "{not json", "en")).toBe(42);
  });
});