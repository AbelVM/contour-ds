/**
 * @vitest-environment jsdom
 *
 * R34-167 feature inspector schema, R34-168 annotation lifecycle,
 * R34-169 legend domain/reverse.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/dashboard.mjs"); // feature-inspector
  await import("../../src/js/wc/ui-overlays.mjs"); // annotation
  await import("../../src/js/wc/data-legend.mjs"); // legend
}
beforeEach(async () => { document.body.innerHTML = ""; await load(); });

const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

describe("feature inspector schema (R34-167)", () => {
  it("renders groups, arrays, units, timestamps and confidence", async () => {
    const el = mount("contour-feature-inspector", {
      open: "",
      data: JSON.stringify({
        name: "Route 7",
        length: 12.5,
        updated: "2026-01-02T03:04:05Z",
        geom: { type: "Point", coordinates: [1, 2] },
        tags: ["a", "b"],
        owner: { name: "Abel", role: "eng" },
      }),
      units: JSON.stringify({ length: "km" }),
      types: JSON.stringify({ updated: "timestamp", geom: "geometry" }),
      confidence: JSON.stringify({ name: "0.9" }),
    });
    await sleep(20);
    const text = el.textContent;
    expect(el.querySelector(".c-feature-inspector__group")).toBeTruthy();
    expect(el.querySelector(".c-feature-inspector__list li")).toBeTruthy();
    expect(text).toContain("12.5 km");
    expect(text).toContain("2026-01-02T03:04:05.000Z");
    expect(text).toContain("Point (1, 2)");
    expect(el.querySelector(".c-feature-inspector__confidence")).toBeTruthy();
  });
});

describe("annotation lifecycle (R34-168)", () => {
  it("kind sets data-kind and locked marks aria-disabled", async () => {
    const el = mount("contour-annotation", { label: "Pin A", kind: "arrow", locked: "" });
    await sleep(20);
    expect(el.dataset.kind).toBe("arrow");
    expect(el.getAttribute("aria-disabled")).toBe("true");
  });

  it("edit/delete emit contour:annotation-action", async () => {
    const el = mount("contour-annotation", { label: "Pin A", kind: "box" });
    await sleep(20);
    const events = [];
    el.addEventListener("contour:annotation-action", (e) => events.push(e.detail));
    el.querySelector("[data-annotation-edit]").click();
    el.querySelector("[data-annotation-delete]").click();
    expect(events[0]).toEqual({ action: "edit", kind: "box", label: "Pin A" });
    expect(events[1]).toEqual({ action: "delete", kind: "box", label: "Pin A" });
  });
});

describe("legend domain/reverse (R34-169)", () => {
  it("shows the domain and reverses the ramp", async () => {
    const el = mount("contour-legend", { domain: "0,100", reverse: "" });
    await sleep(20);
    expect(el.querySelector(".c-legend__domain").textContent).toContain("0 – 100");
    expect(el.classList.contains("c-legend--reverse")).toBe(true);
  });
});