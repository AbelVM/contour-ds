import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { elementNames, typeDeclarations } from "../../tools/lib/wc-names.mjs";

// The wc layer is split into per-family fragments (ui-*, data-*, navigation-*,
// forms-*), so the source is every .mjs in the directory rather than a fixed
// list of file names that drifts the moment a family is divided.
const all = readdirSync("src/js/wc")
  .filter(f => f.endsWith(".mjs"))
  .map(f => readFileSync(`src/js/wc/${f}`, "utf8"))
  .join("\n");

describe("wc-names", () => {
  it("elementNames returns names from registration source", () => {
    const res = elementNames(all);
    expect(Array.isArray(res.names) ? res.names : [...res.names]).toBeTruthy();
    expect((res.names instanceof Set ? res.names.size : res.names.length)).toBeGreaterThan(0);
  });
  it("typeDeclarations produces a string", () => {
    const res = elementNames(all);
    const names = res.names instanceof Set ? [...res.names] : res.names;
    const decl = typeDeclarations(names);
    expect(Array.isArray(decl)).toBe(true);
    expect(decl.length).toBeGreaterThan(0);
  });
});
