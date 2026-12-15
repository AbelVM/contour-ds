/**
 * @vitest-environment jsdom
 *
 * U7 / U11: the two contracts added to the loading/quality surfaces.
 *
 * - `contour-skeleton` gained `variant` (circle/rect/text/title) and `lines`
 *   (a multi-line text placeholder), so a consumer can replace a bespoke
 *   skeleton set instead of drawing its own bars.
 * - `contour-data-quality` gained a `variant="checklist"` form: pass/warn/fail
 *   rows with a word and a detail, for the "what failed" question the
 *   percentage-bars form cannot answer.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() {
  await import("../../src/js/wc/ui-atoms.mjs"); // contour-skeleton
  await import("../../src/js/wc/ui-grids.mjs"); // contour-data-quality
}

const mount = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("skeleton variants (contour-skeleton, U7)", () => {
  it("renders lines as stacked child bars with a transparent host", () => {
    const el = mount("contour-skeleton", { variant: "text", lines: "3", shimmer: "false" });
    expect(el.classList.contains("c-skeleton--lines")).toBe(true);
    expect(el.classList.contains("c-skeleton--text")).toBe(true);
    const bars = el.querySelectorAll(":scope > .c-skeleton");
    expect(bars).toHaveLength(3);
    expect(bars[0].getAttribute("aria-hidden")).toBe("true");
    expect(el.getAttribute("aria-hidden")).toBe("true");
    el.remove();
  });

  it("keeps size as an alias for variant", () => {
    const el = mount("contour-skeleton", { size: "title", shimmer: "false" });
    expect(el.classList.contains("c-skeleton--title")).toBe(true);
    expect(el.querySelectorAll(":scope > .c-skeleton")).toHaveLength(0);
    el.remove();
  });

  it("accepts the circle shape", () => {
    const el = mount("contour-skeleton", { variant: "circle", shimmer: "false" });
    expect(el.classList.contains("c-skeleton--circle")).toBe(true);
    el.remove();
  });
});

describe("data-quality checklist (contour-data-quality, U11)", () => {
  const checks = JSON.stringify([
    { label: "CRS declared", status: "pass" },
    { label: "Geometry coverage", status: "warn", detail: "12 rows have no geometry." },
    { label: "Licence", status: "fail", detail: "Attribution is missing." },
  ]);

  it("renders one row per check with a status word and detail", () => {
    const el = mount("contour-data-quality", { variant: "checklist", label: "Data checks", checks });
    expect(el.classList.contains("c-data-quality--checklist")).toBe(true);
    expect(el.getAttribute("aria-label")).toBe("Data checks");
    const rows = el.querySelectorAll(".c-data-quality__check");
    expect(rows).toHaveLength(3);
    expect(rows[0].getAttribute("data-status")).toBe("pass");
    expect(rows[0].querySelector(".c-data-quality__status").textContent).toBe("Pass");
    expect(rows[1].querySelector(".c-data-quality__status").textContent).toBe("Warn");
    expect(rows[2].querySelector(".c-data-quality__status").textContent).toBe("Fail");
    expect(rows[2].querySelector(".c-data-quality__detail").textContent).toContain("Attribution");
    // The percentage rows belong to the other form and must not co-exist.
    expect(el.querySelectorAll(".c-data-quality__row")).toHaveLength(0);
    el.remove();
  });

  it("drops the checklist when switching back to the bar form", () => {
    const el = mount("contour-data-quality", { variant: "checklist", checks, completeness: "92" });
    expect(el.querySelectorAll(".c-data-quality__check").length).toBeGreaterThan(0);
    el.removeAttribute("variant");
    expect(el.querySelectorAll(".c-data-quality__list")).toHaveLength(0);
    expect(el.querySelectorAll(".c-data-quality__row")).toHaveLength(3);
    el.remove();
  });

  it("renders the empty state when checks is empty", () => {
    const el = mount("contour-data-quality", { variant: "checklist", checks: "[]" });
    expect(el.querySelectorAll(".c-data-quality__check")).toHaveLength(0);
    expect(el.querySelector(".c-data-quality__list")).toBeNull();
    el.remove();
  });
});