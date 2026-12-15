  /** R37-127: read URL hash state into a plain object. */
  export function readUrlState() {
    const out = {};
    try {
      if (typeof location === "undefined" || !location.hash) return out;
      const hash = String(location.hash).replace(/^#/, "");
      if (!hash || !hash.includes("=")) return out;
      const params = new URLSearchParams(hash);
      for (const [k, v] of params) out[k] = v;
    } catch (e) { /* no location / malformed */ }
    return out;
  }

  /** R37-127: merge patch into URL hash params via replaceState. */
  export function writeUrlState(patch) {
    try {
      if (typeof location === "undefined" || typeof history === "undefined" || typeof history.replaceState !== "function") return;
      const hash = String(location.hash || "").replace(/^#/, "");
      if (hash && !hash.includes("=")) return; // anchor links win
      const params = new URLSearchParams(hash.includes("=") ? hash : "");
      if (patch && typeof patch === "object") {
        for (const k of Object.keys(patch)) {
          const v = patch[k];
          if (v === null || v === undefined) params.delete(k);
          else params.set(k, String(v));
        }
      }
      const newHash = params.toString();
      const url = (location.pathname || "") + (location.search || "") + (newHash ? "#" + newHash : "");
      history.replaceState(null, "", url);
    } catch (e) { /* no history API */ }
  }
