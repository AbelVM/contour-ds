/**
 * @vitest-environment jsdom
 *
 * R33-102: the KPI value cross-fades when it changes (is-updating class),
 * and does not animate on first render.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/data-readout.mjs"); }
const mount = (attrs = {}) => {
  const el = document.createElement("contour-kpi");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const tick = () => new Promise((r) => setTimeout(r, 0));

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("kpi value transition (R33-102)", () => {
  it("does not animate on first render", async () => {
    const el = mount({ label: "Users", value: "100" });
    await tick();
    const v = el.querySelector(".c-kpi__value");
    expect(v.textContent).toBe("100");
    expect(v.classList.contains("is-updating")).toBe(false);
  });

  it("adds is-updating when the value changes", async () => {
    const el = mount({ label: "Users", value: "100" });
    await tick();
    el.setAttribute("value", "200");
    await tick();
    const v = el.querySelector(".c-kpi__value");
    expect(v.textContent).toBe("200");
    expect(v.classList.contains("is-updating")).toBe(true);
  });
});