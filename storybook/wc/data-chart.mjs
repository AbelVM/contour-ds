import { setHTML, ContourBase, define, onDispose, formatValue, contourId, navKey, isRtl, cssLength , safeColor, warnBadJson, labelText, flagOn } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, stateLabel, renderJsonError, clearJsonError } from './states.mjs';
import { donutSlices, barRects, smoothPath, polylinePoints, contourPaths, niceTicks, isMissing, decimateMinMax } from './svg.mjs';
import { paintDonutGlyph, paintSparklineGlyph, paintPurityRing } from './glyph.mjs';

const STREAM_BUFFER_MAX = 600;
const capBuffer = (arr, max = STREAM_BUFFER_MAX) => {
  if (!Array.isArray(arr) || arr.length <= max) return arr;
  // R32-12: a numeric series is reduced with extrema-preserving buckets, so a
  // short spike survives the 600-point cap instead of being stepped over by a
  // fixed stride. Non-numeric payloads (histogram bins) keep the stride.
  if (arr.every((v) => typeof v === "number" && Number.isFinite(v))) return decimateMinMax(arr, max);
  const step = Math.ceil(arr.length / max);
  const out = [];
  for (let i = 0; i < arr.length; i += step) out.push(arr[i]);
  const last = arr[arr.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
};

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
function buildCanvasSeriesModel(s, seriesIndex, colorCss) {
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

// R37-074: worker-based chart data aggregation
// Threshold: total points across series > 20000 triggers worker aggregation
const WORKER_AGGREGATION_THRESHOLD = 20000;
// Target bucket count for worker aggregation (peak-preserving min/max per bucket)
const WORKER_BUCKET_COUNT = 1000;

/**
 * Peak-preserving binning for a numeric series.
 * Partitions the series into `bucketCount` buckets and preserves the min and max
 * value from each bucket (by index order), plus the endpoints.
 * Returns the decimated values array.
 *
 * @param {number[]} values - Finite numbers in plot order
 * @param {number} bucketCount - Target number of buckets (>= 2)
 * @returns {number[]} Decimated values preserving peaks/troughs
 */
export function binPeakPreserving(values, bucketCount) {
  if (!Array.isArray(values)) return [];
  const n = values.length;
  if (n <= bucketCount) return values.slice();
  if (bucketCount < 2) {
    const step = Math.ceil(n / Math.max(1, bucketCount));
    const out = [];
    for (let i = 0; i < n; i += step) out.push(values[i]);
    if (out[out.length - 1] !== values[n - 1]) out.push(values[n - 1]);
    return out;
  }
  // Reserve two endpoints; remaining budget split across buckets (2 points each: min + max)
  const buckets = Math.max(1, Math.floor((bucketCount - 2) / 2));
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
 * Compute a fingerprint for a dataset to detect material changes.
 * Hashes series attribute hashes and lengths.
 *
 * @param {Array} parsedSeries - Parsed series array
 * @returns {string} Fingerprint string
 */
function datasetFingerprint(parsedSeries) {
  if (!Array.isArray(parsedSeries)) return "";
  return parsedSeries.map(s => {
    const vals = Array.isArray(s.values) ? s.values : [];
    const len = vals.length;
    // Simple hash of first, middle, last values + length
    let h = len;
    if (len > 0) {
      h += vals[0] * 31;
      h += vals[Math.floor(len / 2)] * 31 * 31;
      h += vals[len - 1] * 31 * 31 * 31;
    }
    return String(h);
  }).join("|");
}

// Inline worker source as template string (created lazily via Blob URL)
const WORKER_SOURCE = `
self.onmessage = function(e) {
  const { series, bucketCount } = e.data;
  if (!Array.isArray(series)) return;
  const result = series.map(s => {
    const vals = Array.isArray(s.values) ? s.values : [];
    const finite = vals.filter(v => typeof v === 'number' && isFinite(v));
    if (finite.length <= bucketCount) return { values: finite, decimated: false };
    const decimated = binPeakPreserving(finite, bucketCount);
    return { values: decimated, decimated: true, originalLength: finite.length };
  });
  self.postMessage({ series: result });
};

function binPeakPreserving(values, bucketCount) {
  const n = values.length;
  if (n <= bucketCount) return values.slice();
  if (bucketCount < 2) {
    const step = Math.ceil(n / Math.max(1, bucketCount));
    const out = [];
    for (let i = 0; i < n; i += step) out.push(values[i]);
    if (out[out.length - 1] !== values[n - 1]) out.push(values[n - 1]);
    return out;
  }
  const buckets = Math.max(1, Math.floor((bucketCount - 2) / 2));
  const picked = new Set([0, n - 1]);
  for (let b = 0; b < buckets; b++) {
    const start = Math.floor((b * (n - 2)) / buckets) + 1;
    const end = Math.floor(((b + 1) * (n - 2)) / buckets) + 1;
    if (end <= start) continue;
    let lo = start, hi = start;
    for (let i = start + 1; i < end; i++) {
      if (values[i] < values[lo]) lo = i;
      if (values[i] > values[hi]) hi = i;
    }
    picked.add(lo);
    picked.add(hi);
  }
  return [...picked].sort((a, b) => a - b).map(i => values[i]);
}
`;

/* R24-88: keyed mark diffing. Reuses DOM nodes by position+tag instead of wiping with innerHTML, preserving focus and avoiding subtree re-allocation on minor edits. */
const patchChildren = (parent, src) => {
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
const normalizeChartBin = (bin) => {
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

/**
 * Chart: web component wrapper.
 * Attributes: `series`, `spec`, `axis`, `color`, `label`, `legend`, `renderer`, `brownout`, `brownout-level`, `empty`, `loading`, `error`, `retry`, `skeleton`, `zoomable`, `data-table`, `brush`, `brush-min`, `brush-max`, `brush-start`, `brush-end`.
 * Renderer (R37-031): `renderer="auto"` (default) paints line/scatter/area
 * marks on a canvas overlay once their total points exceed
 * CANVAS_RENDERER_THRESHOLD (5000); `"canvas"` forces it, `"svg"` forces
 * SVG marks; a malformed value falls back to auto. Bar/band/donut stay SVG.
 *
 * Colour precedence (R25-02): `series[].color` (safeColor-validated) >
 * chart-wide `color` attribute > the `--chart-N` categorical ramp.
 * Naming (R25-13): `label` > the axis JSON's label (top-level `label`/
 * `title`/`name`, or `x.label`) > author `aria-label` is never overwritten.
 * Legend (R25-14): auto-renders from `series[].label`; `legend="off"`
 * (also "false"/"none"/"0") suppresses it for consumers with their own chrome.
 * Brownout (R25-03): level ≥2 sheds legend, tooltip and the decorative
 * gridlines; level ≥3 is marks-only (axis, note and brush shed too). The
 * visually-hidden data table is NOT shed — it is the accessible alternative,
 * not chrome.
 */
class ContourChart extends ContourBase {
    static get updateMode() { return "keyed"; }
  static get observed() { return ["series", "spec", "axis", "color", "colors", "label", "legend", "renderer", "brownout", "brownout-level", "empty", "loading", "error", "retry", "skeleton", "zoomable", "data-table", "brush", "brush-min", "brush-max", "brush-start", "brush-end", "note", "annotations", "mean-marker", "median-marker", "bin-labels", "bucket-count", "limit-values", "title", "cache-key", "dir", "src", "data-animate"]; }
  static get properties() { return { series: { attribute: "series" }, spec: { attribute: "spec" }, axis: { attribute: "axis" }, color: { attribute: "color" }, colors: { attribute: "colors" }, label: { attribute: "label" }, legend: { attribute: "legend" }, renderer: { attribute: "renderer" }, zoomable: { attribute: "zoomable", type: Boolean }, brush: { attribute: "brush", type: Boolean }, note: { attribute: "note" }, annotations: { attribute: "annotations" }, "mean-marker": { attribute: "mean-marker", type: Boolean }, "median-marker": { attribute: "median-marker", type: Boolean }, "bucket-count": { attribute: "bucket-count" }, "limit-values": { attribute: "limit-values" } }; }
  // U-4: JS formatters. The `axis` attribute is JSON, so a consumer cannot pass a
  // function through it. These properties accept a function directly: `format`
  // formats a value-axis tick, `tooltipFormat` builds a mark's tooltip text.
  set format(fn) { this._jsFormat = typeof fn === "function" ? fn : null; this.requestRender(); }
  get format() { return this._jsFormat || null; }
  set tooltipFormat(fn) { this._jsTooltipFormat = typeof fn === "function" ? fn : null; this.requestRender(); }
  get tooltipFormat() { return this._jsTooltipFormat || null; }
// Bindable histogram contract (R18-68): consumer drives via bins/backgroundData/range (JS props, not attrs); push re-renders, read returns drawn bins.
  get bins() {
    const pushed = this._pushedBins;
    return (pushed && pushed.length ? pushed : this._renderedBins || []).map((b) => ({ ...b }));
  }
  set bins(value) {
    this._pushedBins = capBuffer(Array.isArray(value) ? value.map(normalizeChartBin).filter(Boolean) : []);
    this.requestRender();
  }
  get backgroundData() {
    const pushed = this._pushedBackground;
    return (pushed && pushed.length ? pushed : this._renderedBackground || []).map((b) => ({ ...b }));
  }
  set backgroundData(value) {
    this._pushedBackground = Array.isArray(value) ? value.map(normalizeChartBin).filter(Boolean) : [];
    this.requestRender();
  }
// `range` is JS property, not attr write: chart observes brush/start/end; setter calling setAttribute would re-enter render (wc-contract). Override consumed by render, never reflected back.
  _showsBrush() {
    return this.hasAttribute("brush") || this._rangeOverride !== undefined;
  }
  // R34-53: nearest-mark hit tolerance. Given a pointer position, return the
  // closest visible mark within `tol` px — a mark whose box contains the
  // pointer wins outright (a tall bar's centre is far from a click near its
  // top), otherwise the nearest mark centre. Unlaid-out boxes (jsdom, a hidden
  // plot) are skipped so a zero-size rect never captures a tap.
  _nearestMark(clientX, clientY, tol = 22) {
    const plot = this.querySelector(".c-chart__plot");
    if (!plot) return null;
    const marks = plot.querySelectorAll(".c-chart__bar, .c-chart__point, .c-donut__slice");
    let best = null;
    let bestScore = tol;
    for (const m of marks) {
      if (m.getAttribute("aria-hidden") === "true") continue;
      const r = m.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      const inside = clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
      const centre = Math.hypot(clientX - (r.left + r.width / 2), clientY - (r.top + r.height / 2));
      const score = inside ? 0 : centre;
      if (score < bestScore) { bestScore = score; best = m; }
    }
    return best;
  }
  get range() {
    const override = this._rangeOverride;
    if (override !== undefined) return override ? override.slice() : null;
    if (!this.hasAttribute("brush")) return null;
    const start = parseFloat(this.getAttribute("brush-start"));
    const end = parseFloat(this.getAttribute("brush-end"));
    return Number.isFinite(start) && Number.isFinite(end) ? [start, end] : null;
  }
  set range(value) {
    if (value == null) {
      this._rangeOverride = null;
      this.requestRender();
      return;
    }
    const pair = Array.isArray(value) ? value : [value, value];
    const start = Number(pair[0]);
    const end = Number(pair[1]);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return;
    this._rangeOverride = [start, end];
    this.requestRender();
  }
    _axisLabel() {
      const raw = this.getAttribute("axis");
      if (!raw) return "";
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
// R25-13: top-level label/title/name names chart; x.label = category axis title (next fallback); y.label = value axis title (rendered by _renderValueAxis).
          const x = parsed.x;
          return parsed.label || parsed.title || parsed.name
            || (x && typeof x === "object" && (x.label || x.title || x.name)) || "";
        }
        return String(parsed);
      } catch (e) { return raw; }
    }
// R25-02: one colour decision for marks AND legend swatches (never disagree). Precedence: series.color > chart color attr > categorical ramp (wrapped at 8). safeColor guards injection.
    _seriesColor(s, i) {
      const own = safeColor(s && typeof s === "object" ? s.color : "");
      if (own) return own;
      const wide = safeColor(this.getAttribute("color"));
      if (wide) return wide;
      return "var(--chart-" + ((i % 8) + 1) + ")";
    }
    // R25-14: legend opt-out. Presence-with-value flags follow the sparkline
    // convention (F-FC11): "off"/"false"/"none"/"0" all mean off.
    _legendOff() {
      const v = (this.getAttribute("legend") || "").trim().toLowerCase();
      return v === "off" || v === "false" || v === "none" || v === "0";
    }
    // R37-059: compile a declarative chart spec into the internal series array.
    // Spec grammar (minimal): {mark, encoding: {x?, y, color?}, data, transform?}.
    // mark: "line"|"bar"|"area"|"donut"|"scatter"|"band"
    // encoding.color="series" splits rows by distinct "series" field value into separate series.
    // transform: [{type:"stack"}] cumulative-sums y per x-category for bar/area.
    // Returns compiled series array or null on error (warning already emitted).
    _compileSpec(spec) {
      if (!spec || typeof spec !== "object") {
        warnBadJson(this, "spec", new Error("spec must be an object"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      const { mark, encoding, data, transform } = spec;
      const validMarks = ["line", "bar", "area", "donut", "scatter", "band"];
      if (!validMarks.includes(mark)) {
        warnBadJson(this, "spec", new Error(`unknown mark: ${mark}`));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      if (!Array.isArray(data) || data.length === 0) {
        warnBadJson(this, "spec", new Error("data must be a non-empty array"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      if (!encoding || typeof encoding !== "object") {
        warnBadJson(this, "spec", new Error("encoding is required"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      const yField = encoding.y;
      if (!yField) {
        warnBadJson(this, "spec", new Error("encoding.y is required"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      const xField = encoding.x || "x";
      const colorField = encoding.color;
      let rows = data;
      // Transform: stack (cumulative sum y per x-category) for bar/area only
      if (Array.isArray(transform)) {
        const hasStack = transform.some((t) => t && t.type === "stack");
        if (hasStack) {
          if (mark === "bar" || mark === "area") {
            const groups = new Map();
            for (const row of rows) {
              const cat = row[xField];
              if (!groups.has(cat)) groups.set(cat, []);
              groups.get(cat).push(row);
            }
            const stacked = [];
            for (const [cat, groupRows] of groups) {
              let cum = 0;
              for (const row of groupRows) {
                const yVal = Number(row[yField]) || 0;
                cum += yVal;
                stacked.push({ ...row, [yField]: cum });
              }
            }
            rows = stacked;
          } else {
            console.warn(`[contour] contour-chart: transform "stack" ignored for mark "${mark}" (only bar/area supported)`);
          }
        }
      }
      // If color encoding is "series", split rows by distinct "series" field value
      if (colorField === "series") {
        const seriesMap = new Map();
        for (const row of rows) {
          const seriesKey = row.series;
          if (seriesKey == null) continue;
          if (!seriesMap.has(seriesKey)) seriesMap.set(seriesKey, { label: String(seriesKey), values: [], type: mark });
          const s = seriesMap.get(seriesKey);
          const yVal = row[yField];
          if (!isMissing(yVal)) s.values.push(Number(yVal));
        }
        const series = Array.from(seriesMap.values());
        if (series.length === 0) {
          warnBadJson(this, "spec", new Error("no series generated from data (rows missing 'series' field)"));
          renderJsonError(this, "chart", "spec");
          return null;
        }
        // For donut: single series with all values (slices), legend comes from data order
        if (mark === "donut") {
          const allValues = rows.map(row => row[yField]).filter(v => !isMissing(v)).map(Number);
          return [{ label: encoding.y || "Series", values: allValues, type: "donut" }];
        }
        const typeMap = { line: "line", bar: "bar", area: "line", scatter: "scatter", band: "band" };
        series.forEach(s => { s.type = typeMap[mark]; });
        if (mark === "area") series.forEach(s => { s.style = "area"; });
        return series;
      }
      // No color encoding: single series
      const values = rows.map(row => row[yField]).filter(v => !isMissing(v)).map(Number);
      if (values.length === 0) {
        warnBadJson(this, "spec", new Error("no valid y values in data"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      const typeMap = { line: "line", bar: "bar", area: "line", donut: "donut", scatter: "scatter", band: "band" };
      const series = [{ label: encoding.y || "Series", values, type: typeMap[mark] }];
      if (mark === "area") series[0].style = "area";
      if (mark === "band") {
        warnBadJson(this, "spec", new Error("band mark requires lower/upper in data rows (not yet supported in spec)"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      return series;
    }
// Chart brownout shed: chrome (gridlines) at level ≥2; marks-only at ≥3 (axis, note, brush). Legend/tooltip shed at build sites.
    _applyBrownout() {
      const chrome = this.shed("chrome", 2);
      const marksOnly = this.shed("marks", 3);
      const plot = this.querySelector(".c-chart__plot");
      if (plot) plot.style.backgroundImage = chrome ? "none" : "";
      const axis = this.querySelector(".c-chart__axis");
      if (axis) axis.style.display = marksOnly ? "none" : "";
      const note = this.querySelector(".c-chart__note");
      if (note) note.style.display = marksOnly ? "none" : "";
      const brush = this.querySelector("contour-brush");
      if (brush) brush.style.display = marksOnly ? "none" : "";
    }
    _axisConfig() {
      const raw = this.getAttribute("axis");
      if (!raw) return null;
      try {
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === "object") ? parsed : null;
      } catch (e) { return null; }
    }
    // R37-059: compiled spec series lives on the instance, never written
    // back to the observed `series` attribute (that re-enters render).
    _seriesJson() { return this._compiledSeriesAttr || this.getAttribute("series"); }
    _valueDomain() {
      const series = this._seriesJson();
      if (!series) return null;
      try {
        const parsed = JSON.parse(series);
        let min = Infinity, max = -Infinity;
        let zeroBaseline = false;
        (Array.isArray(parsed) ? parsed : []).forEach((s) => {
          if (s && (s.type === "bar" || s.type === "histogram" || s.type === "stacked")) zeroBaseline = true;
          if (s && Array.isArray(s.values)) s.values.forEach((v) => {
            const n = Number(v);
            if (Number.isFinite(n)) { if (n < min) min = n; if (n > max) max = n; }
          });
          if (s && s.type === "band") {
            const lower = Array.isArray(s.lower) ? s.lower : [];
            const upper = Array.isArray(s.upper) ? s.upper : [];
            lower.forEach((v) => { const n = Number(v); if (Number.isFinite(n)) { if (n < min) min = n; if (n > max) max = n; } });
            upper.forEach((v) => { const n = Number(v); if (Number.isFinite(n)) { if (n < min) min = n; if (n > max) max = n; } });
          }
        });
        if (zeroBaseline && Number.isFinite(min) && Number.isFinite(max)) {
          min = Math.min(0, min);
          max = Math.max(0, max);
        }
        return Number.isFinite(min) && Number.isFinite(max) ? [min, max] : null;
      } catch (e) { return null; }
    }
    // U-2/U-3: paint mean/median reference markers and value annotations as
    // absolutely-positioned overlays on the plot. `frac` is the 0..1 position
    // across the plot's x-domain. The marks are decorative (aria-hidden): the
    // authoritative values live in the chart's data table.
    _renderChartMarkers(markers) {
      const plot = this._plot || this.querySelector(".c-chart__plot");
      if (!plot) return;
      Array.from(plot.querySelectorAll(".c-chart__marker, .c-chart__annotation")).forEach((n) => n.remove());
      if (!Array.isArray(markers) || !markers.length) return;
      markers.forEach((m) => {
        if (!m || !Number.isFinite(m.frac)) return;
        const el = document.createElement("div");
        el.className = m.kind === "annotation" ? "c-chart__annotation" : "c-chart__marker";
        el.style.left = (Math.max(0, Math.min(1, m.frac)) * 100).toFixed(3) + "%";
        if (m.kind && m.kind !== "annotation") el.dataset.kind = m.kind;
        if (m.label) {
          const lab = document.createElement("span");
          lab.className = "c-chart__marker-label";
          lab.textContent = m.label;
          el.appendChild(lab);
        }
        el.setAttribute("aria-hidden", "true");
        plot.appendChild(el);
      });
    }
    // U-19: direct per-bin labels. Positioned like the reference markers (a
    // fraction of the plot's width/height), decorative for AT because the data
    // table carries the authoritative values.
    _renderBinLabels(labels) {
      const plot = this._plot || this.querySelector(".c-chart__plot");
      if (!plot) return;
      Array.from(plot.querySelectorAll(".c-chart__bin-label")).forEach((n) => n.remove());
      if (!Array.isArray(labels) || !labels.length) return;
      labels.forEach((l) => {
        if (!l || !Number.isFinite(l.x) || !Number.isFinite(l.y)) return;
        const el = document.createElement("span");
        el.className = "c-chart__bin-label";
        el.style.left = (Math.max(0, Math.min(1, l.x)) * 100).toFixed(3) + "%";
        el.style.top = (Math.max(0, Math.min(1, l.y)) * 100).toFixed(3) + "%";
        el.textContent = l.text;
        el.setAttribute("aria-hidden", "true");
        plot.appendChild(el);
      });
    }
    // U-38: resolve `axis.x.values` (explicit labels) or `axis.x.ticks`
    // (count or label array) into a label list for the x axis.
    _xAxisValues(x) {
      if (!x || typeof x !== "object") return null;
      if (Array.isArray(x.values) && x.values.length) return x.values;
      if (Array.isArray(x.ticks) && x.ticks.length) return x.ticks;
      if (typeof x.ticks === "number" && x.ticks > 1) {
        const n = Math.max(2, Math.min(20, Math.floor(x.ticks)));
        let min = 0, max = n - 1;
        try {
          const parsed = JSON.parse(this._seriesJson() || "[]");
          const hist = Array.isArray(parsed) ? parsed.find((s) => s && s.type === "histogram" && Array.isArray(s.bins) && s.bins.length) : null;
          if (hist) { min = Number(hist.bins[0].x0); max = Number(hist.bins[hist.bins.length - 1].x1); }
          else if (Array.isArray(parsed) && parsed[0] && Array.isArray(parsed[0].values)) max = Math.max(1, parsed[0].values.length - 1);
        } catch (e) {}
        return Array.from({ length: n }, (_, i) => min + ((max - min) * i) / (n - 1));
      }
      return null;
    }
    _renderValueAxis() {
      const ax = this.querySelector(".c-chart__axis");
      if (!ax) return;
      const cfg = this._axisConfig();
      const y = cfg && cfg.y;
      const domain = (y && y.domain) || this._valueDomain();
      const oldX = this.querySelector(".c-chart__axis-x");
      if (!domain) {
        this.classList.remove("c-chart--value-axis");
        ax.className = "c-chart__axis";
        ax.textContent = this._axisLabel();
        if (oldX) oldX.remove();
        return;
      }
      this.classList.add("c-chart--value-axis");
      ax.className = "c-chart__axis c-chart__axis--y";
      const ticks = (y && y.ticks) || niceTicks(domain[0], domain[1], 5);
        const format = this._jsFormat || (y && y.format) || ((v) => String(v));
      ax.textContent = "";
      // Per-axis titles: y.label titles value axis; category label (top-level
      // or x.label) rides its own row under the plot.
      const title = (text, which) => {
        const span = document.createElement("span");
        span.className = "c-chart__tick";
        span.dataset.axisTitle = which;
        span.textContent = text;
        return span;
      };
      // Ascending ticks + column-reverse: 0 sits on the baseline, max at the top.
      ticks.forEach((t) => {
        const span = document.createElement("span");
        span.className = "c-chart__tick";
        span.textContent = typeof format === "function" ? format(t) : String(t);
        ax.appendChild(span);
      });
      if (y && typeof y === "object" && (y.label || y.title || y.name)) ax.appendChild(title(y.label || y.title || y.name, "y"));
      const catLabel = this._axisLabel();
      const xCfg = cfg && cfg.x;
      const xValues = this._xAxisValues(xCfg);
      let xax = oldX;
      if (catLabel || xValues) {
        if (!xax) { xax = document.createElement("div"); xax.className = "c-chart__axis-x"; this.appendChild(xax); }
        xax.textContent = "";
        if (catLabel) {
          const xTitle = document.createElement("span");
          xTitle.className = "c-chart__axis-x-title";
          xTitle.textContent = catLabel;
          xax.appendChild(xTitle);
        }
        // U-38: explicit x tick/values labels, with optional padding inset.
        if (xValues) {
          const row = document.createElement("div");
          row.className = "c-chart__x-ticks";
          const pad = xCfg.padding;
          let padL = 0, padR = 0;
          if (typeof pad === "number") { padL = padR = pad; }
          else if (Array.isArray(pad)) { padL = Number(pad[0]) || 0; padR = Number(pad[1]) || 0; }
          row.style.setProperty("--chart-x-pad-left", (Math.max(0, Math.min(0.45, padL)) * 100) + "%");
          row.style.setProperty("--chart-x-pad-right", (Math.max(0, Math.min(0.45, padR)) * 100) + "%");
          xValues.forEach((v) => {
            const s = document.createElement("span");
            s.className = "c-chart__x-tick";
            s.textContent = String(v);
            row.appendChild(s);
          });
          xax.appendChild(row);
        }
      } else if (xax) {
        xax.remove();
      }
      this.style.setProperty("--chart-ticks", String(ticks.length));
    }
    _renderLegend() {
      const series = this._seriesJson();
      let legend = this.querySelector(".c-chart__legend");
      // R25-14 opt-out and R25-03 shed both remove the legend outright, so a level change or attribute write re-renders it back in.
      if (!series || this._legendOff() || this.shed("legend", 2)) { if (legend) legend.remove(); return; }
      try {
        const parsed = JSON.parse(series);
        // Keep the ORIGINAL series index: the swatch must wear the same ramp stop as the mark; filtering used to shift every legend item's colour after an unlabelled series.
        const labelled = (Array.isArray(parsed) ? parsed : []).map((s, i) => ({ s, i })).filter((p) => p.s && p.s.label);
        if (!labelled.length) { if (legend) legend.remove(); return; }
        if (!legend) { legend = document.createElement("div"); legend.className = "c-chart__legend"; this.appendChild(legend); }
        legend.textContent = "";
        labelled.forEach(({ s, i }) => {
          const item = document.createElement("span");
          item.className = "c-chart__legend-item";
          const swatch = document.createElement("span");
          swatch.className = "c-chart__legend-swatch";
          swatch.style.setProperty("--c", this._seriesColor(s, i));
          // R31-53: carry the series index and style so the swatch draws the
          // same dash the line carries (a solid square beside a dashed line is
          // a mismatch). CSS renders a dashed sample for data-style="line".
          swatch.dataset.series = String((i % 12) + 1);
          swatch.dataset.style = s.style || "line";
          item.appendChild(swatch);
          item.appendChild(document.createTextNode(s.label));
          legend.appendChild(item);
        });
      } catch (e) { /* ignore */ }
    }
    render() {
      clearJsonError(this);
      this.classList.add("c-chart");
      // A chart with brush handles has focusable descendants, which role="img" forbids (an img is a leaf). A named group exposes the marks and keeps the controls reachable; the data table remains the alternative.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-roledescription")) this.setAttribute("aria-roledescription", "chart");
      // R25-13: `label` names the chart, with the axis label as the fallback. An author's own aria-label is never overwritten; an aria-label WE wrote is refreshed when the name changes (tracked by its last value, so a later author edit is detected and left alone). An empty name writes nothing — the old code set aria-label="" for an axis JSON with only per-axis labels.
      const name = this.getAttribute("label") || this._axisLabel();
      const currentAria = this.getAttribute("aria-label");
      if (name && (currentAria === null || currentAria === this._lastAutoAria)) {
        this.setAttribute("aria-label", name);
        this._lastAutoAria = name;
      }
      if (this.hasAttribute("loading")) {
        this.setAttribute("aria-busy", "true");
        const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
        plot.innerHTML = "";
        const loading = document.createElement("div");
        loading.className = "c-chart__loading";
        loading.textContent = this.getAttribute("loading") || "Loading…";
        loading.style.display = "grid";
        loading.style.placeItems = "center";
        loading.style.height = "100%";
        loading.style.color = "var(--color-text-muted)";
        plot.appendChild(loading);
        const axis = this.getAttribute("axis");
        if (axis) {
          const ax = this.ensure(".c-chart__axis", () => { const el = document.createElement("div"); el.className = "c-chart__axis"; return el; });
          ax.textContent = this._axisLabel();
        }
        return;
      } else {
        this.removeAttribute("aria-busy");
      }
      if (this.hasAttribute("error")) {
        const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
        plot.innerHTML = "";
        const err = document.createElement("div");
        err.className = "c-chart__error";
        err.textContent = this.getAttribute("error") || "Error";
        err.style.display = "grid";
        err.style.placeItems = "center";
        err.style.height = "100%";
        err.style.color = "var(--color-danger-text, var(--color-text))";
        if (this.hasAttribute("retry")) {
          const btn = document.createElement("button");
          btn.className = "c-btn c-btn--ghost c-btn--sm";
          btn.type = "button";
          btn.textContent = this.getAttribute("retry") || "Retry";
          btn.dataset.action = "retry";
          btn.classList.add("u-mbs-sm");
          err.appendChild(btn);
        }
        plot.appendChild(err);
        const axis = this.getAttribute("axis");
        if (axis) {
          const ax = this.ensure(".c-chart__axis", () => { const el = document.createElement("div"); el.className = "c-chart__axis"; return el; });
          ax.textContent = this._axisLabel();
        }
        return;
      }
      if (this.hasAttribute("skeleton")) {
        const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
        plot.innerHTML = "";
        const count = Math.min(5, Math.max(1, parseInt(this.getAttribute("skeleton") || "3", 10) || 3));
        for (let i = 0; i < count; i++) {
          const sk = document.createElement("div");
          sk.className = "c-skeleton";
          sk.style.display = "block";
          sk.style.inlineSize = "100%";
          sk.style.blockSize = "0.6rem";
          sk.classList.add("u-mbe-2xs");
          plot.appendChild(sk);
        }
        const axis = this.getAttribute("axis");
        if (axis) {
          const ax = this.ensure(".c-chart__axis", () => { const el = document.createElement("div"); el.className = "c-chart__axis"; return el; });
          ax.textContent = this._axisLabel();
        }
        return;
      }
      const axis = this.getAttribute("axis");
      if (axis) {
        const ax = this.ensure(".c-chart__axis", () => { const el = document.createElement("div"); el.className = "c-chart__axis"; return el; });
        ax.textContent = this._axisLabel();
} else {
        const ax = this.querySelector(".c-chart__axis");
        if (ax) ax.remove();
      }
      // Value axis: when `axis` is {y:{domain,ticks,format}} (or the series carries values), print the ticks and publish --chart-ticks.
      // R37-059: declarative spec attribute takes precedence over series when both present.
      // Compile spec -> series array early so _renderValueAxis and _renderLegend see it.
      this._compiledSeriesAttr = null;
      let seriesAttr = this.getAttribute("series");
      if (this.hasAttribute("spec")) {
        try {
          const specRaw = this.getAttribute("spec");
          const spec = JSON.parse(specRaw);
          const compiled = this._compileSpec(spec);
          if (compiled === null) return; // error already rendered by _compileSpec
          seriesAttr = JSON.stringify(compiled);
          this._compiledSeriesAttr = seriesAttr;
        } catch (e) {
          warnBadJson(this, "spec", e);
          renderJsonError(this, "chart", "spec");
          return;
        }
      }
      this._renderValueAxis();
      // Legend from series[].label, so a chart with named series is readable without the consumer hand-building a legend.
      this._renderLegend();
      // A bindable histogram may be driven by `bins` alone: a binder pushes the engine's distribution rather than serialising a `series` attribute, so with no series declared the pushed bins become the series this render reads.
      let series = seriesAttr;
      if (!series && this._pushedBins && this._pushedBins.length) {
        series = JSON.stringify([{ type: "histogram", bins: this._pushedBins }]);
      }
         if (series) {
            // U-6: parse the LOCAL `series` (attribute or the bins-alone fallback
            // built above), not the attribute again — re-reading the attribute made
            // a pushed-bins histogram inert because there is no `series` attribute.
            let parsed;
            try { parsed = JSON.parse(series); } catch (e) { warnBadJson(this, "series", e); renderJsonError(this, "chart", "series"); parsed = []; }
            if (!Array.isArray(parsed)) parsed = [];
            // R37-061: snapshot the previous series before it is replaced, so
            // mark morphing can compare old vs new geometry (same series count +
            // same mark type required). First mount has no previous series.
            const previousSeries = this._chartSeries;
            if (parsed.length === 0) { if (!this.querySelector("[data-json-error]")) renderEmpty(this, "chart"); return; }
            // U-4: keep the drawn series so a JS tooltipFormat can read a mark's datum.
            this._chartSeries = parsed;
            // R37-074: trigger worker aggregation for large datasets (async, non-blocking)
            this._maybeTriggerWorkerAggregation(parsed);
           const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
           // R24-88: keep the plot alive across renders so patchChildren can reuse its marks instead of the base dropping and rebuilding them.
           this.keepNode(plot);
            const frag = document.createDocumentFragment();
            // U-2/U-3: mean/median reference markers and value annotations are
            // collected while the histogram renders, then painted over the plot
            // after patchChildren (which only manages the SVG marks in `frag`).
            const pendingMarkers = [];
            // U-19: direct per-bin labels for a histogram, rendered as positioned
            // overlays after the plot is patched (like the reference markers).
            const pendingBinLabels = [];
            // R37-031: renderer route for the mark series. One canvas
            // overlay replaces the per-point SVG marks of every
            // canvas-eligible series; bar/band/donut/histogram series
            // and all chrome (axis, legend, tooltip, data table) keep
            // their existing DOM paths below.
            const canvasTotal = canvasMarkPointTotal(parsed);
            // Probe for a real 2d context: where the platform cannot
            // provide one (e.g. jsdom without a canvas implementation),
            // canvas marks would paint nothing, so keep the SVG marks.
            const useCanvas = resolveChartRenderer(this.getAttribute("renderer"), canvasTotal) === "canvas"
              && parsed.some((s) => isCanvasMarkSeries(s) && s.values.length > 0)
              && this._canvasContextAvailable();
            this._canvasActive = useCanvas;
            this._canvasModel = useCanvas ? [] : null;
            // R37-061: opt-in mark morphing (bars + scatter points) when the
            // re-render keeps series count and mark type under data-animate.
            this._morphPending = this._shouldMorph(parsed, previousSeries, useCanvas);
            let chartCanvas = null;
            // Structured series: an item may carry `values` plus a `type` ("donut" | "histogram" | "line") instead of a pre-computed `d` path, or carry pre-binned `bins` instead of raw `values`. The helpers in svg.mjs turn those into geometry so a consumer does not have to hand-compute arc or bar math.
            const hasStructured = parsed.some((s) => s && (Array.isArray(s.values) || Array.isArray(s.bins)));
            if (hasStructured) {
              // Each structured render rebuilds the published bins from the series it draws; without this a chart switched from a histogram to a line keeps reporting the old distribution.
              this._renderedBins = [];
              this._renderedBackground = [];
              parsed.forEach((s, i) => {
                // R25-02: series[].color > chart `color` > --chart-N ramp.
                const color = this._seriesColor(s, i);
                if (useCanvas && isCanvasMarkSeries(s)) {
                  // Collect into the shared overlay instead of minting
                  // per-point SVG nodes. The canvas element is created
                  // once, at the first canvas series' slot in the frag.
                  this._canvasModel.push(buildCanvasSeriesModel(s, i, color));
                  if (!chartCanvas) {
                    chartCanvas = document.createElement("canvas");
                    chartCanvas.className = "c-chart__canvas";
                    chartCanvas.setAttribute("aria-hidden", "true");
                    chartCanvas.setAttribute("data-renderer", "canvas");
                    chartCanvas.width = 300;
                    chartCanvas.height = 120;
                    chartCanvas.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                    frag.appendChild(chartCanvas);
                  }
                  return;
                }
               if (s.type === "donut") {
                 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                 svg.setAttribute("viewBox", "0 0 200 200");
                 svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
// Donut slices are focusable marks (roving tabindex + arrows), so ring must not be aria-hidden (nested-interactive violation); ring is a group permitting focusable slices.
svg.setAttribute("role", "group");
                  svg.setAttribute("aria-label", s.label || "Donut chart");
                   donutSlices(s.values).forEach((sl, si) => {
                     const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                     // R28-11 (CD-02): a donut slice is a FILLED annular sector, not a stroked line. The old c-chart__line class gave fill:none and one colour per slice (monochrome outlines). c-donut__slice carries fill:var(--c); each slice takes its own ramp colour, like contour-donut.
                     path.setAttribute("class", "c-donut__slice");
                     path.setAttribute("data-series", String(i + 1));
                     path.dataset.index = String(si);
                     path.style.setProperty("--c", safeColor("var(--chart-" + ((si % 12) + 1) + ")") || "var(--chart-1)");
                     path.setAttribute("d", sl.path);
                     path.setAttribute("data-title", String(s.values[si]));
                     path.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + String(s.values[si]));
                     // R28-36: a clickable, focusable mark is a button, and the ring is ONE tab stop — the same contract the bar and point marks carry (and contour-donut after R28-35).
                     path.setAttribute("role", "button");
                     path.setAttribute("tabindex", si === 0 ? "0" : "-1");
                     svg.appendChild(path);
                   });
                 frag.appendChild(svg);
                } else if (s.type === "bar") {
                  // A bar series is the histogram's geometry without bucketing: one rect per value in value order. The histogram branch bins into equal-width buckets and plots counts (a different question), so `bar` cannot be folded into it. `barRects()` already normalises values against the plot box; the only difference is that `plotVals` is the series itself.
                  const vals = Array.isArray(s.values) ? s.values : [];
                  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                  svg.setAttribute("viewBox", "0 0 300 120");
                  svg.setAttribute("preserveAspectRatio", "none");
                  svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                  barRects(vals).forEach((r, ri) => {
                    // R31-50: a missing value is not a zero bar — skip it.
                    if (r.missing) return;
                    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
                    rect.setAttribute("class", "c-chart__bar");
                    rect.setAttribute("data-series", String(i + 1));
                    rect.style.setProperty("--c", color);
                    rect.setAttribute("x", r.x);
                    rect.setAttribute("y", r.y);
                    rect.setAttribute("width", r.width);
                    rect.setAttribute("height", r.height);
                    rect.setAttribute("data-title", String(vals[ri]));
                    rect.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + String(vals[ri]));
                    rect.setAttribute("tabindex", "0");
                    rect.setAttribute("role", "button");
                    rect.dataset.index = String(ri);
                    svg.appendChild(rect);
                  });
                  frag.appendChild(svg);
                } else if (s.type === "histogram") {
                  // R16-23: bucket-count / limit-values controls. `limit-values` truncates the input array; `bucket-count` bins values into equal-width buckets and renders per-bucket counts as bars. R18-68: a series may arrive pre-binned (`bins`) or be pushed whole by a binder; either way boundaries are published as `chart.bins` so a consumer can read them back.
                  let vals = Array.isArray(s.values) ? s.values.slice() : [];
                  const limitValues = parseInt(this.getAttribute("limit-values") || "0", 10);
                  if (limitValues > 0) vals = vals.slice(0, limitValues);
                  const bucketCount = parseInt(this.getAttribute("bucket-count") || "0", 10);
                  const pushedBins = this._pushedBins && this._pushedBins.length ? this._pushedBins : null;
                  const declaredBins = Array.isArray(s.bins) ? s.bins.map(normalizeChartBin).filter(Boolean) : null;
                  let bins = pushedBins || (declaredBins && declaredBins.length ? declaredBins : null);
                  let plotVals = vals;
                  if (!bins && bucketCount > 0 && vals.length) {
                    const nums = vals.map((v) => Number(v) || 0);
                    const min = Math.min.apply(null, nums);
                    const max = Math.max.apply(null, nums);
                    const range = max - min || 1;
                    const width = range / bucketCount;
                    const buckets = new Array(bucketCount).fill(0);
                    nums.forEach((v) => {
                      const bi = Math.min(bucketCount - 1, Math.floor((v - min) / width));
                      buckets[bi] += 1;
                    });
                    plotVals = buckets;
                    bins = buckets.map((count, bi) => ({ x0: min + bi * width, x1: min + (bi + 1) * width, count }));
                  }
                  if (bins) plotVals = bins.map((b) => b.count);
                  // U-1: a histogram may colour by value range. A `colors` array
                  // (chart-level, or per-series `s.colors`) aligns to bins; a bin's
                  // own `color` wins over the array. Each entry is safeColor-guarded.
                  let binColorList = null;
                  const colorsAttr = this.getAttribute("colors");
                  const rawColors = colorsAttr ? (() => { try { return JSON.parse(colorsAttr); } catch (e) { return null; } })()
                    : (Array.isArray(s.colors) ? s.colors : null);
                  if (Array.isArray(rawColors)) binColorList = rawColors.map((c) => safeColor(c)).filter(Boolean);
                  // Raw values with no bucket count have no boundaries to publish: those bars are counts at index positions, not a distribution over a domain, so `bins` stays empty and the consumer is told there is nothing to map a range onto.
                  this._renderedBins = bins ? bins.slice() : [];
                  const pushedBackground = this._pushedBackground && this._pushedBackground.length ? this._pushedBackground : null;
                  const declaredBackground = Array.isArray(s.background) ? s.background.map(normalizeChartBin).filter(Boolean) : null;
                  const background = pushedBackground || (declaredBackground && declaredBackground.length ? declaredBackground : []);
                  this._renderedBackground = background.slice();
                  const backgroundVals = background.map((b) => Number(b.count) || 0);
                  let sharedMax = 1;
                  if (backgroundVals.length) {
                    plotVals.concat(backgroundVals).forEach((v) => { const n = Number(v) || 0; if (n > sharedMax) sharedMax = n; });
                  }
                  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                  svg.setAttribute("viewBox", "0 0 300 120");
                  svg.setAttribute("preserveAspectRatio", "none");
                  svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                  if (backgroundVals.length) {
// Context bars: unfiltered distribution backdrop, not focusable/announced — avoids doubling tab sequence.
                    barRects(backgroundVals, { max: sharedMax }).forEach((r) => {
                      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
                      rect.setAttribute("class", "c-chart__bar");
                      rect.setAttribute("data-context", "");
                      rect.setAttribute("aria-hidden", "true");
                      rect.style.setProperty("--c", color);
                      rect.setAttribute("x", r.x);
                      rect.setAttribute("y", r.y);
                      rect.setAttribute("width", r.width);
                      rect.setAttribute("height", r.height);
                      svg.appendChild(rect);
                    });
                  }
                  const foregroundRects = barRects(plotVals, backgroundVals.length ? { max: sharedMax } : undefined);
                  foregroundRects.forEach((r, ri) => {
                    if (r.missing) return; // R31-50: missing is not a zero bar
                    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
                    rect.setAttribute("class", "c-chart__bar");
                    rect.setAttribute("data-series", String(i + 1));
                    // U-1: per-bin colour — bin.color, then the aligned colors
                    // array, then the series colour.
                    const binColor = (bins && bins[ri] && bins[ri].color) || (binColorList && binColorList[ri]) || color;
                    rect.style.setProperty("--c", binColor);
                    rect.setAttribute("x", r.x);
                    rect.setAttribute("y", r.y);
                    rect.setAttribute("width", r.width);
                    rect.setAttribute("height", r.height);
                    const markValue = bins ? bins[ri].count : (Array.isArray(s.values) ? s.values[ri] : ri);
                    rect.setAttribute("data-title", String(markValue));
                    rect.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + String(markValue));
                    rect.setAttribute("tabindex", "0");
                    rect.setAttribute("role", "button");
                    rect.dataset.index = String(ri);
                    svg.appendChild(rect);
                  });
                  // U-19: direct per-bin labels — the count rides above each bar.
                  if (flagOn(this, "bin-labels")) {
                    foregroundRects.forEach((r, ri) => {
                      if (r.missing) return;
                      const val = bins ? bins[ri].count : (Array.isArray(s.values) ? s.values[ri] : ri);
                      if (isMissing(val)) return;
                      pendingBinLabels.push({ x: (r.x + r.width / 2) / 300, y: r.y / 120, text: formatValue(val) });
                    });
                  }
                  frag.appendChild(svg);
                  // U-2/U-3: position mean/median markers and annotations on the
                  // histogram's own x-domain (bins[0].x0 .. bins[last].x1), which
                  // is the same domain the bars are laid out over.
                  if (bins && bins.length) {
                    const dMin = Number(bins[0].x0);
                    const dMax = Number(bins[bins.length - 1].x1);
                    const dSpan = (dMax - dMin) || 1;
                    const toFrac = (v) => (v - dMin) / dSpan;
                    const totalCount = bins.reduce((a, b) => a + (Number(b.count) || 0), 0);
                    if (flagOn(this, "mean-marker") && totalCount > 0) {
                      let sum = 0;
                      bins.forEach((b) => { const mid = (Number(b.x0) + Number(b.x1)) / 2; sum += mid * (Number(b.count) || 0); });
                      const mean = sum / totalCount;
                      pendingMarkers.push({ frac: toFrac(mean), label: labelText(this, "mean", "mean") + " " + formatValue(mean), kind: "mean" });
                    }
                    if (flagOn(this, "median-marker") && totalCount > 0) {
                      let acc = 0, median = dMin;
                      const half = totalCount / 2;
                      for (const b of bins) { acc += (Number(b.count) || 0); if (acc >= half) { median = (Number(b.x0) + Number(b.x1)) / 2; break; } }
                      pendingMarkers.push({ frac: toFrac(median), label: labelText(this, "median", "median") + " " + formatValue(median), kind: "median" });
                    }
                    let anns = Array.isArray(s.annotations) ? s.annotations : null;
                    const annAttr = this.getAttribute("annotations");
                    if (!anns && annAttr) { try { const p = JSON.parse(annAttr); if (Array.isArray(p)) anns = p; } catch (e) {} }
                    if (Array.isArray(anns)) {
                      anns.forEach((a) => {
                        const v = Number(a && a.value != null ? a.value : a);
                        if (!Number.isFinite(v)) return;
                        const label = a && typeof a === "object" ? (a.label != null ? String(a.label) : formatValue(v)) : formatValue(v);
                        pendingMarkers.push({ frac: toFrac(v), label, kind: "annotation" });
                      });
                    }
                  }
                } else if (s.type === "band") {
                  const lower = Array.isArray(s.lower) ? s.lower : [];
                  const upper = Array.isArray(s.upper) ? s.upper : [];
                  const len = Math.max(lower.length, upper.length);
                  if (len === 0) return;
                  const finiteLower = lower.filter((v) => !isMissing(v)).map(Number).filter((v) => Number.isFinite(v));
                  const finiteUpper = upper.filter((v) => !isMissing(v)).map(Number).filter((v) => Number.isFinite(v));
                  const allFinite = finiteLower.concat(finiteUpper);
                  const max = allFinite.length ? Math.max.apply(null, allFinite) : 1;
                  const min = allFinite.length ? Math.min.apply(null, allFinite) : 0;
                  const range = (max - min) || 1;
                  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                  svg.setAttribute("viewBox", "0 0 300 120");
                  svg.setAttribute("preserveAspectRatio", "none");
                  svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                  path.setAttribute("class", "c-chart__band");
                  path.setAttribute("data-series", String(i + 1));
                  path.style.setProperty("--c", color);
                  let d = "";
                  for (let pi = 0; pi < len; pi++) {
                    const x = (pi / Math.max(1, len - 1)) * 300;
                    const lowVal = lower[pi];
                    const upVal = upper[pi];
                    const hasLow = !isMissing(lowVal) && Number.isFinite(Number(lowVal));
                    const hasUp = !isMissing(upVal) && Number.isFinite(Number(upVal));
                    if (pi === 0) {
                      if (hasLow) {
                        const y = 120 - ((Number(lowVal) - min) / range) * 120;
                        d += `M ${x.toFixed(2)} ${y.toFixed(2)}`;
                      } else if (hasUp) {
                        const y = 120 - ((Number(upVal) - min) / range) * 120;
                        d += `M ${x.toFixed(2)} ${y.toFixed(2)}`;
                      }
                    } else {
                      if (hasLow) {
                        const y = 120 - ((Number(lowVal) - min) / range) * 120;
                        d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
                      }
                    }
                  }
                  for (let pi = len - 1; pi >= 0; pi--) {
                    const x = (pi / Math.max(1, len - 1)) * 300;
                    const upVal = upper[pi];
                    const hasUp = !isMissing(upVal) && Number.isFinite(Number(upVal));
                    if (hasUp) {
                      const y = 120 - ((Number(upVal) - min) / range) * 120;
                      d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
                    }
                  }
                  d += " Z";
                  path.setAttribute("d", d);
                  svg.appendChild(path);
                  const centreVals = [];
                  for (let pi = 0; pi < len; pi++) {
                    const lowVal = lower[pi];
                    const upVal = upper[pi];
                    const hasLow = !isMissing(lowVal) && Number.isFinite(Number(lowVal));
                    const hasUp = !isMissing(upVal) && Number.isFinite(Number(upVal));
                    if (hasLow && hasUp) {
                      centreVals.push((Number(lowVal) + Number(upVal)) / 2);
                    } else if (hasLow) {
                      centreVals.push(Number(lowVal));
                    } else if (hasUp) {
                      centreVals.push(Number(upVal));
                    } else {
                      centreVals.push(null);
                    }
                  }
                  let firstMark = true;
                  centreVals.forEach((v, pi) => {
                    if (v == null || !Number.isFinite(v)) return;
                    const cx = (pi / Math.max(1, len - 1)) * 300;
                    const cy = 120 - ((v - min) / range) * 120;
                    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                    circle.setAttribute("class", "c-chart__point c-chart__band-centre");
                    circle.setAttribute("data-series", String(i + 1));
                    circle.setAttribute("data-index", String(pi));
                    circle.style.setProperty("--c", color);
                    circle.setAttribute("cx", String(cx.toFixed(2)));
                    circle.setAttribute("cy", String(cy.toFixed(2)));
                    circle.setAttribute("r", "3");
                    circle.setAttribute("tabindex", firstMark ? "0" : "-1");
                    firstMark = false;
                    circle.setAttribute("role", "button");
                    const lowVal = lower[pi];
                    const upVal = upper[pi];
                    const hasLow = !isMissing(lowVal) && Number.isFinite(Number(lowVal));
                    const hasUp = !isMissing(upVal) && Number.isFinite(Number(upVal));
                    let title = String(v);
                    if (hasLow && hasUp) title += ` (${lowVal}–${upVal})`;
                    else if (hasLow) title += ` (lower: ${lowVal})`;
                    else if (hasUp) title += ` (upper: ${upVal})`;
                    circle.setAttribute("data-title", title);
                    circle.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + title);
                    svg.appendChild(circle);
                  });
                  frag.appendChild(svg);
                } else if (s.type === "scatter") {
                 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                 svg.setAttribute("viewBox", "0 0 300 120");
                 svg.setAttribute("preserveAspectRatio", "none");
                 svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                  // R31-50: a missing point (null/undefined entry) is skipped,
                  // not plotted at the origin.
                  const pts = (Array.isArray(s.values) ? s.values : []).filter((v) => !isMissing(v)).map((v) => {
                    if (Array.isArray(v)) return { x: Number(v[0]) || 0, y: Number(v[1]) || 0 };
                    return { x: Number(v && v.x) || 0, y: Number(v && v.y) || 0 };
                  });
                 const xs = pts.map((p) => p.x);
                 const ys = pts.map((p) => p.y);
                 const minX = xs.length ? Math.min.apply(null, xs) : 0;
                 const maxX = xs.length ? Math.max.apply(null, xs) : 1;
                 const minY = ys.length ? Math.min.apply(null, ys) : 0;
                 const maxY = ys.length ? Math.max.apply(null, ys) : 1;
                  const xRange = (maxX - minX) || 1;
                  const yRange = (maxY - minY) || 1;
                  // R31-56: a scatter of 10k points minted 10k focusable
                  // circles (212 ms). Beyond the cap, decimate evenly and emit
                  // contour:cap so a consumer knows the render is sampled.
                  const SCATTER_CAP = 2000;
                  let drawPts = pts;
                  if (pts.length > SCATTER_CAP) {
                    const stride = Math.ceil(pts.length / SCATTER_CAP);
                    drawPts = pts.filter((_, idx) => idx % stride === 0);
                    this.dispatchEvent(new CustomEvent("contour:cap", { bubbles: true, composed: true, detail: { series: i + 1, total: pts.length, shown: drawPts.length } }));
                  }
                  drawPts.forEach((p, pi) => {
                    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                    circle.setAttribute("class", "c-chart__point");
                    circle.setAttribute("data-series", String(i + 1));
                    circle.setAttribute("data-index", String(pi));
                    circle.style.setProperty("--c", color);
                    const cx = ((p.x - minX) / xRange) * 300;
                    const cy = 120 - ((p.y - minY) / yRange) * 120;
                    circle.setAttribute("cx", cx.toFixed(2));
                    circle.setAttribute("cy", cy.toFixed(2));
                    circle.setAttribute("r", "3");
                    circle.setAttribute("tabindex", pi === 0 ? "0" : "-1");
                    circle.setAttribute("role", "button");
                    circle.setAttribute("data-title", p.x + ", " + p.y);
                    circle.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + p.x + ", " + p.y);
                    svg.appendChild(circle);
                  });
                  if (drawPts.length !== pts.length) {
                    svg.setAttribute("data-decimated", String(pts.length));
                    svg.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + " (" + drawPts.length + " " + labelText(this, "of", "of") + " " + pts.length + ")");
                  }
                  frag.appendChild(svg);
               } else {
                 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                 svg.setAttribute("viewBox", "0 0 300 120");
                 svg.setAttribute("preserveAspectRatio", "none");
                 svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                 const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                 path.setAttribute("class", "c-chart__line");
                 path.setAttribute("data-series", String(i + 1));
                 path.style.setProperty("--c", color);
                 path.setAttribute("d", smoothPath(s.values));
                 svg.appendChild(path);
                  // Point markers for keyboard/click access. R31-50: skip
                  // missing values and use the same finite domain as the path,
                  // so a marker never sits at an implied zero.
                  const finiteVals = s.values.filter((v) => !isMissing(v)).map(Number).filter((v) => Number.isFinite(v));
                  const mx = finiteVals.reduce((a, b) => (b > a ? b : a), finiteVals.length ? finiteVals[0] : 1);
                  const mn = finiteVals.reduce((a, b) => (b < a ? b : a), finiteVals.length ? finiteVals[0] : 0);
                  const rng = (mx - mn) || 1;
                  const vlen = s.values.length || 1;
                  let firstMark = true;
                  s.values.forEach((v, pi) => {
                    if (isMissing(v)) return;
                    const num = Number(v);
                    if (!Number.isFinite(num)) return;
                    const cx = (pi / Math.max(1, vlen - 1)) * 300;
                    const cy = 120 - ((num - mn) / rng) * 120;
                    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                    circle.setAttribute("class", "c-chart__point");
                    circle.setAttribute("data-series", String(i + 1));
                    circle.setAttribute("data-index", String(pi));
                    circle.style.setProperty("--c", color);
                    circle.setAttribute("cx", String(cx));
                    circle.setAttribute("cy", String(cy));
                    circle.setAttribute("r", "3");
                    circle.setAttribute("tabindex", firstMark ? "0" : "-1");
                    firstMark = false;
                    circle.setAttribute("role", "button");
                    circle.setAttribute("data-title", String(v));
                    circle.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + String(v));
                    svg.appendChild(circle);
                  });
                  frag.appendChild(svg);
               }
             });
           } else {
             const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
             svg.setAttribute("viewBox", "0 0 300 120");
             svg.setAttribute("preserveAspectRatio", "none");
             svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
             svg.setAttribute("aria-hidden", "true");
             parsed.forEach((s, i) => {
               const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
               path.setAttribute("class", "c-chart__line");
               path.setAttribute("data-series", String(i + 1));
// R25-02: the legacy precomputed-`d` branch used to ignore colour entirely — even the chart-wide attribute. It now shares the structured branch's precedence.
               path.style.setProperty("--c", this._seriesColor(s, i));
               path.setAttribute("d", (typeof s.d === "string" && s.d.trim()) ? s.d : (Array.isArray(s.values) ? smoothPath(s.values) : ""));
               svg.appendChild(path);
             });
              frag.appendChild(svg);
            }
            if (this._morphPending) {
              // Capture old mark geometry before patchChildren rewrites attributes in place.
              this._morphOld = this._captureMarkGeometry(plot);
            }
            patchChildren(plot, frag);
            if (this._morphPending) {
              this._playMorph(plot);
            }
          // R37-031: paint the canvas overlay now that it is in the plot
          // (patchChildren may have just inserted it), and keep it
          // repainted on resize. The data table below is built from
          // `parsed`, not from marks, so it renders unchanged.
          if (useCanvas) {
            this._ensureChartCanvasObserver();
            this._paintChartCanvas();
            if (typeof requestAnimationFrame === "function") {
              try { requestAnimationFrame(() => { if (this.isConnected) this._paintChartCanvas(); }); } catch (e) { /* next resize repaints */ }
            }
          }
          // U-2/U-3: paint mean/median markers and annotations over the plot.
          this._renderChartMarkers(pendingMarkers);
          // U-19: paint the histogram's direct per-bin labels over the bars.
          this._renderBinLabels(pendingBinLabels);
// Styled tooltip element (positioned via --chart-tip-*). R25-03: shed at level ≥2. The hover/focus handlers re-query the tip per event and no-op when absent, so removing it is safe.
          if (this.shed("tooltip", 2)) {
            const oldTip = this.querySelector(".c-chart__tooltip");
            if (oldTip) oldTip.remove();
          } else {
            const tip = this.ensure(".c-chart__tooltip", () => { const el = document.createElement("div"); el.className = "c-chart__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); el.id = contourId("chart-tip"); return el; });
            tip.setAttribute("hidden", "");
          }
// Accessible data-table fallback (R12-18, R31-167): rendered BY DEFAULT when
// the series carries values, so the no-JS/AT path exists without the author
// opting in. `data-table="none"` (also off/false/0) is the explicit opt-out.
// The graphic remains the primary presentation; the table is visually hidden.
          const dataTableRaw = (this.getAttribute("data-table") || "").trim().toLowerCase();
          const dataTableOff = dataTableRaw === "none" || dataTableRaw === "off" || dataTableRaw === "false" || dataTableRaw === "0";
          const hasTabularValues = parsed.some((s) => Array.isArray(s && s.values) && s.values.length);
          const hasBandSeries = parsed.some((s) => s && s.type === "band" && (Array.isArray(s.lower) || Array.isArray(s.upper)));
          // U-5: a bins-driven histogram has no series `values`, but its drawn
          // distribution is still tabular data — render it as a range/count table
          // so the accessible fallback exists for a pushed-bins chart too.
          const drawnBins = this._renderedBins || [];
          const hasBinsTable = !hasTabularValues && !hasBandSeries && drawnBins.length > 0;
          if (!dataTableOff && (hasTabularValues || hasBinsTable || hasBandSeries)) {
            let table = this.querySelector(".c-chart__data-table");
            if (!table) {
              table = document.createElement("table");
              table.className = "c-chart__data-table visually-hidden";
              this.appendChild(table);
            }
            table.innerHTML = "";
// A caption names the table: a reader who lands on it hears what it holds before the first cell, not "table, 5 rows, 3 columns".
            const title = this.getAttribute("title") || this.getAttribute("aria-label") || labelText(this, "chart-data", "Chart data");
            const cap = document.createElement("caption");
            // Cap the per-point projection (gap 3): beyond 50 points per series the table samples evenly and the caption says so — a 990-point table is neither usable nor holdable at 1px. Hosts needing every point use data-table="none" + their own table.
            const DATA_TABLE_CAP = 50;
            const totalPoints = parsed.reduce((n, s) => n + (Array.isArray(s && s.values) ? s.values.length : (Array.isArray(s) ? s.length : 0)), 0);
            const tableStride = totalPoints > DATA_TABLE_CAP ? Math.ceil(totalPoints / DATA_TABLE_CAP) : 1;
            cap.textContent = tableStride > 1
              ? title + " — " + labelText(this, "showing-sample", "Showing a sample") + ": " + Math.ceil(totalPoints / tableStride) + " of " + totalPoints + " " + labelText(this, "points", "points")
              : title;
            table.appendChild(cap);
            if (hasBinsTable) {
              const bThead = document.createElement("thead");
              const bhr = document.createElement("tr");
              const bh1 = document.createElement("th");
              bh1.setAttribute("scope", "col");
              bh1.textContent = labelText(this, "range", "Range");
              bhr.appendChild(bh1);
              const bh2 = document.createElement("th");
              bh2.setAttribute("scope", "col");
              bh2.textContent = labelText(this, "count", "Count");
              bhr.appendChild(bh2);
              bThead.appendChild(bhr);
              table.appendChild(bThead);
              const bBody = document.createElement("tbody");
              drawnBins.forEach((b) => {
                const tr = document.createElement("tr");
                const td0 = document.createElement("th");
                td0.setAttribute("scope", "row");
                td0.textContent = formatValue(b.x0) + "–" + formatValue(b.x1);
                tr.appendChild(td0);
                const td1 = document.createElement("td");
                td1.textContent = isMissing(b.count) ? "" : String(b.count);
                tr.appendChild(td1);
                bBody.appendChild(tr);
              });
              table.appendChild(bBody);
            } else if (hasBandSeries) {
              const thead = document.createElement("thead");
              const hr = document.createElement("tr");
              const h = document.createElement("th");
              h.setAttribute("scope", "col");
              h.textContent = labelText(this, "series", "Series");
              hr.appendChild(h);
              const maxLen = parsed.reduce((m, s) => Math.max(m, Array.isArray(s.values) ? s.values.length : (Array.isArray(s.lower) ? s.lower.length : Array.isArray(s.upper) ? s.upper.length : 0)), 0);
              for (let i = 0; i < maxLen; i += tableStride) {
                const thLower = document.createElement("th");
                thLower.setAttribute("scope", "col");
                thLower.textContent = labelText(this, "lower", "Lower") + " " + (i + 1);
                hr.appendChild(thLower);
                const thUpper = document.createElement("th");
                thUpper.setAttribute("scope", "col");
                thUpper.textContent = labelText(this, "upper", "Upper") + " " + (i + 1);
                hr.appendChild(thUpper);
              }
              thead.appendChild(hr);
              table.appendChild(thead);
              const tbody = document.createElement("tbody");
              parsed.forEach((s, si) => {
                if (s.type === "band") {
                  const lower = Array.isArray(s.lower) ? s.lower : [];
                  const upper = Array.isArray(s.upper) ? s.upper : [];
                  const len = Math.max(lower.length, upper.length);
                  const tr = document.createElement("tr");
                  const td0 = document.createElement("th");
                  td0.setAttribute("scope", "row");
                  td0.textContent = s.label || ("Series " + (si + 1));
                  tr.appendChild(td0);
                  for (let i = 0; i < maxLen; i += tableStride) {
                    const tdLower = document.createElement("td");
                    tdLower.textContent = isMissing(lower[i]) ? "" : String(lower[i]);
                    tr.appendChild(tdLower);
                    const tdUpper = document.createElement("td");
                    tdUpper.textContent = isMissing(upper[i]) ? "" : String(upper[i]);
                    tr.appendChild(tdUpper);
                  }
                  tbody.appendChild(tr);
                } else {
                  const vals = Array.isArray(s.values) ? s.values : (Array.isArray(s) ? s : []);
                  const tr = document.createElement("tr");
                  const td0 = document.createElement("th");
                  td0.setAttribute("scope", "row");
                  td0.textContent = s.label || ("Series " + (si + 1));
                  tr.appendChild(td0);
                  for (let i = 0; i < maxLen; i += tableStride) {
                    const td = document.createElement("td");
                    td.textContent = isMissing(vals[i]) ? "" : String(vals[i]);
                    tr.appendChild(td);
                  }
                  tbody.appendChild(tr);
                }
              });
              table.appendChild(tbody);
            } else {
              const thead = document.createElement("thead");
              const hr = document.createElement("tr");
              const h = document.createElement("th");
              h.setAttribute("scope", "col");
              h.textContent = labelText(this, "series", "Series");
              hr.appendChild(h);
              const maxLen = parsed.reduce((m, s) => Math.max(m, Array.isArray(s.values) ? s.values.length : (Array.isArray(s) ? s.length : 0)), 0);
              for (let i = 0; i < maxLen; i += tableStride) {
                const th = document.createElement("th");
                th.setAttribute("scope", "col");
                th.textContent = labelText(this, "value", "Value") + " " + (i + 1);
                hr.appendChild(th);
              }
              thead.appendChild(hr);
              table.appendChild(thead);
              const tbody = document.createElement("tbody");
              parsed.forEach((s, si) => {
                const vals = Array.isArray(s.values) ? s.values : (Array.isArray(s) ? s : []);
                const tr = document.createElement("tr");
                const td0 = document.createElement("th");
                td0.setAttribute("scope", "row");
                td0.textContent = s.label || ("Series " + (si + 1));
                tr.appendChild(td0);
                for (let i = 0; i < maxLen; i += tableStride) {
                  const td = document.createElement("td");
                  // R31-50: a missing value is an empty cell, not "0"/"NaN".
                  td.textContent = isMissing(vals[i]) ? "" : String(vals[i]);
                  tr.appendChild(td);
                }
                tbody.appendChild(tr);
              });
              table.appendChild(tbody);
            }
          } else {
            const old = this.querySelector(".c-chart__data-table");
            if (old) old.remove();
          }
            if (this._showsBrush()) {
              const brush = this.ensure("contour-brush", () => document.createElement("contour-brush"));
              // A binned histogram's brush is in data units, so the track defaults to the bins' own extent; a consumer that supplies brush-min/brush-max still wins. Without this a binder's `range` would be positioned against a 0–100 track it never set.
              const drawnBins = this._renderedBins || [];
              const trackMin = this.getAttribute("brush-min") || (drawnBins.length ? String(drawnBins[0].x0) : "0");
              const trackMax = this.getAttribute("brush-max") || (drawnBins.length ? String(drawnBins[drawnBins.length - 1].x1) : "100");
              const override = Array.isArray(this._rangeOverride) ? this._rangeOverride : null;
              // `range = null` means "no constraint": the brush keeps its affordance and shows the full track, rather than vanishing.
              const cleared = this._rangeOverride === null;
              brush.setAttribute("min", trackMin);
              brush.setAttribute("max", trackMax);
              brush.setAttribute("start", override ? String(override[0]) : cleared ? trackMin : (this.getAttribute("brush-start") || trackMin));
              brush.setAttribute("end", override ? String(override[1]) : cleared ? trackMax : (this.getAttribute("brush-end") || trackMax));
              const plotEl = this.querySelector(".c-chart__plot");
              if (brush.previousElementSibling !== plotEl) this.insertBefore(brush, plotEl ? plotEl.nextSibling : null);
            } else {
              const brush = this.querySelector("contour-brush");
              if (brush) brush.remove();
            }
            const note = this.getAttribute("note");
            let noteEl = this.querySelector(".c-chart__note");
            if (note) {
              if (!noteEl) { noteEl = document.createElement("div"); noteEl.className = "c-chart__note"; this.appendChild(noteEl); }
              noteEl.textContent = note;
            } else if (noteEl) {
              noteEl.remove();
            }
} else {
          // No series: nothing is drawn, so nothing is published either. A consumer reading `bins` must see the empty state, not the last one.
          this._canvasModel = null;
          this._canvasActive = false;
          this._renderedBins = [];
         this._renderedBackground = [];
         const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
         plot.innerHTML = "";
         const empty = document.createElement("div");
         empty.className = "c-chart__empty";
         empty.textContent = this.getAttribute("empty") || "No data";
         empty.style.display = "grid";
         empty.style.placeItems = "center";
         empty.style.height = "100%";
         empty.style.color = "var(--color-text-muted)";
         plot.appendChild(empty);
         const note = this.getAttribute("note");
         let noteEl2 = this.querySelector(".c-chart__note");
         if (note) {
           if (!noteEl2) { noteEl2 = document.createElement("div"); noteEl2.className = "c-chart__note"; this.appendChild(noteEl2); }
           noteEl2.textContent = note;
         } else if (noteEl2) {
           noteEl2.remove();
         }
       }
// R25-03: gridlines/axis/note/brush shed last, over whatever the branches above built. The loading/error/skeleton returns are state chrome, not data chrome, and deliberately skip the shed table.
      // R33-103: first-mount staggered reveal. The plot persists across renders
      // (patchChildren reuses its marks), so the class is added once and cleared
      // after the stagger — a streaming update that patches new marks in later
      // never replays it. Reduced-motion collapses the animation (global reset).
      if (!this._chartRevealed) {
        const plot = this.querySelector(".c-chart__plot");
        if (plot && plot.querySelector(".c-chart__bar, .c-chart__line, .c-chart__point, .c-donut__slice")) {
          this._chartRevealed = true;
          // Per-mark stagger delay is set inline (not in CSS): family-gate
          // forbids raw ms in an animation-* declaration.
          plot.querySelectorAll(".c-chart__bar, .c-chart__line, .c-chart__point, .c-donut__slice").forEach((mark, i) => {
            mark.style.animationDelay = (Math.min(i, 11) * 30) + "ms";
          });
          plot.classList.add("is-revealing");
          setTimeout(() => {
            plot.classList.remove("is-revealing");
            plot.querySelectorAll(".c-chart__bar, .c-chart__line, .c-chart__point, .c-donut__slice").forEach((mark) => mark.style.removeProperty("animation-delay"));
          }, 600);
        }
      }
      this._applyBrownout();
     }
    enhance() {
      if (this._wiredChart) return;
      this._wiredChart = true;
      // R24-25: wire retry button so clicking it re-fetches.
      wireStates(this);
// Series toggle responding to legend (F-10): hide/show series when a legend item is toggled. The legend may be a sibling of the chart, so listen on the shared parent (which catches both a child and a sibling legend) and match by key, data-key, or the item's index.
      const legendHost = this.parentElement || document;
      const onLegendToggle = (e) => {
        const key = e && e.detail && (e.detail.key != null ? e.detail.key : e.detail.label);
        const index = e && e.detail && e.detail.index;
        const pressed = e && e.detail && e.detail.pressed;
        if (key == null && index == null) return;
        const nodes = this.querySelectorAll("[data-series]");
        nodes.forEach((n) => {
          const s = n.getAttribute("data-series");
          const match = String(s) === String(key)
            || n.getAttribute("data-key") === String(key)
            || (index != null && String(s) === String(index + 1));
          if (match) n.style.display = pressed === false ? "none" : "";
        });
      };
      legendHost.addEventListener("contour:legend-toggle", onLegendToggle);
      onDispose(this, () => legendHost.removeEventListener("contour:legend-toggle", onLegendToggle));
      this.addEventListener("contour:brush-end", (e) => {
        if (!this._showsBrush() || !e.target || !e.target.matches("contour-brush")) return;
        // The brush moves its own attributes, so a chart already driven through the `range` property records the new pair here; an author-driven chart stays attribute-only and reads the brush itself. `undefined` is the switch: once the property has been written, drags keep it current.
        if (this._rangeOverride !== undefined && e.detail && Array.isArray(e.detail.range)) {
          this._rangeOverride = e.detail.range.slice();
        }
        this.dispatchEvent(new CustomEvent("contour:select", {
          bubbles: true,
          composed: true,
          detail: e.detail,
        }));
      });
      // Zoom/pan (F-10; R34-52 keyboard/touch/announced contract): wheel or
      // `+`/`-`/`0` to zoom, drag or arrow keys to pan, double-click or `0` to
      // reset. Pointer events with capture cover mouse, touch and pen; a
      // two-pointer pinch zooms around its midpoint and `pointercancel` settles
      // back without emitting a phantom change. Every committed change is
      // announced through a polite live region and a `contour:chart-zoom`
      // event, so a table, a minimap or an AT user follows the same viewport.
      // `touch-action: pan-y` (CSS) keeps native vertical page scroll while the
      // plot owns horizontal pan and pinch — the chart never traps the page.
      if (this.hasAttribute("zoomable")) {
        let zoom = 1, panX = 0, panY = 0;
        const plot = this.querySelector(".c-chart__plot");
        // A zoomable plot is a focusable control with its own instructions; the
        // marks keep their roving tabindex inside it.
        if (plot) {
          plot.classList.add("c-chart__plot--zoomable");
          if (!plot.hasAttribute("tabindex")) plot.setAttribute("tabindex", "0");
          if (!plot.hasAttribute("aria-label")) {
            plot.setAttribute("aria-label", labelText(this, "chart", "Chart") + ", zoomable. Use plus and minus to zoom, arrow keys to pan, 0 to reset.");
          }
        }
        const status = this.ensure("[data-chart-zoom-status]", () => {
          const el = document.createElement("span");
          el.className = "visually-hidden";
          el.setAttribute("data-chart-zoom-status", "");
          el.setAttribute("role", "status");
          el.setAttribute("aria-live", "polite");
          return el;
        });
        const apply = (announce = true) => {
          if (!plot) return;
          plot.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
          plot.style.transformOrigin = "center center";
          plot.classList.toggle("is-zoomed", zoom !== 1 || panX !== 0 || panY !== 0);
          if (!announce) return;
          status.textContent = `Zoom ${Math.round(zoom * 100)} percent`;
          this.dispatchEvent(new CustomEvent("contour:chart-zoom", { bubbles: true, composed: true, detail: { zoom, panX, panY } }));
        };
        const zoomBy = (factor) => { zoom = Math.min(5, Math.max(0.5, zoom * factor)); apply(); };
        const reset = () => { zoom = 1; panX = 0; panY = 0; apply(); };
        this.addEventListener("wheel", (e) => {
          e.preventDefault();
          zoomBy(e.deltaY < 0 ? 1.1 : 0.9);
        }, { passive: false });
        // Pointer pan/pinch with capture; a single pointer pans, a second turns
        // the gesture into a pinch-zoom around the two-pointer midpoint.
        const pointers = new Map();
        let dragging = false, startX = 0, startY = 0, startPanX = 0, startPanY = 0, pinchDist = 0, pinchZoom = 1;
        const spread = () => { const p = [...pointers.values()]; return p.length >= 2 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0; };
        this.addEventListener("pointerdown", (e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
          try { this.setPointerCapture(e.pointerId); } catch (err) { /* capture unsupported */ }
          if (pointers.size === 1) {
            dragging = true; startX = e.clientX; startY = e.clientY; startPanX = panX; startPanY = panY;
            this.style.cursor = "grabbing";
          } else if (pointers.size === 2) {
            dragging = false; pinchDist = spread(); pinchZoom = zoom;
          }
        });
        this.addEventListener("pointermove", (e) => {
          if (!pointers.has(e.pointerId)) return;
          pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointers.size >= 2 && pinchDist) {
            zoom = Math.min(5, Math.max(0.5, pinchZoom * (spread() / pinchDist)));
            apply();
            return;
          }
          if (!dragging) return;
          panX = startPanX + (e.clientX - startX);
          panY = startPanY + (e.clientY - startY);
          apply(false); // pan is not announced per-pixel; pointerup settles it
        });
        const endPointer = (e) => {
          pointers.delete(e.pointerId);
          try { this.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          if (pointers.size < 2) pinchDist = 0;
          if (pointers.size === 0) { dragging = false; this.style.cursor = ""; apply(); }
        };
        this.addEventListener("pointerup", endPointer);
        this.addEventListener("pointercancel", endPointer);
        this.addEventListener("dblclick", reset);
        // Keyboard (plot-focused only): +/= zoom in, -/_ zoom out, 0 reset,
        // arrows pan. Marks keep their own Enter/Space/arrow contract.
        this.addEventListener("keydown", (e) => {
          if (e.target !== plot) return;
          if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomBy(1.1); }
          else if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomBy(0.9); }
          else if (e.key === "0") { e.preventDefault(); reset(); }
          else if (e.key === "ArrowLeft") { e.preventDefault(); panX += 20; apply(); }
          else if (e.key === "ArrowRight") { e.preventDefault(); panX -= 20; apply(); }
          else if (e.key === "ArrowUp") { e.preventDefault(); panY += 20; apply(); }
          else if (e.key === "ArrowDown") { e.preventDefault(); panY -= 20; apply(); }
        });
      }
      // Point cursor live region for keyboard navigation announcements (always available).
      this._pointStatus = this.ensure("[data-chart-point-status]", () => {
        const el = document.createElement("span");
        el.className = "visually-hidden";
        el.setAttribute("data-chart-point-status", "");
        el.setAttribute("role", "status");
        el.setAttribute("aria-live", "polite");
        return el;
      });
// Tooltip: show on hover of a mark. Cache the plot rect across mousemove events: it only changes on resize/scroll, so re-measuring on every pixel is wasted layout work (B3-22). A ResizeObserver invalidates the cache; scroll invalidates via the same observer-less fallback (recompute).
      let plotRectCache = null;
      let plotRectObserver = null;
      const invalidatePlotRect = () => { plotRectCache = null; };
      const showTip = (e) => {
        const plot = this.querySelector(".c-chart__plot");
        const tip = this.querySelector(".c-chart__tooltip");
        if (!plot || !tip) return;
        const mark = e.target && e.target.closest ? e.target.closest(".c-chart__bar, .c-chart__point, .c-chart__line, .c-donut__slice") : null;
        if (!mark || !plot.contains(mark)) { tip.setAttribute("hidden", ""); this._lastHoverKey = null; return; }
        const title = mark.getAttribute("data-title") || mark.getAttribute("title");
        // U-19: emit a bin-hover detail event when the hovered bar changes, so a
        // consumer can mirror a histogram highlight/tooltip without scraping the
        // light DOM on every pointer move. Bars only (points/lines/donut skip it).
        if (mark.classList.contains("c-chart__bar")) {
          const idxAttr = mark.getAttribute("data-index");
          const idx = idxAttr != null ? Number(idxAttr) : null;
          const si = Number(mark.getAttribute("data-series")) || 1;
          const hkey = si + ":" + (idxAttr != null ? idxAttr : "");
          if (this._lastHoverKey !== hkey) {
            this._lastHoverKey = hkey;
            const bin = idx != null && this._renderedBins ? (this._renderedBins[idx] || null) : null;
            const val = bin ? bin.count : (title != null ? title : null);
            this.dispatchEvent(new CustomEvent("contour:bin-hover", { bubbles: true, composed: true, detail: { index: idx, series: si, value: val, bin } }));
          }
        }
        // U-4: a JS `tooltipFormat` builds the tip text from the mark's datum.
        if (this._jsTooltipFormat) {
          try {
            const idx = mark.getAttribute("data-index");
            const seriesObj = this._chartSeries ? this._chartSeries[(Number(mark.getAttribute("data-series")) || 1) - 1] : null;
            const value = seriesObj && Array.isArray(seriesObj.values) && idx !== null && idx !== undefined ? seriesObj.values[Number(idx)] : title;
            const out = this._jsTooltipFormat({ series: mark.getAttribute("data-series"), index: idx != null ? Number(idx) : null, value, title });
            if (title || out != null) tip.textContent = out == null ? title : String(out);
          } catch (e) { if (title) tip.textContent = title; }
        } else if (title) tip.textContent = title;
        if (!plotRectCache) {
          plotRectCache = plot.getBoundingClientRect();
          if (!plotRectObserver && typeof ResizeObserver === "function") {
            plotRectObserver = new ResizeObserver(invalidatePlotRect);
            plotRectObserver.observe(plot);
          }
        }
        const rect = plotRectCache;
        const mr = mark.getBoundingClientRect();
        const x = mr.left - rect.left + mr.width / 2;
        const y = mr.top - rect.top;
        plot.style.setProperty("--chart-tip-inline-start", x + "px");
        plot.style.setProperty("--chart-tip-block-start", y + "px");
        tip.removeAttribute("hidden");
      };
      const hideTip = () => {
        const tip = this.querySelector(".c-chart__tooltip");
        if (tip) tip.setAttribute("hidden", "");
        if (this._lastHoverKey != null) {
          this._lastHoverKey = null;
          this.dispatchEvent(new CustomEvent("contour:bin-hover", { bubbles: true, composed: true, detail: { index: null, series: null, value: null, bin: null } }));
        }
      };
      // Host-delegated so the handlers survive re-renders (rule 12).
      this.addEventListener("mousemove", showTip);
      this.addEventListener("mouseleave", hideTip);
      onDispose(this, () => { if (plotRectObserver) { plotRectObserver.disconnect(); plotRectObserver = null; } });
// Keyboard path (BY-39): the marks already carry roving tabindex, so a focused mark shows the same tooltip as a hovered one.
      this.addEventListener("focusin", (e) => {
        const mark = e.target && e.target.closest ? e.target.closest(".c-chart__bar, .c-chart__point, .c-chart__line, .c-donut__slice") : null;
        if (mark && this.contains(mark)) {
          showTip({ target: mark });
          const tip = this.querySelector(".c-chart__tooltip");
          if (tip && tip.id) mark.setAttribute("aria-describedby", tip.id);
        }
      });
      this.addEventListener("focusout", (e) => {
        const mark = e.target && e.target.closest ? e.target.closest(".c-chart__bar, .c-chart__point, .c-chart__line, .c-donut__slice") : null;
        if (mark && this.contains(mark)) mark.removeAttribute("aria-describedby");
        if (!this.contains(e.relatedTarget)) hideTip();
      });
      // Per-bar keyboard/click handling for histogram bars (host-delegated).
      this.addEventListener("click", (e) => {
        const plot2 = this.querySelector(".c-chart__plot");
        if (!plot2) return;
        const bar = e.target && e.target.closest ? e.target.closest(".c-chart__bar") : null;
        if (bar && plot2.contains(bar)) {
            const series = parseInt(bar.getAttribute("data-series") || "1", 10);
            const index = parseInt(bar.dataset.index || "0", 10);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index } }));
            return;
          }
          const point = e.target && e.target.closest ? e.target.closest(".c-chart__point") : null;
          if (point && plot2.contains(point)) {
            const series = parseInt(point.getAttribute("data-series") || "1", 10);
            const index = parseInt(point.dataset.index || "0", 10);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index } }));
            return;
          }
          // R28-36: a structured donut slice is a mark like a bar or a point.
          const slice = e.target && e.target.closest ? e.target.closest(".c-donut__slice") : null;
          if (slice && plot2.contains(slice)) {
            const series = parseInt(slice.getAttribute("data-series") || "1", 10);
            const index = parseInt(slice.dataset.index || "0", 10);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index, value: slice.getAttribute("data-title") || slice.getAttribute("title") } }));
            return;
          }
          // R34-53: nearest-mark selection with pointer tolerance. A tap that
          // lands on the plot between marks — or on a thin bar/point too small
          // for a 44px coarse target — still selects the closest datum, so
          // pointer and keyboard share one selection path and one datum.
          const nearest = this._nearestMark(e.clientX, e.clientY);
          if (nearest) {
            const series = parseInt(nearest.getAttribute("data-series") || "1", 10);
            const index = parseInt(nearest.dataset.index || "0", 10);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index } }));
          }
        });
        this.addEventListener("keydown", (e) => {
          const plot2 = this.querySelector(".c-chart__plot");
          if (!plot2) return;
          const bar = e.target && e.target.closest ? e.target.closest(".c-chart__bar") : null;
          if (bar && plot2.contains(bar)) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              const series = parseInt(bar.getAttribute("data-series") || "1", 10);
              const index = parseInt(bar.dataset.index || "0", 10);
              this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index } }));
            }
            // R24-87: roving arrow traversal for bars (parity with points/slices).
            const seriesAttr = bar.getAttribute("data-series");
            if (seriesAttr) {
              const series = parseInt(seriesAttr, 10);
              const bars = Array.from(plot2.querySelectorAll('.c-chart__bar[data-series="' + series + '"]'));
              const idx = bars.indexOf(bar);
              if (idx >= 0) {
                navKey(e, bars, {
                  wrap: false,
                  rtl: isRtl(this),
                  onNavigate: (i) => bars.forEach((b, j) => b.setAttribute("tabindex", j === i ? "0" : "-1")),
                  onKey: () => {}
                });
              }
            }
            return;
          }
          // R28-36: roving arrow traversal across a donut series' slices,
          // Enter/Space activation — the point-mark contract, slice-shaped.
          const slice = e.target && e.target.closest ? e.target.closest(".c-donut__slice") : null;
          if (slice && plot2.contains(slice)) {
            const series = parseInt(slice.getAttribute("data-series") || "1", 10);
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              const index = parseInt(slice.dataset.index || "0", 10);
              this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index, value: slice.getAttribute("data-title") || slice.getAttribute("title") } }));
              return;
            }
            const slices = Array.from(plot2.querySelectorAll('.c-donut__slice[data-series="' + series + '"]'));
            navKey(e, slices, {
              wrap: false,
              rtl: isRtl(this),
              onNavigate: (i) => slices.forEach((p, j) => p.setAttribute("tabindex", j === i ? "0" : "-1")),
              onKey: () => {}
            });
            return;
          }
          const point = e.target && e.target.closest ? e.target.closest(".c-chart__point") : null;
          if (!point || !plot2.contains(point)) return;
          const series = parseInt(point.getAttribute("data-series") || "1", 10);
          const points = Array.from(plot2.querySelectorAll('.c-chart__point[data-series="' + series + '"]'));
          const idx = points.indexOf(point);
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const index = parseInt(point.dataset.index || "0", 10);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index } }));
            return;
          }
          navKey(e, points, {
            wrap: false,
            rtl: isRtl(this),
            onNavigate: (i) => points.forEach((p, j) => p.setAttribute("tabindex", j === i ? "0" : "-1")),
            onKey: () => {}
          });
        });
      this.addEventListener("keydown", (e) => {
        // Only the host itself drives series switching; marks handle their own
        // keys (B3-03). Without this gate one Enter fires contour:select twice.
        // R37-032 exception: the focused cursor point also drives (the cursor
        // focuses its point on move, so host-only gating would swallow every
        // key after the first).
        const fromCursorPoint = e.target && e.target.closest && e.target.closest(".c-chart__point--cursor");
        if (e.target !== this && !fromCursorPoint) return;
        let seriesCount = 0;
        try { seriesCount = JSON.parse(this._seriesJson() || "[]").length; } catch (e) { seriesCount = 0; }
        if (seriesCount === 0) return;
        if (this._activeSeries === undefined) this._activeSeries = 0;
        const rtl = (this.getAttribute("dir") || document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl";
        // Point-level cursor: when a series is active, ArrowUp/Down/Home/End move
        // within the series; ArrowLeft/Right switch series.
        const activeSeries = this._activeSeries;
        const plot = this.querySelector(".c-chart__plot");
        const points = plot ? Array.from(plot.querySelectorAll(`.c-chart__point[data-series="${activeSeries + 1}"]`)) : [];
        // R37-031: canvas marks have no DOM nodes, so when the active
        // series has none the cursor walks the data-index model instead.
        const canvasPoints = points.length === 0 ? this._canvasCursorPoints(activeSeries) : null;
        const pointCount = points.length || (canvasPoints ? canvasPoints.length : 0);
        const hasPointCursor = pointCount > 0;
        if (hasPointCursor && (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Home" || e.key === "End")) {
          e.preventDefault();
          if (this._activePoint === undefined) {
            // First arrow key press: ArrowDown/Home -> first point, ArrowUp/End -> last point
            if (e.key === "ArrowDown" || e.key === "Home") {
              this._activePoint = 0;
            } else {
              this._activePoint = pointCount - 1;
            }
          } else {
            let nextPoint = this._activePoint;
            if (e.key === "ArrowDown") nextPoint = Math.min(this._activePoint + 1, pointCount - 1);
            else if (e.key === "ArrowUp") nextPoint = Math.max(this._activePoint - 1, 0);
            else if (e.key === "Home") nextPoint = 0;
            else if (e.key === "End") nextPoint = pointCount - 1;
            this._activePoint = nextPoint;
          }
          this._updatePointCursor(activeSeries, this._activePoint, pointCount);
          const targetPoint = points[this._activePoint];
          const canvasPoint = !targetPoint && canvasPoints ? canvasPoints[this._activePoint] : null;
          const dataIndex = targetPoint ? parseInt(targetPoint.getAttribute("data-index") || "0", 10) : canvasPoint ? canvasPoint.dataIndex : this._activePoint;
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: activeSeries + 1, index: dataIndex } }));
          return;
        }
        let next = this._activeSeries;
        if (e.key === "ArrowRight") next = rtl ? Math.max(this._activeSeries - 1, 0) : Math.min(this._activeSeries + 1, seriesCount - 1);
        else if (e.key === "ArrowLeft") next = rtl ? Math.min(this._activeSeries + 1, seriesCount - 1) : Math.max(this._activeSeries - 1, 0);
        else if (e.key === "ArrowDown") next = Math.min(this._activeSeries + 1, seriesCount - 1);
        else if (e.key === "ArrowUp") next = Math.max(this._activeSeries - 1, 0);
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = seriesCount - 1;
        else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: this._activeSeries } }));
          return;
        } else return;
        if (next !== this._activeSeries) {
          e.preventDefault();
          this._activeSeries = next;
          this._activePoint = undefined;
          this._clearPointCursor();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: next } }));
        }
      });
      // Cross-filter contract (R16-16): clear-all resets chart brush state.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("brush")) {
          this.removeAttribute("brush");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "chart", filter: { brush: null } } }));
          this.requestRender();
        }
      });
    }
    // R37-031: whether this platform can hand out a 2d context at all
    // (cached per instance). No context → the SVG mark path stays, so
    // an environment without canvas (jsdom without @napi-rs/canvas)
    // still renders marks instead of a blank overlay.
    _canvasContextAvailable() {
      if (typeof this._canvas2dAvailable === "boolean") return this._canvas2dAvailable;
      let ok = false;
      try {
        const probe = document.createElement("canvas");
        ok = !!(probe.getContext && probe.getContext("2d"));
      } catch (e) { ok = false; }
      this._canvas2dAvailable = ok;
      return ok;
    }
    // R37-031: valid-point ordinal list for a canvas series, or null
    // when the series is not on the canvas (SVG series keep DOM marks).
    _canvasCursorPoints(seriesIndex) {
      const model = this._canvasModel;
      if (!model || !model.length) return null;
      const entry = model.find((e) => e.seriesIndex === seriesIndex);
      return entry ? entry.cursorPoints : null;
    }
    // Canvas fillStyle/strokeStyle cannot resolve var(), so resolve the
    // series colour (the same `--c` value _seriesColor decided) through
    // a probe element's computed colour — the readout sparkline's seam.
    // A concrete colour (series[].color / chart color) passes through.
    _resolveCanvasColor(cssColor) {
      const raw = cssColor == null ? "" : String(cssColor).trim();
      if (!raw) return "var(--chart-1)";
      if (!/^(var|light-dark)\(/.test(raw)) return raw;
      try {
        const token = raw.match(/var\(\s*(--[\w-]+)/);
        if (token) {
          const v = getComputedStyle(this).getPropertyValue(token[1]).trim();
          if (v && !/^(var|light-dark)\(/.test(v)) return v;
        }
      } catch (e) { /* probe below is the fallback */ }
      try {
        const probe = document.createElement("span");
        probe.setAttribute("aria-hidden", "true");
        probe.style.display = "none";
        probe.style.color = raw;
        this.appendChild(probe);
        const resolved = getComputedStyle(probe).color;
        probe.remove();
        if (resolved) return resolved;
      } catch (e) { /* unresolved value is the last resort */ }
      return raw;
    }
    // Per-series dash (the SVG redundancy cue) from --chart-dash-N.
    _canvasDash(seriesIndex) {
      try {
        const v = getComputedStyle(this).getPropertyValue("--chart-dash-" + ((seriesIndex % 12) + 1)).trim();
        const nums = v.split(/[\s,]+/).filter(Boolean).map(Number).filter((n) => Number.isFinite(n));
        return nums.length ? nums : [];
      } catch (e) { return []; }
    }
    _ensureChartCanvasObserver() {
      if (this._canvasRO || typeof ResizeObserver === "undefined") return;
      const plot = this.querySelector(".c-chart__plot");
      if (!plot) return;
      try {
        this._canvasRO = new ResizeObserver(() => { this._paintChartCanvas(); });
        this._canvasRO.observe(plot);
        onDispose(this, () => { try { this._canvasRO.disconnect(); } catch (e) {} this._canvasRO = null; });
      } catch (e) { this._canvasRO = null; }
    }
    // Paint the canvas overlay in device pixels from the precomputed
    // 300×120 model: backing store sized to the plot × devicePixelRatio,
    // coordinates scaled from the viewBox space. Also draws the keyboard
    // cursor ring when a point is active on a canvas series.
    _paintChartCanvas() {
      const canvas = this.querySelector(".c-chart__canvas");
      const model = this._canvasModel;
      if (!canvas || !model || !model.length) return;
      let ctx = null;
      try { ctx = canvas.getContext && canvas.getContext("2d"); } catch (e) { return; }
      if (!ctx) return;
      const plot = canvas.parentElement || this.querySelector(".c-chart__plot");
      const cssW = canvas.clientWidth || (plot && plot.clientWidth) || 300;
      const cssH = canvas.clientHeight || (plot && plot.clientHeight) || 120;
      const dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
      const targetW = Math.max(1, Math.round(cssW * dpr));
      const targetH = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== targetW) canvas.width = targetW;
      if (canvas.height !== targetH) canvas.height = targetH;
      const scaleX = targetW / 300;
      const scaleY = targetH / 120;
      const px = (x) => x * scaleX;
      const py = (y) => y * scaleY;
      const circle = (x, y, r) => {
        if (typeof ctx.ellipse === "function") ctx.ellipse(px(x), py(y), r * scaleX, r * scaleY, 0, 0, Math.PI * 2);
        else ctx.arc(px(x), py(y), r * ((scaleX + scaleY) / 2), 0, Math.PI * 2);
      };
      if (typeof ctx.setTransform === "function") ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, targetW, targetH);
      for (const entry of model) {
        const resolved = this._resolveCanvasColor(entry.colorCss);
        ctx.strokeStyle = resolved;
        ctx.fillStyle = resolved;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 1.75 * dpr;
        if (typeof ctx.setLineDash === "function") ctx.setLineDash(this._canvasDash(entry.seriesIndex));
        if (entry.kind === "scatter") {
          ctx.beginPath();
          for (const p of entry.cursorPoints) circle(p.x, p.y, 3);
          ctx.fill();
        } else {
          ctx.beginPath();
          let started = false;
          for (const p of entry.seq) {
            if (!p) { started = false; continue; }
            if (!started) { ctx.moveTo(px(p.x), py(p.y)); started = true; }
            else ctx.lineTo(px(p.x), py(p.y));
          }
          if (entry.kind === "area") {
            // Stroke the open line first, then fill a separately closed
            // path to the baseline, so no stroke rides the bottom edge.
            ctx.stroke();
            const valid = entry.seq.filter(Boolean);
            if (valid.length) {
              ctx.beginPath();
              valid.forEach((p, pi) => { if (pi === 0) ctx.moveTo(px(p.x), py(p.y)); else ctx.lineTo(px(p.x), py(p.y)); });
              ctx.lineTo(px(valid[valid.length - 1].x), py(120));
              ctx.lineTo(px(valid[0].x), py(120));
              ctx.closePath();
              const prevAlpha = ctx.globalAlpha;
              ctx.globalAlpha = 0.18;
              ctx.fill();
              ctx.globalAlpha = prevAlpha == null ? 1 : prevAlpha;
            }
          } else {
            ctx.stroke();
          }
        }
        if (typeof ctx.setLineDash === "function") ctx.setLineDash([]);
      }
      // Keyboard point cursor (R37-032) on canvas: ring the active
      // point. The live-region announcement is _updatePointCursor's.
      if (typeof this._activePoint === "number") {
        const activeSeries = typeof this._activeSeries === "number" ? this._activeSeries : 0;
        const entry = model.find((e) => e.seriesIndex === activeSeries);
        const pt = entry ? entry.cursorPoints[this._activePoint] : null;
        if (pt) {
          ctx.strokeStyle = this._resolveCanvasColor(entry.colorCss);
          ctx.lineWidth = 2 * dpr;
          if (typeof ctx.setLineDash === "function") ctx.setLineDash([]);
          ctx.beginPath();
          circle(pt.x, pt.y, 6);
          ctx.stroke();
        }
      }
    }
    // R37-061: decide whether this render morphs SVG marks instead of swapping
    // them discretely. Requires data-animate, same series count, same mark type
    // per series, SVG (not canvas) output, and no reduced-motion preference.
    _shouldMorph(parsed, previous, useCanvas) {
      if (!flagOn(this, "data-animate")) return false;
      if (useCanvas) return false;
      if (this._reducedMotion()) return false;
      if (!previous || !Array.isArray(previous) || parsed.length !== previous.length) return false;
      for (let i = 0; i < parsed.length; i++) {
        const a = parsed[i] && parsed[i].type;
        const b = previous[i] && previous[i].type;
        if (a !== b) return false;
      }
      return true;
    }
    // R37-061: prefers-reduced-motion gate.
    _reducedMotion() {
      if (typeof matchMedia === "function") {
        try { return matchMedia("(prefers-reduced-motion: reduce)").matches === true; }
        catch (e) { return false; }
      }
      return false;
    }
    // R37-061: capture old bar/point geometry before patchChildren rewrites attributes in place.
    _captureMarkGeometry(plot) {
      const bars = Array.from(plot.querySelectorAll(".c-chart__bar[data-series]")).map((rect) => ({
        series: rect.getAttribute("data-series"),
        index: rect.dataset.index,
        x: Number(rect.getAttribute("x")) || 0,
        y: Number(rect.getAttribute("y")) || 0,
        width: Number(rect.getAttribute("width")) || 0,
        height: Number(rect.getAttribute("height")) || 0,
      }));
      const points = Array.from(plot.querySelectorAll(".c-chart__point[data-series]")).map((circ) => ({
        series: circ.getAttribute("data-series"),
        index: circ.dataset.index,
        cx: Number(circ.getAttribute("cx")) || 0,
        cy: Number(circ.getAttribute("cy")) || 0,
        r: Number(circ.getAttribute("r")) || 3,
      }));
      return { bars, points };
    }
    // R37-061: play FLIP-lite morphs on the new marks from captured old geometry.
    // Bars: rect height/y via scaleY around the bottom edge (the zero baseline
    // sits at the bottom edge for both positive and negative bars). Points:
    // centre translated from old position to new position. Lines/areas/bands/
    // donuts are not animated — they swap discretely (WAAPI cannot animate `d`).
    _playMorph(plot) {
      const prev = this._morphOld;
      this._morphPending = false;
      this._morphOld = null;
      if (!prev) return;
      const dur = this._morphDuration();
      const easing = this._morphEasing();
      const nowBars = Array.from(plot.querySelectorAll(".c-chart__bar[data-series]"));
      const nowPoints = Array.from(plot.querySelectorAll(".c-chart__point[data-series]"));
      if (nowBars.length === prev.bars.length) {
        nowBars.forEach((rect, i) => {
          const o = prev.bars[i];
          if (!o || o.series !== rect.getAttribute("data-series") || o.index !== rect.dataset.index) return;
          const nY = Number(rect.getAttribute("y")) || 0;
          const nH = Number(rect.getAttribute("height")) || 0;
          if (nH <= 0 || (nH === o.height && nY === o.y)) return;
          rect.style.transformOrigin = "bottom";
          const k = o.height / nH;
          const d = (o.y + o.height) - (nY + nH);
          rect.animate([{ transform: `translateY(${d}px) scaleY(${k})` }, { transform: "none" }], { duration: dur, easing, fill: "auto" });
        });
      }
      if (nowPoints.length === prev.points.length) {
        nowPoints.forEach((circ, i) => {
          const o = prev.points[i];
          if (!o || o.series !== circ.getAttribute("data-series") || o.index !== circ.dataset.index) return;
          const nCx = Number(circ.getAttribute("cx")) || 0;
          const nCy = Number(circ.getAttribute("cy")) || 0;
          const dx = o.cx - nCx;
          const dy = o.cy - nCy;
          if (dx === 0 && dy === 0) return;
          circ.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: dur, easing, fill: "auto" });
        });
      }
    }
    // R37-061: duration mirrors --dur-base (260ms in src/css/tokens.css), read
    // from computed style with a hardcoded fallback.
    _morphDuration() {
      if (typeof getComputedStyle === "function") {
        const v = getComputedStyle(this).getPropertyValue("--dur-base");
        const n = v ? parseFloat(v) : NaN;
        if (Number.isFinite(n)) return n;
      }
      return 260;
    }
    // R37-061: easing mirrors --ease-standard.
    _morphEasing() {
      if (typeof getComputedStyle === "function") {
        const v = getComputedStyle(this).getPropertyValue("--ease-standard");
        if (v) return v;
      }
      return "cubic-bezier(0.22, 1, 0.36, 1)";
    }
    _updatePointCursor(seriesIndex, pointIndex, pointCount) {
      const plot = this.querySelector(".c-chart__plot");
      if (!plot) return;
      const points = Array.from(plot.querySelectorAll(`.c-chart__point[data-series="${seriesIndex + 1}"]`));
      if (points.length === 0) {
        // R37-031: canvas series — cursor state lives in the data
        // model; announce from it and ring the point on the canvas.
        const canvasPoints = this._canvasCursorPoints(seriesIndex);
        if (!canvasPoints || !canvasPoints.length) return;
        const pt = canvasPoints[pointIndex];
        if (!pt) return;
        const seriesData = this._chartSeries?.[seriesIndex];
        const label = seriesData?.label || `Series ${seriesIndex + 1}`;
        if (this._pointStatus) this._pointStatus.textContent = `${label}, point ${pointIndex + 1} of ${pointCount}: ${pt.title}`;
        this._paintChartCanvas();
        return;
      }
      const targetPoint = points[pointIndex];
      if (!targetPoint) return;
      points.forEach((p) => {
        const isCursor = p === targetPoint;
        p.classList.toggle("c-chart__point--cursor", isCursor);
        p.setAttribute("aria-current", isCursor ? "true" : "false");
        if (isCursor) p.focus();
      });
      const seriesData = this._chartSeries?.[seriesIndex];
      const label = seriesData?.label || `Series ${seriesIndex + 1}`;
      const value = targetPoint.getAttribute("data-title") || targetPoint.getAttribute("title") || "unknown";
      this._pointStatus.textContent = `${label}, point ${pointIndex + 1} of ${pointCount}: ${value}`;
    }
    _clearPointCursor() {
      const plot = this.querySelector(".c-chart__plot");
      if (!plot) return;
      plot.querySelectorAll(".c-chart__point--cursor").forEach((p) => {
        p.classList.remove("c-chart__point--cursor");
        p.removeAttribute("aria-current");
      });
      if (this._pointStatus) this._pointStatus.textContent = "";
      // R37-031: callers clear _activePoint before this runs, so a
      // repaint erases the canvas cursor ring.
      this._paintChartCanvas();
    }
    // R37-074: Worker-based aggregation for large datasets
    // Lazily creates an inline Blob-URL worker; terminates on disconnect.
    _initChartWorker() {
      if (this._chartWorker) return this._chartWorker;
      try {
        const blob = new Blob([WORKER_SOURCE], { type: "application/javascript" });
        const url = URL.createObjectURL(blob);
        const worker = new Worker(url);
        worker.onmessage = (e) => this._onChartWorkerMessage(e);
        worker.onerror = () => this._teardownChartWorker();
        this._chartWorker = worker;
        this._chartWorkerUrl = url;
        onDispose(this, () => this._teardownChartWorker());
        return worker;
      } catch (err) {
        // Worker unavailable / CSP blocks / Blob URL fails → sync path silently
        return null;
      }
    }
    _teardownChartWorker() {
      if (this._chartWorker) {
        try { this._chartWorker.terminate(); } catch (e) {}
        this._chartWorker = null;
      }
      if (this._chartWorkerUrl) {
        try { URL.revokeObjectURL(this._chartWorkerUrl); } catch (e) {}
        this._chartWorkerUrl = null;
      }
    }
    // Trigger worker aggregation if dataset exceeds threshold
    _maybeTriggerWorkerAggregation(parsed) {
      // Only for structured series with numeric values (line, scatter, area)
      const numericSeries = parsed.filter(s =>
        s && Array.isArray(s.values) &&
        (s.type === "line" || s.type === "scatter" || s.type === "area" || s.style === "area")
      );
      if (!numericSeries.length) return;
      const totalPoints = numericSeries.reduce((sum, s) => sum + s.values.length, 0);
      if (totalPoints <= WORKER_AGGREGATION_THRESHOLD) return;
      // Guard against render loops: only aggregate once per dataset fingerprint
      const fingerprint = datasetFingerprint(numericSeries);
      if (this._workerAggregatedFor === fingerprint) return;
      // Lazily init worker
      const worker = this._initChartWorker();
      if (!worker) return; // fallback to sync path
      // Store fingerprint so re-renders with same data don't re-trigger
      this._workerAggregatedFor = fingerprint;
      // Send data to worker
      worker.postMessage({
        series: numericSeries.map(s => ({ values: s.values })),
        bucketCount: WORKER_BUCKET_COUNT
      });
    }
    // Handle worker response: re-render with aggregated data if materially different
    _onChartWorkerMessage(e) {
      const { series: aggregatedSeries } = e.data || {};
      if (!Array.isArray(aggregatedSeries)) return;
      // Check if worker result is materially different (fewer points than sync decimation)
      let materiallyDifferent = false;
      const numericSeries = this._chartSeries?.filter(s =>
        s && Array.isArray(s.values) &&
        (s.type === "line" || s.type === "scatter" || s.type === "area" || s.style === "area")
      ) || [];
      for (let i = 0; i < aggregatedSeries.length && i < numericSeries.length; i++) {
        const workerResult = aggregatedSeries[i];
        const original = numericSeries[i];
        if (!workerResult || !original || !Array.isArray(original.values)) continue;
        const syncDecimated = decimateMinMax(original.values.filter(v => typeof v === "number" && Number.isFinite(v)), WORKER_BUCKET_COUNT);
        if (workerResult.decimated && workerResult.values.length < syncDecimated.length) {
          materiallyDifferent = true;
          break;
        }
      }
      if (!materiallyDifferent) return;
      // Apply worker results to chart series
      let idx = 0;
      const updatedSeries = this._chartSeries?.map(s => {
        if (s && Array.isArray(s.values) &&
            (s.type === "line" || s.type === "scatter" || s.type === "area" || s.style === "area")) {
          const workerResult = aggregatedSeries[idx++];
          if (workerResult && workerResult.decimated && Array.isArray(workerResult.values)) {
            return { ...s, values: workerResult.values, _workerAggregated: true };
          }
        }
        return s;
      }) || [];
      this._chartSeries = updatedSeries;
      // Re-render with aggregated data (fingerprint already stored in _maybeTriggerWorkerAggregation)
      this.requestRender();
    }
  }
  define("contour-chart", ContourChart);
/**
 * Comparison: web component wrapper.
 * Attributes: `divider`, `value`, `before`, `after`.
 */
class ContourComparison extends ContourBase {
    static get observed() { return ["divider", "value", "before", "after", "before-src", "after-src"]; }
    static get properties() { return { divider: { attribute: "divider" }, value: { attribute: "value" }, before: { attribute: "before" }, after: { attribute: "after" }, beforeSrc: { attribute: "before-src" }, afterSrc: { attribute: "after-src" } }; }
    render() {
      this.classList.add("c-comparison");
      this.setAttribute("role", "group");
      // R24-36: avoid clobbering author-provided aria-label; track auto-set value
      const name = "Comparison";
      const currentAria = this.getAttribute("aria-label");
      if (currentAria === null || currentAria === this._lastAutoAria) {
        this.setAttribute("aria-label", name);
        this._lastAutoAria = name;
      }
      if (!this.style.blockSize) this.style.blockSize = "12rem";
// R24-34: sync the divider's aria-valuenow from the value attribute at creation. The old code hardcoded "50", so a `value="70"` host rendered a divider that announced 50 — the aria value was frozen at the markup and only `setPos` (drag/keyboard) ever moved it.
      const v0 = this.getAttribute("value");
      this.style.setProperty("--comparison-pos", (v0 ?? "50") + "%");
      // Ensure two panes exist.
      const beforeLabel = this.getAttribute("before") ?? "Before";
      const afterLabel = this.getAttribute("after") ?? "After";
      if (!this.querySelector(".c-comparison__pane--before")) {
        const p = document.createElement("div");
        p.className = "c-comparison__pane c-comparison__pane--before";
        this.appendChild(p);
      }
      if (!this.querySelector(".c-comparison__pane:not(.c-comparison__pane--before)")) {
        const p = document.createElement("div");
        p.className = "c-comparison__pane";
        this.appendChild(p);
      }
      // R31-09: labels are overlays, never the pane's text content. An authored
      // image or map surface must survive every render.
      const media = (pane, src, side) => {
        if (!pane) return;
        let img = pane.querySelector(".c-comparison__media--" + side);
        if (src) {
          if (!img) { img = document.createElement("img"); img.className = "c-comparison__media c-comparison__media--" + side; img.alt = ""; pane.prepend(img); }
          if (img.getAttribute("src") !== src) img.setAttribute("src", src);
        } else if (img) {
          img.remove();
        }
      };
      media(this.querySelector(".c-comparison__pane--before"), this.getAttribute("before-src"), "before");
      media(this.querySelector(".c-comparison__pane:not(.c-comparison__pane--before)"), this.getAttribute("after-src"), "after");
      // Labels (CARTO-inspired): overlay the before/after text on each pane.
      const beforePane = this.querySelector(".c-comparison__pane--before");
      if (beforePane) {
        let lbl = beforePane.querySelector(".c-comparison__label--before");
        if (!lbl) { lbl = document.createElement("span"); lbl.className = "c-comparison__label c-comparison__label--before"; beforePane.appendChild(lbl); }
        lbl.textContent = beforeLabel;
      }
      const afterPane = this.querySelector(".c-comparison__pane:not(.c-comparison__pane--before)");
      if (afterPane) {
        let lbl = afterPane.querySelector(".c-comparison__label--after");
        if (!lbl) { lbl = document.createElement("span"); lbl.className = "c-comparison__label c-comparison__label--after"; afterPane.appendChild(lbl); }
        lbl.textContent = afterLabel;
      }
      const divider = this.getAttribute("divider");
      if (divider !== null) {
        const d = this.ensure(".c-comparison__divider", () => { const el = document.createElement("div"); el.className = "c-comparison__divider"; el.setAttribute("role", "slider"); el.setAttribute("aria-orientation", "vertical"); el.setAttribute("aria-valuemin", "0"); el.setAttribute("aria-valuemax", "100"); el.setAttribute("aria-valuenow", String(Math.round(parseFloat(v0 ?? "50")))); el.setAttribute("aria-label", labelText(this, "comparison-divider", "Comparison divider")); el.setAttribute("tabindex", "0"); return el; });
        if (divider) d.textContent = divider;
      } else {
        const d = this.querySelector(".c-comparison__divider");
        if (d) d.remove();
      }
    }
    enhance() {
      if (this._wiredComparison) return;
      this._wiredComparison = true;
      const divider = () => this.querySelector(".c-comparison__divider");
      const setPos = (pct) => {
        const clamped = Math.max(0, Math.min(100, pct));
        this.style.setProperty("--comparison-pos", clamped + "%");
        this.setAttribute("value", String(Math.round(clamped)));
        const divider = this.querySelector(".c-comparison__divider");
        if (divider) divider.setAttribute("aria-valuenow", String(Math.round(clamped)));
        this.dispatchEvent(new CustomEvent("contour:drag", { bubbles: true, composed: true, detail: { value: clamped } }));
      };
      let dragging = false;
      const onMove = (e) => {
        if (!dragging) return;
        const rect = this.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setPos(pct);
      };
      const onUp = () => { dragging = false; window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
      onDispose(this, () => { dragging = false; window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); });
// R24-34: touch support. The old `mousedown`+`mousemove` on `window` never fires on touch — the sheet's `touch-action: none` cancelled scroll and the divider was dead on touch. Pointer events cover mouse and touch in one API, and `setPointerCapture` keeps move/up following the finger when it leaves the divider (same pattern the brush uses).
      this.addEventListener("pointerdown", (e) => {
        const d = divider();
        if (!d || !d.contains(e.target)) return;
        dragging = true;
        try { this.setPointerCapture(e.pointerId); } catch (err) {}
        const rect = this.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setPos(pct);
        e.preventDefault();
      });
      this.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const rect = this.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setPos(pct);
      });
      const onPointerUp = () => { dragging = false; try { this.releasePointerCapture && this.releasePointerCapture(this._comparisonPointer); } catch (err) {} this._comparisonPointer = null; };
      this.addEventListener("pointerup", onPointerUp);
      this.addEventListener("pointercancel", onPointerUp);
      onDispose(this, () => { this.removeEventListener("pointerup", onPointerUp); this.removeEventListener("pointercancel", onPointerUp); });
      this.addEventListener("keydown", (e) => {
        const d = divider();
        if (!d || document.activeElement !== d) return;
        const cur = parseFloat(this.style.getPropertyValue("--comparison-pos")) || 50;
        // R24-34: Home/End were absent — a slider without them is an incomplete
        // keyboard contract. ArrowLeft/Right step, Home jumps to 0, End to 100.
        if (e.key === "ArrowLeft") { e.preventDefault(); setPos(cur - 5); }
        else if (e.key === "ArrowRight") { e.preventDefault(); setPos(cur + 5); }
        else if (e.key === "Home") { e.preventDefault(); setPos(0); }
        else if (e.key === "End") { e.preventDefault(); setPos(100); }
      });
    }
  }
  define("contour-comparison", ContourComparison);
/**
 * Streaming Chart: web component wrapper.
 * Attributes: `line`, `dot`, `values`, `interval`, `pause`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 *
 * Two data doors (R25-09, decision D7):
 *   `line`   — the low-level door: a precomputed SVG path `d` in the
 *              element's own viewBox `0 0 300 192` (x 0–300 left→right,
 *              y 0–192 top→bottom). `dot` is "x,y" in the same space.
 *   `values` — a JSON numeric array (attribute, `src` payload field, or the
 *              `values` JS property) the element turns into its own path via
 *              svg.mjs `smoothPath`/`polylinePoints` with {width:300,
 *              height:192}: x spread across the box, y normalised to the
 *              series' own min/max. The live dot defaults to the last point.
 * Precedence: `line` (authored or remote) wins when both are set; within the
 * values door, a pushed property > authored attribute > remote payload. An
 * explicit `dot` always wins over the computed last point. Pause/a11y is
 * R24-31; buffer/decimation is R24-88 — neither is touched here.
 */
class ContourStreamingChart extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["line", "dot", "values", "interval", "pause", "brownout", "brownout-level", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { line: { attribute: "line" }, dot: { attribute: "dot" }, interval: { attribute: "interval", type: Number }, pause: { attribute: "pause", type: Boolean }, src: { attribute: "src" } }; }
    // R25-09: the property door. A push re-renders; a read returns the numbers
    // actually drawn (empty when the `line` door is winning).
    get values() { return (this._valuesNums || []).slice(); }
    set values(v) {
      this._pushedValues = capBuffer(Array.isArray(v) ? v.map(Number).filter(Number.isFinite) : []);
      this.requestRender();
    }
    render() {
      clearJsonError(this);
      this.classList.add("c-streaming-chart");
      // R24-31: role=group (not img) since the chart has an interactive
      // pause/play button.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "streaming-chart", "Streaming chart"));
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
// R24-31: visible pause/play button with aria-pressed. The button is a generated node rebuilt every render, so re-apply the paused state from the host on every render instead of baking it into creation.
      let btn = this.querySelector(".c-streaming-chart__pause");
      if (!btn) {
        btn = document.createElement("button");
        btn.className = "c-btn c-btn--icon c-btn--ghost c-btn--sm c-streaming-chart__pause";
        btn.type = "button";
        this.appendChild(btn);
      }
      const paused = !!this._streamPausedByUser;
      btn.setAttribute("aria-pressed", String(paused));
      btn.setAttribute("aria-label", paused ? labelText(this, "play-stream", "Play stream") : labelText(this, "pause-stream", "Pause stream"));
      setHTML(btn, paused
        ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-play" /></svg>'
        : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pause" /></svg>');
      wireStates(this);
      loadRemote(this, ["line", "values"]);
      if (renderStates(this, "streaming-chart")) return;
      let line = remoteData(this, "line");
      let dot = remoteData(this, "dot");
// R25-09: values door — `line` wins; pushed property > attribute/remote; geometry via svg.mjs helpers in 300×192 viewBox.
      let nums = this._pushedValues;
      if (nums === undefined) {
        nums = null;
        const raw = remoteData(this, "values");
        if (raw) {
          try {
            const p = JSON.parse(raw);
            if (Array.isArray(p)) nums = p;
            else { warnBadJson(this, "values", new Error("not an array")); renderJsonError(this, "streaming-chart", "values"); }
          } catch (e) { warnBadJson(this, "values", e); renderJsonError(this, "streaming-chart", "values"); }
        }
      }
      nums = capBuffer((nums || []).map(Number).filter(Number.isFinite));
      this._valuesNums = [];
      if (!line && nums.length > 1) {
        line = smoothPath(nums, { width: 300, height: 192 });
        this._valuesNums = nums;
        if (!dot) {
          const pts = polylinePoints(nums, { width: 300, height: 192 }).split(" ");
          dot = pts[pts.length - 1];
        }
      }
      if (!line) {
        // R31-43: remove only the chart's own plot SVG, never the pause button's
        // icon (`this.querySelector("svg")` matched the button's 24×24 glyph).
        const svg = this.querySelector(":scope > .c-streaming-chart__plot");
        if (svg) svg.remove();
        renderEmpty(this, "streaming-chart");
        return;
      }
      if (line) {
        // R31-43: the plot is its own direct-child SVG. The pause button carries
        // its own icon SVG; painting the line into that (the old `querySelector
        // ("svg")`) drew the series inside the 24×24 control.
        let svg = this.querySelector(":scope > .c-streaming-chart__plot");
        if (!svg) {
          svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("class", "c-streaming-chart__plot");
          svg.setAttribute("viewBox", "0 0 300 192");
          svg.setAttribute("aria-hidden", "true");
          this.appendChild(svg);
        }
        let path = svg.querySelector(".c-streaming-chart__line");
        if (!path) {
          path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("class", "c-streaming-chart__line");
          svg.appendChild(path);
        }
        path.setAttribute("d", line);
// Live dot is decorative motion (shed ≥2); line is mark (survives all levels); pause control never shed (WCAG 2.2.2).
        if (dot && !this.shed("dot", 2)) {
          let circle = svg.querySelector(".c-streaming-chart__live-dot");
          if (!circle) {
            circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("class", "c-streaming-chart__live-dot");
            circle.setAttribute("r", "4");
            svg.appendChild(circle);
          }
          const parts = dot.split(/[ ,]+/);
          if (parts.length >= 2) {
            circle.setAttribute("cx", parts[0]);
            circle.setAttribute("cy", parts[1]);
          }
        } else {
          const circle = svg.querySelector(".c-streaming-chart__live-dot");
          if (circle) circle.remove();
        }
      }
    }
    enhance() {
// Stream cadence (BY-40). The layer had no timer at all — the literal gap the row names — so the chart gets its own `interval` loop rather than a second clock inside the loader. Each tick emits contour:tick and, when a src is present, re-validates through the loader's own cache path (remoteInvalidate + requestRender — the two steps the loader's refresh tick performs), so the shared cache and abort semantics stay the loader's. The loader's `refresh` attribute is NOT written here: an attribute a component writes to itself must never be observed, or the write re-enters render (measured by the gate). `pause` stops the loop; `interval` growth is clamped to the loader's own 1 s floor so the two cannot disagree.
      const sync = () => {
        const seconds = parseFloat(this.getAttribute("interval") || "");
        const want = Number.isFinite(seconds) && seconds > 0 && !this.hasAttribute("pause") && !this._streamPausedByUser && this._viewVisible !== false && this._tabVisible !== false;
        if (want === this._streamRunning) return;
        this._streamRunning = want;
        if (this._streamTimer !== undefined) { clearInterval(this._streamTimer); this._streamTimer = undefined; }
        this.dispatchEvent(new CustomEvent("contour:stream-state", { detail: { running: want }, bubbles: true, composed: true }));
        if (!want) return;
        this._streamTimer = setInterval(() => {
          if (!this.isConnected || this.hasAttribute("pause")) return;
          this._streamFrame += 1;
          // R34-54: each tick carries its sequence (frame), emit timestamp and
          // the expected interval, so a consumer can detect a gap (a missing
          // tick beyond `interval`) and a stall (no tick for N intervals)
          // without a second clock.
          this.dispatchEvent(new CustomEvent("contour:tick", { detail: { frame: this._streamFrame, timestamp: Date.now(), interval: Math.max(1000, seconds * 1000) }, bubbles: true, composed: true }));
          const src = this.getAttribute("src");
          if (src) { remoteInvalidate(src); this.requestRender(); }
        }, Math.max(1000, seconds * 1000));
      };
      sync();
// Pause the stream while the chart is off-screen (B3-22): watchViewport is the loader's own visibility seam, so the stream reuses it instead of a second observer. A user-set `pause` still wins; this only adds an off-screen pause on top.
      if (!this._wiredStreamView) {
        this._wiredStreamView = true;
        this._viewVisible = true;
        watchViewport(this);
        this.addEventListener("contour:view-enter", () => { this._viewVisible = true; sync(); });
        this.addEventListener("contour:view-leave", () => { this._viewVisible = false; sync(); });
      }
      // The base re-runs enhance after every render, so interval/pause changes
      // are picked up by sync() above; the timer itself is owned exactly once.
      if (this._wiredStream) return;
      this._wiredStream = true;
      this._streamFrame = 0;
      // R33-72: pause the stream while the tab is hidden (visibilitychange), and
      // resume when it returns. The document listener is removed on dispose.
      this._tabVisible = !document.hidden;
      const onVis = () => { this._tabVisible = !document.hidden; sync(); };
      this.listen(document, "visibilitychange", onVis);
      onDispose(this, () => { if (this._streamTimer !== undefined) { clearInterval(this._streamTimer); this._streamTimer = undefined; } });
// Keyboard: Space/Enter toggles pause (BY-08); internal flag prevents re-render re-entry.
      this._streamPausedByUser = false;
// Delegate pause/play click on host: generated button dies on re-render; host listener survives (rule 12).
      this.addEventListener("click", (e) => {
        const target = e.target;
        const b = this.querySelector(".c-streaming-chart__pause");
        if (!b || (target !== b && !b.contains(target))) return;
        e.preventDefault();
        this._streamPausedByUser = !this._streamPausedByUser;
        b.setAttribute("aria-pressed", String(this._streamPausedByUser));
        b.setAttribute("aria-label", this._streamPausedByUser ? "Play stream" : "Pause stream");
        setHTML(b, this._streamPausedByUser
          ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-play" /></svg>'
          : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pause" /></svg>');
        if (this._streamPausedByUser) {
          this.setAttribute("data-user-paused", "");
          this.setAttribute("data-motion", "paused");
        } else {
          this.removeAttribute("data-user-paused");
          this.removeAttribute("data-motion");
        }
        sync();
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          this._streamPausedByUser = !this._streamPausedByUser;
          if (this._streamPausedByUser) {
            this.setAttribute("data-user-paused", "");
            this.setAttribute("data-motion", "paused");
          } else {
            this.removeAttribute("data-user-paused");
            this.removeAttribute("data-motion");
          }
          const btn = this.querySelector(".c-streaming-chart__pause");
          if (btn) {
            btn.setAttribute("aria-pressed", String(this._streamPausedByUser));
            btn.setAttribute("aria-label", this._streamPausedByUser ? "Play stream" : "Pause stream");
          }
          sync();
        }
      });
    }
  }
define("contour-streaming-chart", ContourStreamingChart);
// R31-129: a static reference rule (line or band) with a label, overlaid on a
// chart. The consumer positions it (absolute) and sets value/direction/label;
// the rule draws the mark and the label, never the data.
class ContourReferenceRule extends ContourBase {
    static get observed() { return ["value", "direction", "label", "band"]; }
    static get properties() { return { value: { attribute: "value" }, direction: { attribute: "direction" }, label: { attribute: "label" }, band: { attribute: "band" } }; }
    render() {
      this.classList.add("c-reference-rule");
      const dir = this.getAttribute("direction") || "horizontal";
      this.setAttribute("data-direction", dir);
      let line = this.querySelector(".c-reference-rule__line");
      if (!line) { line = document.createElement("div"); line.className = "c-reference-rule__line"; this.appendChild(line); }
      const band = this.getAttribute("band");
      if (band) this.setAttribute("data-band", band); else this.removeAttribute("data-band");
      const label = this.getAttribute("label");
      let lab = this.querySelector(".c-reference-rule__label");
      if (label) {
        if (!lab) { lab = document.createElement("span"); lab.className = "c-reference-rule__label"; this.appendChild(lab); }
        lab.textContent = label;
      } else if (lab) lab.remove();
    }
  }
  define("contour-reference-rule", ContourReferenceRule);

/**
 * Small Multiples (R33-45): a grid of charts that share axes. Attributes:
 * `columns` (grid column count), `label` and `multiples`. Slotted charts are
 * laid out in a responsive grid; the group is the shared-axis frame, the
 * children are the individual multiples.
 *
 * Data contract (U4): `multiples` is a JSON array of
 * `{ label, points, key?, value? }`. When it is present the frame renders one
 * cell per entry — a caption and an inline sparkline — so a consumer can drive
 * the grid from data without hand-authoring a child per multiple. Each cell is
 * a focusable `role="button"` that emits `contour:select` with
 * `{ index, key, label, value }`, where `value` defaults to the entry's last
 * finite point. When `multiples` is absent the frame is layout-only and slotted
 * children supply the marks, so the two forms are alternatives: a child that
 * selects bubbles its own `contour:select` through the frame, and a page still
 * listens once.
 */
class ContourSmallMultiples extends ContourBase {
    static get observed() { return ["columns", "label", "multiples"]; }
    static get properties() { return { columns: { attribute: "columns", type: Number }, label: { attribute: "label" }, multiples: { attribute: "multiples" } }; }
    render() {
      this.classList.add("c-small-multiples");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      const label = this.getAttribute("label");
      if (label) this.setAttribute("aria-label", label); else this.removeAttribute("aria-label");
      const cols = this.getAttribute("columns");
      if (cols) this.style.setProperty("--sm-cols", cols); else this.style.removeProperty("--sm-cols");
      this._smEntries = null;
      const raw = this.getAttribute("multiples");
      if (!raw) return;
      let parsed;
      try { parsed = JSON.parse(raw); } catch (e) { return; } // malformed JSON leaves the frame layout-only
      if (!Array.isArray(parsed)) return;
      this._smEntries = parsed;
      // Authored cells win (P18): host-authored contour-sparkline cells are kept; generated cells only fill when none authored.
      const authoredCells = Array.from(this.querySelectorAll(":scope > .c-small-multiples__cell, :scope > contour-sparkline"));
      if (!authoredCells.length) parsed.forEach((entry, i) => this._renderCell(entry, i));
    }
    _renderCell(entry, index) {
      const item = entry && typeof entry === "object" ? entry : {};
      const points = Array.isArray(item.points) ? item.points.filter(Number.isFinite) : [];
      const name = item.label != null ? String(item.label) : `Multiple ${index + 1}`;
      const cell = document.createElement("figure");
      cell.className = "c-small-multiples__cell";
      cell.setAttribute("data-sm-index", String(index));
      cell.setAttribute("role", "button");
      cell.setAttribute("tabindex", "0");
      cell.setAttribute("aria-label", name);
      const cap = document.createElement("figcaption");
      cap.className = "c-small-multiples__label";
      cap.textContent = name;
      cell.appendChild(cap);
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "c-small-multiples__mark");
      svg.setAttribute("viewBox", "0 0 100 30");
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      if (points.length >= 2) {
        const min = Math.min(...points);
        const range = (Math.max(...points) - min) || 1;
        const n = points.length;
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", points.map((p, i) => (i === 0 ? "M" : "L") + " " + (i * 100 / (n - 1)) + " " + (30 - ((p - min) / range) * 30)).join(" "));
        svg.appendChild(path);
      }
      cell.appendChild(svg);
      this.appendChild(cell);
    }
    enhance() {
      if (this._wiredSmallMultiples) return;
      this._wiredSmallMultiples = true;
      // Delegated on the host (rule 12): render() rebuilds the cells on every
      // attribute change, so a listener bound to a cell would be lost.
      const select = (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-small-multiples__cell[data-sm-index]") : null;
        if (!cell || !this.contains(cell)) return;
        const index = Number(cell.getAttribute("data-sm-index"));
        const entry = (this._smEntries || [])[index] || {};
        const points = Array.isArray(entry.points) ? entry.points.filter(Number.isFinite) : [];
        const value = entry.value != null ? entry.value : (points.length ? points[points.length - 1] : null);
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: {
          index,
          key: entry.key != null ? entry.key : null,
          label: entry.label != null ? String(entry.label) : "",
          value,
        } }));
      };
      this.addEventListener("click", select);
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const cell = e.target && e.target.closest ? e.target.closest(".c-small-multiples__cell[data-sm-index]") : null;
        if (!cell || !this.contains(cell)) return;
        e.preventDefault();
        select(e);
      });
    }
  }
  define("contour-small-multiples", ContourSmallMultiples);
