/**
 * @vitest-environment jsdom
 *
 * R32-08: the shared remote loader (`src/js/wc/states.mjs`) must be dependable
 * under the conditions a real dashboard produces — many hosts sharing one URL,
 * a host leaving mid-flight, a deadline, a 404, a malformed body and an empty
 * body. These are the cases the pre-loader copies got wrong (a 404 landing on
 * EMPTY, a request surviving detach, a late write to a removed host); the gate
 * pins the shared implementation so a regression in any of them fails here.
 *
 * The loader is exercised through its public surface only (`loadRemote`,
 * `remoteData`, `renderStates`); `fetch` is stubbed so the timing is
 * deterministic and no network is touched.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { loadRemote, remoteData, remoteInvalidate, renderStates, wireStates } from "../../src/js/wc/states.mjs";

// A Response-like object: the loader reads `ok`, `status` and `text()`.
const response = (body, { ok = true, status = 200 } = {}) => ({
  ok,
  status,
  text: async () => body,
});

// A controllable fetch: each call returns a deferred the test settles by hand,
// and records the signal so abort can be observed.
function makeFetch() {
  const calls = [];
  const fn = (src, opts = {}) => {
    const entry = { src, signal: opts.signal, settled: false };
    entry.promise = new Promise((resolve, reject) => {
      entry.resolve = (value) => { entry.settled = true; resolve(value); };
      entry.reject = (err) => { entry.settled = true; reject(err); };
      // A real fetch rejects when its signal aborts; the stub must too, or a
      // request a host abandoned mid-flight would never settle and would wedge
      // the shared in-flight entry for every later host.
      if (opts.signal) {
        opts.signal.addEventListener("abort", () => {
          if (entry.settled) return;
          const e = new Error("The operation was aborted");
          e.name = "AbortError";
          entry.reject(e);
        });
      }
    });
    calls.push(entry);
    return entry.promise;
  };
  fn.calls = calls;
  return fn;
}

// A minimal host: a real jsdom element (so isConnected / dispatchEvent work)
// with the two methods the loader expects a component to provide.
function makeHost(attrs = {}) {
  const el = document.createElement("div");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.requestRender = () => {};
  el._setCustomState = () => {};
  document.body.appendChild(el);
  return el;
}

// Let the loader's promise chain settle.
const flush = async () => {
  for (let i = 0; i < 6; i++) await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};

let originalFetch;
beforeEach(() => {
  originalFetch = globalThis.fetch;
  remoteInvalidate("/rows.json");
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  // R34-151: reset the module-level caches/in-flight map between tests so a
  // pending request from one test cannot wedge the next.
  window.dispatchEvent(new PageTransitionEvent("pagehide", {}));
  document.body.innerHTML = "";
});

describe("remote loader — shared request lifecycle (R32-08)", () => {
  it("deduplicates an in-flight request by URL across hosts", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    const b = makeHost({ src: "/rows.json" });

    loadRemote(a, "rows");
    loadRemote(b, "rows");
    expect(f.calls).toHaveLength(1); // one request, two waiters

    f.calls[0].resolve(response(JSON.stringify([{ x: 1 }])));
    await flush();
    expect(a._remoteStatus).toBe("ready");
    expect(b._remoteStatus).toBe("ready");
    expect(remoteData(a, "rows")).toBe(JSON.stringify([{ x: 1 }]));
  });

  it("does not abort while a sibling still waits, aborts on the last leave", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    const b = makeHost({ src: "/rows.json" });
    loadRemote(a, "rows");
    loadRemote(b, "rows");
    const signal = f.calls[0].signal;
    expect(signal.aborted).toBe(false);

    // `a` leaves (src removed) — `b` still cares, so no abort.
    a.removeAttribute("src");
    loadRemote(a, "rows");
    expect(signal.aborted).toBe(false);

    // `b` leaves — last one out aborts the request.
    b.removeAttribute("src");
    loadRemote(b, "rows");
    expect(signal.aborted).toBe(true);
  });

  it("maps a 404 to the error state, never to empty", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    loadRemote(a, "rows");
    f.calls[0].resolve(response("", { ok: false, status: 404 }));
    await flush();
    expect(a._remoteStatus).toBe("error");
    expect(a._remoteError).toContain("404");
    // The error render path is taken, not the empty one.
    a.innerHTML = "";
    expect(renderStates(a, "readout")).toBe(true);
    expect(a.querySelector('[data-contour-state="error"]')).toBeTruthy();
    expect(a.querySelector('[data-contour-state="empty"]')).toBeNull();
  });

  it("maps a malformed body to the error state (ParseError)", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    loadRemote(a, "rows");
    f.calls[0].resolve(response("{not json"));
    await flush();
    expect(a._remoteStatus).toBe("error");
    expect(a._remoteError).toBe("Could not load.");
  });

  it("treats an empty array as ready with a zero count, not an error", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    loadRemote(a, "rows");
    let loadDetail;
    a.addEventListener("contour:load", (e) => { loadDetail = e.detail; });
    f.calls[0].resolve(response("[]"));
    await flush();
    expect(a._remoteStatus).toBe("ready");
    expect(loadDetail).toEqual({ src: "/rows.json", count: 0 });
  });

  it("serves a second host from cache without a second request", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    loadRemote(a, "rows");
    f.calls[0].resolve(response("[1,2,3]"));
    await flush();
    expect(f.calls).toHaveLength(1);

    const b = makeHost({ src: "/rows.json" });
    loadRemote(b, "rows");
    await flush();
    expect(f.calls).toHaveLength(1); // cache hit, no new request
    expect(b._remoteStatus).toBe("ready");
    expect(remoteData(b, "rows")).toBe("[1,2,3]");
  });

  it("evicts the oldest URL past the 64-entry cache bound (R34-143)", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const hosts = [];
    for (let i = 0; i < 65; i++) {
      const h = makeHost({ src: `/r${i}.json` });
      loadRemote(h, "rows");
      hosts.push(h);
    }
    for (const c of f.calls) c.resolve(response("[1]"));
    await flush();
    expect(f.calls).toHaveLength(65);

    // The most recent URL is still cached: a fresh host's reload is a hit.
    loadRemote(makeHost({ src: "/r64.json" }), "rows");
    await flush();
    expect(f.calls).toHaveLength(65);

    // The oldest was evicted to stay within 64 entries: a fresh host re-fetches.
    loadRemote(makeHost({ src: "/r0.json" }), "rows");
    await flush();
    expect(f.calls).toHaveLength(66);
  });

  it("honours the timeout attribute and lands on the error state", async () => {
    const f = makeFetch((src, opts) => {
      // Reject when the deadline aborts the signal.
      return new Promise((resolve, reject) => {
        opts.signal.addEventListener("abort", () => {
          const e = new Error("The operation was aborted");
          e.name = "AbortError";
          reject(e);
        });
      });
    });
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json", timeout: "20" });
    loadRemote(a, "rows");
    await new Promise((r) => setTimeout(r, 80));
    expect(a._remoteStatus).toBe("error");
  });
});

describe("remote loader — busy + error signalling (R33-75)", () => {
  it("sets aria-busy while loading and clears it on ready", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    loadRemote(a, "rows");
    // The host is mid-update: the platform's own busy word is set.
    expect(a.getAttribute("aria-busy")).toBe("true");
    f.calls[0].resolve(response(JSON.stringify([{ x: 1 }])));
    await flush();
    expect(a._remoteStatus).toBe("ready");
    expect(a.hasAttribute("aria-busy")).toBe(false);
  });

  it("emits contour:error and clears aria-busy on failure", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    const errors = [];
    a.addEventListener("contour:error", (e) => errors.push(e.detail));
    loadRemote(a, "rows");
    expect(a.getAttribute("aria-busy")).toBe("true");
    f.calls[0].reject(new Error("boom"));
    await flush();
    expect(a._remoteStatus).toBe("error");
    expect(a.hasAttribute("aria-busy")).toBe(false);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ src: "/rows.json" });
  });
});

describe("remote loader — document-lifetime cache policy (R34-151)", () => {
  it("drops the shared cache on pagehide so a bfcache restore re-fetches", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    loadRemote(a, "rows");
    f.calls[0].resolve(response("[1,2,3]"));
    await flush();
    expect(f.calls).toHaveLength(1); // one request, result cached

    // The page goes away (bfcache snapshot): the module-level cache must not be
    // restored into the page the reader returns to, so the next host re-fetches.
    window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
    const b = makeHost({ src: "/rows.json" });
    loadRemote(b, "rows");
    expect(f.calls).toHaveLength(2);
  });

  it("aborts in-flight requests on pagehide without marking hosts errored", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    loadRemote(a, "rows");
    expect(f.calls[0].signal.aborted).toBe(false);
    window.dispatchEvent(new PageTransitionEvent("pagehide", {}));
    expect(f.calls[0].signal.aborted).toBe(true);
    await flush();
    // A page going away is not a load failure: the host is not flipped to error.
    expect(a._remoteStatus).not.toBe("error");
  });
});

describe("remote loader — stale-while-revalidate + retry (R34-152 / R34-153)", () => {
  it("keeps previous content visible during a refresh (no loading takeover)", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    loadRemote(a, "rows");
    f.calls[0].resolve(response("[1,2,3]"));
    await flush();
    expect(a._remoteStatus).toBe("ready");

    // A refresh flips the status back to loading while the old data is still on
    // the host: renderStates must NOT take over the render.
    a.innerHTML = "";
    a._remoteStatus = "loading";
    expect(renderStates(a, "readout")).toBe(false);
    expect(a.querySelector('[data-contour-state="loading"]')).toBeNull();
  });

  it("still paints the loading state on the first load (nothing to keep)", () => {
    const a = makeHost({ src: "/rows.json" });
    a.innerHTML = "";
    a._remoteStatus = "loading"; // no _remoteData yet
    expect(renderStates(a, "readout")).toBe(true);
    expect(a.querySelector('[data-contour-state="loading"]')).toBeTruthy();
  });

  it("an authored loading attribute always wins", () => {
    const a = makeHost({ loading: "Fetching…", src: "/rows.json" });
    a._remoteData = [{ x: 1 }]; // stale data present
    a._remoteStatus = "loading";
    a.innerHTML = "";
    expect(renderStates(a, "readout")).toBe(true);
    const node = a.querySelector('[data-contour-state="loading"]');
    expect(node).toBeTruthy();
    expect(node.textContent).toBe("Fetching…");
  });

  it("ignores a second retry while one is pending, and emits one start", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json", retry: "Retry" });
    loadRemote(a, "rows");
    f.calls[0].reject(new Error("boom"));
    await flush();
    expect(a._remoteStatus).toBe("error");

    wireStates(a);
    a.innerHTML = "";
    renderStates(a, "readout"); // paints the retry button
    const btn = a.querySelector('[data-action="retry"]');
    expect(btn).toBeTruthy();
    const starts = [];
    a.addEventListener("contour:retry", (e) => starts.push(e.detail));

    btn.click(); // first retry: pending set, cache cleared, idle
    btn.click(); // second click in the same task: blocked by the pending guard
    expect(starts).toHaveLength(1);
  });
});
describe("remote loader — minimum busy duration (R34-129)", () => {
  it("holds the loading state for an opt-in min-busy floor", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json", "min-busy": "200" });
    loadRemote(a, "rows");
    f.calls[0].resolve(response("[1,2,3]"));
    await flush();
    // The floor is still holding: not ready yet.
    expect(a._remoteStatus).toBe("loading");
    await new Promise((r) => setTimeout(r, 260));
    expect(a._remoteStatus).toBe("ready");
  });

  it("resolves immediately without min-busy (default)", async () => {
    const f = makeFetch();
    globalThis.fetch = f;
    const a = makeHost({ src: "/rows.json" });
    loadRemote(a, "rows");
    f.calls[0].resolve(response("[1,2,3]"));
    await flush();
    expect(a._remoteStatus).toBe("ready");
  });
});
