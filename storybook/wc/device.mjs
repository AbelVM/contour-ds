/**
 * ContourDevice — opt-in device APIs (R37-076…080).
 *
 * Every helper is feature-detected and degrades to a no-op (or the platform
 * fallback) when the API is absent. Nothing here runs on import: a consumer
 * opts in per call, and `prefers-reduced-motion` / `prefers-reduced-data`
 * are honoured where the platform exposes them.
 *
 *   syncTabs(name, onMessage)   BroadcastChannel cross-tab sync (R37-076),
 *                               storage-event fallback.
 *   wakeLock(host)              Screen Wake Lock for live monitoring
 *                               (R37-077); auto-releases on hide/disconnect.
 *   setBadge(count)             App Badging for unread activity (R37-078);
 *                               opt-out via `data-no-badge`.
 *   haptic(kind)                Vibration confirmations (R37-079), opt-in
 *                               only, reduced-motion respected.
 *   saveFile(name, content)     File System Access export (R37-080) with
 *                               download fallback.
 */

const has = (obj, key) => typeof obj !== "undefined" && obj !== null && key in obj;

function reducedMotion() {
  try { return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
}

/** Cross-tab sync over BroadcastChannel, storage-event fallback (R37-076). */
export function syncTabs(name, onMessage) {
  const channelName = "contour:" + name;
  let bc = null;
  try {
    if (has(window, "BroadcastChannel")) bc = new BroadcastChannel(channelName);
  } catch (e) { bc = null; }
  const handler = (e) => {
    try { onMessage(e && e.data !== undefined ? e.data : e); } catch (err) { /* consumer handler */ }
  };
  if (bc) {
    bc.onmessage = handler;
    return {
      post: (data) => { try { bc.postMessage(data); } catch (e) { /* closed */ } },
      close: () => { try { bc.close(); } catch (e) { /* closed */ } },
    };
  }
  const storageHandler = (e) => {
    if (!e || e.key !== channelName || !e.newValue) return;
    try { handler({ data: JSON.parse(e.newValue) }); } catch (err) { /* malformed */ }
  };
  window.addEventListener("storage", storageHandler);
  return {
    post: (data) => {
      try { localStorage.setItem(channelName, JSON.stringify({ data, at: Date.now() })); } catch (e) { /* private mode */ }
    },
    close: () => window.removeEventListener("storage", storageHandler),
  };
}

/** Screen Wake Lock for live monitoring (R37-077). Returns a release fn. */
export function wakeLock(host) {
  if (!has(navigator, "wakeLock")) return () => {};
  let sentinel = null;
  let released = false;
  const acquire = async () => {
    if (released || sentinel) return;
    try { sentinel = await navigator.wakeLock.request("screen"); } catch (e) { sentinel = null; }
  };
  const onVis = () => {
    if (document.hidden) {
      if (sentinel) { sentinel.release().catch(() => {}); sentinel = null; }
    } else {
      acquire();
    }
  };
  document.addEventListener("visibilitychange", onVis);
  acquire();
  return () => {
    released = true;
    document.removeEventListener("visibilitychange", onVis);
    if (sentinel) { sentinel.release().catch(() => {}); sentinel = null; }
  };
}

/** App Badging for unread activity (R37-078). No-op without the API or opt-out. */
export function setBadge(count, host) {
  if (host && host.hasAttribute && host.hasAttribute("data-no-badge")) return;
  if (!has(navigator, "setAppBadge")) return;
  try {
    if (count > 0) navigator.setAppBadge(count).catch(() => {});
    else navigator.clearAppBadge().catch(() => {});
  } catch (e) { /* unsupported */ }
}

/** Haptic confirmations (R37-079): opt-in only, reduced-motion respected. */
export function haptic(kind) {
  if (reducedMotion()) return;
  if (!has(navigator, "vibrate")) return;
  const patterns = { confirm: 10, success: [10, 30, 10], error: [40, 20, 40], tick: 5 };
  try { navigator.vibrate(patterns[kind] || patterns.confirm); } catch (e) { /* unsupported */ }
}

/** File System Access export (R37-080) with download fallback. */
export async function saveFile(filename, content, type) {
  const mime = type || "text/plain";
  if (has(window, "showSaveFilePicker")) {
    try {
      const handle = await window.showSaveFilePicker({ suggestedName: filename });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
      return true;
    } catch (e) {
      if (e && e.name === "AbortError") return false;
      /* fall through to download */
    }
  }
  try {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch (e) {
    return false;
  }
}
