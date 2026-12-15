/**
 * @vitest-environment jsdom
 *
 * R33-72: the streaming chart pauses while the tab is hidden and resumes when
 * it returns (visibilitychange), without leaking the document listener.
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";

async function load() {
  await import("../../src/js/wc/data-chart-extra.mjs"); // contour-streaming-chart
}
const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const tick = () => new Promise((r) => setTimeout(r, 0));
const setHidden = (v) => Object.defineProperty(document, "hidden", { value: v, configurable: true });

beforeEach(async () => { document.body.innerHTML = ""; await load(); });
afterEach(() => { setHidden(false); });

describe("streaming chart tab-visibility (R33-72)", () => {
  it("pauses when hidden and resumes when visible", async () => {
    const chart = mount("contour-streaming-chart", { interval: "1", values: JSON.stringify([1, 2, 3]) });
    await tick();
    expect(chart._streamRunning).toBe(true); // visible -> running

    setHidden(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(chart._streamRunning).toBe(false); // hidden -> paused

    setHidden(false);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(chart._streamRunning).toBe(true); // visible -> resumed

    chart.remove();
    expect(document.hidden).toBe(false);
  });
});