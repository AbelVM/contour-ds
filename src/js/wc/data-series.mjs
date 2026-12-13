import { ContourBase, define, onDispose, formatValue, contourId, navKey, isRtl, cssLength , safeColor, warnBadJson, labelText } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, parseArrayAttr, stateLabel, setAnalysisState } from './states.mjs';
import { donutSlices, barRects, smoothPath, polylinePoints, contourPaths } from './svg.mjs';
import { paintDonutGlyph, paintSparklineGlyph, paintPurityRing } from './glyph.mjs';

/**
 * Donut: web component wrapper.
 * Attributes: `value`, `values`, `items`, `label`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `brownout`, `brownout-level`.
 */
class ContourDonut extends ContourBase {
    static get observed() { return ["value", "values", "items", "label", "color", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "brownout", "brownout-level", "note", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, values: { attribute: "values" }, items: { attribute: "items" }, label: { attribute: "label" }, color: { attribute: "color" }, src: { attribute: "src" }, note: { attribute: "note" } }; }
    render() {
      this.classList.add("c-donut");
      // The donut renders a list of segments beside the ring; an image role
      // would flatten that list out of the accessibility tree.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "donut-chart", "Donut chart"));
      wireStates(this);
      loadRemote(this, ["items", "values"]);
      if (renderStates(this, "donut")) return;
      Array.from(this.querySelectorAll(".c-donut__ring, .c-donut__center, .c-donut__list, .c-donut__empty")).forEach((n) => n.remove());
// Slotted content support: authored .c-donut__item children take precedence over the JSON `items` attribute, so consumers can compose legend rows by hand instead of serialising them into an attribute.
      const authoredItems = Array.from(this.querySelectorAll(":scope > .c-donut__item"));
      let items = [];
      if (authoredItems.length) {
        authoredItems.forEach((el) => {
          const sw = el.querySelector(".c-donut__swatch");
          const lbl = el.querySelector("span:last-child");
          const text = lbl ? lbl.textContent : el.textContent;
          const match = text.match(/—\s*(\d+(?:\.\d+)?)$/);
          items.push({ label: text.replace(/—\s*\d+(?:\.\d+)?$/, "").trim(), value: match ? Number(match[1]) : 0, color: sw ? (sw.dataset && sw.dataset.color) || sw.style.background : undefined });
        });
        // remove authored items from DOM (they will be regenerated below)
        authoredItems.forEach((el) => el.remove());
      } else {
        const iAttr = this.getAttribute("items");
        if (iAttr) { items = parseArrayAttr(this, "items", warnBadJson); }
      }
      const values = items.map((it) => (typeof it === "object" ? (it.value || 0) : Number(it) || 0));
      // R31-51: the centre total is the sum of the positive slices, matching
      // donutSlices(); a negative value is not a slice and must not shrink it.
      const total = values.reduce((a, b) => a + (b > 0 ? b : 0), 0) || 1;
      const brownoutLevel = this.brownoutLevel();
      const layerColor = this.getAttribute("color");
      const shedRing = this.shed("ring", 3);
      if (!shedRing) {
// Filled annular slices (not stroked circles): old ring drew outline circles (monochrome, no per-slice colour); arcPath() produces real annulus sectors with own --c.
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "c-donut__ring");
        svg.setAttribute("viewBox", "0 0 32 32");
        // The ring holds focusable slice buttons, so it is a group, not an img
        // (role=img would flatten the buttons out of the tree and nest
        // interactive controls — axe nested-interactive).
        svg.setAttribute("role", "group");
        const ringLabel = this.getAttribute("label") || "Donut chart";
        svg.setAttribute("aria-label", ringLabel);
        const slices = donutSlices(values, { cx: 16, cy: 16, r: 15, inner: 9, gap: 0.03 });
        slices.forEach((sl, si) => {
          const it = items[sl.index];
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("class", "c-donut__slice");
          path.setAttribute("d", sl.path);
          path.setAttribute("fill", "var(--c, var(--chart-1))");
          path.style.setProperty("--c", safeColor(layerColor || (typeof it === "object" && it.color ? it.color : "var(--chart-" + ((sl.index % 8) + 1) + ")")) || "var(--chart-1)");
          path.dataset.index = String(sl.index);
          const lbl = (typeof it === "object" ? (it.label || "") : String(it)) + " — " + sl.value;
          path.setAttribute("data-title", lbl);
          path.setAttribute("aria-label", lbl);
// Roving tabindex from first render: one tab stop for ring (not per slice); arrow handler roves it, avoiding 12 tab stops for 12-slice donut.
          path.setAttribute("tabindex", si === 0 ? "0" : "-1");
          path.setAttribute("role", "button");
          svg.appendChild(path);
        });
        this.appendChild(svg);
      }
      const center = document.createElement("div");
      center.className = "c-donut__center";
      // R24-36: use ?? so value="0" is not treated as missing
      center.textContent = this.getAttribute("value") ?? String(total);
      this.appendChild(center);
      // text list
      const list = document.createElement("div");
      list.className = "c-donut__list";
      list.setAttribute("role", "list");
      items.forEach((it, i) => {
        const row = document.createElement("div");
        row.className = "c-donut__item";
        row.setAttribute("role", "listitem");
        const sw = document.createElement("span");
        sw.className = "c-donut__swatch";
        sw.style.background = safeColor(layerColor || (typeof it === "object" && it.color ? it.color : "var(--chart-" + ((i % 8) + 1) + ")"));
            if (sw.style.background) sw.dataset.color = layerColor || (typeof it === "object" && it.color ? it.color : sw.style.background);
        row.appendChild(sw);
        const lbl = document.createElement("span");
        lbl.textContent = (typeof it === "object" ? (it.label || "") : String(it)) + " — " + values[i];
        row.appendChild(lbl);
        list.appendChild(row);
      });
      this.appendChild(list);
      if (!items.length) renderEmpty(this, "donut");
      const note = this.getAttribute("note");
      let noteEl = this.querySelector(".c-donut__note");
      if (note) {
        if (!noteEl) { noteEl = document.createElement("div"); noteEl.className = "c-donut__note"; this.appendChild(noteEl); }
        noteEl.textContent = note;
      } else if (noteEl) {
        noteEl.remove();
      }
    }
    enhance() {
      if (this._wiredDonut) return;
      this._wiredDonut = true;
// Slices are focusable marks needing keyboard contract (roving tabindex, arrows, Enter/Space) like bar/point marks.
      const slices = () => Array.from(this.querySelectorAll(".c-donut__slice"));
      const activate = (s) => {
        const idx = Number(s.dataset.index);
        if (!Number.isFinite(idx)) return;
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: 1, index: idx, value: s.getAttribute("data-title") || s.getAttribute("title") } }));
      };
      this.addEventListener("keydown", (e) => {
        const s = e.target && e.target.closest ? e.target.closest(".c-donut__slice") : null;
        if (!s || !this.contains(s)) return;
        const list = slices();
        const idx = list.indexOf(s);
        let next = -1;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(idx + 1, list.length - 1);
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = Math.max(idx - 1, 0);
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = list.length - 1;
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(s); return; }
        if (next >= 0 && next !== idx) {
          e.preventDefault();
          list.forEach((c, i) => c.setAttribute("tabindex", i === next ? "0" : "-1"));
          try { list[next].focus(); } catch (err) {}
        }
      });
      this.addEventListener("click", (e) => {
        const s = e.target && e.target.closest ? e.target.closest(".c-donut__slice") : null;
        if (s && this.contains(s)) activate(s);
      });
    }
  }
define("contour-donut", ContourDonut);
/**
 * Time Series: web component wrapper.
 * Attributes: `values`, `points`, `series-style`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 * R24-35: `annotations` was declared in observed/properties but never read in render(), so it was
 * dropped from both.
 */
class ContourTimeSeries extends ContourBase {
    static get observed() { return ["values", "points", "series", "series-style", "title", "brownout", "brownout-level", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "note", "cache-key", "no-cache"]; }
    static get properties() { return { values: { attribute: "values" }, points: { attribute: "points" }, series: { attribute: "series" }, src: { attribute: "src" }, note: { attribute: "note" } }; }
    render() {
      this.classList.add("c-time-series");
      // Points and bars are focusable marks (roving tabindex below); role=img
      // hides them. A named group keeps the name and exposes the marks.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Time series");
      wireStates(this);
      loadRemote(this, ["values", "points", "series"]);
      if (renderStates(this, "time-series")) return;
      // R24-87: ensure tooltip exists for focus/hover; id for aria-describedby
      this.ensure(".c-time-series__tooltip", () => { const el = document.createElement("div"); el.className = "c-time-series__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); el.id = contourId("timeseries-tip"); return el; });
      Array.from(this.querySelectorAll(".c-time-series__plot, .c-time-series__axis")).forEach((n) => n.remove());
// Series management (R16-21): multiple series via series JSON with per-series style/color/interval; falls back to single values attribute.
      let series = [];
      const sAttr = this.getAttribute("series");
      if (sAttr) { series = parseArrayAttr(this, "series", warnBadJson); }
      const remote = remoteData(this, "series");
      if (Array.isArray(remote)) series = remote;
      // Backward compat: single `values` attribute becomes one series.
      if (!series.length) {
        let values = [];
        const vAttr = this.getAttribute("values");
        if (vAttr) { values = parseArrayAttr(this, "values", warnBadJson); }
        if (values.length) {
// `style` is global inline-CSS attr; reading it as chart style clobbered CSS. Namespaced `series-style` is the door now; legacy `style` honoured only when value is exactly a style keyword.
          const legacy = (this.getAttribute("style") || "").trim().toLowerCase();
          const seriesStyle = this.getAttribute("series-style") || ((legacy === "line" || legacy === "bar") ? legacy : "bar");
          series = [{ label: "Series 1", values, style: seriesStyle, color: "var(--chart-1)" }];
        }
      }
      // Scale over numeric values AND band bounds, unwrapping {x, y} points to
      // their y (round-3 gap 11): Math.max over objects is NaN, which collapsed
      // the range and made every band/line Y() NaN. Non-finite entries are
      // skipped; the 1/0 seeds keep an all-empty series finite.
      const num = (v) => { const n = Number(v && typeof v === "object" ? v.y : v); return Number.isFinite(n) ? n : null; };
      let max = 1, min = 0;
      for (const s of series) {
        const band = s.band && typeof s.band === "object" ? s.band : (s.style === "band" ? s : null);
        const pools = [s.values, band && band.upper, band && band.lower];
        for (const pool of pools) {
          if (!Array.isArray(pool)) continue;
          for (const v of pool) { const n = num(v); if (n === null) continue; if (n > max) max = n; if (n < min) min = n; }
        }
      }
      const plot = document.createElement("div");
      plot.className = "c-time-series__plot";
      plot.setAttribute("part", "plot");
      // R31-55: grouped bars are interleaved by index, not concatenated per
      // series. The old loop appended every series-1 bar, then every series-2
      // bar (order 1:0,1:1,1:2,2:0…), so a reader saw one series' full run
      // before the next. Bars are queued per index and appended index-major.
      const barQueue = [];
      series.forEach((s, si) => {
        const values = Array.isArray(s.values) ? s.values : [];
        const style = s.style || "bar";
        // Band series (P18): {style:"band", upper:[], lower:[]} (or band:{upper,lower}) renders an area between bounds instead of two line series.
        if (style === "band" || s.band) {
          const band = s.band && typeof s.band === "object" ? s.band : s;
          const upper = Array.isArray(band.upper) ? band.upper : values;
          const lower = Array.isArray(band.lower) ? band.lower : [];
          const color = s.color || `var(--chart-${((si % 8) + 1)})`;
          const label = s.label || `Series ${si + 1}`;
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 300 120"); svg.setAttribute("preserveAspectRatio", "none");
          svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
          const range = (max - min) || 1; const n = Math.max(upper.length, lower.length, 1);
          const X = (i) => (i / Math.max(1, n - 1)) * 300; const Y = (v) => 120 - ((v - min) / range) * 120;
          const up = upper.map((v, i) => (i === 0 ? "M" : "L") + " " + X(i).toFixed(2) + "," + Y(Number(v) || 0).toFixed(2)).join(" ");
          const dn = lower.map((v, i) => "L" + X(lower.length - 1 - i).toFixed(2) + "," + Y(Number(v) || 0).toFixed(2)).join(" ");
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("class", "c-time-series__band"); path.setAttribute("data-series", String(si + 1));
          path.setAttribute("d", up + " " + dn + " Z");
          path.style.fill = color; path.style.opacity = "0.25"; path.style.stroke = "none";
          path.setAttribute("role", "img"); path.setAttribute("aria-label", label + " band");
          svg.appendChild(path); plot.appendChild(svg); return;
        }
        const color = s.color || `var(--chart-${((si % 8) + 1)})`;
        const label = s.label || `Series ${si + 1}`;
        if (style === "line") {
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 300 120");
          svg.setAttribute("preserveAspectRatio", "none");
          svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
          const range = (max - min) || 1;
          const n = values.length || 1;
          const pts = values.map((v, i) => {
            const x = (i / Math.max(1, n - 1)) * 300;
            const y = 120 - (((Number(v && typeof v === "object" ? v.y : v) || 0) - min) / range) * 120;
            return x.toFixed(2) + "," + y.toFixed(2);
          }).join(" ");
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("class", "c-time-series__line");
// R24-30: 1-based series index, matching the chart family and the [data-series="1..8"] dash rules. The old 0-based value left series 0 with no rule (solid) and shifted every other series by one.
          path.setAttribute("data-series", String(si + 1));
          path.setAttribute("d", "M " + pts.replace(/ /g, " L "));
          path.style.stroke = color;
          path.style.fill = "none";
          path.style.strokeWidth = "2";
          svg.appendChild(path);
          // point markers
          values.forEach((v, i) => {
            const x = (i / Math.max(1, n - 1)) * 300;
            const y = 120 - (((Number(v && typeof v === "object" ? v.y : v) || 0) - min) / range) * 120;
            const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            c.setAttribute("class", "c-time-series__point");
            c.setAttribute("data-series", String(si + 1));
            c.setAttribute("data-index", String(i));
            c.setAttribute("cx", x.toFixed(2));
            c.setAttribute("cy", y.toFixed(2));
            c.setAttribute("r", "3");
            c.setAttribute("tabindex", i === 0 && si === 0 ? "0" : "-1");
            c.setAttribute("role", "button");
            c.setAttribute("data-title", String(v));
            c.setAttribute("aria-label", label + ": " + String(v));
            svg.appendChild(c);
          });
          plot.appendChild(svg);
        } else {
          values.forEach((v, i) => {
            const bar = document.createElement("div");
            bar.className = "c-time-series__bar";
            bar.setAttribute("data-series", String(si + 1));
            bar.setAttribute("data-index", String(i));
            bar.style.blockSize = (((Number(v && typeof v === "object" ? v.y : v) || 0) / max) * 100) + "%";
            bar.style.background = safeColor(color);
            bar.setAttribute("data-title", String(v));
// Clickable focusable mark is a button (not image); point marks carry same role.
            bar.setAttribute("role", "button");
            bar.setAttribute("aria-label", label + ": " + String(v));
            bar.setAttribute("tabindex", i === 0 && si === 0 ? "0" : "-1");
            (barQueue[i] || (barQueue[i] = [])).push(bar);
          });
        }
      });
      // R31-55: append bars index-major (i outer, series inner) so grouped
      // series read 1:0,2:0,1:1,2:1… instead of 1:0,1:1,2:0,2:1.
      barQueue.forEach((group) => { if (group) group.forEach((bar) => plot.appendChild(bar)); });
      this.appendChild(plot);
      // R31-55: an index/time x-axis so a reader can map a bar to its x. Uses
      // the first series' x values when present, else the index.
      const firstSeries = series.find((s) => Array.isArray(s.values) && s.values.length);
      const axisLen = firstSeries ? firstSeries.values.length : 0;
      if (axisLen > 1) {
        const axis = document.createElement("div");
        axis.className = "c-time-series__axis";
        const xs = firstSeries.x;
        [0, Math.floor((axisLen - 1) / 2), axisLen - 1]
          .filter((v, i, a) => v >= 0 && a.indexOf(v) === i)
          .forEach((idx) => {
            const tick = document.createElement("span");
            tick.className = "c-time-series__tick";
            tick.textContent = (Array.isArray(xs) && xs[idx] != null) ? String(xs[idx]) : String(idx);
            axis.appendChild(tick);
          });
        this.appendChild(axis);
      }
      if (!series.length || !series.some((s) => Array.isArray(s.values) && s.values.length)) renderEmpty(this, "time-series");
// R25-03: the note is chrome (shed ≥2); an authored axis row is chrome too and sheds at marks-only (≥3). The bars/points are the marks and survive every level.
      const note = this.getAttribute("note");
      let noteEl = this.querySelector(".c-time-series__note");
      if (note && !this.shed("note", 2)) {
        if (!noteEl) { noteEl = document.createElement("div"); noteEl.className = "c-time-series__note"; this.appendChild(noteEl); }
        noteEl.textContent = note;
      } else if (noteEl) {
        noteEl.remove();
      }
      const tsAxis = this.querySelector(".c-time-series__axis");
      if (tsAxis) tsAxis.style.display = this.shed("axis", 3) ? "none" : "";
    }
    enhance() {
      if (this._wiredTimeSeries) return;
      this._wiredTimeSeries = true;
      const bars = () => Array.from(this.querySelectorAll(".c-time-series__bar"));
      const points = () => Array.from(this.querySelectorAll(".c-time-series__point"));
      this.addEventListener("click", (e) => {
        const bar = e.target && e.target.closest ? e.target.closest(".c-time-series__bar") : null;
        if (!bar || !this.contains(bar)) return;
        const seriesIdx = Number(bar.dataset.series || "0");
        const idx = Number(bar.dataset.index || "0");
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: seriesIdx, index: idx, value: bar.getAttribute("data-title") || bar.getAttribute("title") } }));
        return;
      });
      const pointClick = (e) => {
        const point = e.target && e.target.closest ? e.target.closest(".c-time-series__point") : null;
        if (!point || !this.contains(point)) return;
        const seriesIdx = Number(point.dataset.series || "0");
        const idx = Number(point.dataset.index || "0");
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: seriesIdx, index: idx, value: point.getAttribute("data-title") || point.getAttribute("title") } }));
      };
      this.addEventListener("click", pointClick);
      this.addEventListener("keydown", (e) => {
        const bar = e.target && e.target.closest ? e.target.closest(".c-time-series__bar") : null;
        const point = e.target && e.target.closest ? e.target.closest(".c-time-series__point") : null;
        const mark = bar || point;
        if (!mark || !this.contains(mark)) return;
        const all = bar ? bars() : points();
        const idx = all.indexOf(mark);
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const seriesIdx = Number(mark.dataset.series || "0");
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: seriesIdx, index: idx, value: mark.getAttribute("data-title") || mark.getAttribute("title") } }));
          return;
        }
        navKey(e, all, {
          wrap: false,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => all.forEach((b, j) => b.setAttribute("tabindex", j === i ? "0" : "-1")),
          onKey: () => {}
        });
      });
      // focus tooltip
      this.addEventListener("focusin", (e) => {
        const bar = e.target && e.target.closest ? e.target.closest(".c-time-series__bar") : null;
        if (bar && this.contains(bar)) {
          const tip = this.querySelector(".c-time-series__tooltip");
          if (tip) { tip.textContent = bar.getAttribute("data-title") || bar.getAttribute("title"); tip.removeAttribute("hidden"); if (tip.id) bar.setAttribute("aria-describedby", tip.id); }
        }
        const point = e.target && e.target.closest ? e.target.closest(".c-time-series__point") : null;
        if (point && this.contains(point)) {
          const tip = this.querySelector(".c-time-series__tooltip");
          if (tip) { tip.textContent = point.getAttribute("data-title") || point.getAttribute("title"); tip.removeAttribute("hidden"); if (tip.id) point.setAttribute("aria-describedby", tip.id); }
        }
      });
      this.addEventListener("focusout", (e) => {
        const mark = (e.target && e.target.closest ? e.target.closest(".c-time-series__bar") : null) || (e.target && e.target.closest ? e.target.closest(".c-time-series__point") : null);
        if (mark && this.contains(mark)) mark.removeAttribute("aria-describedby");
        const tip = this.querySelector(".c-time-series__tooltip");
        if (tip && !this.contains(e.relatedTarget)) tip.setAttribute("hidden", "");
      });
    }
  }
define("contour-time-series", ContourTimeSeries);
/**
 * Pivot: web component wrapper.
 * Attributes: `rows`, `columns`, `values`, `data`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourPivot extends ContourBase {
    static get observed() { return ["rows", "columns", "values", "data", "label", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "filter", "aggregate", "cache-key", "no-cache"]; }
    static get properties() { return { rows: { attribute: "rows" }, columns: { attribute: "columns" }, values: { attribute: "values" }, data: { attribute: "data" }, label: { attribute: "label" }, src: { attribute: "src" }, filter: { attribute: "filter" }, aggregate: { attribute: "aggregate" } }; }
    _aggregateFn(name) {
      const n = (name || "sum").toLowerCase();
      if (n === "avg" || n === "average" || n === "mean") return (vals) => vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : 0;
      if (n === "count") return (vals) => vals.length;
      if (n === "min") return (vals) => vals.length ? Math.min(...vals) : 0;
      if (n === "max") return (vals) => vals.length ? Math.max(...vals) : 0;
      return (vals) => vals.reduce((a,b)=>a+b,0);
    }
    // U-10: focus snapshot/restore. The pivot rebuilds its whole table (and
    // toolbar) on every render, which drops focus to <body>; capture the focused
    // cell (or the filter input) and restore it to the same place afterwards.
    _pivotCaptureFocus() {
      // The base drops the focused node before render() runs; use the last cell
      // (or the filter input) the user focused, recorded by focusin in enhance().
      if (this._pivotFocus) return this._pivotFocus;
      const el = document.activeElement;
      if (!el || !this.contains(el)) return null;
      if (el.classList && el.classList.contains("c-pivot__filter")) return { kind: "filter" };
      const cell = el.closest ? el.closest("th, td") : null;
      if (!cell || !this.contains(cell)) return null;
      const tr = cell.parentElement;
      if (!tr) return null;
      const rowHeader = tr.querySelector ? tr.querySelector("th[role='rowheader']") : null;
      return {
        kind: "cell",
        row: rowHeader ? rowHeader.textContent : (tr.dataset ? tr.dataset.row : undefined),
        col: Array.from(tr.children).indexOf(cell),
        isHeader: !!(cell.closest && cell.closest("thead")),
      };
    }
    _pivotRestoreFocus(snap) {
      if (!snap) return;
      // Deferred so it runs after the base class's generic focus preservation
      // (U-10): the pivot rebuilds its whole table, so the base would otherwise
      // land focus on whatever focusable sits at the old index.
      queueMicrotask(() => {
        if (!this.isConnected) return;
        const active = document.activeElement;
        if (active && active !== this && active !== document.body && !this.contains(active)) return;
        if (snap.kind === "filter") {
          const f = this.querySelector(".c-pivot__filter");
          if (f) { try { f.focus(); } catch (e) {} }
          return;
        }
        const table = this.querySelector("table");
        if (!table) return;
        let cell = null;
        if (snap.isHeader) {
          const hr = table.querySelector("thead tr");
          if (hr) cell = hr.children[snap.col] || null;
        } else {
          const rowHeader = snap.row != null ? Array.from(table.querySelectorAll("th[role='rowheader']")).find((th) => th.textContent === snap.row) : null;
          const tr = rowHeader ? rowHeader.parentElement : null;
          if (tr && tr.children[snap.col]) cell = tr.children[snap.col];
        }
        if (cell) {
          table.querySelectorAll('[tabindex="0"]').forEach((c) => c.setAttribute("tabindex", "-1"));
          cell.setAttribute("tabindex", "0");
          try { cell.focus(); } catch (e) {}
        }
      });
    }
    render() {
      this.classList.add("c-pivot");
      const focusSnap = this._pivotCaptureFocus();
      wireStates(this);
      loadRemote(this, ["data"]);
      if (renderStates(this, "pivot")) return;
      Array.from(this.querySelectorAll("table, .c-pivot__wrap, .c-pivot__toolbar, .c-pivot__empty")).forEach((n) => n.remove());
      let data = [];
      const dAttr = this.getAttribute("data");
      if (dAttr) { try { data = JSON.parse(dAttr); } catch (e) { warnBadJson(this, "data", e); data = []; } }
      const rows = this.getAttribute("rows") ? this.getAttribute("rows").split(",").map((s)=>s.trim()).filter(Boolean) : [];
      const cols = this.getAttribute("columns") ? this.getAttribute("columns").split(",").map((s)=>s.trim()).filter(Boolean) : [];
      const aggName = this.getAttribute("aggregate") || "sum";
      const aggFn = this._aggregateFn(aggName);
      const filterQ = (this.getAttribute("filter") || "").toLowerCase().trim();
      // Toolbar: filter input + aggregate selector.
      const toolbar = document.createElement("div");
      toolbar.className = "c-pivot__toolbar";
      toolbar.style.display = "flex";
      const filterInput = document.createElement("input");
      filterInput.type = "search";
      filterInput.className = "c-input c-pivot__filter";
      filterInput.placeholder = labelText(this, "filter", "Filter…");
      filterInput.value = this.getAttribute("filter") || "";
      filterInput.setAttribute("aria-label", labelText(this, "filter-pivot", "Filter pivot"));
      const aggSelect = document.createElement("select");
      aggSelect.className = "c-select c-pivot__aggregate";
      aggSelect.setAttribute("aria-label", labelText(this, "aggregation", "Aggregation"));
      ["sum","avg","count","min","max"].forEach((a) => {
        const opt = document.createElement("option");
        opt.value = a; opt.textContent = a;
        if (a === aggName) opt.selected = true;
        aggSelect.appendChild(opt);
      });
      toolbar.appendChild(filterInput);
      toolbar.appendChild(aggSelect);
      this.appendChild(toolbar);
      // Filter rows/cols.
      let visibleRows = rows;
      let visibleCols = cols;
      if (filterQ) {
        visibleRows = rows.filter((r) => r.toLowerCase().includes(filterQ) || data.some((d) => d.row === r && String(d.value).toLowerCase().includes(filterQ)));
        visibleCols = cols.filter((c) => c.toLowerCase().includes(filterQ) || data.some((d) => d.col === c && String(d.value).toLowerCase().includes(filterQ)));
      }
      if (!data.length && !rows.length && !cols.length) {
        renderEmpty(this, "pivot");
        return;
      }
      if (filterQ && (!visibleRows.length || !visibleCols.length)) {
        const empty = document.createElement("div");
        empty.className = "c-pivot__empty";
        empty.setAttribute("role", "status");
        empty.textContent = this.getAttribute("empty") || labelText(this, "empty", "No matching data");
        this.appendChild(empty);
        return;
      }
      // R31-59: a column-header click actually sorts the rows by that column's
      // aggregate (toggling desc/asc). The element only emitted contour:sort
      // before, so the header looked interactive and did nothing.
      if (this._pivotSort && this._pivotSort.col) {
        const sortCol = this._pivotSort.col;
        const sortDir = this._pivotSort.dir === "asc" ? 1 : -1;
        const cellAgg = (row) => aggFn(data.filter((d) => d.row === row && d.col === sortCol).map((d) => Number(d.value)).filter((n) => Number.isFinite(n)));
        visibleRows = visibleRows.slice().sort((ra, rb) => (cellAgg(ra) - cellAgg(rb)) * sortDir);
      }
      const wrap = document.createElement("div");
      wrap.className = "c-table-wrap c-pivot__wrap";
      // R36-050: the pivot wrap is a horizontal scroller; name it and make
      // it keyboard-focusable (same treatment as the data-table wrap).
      wrap.setAttribute("tabindex", "0");
      wrap.setAttribute("role", "region");
      wrap.setAttribute("aria-label", labelText(this, "pivot-table", "Pivot table data"));
      const table = document.createElement("table");
      table.className = "c-table c-pivot__table";
      table.setAttribute("role", "grid");
      // U-27: the generated table region carries an accessible name.
      table.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "pivot", "Pivot table"));
      table.setAttribute("aria-rowcount", String(visibleRows.length + 1));
      table.setAttribute("aria-colcount", String(visibleCols.length + 1));
      const thead = document.createElement("thead");
      const hr = document.createElement("tr");
      const corner = document.createElement("th");
      corner.textContent = "";
      corner.setAttribute("role", "columnheader");
      corner.setAttribute("aria-label", labelText(this, "row", "Row"));
      hr.appendChild(corner);
      let firstCellSeeded = false;
      visibleCols.forEach((c) => {
        const th = document.createElement("th");
        th.textContent = c;
        th.setAttribute("role", "columnheader");
        th.setAttribute("tabindex", firstCellSeeded ? "-1" : "0");
        firstCellSeeded = true;
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      const tbody = document.createElement("tbody");
      visibleRows.forEach((r) => {
        const tr = document.createElement("tr");
        tr.setAttribute("role", "row");
        const th = document.createElement("th");
        th.textContent = r;
        th.setAttribute("role", "rowheader");
        th.setAttribute("tabindex", firstCellSeeded ? "-1" : "0");
        firstCellSeeded = true;
        tr.appendChild(th);
        visibleCols.forEach((c) => {
          const td = document.createElement("td");
          td.setAttribute("role", "gridcell");
          td.setAttribute("tabindex", "-1");
          td.dataset.row = r;
          td.dataset.col = c;
          const cellData = data.filter((d) => d.row === r && d.col === c);
          const vals = cellData.map((d) => Number(d.value)).filter((n) => Number.isFinite(n));
          if (cellData.length && vals.length === cellData.length && vals.length) {
            const v = aggFn(vals);
            td.textContent = Number.isInteger(v) ? String(v) : v.toFixed(2);
          } else if (cellData.length) {
            td.textContent = cellData.map((d) => d.value).join(", ");
          } else {
            td.textContent = "";
          }
          if (!td.textContent.trim()) td.setAttribute("aria-label", labelText(this, "empty", "Empty"));
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      this.appendChild(wrap);
      // U-10: restore focus to the same cell (or the filter input) after rebuild.
      this._pivotRestoreFocus(focusSnap);
    }
    enhance() {
      if (this._wiredPivot) return;
      this._wiredPivot = true;
      // U-10: remember the last focused cell / filter input across a re-render.
      this.addEventListener("focusin", (e) => {
        const t = e.target;
        if (!t || !this.contains(t)) return;
        if (t.classList && t.classList.contains("c-pivot__filter")) { this._pivotFocus = { kind: "filter" }; return; }
        const cell = t.closest ? t.closest("th, td") : null;
        if (!cell || !this.contains(cell)) return;
        const tr = cell.parentElement;
        if (!tr) return;
        const rowHeader = tr.querySelector ? tr.querySelector("th[role='rowheader']") : null;
        this._pivotFocus = {
          kind: "cell",
          row: rowHeader ? rowHeader.textContent : (tr.dataset ? tr.dataset.row : undefined),
          col: Array.from(tr.children).indexOf(cell),
          isHeader: !!(cell.closest && cell.closest("thead")),
        };
      });
      this.addEventListener("click", (e) => {
        const th = e.target && e.target.closest ? e.target.closest("th") : null;
        const td = e.target && e.target.closest ? e.target.closest("td") : null;
        const filterInput = e.target && e.target.closest ? e.target.closest(".c-pivot__filter") : null;
        const aggSelect = e.target && e.target.closest ? e.target.closest(".c-pivot__aggregate") : null;
        if (filterInput) return;
        if (aggSelect) return;
        if (th && this.contains(th) && th.parentElement && th.parentElement.parentElement && th.parentElement.parentElement.tagName === "THEAD") {
          const col = th.textContent.trim();
          if (col) {
            // R31-59: sort rows by this column, toggling direction on repeat.
            const cur = this._pivotSort;
            this._pivotSort = { col, dir: cur && cur.col === col && cur.dir === "desc" ? "asc" : "desc" };
            this.requestRender();
          }
          this.dispatchEvent(new CustomEvent("contour:sort", { bubbles: true, composed: true, detail: { column: col } }));
          return;
        }
        if (td && this.contains(td)) {
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { row: td.dataset.row || "", col: td.dataset.col || "", value: td.textContent } }));
        }
      });
      this.addEventListener("input", (e) => {
        const fi = e.target && e.target.closest ? e.target.closest(".c-pivot__filter") : null;
        if (fi && this.contains(fi)) {
// setAttribute re-renders (filter in observed); extra this.render() caused double render and focus loss to body (DW-3).
          this.setAttribute("filter", fi.value);
          this.dispatchEvent(new CustomEvent("contour:filter", { bubbles: true, composed: true, detail: { query: fi.value } }));
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "pivot", filter: { filter: fi.value } } }));
        }
      });
      this.addEventListener("change", (e) => {
        const as = e.target && e.target.closest ? e.target.closest(".c-pivot__aggregate") : null;
        if (as && this.contains(as)) {
          // Same reason as the filter input: the attribute write re-renders.
          this.setAttribute("aggregate", as.value);
          this.dispatchEvent(new CustomEvent("contour:aggregate", { bubbles: true, composed: true, detail: { aggregate: as.value } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest("th, td") : null;
        if (!cell || !this.contains(cell)) return;
        const table = this.querySelector("table");
        if (!table) return;
        const rows = Array.from(table.querySelectorAll("tr"));
        const ri = rows.indexOf(cell.parentElement);
        const ci = Array.from(cell.parentElement.children).indexOf(cell);
        let target = null;
        if (e.key === "ArrowRight") target = cell.parentElement.children[ci + 1];
        else if (e.key === "ArrowLeft") target = cell.parentElement.children[ci - 1];
        else if (e.key === "ArrowDown") target = rows[ri + 1] && rows[ri + 1].children[ci];
        else if (e.key === "ArrowUp") target = rows[ri - 1] && rows[ri - 1].children[ci];
        else if (e.key === "Home") target = cell.parentElement.children[0];
        else if (e.key === "End") target = cell.parentElement.children[cell.parentElement.children.length - 1];
        if (target) { e.preventDefault(); try { target.focus(); } catch (err) {} }
      });
      // Cross-filter contract (R16-16): clear-all resets pivot filter.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("filter")) {
          this.removeAttribute("filter");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "pivot", filter: { filter: null } } }));
        }
      });
    }
  }
define("contour-pivot", ContourPivot);
/**
 * Widget State: web component wrapper.
 * Attributes: `loading`, `error`, `empty`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourWidgetState extends ContourBase {
    static get observed() { return ["loading", "error", "empty", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache", "analysis-state", "state"]; }
    static get properties() { return { loading: { attribute: "loading" }, error: { attribute: "error" }, empty: { attribute: "empty" }, retry: { attribute: "retry" }, src: { attribute: "src" }, "analysis-state": { attribute: "analysis-state" }, state: { attribute: "state" } }; }
    // U-75: a stable controlled state machine. The host sets `state` to one
    // canonical value (ready/loading/error/empty/offline/partial); when absent
    // it is derived from the load flags so a widget that only sets
    // loading/error/empty still reports one vocabulary. Reflected as
    // data-state and announced via contour:state-change on change.
    _effectiveState() {
      const explicit = (this.getAttribute("state") || "").trim();
      if (explicit) return explicit;
      if (this.hasAttribute("error")) return "error";
      if (this.hasAttribute("loading")) return "loading";
      if (this.hasAttribute("empty")) return "empty";
      const as = (this.getAttribute("analysis-state") || "").trim();
      if (as === "partial" || as === "stale") return "partial";
      return "ready";
    }
    render() {
      this.classList.add("c-widget-state");
      wireStates(this);
      loadRemote(this, []);
      const state = this._effectiveState();
      if (state) this.setAttribute("data-state", state); else this.removeAttribute("data-state");
      if (this._widgetStateKey !== state) {
        this._widgetStateKey = state;
        this.dispatchEvent(new CustomEvent("contour:state-change", { bubbles: true, composed: true, detail: { state, src: this.getAttribute("src") || "" } }));
      }
      if (renderStates(this, "widget-state")) return;
      // R34-162: reflect the shared analysis state (loading/stale/partial/
      // filtered/selected/locked/pinned) as data-analysis-state + a label so a
      // dashboard shell and assistive tech read one vocabulary, not per-widget
      // words. Rendered only in the ready branch — the load lifecycle owns the
      // loading/error/empty chrome above.
      const as = this.getAttribute("analysis-state");
      if (as) {
        const label = setAnalysisState(this, as);
        let badge = this.querySelector(".c-widget-state__analysis");
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "c-widget-state__analysis visually-hidden";
          badge.dataset.contourGenerated = "1";
          this.appendChild(badge);
        }
        badge.textContent = label;
      } else {
        // No input analysis-state: clear any reflected badge unconditionally.
        // (Reading `data-analysis-state` here made the class read an attribute
        // it does not observe, so a post-upgrade change could not re-render.)
        setAnalysisState(this, null);
        const badge = this.querySelector(".c-widget-state__analysis");
        if (badge) badge.remove();
      }
    }
    enhance() {}
  }
define("contour-widget-state", ContourWidgetState);
/**
 * Brownout: web component wrapper.
 * Attributes: `level`.
 *
 * A level indicator AND a shed surface for its light-DOM children (R25-03,
 * owner decision D2). A child hides when the level reaches its shed
 * threshold: `data-shed="N"` sets the threshold, the default is 2 (the
 * chart-family chrome threshold), and `data-essential` marks a child that
 * survives every level. The element's own indicator chrome (decorative bar,
 * "Level N" label) is never shed by this rule — the CSS hides the bar at
 * level 3. Shedding is display-only and reversible: the child's prior inline
 * display is restored when the level drops.
 */
class ContourBrownout extends ContourBase {
    static get observed() { return ["level"]; }
    static get properties() { return { level: { attribute: "level" } }; }
    render() {
      this.classList.add("c-brownout");
      const level = this.getAttribute("level") || "0";
      this.dataset.level = level;
      this.setAttribute("data-level", level);
      // Decorative bar (visual indicator of the brownout level).
      let deco = this.querySelector(".c-brownout__decorative");
      if (!deco) { deco = document.createElement("span"); deco.className = "c-brownout__decorative"; deco.setAttribute("aria-hidden", "true"); this.appendChild(deco); }
      // Label (text description of the level).
      let lbl = this.querySelector(".c-brownout__label");
      if (!lbl) { lbl = document.createElement("span"); lbl.className = "c-brownout__label"; this.appendChild(lbl); }
      lbl.textContent = labelText(this, "level", "Level") + " " + level;
      // Child shed surface. The prior inline display is remembered per node
      // so restoring never clobbers an author's own inline display value.
      const lvl = parseInt(level, 10) || 0;
      if (!this._shedDisplay) this._shedDisplay = new WeakMap();
      Array.from(this.children).forEach((child) => {
        if (child.classList.contains("c-brownout__decorative") || child.classList.contains("c-brownout__label")) return;
        const threshold = parseInt(child.getAttribute("data-shed") || "2", 10);
        const hide = !child.hasAttribute("data-essential") && Number.isFinite(threshold) && lvl >= threshold;
        if (hide) {
          if (!this._shedDisplay.has(child)) this._shedDisplay.set(child, child.style.display);
          child.style.display = "none";
        } else if (this._shedDisplay.has(child)) {
          child.style.display = this._shedDisplay.get(child);
          this._shedDisplay.delete(child);
        }
      });
    }
    enhance() {}
  }
define("contour-brownout", ContourBrownout);
/**
 * Instrument: web component wrapper.
 * Attributes: `rows`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourInstrument extends ContourBase {
    static get observed() { return ["rows", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { rows: { attribute: "rows" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-instrument");
      wireStates(this);
      loadRemote(this, "rows");
      if (renderStates(this, "instrument")) return;
      const rows = remoteData(this, "rows");
// The block's two parts are `__item` and `__value`: the label is the text the item opens with, and the value is the span inside it. There is no `__row` and no `__key` — the separators between items are CSS `::before`.
      Array.from(this.querySelectorAll(".c-instrument__item")).forEach((n) => n.remove());
      if (rows) {
        try {
          const parsed = JSON.parse(rows);
          parsed.forEach((r) => {
            const item = document.createElement("span");
            item.className = "c-instrument__item";
            item.appendChild(document.createTextNode(String(r.key || r[0] || "")));
            const val = document.createElement("span");
            val.className = "c-instrument__value";
            val.textContent = r.value || r[1] || "";
            item.appendChild(val);
            this.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        renderEmpty(this, "instrument");
      }
    }
  }
define("contour-instrument", ContourInstrument);
/**
 * Bivariate: web component wrapper.
 * Attributes: `size`, `axis-x`, `axis-y`, `colors`, `selected`.
 */
class ContourBivariate extends ContourBase {
    static get observed() { return ["size", "axis-x", "axis-y", "colors", "selected"]; }
    static get properties() { return { size: { attribute: "size" }, axisX: { attribute: "axis-x" }, axisY: { attribute: "axis-y" }, colors: { attribute: "colors" }, selected: { attribute: "selected" } }; }

    // Hooks overridden by contour-bivariate-legend:
    get _bvBlock() { return "c-bivariate"; }
    get _bvDefaultAxisX() { return "Income"; }
    get _bvDefaultAxisY() { return "Density"; }
    get _bvLiveClassName() { return `${this._bvBlock}__live`; }
    get _bvLiveInlineStyles() { return true; }
    get _bvAnnounce() { return false; }

    render() {
      this.classList.add(this._bvBlock);
      this.setAttribute("role", "group");
      // R24-36: avoid clobbering author-provided aria-label; track auto-set value
      const name = "Bivariate legend";
      const currentAria = this.getAttribute("aria-label");
      if (currentAria === null || currentAria === this._lastAutoAria) {
        this.setAttribute("aria-label", name);
        this._lastAutoAria = name;
      }
      const size = Math.min(12, Math.max(1, parseInt(this.getAttribute("size") ?? "3", 10) ?? 3));
      // R24-33: name the axes the reader actually gets.
      const axisYName = this.getAttribute("axis-y") ?? this._bvDefaultAxisY;
      const axisXName = this.getAttribute("axis-x") ?? this._bvDefaultAxisX;
      const matrix = this.ensure(`.${this._bvBlock}__matrix`, () => { const el = document.createElement("div"); el.className = `${this._bvBlock}__matrix`; return el; });
      matrix.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
      matrix.style.gridTemplateRows = `repeat(${size}, 1fr)`;
      // Slot composition: authored cells win over the generated grid.
      const authored = Array.from(matrix.children).filter((n) => n.classList && n.classList.contains(`${this._bvBlock}__cell`));
      if (!authored.length) {
        matrix.innerHTML = "";
        let colors = parseArrayAttr(this, "colors", warnBadJson);
// Default two-hue ramp (blue×red) when no colors attribute is provided, so a no-colors instance still encodes a bivariate relationship rather than rendering a uniform surface-2 matrix.
        if (!colors.length) {
          const defaultRamp = ["#e8e8e8","#b5c0da","#2a5a99","#e4acac","#b07f99","#2d3a6b","#c85a5a","#994d6e","#2a1a30"];
          colors = defaultRamp.slice(0, size * size);
        }
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const cell = document.createElement("div");
            cell.className = `${this._bvBlock}__cell`;
            cell.setAttribute("role", "button");
// R24-33: roving tabindex — one tab stop for the whole matrix, not one per cell. A 12×12 grid was 144 tab stops; ArrowRight moves focus to the next cell and rewrites the single "0" onto it.
            cell.setAttribute("tabindex", (r === 0 && c === 0) ? "0" : "-1");
// Name axes reader gets: "Density 2 of 3, Income 2 of 3". Rows count from bottom matching palette order.
            const rowFromBottom = size - r;
            cell.setAttribute("aria-label", `${axisYName} ${rowFromBottom} of ${size}, ${axisXName} ${c + 1} of ${size}`);
            // Palette runs from bottom-left (low/low) to top-right (high/high):
            // reverse the row order so the first palette row sits at the bottom.
            const srcIndex = (size - 1 - r) * size + c;
            if (colors[srcIndex]) { const cellColor = safeColor(colors[srcIndex]); if (cellColor) { cell.style.background = cellColor; cell.dataset.color = cellColor; } }
            matrix.appendChild(cell);
          }
        }
        // selected highlight
        const sel = this.getAttribute("selected");
        if (sel) {
          const parts = sel.split(",");
          const sr = parseInt(parts[0], 10);
          const sc = parseInt(parts[1], 10);
          const cells = Array.from(matrix.querySelectorAll(`.${this._bvBlock}__cell`));
          cells.forEach((cell, i) => {
            const rr = Math.floor(i / size);
            const cc = i % size;
            // matrix is row-major in DOM? cells appended row by row r then c, so index = r*size+c
            if (rr === sr && cc === sc) cell.setAttribute("data-selected", "");
            else cell.removeAttribute("data-selected");
          });
        }
        // aria-live region
        let live = this.querySelector(`.${this._bvBlock}__live`);
        if (!live) {
          live = document.createElement("div");
          live.className = this._bvLiveClassName;
          live.setAttribute("aria-live", "polite");
          if (this._bvLiveInlineStyles) {
            live.style.position = "absolute";
            live.style.width = "1px";
            live.style.height = "1px";
            live.style.overflow = "hidden";
            live.style.clip = "rect(0,0,0,0)";
          }
          this.appendChild(live);
        }
      }
      const axisX = this.getAttribute("axis-x");
      if (axisX) {
        const ax = this.ensure(`.${this._bvBlock}__axis--x`, () => { const el = document.createElement("div"); el.className = `${this._bvBlock}__axis ${this._bvBlock}__axis--x`; return el; });
        ax.textContent = axisX;
      } else {
        const ax = this.querySelector(`.${this._bvBlock}__axis--x`);
        if (ax) ax.remove();
      }
      const axisY = this.getAttribute("axis-y");
      if (axisY) {
        const ay = this.ensure(`.${this._bvBlock}__axis--y`, () => { const el = document.createElement("div"); el.className = `${this._bvBlock}__axis ${this._bvBlock}__axis--y`; return el; });
        ay.textContent = axisY;
      } else {
        const ay = this.querySelector(`.${this._bvBlock}__axis--y`);
        if (ay) ay.remove();
      }
    }
    enhance() {
      if (this._wiredBivariate) return;
      this._wiredBivariate = true;
      const selectCell = (cell) => {
        const matrix = this.querySelector(`.${this._bvBlock}__matrix`);
        const cells = Array.from(matrix ? matrix.querySelectorAll(`.${this._bvBlock}__cell`) : []);
        const idx = cells.indexOf(cell);
        if (idx < 0) return;
        const size = Math.min(12, Math.max(1, parseInt(this.getAttribute("size") || "3", 10) || 3));
        const row = Math.floor(idx / size);
        const col = idx % size;
        cells.forEach((cell, i) => {
          const rr = Math.floor(i / size);
          const cc = i % size;
          if (rr === row && cc === col) cell.setAttribute("data-selected", "");
          else cell.removeAttribute("data-selected");
        });
        if (this._bvAnnounce) {
          const live = this.querySelector(`.${this._bvBlock}__live`);
          if (live) live.textContent = cell.getAttribute("aria-label") || "";
        }
        this.dispatchEvent(new CustomEvent("contour:select", { detail: { row, col }, bubbles: true, composed: true }));
      };
      this.addEventListener("click", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(`.${this._bvBlock}__cell`) : null;
        if (cell && this.contains(cell)) selectCell(cell);
      });
// R24-33: roving arrow-key nav. Matrix renders one tabindex=0 (top-left), rest -1; ArrowRight/Down advance, ArrowLeft/Up retreat, Home/End jump corners. Without: nine cells = nine tab stops, no way between.
      this.addEventListener("keydown", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(`.${this._bvBlock}__cell`) : null;
        if (!cell || !this.contains(cell)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectCell(cell);
          return;
        }
        const matrix = this.querySelector(`.${this._bvBlock}__matrix`);
        if (!matrix) return;
        const cells = Array.from(matrix.querySelectorAll(`.${this._bvBlock}__cell`));
        const idx = cells.indexOf(cell);
        if (idx < 0) return;
        const size = Math.min(12, Math.max(1, parseInt(this.getAttribute("size") || "3", 10) || 3));
        const row = Math.floor(idx / size);
        const col = idx % size;
        let nr = row, nc = col;
        if (e.key === "ArrowRight") nc = Math.min(size - 1, col + 1);
        else if (e.key === "ArrowLeft") nc = Math.max(0, col - 1);
        else if (e.key === "ArrowDown") nr = Math.min(size - 1, row + 1);
        else if (e.key === "ArrowUp") nr = Math.max(0, row - 1);
        else if (e.key === "Home") { nr = 0; nc = 0; }
        else if (e.key === "End") { nr = size - 1; nc = size - 1; }
        else return;
        e.preventDefault();
        const next = cells[nr * size + nc];
        if (!next) return;
        cells.forEach((c, i) => c.setAttribute("tabindex", i === nr * size + nc ? "0" : "-1"));
        try { next.focus(); } catch (err) {}
      });
    }
    clear() {
      this.removeAttribute("selected");
      this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true }));
    }
  }
  define("contour-bivariate", ContourBivariate);
class ContourBivariateLegend extends ContourBivariate {
    static get observed() { return ["size", "axis-x", "axis-y", "colors", "selected"]; }
    static get properties() { return { size: { attribute: "size" }, axisX: { attribute: "axis-x" }, axisY: { attribute: "axis-y" }, colors: { attribute: "colors" }, selected: { attribute: "selected" } }; }
    get _bvBlock() { return "c-bivariate-legend"; }
    get _bvDefaultAxisX() { return "X"; }
    get _bvDefaultAxisY() { return "Y"; }
    get _bvLiveClassName() { return "visually-hidden c-bivariate-legend__live"; }
    get _bvLiveInlineStyles() { return false; }
    get _bvAnnounce() { return true; }
    clear() {
      this.removeAttribute("selected");
      const cells = Array.from(this.querySelectorAll(".c-bivariate-legend__cell"));
      cells.forEach((c) => c.removeAttribute("data-selected"));
      this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true }));
    }
  }
  define("contour-bivariate-legend", ContourBivariateLegend);
/**
 * Survey: web component wrapper.
 * Attributes: `date`, `instrument`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourSurvey extends ContourBase {
    static get observed() { return ["date", "instrument", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { date: { attribute: "date" }, instrument: { attribute: "instrument" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-survey");
      wireStates(this);
      loadRemote(this, "date");
      if (renderStates(this, "survey")) return;
      const date = remoteData(this, "date");
      Array.from(this.childNodes).forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE) { if (n.textContent.trim() === "Surveyed" || n.textContent.trim() === "·") n.remove(); }
        else if (n.classList && (n.classList.contains("c-survey__value") || n.classList.contains("c-survey__sep"))) n.remove();
      });
      const rDate = date || (this._remoteData && this._remoteData.date);
      const instrument = this.getAttribute("instrument") || (this._remoteData && this._remoteData.instrument);
      if (!rDate) {
        renderEmpty(this, "survey");
        return;
      }
      const v = document.createElement("span");
      v.className = "c-survey__value";
      v.textContent = rDate;
      this.appendChild(document.createTextNode("Surveyed "));
      this.appendChild(v);
      if (instrument) {
        const sep = document.createElement("span");
        sep.className = "c-survey__sep";
        sep.textContent = "·";
        this.appendChild(sep);
        const v2 = document.createElement("span");
        v2.className = "c-survey__value";
        v2.textContent = instrument;
        this.appendChild(v2);
      }
    }
  }
define("contour-survey", ContourSurvey);
/**
 * Threshold: web component wrapper.
 * Attributes: `label`, `norm`, `state`, `value`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourThreshold extends ContourBase {
    static get observed() { return ["label", "norm", "state", "value", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, norm: { attribute: "norm" }, state: { attribute: "state" }, value: { attribute: "value" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-threshold");
      // R24-34: the bar is a meter, not a generic bar — it exposes its value
      // against its target so a screen reader can announce "70% of target".
      if (!this.hasAttribute("role")) this.setAttribute("role", "meter");
      wireStates(this);
      loadRemote(this, "value");
      if (renderStates(this, "threshold")) return;
      const pct = (v) => { const n = Number(v); if (!Number.isFinite(n)) return String(v); return (n <= 1 ? n * 100 : n) + "%"; };
      const rValue = remoteData(this, "value") || (this._remoteData && this._remoteData.value);
      const target = this.getAttribute("norm") || (this._remoteData && this._remoteData.norm);
      const state = this.getAttribute("state") || (this._remoteData && this._remoteData.state);
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      if (!rValue && !target && !label) {
        // A meter with no value is invalid ARIA (aria-valuenow required); the
        // empty state is a status, not a meter.
        this.setAttribute("role", "status");
        renderEmpty(this, "threshold");
        return;
      }
      if (this.getAttribute("role") === "status") this.setAttribute("role", "meter");
// R24-34: publish meter value range. fill=value, target=goal (both numbers) → announces real percentage, not bare string.
// R31-57: clamp aria-valuenow into [0,100] (a value of 150 with max 100 is
// invalid ARIA and the fill was invisible), and fold the target into the
// announced value text so "150 of goal 100" is spoken, not just "150".
      const numValue = Number(rValue);
      if (Number.isFinite(numValue)) {
        const clamped = Math.min(100, Math.max(0, numValue));
        this.setAttribute("aria-valuenow", String(clamped));
        this.setAttribute("aria-valuemin", "0");
        this.setAttribute("aria-valuemax", "100");
      } else {
        this.removeAttribute("aria-valuenow");
        this.removeAttribute("aria-valuemin");
        this.removeAttribute("aria-valuemax");
      }
      const spoken = [label, Number.isFinite(numValue) ? String(numValue) : null, target ? (labelText(this, "target", "target") + " " + target) : null].filter(Boolean).join(", ");
      if (spoken) this.setAttribute("aria-valuetext", spoken);
      else this.removeAttribute("aria-valuetext");
      if (rValue) {
        const v = this.ensure(".c-threshold__fill", () => { const el = document.createElement("span"); el.className = "c-threshold__fill"; return el; });
        v.style.setProperty("--value", pct(rValue));
      } else {
        const v = this.querySelector(".c-threshold__fill");
        if (v) v.remove();
      }
      if (target) {
        const t = this.ensure(".c-threshold__target", () => { const el = document.createElement("span"); el.className = "c-threshold__target"; return el; });
        t.style.setProperty("--target", pct(target));
      } else {
        const t = this.querySelector(".c-threshold__target");
        if (t) t.remove();
      }
      if (state) this.setAttribute("data-state", state);
      else this.removeAttribute("data-state");
      if (label) this.setAttribute("aria-label", label);
    }
    enhance() {
      if (this._wiredThreshold) return;
      this._wiredThreshold = true;
      // Cross-filter contract (R16-16): clear-all resets threshold norm/target.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("norm") || this.hasAttribute("value")) {
          this.removeAttribute("norm");
          this.removeAttribute("value");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "threshold", filter: { norm: null, value: null } } }));
          this.requestRender();
        }
      });
    }
  }
define("contour-threshold", ContourThreshold);
/**
 * Metrics Full: web component wrapper.
 * Attributes: `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourMetricsFull extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-metrics");
      this.setAttribute("role", "list");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "metrics")) return;
      const items = remoteData(this, "items");
      // Drop previously generated items so re-render doesn't stack.
      Array.from(this.querySelectorAll(".c-metrics__item")).forEach((n) => n.remove());
      let parsed = null;
      if (items) { try { parsed = JSON.parse(items); } catch (e) { parsed = null; } }
      if (Array.isArray(parsed) && parsed.length) {
        parsed.forEach((it) => {
          const item = document.createElement("div");
          item.className = "c-metrics__item";
          item.setAttribute("role", "listitem");
          const v = document.createElement("div");
          v.className = "c-metrics__value";
          v.textContent = (typeof it === "object" && it !== null) ? (it.value ?? it.v ?? "") : String(it);
          const l = document.createElement("div");
          l.className = "c-metrics__label";
          l.textContent = (typeof it === "object" && it !== null) ? (it.label ?? it.l ?? "") : "";
          item.appendChild(v);
          item.appendChild(l);
          this.appendChild(item);
        });
      } else if (!items) {
        renderEmpty(this, "metrics");
      }
    }
    enhance() { wireStates(this); }
  }
  define("contour-metrics", ContourMetricsFull);

/**
 * Selection Group (R33-43): a cross-component selection coordinator. Holds the
 * current selection (`selected`, a comma-separated id list) and broadcasts it to
 * slotted `[data-selection]` children (as `data-selected`) and to the page (as
 * `contour:selection`). A child's `contour:select` is adopted and rebroadcast,
 * so a map, table, chart and KPI stay linked without a global store.
 */
class ContourSelectionGroup extends ContourBase {
    static get observed() { return ["selected", "mode"]; }
    static get properties() { return { selected: { attribute: "selected", controlled: true }, mode: { attribute: "mode" } }; }
    render() {
      this.classList.add("c-selection-group");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      const selected = (this.getAttribute("selected") || "").split(",").map((s) => s.trim()).filter(Boolean);
      for (const child of this.querySelectorAll("[data-selection]")) {
        child.setAttribute("data-selected", selected.includes(child.getAttribute("data-selection")) ? "true" : "false");
      }
    }
    enhance() {
      if (this._wiredSelGroup) return;
      this._wiredSelGroup = true;
      this.addEventListener("contour:select", (e) => {
        const detail = e.detail || {};
        const value = detail.value != null ? String(detail.value) : (detail.key != null ? String(detail.key) : "");
        // Reflect the adopted selection onto the children in place. Do NOT write
        // `selected` back to ourselves: it is an observed attribute, so the write
        // re-enters render (wc-contract). The page owns `selected`; we emit
        // `contour:selection` for it to round-trip.
        const selected = value ? [value] : [];
        for (const child of this.querySelectorAll("[data-selection]")) {
          child.setAttribute("data-selected", selected.includes(child.getAttribute("data-selection")) ? "true" : "false");
        }
        this.dispatchEvent(new CustomEvent("contour:selection", { bubbles: true, composed: true, detail: { value, mode: this.getAttribute("mode") || "single" } }));
      });
    }
  }
  define("contour-selection-group", ContourSelectionGroup);
