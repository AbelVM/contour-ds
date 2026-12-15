/**
 * @vitest-environment jsdom
 * R25-12 (UG-12): tour a11y trio — polite live region on the tip, target
 * scroll-into-view before positioning, deterministic per-step focus (focusable
 * target wins, else Next/Done). Coach-mark design (no modalContain) and
 * R24-129 arrow stepping stay untouched.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

beforeEach(async () => {
  await import("../../src/js/wc/ui-palettes.mjs"); // contour-tour
  // jsdom has no layout: stub scrollIntoView so the call contract is assertable.
  Element.prototype.scrollIntoView = vi.fn();
  document.body.innerHTML = '<button id="t1" type="button">One</button><div id="plain">Plain</div><input id="outside" aria-label="Outside">';
});

afterEach(() => {
  document.body.innerHTML = "";
  delete Element.prototype.scrollIntoView;
  vi.restoreAllMocks();
});

const tick = () => new Promise((r) => setTimeout(r, 10));

function mountTour(steps) {
  const host = document.createElement("contour-tour");
  host.setAttribute("steps", JSON.stringify(steps));
  document.body.appendChild(host);
  return host;
}

describe("ContourTour a11y trio (R25-12)", () => {
  it("tip is a polite live region and updates on step change", async () => {
    const host = mountTour([{ text: "First" }, { text: "Second" }]);
    await tick();
    const tip = host.querySelector(".c-tour__tip");
    expect(tip.getAttribute("aria-live")).toBe("polite");
    expect(tip.textContent).toBe("First");
    host.setAttribute("current", "1");
    await tick();
    expect(host.querySelector(".c-tour__tip").textContent).toBe("Second");
    host.remove();
  });

  it("scrolls the target into view with block:nearest on open and step change", async () => {
    const host = mountTour([{ text: "First", target: "#t1" }, { text: "Second", target: "#plain" }]);
    await tick();
    const t1 = document.getElementById("t1");
    expect(t1.scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
    host.setAttribute("current", "1");
    await tick();
    expect(document.getElementById("plain").scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
    host.remove();
  });

  it("focus rule: focusable target wins on open and on step change", async () => {
    const host = mountTour([{ text: "First", target: "#t1" }, { text: "Second", target: "#outside" }]);
    await tick();
    expect(document.activeElement).toBe(document.getElementById("t1"));
    host.setAttribute("current", "1");
    await tick();
    expect(document.activeElement).toBe(document.getElementById("outside"));
    host.remove();
  });

  it("focus rule: non-focusable target falls back to Next", async () => {
    const host = mountTour([{ text: "First", target: "#plain" }, { text: "Last" }]);
    await tick();
    const next = host.querySelector(".c-tour__next");
    expect(document.activeElement).toBe(next);
    expect(next.textContent).toBe("Next");
    host.remove();
  });

  it("focus rule: last step with no target focuses Done", async () => {
    const host = mountTour([{ text: "First" }, { text: "Last" }]);
    await tick();
    host.setAttribute("current", "1");
    await tick();
    const next = host.querySelector(".c-tour__next");
    expect(next.textContent).toBe("Done");
    expect(document.activeElement).toBe(next);
    host.remove();
  });

  it("unrelated re-render at the same step does not move focus", async () => {
    const host = mountTour([{ text: "First", target: "#t1" }, { text: "Second" }]);
    await tick();
    document.getElementById("outside").focus();
    host.setAttribute("labels", '{"next":"Forward"}');
    await tick();
    expect(document.activeElement).toBe(document.getElementById("outside"));
    expect(host.querySelector(".c-tour__next").textContent).toBe("Forward");
    host.remove();
  });

  it("closed tour does not steal focus on attribute changes", async () => {
    const host = mountTour([{ text: "First", target: "#t1" }, { text: "Second" }]);
    await tick();
    host.close();
    await tick();
    document.getElementById("outside").focus();
    host.setAttribute("current", "1");
    await tick();
    expect(document.activeElement).toBe(document.getElementById("outside"));
    host.remove();
  });

  it("coach-mark design intact: role=dialog, no aria-modal, no modalContain", async () => {
    const host = mountTour([{ text: "First" }]);
    await tick();
    expect(host.getAttribute("role")).toBe("dialog");
    expect(host.hasAttribute("aria-modal")).toBe(false);
    expect(document.body.hasAttribute("inert")).toBe(false);
    host.remove();
  });

  it("ArrowRight stepping still works (R24-129 territory untouched)", async () => {
    const host = mountTour([{ text: "First" }, { text: "Second" }]);
    await tick();
    // The tour is a coach mark: its key handler only steps while focus is within
    // the tour (or its target), never on a page-wide arrow. Dispatch on the host
    // so the event target is inside the tour, as it is when the user tabs to it.
    host.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await tick();
    expect(host.getAttribute("current")).toBe("1");
    host.remove();
  });
});