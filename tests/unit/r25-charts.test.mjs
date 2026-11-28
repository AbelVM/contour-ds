/**
 * @vitest-environment jsdom
 *
 * R25 agent-A rows: chart expressiveness + platform seams.
 *   R25-02 per-series colour precedence (structured + legacy + swatches)
 *   R25-03 chart-family brownout shed table + contour-brownout child surface
 *   R25-13 chart `label` + per-axis labels
 *   R25-14 legend opt-out
 *   R25-15 legend-toggle/select bare label
 * R25-01's colour resolution is browser-measured (tmp/r25-agent-a-probe.mjs);
 * jsdom computes no styles, so only the structural half is testable here.
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";

beforeEach(async () => {
  await import("../../src/js/wc/data.mjs");
});

afterEach(() => {
  document.body.innerHTML = "";
});

function mount(tag, attrs = {}) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}
const marks = (host) => Array.from(host.querySelectorAll("[data-series]"));
const markColor = (host, series) => {
  const n = marks(host).find((m) => m.getAttribute("data-series") === String(series));
  return n ? n.style.getPropertyValue("--c").trim() : null;
};
const swatches = (host) => Array.from(host.querySelectorAll(".c-chart__legend-swatch")).map((n) => n.style.getPropertyValue("--c").trim());

describe("R25-03 observed vocabulary", () => {
  it("chart family observes brownout and brownout-level", () => {
    for (const tag of ["contour-chart", "contour-streaming-chart", "contour-heatmap", "contour-time-series", "contour-legend"]) {
      const observed = customElements.get(tag).observed;
      expect(observed, tag).toContain("brownout");
      expect(observed, tag).toContain("brownout-level");
    }
  });
  it("chart observes label and legend", () => {
    const observed = customElements.get("contour-chart").observed;
    expect(observed).toContain("label");
    expect(observed).toContain("legend");
  });
});

describe("R25-02 per-series colour", () => {
  it("series[].color wins over the ramp, in marks and swatches", () => {
    const host = mount("contour-chart", { series: JSON.stringify([
      { label: "A", values: [1, 3, 2], color: "#ff0000" },
      { label: "B", values: [2, 1, 3], color: "#0000ff" },
    ]) });
    expect(markColor(host, 1)).toBe("#ff0000");
    expect(markColor(host, 2)).toBe("#0000ff");
    expect(swatches(host)).toEqual(["#ff0000", "#0000ff"]);
  });
  it("precedence: series color > chart-wide color > ramp", () => {
    const host = mount("contour-chart", { color: "#00ff00", series: JSON.stringify([
      { label: "A", values: [1, 3, 2], color: "#ff0000" },
      { label: "B", values: [2, 1, 3] },
    ]) });
    expect(markColor(host, 1)).toBe("#ff0000");
    expect(markColor(host, 2)).toBe("#00ff00");
    expect(swatches(host)).toEqual(["#ff0000", "#00ff00"]);
  });
  it("legacy precomputed-d branch honours series and chart-wide colour", () => {
    const host = mount("contour-chart", { series: JSON.stringify([
      { d: "M0,60 L150,20 L300,80", color: "#ff0000" },
      { d: "M0,80 L150,60 L300,20" },
    ]) });
    expect(markColor(host, 1)).toBe("#ff0000");
    expect(markColor(host, 2)).toBe("var(--chart-2)");
    const wide = mount("contour-chart", { color: "#00ff00", series: JSON.stringify([{ d: "M0,0 L10,10" }]) });
    expect(markColor(wide, 1)).toBe("#00ff00");
  });
  it("ramp wraps at eight and unsafe colours fall through", () => {
    const series = Array.from({ length: 9 }, (_, i) => ({ values: [i, i + 1] }));
    const host = mount("contour-chart", { series: JSON.stringify(series) });
    expect(markColor(host, 9)).toBe("var(--chart-1)");
    const unsafe = mount("contour-chart", { series: JSON.stringify([{ values: [1, 2], color: "red;}" }]) });
    expect(markColor(unsafe, 1)).toBe("var(--chart-1)");
  });
  it("swatch keeps the ORIGINAL series index past an unlabelled series", () => {
    const host = mount("contour-chart", { series: JSON.stringify([
      { values: [1, 2] },
      { label: "B", values: [2, 1] },
    ]) });
    expect(swatches(host)).toEqual(["var(--chart-2)"]);
  });
});

describe("R25-13 label and axis titles", () => {
  it("label names the chart and a later change refreshes the auto aria-label", () => {
    const host = mount("contour-chart", { label: "Revenue" });
    expect(host.getAttribute("aria-label")).toBe("Revenue");
    host.setAttribute("label", "Revenue v2");
    expect(host.getAttribute("aria-label")).toBe("Revenue v2");
  });
  it("an author's aria-label is never overwritten", () => {
    const host = mount("contour-chart", { label: "Revenue", "aria-label": "Author name" });
    expect(host.getAttribute("aria-label")).toBe("Author name");
    host.setAttribute("label", "Changed");
    expect(host.getAttribute("aria-label")).toBe("Author name");
  });
  it("axis x.label is the aria fallback and renders as the axis title", () => {
    const host = mount("contour-chart", {
      axis: JSON.stringify({ x: { label: "Month" }, y: { label: "USD", domain: [0, 10] } }),
      series: JSON.stringify([{ label: "A", values: [1, 3, 2] }]),
    });
    expect(host.getAttribute("aria-label")).toBe("Month");
    const ax = host.querySelector(".c-chart__axis");
    expect(ax.querySelector("[data-axis-title='y']").textContent).toBe("USD");
    // The category title rides its own row under the plot once the value axis
    // owns the column, so it is no longer a child of `.c-chart__axis`.
    expect(host.querySelector(".c-chart__axis-x").textContent).toBe("Month");
  });
  it("an axis JSON with no name writes no empty aria-label", () => {
    const host = mount("contour-chart", { axis: JSON.stringify({ y: { domain: [0, 10] } }) });
    expect(host.hasAttribute("aria-label")).toBe(false);
  });
});

describe("R25-14 legend opt-out", () => {
  it("legend=off renders zero legend nodes with labelled series", () => {
    const series = JSON.stringify([{ label: "A", values: [1, 2] }, { label: "B", values: [2, 1] }]);
    for (const v of ["off", "false", "none", "0"]) {
      const host = mount("contour-chart", { legend: v, series });
      expect(host.querySelectorAll(".c-chart__legend").length, v).toBe(0);
      expect(marks(host).length).toBeGreaterThan(0);
      host.remove();
    }
  });
  it("removing the opt-out re-renders the legend", () => {
    const host = mount("contour-chart", { legend: "off", series: JSON.stringify([{ label: "A", values: [1, 2] }]) });
    expect(host.querySelectorAll(".c-chart__legend").length).toBe(0);
    host.removeAttribute("legend");
    expect(host.querySelectorAll(".c-chart__legend").length).toBe(1);
  });
});

describe("R25-03 chart brownout shed table", () => {
  const series = JSON.stringify([{ label: "A", values: [1, 3, 2] }, { label: "B", values: [2, 1, 3] }]);
  it("level 2 sheds legend/tooltip/gridlines, marks survive; level 3 is marks-only", () => {
    const host = mount("contour-chart", { axis: "Mon Tue Wed", note: "src", series });
    // keyed update mode may rebuild the plot node on re-render, so always
    // read the LIVE node rather than a captured reference.
    const plot = () => host.querySelector(".c-chart__plot");
    expect(host.querySelector(".c-chart__legend")).toBeTruthy();
    expect(host.querySelector(".c-chart__tooltip")).toBeTruthy();
    const before = host.renderCount;
    host.setAttribute("brownout-level", "2");
    expect(host.renderCount).toBeGreaterThan(before);
    expect(host.querySelector(".c-chart__legend")).toBeNull();
    expect(host.querySelector(".c-chart__tooltip")).toBeNull();
    expect(plot().style.backgroundImage).toBe("none");
    expect(marks(host).length).toBe(8);
    host.setAttribute("brownout-level", "3");
    expect(host.querySelector(".c-chart__axis").style.display).toBe("none");
    expect(host.querySelector(".c-chart__note").style.display).toBe("none");
    expect(marks(host).length).toBe(8);
    host.removeAttribute("brownout-level");
    expect(host.querySelector(".c-chart__legend")).toBeTruthy();
    expect(host.querySelector(".c-chart__tooltip")).toBeTruthy();
    expect(plot().style.backgroundImage).toBe("");
    expect(host.querySelector(".c-chart__axis").style.display).toBe("");
  });
  it("the brownout alias re-renders too", () => {
    const host = mount("contour-chart", { series });
    const before = host.renderCount;
    host.setAttribute("brownout", "2");
    expect(host.renderCount).toBeGreaterThan(before);
    expect(host.querySelector(".c-chart__legend")).toBeNull();
  });
  it("streaming sheds the live dot at 2 but keeps line and pause control", () => {
    const host = mount("contour-streaming-chart", { line: "M0,100 L150,40 L300,90", dot: "150,40" });
    expect(host.querySelector(".c-streaming-chart__live-dot")).toBeTruthy();
    host.setAttribute("brownout-level", "2");
    expect(host.querySelector(".c-streaming-chart__live-dot")).toBeNull();
    expect(host.querySelector(".c-streaming-chart__line")).toBeTruthy();
    expect(host.querySelector(".c-streaming-chart__pause")).toBeTruthy();
  });
  it("heatmap sheds legend and tooltip at 2, cells survive", () => {
    const host = mount("contour-heatmap", { cells: "9", values: "[1,2,3,4,5,6,7,8,9]", legend: "" });
    expect(host.querySelector(".c-heatmap__legend")).toBeTruthy();
    host.setAttribute("brownout-level", "2");
    expect(host.querySelector(".c-heatmap__legend")).toBeNull();
    expect(host.querySelector(".c-heatmap__tooltip")).toBeNull();
    expect(host.querySelectorAll(".c-heatmap__cell").length).toBe(9);
  });
  it("time-series sheds the note at 2, bars survive", () => {
    const host = mount("contour-time-series", { values: "[1,3,2]", note: "ts note" });
    expect(host.querySelector(".c-time-series__note")).toBeTruthy();
    host.setAttribute("brownout-level", "2");
    expect(host.querySelector(".c-time-series__note")).toBeNull();
    expect(host.querySelectorAll(".c-time-series__bar").length).toBe(3);
  });
  it("legend peer sheds ramp/scale/caption at 2 and items at 3", () => {
    const host = mount("contour-legend", { title: "L", ramp: "seq", scale: "0-10", caption: "cap", items: JSON.stringify([{ label: "Alpha", key: "a" }]) });
    host.setAttribute("brownout-level", "2");
    expect(host.querySelector(".c-legend__ramp").style.display).toBe("none");
    expect(host.querySelector(".c-legend__scale").style.display).toBe("none");
    expect(host.querySelector(".c-legend__items").style.display).toBe("");
    host.setAttribute("brownout-level", "3");
    expect(host.querySelector(".c-legend__items").style.display).toBe("none");
    host.removeAttribute("brownout-level");
    expect(host.querySelector(".c-legend__items").style.display).toBe("");
  });
});

describe("R25-03 contour-brownout child shed surface", () => {
  it("sheds children at their threshold, keeps data-essential, restores display", () => {
    const host = document.createElement("contour-brownout");
    host.setAttribute("level", "0");
    host.innerHTML = '<div data-essential>keep</div><div>chrome</div><div data-shed="3">late</div>';
    const [keep, chrome, late] = Array.from(host.children);
    chrome.style.display = "flex"; // author inline display must survive a shed/restore cycle
    document.body.appendChild(host);
    const vis = (el) => el.style.display !== "none";
    expect([keep, chrome, late].every(vis)).toBe(true);
    host.setAttribute("level", "2");
    expect(vis(keep)).toBe(true);
    expect(vis(chrome)).toBe(false);
    expect(vis(late)).toBe(true);
    host.setAttribute("level", "3");
    expect(vis(keep)).toBe(true);
    expect(vis(late)).toBe(false);
    host.setAttribute("level", "0");
    expect(vis(chrome)).toBe(true);
    expect(chrome.style.display).toBe("flex");
    expect(vis(late)).toBe(true);
  });
});

describe("R25-15 legend-toggle bare label", () => {
  it("emits the item label, not glyph+label textContent", () => {
    const host = mount("contour-legend", { selectable: "", items: JSON.stringify([{ label: "Alpha", key: "a", shape: "circle" }]) });
    const item = host.querySelector(".c-legend__item");
    expect(item.textContent).toContain("●"); // the pollutant is present
    const events = [];
    host.addEventListener("contour:legend-toggle", (e) => events.push(e.detail));
    host.addEventListener("contour:select", (e) => events.push(e.detail));
    item.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    expect(events.length).toBe(2);
    for (const detail of events) {
      expect(detail.label).toBe("Alpha");
      expect(detail.key).toBe("a");
    }
  });
  it("keyless item falls back to the bare label, not the polluted text", () => {
    const host = mount("contour-legend", { selectable: "", items: JSON.stringify([{ label: "Beta", shape: "square" }]) });
    const item = host.querySelector(".c-legend__item");
    let detail = null;
    host.addEventListener("contour:legend-toggle", (e) => { detail = e.detail; });
    item.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    expect(detail.label).toBe("Beta");
    expect(detail.key).toBe("Beta");
  });
});