/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from "vitest";

describe("contour messages catalog", () => {
  it("labelText resolves catalog value when no fallback is passed", async () => {
    const mod = await import("../../src/js/wc/core.mjs");
    const host = document.createElement("div");
    expect(mod.labelText(host, "previous-month")).toBe("Previous month");
  });

  it("explicit call-site fallback wins over catalog (per-component copy preserved)", async () => {
    const mod = await import("../../src/js/wc/core.mjs");
    const host = document.createElement("div");
    // `empty` carries distinct fallbacks per component ("No notifications",
    // "Empty", …); the catalog must not flatten them (R37-038 precedence).
    expect(mod.labelText(host, "empty", "No notifications")).toBe("No notifications");
    expect(mod.labelText(host, "previous-month", "Fallback")).toBe("Fallback");
  });

  it("labels attr overrides catalog", async () => {
    const mod = await import("../../src/js/wc/core.mjs");
    const host = document.createElement("div");
    host.setAttribute("labels", JSON.stringify({ "previous-month": "Mois précédent" }));
    expect(mod.labelText(host, "previous-month", "Fallback")).toBe("Mois précédent");
  });

  it("unknown key falls back to argument", async () => {
    const mod = await import("../../src/js/wc/core.mjs");
    const host = document.createElement("div");
    expect(mod.labelText(host, "totally-unknown-key", "My fallback")).toBe("My fallback");
  });

  it("catalog contains known keys", async () => {
    const mod = await import("../../src/js/wc/core.mjs");
    expect(mod.CONTOUR_MESSAGES).toBeDefined();
    expect(mod.CONTOUR_MESSAGES["copy-coordinate"]).toBe("Copy coordinate");
    expect(mod.CONTOUR_MESSAGES["previous-month"]).toBeDefined();
  });
});
