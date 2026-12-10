/**
 * @vitest-environment jsdom
 *
 * R37-061: chart state transitions / morphing. With `data-animate`, a re-render
 * that keeps series count and mark type morphs bars (rect height/y via scaleY
 * around the bottom edge) and scatter points (centre translate) via the Web
 * Animations API instead of swapping discretely. Reduced motion, series-count
 * and mark-type changes fall back to a discrete swap.
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";

async function load() { await import("../../src/js/wc/data-chart.mjs"); }

const animateCalls = [];
let originalAnimate = null;
let originalMatchMedia = null;

function stubAnimate() {
  animateCalls.length = 0;
  originalAnimate = Element.prototype.animate;
  Element.prototype.animate = function (keyframes, options) {
    animateCalls.push({ target: this, keyframes: Array.from(keyframes), options });
    return { finish() {}, cancel() {}, play() {}, pause() {}, get currentTime() { return 0; } };
  };
}

function restoreAnimate() {
  if (originalAnimate) Element.prototype.animate = originalAnimate;
  originalAnimate = null;
}

function stubReducedMotion(stub) {
  originalMatchMedia = global.matchMedia;
  global.matchMedia = stub;
}

function restoreMatchMedia() {
  if (originalMatchMedia) global.matchMedia = originalMatchMedia;
  else delete global.matchMedia;
  originalMatchMedia = null;
}

const mount = (attrs = {}) => {
  const el = document.createElement("contour-chart");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};

const barSeries = (values) => JSON.stringify([{ label: "A", type: "bar", values }]);

beforeEach(async () => {
  document.body.innerHTML = "";
  stubAnimate();
  await load();
});

afterEach(() => {
  restoreAnimate();
  restoreMatchMedia();
  document.body.innerHTML = "";
});

describe("chart mark morphing (contour-chart, R37-061)", () => {
  it("animates bar heights on a same-type, same-count value change with data-animate", () => {
    const el = mount({ series: barSeries([1, 2, 3]), "data-animate": "" });
    expect(animateCalls).toHaveLength(0); // first mount has no previous geometry
    el.setAttribute("series", barSeries([6, 2, 9]));
    expect(animateCalls.length).toBeGreaterThan(0);
    animateCalls.forEach((call) => {
      expect(call.target.matches(".c-chart__bar")).toBe(true);
      expect(String(call.keyframes[0].transform)).toContain("scaleY");
      expect(call.keyframes[1].transform).toBe("none");
      expect(call.options.duration).toBe(260);
    });
    el.remove();
  });

  it("does not animate without data-animate", () => {
    const el = mount({ series: barSeries([1, 2, 3]) });
    el.setAttribute("series", barSeries([6, 2, 9]));
    expect(animateCalls).toHaveLength(0);
    el.remove();
  });

  it("does not animate under prefers-reduced-motion", () => {
    stubReducedMotion(() => ({ matches: true, media: "(prefers-reduced-motion: reduce)", addEventListener() {}, removeEventListener() {} }));
    const el = mount({ series: barSeries([1, 2, 3]), "data-animate": "" });
    el.setAttribute("series", barSeries([6, 2, 9]));
    expect(animateCalls).toHaveLength(0);
    el.remove();
  });

  it("does not animate when the mark type changes", () => {
    const el = mount({ series: barSeries([1, 2, 3]), "data-animate": "" });
    el.setAttribute("series", JSON.stringify([{ label: "A", type: "line", values: [6, 2, 9] }]));
    expect(animateCalls).toHaveLength(0);
    el.remove();
  });

  it("does not animate when the series count changes", () => {
    const el = mount({ series: barSeries([1, 2, 3]), "data-animate": "" });
    el.setAttribute("series", barSeries([6, 2, 9, 4]));
    expect(animateCalls).toHaveLength(0);
    el.remove();
  });
});
