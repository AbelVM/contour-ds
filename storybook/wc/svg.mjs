/* CONTOUR — SVG geometry helpers: pure path generators, zero dependencies. */
"use strict";

/**
 * R31-50: the one null/NaN policy. A value is "missing" when it is null or
 * undefined, a non-finite number (NaN/Infinity), the `__missing` sentinel, or
 * an empty string. Missing values are NOT zero: a line breaks at them, a bar
 * is not drawn, and the data table leaves the cell empty. Every geometry
 * helper and the chart renderer share this predicate so the three agree.
 *
 * @param {*} v
 * @returns {boolean}
 */
export function isMissing(v) {
  if (v == null) return true;
  if (typeof v === "number") return !Number.isFinite(v);
  if (typeof v === "string") {
    const t = v.trim();
    return t === "" || t === "__missing";
  }
  return false;
}

/**
 * Build an SVG arc path for a single donut slice.
 *
 * @param {number} cx centre x
 * @param {number} cy centre y
 * @param {number} r  outer radius
 * @param {number} inner inner radius (0 for a pie)
 * @param {number} startAngle start angle in radians
 * @param {number} endAngle   end angle in radians
 * @returns {string} SVG path `d` attribute
 */
/** Build an SVG arc path string. */
export function arcPath(cx, cy, r, inner, startAngle, endAngle) {
  // Clamp non-finite inputs so a bad value cannot emit NaN/Infinity into the path.
  cx = Number.isFinite(cx) ? cx : 0;
  cy = Number.isFinite(cy) ? cy : 0;
  r = Number.isFinite(r) && r > 0 ? r : 0;
  inner = Number.isFinite(inner) && inner >= 0 ? inner : 0;
  startAngle = Number.isFinite(startAngle) ? startAngle : 0;
  endAngle = Number.isFinite(endAngle) ? endAngle : 0;
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy + r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy + r * Math.sin(endAngle);
  if (inner <= 0) {
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  }
  const ix1 = cx + inner * Math.cos(endAngle);
  const iy1 = cy + inner * Math.sin(endAngle);
  const ix2 = cx + inner * Math.cos(startAngle);
  const iy2 = cy + inner * Math.sin(startAngle);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${inner} ${inner} 0 ${largeArc} 0 ${ix2} ${iy2} Z`;
}

/**
 * Convert a list of values into donut slice paths.
 *
 * @param {number[]} values
 * @param {object} [opts]
 * @param {number} [opts.cx=100]
 * @param {number} [opts.cy=100]
 * @param {number} [opts.r=90]
 * @param {number} [opts.inner=55]
 * @param {number} [opts.gap=0.02] angular gap between slices in radians
 * @returns {{path: string, value: number, index: number}[]}
 */
/** Compute donut slice geometry. */
export function donutSlices(values, opts) {
  opts = opts || {};
  const cx = opts.cx != null ? opts.cx : 100;
  const cy = opts.cy != null ? opts.cy : 100;
  const r = opts.r != null ? opts.r : 90;
  const inner = opts.inner != null ? opts.inner : 55;
  const gap = opts.gap != null ? opts.gap : 0.02;
  // R31-51: the total is the sum of the POSITIVE slices only. A negative value
  // is not a slice (it is skipped below), so including it in the total made the
  // drawn sweeps overflow 360° (e.g. [10,-5,20] swept 432°). Excluding it keeps
  // the ring a full circle and the centre total honest.
  const total = values.reduce((a, b) => a + (Number(b) > 0 ? Number(b) : 0), 0) || 1;
  let angle = -Math.PI / 2;
  const out = [];
   values.forEach((v, i) => {
     const num = Number(v) || 0;
     const frac = num / total;
     if (!(num > 0)) { angle += frac * Math.PI * 2; return; }
     const sweep = frac * Math.PI * 2 - gap;
     const start = angle + gap / 2;
     const end = start + Math.max(0, sweep);
     out.push({ path: arcPath(cx, cy, r, inner, start, end), value: num, index: i });
     angle += frac * Math.PI * 2;
   });
  return out;
}

/**
 * Compute bar rectangles for a histogram.
 *
 * @param {number[]} values
 * @param {object} [opts]
 * @param {number} [opts.width=300]
 * @param {number} [opts.height=120]
 * @param {number} [opts.gap=2]
 * @param {number} [opts.max] override max value (defaults to max of values)
 * @returns {{x:number,y:number,width:number,height:number}[]}
 */
/** Compute bar rectangle geometry. */
export function barRects(values, opts) {
  opts = opts || {};
  const width = opts.width != null ? opts.width : 300;
  const height = opts.height != null ? opts.height : 120;
  const gap = opts.gap != null ? opts.gap : 2;
  // R31-50: a missing value is not a zero-height bar. It is flagged so the
  // renderer can skip it, and it does not contribute to the domain.
  const missing = values.map(isMissing);
  const nums = values.map((v, i) => (missing[i] ? 0 : Number(v) || 0));
  // R31-44: the domain includes 0, so a negative value hangs below a zero
  // baseline instead of being clamped to a zero-height bar at the foot. Each
  // rect carries `zeroY` (the baseline) so the axis and the bars agree.
  let lo = Math.min(0, Math.min.apply(null, nums.length ? nums : [0]));
  let hi = Math.max(0, Math.max.apply(null, nums.length ? nums : [0]));
  if (opts.min != null) lo = Math.min(lo, Number(opts.min) || 0);
  if (opts.max != null) hi = Math.max(hi, Number(opts.max) || 0);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) { lo = 0; hi = 1; }
  if (hi === lo) hi = lo + 1;
  const span = hi - lo;
  const n = values.length || 1;
  const slot = width / n;
  const barW = Math.max(1, slot - gap);
  const zeroY = height - ((0 - lo) / span) * height;
  return nums.map((v, i) => {
    const yv = height - ((v - lo) / span) * height;
    return { x: i * slot + gap / 2, y: Math.min(yv, zeroY), width: barW, height: missing[i] ? 0 : Math.abs(zeroY - yv), zeroY, missing: missing[i] };
  });
}

/**
 * Nice value-axis ticks for a chart, independent of `ds.js`. The wc layer used
 * to read `window.Contour.chart.ticks`, which only exists when the optional
 * guide script is loaded; a wc-only consumer got two ticks.
 */
export function niceTicks(min, max, count) {
  count = count || 5;
  const span = max - min || 1;
  let step = Math.pow(10, Math.floor(Math.log10(span / count)));
  if (!Number.isFinite(step) || step <= 0) return [min, max];
  const err = (count * step) / span;
  if (err <= 0.15) step *= 10;
  else if (err <= 0.35) step *= 5;
  else if (err <= 0.75) step *= 2;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) {
    ticks.push(Math.round(v * 1e9) / 1e9);
  }
  return ticks;
}

/**
 * Build an SVG polyline `points` attribute from a list of numbers.
 *
 * @param {number[]} values
 * @param {object} [opts]
 * @param {number} [opts.width=300]
 * @param {number} [opts.height=120]
 * @param {number} [opts.max] override max
 * @param {number} [opts.min] override min
 * @returns {string} "x,y x,y ..."
 */
/** Compute polyline point string. */
export function polylinePoints(values, opts) {
  opts = opts || {};
  const width = opts.width != null ? opts.width : 300;
  const height = opts.height != null ? opts.height : 120;
  const nums = values.map((v) => Number(v) || 0);
  if (!nums.length) return "";
  const max = opts.max != null ? opts.max : Math.max.apply(null, nums);
  const min = opts.min != null ? opts.min : Math.min.apply(null, nums);
  const range = (Number.isFinite(max - min) && (max - min) !== 0) ? (max - min) : 1;
  const n = nums.length || 1;
  return nums.map((v, i) => {
    const x = (i / Math.max(1, n - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return x.toFixed(2) + "," + y.toFixed(2);
  }).join(" ");
}

/**
 * Downsample a numeric series for rendering while preserving its shape.
 *
 * A fixed-stride sample drops extrema and short spikes: a 600-point cap over
 * 10,000 samples can step straight over a one-sample peak. Partition the
 * interior into buckets and keep each bucket's minimum and maximum index (in
 * input order), so peaks and troughs survive the reduction. Endpoints are
 * always kept. Returns a copy untouched when the input already fits.
 *
 * @param {number[]} values finite numbers, in plot order
 * @param {number} max target maximum length (>= 4)
 * @returns {number[]}
 */
export function decimateMinMax(values, max) {
  if (!Array.isArray(values)) return [];
  const n = values.length;
  if (n <= max) return values.slice();
  if (max < 4) {
    const step = Math.ceil(n / max);
    const out = [];
    for (let i = 0; i < n; i += step) out.push(values[i]);
    if (out[out.length - 1] !== values[n - 1]) out.push(values[n - 1]);
    return out;
  }
  // Reserve the two endpoints; the rest of the budget is split across buckets,
  // each contributing up to two points (its min and its max).
  const buckets = Math.max(1, Math.floor((max - 2) / 2));
  const picked = new Set([0, n - 1]);
  for (let b = 0; b < buckets; b++) {
    const start = Math.floor((b * (n - 2)) / buckets) + 1;
    const end = Math.floor(((b + 1) * (n - 2)) / buckets) + 1; // exclusive
    if (end <= start) continue;
    let lo = start, hi = start;
    for (let i = start + 1; i < end; i++) {
      if (values[i] < values[lo]) lo = i;
      if (values[i] > values[hi]) hi = i;
    }
    picked.add(lo);
    picked.add(hi);
  }
  return [...picked].sort((a, b) => a - b).map((i) => values[i]);
}

/**
 * Build a smooth (monotone) SVG path through a list of numbers.
 *
 * @param {number[]} values
 * @param {object} [opts] same as polylinePoints
 * @returns {string} SVG path `d` attribute
 */
/** Compute a smoothed SVG path. */
export function smoothPath(values, opts) {
  // R31-50: a missing value breaks the path into a new subpath (a gap), it is
  // not drawn as zero. The domain ignores missing values.
  opts = opts || {};
  const width = opts.width != null ? opts.width : 300;
  const height = opts.height != null ? opts.height : 120;
  const finite = values.filter((v) => !isMissing(v)).map(Number).filter((v) => Number.isFinite(v));
  const max = opts.max != null ? opts.max : (finite.length ? Math.max.apply(null, finite) : 1);
  const min = opts.min != null ? opts.min : (finite.length ? Math.min.apply(null, finite) : 0);
  const range = (Number.isFinite(max - min) && (max - min) !== 0) ? (max - min) : 1;
  const n = values.length || 1;
  const pts = values.map((v, i) => {
    if (isMissing(v)) return null;
    const num = Number(v);
    if (!Number.isFinite(num)) return null;
    const x = (i / Math.max(1, n - 1)) * width;
    const y = height - ((num - min) / range) * height;
    return [x, y];
  });
  let d = "";
  let seg = [];
  const flush = () => {
    if (!seg.length) return;
    d += ` M ${seg[0][0]} ${seg[0][1]}`;
    for (let k = 1; k < seg.length; k++) {
      const prev = seg[k - 1];
      const cur = seg[k];
      const cpx = (prev[0] + cur[0]) / 2;
      d += ` C ${cpx} ${prev[1]}, ${cpx} ${cur[1]}, ${cur[0]} ${cur[1]}`;
    }
    seg = [];
  };
  pts.forEach((p) => { if (p) seg.push(p); else flush(); });
  flush();
  return d.trim();
}

/**
 * Build an SVG path for a compass needle pointing at `angleDeg` (clockwise
 * from north/up). The needle is a thin triangle from the centre to the tip,
 * with a short tail in the opposite direction.
 *
 * @param {number} cx centre x
 * @param {number} cy centre y
 * @param {number} length needle length (tip distance from centre)
 * @param {number} [angleDeg=0] bearing in degrees, clockwise from up
 * @param {number} [width=3] half-width of the needle at the base
 * @returns {string} SVG path `d` attribute
 */
/** Compute compass needle geometry. */
export function compassNeedle(cx, cy, length, angleDeg, width) {
  cx = Number.isFinite(Number(cx)) ? Number(cx) : 0;
  cy = Number.isFinite(Number(cy)) ? Number(cy) : 0;
  length = Number.isFinite(Number(length)) ? Number(length) : 0;
  angleDeg = angleDeg == null ? 0 : (Number.isFinite(Number(angleDeg)) ? Number(angleDeg) : 0);
  width = width == null ? 3 : (Number.isFinite(Number(width)) ? Number(width) : 3);
  const a = (angleDeg - 90) * Math.PI / 180; // 0deg = up
  const tipX = cx + length * Math.cos(a);
  const tipY = cy + length * Math.sin(a);
  const tail = length * 0.25;
  const tailX = cx - tail * Math.cos(a);
  const tailY = cy - tail * Math.sin(a);
  const perpX = Math.cos(a + Math.PI / 2);
  const perpY = Math.sin(a + Math.PI / 2);
  const b1x = cx + width * perpX;
  const b1y = cy + width * perpY;
  const b2x = cx - width * perpX;
  const b2y = cy - width * perpY;
  return `M ${tipX.toFixed(2)} ${tipY.toFixed(2)} L ${b1x.toFixed(2)} ${b1y.toFixed(2)} L ${tailX.toFixed(2)} ${tailY.toFixed(2)} L ${b2x.toFixed(2)} ${b2y.toFixed(2)} Z`;
}

/**
 * Compute tick values for a scale bar.
 *
 * @param {number} value total value (max)
 * @param {number} [segments=4] number of segments
 * @returns {number[]} tick values from 0 to value inclusive
 */
/** Compute scale bar tick positions. */
export function scaleBarTicks(value, segments) {
  value = Number(value) || 0;
  segments = Math.max(1, Math.round(segments || 4));
  const out = [];
  for (let i = 0; i <= segments; i++) {
    out.push((value / segments) * i);
  }
  return out;
}
// Marker shape encoding utility (G-13)
/** Supported marker shapes for chart series. */
export const MARKER_SHAPES = ["circle", "square", "triangle", "diamond", "star"];
/** Return CSS styles for a marker shape. */
export function markerStyles(shape) {
  const map = {
    circle: "border-radius:50%",
    square: "border-radius:0",
    triangle: "clip-path:polygon(50% 0%,0% 100%,100% 100%)",
    diamond: "transform:rotate(45deg)",
    star: "clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)",
  };
  return map[shape] || "";
}
/** Assign marker shapes to chart items. */
export function assignMarkers(items) {
  return (items || []).map((it, i) => ({ ...it, marker: MARKER_SHAPES[i % MARKER_SHAPES.length] }));
}

/* Contour lines — marching squares over a 2D field; iso-lines of one field cannot cross. */

/**
 * Extract the iso-line segments of a scalar field at one level.
 *
 * @param {number[][]} grid row-major field values
 * @param {number} level iso-level to extract
 * @returns {Array<[{x:number,y:number},{x:number,y:number}]>} segments in grid space
 */
export function marchingSquares(grid, level) {
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  const segments = [];
  if (!rows || !cols) return segments;

  const lerp = (a, b, va, vb) => (vb === va ? 0.5 : (level - va) / (vb - va));

  for (let y = 0; y < rows - 1; y++) {
    for (let x = 0; x < cols - 1; x++) {
      const tl = grid[y][x];
      const tr = grid[y][x + 1];
      const bl = grid[y + 1][x];
      const br = grid[y + 1][x + 1];
      const code =
        (tl >= level ? 8 : 0) |
        (tr >= level ? 4 : 0) |
        (br >= level ? 2 : 0) |
        (bl >= level ? 1 : 0);
      if (code === 0 || code === 15) continue;

      const top = { x: x + lerp(tl, tr, tl, tr), y };
      const right = { x: x + 1, y: y + lerp(tr, br, tr, br) };
      const bottom = { x: x + lerp(bl, br, bl, br), y: y + 1 };
      const left = { x, y: y + lerp(tl, bl, tl, bl) };

      let connect;
      // R31-47: the asymptotic decider (as tools/contour-gen.py uses), not the
      // plain corner average. The bilinear interpolant's saddle value is
      // (tl*br - tr*bl) / (tl - tr - bl + br); the average misclassifies
      // asymmetric cells and produces the wrong pairing (crossed shelves).
      const saddle = (() => {
        const denom = tl - tr - bl + br;
        return Math.abs(denom) < 1e-12 ? (tl + tr + bl + br) / 4 : (tl * br - tr * bl) / denom;
      })();
      if (code === 5) {
        connect = saddle >= level ? "top-bottom" : "left-right";
      } else if (code === 10) {
        connect = saddle >= level ? "left-right" : "top-bottom";
      }

      switch (code) {
        case 1: case 14: segments.push([left, bottom]); break;
        case 2: case 13: segments.push([bottom, right]); break;
        case 3: case 12: segments.push([left, right]); break;
        case 4: case 11: segments.push([top, right]); break;
        case 6: case 9: segments.push([top, bottom]); break;
        case 7: case 8: segments.push([left, top]); break;
        case 5:
          if (connect === "top-bottom") {
            segments.push([top, bottom], [left, right]);
          } else {
            segments.push([top, right], [left, bottom]);
          }
          break;
        case 10:
          if (connect === "left-right") {
            segments.push([left, right], [top, bottom]);
          } else {
            segments.push([top, right], [left, bottom]);
          }
          break;
      }
    }
  }
  return segments;
}

/**
 * Build the SVG `d` path for every level of a field.
 *
 * @param {number[][]} grid row-major field values
 * @param {number[]} levels iso-levels, one path per level
 * @param {number} width viewBox width in px
 * @param {number} height viewBox height in px
 * @returns {Array<{level:number, d:string}>} one entry per level
 */
export function contourPaths(grid, levels, width, height) {
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  if (rows < 2 || cols < 2) return [];
  const sx = width / (cols - 1);
  const sy = height / (rows - 1);
  return (levels || []).map((level) => {
    const segs = marchingSquares(grid, level);
    let d = "";
    for (const [a, b] of segs) {
      d += `M ${(a.x * sx).toFixed(2)} ${(a.y * sy).toFixed(2)} L ${(b.x * sx).toFixed(2)} ${(b.y * sy).toFixed(2)} `;
    }
    return { level, d: d.trim() };
  });
}
