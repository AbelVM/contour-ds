/**
 * R32-22 / R32-28: the shipped CSS contracts a consumer depends on, asserted
 * statically so a regression fails without a browser.
 *
 *   - Cascade layers are declared in the documented order
 *     (`tokens, base, components, utilities`) in the entry sheet, and the
 *     universal reset lives in the `base` layer — the two facts a consumer
 *     layering Tailwind or another reset on top has to be able to rely on.
 *   - The density scopes re-declare the derived tokens (`--density`,
 *     `--density-type`, `--density-row`) alongside the `--space-*` scale, so a
 *     nested compact/roomy scope moves every gap together (R32-05) and a
 *     component's touch-target / row-height tokens follow the scope.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const CSS = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "src", "css");
const read = (f) => readFileSync(join(CSS, f), "utf8");

describe("cascade-layer contract (R32-22)", () => {
  it("declares the layer order tokens, base, components, utilities", () => {
    const ds = read("ds.css");
    expect(ds).toMatch(/@layer\s+tokens,\s*base,\s*components,\s*utilities\s*;/);
  });

  it("keeps the universal margin reset in the base layer", () => {
    const base = read("base.css");
    // The reset `* { margin: 0 }` (AGENTS.md rule 1) must live in base, not a
    // component sheet, or a consumer's own reset cannot be overridden cleanly.
    expect(base).toMatch(/\*\s*\{[^}]*margin:\s*0/s);
  });
});

describe("density-scope contract (R32-28, R32-05)", () => {
  const tokens = read("tokens.css");

  for (const scope of ["compact", "roomy"]) {
    it(`[data-density="${scope}"] re-declares the derived density tokens`, () => {
      const re = new RegExp(`\\[data-density="${scope}"\\]\\s*\\{([\\s\\S]*?)\\}`);
      const m = tokens.match(re);
      expect(m, `[data-density="${scope}"] block not found`).toBeTruthy();
      const body = m[1];
      expect(body).toMatch(/--density\s*:/);
      expect(body).toMatch(/--density-type\s*:/);
      expect(body).toMatch(/--density-row\s*:/);
      // The scope must also move the space scale the gaps are built from.
      expect(body).toMatch(/--space-sm\s*:/);
    });
  }
});