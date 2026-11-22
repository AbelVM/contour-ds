/**
 * @vitest-environment jsdom
 * R25-11 (UG-11, decision D1): flow-map `flows`/`edges` JSON renders a visible,
 * captioned summary table — one row per edge, source → target ± magnitude.
 * Geometry stays consumer-owned; marks stay node chips.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

beforeEach(async () => {
  await import("../../src/js/wc/map.mjs");
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

function mount(attrs = {}) {
  const host = document.createElement("contour-flow-map");
  for (const [k, v] of Object.entries(attrs)) host.setAttribute(k, v);
  document.body.appendChild(host);
  return host;
}

const rowsOf = (host) => {
  const table = host.querySelector(".c-table-wrap table.c-table");
  if (!table) return null;
  return Array.from(table.querySelectorAll("tbody tr")).map((tr) => Array.from(tr.children).map((c) => c.textContent));
};

describe("ContourFlowMap flows/edges summary table (R25-11)", () => {
  it("renders one captioned row per edge with signed magnitude", () => {
    const host = mount({
      nodes: '[{"label":"A","source":true},{"label":"B","target":true}]',
      flows: '[{"source":"A","target":"B","value":120},{"source":"B","target":"A","value":-40},{"source":"A","target":"B"}]',
    });
    const wrap = host.querySelector(".c-flow-map__summary.c-table-wrap");
    expect(wrap).toBeTruthy();
    const table = wrap.querySelector("table.c-table");
    expect(table).toBeTruthy();
    expect(table.querySelector("caption").textContent).toBe("Flow summary");
    expect(Array.from(table.querySelectorAll("thead th")).map((th) => th.textContent)).toEqual(["Source", "Target", "Magnitude"]);
    expect(rowsOf(host)).toEqual([["A", "B", "+120"], ["B", "A", "-40"], ["A", "B", ""]]);
    // marks stay node chips
    expect(host.querySelectorAll(".c-flow-map__node").length).toBe(2);
    host.remove();
  });

  it("accepts the edges alias and the magnitude field", () => {
    const host = mount({ nodes: '["A","B"]', edges: '[{"source":"A","target":"B","magnitude":7}]' });
    expect(rowsOf(host)).toEqual([["A", "B", "+7"]]);
    host.remove();
  });

  it("renders zero magnitude as 0, not empty or +0", () => {
    const host = mount({ nodes: '["A","B"]', flows: '[{"source":"A","target":"B","value":0}]' });
    expect(rowsOf(host)).toEqual([["A", "B", "0"]]);
    host.remove();
  });

  it("nodes-only render is unchanged (no table)", () => {
    const host = mount({ nodes: '["A","B"]' });
    expect(host.querySelectorAll("table").length).toBe(0);
    expect(host.querySelectorAll(".c-table-wrap").length).toBe(0);
    expect(host.querySelectorAll(".c-flow-map__node").length).toBe(2);
    host.remove();
  });

  it("malformed flows JSON warns via warnBadJson and renders no table", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const host = mount({ nodes: '["A"]', flows: "{bad json" });
    expect(host.querySelectorAll("table").length).toBe(0);
    expect(host.querySelectorAll(".c-flow-map__node").length).toBe(1);
    expect(warn.mock.calls.some((c) => /contour-flow-map/.test(String(c[0])) && /malformed flows/.test(String(c[0])))).toBe(true);
    host.remove();
  });

  it("non-array flows JSON warns and renders no table", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const host = mount({ nodes: '["A"]', flows: '{"source":"A"}' });
    expect(host.querySelectorAll("table").length).toBe(0);
    expect(warn.mock.calls.some((c) => /malformed flows/.test(String(c[0])) && /array/.test(String(c[0])))).toBe(true);
    host.remove();
  });

  it("empty flows array renders the captioned table with zero rows", () => {
    const host = mount({ nodes: '["A"]', flows: "[]" });
    expect(rowsOf(host)).toEqual([]);
    expect(host.querySelector(".c-table-wrap table.c-table caption").textContent).toBe("Flow summary");
    host.remove();
  });

  it("flows is observed: property write re-renders, removal drops the table", async () => {
    const host = mount({ nodes: '["A","B"]', flows: '[{"source":"A","target":"B","value":1}]' });
    expect(rowsOf(host)).toEqual([["A", "B", "+1"]]);
    host.flows = [{ source: "X", target: "Y", value: 2 }];
    await new Promise((r) => setTimeout(r, 0));
    expect(rowsOf(host)).toEqual([["X", "Y", "+2"]]);
    host.removeAttribute("flows");
    await new Promise((r) => setTimeout(r, 0));
    expect(host.querySelectorAll("table").length).toBe(0);
    expect(host.querySelectorAll(".c-flow-map__node").length).toBe(2);
    host.remove();
  });

  it("localizes caption and headers through the labels attribute", () => {
    const host = mount({
      nodes: '["A","B"]',
      flows: '[{"source":"A","target":"B","value":3}]',
      labels: '{"flow-summary":"Résumé des flux","source":"Origine","target":"Destination","magnitude":"Amplitude"}',
    });
    expect(host.querySelector("caption").textContent).toBe("Résumé des flux");
    expect(Array.from(host.querySelectorAll("thead th")).map((th) => th.textContent)).toEqual(["Origine", "Destination", "Amplitude"]);
    host.remove();
  });

  it("node contour:select wiring is unchanged", () => {
    const host = mount({ nodes: '["A","B"]', flows: '[{"source":"A","target":"B","value":1}]' });
    let detail = null;
    host.addEventListener("contour:select", (e) => { detail = e.detail; });
    host.querySelector(".c-flow-map__node").click();
    expect(detail).toBeTruthy();
    expect(detail.index).toBe(0);
    host.remove();
  });
});