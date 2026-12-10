/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach } from "vitest";
import { readUrlState, writeUrlState } from "../../src/js/wc/core.mjs";

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("url-state", () => {
  it("round-trips read/write", () => {
    writeUrlState({ tab: 2, foo: "bar" });
    expect(readUrlState()).toEqual({ tab: "2", foo: "bar" });
    expect(location.hash).toBe("#tab=2&foo=bar");
  });
  it("deletes on null/undefined", () => {
    writeUrlState({ tab: 2 });
    writeUrlState({ tab: null });
    expect(readUrlState()).toEqual({});
  });
  it("preserves unrelated params", () => {
    window.history.replaceState(null, "", "/#a=1");
    writeUrlState({ b: 2 });
    expect(readUrlState()).toEqual({ a: "1", b: "2" });
  });
  it("leaves anchor hash (no =) untouched", () => {
    window.history.replaceState(null, "", "/#section");
    writeUrlState({ tab: 1 });
    expect(location.hash).toBe("#section");
  });
});
