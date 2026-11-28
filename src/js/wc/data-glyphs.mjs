import { ContourBase, define, onDispose, formatValue, contourId, navKey, isRtl, cssLength , safeColor, warnBadJson, labelText } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, parseArrayAttr, stateLabel } from './states.mjs';
import { donutSlices, barRects, smoothPath, polylinePoints, contourPaths } from './svg.mjs';
import { paintDonutGlyph, paintSparklineGlyph, paintPurityRing } from './glyph.mjs';

// R31-58: canvas fillStyle cannot resolve var(), so resolve the token to a
// concrete colour here. An explicit `color` attribute wins; otherwise read the
// design token off the host; otherwise the neutral fallback.
function tokenColor(host, attr, token, fallback) {
  const explicit = safeColor(host.getAttribute(attr));
  if (explicit) return explicit;
  try {
    const v = getComputedStyle(host).getPropertyValue(token).trim();
    if (v) return v;
  } catch (e) { /* not connected / no computed style */ }
  return fallback;
}

/**
 * Donut Glyph: canvas-based glyph-scale donut for MapLibre symbol layers.
 * Fixed 24–32 px sprite, no DOM overhead, no labels, solid fill only.
 * Attributes: `size`, `value`, `color`, `stroke-width`, `bg-color`.
 */
class ContourDonutGlyph extends ContourBase {
    static get observed() { return ["size", "value", "color", "stroke-width", "bg-color", "empty", "loading", "error", "cache-key", "no-cache", "retry", "skeleton", "src"]; }
    static get properties() { return { size: { attribute: "size" }, value: { attribute: "value" }, color: { attribute: "color" }, strokeWidth: { attribute: "stroke-width" }, bgColor: { attribute: "bg-color" } }; }
    render() {
      this.classList.add("c-donut-glyph");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "donut-glyph", "Donut glyph"));
      wireStates(this);
      if (renderStates(this, "donut-glyph")) return;
      const old = this.querySelector("canvas");
      if (old) old.remove();
      const size = Number(this.getAttribute("size")) || 24;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      canvas.style.inlineSize = size + "px";
      canvas.style.blockSize = size + "px";
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      paintDonutGlyph(ctx, {
        size,
        value: Number(this.getAttribute("value")) || 0,
        color: tokenColor(this, "color", "--color-data", "#1f77b4"),
        strokeWidth: this.getAttribute("stroke-width") ? Number(this.getAttribute("stroke-width")) : undefined,
        bgColor: this.getAttribute("bg-color") || "transparent",
      });
      this.appendChild(canvas);
    }
  }
  define("contour-donut-glyph", ContourDonutGlyph);
/**
 * Sparkline Glyph: canvas-based glyph-scale sparkline for MapLibre symbol layers.
 * Fixed 24–32 px sprite, no axes, no labels.
 * Attributes: `size`, `points`, `color`, `stroke-width`, `bg-color`.
 */
class ContourSparklineGlyph extends ContourBase {
    static get observed() { return ["size", "points", "color", "stroke-width", "bg-color", "empty", "loading", "error", "cache-key", "no-cache", "retry", "skeleton", "src"]; }
    static get properties() { return { size: { attribute: "size" }, points: { attribute: "points" }, color: { attribute: "color" }, strokeWidth: { attribute: "stroke-width" }, bgColor: { attribute: "bg-color" } }; }
    render() {
      this.classList.add("c-sparkline-glyph");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "sparkline-glyph", "Sparkline glyph"));
      wireStates(this);
      if (renderStates(this, "sparkline-glyph")) return;
      const old = this.querySelector("canvas");
      if (old) old.remove();
      const size = Number(this.getAttribute("size")) || 24;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      canvas.style.inlineSize = size + "px";
      canvas.style.blockSize = size + "px";
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      let values = [];
      const pAttr = this.getAttribute("points");
      if (pAttr) {
        try {
          const parsed = JSON.parse(pAttr);
          values = Array.isArray(parsed) ? parsed.filter(Number.isFinite) : [];
        } catch (e) { warnBadJson(this, "points", e); }
      }
      paintSparklineGlyph(ctx, {
        size,
        values,
        color: tokenColor(this, "color", "--color-data", "#1f77b4"),
        strokeWidth: this.getAttribute("stroke-width") ? Number(this.getAttribute("stroke-width")) : undefined,
        bgColor: this.getAttribute("bg-color") || "transparent",
      });
      this.appendChild(canvas);
    }
  }
  define("contour-sparkline-glyph", ContourSparklineGlyph);
/**
 * Purity Ring: concentration/dominance encoding — filled arc = dominance
 * (max / total, quantised to 8 buckets), hue = dominant category.
 * Attributes: `size`, `hue`, `concentration`, `color`, `uncertainty`, `time-step`, `time-steps`.
 */
class ContourPurityRing extends ContourBase {
    static get observed() { return ["size", "hue", "concentration", "color", "uncertainty", "time-step", "time-steps", "empty", "loading", "error", "cache-key", "no-cache", "retry", "skeleton", "src"]; }
    static get properties() { return { size: { attribute: "size" }, hue: { attribute: "hue" }, concentration: { attribute: "concentration" }, color: { attribute: "color" }, uncertainty: { attribute: "uncertainty" }, timeStep: { attribute: "time-step" }, timeSteps: { attribute: "time-steps" } }; }
    render() {
      this.classList.add("c-purity-ring");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "purity-ring", "Purity ring"));
      wireStates(this);
      if (renderStates(this, "purity-ring")) return;
      const old = this.querySelector("canvas");
      if (old) old.remove();
      const size = Number(this.getAttribute("size")) || 32;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      canvas.style.inlineSize = size + "px";
      canvas.style.blockSize = size + "px";
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      paintPurityRing(ctx, {
        size,
        hue: Number(this.getAttribute("hue")) || 0,
        concentration: Number(this.getAttribute("concentration")) || 0,
        color: tokenColor(this, "color", "--color-data", undefined),
        uncertainty: Number(this.getAttribute("uncertainty")) || 0,
        timeStep: this.getAttribute("time-step") ? Number(this.getAttribute("time-step")) : undefined,
        timeSteps: this.getAttribute("time-steps") ? Number(this.getAttribute("time-steps")) : 4,
      });
      this.appendChild(canvas);
    }
  }
  define("contour-purity-ring", ContourPurityRing);
