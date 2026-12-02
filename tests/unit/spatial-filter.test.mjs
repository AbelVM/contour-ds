/**
 * @vitest-environment jsdom
 *
 * R34-166: spatial filter draw/result lifecycle — draft/commit/cancel, CRS,
 * validation, apply, count and result preview.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/navigation-tree.mjs"); // contour-spatial-filter
}
beforeEach(async () => { document.body.innerHTML = ""; await load(); });

const mount = (attrs = {}) => {
  const el = document.createElement("contour-spatial-filter");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

describe("spatial filter lifecycle (R34-166)", () => {
  it("drawing shows Apply/Cancel (draft) and Apply commits with crs/count", async () => {
    const el = mount({ crs: "EPSG:4326", count: "12" });
    await sleep(20);
    // Draw a rectangle.
    el.querySelector('[data-mode="rect"]').click();
    await sleep(20);
    const apply = el.querySelector("[data-spatial-apply]");
    const cancel = el.querySelector("[data-spatial-cancel]");
    expect(apply).toBeTruthy();
    expect(cancel).toBeTruthy();
    const events = [];
    el.addEventListener("contour:spatial-filter", (e) => events.push(e.detail));
    apply.click();
    await sleep(20);
    const commit = events.find((d) => d.action === "commit");
    expect(commit).toBeTruthy();
    expect(commit.crs).toBe("EPSG:4326");
    expect(commit.count).toBe("12");
    // Draft controls are gone after commit.
    expect(el.querySelector("[data-spatial-apply]")).toBeNull();
  });

  it("cancel discards the draft", async () => {
    const el = mount();
    await sleep(20);
    el.querySelector('[data-mode="circle"]').click();
    await sleep(20);
    const events = [];
    el.addEventListener("contour:spatial-filter", (e) => events.push(e.detail));
    el.querySelector("[data-spatial-cancel]").click();
    await sleep(20);
    expect(events.find((d) => d.action === "cancel")).toBeTruthy();
    expect(el.querySelector("[data-spatial-cancel]")).toBeNull();
  });

  it("renders count preview, CRS and a validation alert", async () => {
    const el = mount({ bounds: "10,10,20,20", crs: "EPSG:3857", count: "7", validation: "Polygon is self-intersecting" });
    await sleep(20);
    expect(el.querySelector(".c-spatial-filter__preview").textContent).toContain("7");
    expect(el.querySelector(".c-spatial-filter__readout").textContent).toContain("EPSG:3857");
    const err = el.querySelector(".c-spatial-filter__validation");
    expect(err.getAttribute("role")).toBe("alert");
    expect(err.textContent).toContain("self-intersecting");
  });
});