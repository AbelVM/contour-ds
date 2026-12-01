/**
 * @vitest-environment jsdom
 *
 * R32-07: the seed of the per-family lifecycle/reactivity matrix. The generic
 * states are covered by `wc-core.test.mjs` on synthetic subclasses; this drives
 * **real registered elements** from three layers (light-DOM, form, data) through
 * the states jsdom can exercise — mount, attribute-change, batch, disconnect /
 * reconnect, controlled form reset — and asserts each layer keeps its contract.
 *
 * The states that need a real browser (shadow adoption, forced-colors, theme
 * repaint, RTL, SSR hydration) are covered by the browser gates
 * (`shadow-content-model`, `forced-colors-marks`, `contrast-cross-browser`,
 * `wc-contract`) and are intentionally not faked here.
 */
import { describe, it, expect, beforeEach } from "vitest";

if (typeof ElementInternals !== "undefined" && ElementInternals.prototype) {
  if (!ElementInternals.prototype.setFormValue) ElementInternals.prototype.setFormValue = function () {};
  if (!ElementInternals.prototype.setValidity) ElementInternals.prototype.setValidity = function () {};
}

async function load() {
  await import("../../src/js/wc/ui-atoms.mjs"); // contour-badge (light DOM)
  await import("../../src/js/wc/forms-input.mjs"); // contour-input (form)
  await import("../../src/js/wc/data-table.mjs"); // contour-table (data)
  await import("../../src/js/wc/feedback.mjs"); // contour-alert (feedback)
  await import("../../src/js/wc/content.mjs"); // contour-card (content) + contour-panel
  await import("../../src/js/wc/ui-overlays.mjs"); // contour-dialog (overlay)
}

const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("lifecycle matrix — light DOM (contour-badge)", () => {
  it("mounts, re-renders on attribute change, and survives reconnect", () => {
    const el = mount("contour-badge", { label: "v1" });
    expect(el.textContent).toContain("v1");
    const before = el.renderCount;
    el.setAttribute("label", "v2");
    expect(el.textContent).toContain("v2");
    expect(el.renderCount).toBeGreaterThan(before);
    el.remove();
    document.body.appendChild(el);
    expect(el.textContent).toContain("v2"); // reconnected render
    el.remove();
  });

  it("coalesces a batch of attribute writes into one render", () => {
    const el = mount("contour-badge", { label: "a" });
    const before = el.renderCount;
    el.batch(() => { el.setAttribute("label", "b"); el.setAttribute("variant", "success"); });
    expect(el.renderCount).toBe(before + 1);
    el.remove();
  });
});

describe("lifecycle matrix — form (contour-input)", () => {
  it("reflects value on mount and resets to the authored default", () => {
    const el = mount("contour-input", { value: "seed" });
    expect(el.querySelector("input").value).toBe("seed");
    el.querySelector("input").value = "typed";
    el.formResetCallback();
    expect(el.querySelector("input").value).toBe("seed");
    el.remove();
  });
});

describe("lifecycle matrix — data (contour-table)", () => {
  const cols = JSON.stringify([{ key: "id", label: "ID" }, { key: "name", label: "Name" }]);
  const rows = JSON.stringify([{ id: 1, name: "a" }, { id: 2, name: "b" }]);

  it("mounts, re-renders on a rows change, and survives reconnect", () => {
    const el = mount("contour-table", { columns: cols, rows });
    expect(el.renderCount).toBeGreaterThan(0);
    const before = el.renderCount;
    el.setAttribute("rows", JSON.stringify([{ id: 1, name: "a" }, { id: 2, name: "b" }, { id: 3, name: "c" }]));
    expect(el.renderCount).toBeGreaterThan(before);
    el.remove();
    document.body.appendChild(el);
    expect(el.renderCount).toBeGreaterThan(0);
    el.remove();
  });
});

describe("lifecycle matrix — feedback (contour-alert)", () => {
  it("mounts, re-renders on a title change, and survives reconnect", () => {
    const el = mount("contour-alert", { title: "Heads up" });
    expect(el.textContent).toContain("Heads up");
    const before = el.renderCount;
    el.setAttribute("title", "Updated");
    expect(el.textContent).toContain("Updated");
    expect(el.renderCount).toBeGreaterThan(before);
    el.remove();
    document.body.appendChild(el);
    expect(el.textContent).toContain("Updated");
    el.remove();
  });
});

describe("lifecycle matrix — content (contour-card)", () => {
  it("mounts, re-renders on a title change, and survives reconnect", () => {
    const el = mount("contour-card", { title: "Card" });
    expect(el.textContent).toContain("Card");
    const before = el.renderCount;
    el.setAttribute("title", "Renamed");
    expect(el.textContent).toContain("Renamed");
    expect(el.renderCount).toBeGreaterThan(before);
    el.remove();
    document.body.appendChild(el);
    expect(el.textContent).toContain("Renamed");
    el.remove();
  });
});

describe("lifecycle matrix — controlled (contour-table selected)", () => {
  it("round-trips the controlled `selected` door", () => {
    const el = mount("contour-table", {
      columns: JSON.stringify([{ key: "id", label: "ID" }]),
      rows: JSON.stringify([{ id: 1 }, { id: 2 }]),
    });
    el.setAttribute("selected", JSON.stringify([1]));
    expect(el.selected).toEqual(["1"]); // row keys are strings
    el.setAttribute("selected", JSON.stringify([2]));
    expect(el.selected).toEqual(["2"]);
    el.remove();
  });
});

describe("lifecycle matrix — light-DOM (slotted content survives)", () => {
  it("keeps authored children across a re-render", () => {
    const el = mount("contour-panel", { title: "Frame" });
    const child = document.createElement("span");
    child.textContent = "payload";
    el.appendChild(child);
    el.setAttribute("title", "Renamed"); // re-render
    expect(el.querySelector(".c-panel__body").textContent).toContain("payload");
    el.remove();
  });
});

describe("lifecycle matrix — a11y (role + name)", () => {
  it("exposes role=dialog", () => {
    const el = mount("contour-dialog", { label: "Confirm" });
    expect(el.getAttribute("role")).toBe("dialog");
    el.remove();
  });
});

describe("lifecycle matrix — reconfigured (batched writes coalesce)", () => {
  it("coalesces multiple attribute writes into one render", () => {
    const el = mount("contour-card", { title: "A" });
    const before = el.renderCount;
    el.batch(() => { el.setAttribute("title", "B"); el.setAttribute("variant", "success"); });
    expect(el.renderCount).toBe(before + 1);
    el.remove();
  });
});