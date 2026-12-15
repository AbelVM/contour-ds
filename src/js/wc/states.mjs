/* ============================================================================
   CONTOUR — data state and remote loading
   ----------------------------------------------------------------------------
   One implementation of the four data states (`empty`, `loading`, `error`,
   `skeleton`) and of the remote source (`src`, plus `lazy`, `refresh`,
   `timeout`).

   Before this file the same forty-line block was written into eight fragments by
   hand — 6 copies in `content.mjs`, 8 in `data.mjs`, 20 in `map.mjs`, 14 in
   `navigation.mjs` — and every copy carried the same defects, measured in
   Chromium against `dist/contour-wc.js` built at 7d75b3d (probe
   `tmp/wc9/probe.mjs`, 2026-10-27):

     1. a host with `src` painted `"Loading…Loading…"` — two nodes — because the
        copy re-rendered by calling `attributeChangedCallback` from inside
        `render()`, which on the connect path is a synchronous nested render;
     2. a 404 and a malformed body both landed on the EMPTY state
        (`{"empty":1,"error":0,"text":"No data"}`), so the component claimed it had
        no data when in fact it had failed to fetch it;
     3. nothing aborted the request: a host removed mid-flight kept
        `loadingAfterDetach: 2` stale nodes and was still written to;
     4. the state was styled by an inline `style.color`, which beat the CSS rule
        written beside it in the same commit, so the rule was dead — and 33
        generated `c-*__skeleton` names had no rule anywhere.

   Three rules fall out of that, and they are the whole design here.

   Presentation belongs to the sheet. Nothing in this file writes a `style`
   attribute; a state node carries the block-scoped element class the system
   already defines (`c-readout__loading` — 102 of those exist in `src/css/`), so a
   generated class is never one the system cannot style.

   A state is not a live region. `role="alert"` on a node that is inserted already
   carrying text is exactly what `tools/audit/contrast-and-aria.mjs` refuses: it
   scans every `[role="status"],[role="alert"],[aria-live]` whose text is non-empty
   at load, because such a region has no change left to announce. So the widget
   says `aria-busy` while it works and nothing at all when it has failed. A
   consumer that wants the failure spoken routes `contour:error` to the page's own
   `#toast-host`, which is present and empty for that purpose.

   The loader is shared per URL, not per host: a dashboard that mounts forty
   chrome widgets against one endpoint should ask it once. That is also why the
   abort belongs to the last host out, not the first — see `leaveRequest`.
   ========================================================================= */

import { setHTML, onDispose } from './core.mjs';

// Copy. A component overrides any of these through its own attribute, because a
/** Fallback state copy used when remote data is unavailable. */
export const STATE_FALLBACK = {
  empty: "No data",
  chart: "No data",
  contour: "No field",
  dropdown: "No options",
  loading: "Loading…",
  error: "Could not load.",
  invalid: "Invalid data.",
};

/**
 * Resolve a state label for a host (R18-63). A consumer supplies a `labels`
 * JSON attribute (e.g. `labels='{"loading":"Chargement…"}'`); it is merged over
 * the English default, so a partial object localises only the keys it names.
 * A malformed attribute is ignored rather than thrown — a bad label must not
 * take the widget down. Returns the default when no override is present.
 */
export function stateLabel(host, key) {
  const fallback = STATE_FALLBACK[key] || key;
  const raw = host && host.getAttribute ? host.getAttribute("labels") : null;
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && typeof parsed[key] === "string" && parsed[key]) return parsed[key];
  } catch (e) { /* a malformed labels attribute is ignored, not fatal */ }
  return fallback;
}

/**
 * Shared dashboard analysis-state vocabulary (R34-162).
 *
 * A dashboard composes several widgets and each may be loading, stale,
 * partial, filtered, selected, locked or pinned at once. This is the one
 * vocabulary a shell reads to badge a widget and a consumer reads to reason
 * about it: a component reflects its state as `data-analysis-state` and
 * announces the label, so no widget invents its own word for the same
 * condition. `ready` is the neutral default; the seven analysis states are
 * additive overlays on top of the load lifecycle (empty/loading/error).
 */
export const ANALYSIS_STATES = Object.freeze({
  loading: "Loading…",
  stale: "Updating…",
  partial: "Partial data",
  filtered: "Filtered",
  selected: "Selected",
  locked: "Locked",
  pinned: "Pinned",
  ready: "Ready",
});

/** Resolve an analysis-state label (R34-162). Unknown keys fall back to ready. */
export function analysisLabel(key) {
  return ANALYSIS_STATES[key] || ANALYSIS_STATES.ready;
}

/**
 * Reflect a host's analysis state (R34-162): set `data-analysis-state` (the
 * styling/test hook) and return the label. An unknown or absent key clears the
 * attribute back to the neutral `ready` contract. The host renders the label;
 * this only owns the vocabulary and the attribute.
 */
export function setAnalysisState(host, key) {
  const state = ANALYSIS_STATES[key] ? key : "ready";
  if (state === "ready") host.removeAttribute("data-analysis-state");
  else host.setAttribute("data-analysis-state", state);
  return analysisLabel(state);
}

// One in-flight request per URL, shared by every host that asked for it.
const remoteInflight = new Map();
// The last result per URL, so a re-mounted host paints instead of re-asking. A
// bounded entry count AND byte budget (R34-143): a few huge payloads must not
// crowd out many small ones, and the cache must not grow without limit.
const REMOTE_CACHE_MAX = 64;
const REMOTE_CACHE_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const remoteCache = new Map();
let remoteCacheBytes = 0;

const byteLen = (v) => { try { return JSON.stringify(v).length; } catch (e) { return 0; } };
function cacheEvict(key) {
  if (!remoteCache.has(key)) return;
  remoteCacheBytes -= byteLen(remoteCache.get(key));
  remoteCache.delete(key);
}
function cacheClear() {
  remoteCache.clear();
  remoteCacheBytes = 0;
}

function cacheResult(src, data) {
  const size = byteLen(data);
  // A single payload larger than the whole budget is not cached.
  if (size > REMOTE_CACHE_MAX_BYTES) return;
  // Evict oldest (Map insertion order) until both the entry and byte bounds hold.
  while (remoteCache.size >= REMOTE_CACHE_MAX || (remoteCacheBytes + size > REMOTE_CACHE_MAX_BYTES && remoteCache.size > 0)) {
    cacheEvict(remoteCache.keys().next().value);
  }
  cacheEvict(src); // replace an existing key without double-counting bytes
  remoteCache.set(src, data);
  remoteCacheBytes += size;
}

// Circuit breaker per URL (R33-73). A dead endpoint must not be hammered on
// every mount and every `refresh` tick: after CIRCUIT_THRESHOLD consecutive
// failures the circuit "opens" and hosts fail fast without a network call. It
// "half-opens" after the cooldown to let a single probe through, and a success
// closes it. The state is keyed by URL, the same key the cache and the in-flight
// map use, so one endpoint shares one circuit across every host that asks for it.
const CIRCUIT_THRESHOLD = 3;
const CIRCUIT_COOLDOWN_MS = 30000;
const remoteCircuit = new Map(); // src -> { failures, openUntil }

function circuitState(src) {
  const c = remoteCircuit.get(src);
  if (!c || !c.openUntil) return "closed";
  return Date.now() < c.openUntil ? "open" : "half-open";
}

function circuitRecordFailure(src) {
  const c = remoteCircuit.get(src) || { failures: 0, openUntil: 0 };
  c.failures += 1;
  if (c.failures >= CIRCUIT_THRESHOLD) c.openUntil = Date.now() + CIRCUIT_COOLDOWN_MS;
  remoteCircuit.set(src, c);
}

function circuitRecordSuccess(src) {
  remoteCircuit.delete(src);
}

// R34-151: the module-level caches — the URL result cache, the circuit breaker
// and the in-flight map — outlive any single host, so without a document-lifetime
// policy a bfcache snapshot restores them into a page the reader left and came
// back to: a stale result painted without re-asking, an open circuit that fails
// fast for the rest of the cooldown, or a half-dead in-flight entry no host is
// waiting on. `pagehide` drops all three and aborts live requests; a persisted
// `pageshow` (a bfcache restore) leaves them empty so the first host to ask
// re-fetches. Registered once for the document; a no-op where `window` is absent
// (SSR import).
let _docLifetimeWired = false;
function wireDocumentLifetime() {
  if (_docLifetimeWired) return;
  _docLifetimeWired = true;
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
  const dropAll = () => {
    // Clear each entry's waiters before aborting, so the rejection handler that
    // would mark hosts as errored iterates an empty set — a page going away is
    // not a load failure, and a restored page must not open on a false error.
    for (const entry of remoteInflight.values()) {
      entry.hosts.clear();
      try { entry.controller.abort(); } catch (e) { /* already settled */ }
    }
    remoteInflight.clear();
    cacheClear();
    remoteCircuit.clear();
  };
  window.addEventListener("pagehide", dropAll);
  window.addEventListener("pageshow", (e) => { if (e.persisted) dropAll(); });
}
// No top-level call: states.mjs must stay side-effect-free for tree-shaking.
// loadRemote() wires this on first use — the only path that populates the
// inflight/cache/circuit maps the policy drops.

function setStatus(host, status) {
  host._remoteStatus = status;
  // R34-153: a retry is no longer pending once the request re-issues (loading)
  // or settles (ready/error); `idle` (set by the retry handler itself) leaves
  // the pending flag for the immediate re-render to clear.
  if (status === "loading" || status === "ready" || status === "error") host._contourRetryPending = false;
  if (status !== "error") host._remoteError = null;
  // `aria-busy` is the platform's own word for "this region is mid-update", it is
  if (status === "loading") host.setAttribute("aria-busy", "true");
  else host.removeAttribute("aria-busy");
  // The same status drives the `:state(data-loading)` custom state (BY-32): a
  if (typeof host._setCustomState === "function") host._setCustomState("data-loading", status === "loading");
}

function emitState(host, name, detail) {
  host.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
}

function countOf(data) {
  if (Array.isArray(data)) return data.length;
  if (data && typeof data === "object") return Object.keys(data).length;
  return data === null || data === undefined ? 0 : 1;
}

/**
 * Leave a shared request. The host stops listening, and if it was the last host
 * that cared, the request itself is cancelled.
 *
 * This is why the abort is not simply `onDispose(host, () => controller.abort())`:
 * with a shared URL, the first widget to be removed from the page would cancel the
 * request its nine siblings are still waiting on, and the defect would look like a
 * network failure that only happens on a dashboard.
 */
function leaveRequest(host) {
  const entry = host._remoteEntry;
  host._remoteEntry = null;
  if (!entry) return;
  entry.hosts.delete(host);
  if (entry.hosts.size === 0 && entry.controller) entry.controller.abort();
}

/**
 * Ask for `src`, and report whether the host is waiting on it.
 *
 * `fields` are the attributes the payload may feed, in the order the component
 * prefers them. Reads nothing and writes nothing the component paints — the
 * values come back through `remoteData`.
 */
/** Load remote data for the given fields on a host. */
export function loadRemote(host, fields) {
  wireDocumentLifetime();
  const src = host.getAttribute("src");
  if (!src) {
    leaveRequest(host);
    setStatus(host, host._remoteData !== undefined ? "ready" : "idle");
    return;
  }
  remoteRefresh(host);
  const wanted = typeof fields === "string" ? [fields] : fields;
  // An authored attribute wins outright: the component must not fetch over the top
  // of markup the author wrote.
  if (wanted.every((f) => host.getAttribute(f) !== null)) {
    leaveRequest(host);
    setStatus(host, "ready");
    return;
  }
  // A host below the fold must not compete with the forty above it for the same
  if (!remoteVisible(host)) {
    setStatus(host, "loading");
    return;
  }
  // The shared cache is keyed by `cache-key` when the author names one,
  const noCache = host.hasAttribute("no-cache");
  const cacheKey = host.getAttribute("cache-key") || src;
  if (noCache) {
    if (host._remoteSrc === src && host._remoteData !== undefined) {
      setStatus(host, "ready");
      return;
    }
  } else {
    const cached = remoteCache.get(cacheKey);
    if (cached !== undefined) {
      host._remoteSrc = src;
      host._remoteData = cached;
      setStatus(host, "ready");
      return;
    }
    if (host._remoteSrc === src && host._remoteStatus === "ready" && host._remoteData !== undefined) {
      return;
    }
  }
  // Already asked: a host still waiting, or one whose last ask settled in
  if (host._remoteSrc === src && (host._remoteStatus === "loading" || host._remoteStatus === "error")) return; // already asked

  // Circuit open (R33-73): the endpoint has failed CIRCUIT_THRESHOLD times in a
  // row and the cooldown has not elapsed. Fail fast without a network call; the
  // host paints the error state and the next mount after the cooldown probes.
  if (circuitState(src) === "open") {
    setStatus(host, "error");
    host._remoteError = STATE_FALLBACK.error;
    return;
  }

  leaveRequest(host);
  host._remoteSrc = src;
  // R34-129: the moment the request was issued, for an opt-in minimum-busy floor.
  const started = Date.now();
  setStatus(host, "loading");

  let entry = remoteInflight.get(src);
  if (!entry) {
    entry = { hosts: new Set(), controller: new AbortController(), cacheKey, cacheKeys: new Set() };
    remoteInflight.set(src, entry);
    // All three arguments: `host` carries the timeout attribute and owns the
    entry.promise = startFetch(host, src, entry).then(
      (data) => {
        if (remoteInflight.get(src) === entry) remoteInflight.delete(src);
        // A success closes the circuit (R33-73): the endpoint answered.
        circuitRecordSuccess(src);
        // The entry is keyed by URL, but a host that named a cache-key must be
        cacheResult(src, data);
        for (const k of entry.cacheKeys) {
          if (k && k !== src) cacheResult(k, data);
        }
        for (const h of entry.hosts) {
          h._remoteData = data;
          h._remoteEntry = null;
          // R34-129: opt-in minimum-busy floor (`min-busy="<ms>"`). A load that
          // resolves faster than the floor holds the loading state for the
          // remainder, so a fast response does not flash a spinner. Default off
          // (no attribute) keeps the immediate behaviour.
          const floor = Number(h.getAttribute("min-busy")) || 0;
          const wait = floor > 0 ? Math.max(0, floor - (Date.now() - started)) : 0;
          const finish = () => {
            setStatus(h, "ready");
            emitState(h, "contour:load", { src, count: countOf(data) });
          };
          if (wait > 0) {
            if (h._remoteMinBusy) clearTimeout(h._remoteMinBusy);
            h._remoteMinBusy = setTimeout(finish, wait);
          } else {
            finish();
          }
        }
      },
      (err) => {
        if (remoteInflight.get(src) === entry) remoteInflight.delete(src);
        // A failure counts toward opening the circuit (R33-73).
        circuitRecordFailure(src);
        for (const h of entry.hosts) {
          h._remoteEntry = null;
          setStatus(h, "error");
          h._remoteError = err && err.name === "HttpError" ? `Could not load (${err.status})` : STATE_FALLBACK.error;
          emitState(h, "contour:error", {
            src,
            message: h._remoteError,
            name: err && err.name,
            status: err && err.status,
          });
        }
      }
    ).finally(() => {
      for (const h of entry.hosts) if (h.isConnected) h.requestRender();
      entry.hosts.clear();
    });
  }
  entry.hosts.add(host);
  if (!noCache && cacheKey) entry.cacheKeys.add(cacheKey);
  host._remoteEntry = entry;
  // Leaving the page is not failing the request; the host simply stops caring.
  if (!host._remoteDisposeRegistered) {
    host._remoteDisposeRegistered = true;
    onDispose(host, () => {
      host._remoteDisposeRegistered = false;
      leaveRequest(host);
    });
  }
}

/**
 * Drop a URL's cached result so the next host that asks for it re-fetches.
 * The refresh timer and the retry button already clear the entry themselves;
 * this is the page-side handle for the same job (an admin action, a
 * websocket that says the tiles changed) without forcing a remount.
 * @param {string} srcOrKey the URL — or the cache-key a host asked under
 */
/** Invalidate cached remote data by source or key. */
export function remoteInvalidate(srcOrKey) {
  cacheEvict(srcOrKey);
  // Clearing the cache is also the page-side way to close an open circuit
  // (R33-73): an admin action or a websocket that says the endpoint recovered
  // should let the next host probe immediately rather than wait the cooldown.
  remoteCircuit.delete(srcOrKey);
}

// `AbortSignal.timeout` is the platform's own deadline; where it is missing, the
function startFetch(host, src, entry) {
  const ms = parseInt(host.getAttribute("timeout") || "", 10);
  let timer = null;
  let signal = entry.controller.signal;
  if (Number.isFinite(ms) && ms > 0) {
    if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) {
      // `AbortSignal.any` needs no guard: it ships with `AbortSignal.timeout`, and
      // a host on an engine without the former has no use for the latter either.
      signal = AbortSignal.any([signal, AbortSignal.timeout(ms)]);
    } else {
      timer = setTimeout(() => entry.controller.abort(), ms);
    }
  }
  // The deadline belongs to the request, so the last host out already aborts it;
  // the timer is cleared on any settle so a cached answer costs nothing later.
  // One disposer per host, not per request: `refresh` re-issues a request, and
  // the old shape appended a closure to the host's teardown list on every one,
  // retaining a timer id that had already fired until the next disconnect.
  if (timer) {
    host._remoteDeadline = timer;
    if (!host._remoteDeadlineWired) {
      host._remoteDeadlineWired = true;
      onDispose(host, () => {
        host._remoteDeadlineWired = false;
        clearTimeout(host._remoteDeadline);
        host._remoteDeadline = null;
      });
    }
  }
  const clearDeadline = () => {
    if (!timer) return;
    clearTimeout(timer);
    if (host._remoteDeadline === timer) host._remoteDeadline = null;
  };

  return fetch(src, { signal })
    .then((res) => {
      clearDeadline();
      // The status line is the boundary. `fetch` resolves on 404 and on 500, so
      if (!res.ok) {
        const e = new Error(`Could not load (${res.status})`);
        e.name = "HttpError";
        e.status = res.status;
        throw e;
      }
      return res.text();
    })
    .then((text) => {
      try { return JSON.parse(text); }
      catch (err) {
        const e = new Error(STATE_FALLBACK.error);
        e.name = "ParseError";
        e.cause = err;
        throw e;
      }
    });
}

/**
 * The value a component should render for one field: the attribute the author
 * wrote, else the matching key of the remote payload, else nothing.
 *
 * An array payload feeds the field the component asked for, so
 * `<contour-readout src="/rows.json">` works with a bare list; an object payload
 * is matched by key, so one endpoint can serve several fields of one component.
 * The return is always the string the render body already parses, so adopting this
 * changes no component's parsing.
 */
/** Read the cached remote data for a field. */
export function remoteData(host, field) {
  const authored = host.getAttribute(field);
  if (authored !== null) return authored;
  const data = host._remoteData;
  if (data === undefined || data === null) return null;
  if (Array.isArray(data)) return JSON.stringify(data);
  if (typeof data === "object") {
    const keys = typeof field === "string" ? [field] : field;
    for (const k of keys) {
      if (data[k] === undefined) continue;
      return typeof data[k] === "string" ? data[k] : JSON.stringify(data[k]);
    }
    return null;
  }
  return String(data);
}

/**
 * `refresh="<seconds>"`: revalidate the source on a timer. The loop pauses while
 * the tab is hidden and stops when the host leaves the page, because a dashboard
 * left open in a background tab is the common way a design system becomes the
 * reason a laptop is warm.
 *
 * Registered once per mount: `remoteRefresh` is called from `render()`, and a
 * timer scheduled here fires and clears `_remoteTimer`, so the guard has to be a
 * flag that survives the tick or every re-render adds another loop.
 */
/** Refresh remote data for a host. */
export function remoteRefresh(host) {
  const seconds = parseFloat(host.getAttribute("refresh") || "");
  const want = host.hasAttribute("src") && Number.isFinite(seconds) && seconds > 0;
  if (!want) {
    if (host._remoteTimer !== undefined) { clearTimeout(host._remoteTimer); host._remoteTimer = undefined; }
    host._remoteLoop = false;
    return;
  }
  if (host._remoteLoop) return;
  host._remoteLoop = true;
  const tick = () => {
    host._remoteTimer = undefined;
    if (!host.isConnected || !host.hasAttribute("refresh")) { host._remoteLoop = false; return; }
    if (document.hidden) { host._remoteTimer = setTimeout(tick, 1000); return; }
    // R34-50: honour prefers-reduced-data at runtime — a 4× longer poll and a
    // reflected flag, so a metered/limited user is not re-fetching on the
    // default cadence. The data stays live, just cheaper.
    if (prefersReducedData()) {
      host.setAttribute("data-reduced-data", "");
      host._remoteTimer = setTimeout(tick, Math.max(1000, seconds * 1000 * reducedDataFactor()));
      return;
    }
    host.removeAttribute("data-reduced-data");
    const src = host.getAttribute("src");
    const namedKey = host.getAttribute("cache-key");
    if (namedKey) cacheEvict(namedKey);
    cacheEvict(src);
    host._remoteSrc = null;
    host._remoteLoop = false;
    host.requestRender();
  };
  host._remoteTimer = setTimeout(tick, Math.max(1000, seconds * 1000));
  onDispose(host, () => {
    clearTimeout(host._remoteTimer);
    host._remoteTimer = undefined;
    host._remoteLoop = false;
  });
}

// `loading="lazy"` belongs to the markup, not to the platform: an element below
let _sharedLazyIO = null;
const _sharedLazyTargets = new Map();
/** Whether remote data is currently visible. */
export function remoteVisible(host) {
  if (!host.hasAttribute("lazy")) return true;
  if (typeof IntersectionObserver !== "function") return true;
  if (host._remoteVisible) return true;
  if (host._lazyRegistered) return false;
  if (!_sharedLazyIO) {
    _sharedLazyIO = new IntersectionObserver((records) => {
      for (const r of records) {
        const activate = _sharedLazyTargets.get(r.target);
        if (!activate || !r.isIntersecting) continue;
        _sharedLazyTargets.delete(r.target);
        _sharedLazyIO.unobserve(r.target);
        activate();
      }
    }, { rootMargin: "200px" });
  }
  const activate = () => {
    host._remoteVisible = true;
    host._lazyRegistered = false;
    host.requestRender();
  };
  host._lazyRegistered = true;
  _sharedLazyTargets.set(host, activate);
  _sharedLazyIO.observe(host);
  onDispose(host, () => {
    _sharedLazyIO.unobserve(host);
    _sharedLazyTargets.delete(host);
    host._lazyRegistered = false;
  });
  return false;
}

/**
 * Page-side visibility events (BY-42). The loader's `remoteVisible` is one-shot
 * and loader-internal: it exists to gate a single fetch. A dashboard that does
 * its own ink work (a non-loader animation, a slow layout) needs the same
 * signal exported, with both halves — enter AND leave — because "paused until
 * it enters" is only useful if the pause lifts. Events are the loader's own
 * convention: bubbles + composed, on the host.
 *
 * The returned disposer stops the observer; it is also wired to onDispose so a
 * host removed from the DOM stops observing without the caller tracking it.
 * Where IntersectionObserver is missing the honest fallback is to report the
 * element as entered once and stop: an unobserved element is not "never seen",
 * and a dashboard that waits for leave that can never come is a dashboard that
 * never resumes.
 */
/** Watch viewport intersection for lazy loading. */
export function watchViewport(host) {
  if (host._contourViewWired) return () => {};
  host._contourViewWired = true;
  const emit = (type) => host.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true }));
  if (typeof IntersectionObserver !== "function") {
    emit("contour:view-enter");
    return () => {};
  }
  const io = new IntersectionObserver((records) => {
    for (const r of records) {
      if (r.isIntersecting) emit("contour:view-enter");
      else emit("contour:view-leave");
    }
  });
  io.observe(host);
  onDispose(host, () => io.disconnect());
  return () => io.disconnect();
}

// ---------------------------------------------------------------------------

/**
 * R34-17: the one virtual-window range calculation, shared by every virtualized
 * list/table/grid. Given a scroll offset, the measured row height, the measured
 * viewport height and the total row count, return the `[start, end)` band to
 * render plus an `overscan` of rows above and below so a fast wheel never shows
 * a blank edge. The table and the data grid both call this instead of each
 * re-deriving the clamp (which is how a 400px guess and a measured height came
 * to disagree in the first place).
 */
export function virtualRange(scrollTop, rowHeight, viewport, total, overscan = 6) {
  const rh = rowHeight > 0 ? rowHeight : 1;
  const count = Math.ceil((viewport > 0 ? viewport : 400) / rh) + overscan;
  let start = Math.floor((scrollTop || 0) / rh);
  if (start < 0) start = 0;
  const maxStart = Math.max(0, total - count);
  if (start > maxStart) start = maxStart;
  const end = Math.min(total, start + count);
  return { start, end, count };
}

// A state node carries the block-scoped element class the sheet already defines
function stateNode(block, kind, text) {
  const node = document.createElement("div");
  node.className = "c-" + block + "__" + kind;
  node.dataset.contourState = kind;
  node.textContent = text;
  return node;
}

function skeletonRow(i, total) {
  // The system's own skeleton block and its own modifiers: `--title` for the first
  const node = document.createElement("div");
  node.className = "c-skeleton " + (i === 0 && total > 1 ? "c-skeleton--title" : "c-skeleton--text");
  node.dataset.contourState = "skeleton";
  return node;
}

/**
 * Paint the host's data state, if it has one. Returns true when a state took over
 * the render, so the caller returns before building content it would discard.
 *
 * The order is deliberate: `loading` (attribute or open request) wins over `error`,
 * because a retry in flight is not a failure, and either wins over `skeleton`,
 * which is a placeholder for a state the host may already be in.
 */
/** Render loading/empty/error states for a block. */
export function renderStates(host, block, opts) {
  const options = opts || {};
  const loading = host.getAttribute("loading");
  // R34-152: an authored `loading` always paints the loading state — the author
  // asked for it. A *remote* load only paints the spinner on the first load,
  // when there is nothing to show yet; a refresh keeps the previous content on
  // screen (stale-while-revalidate) under `aria-busy`, so a background poll or
  // a retry does not blank a grid the reader is scrolled into. Selection and
  // scroll live in the component and are left untouched.
  if (loading !== null) {
    host.appendChild(stateNode(block, "loading", loading || stateLabel(host, "loading")));
    return true;
  }
  if (host._remoteStatus === "loading") {
    if (host._remoteData === undefined) {
      host.appendChild(stateNode(block, "loading", stateLabel(host, "loading")));
      return true;
    }
    return false;
  }
  const error = host.getAttribute("error");
  if (error !== null || host._remoteStatus === "error") {
    const message = (error !== null && error !== "") ? error : (host._remoteError || stateLabel(host, "error"));
    const node = stateNode(block, "error", message);
    // `retry` is the actionable half of an error. It reuses the button the system
    if (host.hasAttribute("retry")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "c-btn c-btn--ghost c-btn--sm";
      // R31-145: retry is a primary recovery action — icon+text, never icon-only.
      setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-refresh" /></svg>');
      btn.appendChild(document.createTextNode(" " + (host.getAttribute("retry") || "Retry")));
      btn.dataset.action = "retry";
      node.appendChild(btn);
    }
    host.appendChild(node);
    return true;
  }
  if (host.hasAttribute("skeleton")) {
    const asked = parseInt(host.getAttribute("skeleton") || "3", 10);
    const count = Math.min(options.max || 6, Math.max(1, Number.isFinite(asked) ? asked : 3));
    for (let i = 0; i < count; i++) host.appendChild(skeletonRow(i, count));
    return true;
  }
  return false;
}

/** Paint the empty state — for a host with no data and no authored content. */
/** Render the empty state for a block. */
export function renderEmpty(host, block) {
  host.appendChild(stateNode(block, "empty", host.getAttribute("empty") || stateLabel(host, "empty")));
}

/**
 * R36-078: paint the error state for a malformed JSON attribute. A console
 * warning alone leaves an empty labelled region indistinguishable from
 * "no items"; the rendered error node (the block's __error class, styled
 * like every other state node) makes the authoring mistake visible in the
 * page during development. Cleared at the top of the next render via
 * clearJsonError so fixing the attribute removes the notice.
 */
export function renderJsonError(host, block, attrLabel) {
  clearJsonError(host);
  const node = stateNode(block, "error", `${stateLabel(host, "invalid")} (${attrLabel || "attribute"})`);
  node.dataset.jsonError = "";
  host.appendChild(node);
}

/** Remove any JSON-error notice a previous render painted. */
export function clearJsonError(host) {
  if (!host || !host.querySelectorAll) return;
  host.querySelectorAll("[data-json-error]").forEach((n) => n.remove());
}

/**
 * R24-24: shared JSON array parser. Parses a JSON attribute and returns an
 * array (empty if not an array or malformed). Warns on malformed JSON so
 * the error is visible in the console.
 */
export function parseArrayAttr(host, attr, warn) {
  const raw = host.getAttribute(attr);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (warn) warn(host, attr, new Error("not an array"));
    return [];
  } catch (e) {
    if (warn) warn(host, attr, e);
    return [];
  }
}

// Delegated on the host (AGENTS.md rule 12): the retry button is regenerated on
// every render, so a listener bound to the node would be dropped by the next pass.
/** Wire state (loading/empty/error) interactions for a host. */
export function wireStates(host) {
  if (host._contourStatesWired) return;
  host._contourStatesWired = true;
  host.addEventListener("click", (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-action="retry"]') : null;
    if (!btn || !host.contains(btn)) return;
    e.preventDefault();
    // R34-153: one retry at a time. A retry already in flight must not be
    // re-issued by a second click — that produced duplicate requests and
    // duplicate start events. The button only exists in the error state, but a
    // fast double-click (two clicks in one task, before the re-render microtask
    // flips the status to loading) lands here twice; `_contourRetryPending`
    // closes that window and is cleared by `setStatus` when the request
    // re-issues (loading) or settles (ready/error).
    if (host._contourRetryPending || host._remoteStatus === "loading") return;
    const hadFocus = document.activeElement === btn;
    // Invalidate only the source this host asked under (and its named key), so
    // a retry does not evict an unrelated endpoint's cache. Filters, sort,
    // selection and scroll are component state and are deliberately preserved.
    const src = host.getAttribute("src");
    const namedKey = host.getAttribute("cache-key");
    if (namedKey) cacheEvict(namedKey);
    if (src) cacheEvict(src);
    leaveRequest(host);
    host._remoteSrc = null;
    host._remoteData = undefined;
    setStatus(host, "idle");
    if (src) host._contourRetryPending = true;
    // Start event now; the result arrives as the loader's own contour:load /
    // contour:error when the request settles, so listeners get a matched pair.
    emitState(host, "contour:retry", { src });
    host.requestRender();
    // R34-153: the retry button is about to be replaced by the re-render; if it
    // held focus, return focus to the host's first control (or the host) so
    // focus is not dropped to <body>.
    if (hadFocus) queueMicrotask(() => {
      if (!host.isConnected) return;
      const f = host.querySelector('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
      const t = f || (typeof host.focus === "function" ? host : null);
      if (t) { try { t.focus(); } catch (err) {} }
    });
  });
}

/* ============================================================================
   Resilience (R34-154/155/156/159/161)
   ----------------------------------------------------------------------------
   A degraded surface is not a blank one: the widget keeps its last good data,
   says why it is degraded, names what was shed and the action that recovers it.
   These helpers are the shared vocabulary the state, map and data families use
   so a shell reads one shape and a consumer writes one handler.
   ========================================================================= */

/** R34-161: a malformed payload is typed and non-fatal — never a blank widget. */
export function emitParseError(host, { src, reason, partial } = {}) {
  emitState(host, "contour:parse-error", {
    src: src || (host.getAttribute && host.getAttribute("src")) || "",
    reason: reason || "parse",
    partial: !!partial,
  });
}

/** R34-155: bridge an async / engine / render error into the page error contract. */
export function bridgeError(host, err, name) {
  const n = name || (err && err.name) || "error";
  const message = (err && err.message) || String(err || "Unknown error");
  const status = (err && err.status) || 0;
  if (host._remoteStatus !== "error") setStatus(host, "error");
  host._remoteError = message;
  emitState(host, "contour:error", {
    src: (host.getAttribute && host.getAttribute("src")) || "",
    message,
    name: n,
    status,
  });
}

/**
 * R34-159: a debounced ResizeObserver with stale-callback cancellation. The
 * callback runs on the trailing edge only, so a drag that fires a burst of
 * observations collapses to one settle; the returned disposer disconnects and
 * cancels any pending callback, so a detached host never runs a stale one.
 */
export function onResizeSettled(el, cb, { wait = 120, immediate = false } = {}) {
  if (!el || typeof ResizeObserver === "undefined") return () => {};
  let timer = 0;
  const ro = new ResizeObserver(() => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = 0; cb(); }, wait);
  });
  ro.observe(el);
  if (immediate) cb();
  return () => { ro.disconnect(); if (timer) clearTimeout(timer); };
}

/** R34-156: is the browser offline? (navigator is absent under jsdom/SSR.) */
function offlineFlag() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

/**
 * R34-50: `prefers-reduced-data` is a runtime budget, not a CSS media query.
 * Removing an animation saves no bytes; the bytes are the remote refresh, the
 * streaming cadence and the tile quality. A host reads this to slow its poll,
 * thin its stream and drop tile detail. Absent under jsdom/SSR (matchMedia is
 * not defined there), so it degrades to "no preference".
 */
export function prefersReducedData() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-data: reduce)").matches;
}

/** R34-50: the reduced-data poll multiplier — a 4× longer interval, floored. */
function reducedDataFactor() {
  return prefersReducedData() ? 4 : 1;
}

/**
 * R34-156: offline/online lifecycle mixin. Reflects `data-offline`, emits
 * `contour:offline` / `contour:online`, and exposes `isOffline()` so a host
 * can pause remote refresh and hold stale data rather than blanking. A host
 * that is already offline at connect is announced once.
 */
export function withResilience(Base) {
  return class extends Base {
    static get observed() {
      const base = (super.observed && Array.isArray(super.observed)) ? super.observed : [];
      return Array.from(new Set(base.concat(["offline"])));
    }
    connectedCallback() {
      if (super.connectedCallback) super.connectedCallback();
      if (this._resilienceWired || typeof window === "undefined") return;
      this._resilienceWired = true;
      this._onOffline = () => {
        this._offline = true;
        this.setAttribute("data-offline", "");
        emitState(this, "contour:offline", { reason: "network" });
      };
      this._onOnline = () => {
        this._offline = false;
        this.removeAttribute("data-offline");
        emitState(this, "contour:online", {});
      };
      this.listen(window, "offline", this._onOffline);
      this.listen(window, "online", this._onOnline);
      if (offlineFlag()) this._onOffline();
    }
    attributeChangedCallback(name, old, val) {
      if (super.attributeChangedCallback) super.attributeChangedCallback(name, old, val);
      if (name === "offline" && this.isConnected) {
        this._offline = this.hasAttribute("offline");
        this.toggleAttribute("data-offline", this._offline);
      }
    }
    isOffline() { return !!this._offline; }
  };
}
