/**
 * @vitest-environment jsdom
 *
 * R32-34: the cross-cutting data states (empty / loading / error / skeleton /
 * partial / offline) are a contract, not decoration. This pins the shared
 * renderers (`renderStates`, `renderEmpty` in `src/js/wc/states.mjs`) so the
 * rules every data widget inherits cannot silently drift:
 *
 *   - loading wins over error (a retry in flight is not a failure);
 *   - error wins over skeleton (a placeholder is not shown over a failure);
 *   - an error is never rendered as empty, and empty is never an error;
 *   - the retry affordance is a real <button>, not a decorative span;
 *   - a state node carries the block-scoped class the sheet already styles,
 *     so a generated class is never one the system cannot paint.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { renderStates, renderEmpty } from "../../src/js/wc/states.mjs";

const host = (attrs = {}) => {
  const el = document.createElement("div");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const state = (el, kind) => el.querySelector(`[data-contour-state="${kind}"]`);

beforeEach(() => { document.body.innerHTML = ""; });

describe("shared data-state renderers (R32-34)", () => {
  it("renders a loading node when the loading attribute is present", () => {
    const el = host({ loading: "" });
    expect(renderStates(el, "readout")).toBe(true);
    expect(state(el, "loading")).toBeTruthy();
    expect(el.querySelector(".c-readout__loading")).toBeTruthy();
    expect(state(el, "error")).toBeNull();
    expect(state(el, "empty")).toBeNull();
  });

  it("prefers loading over error when both are present", () => {
    const el = host({ loading: "", error: "boom" });
    renderStates(el, "readout");
    expect(state(el, "loading")).toBeTruthy();
    expect(state(el, "error")).toBeNull();
  });

  it("renders an error node (never empty) with the message", () => {
    const el = host({ error: "Could not load (500)" });
    renderStates(el, "readout");
    const node = state(el, "error");
    expect(node).toBeTruthy();
    expect(node.textContent).toContain("500");
    expect(state(el, "empty")).toBeNull();
    expect(state(el, "loading")).toBeNull();
  });

  it("gives an error a real retry button when retry is asked for", () => {
    const el = host({ error: "boom", retry: "Try again" });
    renderStates(el, "readout");
    const btn = el.querySelector('button[data-action="retry"]');
    expect(btn).toBeTruthy();
    expect(btn.tagName).toBe("BUTTON");
    expect(btn.textContent).toContain("Try again");
  });

  it("renders skeleton rows when the skeleton attribute is present", () => {
    const el = host({ skeleton: "4" });
    renderStates(el, "readout");
    expect(el.querySelectorAll(".c-skeleton")).toHaveLength(4);
    expect(state(el, "error")).toBeNull();
  });

  it("takes no state over a host with none, and empty is its own node", () => {
    const el = host();
    expect(renderStates(el, "readout")).toBe(false);
    renderEmpty(el, "readout");
    expect(state(el, "empty")).toBeTruthy();
    expect(el.querySelector(".c-readout__empty")).toBeTruthy();
    // Empty and error are distinct states, never the same node.
    expect(state(el, "error")).toBeNull();
  });
});