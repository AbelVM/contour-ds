/**
 * @vitest-environment jsdom
 *
 * R34-163 saved-view lifecycle + R34-175 split empty states.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/dashboard.mjs"); // contour-saved-view
  await import("../../src/js/wc/feedback.mjs"); // contour-empty
}
beforeEach(async () => { document.body.innerHTML = ""; await load(); });

const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (el, sel) => el.querySelector(sel).click();

describe("saved-view lifecycle (R34-163)", () => {
  it("shows default/dirty/conflict badges (word, not colour alone)", async () => {
    const el = mount("contour-saved-view", { name: "Grid A", dirty: "", conflict: "", "default": "" });
    await sleep(20);
    const meta = el.querySelector(".c-saved-view__meta").textContent;
    expect(meta).toContain("Default");
    expect(meta).toContain("Unsaved");
    expect(meta).toContain("Conflict");
  });

  it("emits rename/duplicate/share with the view name", async () => {
    const el = mount("contour-saved-view", { name: "Grid A" });
    await sleep(20);
    const seen = [];
    ["contour:rename", "contour:duplicate", "contour:share"].forEach((t) =>
      el.addEventListener(t, (e) => seen.push([t, e.detail.name])));
    click(el, "[data-saved-view-rename]");
    click(el, "[data-saved-view-duplicate]");
    click(el, "[data-saved-view-share]");
    expect(seen).toEqual([
      ["contour:rename", "Grid A"],
      ["contour:duplicate", "Grid A"],
      ["contour:share", "Grid A"],
    ]);
  });

  it("toggles default and emits contour:default { name, default }", async () => {
    const el = mount("contour-saved-view", { name: "Grid A" });
    await sleep(20);
    const events = [];
    el.addEventListener("contour:default", (e) => events.push(e.detail));
    const btn = el.querySelector("[data-saved-view-default]");
    expect(btn.getAttribute("aria-pressed")).toBe("false");
    btn.click();
    await sleep(10);
    expect(events[0]).toEqual({ name: "Grid A", default: true });
    // Host reflects the new state; the next render sets aria-pressed true.
    el.setAttribute("default", "");
    await sleep(20);
    expect(el.querySelector("[data-saved-view-default]").getAttribute("aria-pressed")).toBe("true");
  });
});

describe("split empty states (R34-175)", () => {
  const cases = [
    ["selection", "No selection"],
    ["viewport", "Nothing in view"],
    ["saved-view", "No saved view"],
    ["permission", "No access"],
    ["setup", "Not set up yet"],
    ["filtered", "Nothing matches"],
  ];
  for (const [state, title] of cases) {
    it(`state=${state} renders "${title}"`, async () => {
      const el = mount("contour-empty", { state });
      await sleep(20);
      expect(el.querySelector(".c-empty__title").textContent).toBe(title);
    });
  }

  it("author title/body override the cause copy", async () => {
    const el = mount("contour-empty", { state: "selection", title: "Pick one", body: "Use the grid." });
    await sleep(20);
    expect(el.querySelector(".c-empty__title").textContent).toBe("Pick one");
    expect(el.querySelector(".c-empty__text").textContent).toBe("Use the grid.");
  });
});