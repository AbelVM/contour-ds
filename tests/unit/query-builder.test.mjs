/**
 * @vitest-environment jsdom
 *
 * R34-165: query-builder rule AST lifecycle — stable identity, NOT, type-aware
 * value editors (date/enum/null/range) and draft/commit.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/data-export.mjs"); // contour-query-builder
}
beforeEach(async () => { document.body.innerHTML = ""; await load(); });

const FIELDS = JSON.stringify([
  { value: "when", label: "When", type: "date" },
  { value: "mode", label: "Mode", type: "enum", options: ["drive", "walk"] },
  { value: "note", label: "Note", type: "null" },
  { value: "span", label: "Span", type: "range" },
  { value: "name", label: "Name", type: "text" },
]);
const mount = (attrs = {}) => {
  const el = document.createElement("contour-query-builder");
  el.setAttribute("fields", FIELDS);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const change = (el) => el.dispatchEvent(new Event("change", { bubbles: true }));

describe("query-builder AST lifecycle (R34-165)", () => {
  it("type-aware value editors per field metadata", async () => {
    const el = mount({ query: JSON.stringify([
      { id: "a", field: "when", op: "=", value: "" },
      { id: "b", field: "mode", op: "=", value: "drive" },
      { id: "c", field: "note", op: "=", value: "" },
      { id: "d", field: "span", op: "=", value: "1,9" },
      { id: "e", field: "name", op: "=", value: "x" },
    ]) });
    await sleep(20);
    const rows = el.querySelectorAll(".c-query-builder__row");
    expect(rows[0].querySelector('input[type="date"]')).toBeTruthy();
    expect(rows[1].querySelector("select.c-query-builder__value")).toBeTruthy();
    expect(rows[2].querySelector(".c-query-builder__null")).toBeTruthy();
    expect(rows[3].querySelectorAll('.c-query-builder__value[data-part]').length).toBe(2);
    expect(rows[4].querySelector('input[type="text"]')).toBeTruthy();
  });

  it("stable identity survives a move", async () => {
    const el = mount({ query: JSON.stringify([
      { id: "a", field: "name", op: "=", value: "1" },
      { id: "b", field: "name", op: "=", value: "2" },
    ]) });
    await sleep(20);
    el.querySelector(".c-query-builder__move--down").click();
    await sleep(20);
    const ids = Array.from(el.querySelectorAll(".c-query-builder__row")).map((r) => r.dataset.ruleId);
    expect(ids).toEqual(["b", "a"]);
  });

  it("NOT toggles aria-pressed and is read into the model", async () => {
    const el = mount({ query: JSON.stringify([{ id: "a", field: "name", op: "=", value: "x" }]) });
    await sleep(20);
    const events = [];
    el.addEventListener("contour:change", (e) => events.push(e.detail));
    const notBtn = el.querySelector(".c-query-builder__not");
    notBtn.click();
    await sleep(10);
    expect(notBtn.getAttribute("aria-pressed")).toBe("true");
    expect(events[0].query[0].not).toBe(true);
  });

  it("draft holds edits and announces draft:true; removing draft commits", async () => {
    const el = mount({ draft: "", query: JSON.stringify([{ id: "a", field: "name", op: "=", value: "old" }]) });
    await sleep(20);
    const events = [];
    el.addEventListener("contour:change", (e) => events.push(e.detail));
    const input = el.querySelector(".c-query-builder__value");
    input.value = "new";
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await sleep(10);
    expect(events[0].draft).toBe(true);
    expect(events[0].query[0].value).toBe("new");
    // The author's query attribute is untouched while drafting.
    expect(JSON.parse(el.getAttribute("query"))[0].value).toBe("old");
    // Removing `draft` finalizes.
    el.removeAttribute("draft");
    await sleep(20);
    expect(JSON.parse(el.getAttribute("query"))[0].value).toBe("new");
    expect(events[events.length - 1].draft).toBe(false);
  });
});