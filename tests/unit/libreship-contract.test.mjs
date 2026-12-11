/**
 * @vitest-environment node
 *
 * R34-69: the committed cross-repository contract fixture is present, valid and
 * names the current Contour surface. Libreship validates its bindings against
 * this file; the gate (tools/check-libreship-contract.mjs) proves it is derived,
 * and this test pins the shape a consumer reads.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/\/$/, "");
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const contract = JSON.parse(readFileSync(join(ROOT, "integrations/libreship/contract.json"), "utf8"));

describe("libreship contract fixture (R34-69)", () => {
  it("pins the current Contour version", () => {
    expect(contract.generatedFrom).toBe("contour-ds");
    expect(contract.version).toBe(pkg.version);
    expect(contract.schemaVersion).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("names components, CSS blocks and the event vocabulary", () => {
    expect(contract.components.length).toBeGreaterThan(200);
    expect(contract.components).toContain("contour-map-area");
    expect(contract.cssBlocks.length).toBeGreaterThan(200);
    expect(contract.cssBlocks).toContain("c-btn");
    expect(Object.keys(contract.events)).toContain("contour:select");
    expect(contract.events["contour:filter-change"]).toEqual(["source", "filter"]);
  });

  it("publishes the map-engine seam Libreship wires", () => {
    expect(contract.mapHooks.host).toBe("contour-map-area");
    expect(contract.mapHooks.methods).toEqual(["attachMap", "detachMap", "getViewport", "getCapabilities", "attachChrome", "fitBounds", "flyTo", "jumpTo"]);
    expect(contract.mapHooks.events).toContain("contour:map-attach");
    expect(contract.mapHooks.events).toContain("contour:map-viewport");
  });
});