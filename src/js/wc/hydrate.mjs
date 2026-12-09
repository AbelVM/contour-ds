/**
 * Lazy hydration for long documents (R26-92). GUIDE-ONLY: importing this module
 * installs a deferral hook that core.mjs's define() consults. A consumer that
 * does not import it registers every element immediately, exactly as before, and
 * pays nothing — core is concatenated into every bundle, so the machinery lives
 * here rather than there.
 *
 * The markup is never deferred: every section is complete static HTML, so JS-off,
 * deep links, print and find-in-page are unaffected. Only the element DEFINITION
 * waits until its section is near the viewport.
 *
 * Load this BEFORE the wc entry point, and mark the document data-hydrate="lazy".
 * @module contour-wc-hydrate
 */
import { REGISTERED } from "./core.mjs";

const PENDING = new Map();
let HYDRATE_ALL = false;
let listener = null;
const visited = new Set();

const defineNow = (name, cls) => {
  // R31-42: this is deliberately NOT core's define() — core's define consults
  // the ContourDefineDefer hook, which would re-defer the very element we are
  // defining (an infinite loop). It is the one place that must bypass the hook,
  // so it registers directly. Keep it in lockstep with core's define().
  if (customElements.get(name)) { PENDING.delete(name); return; }
  customElements.define(name, cls);
  PENDING.delete(name);
  REGISTERED.push(name);
  if (typeof window !== "undefined") window.ContourElements = Object.freeze(REGISTERED.slice());
};

const hydrateRoot = (root) => {
  if (!PENDING.size || !root?.querySelectorAll) return;
  for (const [name, cls] of [...PENDING]) if (root.querySelector(name)) defineNow(name, cls);
};

const hydrateAll = () => {
  HYDRATE_ALL = true;
  for (const [name, cls] of [...PENDING]) defineNow(name, cls);
  if (listener && typeof window !== "undefined") { window.removeEventListener("scroll", listener); window.removeEventListener("resize", listener); window.removeEventListener("hashchange", jump); listener = null; }
};

const sections = () => {
  if (typeof document === "undefined") return [];
  return [...document.querySelectorAll("main section[id], section[id]")];
};

const tick = () => {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (HYDRATE_ALL || !PENDING.size) return;
  const bottom = (window.innerHeight || 900) * 3;
  for (const sec of sections()) {
    // Reached OR passed: a section scrolled past before a child rendered must
    // stay eligible, or that child is never defined.
    if (sec.getBoundingClientRect().top > bottom) continue;
    visited.add(sec);
  }
  const eligible = [];
  for (const [name, cls] of [...PENDING]) {
    for (const sec of visited) if (sec.querySelector(name)) { eligible.push([name, cls]); break; }
  }
  // Chrome outside any section (header, footer, overlays) hydrates at once.
  for (const [name, cls] of [...PENDING]) {
    const inst = document.querySelector(name);
    if (inst && !inst.closest("section[id]")) eligible.push([name, cls]);
  }
  // R36-073: defining every eligible element synchronously upgrades and
  // renders all their instances in one task (measured 311ms longtasks on
  // guide load). Spread the defines across frames with a small time budget
  // so hydration yields to input and paint; defineNow is idempotent, so
  // overlapping ticks cannot double-define.
  let i = 0;
  const step = () => {
    const deadline = performance.now() + 8;
    while (i < eligible.length && performance.now() < deadline) {
      const [name, cls] = eligible[i];
      i += 1;
      if (PENDING.has(name)) defineNow(name, cls);
    }
    if (i < eligible.length) { requestAnimationFrame(step); return; }
    if (!PENDING.size && listener && typeof window !== "undefined") { window.removeEventListener("scroll", listener); window.removeEventListener("resize", listener); window.removeEventListener("hashchange", jump); listener = null; }
  };
  step();
};

let queued = false;
const schedule = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; tick(); }); };

const jump = () => {
  if (typeof window === "undefined" || typeof document === "undefined" || typeof location === "undefined") return;
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id && typeof document !== "undefined" && document.getElementById(id);
  if (target) hydrateRoot(target.closest("section") ?? target);
};

const isLazyDocument = () => {
  if (typeof document === "undefined") return false;
  return document.documentElement?.getAttribute("data-hydrate") === "lazy";
};

if (isLazyDocument()) {
  // R36-034: namespaced hook (core reads ContourDefineDefer first, legacy
  // __contourDefineDefer as fallback for external consumers).
  window.ContourDefineDefer = (name, cls) => {
    if (HYDRATE_ALL || customElements.get(name)) return false;
    PENDING.set(name, cls);
    if (!listener) {
      listener = schedule;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });
      window.addEventListener("hashchange", jump);
      const start = () => { tick(); schedule(); };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
      else start();
      jump();
    }
    return true;
  };
  window.ContourHydrate = Object.freeze({
    all: hydrateAll,
    section: (el) => hydrateRoot(el?.closest?.("section") ?? el),
    pending: () => Object.freeze([...PENDING.keys()]),
  });
}

export { hydrateAll, hydrateRoot };
