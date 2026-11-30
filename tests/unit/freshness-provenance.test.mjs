/**
 * @vitest-environment jsdom
 *
 * R32-16: data freshness and provenance are a composition contract. A freshness
 * readout is a polite live region that renders a live dot + the last-updated
 * value and re-announces when the value changes; a provenance block exposes the
 * source / confidence / resolution / coverage / methodology as labelled parts and
 * drops a part when its attribute is removed. The gate pins both so a dashboard
 * cannot silently lose the "how fresh, from where" affordance.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/dashboard.mjs"); }
const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("freshness live region (contour-dash-freshness, R32-16)", () => {
  it("is a polite status region with a live dot and the value", () => {
    const el = mount("contour-dash-freshness", { label: "Updated", value: "5" });
    expect(el.getAttribute("role")).toBe("status");
    expect(el.getAttribute("aria-live")).toBe("polite");
    expect(el.querySelector(".c-dot--live")).toBeTruthy();
    expect(el.textContent).toContain("Updated");
    expect(el.textContent).toContain("5");
    el.remove();
  });

  it("re-announces when the value changes", () => {
    const el = mount("contour-dash-freshness", { label: "Updated", value: "5" });
    el.setAttribute("value", "9");
    expect(el.textContent).toContain("9");
    el.remove();
  });
});

describe("provenance parts (contour-provenance, R32-16)", () => {
  it("exposes labelled source and confidence parts", () => {
    const el = mount("contour-provenance", { source: "GPS", confidence: "high" });
    expect(el.getAttribute("role")).toBe("group");
    expect(el.getAttribute("aria-label")).toBeTruthy();
    expect(el.querySelector(".c-provenance__source").textContent).toContain("GPS");
    expect(el.querySelector(".c-provenance__confidence--high")).toBeTruthy();
    el.remove();
  });

  it("drops a part when its attribute is removed", () => {
    const el = mount("contour-provenance", { source: "GPS", confidence: "high" });
    el.removeAttribute("confidence");
    expect(el.querySelector(".c-provenance__confidence")).toBeNull();
    el.remove();
  });

  it("maps an unknown confidence to the --unknown modifier", () => {
    const el = mount("contour-provenance", { confidence: "certain" });
    expect(el.querySelector(".c-provenance__confidence--unknown")).toBeTruthy();
    el.remove();
  });
});