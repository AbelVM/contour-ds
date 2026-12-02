/**
 * @vitest-environment jsdom
 *
 * R34-55 carousel lifecycle:
 *   - autoplay starts a timer with >1 item and advances the index;
 *   - hover (pointerenter/leave), focus (focusin/out), an in-flight pointer
 *     drag, and a background tab each pause the timer and resume it;
 *   - the `paused` attribute and prefers-reduced-motion keep it stopped;
 *   - teardown removes the document visibilitychange listener (no leak).
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import "../../src/js/wc/ui-data.mjs"; // defines <contour-carousel>

const ITEMS = JSON.stringify([{ label: "One" }, { label: "Two" }, { label: "Three" }]);

const setHidden = (hidden) => {
  Object.defineProperty(document, "hidden", { value: hidden, configurable: true });
  document.dispatchEvent(new Event("visibilitychange"));
};

const mount = (attrs = {}) => {
  const el = document.createElement("contour-carousel");
  el.setAttribute("items", attrs.items || ITEMS);
  if (attrs.autoplay != null) el.setAttribute("autoplay", String(attrs.autoplay));
  if (attrs.paused) el.setAttribute("paused", "");
  document.body.appendChild(el);
  return el;
};

const index = (el) => Number(el.getAttribute("index") || 0);

beforeEach(() => {
  document.body.innerHTML = "";
  vi.useFakeTimers();
  // Non-reduced-motion default; individual tests override.
  global.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
  setHidden(false);
});
afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("R34-55 carousel autoplay pause/resume", () => {
  it("advances the index on the autoplay interval", () => {
    const el = mount({ autoplay: 1000 });
    expect(el._carouselTimer).not.toBeNull();
    vi.advanceTimersByTime(1000);
    expect(index(el)).toBe(1);
    vi.advanceTimersByTime(1000);
    expect(index(el)).toBe(2);
  });

  it("does not start without autoplay or with a single item", () => {
    const noAuto = mount();
    expect(noAuto._carouselTimer).toBeFalsy();
    const single = mount({ autoplay: 1000, items: JSON.stringify([{ label: "Only" }]) });
    expect(single._carouselTimer).toBeFalsy();
  });

  it("pauses on hover and resumes on leave", () => {
    const el = mount({ autoplay: 1000 });
    el.dispatchEvent(new Event("pointerenter"));
    vi.advanceTimersByTime(3000);
    expect(index(el)).toBe(0);
    el.dispatchEvent(new Event("pointerleave"));
    vi.advanceTimersByTime(1000);
    expect(index(el)).toBe(1);
  });

  it("pauses on focus and resumes when focus leaves the host", () => {
    const el = mount({ autoplay: 1000 });
    el.dispatchEvent(new Event("focusin"));
    vi.advanceTimersByTime(3000);
    expect(index(el)).toBe(0);
    const out = new Event("focusout");
    Object.defineProperty(out, "relatedTarget", { value: document.body });
    el.dispatchEvent(out);
    vi.advanceTimersByTime(1000);
    expect(index(el)).toBe(1);
  });

  it("stays paused when focus moves to another node inside the host", () => {
    const el = mount({ autoplay: 1000 });
    const inner = el.querySelector(".c-carousel__next") || el;
    el.dispatchEvent(new Event("focusin"));
    const out = new Event("focusout");
    Object.defineProperty(out, "relatedTarget", { value: inner });
    el.dispatchEvent(out);
    vi.advanceTimersByTime(3000);
    expect(index(el)).toBe(0);
  });

  it("pauses during a pointer drag and resumes on pointerup", () => {
    const el = mount({ autoplay: 1000 });
    const down = new Event("pointerdown");
    Object.defineProperty(down, "clientX", { value: 10 });
    el.dispatchEvent(down);
    vi.advanceTimersByTime(3000);
    expect(index(el)).toBe(0);
    const up = new Event("pointerup");
    Object.defineProperty(up, "clientX", { value: 5 });
    el.dispatchEvent(up);
    vi.advanceTimersByTime(1000);
    expect(index(el)).toBe(1);
  });

  it("pauses in a background tab and resumes when visible", () => {
    const el = mount({ autoplay: 1000 });
    setHidden(true);
    vi.advanceTimersByTime(3000);
    expect(index(el)).toBe(0);
    setHidden(false);
    vi.advanceTimersByTime(1000);
    expect(index(el)).toBe(1);
  });

  it("stays stopped while the paused attribute is set", () => {
    const el = mount({ autoplay: 1000, paused: true });
    expect(el._carouselTimer).toBeFalsy();
    vi.advanceTimersByTime(3000);
    expect(index(el)).toBe(0);
  });

  it("never starts under prefers-reduced-motion", () => {
    global.matchMedia = (q) => ({ matches: /reduced-motion/.test(q), media: q, addEventListener() {}, removeEventListener() {} });
    const el = mount({ autoplay: 1000 });
    expect(el._carouselTimer).toBeFalsy();
    vi.advanceTimersByTime(3000);
    expect(index(el)).toBe(0);
  });

  it("removes the visibilitychange listener on teardown", () => {
    const remove = vi.spyOn(document, "removeEventListener");
    const el = mount({ autoplay: 1000 });
    el.remove();
    expect(remove).toHaveBeenCalledWith("visibilitychange", expect.any(Function));
    remove.mockRestore();
  });
});