/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/map.mjs"); }

const mount = () => {
  document.body.innerHTML = "";
  const p = document.createElement("contour-layer-panel");
  p.setAttribute("items", JSON.stringify([
    { name: "Always", visible: true },
    { name: "Morning", visible: true, "time-from": "2020-01-01T06:00:00Z", "time-to": "2020-01-01T12:00:00Z" },
    { name: "Evening", visible: true, "time-from": "2020-01-01T18:00:00Z", "time-to": "2020-01-01T23:00:00Z" },
  ]));
  const s = document.createElement("contour-time-slider");
  document.body.appendChild(p);
  document.body.appendChild(s);
  return { p, s };
};

beforeEach(async () => { await load(); });

describe("time-aware layer panel (R37-029)", () => {
  it("marks out-of-range rows on time-change", () => {
    const { p } = mount();
    const events = [];
    p.addEventListener("contour:layer-time", (e) => events.push(e.detail));
    document.dispatchEvent(new CustomEvent("contour:time-change", { detail: { value: "2020-01-01T08:00:00Z" }, bubbles: true }));
    const rows = Array.from(p.querySelectorAll(".c-layer-panel__item"));
    const morning = rows.find((r) => r.querySelector(".c-layer-panel__name").textContent === "Morning");
    const evening = rows.find((r) => r.querySelector(".c-layer-panel__name").textContent === "Evening");
    expect(morning.classList.contains("is-out-of-range")).toBe(false);
    expect(evening.classList.contains("is-out-of-range")).toBe(true);
    expect(events.some((e) => e.key && e.inRange === false)).toBe(true);
  });

  it("no slider => unchanged (no marking)", () => {
    document.body.innerHTML = "";
    const p = document.createElement("contour-layer-panel");
    p.setAttribute("items", JSON.stringify([{ name: "A", visible: true, "time-from": "2020-01-01T06:00:00Z", "time-to": "2020-01-01T12:00:00Z" }]));
    document.body.appendChild(p);
    document.dispatchEvent(new CustomEvent("contour:time-change", { detail: { value: "2020-01-01T20:00:00Z" }, bubbles: true }));
    const row = p.querySelector(".c-layer-panel__item");
    expect(row.classList.contains("is-out-of-range")).toBe(false);
  });
});
