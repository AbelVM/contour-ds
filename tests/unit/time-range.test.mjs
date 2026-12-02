/**
 * @vitest-environment jsdom
 *
 * R34-170: temporal range/playback — dual range, live edge, presets, timezone,
 * missing gaps and sync.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/layout.mjs"); // contour-time-range
}
beforeEach(async () => { document.body.innerHTML = ""; await load(); });

const mount = (attrs = {}, html = '<input type="range" min="0" max="100" value="20" />') => {
  const el = document.createElement("contour-time-range");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = html;
  document.body.appendChild(el);
  return el;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

describe("time range (R34-170)", () => {
  it("dual range adds a high bound input", async () => {
    const el = mount({ value: "20", high: "80", timezone: "UTC" });
    await sleep(20);
    const high = el.querySelector(".c-time-range__input--high");
    expect(high).toBeTruthy();
    expect(high.value).toBe("80");
    expect(el.getAttribute("aria-label")).toContain("UTC");
  });

  it("presets set the value and announce the preset", async () => {
    const el = mount({ presets: JSON.stringify([{ label: "24h", value: "24" }, "7d"]), timezone: "UTC" });
    await sleep(20);
    const events = [];
    el.addEventListener("contour:time-range-change", (e) => events.push(e.detail));
    el.querySelector('[data-preset="24"]').click();
    await sleep(10);
    expect(el.getAttribute("value")).toBe("24");
    expect(events[0].preset).toBe("24h");
    expect(events[0].timezone).toBe("UTC");
  });

  it("renders gap markers and a live badge", async () => {
    const el = mount({ gaps: JSON.stringify([[10, 20], [30, 40]]), live: "" });
    await sleep(20);
    expect(el.querySelectorAll(".c-time-range__gap").length).toBe(2);
    expect(el.querySelector(".c-time-range__live")).toBeTruthy();
  });
});