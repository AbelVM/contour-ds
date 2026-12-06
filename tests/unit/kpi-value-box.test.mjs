import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";

// U-44: the KPI value box must grow with its content under WCAG 2.2 SC 1.4.12
// text-spacing (line-height 1.5 + letter/word spacing). A fixed block-size or a
// `calc-size`/`interpolate-size` height transition pins the box and clips the
// glyphs; the value cross-fade must animate opacity/transform only.
// Measured in Chromium 2026-12-06: the value grows 37.8px → 54px and the card
// 139.4px → 152px under the overrides, with no clipping ancestor.
const css = readFileSync(new URL("../../src/css/components-data-dashboard.css", import.meta.url), "utf8");

function blockBodies(text, selector) {
  const bodies = [];
  let i = 0;
  while ((i = text.indexOf(selector, i)) !== -1) {
    const open = text.indexOf("{", i);
    if (open === -1) break;
    let depth = 0;
    for (let j = open; j < text.length; j++) {
      if (text[j] === "{") depth++;
      else if (text[j] === "}") {
        depth--;
        if (depth === 0) { bodies.push(text.slice(open + 1, j)); i = j; break; }
      }
    }
  }
  return bodies;
}

describe("KPI value box grows under text-spacing (U-44)", () => {
  const base = blockBodies(css, ".c-kpi__value")
    .find((b) => b.includes("--kpi-value-size"));

  it("declares no fixed block size or calc-size on the value", () => {
    expect(base).toBeTruthy();
    expect(base).not.toMatch(/(?<![-\w])(block-size|height)\s*:/);
    expect(base).not.toMatch(/calc-size|interpolate-size/);
  });

  it("keeps the value cross-fade to opacity/transform only", () => {
    const kf = blockBodies(css, "@keyframes c-kpi-value")[0];
    expect(kf).toBeTruthy();
    const props = new Set(Array.from(kf.matchAll(/([a-z-]+)\s*:/g), (m) => m[1]));
    expect(props).toEqual(new Set(["opacity", "transform"]));
  });
});