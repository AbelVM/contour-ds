import { safeColor } from './core.mjs';

/* R24-88: keyed mark diffing. Reuses DOM nodes by position+tag instead of wiping with innerHTML, preserving focus and avoiding subtree re-allocation on minor edits. */
export const patchChildren = (parent, src) => {
  const newNodes = Array.from(src.childNodes);
  const oldNodes = Array.from(parent.childNodes);
  const n = Math.max(newNodes.length, oldNodes.length);
  for (let i = 0; i < n; i++) {
    const oldN = oldNodes[i];
    const newN = newNodes[i];
    if (!oldN) { if (newN) parent.appendChild(newN); continue; }
    if (!newN) { parent.removeChild(oldN); continue; }
    if (oldN.nodeType === 1 && newN.nodeType === 1 && oldN.tagName === newN.tagName) {
      for (const a of Array.from(oldN.attributes)) {
        if (!newN.hasAttribute(a.name)) oldN.removeAttribute(a.name);
      }
      for (const a of Array.from(newN.attributes)) {
        const v = newN.getAttribute(a.name);
        if (oldN.getAttribute(a.name) !== v) oldN.setAttribute(a.name, v);
      }
      patchChildren(oldN, newN);
    } else if (oldN.nodeType === 3 && newN.nodeType === 3) {
      if (oldN.textContent !== newN.textContent) oldN.textContent = newN.textContent;
    } else {
      parent.replaceChild(newN, oldN);
    }
  }
};
/**
 * Coerce a histogram bin into the published shape.
 *
 * A bin may arrive from the author (`series[].bins`) or be pushed by a binder
 * (`chart.bins = …`). Both go through here so `bins` reads back the same way
 * whichever door it came through, and a malformed entry is dropped rather than
 * rendered as NaN geometry.
 */
export const normalizeChartBin = (bin) => {
  if (!bin || typeof bin !== "object") return null;
  const x0 = Number(bin.x0);
  const x1 = Number(bin.x1);
  const count = Number(bin.count);
  if (!Number.isFinite(x0) || !Number.isFinite(x1) || !Number.isFinite(count)) return null;
  const out = { x0, x1, count };
  const normalized = Number(bin.normalized);
  if (Number.isFinite(normalized)) out.normalized = normalized;
  // U-1: a bin may carry its own colour (a value-range ramp). safeColor guards
  // injection; an invalid colour is dropped rather than rendered as a raw string.
  const color = safeColor(bin.color);
  if (color) out.color = color;
  return out;
};
