/**
 * @vitest-environment jsdom
 *
 * Out-of-box increment (post-1.10), S-effort components:
 *   - R33-46 `contour-data-quality`: one labelled bar per dimension
 *     (completeness / freshness / accuracy), a missing dimension hidden.
 *   - R33-48 `contour-offline`: a connectivity indicator whose status drives a
 *     modifier class, dot colour and default label.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/ui-grids.mjs"); // contour-data-quality
  await import("../../src/js/wc/feedback.mjs"); // contour-offline
}
const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("contour-data-quality (R33-46)", () => {
  it("renders a bar per provided dimension and hides the missing one", () => {
    const el = mount("contour-data-quality", { label: "Roads", completeness: "98", freshness: "80" });
    const rows = el.querySelectorAll(".c-data-quality__row");
    expect(rows.length).toBe(3); // all three rows exist
    const byDim = (d) => el.querySelector(".c-data-quality__row[data-dim='" + d + "']");
    expect(byDim("completeness").hasAttribute("hidden")).toBe(false);
    expect(byDim("completeness").querySelector(".c-data-quality__value").textContent).toBe("98%");
    expect(byDim("freshness").hasAttribute("hidden")).toBe(false);
    expect(byDim("accuracy").hasAttribute("hidden")).toBe(true); // no accuracy attr
    expect(el.getAttribute("role")).toBe("group");
    expect(el.getAttribute("aria-label")).toBe("Roads");
  });

  it("clamps out-of-range values into 0–100", () => {
    const el = mount("contour-data-quality", { completeness: "150", accuracy: "-5" });
    const val = (d) => el.querySelector(".c-data-quality__row[data-dim='" + d + "'] .c-data-quality__value").textContent;
    expect(val("completeness")).toBe("100%");
    expect(val("accuracy")).toBe("0%");
  });
});

describe("contour-offline (R33-48)", () => {
  it("defaults to online with an Online label", () => {
    const el = mount("contour-offline");
    expect(el.classList.contains("c-offline--online")).toBe(true);
    expect(el.querySelector(".c-offline__text").textContent).toBe("Online");
    expect(el.getAttribute("role")).toBe("status");
  });

  it("reflects status into a modifier class and default label", () => {
    const off = mount("contour-offline", { status: "offline" });
    expect(off.classList.contains("c-offline--offline")).toBe(true);
    expect(off.querySelector(".c-offline__text").textContent).toBe("Offline");
    const q = mount("contour-offline", { status: "queued", label: "3 pending" });
    expect(q.classList.contains("c-offline--queued")).toBe(true);
    expect(q.querySelector(".c-offline__text").textContent).toBe("3 pending");
  });
});