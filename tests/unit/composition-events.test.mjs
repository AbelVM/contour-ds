/**
 * @vitest-environment jsdom
 *
 * R34-176 / R34-F15: one published cross-component composition event schema and
 * one fixture that proves the shipped components emit it. A dashboard composes a
 * map, a table/grid, a chart and a filter bar; each emits overlapping events, so
 * the composition contract standardizes only the useful payloads:
 *
 *   selection  -> contour:select          { source, key, mode, value, … }
 *   viewport   -> contour:map-viewport    { scope, bounds, zoom, … }
 *   filter     -> contour:filter-change   { source, filter }
 *   export     -> contour:export          { format, scope, count }
 *   freshness  -> contour:load            { source, timestamp, freshness, … }
 *   map-status -> contour:map-attach/ready/detach { engine, state, reason }
 *
 * The schema below is the published contract. The first arm checks it is *real*
 * — every event name is in CONTOUR_EVENTS and every required key is in that
 * event's declared payload, so the schema cannot drift into fiction. The second
 * arm drives a real grid + table composition and asserts the emitted selection
 * and filter payloads conform.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { CONTOUR_EVENTS } from "../../src/js/wc/core.mjs";

// The published composition schema (R34-176). `required` keys must be present in
// CONTOUR_EVENTS' payload for the event; `optional` documents the rest of the
// shape a consumer may read.
const COMPOSITION = {
  selection: { events: ["contour:select"], required: ["key"], optional: ["source", "mode", "value", "index", "row"] },
  viewport: { events: ["contour:map-viewport"], required: ["zoom"], optional: ["scope", "bounds", "west", "south", "east", "north", "center"] },
  filter: { events: ["contour:filter-change"], required: ["source", "filter"], optional: [] },
  export: { events: ["contour:export"], required: ["format"], optional: ["scope", "count"] },
  freshness: { events: ["contour:load"], required: ["src"], optional: ["source", "timestamp", "freshness", "count"] },
  "map-status": { events: ["contour:map-attach", "contour:map-ready", "contour:map-detach"], required: [], optional: ["engine", "state", "reason"] },
};

async function load() {
  await import("../../src/js/wc/ui-grids.mjs"); // contour-data-grid
  await import("../../src/js/wc/data-table.mjs"); // contour-table
}
const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("composition event schema is real (R34-176)", () => {
  it("every composition event and required key is declared in CONTOUR_EVENTS", () => {
    for (const [kind, spec] of Object.entries(COMPOSITION)) {
      for (const name of spec.events) {
        const declared = CONTOUR_EVENTS[name];
        expect(declared, `${kind}: ${name} missing from CONTOUR_EVENTS`).toBeTruthy();
        for (const key of spec.required) {
          expect(declared.payload, `${kind}.${key} not in ${name} payload`).toContain(key);
        }
      }
    }
  });
});

describe("cross-component composition fixture (R34-176)", () => {
  it("a grid selection emits a conforming contour:select", async () => {
    const cols = JSON.stringify([{ key: "id", label: "ID" }, { key: "name", label: "Name" }]);
    const rows = JSON.stringify([{ id: "r1", name: "Alpha" }, { id: "r2", name: "Beta" }]);
    const grid = mount("contour-data-grid", { columns: cols, rows: rows });
    await sleep(30);
    const events = [];
    grid.addEventListener("contour:select", (e) => events.push(e.detail));
    grid.querySelector('tr[data-row-key="r1"] td').click();
    await sleep(10);
    expect(events).toHaveLength(1);
    expect(events[0]).toHaveProperty("key");
    // Every emitted key is a declared payload key (no invented fields).
    for (const k of Object.keys(events[0])) expect(CONTOUR_EVENTS["contour:select"].payload).toContain(k);
  });

  it("a table sort emits a conforming contour:filter-change { source, filter }", async () => {
    const cols = JSON.stringify([{ key: "id", label: "ID", sort: true }, { key: "name", label: "Name", sort: true }]);
    const rows = JSON.stringify([{ id: "r1", name: "Alpha" }, { id: "r2", name: "Beta" }]);
    const table = mount("contour-table", { columns: cols, rows: rows });
    await sleep(60);
    const events = [];
    table.addEventListener("contour:filter-change", (e) => events.push(e.detail));
    const th = table.querySelector("th[aria-sort]");
    expect(th).toBeTruthy();
    th.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await sleep(10);
    expect(events).toHaveLength(1);
    expect(events[0]).toHaveProperty("source");
    expect(events[0]).toHaveProperty("filter");
    for (const k of Object.keys(events[0])) expect(CONTOUR_EVENTS["contour:filter-change"].payload).toContain(k);
  });
});