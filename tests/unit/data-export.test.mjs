/**
 * @vitest-environment jsdom
 *
 * R34-164: export intent and file metadata. `contour-data-export` narrows the
 * `data` array by `scope` (all / visible / filtered / selected) and emits a
 * `contour:export` detail carrying format, scope, count/total, resolved
 * filename and optional CRS/provenance, so a host can report what was written.
 */
import { describe, it, expect, beforeEach, beforeAll, afterAll } from "vitest";

async function load() {
  await import("../../src/js/wc/data-export.mjs"); // contour-data-export
}

// jsdom has no object-URL machinery; the component uses it to hand the blob to
// an <a download>. Stub it so the click path runs without a throw.
beforeAll(() => {
  URL.createObjectURL = () => "blob:contour-test";
  URL.revokeObjectURL = () => {};
});
afterAll(() => {
  delete URL.createObjectURL;
  delete URL.revokeObjectURL;
});
beforeEach(async () => {
  document.body.innerHTML = "";
  await load();
});

const mount = (attrs = {}) => {
  const el = document.createElement("contour-data-export");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function exportClick(el) {
  const events = [];
  el.addEventListener("contour:export", (e) => events.push(e.detail));
  el.querySelector(".c-data-export__btn").click();
  await sleep(10);
  return events;
}

const ROWS = JSON.stringify([
  { key: "r1", name: "Alpha", selected: true, visible: true, filtered: false },
  { key: "r2", name: "Beta", selected: false, visible: true, filtered: false },
  { key: "r3", name: "Gamma", selected: true, visible: false, filtered: true },
]);

describe("data-export scope + metadata (R34-164)", () => {
  it("default scope exports every row and reports count/total/filename", async () => {
    const el = mount({ data: ROWS, format: "json" });
    await sleep(10);
    const [detail] = await exportClick(el);
    expect(detail.format).toBe("json");
    expect(detail.scope).toBe("all");
    expect(detail.count).toBe(3);
    expect(detail.total).toBe(3);
    expect(detail.filename).toBe("export.json");
  });

  it("scope=selected keeps only selected rows (flag or key set)", async () => {
    const el = mount({ data: ROWS, format: "json", scope: "selected" });
    await sleep(10);
    const [detail] = await exportClick(el);
    expect(detail.scope).toBe("selected");
    expect(detail.count).toBe(2);
    expect(detail.total).toBe(3);
  });

  it("scope=selected honours an explicit selected key set", async () => {
    const el = mount({ data: ROWS, format: "json", scope: "selected", selected: JSON.stringify(["r2"]) });
    await sleep(10);
    const [detail] = await exportClick(el);
    expect(detail.count).toBe(1);
    expect(detail.total).toBe(3);
  });

  it("scope=visible / filtered read the per-row flag", async () => {
    const vis = mount({ data: ROWS, format: "json", scope: "visible" });
    const filt = mount({ data: ROWS, format: "json", scope: "filtered" });
    await sleep(10);
    const [v] = await exportClick(vis);
    const [f] = await exportClick(filt);
    expect(v.count).toBe(2); // r3 hidden
    expect(f.count).toBe(2); // r3 filtered out
  });

  it("carries crs + provenance when set, and a custom filename", async () => {
    const el = mount({
      data: ROWS,
      format: "csv",
      scope: "all",
      filename: "routes.csv",
      crs: "EPSG:4326",
      provenance: "contour-map",
    });
    await sleep(10);
    const [detail] = await exportClick(el);
    expect(detail.format).toBe("csv");
    expect(detail.filename).toBe("routes.csv");
    expect(detail.crs).toBe("EPSG:4326");
    expect(detail.provenance).toBe("contour-map");
    expect(detail.count).toBe(3);
  });

  it("re-emits on attribute change (scope is observed)", async () => {
    const el = mount({ data: ROWS, format: "json", scope: "all" });
    await sleep(10);
    el.setAttribute("scope", "selected");
    await sleep(10);
    const [detail] = await exportClick(el);
    expect(detail.scope).toBe("selected");
    expect(detail.count).toBe(2);
  });
});