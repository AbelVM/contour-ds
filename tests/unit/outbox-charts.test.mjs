/**
 * @vitest-environment jsdom
 *
 * Out-of-box increment (post-1.10):
 *   - R33-45 `contour-small-multiples`: a shared-axis grid frame.
 * (R33-44 `contour-annotation` already ships in ui-overlays.mjs.)
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/data-chart-extra.mjs"); // contour-small-multiples
}
const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("contour-small-multiples (R33-45)", () => {
  it("is a labelled group with a column count", () => {
    const el = mount("contour-small-multiples", { columns: "3", label: "By region" });
    expect(el.classList.contains("c-small-multiples")).toBe(true);
    expect(el.getAttribute("role")).toBe("group");
    expect(el.getAttribute("aria-label")).toBe("By region");
    expect(el.style.getPropertyValue("--sm-cols")).toBe("3");
  });

  it("defaults without a column count or label", () => {
    const el = mount("contour-small-multiples");
    expect(el.style.getPropertyValue("--sm-cols")).toBe("");
    expect(el.hasAttribute("aria-label")).toBe(false);
  });
});