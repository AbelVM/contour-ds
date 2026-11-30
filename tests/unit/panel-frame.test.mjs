/**
 * @vitest-environment jsdom
 *
 * R32-13: the widget frame/header composition primitive. `contour-panel` is the
 * frame a dashboard widget is built from: a titled, labelled region with an
 * optional subtitle and status, an author-chosen heading level, a collapsible
 * header that reports its state, and a body that wraps authored content. The
 * gate pins that frame contract so widgets cannot drift apart on the chrome.
 */
import { describe, it, expect, beforeEach } from "vitest";

async function load() { await import("../../src/js/wc/content.mjs"); }

const mount = (attrs = {}, children = []) => {
  const el = document.createElement("contour-panel");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  for (const c of children) el.appendChild(c);
  document.body.appendChild(el);
  return el;
};

beforeEach(async () => { document.body.innerHTML = ""; await load(); });

describe("widget frame (contour-panel, R32-13)", () => {
  it("is a labelled region with title, subtitle and status", () => {
    const el = mount({ title: "Fleet", subtitle: "Live", status: "live" });
    expect(el.getAttribute("role")).toBe("region");
    expect(el.getAttribute("aria-label")).toBe("Fleet");
    expect(el.querySelector(".c-panel__title").textContent).toBe("Fleet");
    expect(el.querySelector(".c-panel__subtitle").textContent).toBe("Live");
    expect(el.querySelector(".c-panel__status--live")).toBeTruthy();
    el.remove();
  });

  it("uses the author's heading level for the title", () => {
    const el = mount({ title: "Fleet", heading: "h2" });
    expect(el.querySelector(".c-panel__title").tagName).toBe("H2");
    el.remove();
  });

  it("wraps authored content in the panel body", () => {
    const child = document.createElement("p");
    child.textContent = "payload";
    const el = mount({ title: "Fleet" }, [child]);
    expect(el.querySelector(".c-panel__body")).toBeTruthy();
    expect(el.querySelector(".c-panel__body").textContent).toContain("payload");
    el.remove();
  });

  it("collapses from the header toggle and emits contour:collapse", () => {
    const el = mount({ title: "Fleet", collapsible: "" });
    const btn = el.querySelector(".c-panel__collapse");
    expect(btn).toBeTruthy();
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    let detail;
    el.addEventListener("contour:collapse", (e) => { detail = e.detail; });
    btn.click();
    expect(el.classList.contains("c-panel--collapsed")).toBe(true);
    expect(el.querySelector(".c-panel__collapse").getAttribute("aria-expanded")).toBe("false");
    expect(detail).toEqual({ collapsed: true });
    el.remove();
  });
});