/**
 * R33-60: native mobile token emission integrity.
 *
 * A full emission test needs Style Dictionary installed; this gate verifies the
 * inputs are correct so emission cannot silently produce garbage: the DTCG
 * source exists and is well-formed, and the Style Dictionary config points at it
 * with DTCG mode on and all three native platforms (iOS / Android / Flutter).
 */
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const TOKENS = `${ROOT}/dist/contour.tokens.json`;
const CONFIG = `${ROOT}/integrations/native/style-dictionary.config.json`;

describe("native token emission inputs (R33-60)", () => {
  it("ships a well-formed DTCG token source", () => {
    expect(existsSync(TOKENS)).toBe(true);
    const doc = JSON.parse(readFileSync(TOKENS, "utf8"));
    expect(doc).toBeTruthy();
    // DTCG 2025.10: either a root $schema pointing at the DTCG spec, or a
    // $type/$value record somewhere in the tree.
    const hasSchema = typeof doc.$schema === "string" && /dtcg|design-tokens/i.test(doc.$schema);
    const hasType = (node) => {
      if (!node || typeof node !== "object") return false;
      if (node.$type || ("$value" in node)) return true;
      return Object.values(node).some(hasType);
    };
    expect(hasSchema || hasType(doc)).toBe(true);
  });

  it("config uses DTCG mode and targets the built source", () => {
    const cfg = JSON.parse(readFileSync(CONFIG, "utf8"));
    expect(cfg.usesDtcg).toBe(true);
    // `source` is resolved from the repo root (the config's working directory).
    const src = cfg.source[0].replace(/^\.\//, "");
    expect(src).toContain("contour.tokens.json");
    expect(existsSync(`${ROOT}/${src}`)).toBe(true);
  });

  it("declares iOS, Android and Flutter platforms", () => {
    const cfg = JSON.parse(readFileSync(CONFIG, "utf8"));
    expect(cfg.platforms.ios).toBeTruthy();
    expect(cfg.platforms.android).toBeTruthy();
    expect(cfg.platforms.flutter).toBeTruthy();
    expect(cfg.platforms.ios.files[0].destination).toMatch(/\.swift$/);
    expect(cfg.platforms.android.files[0].destination).toMatch(/\.xml$/);
    expect(cfg.platforms.flutter.files[0].destination).toMatch(/\.dart$/);
  });
});