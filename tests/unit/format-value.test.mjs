/**
 * @vitest-environment jsdom
 *
 * R32-33: locale-aware value formatting. `formatValue` is the opt-in Intl door
 * for kpi/stat/readout/coordinate; the existing tests only proved the failure
 * paths (raw value returned). These pin real locale output: decimal
 * separators, currency, percent (mind the narrow no-break space), compact
 * notation, units, dates and a JSON options object.
 */
import { describe, it, expect, beforeAll } from "vitest";

const norm = (s) => String(s).replace(/[\u00a0\u202f]/g, " ");
let formatValue;
beforeAll(async () => {
  ({ formatValue } = await import("../../src/js/wc/core.mjs"));
});

describe("formatValue — locale aware", () => {
  it("uses the locale's decimal and group separators", () => {
    expect(norm(formatValue(1234.5, "number", "de-DE"))).toBe("1.234,5");
    expect(norm(formatValue(1234.5, "number", "en-US"))).toBe("1,234.5");
  });

  it("formats currency", () => {
    expect(norm(formatValue(1234.5, "currency", "en-US"))).toBe("$1,234.50");
  });

  it("formats percent, normalising the no-break space", () => {
    expect(norm(formatValue(0.25, "percent", "en-US"))).toBe("25%");
    expect(norm(formatValue(0.25, "percent", "de-DE"))).toBe("25 %");
  });

  it("formats compact notation", () => {
    expect(norm(formatValue(1500, "compact", "en-US"))).toMatch(/K/);
  });

  it("formats units", () => {
    expect(norm(formatValue(5, "unit", "en-US", "meter"))).toBe("5 m");
  });

  it("formats a date deterministically enough to carry a year", () => {
    expect(norm(formatValue("2024-03-05T12:00:00Z", "date", "en-US"))).toMatch(/2024/);
    expect(norm(formatValue("2024-03-05T12:00:00Z", "date", "de-DE"))).toMatch(/2024/);
  });

  it("accepts a JSON options object", () => {
    expect(norm(formatValue(0.12345, '{"maximumFractionDigits":2}', "en-US"))).toBe("0.12");
  });

  it("keeps a negative sign", () => {
    expect(norm(formatValue(-42, "number", "en-US"))).toBe("-42");
  });

  it("returns the raw value for an invalid locale rather than throwing", () => {
    // `en_US` is not a valid BCP-47 tag; Intl throws RangeError and the helper
    // catches it. (`not-a-locale` is accepted by Intl as a fallback, so it is
    // not a useful probe of the catch path.)
    expect(formatValue(42, "number", "en_US")).toBe(42);
  });
});