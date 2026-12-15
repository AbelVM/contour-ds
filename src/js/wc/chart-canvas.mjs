import { isMissing } from './svg.mjs';

// R37-031: canvas renderer for large chart series. SVG DOM marks cap out
// around 10–50k nodes, so line/scatter/area marks switch to a single
// <canvas> overlay when the total rendered points across those series
// exceeds this threshold under renderer="auto" (the default). Bar, band
// and donut series stay SVG: they are few-mark encodings. Axes, grid,
// legend, tooltip and the data table are untouched.
export const CANVAS_RENDERER_THRESHOLD = 5000;

/** True for series whose marks the canvas overlay can draw. */
export function isCanvasMarkSeries(s) {
  if (!s || typeof s !== "object" || !Array.isArray(s.values)) return false;
  if (s.type === "donut" || s.type === "bar" || s.type === "histogram" || s.type === "band" || s.type === "stacked") return false;
  if (s.type === "scatter" || s.type === "line" || s.type === "area" || s.style === "area") return true;
  return !s.type; // untyped structured series take the line branch
}

/** Total rendered points across the canvas-eligible series in `parsed`. */
export function canvasMarkPointTotal(parsed) {
  if (!Array.isArray(parsed)) return 0;
  return parsed.reduce((sum, s) => sum + (isCanvasMarkSeries(s) ? s.values.length : 0), 0);
}

/**
 * Resolve the `renderer` attribute to the paint route actually used.
 * "canvas"/"svg" are honoured verbatim; "auto" (and any malformed or
 * empty value) falls back to the threshold rule.
 */
export function resolveChartRenderer(rawRenderer, totalPoints) {
  const v = rawRenderer == null ? "" : String(rawRenderer).trim().toLowerCase();
  if (v === "canvas") return "canvas";
  if (v === "svg") return "svg";
  return (Number(totalPoints) || 0) > CANVAS_RENDERER_THRESHOLD ? "canvas" : "svg";
}

// Precompute one canvas-eligible series in the SVG viewBox space
// (300×120) so a resize or cursor move can repaint without re-deriving
// domains. `seq` keeps the per-datum slot (null = gap) for line/area;
// `cursorPoints` is the valid-point ordinal list the keyboard cursor
// walks — the data-index model, with no DOM marks to query.
export function buildCanvasSeriesModel(s, seriesIndex, colorCss) {
  if (s.type === "scatter") {
    const pts = [];
    (Array.isArray(s.values) ? s.values : []).forEach((v, dataIndex) => {
      if (isMissing(v)) return;
      const p = Array.isArray(v) ? { x: Number(v[0]) || 0, y: Number(v[1]) || 0 } : { x: Number(v && v.x) || 0, y: Number(v && v.y) || 0 };
      pts.push({ ...p, dataIndex });
    });
    // Loop, not Math.min.apply: the canvas route exists for series too
    // large for argument-spread domain maths.
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    if (!pts.length) { minX = 0; maxX = 1; minY = 0; maxY = 1; }
    const xRange = (maxX - minX) || 1;
    const yRange = (maxY - minY) || 1;
    const cursorPoints = pts.map((p) => ({
      x: ((p.x - minX) / xRange) * 300,
      y: 120 - ((p.y - minY) / yRange) * 120,
      dataIndex: p.dataIndex,
      title: p.x + ", " + p.y,
    }));
    return { kind: "scatter", seriesIndex, colorCss, seq: cursorPoints, cursorPoints };
  }
  const isArea = s.type === "area" || s.style === "area";
  const vals = Array.isArray(s.values) ? s.values : [];
  const finiteVals = vals.filter((v) => !isMissing(v)).map(Number).filter((v) => Number.isFinite(v));
  const mx = finiteVals.reduce((a, b) => (b > a ? b : a), finiteVals.length ? finiteVals[0] : 1);
  const mn = finiteVals.reduce((a, b) => (b < a ? b : a), finiteVals.length ? finiteVals[0] : 0);
  const rng = (mx - mn) || 1;
  const vlen = vals.length || 1;
  const seq = vals.map((v, pi) => {
    if (isMissing(v)) return null;
    const num = Number(v);
    if (!Number.isFinite(num)) return null;
    return { x: (pi / Math.max(1, vlen - 1)) * 300, y: 120 - ((num - mn) / rng) * 120, dataIndex: pi, title: String(v) };
  });
  return { kind: isArea ? "area" : "line", seriesIndex, colorCss, seq, cursorPoints: seq.filter(Boolean) };
}
