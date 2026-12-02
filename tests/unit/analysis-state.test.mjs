/**
 * @vitest-environment jsdom
 *
 * R34-162: shared dashboard analysis-state contract. A widget reflects its
 * analysis state (loading/stale/partial/filtered/selected/locked/pinned) as
 * `data-analysis-state` plus an announced label, so a dashboard shell and AT
 * read one vocabulary instead of per-widget words.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { ANALYSIS_STATES, analysisLabel, setAnalysisState } from "../../src/js/wc/states.mjs";

async function load() {
  await import("../../src/js/wc/data-series.mjs"); // contour-widget-state
}
beforeEach(async () => { document.body.innerHTML = ""; await load(); });

const mount = (attrs = {}) => {
  const el = document.createElement("contour-widget-state");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

describe("analysis-state vocabulary (R34-162)", () => {
  it("covers the seven analysis states plus ready", () => {
    for (const k of ["loading", "stale", "partial", "filtered", "selected", "locked", "pinned", "ready"]) {
      expect(ANALYSIS_STATES, k).toHaveProperty(k);
    }
    expect(analysisLabel("partial")).toBe("Partial data");
    expect(analysisLabel("bogus")).toBe("Ready"); // unknown → neutral
  });

  it("setAnalysisState reflects the attribute and clears on ready", () => {
    const el = mount();
    expect(setAnalysisState(el, "locked")).toBe("Locked");
    expect(el.getAttribute("data-analysis-state")).toBe("locked");
    setAnalysisState(el, "ready");
    expect(el.hasAttribute("data-analysis-state")).toBe(false);
  });
});

describe("contour-widget-state reflects analysis state", () => {
  it("renders data-analysis-state + a label in the ready branch", async () => {
    const el = mount({ analysis: "", "analysis-state": "partial" });
    await sleep(20);
    expect(el.getAttribute("data-analysis-state")).toBe("partial");
    const badge = el.querySelector(".c-widget-state__analysis");
    expect(badge).toBeTruthy();
    expect(badge.textContent).toBe("Partial data");
  });

  it("re-renders when the attribute changes (observed)", async () => {
    const el = mount({ "analysis-state": "filtered" });
    await sleep(20);
    expect(el.getAttribute("data-analysis-state")).toBe("filtered");
    el.setAttribute("analysis-state", "pinned");
    await sleep(20);
    expect(el.getAttribute("data-analysis-state")).toBe("pinned");
    expect(el.querySelector(".c-widget-state__analysis").textContent).toBe("Pinned");
  });

  it("clears the badge when the attribute is removed", async () => {
    const el = mount({ "analysis-state": "selected" });
    await sleep(20);
    expect(el.querySelector(".c-widget-state__analysis")).toBeTruthy();
    el.removeAttribute("analysis-state");
    await sleep(20);
    expect(el.hasAttribute("data-analysis-state")).toBe(false);
    expect(el.querySelector(".c-widget-state__analysis")).toBeNull();
  });
});