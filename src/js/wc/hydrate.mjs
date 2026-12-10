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

// R37-013: batch the ContourElements freeze/publish in a microtask, mirroring
// core's define() (R36-031) — per-define republication copied the registry
// array on every hydration step.
let _publishQueued = false;
const publishRegistered = () => {
  if (typeof window === "undefined" || _publishQueued) return;
  _publishQueued = true;
  queueMicrotask(() => {
    _publishQueued = false;
    window.ContourElements = Object.freeze(REGISTERED.slice());
  });
};

const defineNow = (name, cls) => {
  // R31-42: this is deliberately NOT core's define() — core's define consults
  // the ContourDefineDefer hook, which would re-defer the very element we are
  // defining (an infinite loop). It is the one place that must bypass the hook,
  // so it registers directly. Keep it in lockstep with core's define().
  if (customElements.get(name)) { PENDING.delete(name); return; }
  customElements.define(name, cls);
  PENDING.delete(name);
  REGISTERED.push(name);
  publishRegistered();
};

const hydrateRoot = (root) => {
  if (!PENDING.size || !root?.querySelectorAll) return;
  for (const [name, cls] of [...PENDING]) if (root.querySelector(name)) defineNow(name, cls);
};

const hydrateAll = () => {
  HYDRATE_ALL = true;
  for (const [name, cls] of [...PENDING]) defineNow(name, cls);
  teardown();
};

// R37-018: IntersectionObserver replaces the scroll/resize listeners and the
// per-tick getBoundingClientRect scan over every section. A section becomes
// eligible when it enters a rootMargin of 200% of viewport height below the
// fold (the old `rect.top > innerHeight * 3` threshold), and stays eligible
// once reached — including sections scrolled past quickly, which IO still
// reports as crossing. Chrome outside sections hydrates on the first pass.
let io = null;
const observedSections = new Set();
const teardown = () => {
  if (io) { io.disconnect(); io = null; }
  observedSections.clear();
  if (listener && typeof window !== "undefined") { window.removeEventListener("hashchange", jump); listener = null; }
};

const sections = () => {
  if (typeof document === "undefined") return [];
  return [...document.querySelectorAll("main section[id], section[id]")];
};

const observeSections = () => {
  if (typeof IntersectionObserver === "undefined") return;
  if (!io) {
    io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        // R37-018 fix: an instant jump to the bottom (deep link, End key,
        // programmatic scroll) passes sections without them ever intersecting
        // — their entry reports not-intersecting with the rect above the
        // root. The old rect scan treated passed sections as eligible
        // ("reached OR passed"); keep that semantics here.
        const passed = e.boundingClientRect && e.boundingClientRect.bottom < 0;
        if (!e.isIntersecting && !passed) continue;
        visited.add(e.target);
        io.unobserve(e.target);
        observedSections.delete(e.target);
      }
      schedule();
    }, { rootMargin: "0px 0px 200% 0px" });
  }
  // Idempotent: sections parsed after the first defer (script in head, or a
  // unit page whose fragment lands late) are picked up on the next pass.
  for (const sec of sections()) {
    if (!observedSections.has(sec) && !visited.has(sec)) { io.observe(sec); observedSections.add(sec); }
  }
};

const tick = () => {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (HYDRATE_ALL || !PENDING.size) return;
  observeSections();
  // R37-018 fix: an instant jump (End key, deep link, programmatic scroll)
  // teleports past sections without any IO entry (intersection 0 -> 0), so
  // sweep passed sections (rect above the viewport) into visited here. This
  // runs on IO/defer ticks only — never per scroll event — so the rect reads
  // stay off the scroll path the observer replaced.
  for (const sec of sections()) {
    if (!visited.has(sec) && sec.getBoundingClientRect().bottom < 0) visited.add(sec);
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
    if (!PENDING.size) teardown();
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
    // R37-018: every defer schedules a tick (RAF-coalesced). IO handles
    // section eligibility; the tick also picks up chrome elements and any
    // registrations that streamed in after the first pass — the job the old
    // scroll listener did implicitly. Without this, a document with no
    // section[id] (fragment units) never re-ticks and nothing hydrates.
    if (listener) { observeSections(); schedule(); }
    if (!listener) {
      listener = schedule;
      window.addEventListener("hashchange", jump);
      if (typeof IntersectionObserver === "undefined") {
        // No IO (very old engine): defining everything now is correct, just
        // eager — the deferral is an optimisation, never a requirement.
        hydrateAll();
        return true;
      }
      const start = () => { observeSections(); tick(); };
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
