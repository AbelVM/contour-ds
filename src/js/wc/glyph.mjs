/* CONTOUR — Glyph-scale canvas painting (zero DOM, zero dependencies) */
"use strict";

/** Clamp a value to [0, 1]. */
const unit = (v) => Math.max(0, Math.min(1, Number(v) || 0));

/** Quantise a 0–1 value to n buckets. */
const quantise = (v, n) => Math.round(unit(v) * n) / n;

/** Map a dominant-category index (0–4) to a resolved hex color. */
const categoryColor = (hue, fallback) => {
  const ramp = ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"];
  return ramp[Math.max(0, Math.min(4, Math.floor(Number(hue) || 0)))] || fallback;
};

/** Stroke width scaled to sprite size: 1 px at 24 px, 2 px at 32 px. */
const spriteStroke = (size) => Math.max(1, Math.round((Number(size) || 24) / 16));

/**
 * Paint a glyph-scale donut onto a 2D canvas context.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} opts
 * @param {number} [opts.size=24]   fixed sprite size in px
 * @param {number} [opts.value=0]   fill fraction, 0–1
 * @param {string} [opts.color='#1f77b4'] resolved hex (canvas cannot take var())
 * @param {number} [opts.strokeWidth=1] scaled to sprite
 * @param {string} [opts.bgColor='transparent']
 * @returns {void}
 */
export function paintDonutGlyph(ctx, {
  size = 24,
  value = 0,
  color = "#1f77b4",
  strokeWidth,
  bgColor = "transparent",
} = {}) {
  const s = Number(size) || 24;
  const sw = strokeWidth != null ? Number(strokeWidth) : spriteStroke(s);
  const v = unit(value);
  const cx = s / 2;
  const cy = s / 2;
  const r = (s - sw) / 2;

  if (bgColor && bgColor !== "transparent") {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, s, s);
  } else {
    ctx.clearRect(0, 0, s, s);
  }

  // Donut track: full circle as a subtle background ring.
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  ctx.lineWidth = sw;
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.stroke();

  // Filled arc: value fraction of the ring, starting at 12 o'clock.
  if (v > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + v * 2 * Math.PI);
    ctx.lineWidth = sw;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.stroke();
  }
}

/**
 * Paint a glyph-scale sparkline onto a 2D canvas context.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} opts
 * @param {number} [opts.size=24]   fixed sprite size in px
 * @param {number[]} [opts.values=[]] normalized 0–1 values
 * @param {string} [opts.color='#1f77b4'] resolved hex
 * @param {number} [opts.strokeWidth=1] scaled to sprite
 * @param {string} [opts.bgColor='transparent']
 * @returns {void}
 */
export function paintSparklineGlyph(ctx, {
  size = 24,
  values = [],
  color = "#1f77b4",
  strokeWidth,
  bgColor = "transparent",
} = {}) {
  const s = Number(size) || 24;
  const sw = strokeWidth != null ? Number(strokeWidth) : spriteStroke(s);
  const pts = Array.isArray(values) ? values.filter((v) => Number.isFinite(v)) : [];
  const n = pts.length;

  if (bgColor && bgColor !== "transparent") {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, s, s);
  } else {
    ctx.clearRect(0, 0, s, s);
  }

  if (n < 2) return;

  const pad = sw + 1;
  const w = s - pad * 2;
  const h = s - pad * 2;

  // Auto-scale: normalise values to 0–1 within the sprite.
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const range = max - min || 1;
  const scaleY = (v) => pad + h - ((v - min) / range) * h;

  ctx.beginPath();
  pts.forEach((v, i) => {
    const x = pad + (i / (n - 1)) * w;
    const y = scaleY(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineWidth = sw;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

/**
 * Paint a purity ring (concentration/dominance encoding) onto a 2D canvas
 * context. The filled arc represents dominance (max / total, quantised to
 * 8 buckets) and the hue represents the dominant category.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} opts
 * @param {number} [opts.size=32]        sprite size in px
 * @param {number} [opts.hue=0]          dominant category index, 0–4
 * @param {number} [opts.concentration=0] max / total, 0–1, quantised to 8 buckets
 * @param {string} [opts.color]          resolved hex for the hue (overrides ramp)
 * @param {number} [opts.uncertainty=0]  0 = none, 1 = thin dash, 2 = thick dash
 * @param {number} [opts.timeStep=0]     temporal animation frame, 0–3
 * @param {number} [opts.timeSteps=4]    total frames
 * @returns {void}
 */
export function paintPurityRing(ctx, {
  size = 32,
  hue = 0,
  concentration = 0,
  color,
  uncertainty = 0,
  timeStep = 0,
  timeSteps = 4,
} = {}) {
  const s = Number(size) || 32;
  const sw = spriteStroke(s);
  const cx = s / 2;
  const cy = s / 2;
  const r = (s - sw * 2) / 2;
  const cat = Math.max(0, Math.min(4, Math.floor(Number(hue) || 0)));
  const ringColor = color || categoryColor(cat, "#1f77b4");
  const conc = quantise(concentration, 8);

  ctx.clearRect(0, 0, s, s);

  // Track ring (full circle, subtle).
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  ctx.lineWidth = sw;
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.stroke();

  // Filled arc: concentration quantised to 8 buckets, starting at 12 o'clock.
  if (conc > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + conc * 2 * Math.PI);
    ctx.lineWidth = sw;
    ctx.strokeStyle = ringColor;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  // Uncertainty ring: dashed outer ring, 0–2 levels.
  if (uncertainty > 0) {
    const ur = r + sw;
    const dash = uncertainty === 1 ? [sw, sw * 2] : [sw * 2, sw];
    ctx.beginPath();
    ctx.arc(cx, cy, ur, 0, 2 * Math.PI);
    ctx.lineWidth = sw;
    ctx.strokeStyle = ringColor;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Time-step segment: a small marker on the ring at the current frame.
  if (timeSteps > 0 && timeStep >= 0) {
    const step = Math.max(0, Math.min(timeSteps - 1, Math.floor(Number(timeStep) || 0)));
    const angle = -Math.PI / 2 + (step / timeSteps) * 2 * Math.PI;
    const mx = cx + r * Math.cos(angle);
    const my = cy + r * Math.sin(angle);
    ctx.beginPath();
    ctx.arc(mx, my, sw * 0.75, 0, 2 * Math.PI);
    ctx.fillStyle = ringColor;
    ctx.fill();
  }
}

/**
 * Paint a purity ring into an `ImageData` buffer for sprite atlases.
 *
 * A MapLibre `addImage()` / sprite sheet wants pixels, not a live 2D context.
 * This allocates a canvas (an `OffscreenCanvas` in a worker, else a detached
 * `<canvas>`), paints the SAME ring `paintPurityRing` draws, and returns its
 * ImageData. Pass `opts.canvas` to reuse an atlas tile.
 *
 * It is the Contour visual, not every visual a consumer may already have: this
 * ring is a stroked track plus a stroked arc, whereas Libreship's atlas painter
 * draws a filled wedge. Migrating a wedge atlas therefore still needs that
 * painter or a deliberate visual change — the entry point removes the context
 * plumbing, not the design difference (LIBRESHIP.md §9.2).
 *
 * @param {object} [opts] same options as `paintPurityRing`, plus `canvas`.
 * @returns {ImageData}
 */
export function paintPurityRingPixels(opts = {}) {
  const size = Number(opts.size) || 32;
  let canvas = opts.canvas;
  if (!canvas) {
    if (typeof OffscreenCanvas !== "undefined") {
      canvas = new OffscreenCanvas(size, size);
    } else if (typeof document !== "undefined") {
      canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
    } else {
      throw new Error("paintPurityRingPixels: no OffscreenCanvas or document — pass opts.canvas");
    }
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("paintPurityRingPixels: canvas.getContext('2d') returned null");
  paintPurityRing(ctx, { ...opts, size });
  return ctx.getImageData(0, 0, size, size);
}
