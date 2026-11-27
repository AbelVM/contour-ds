import { ContourBase, define, onDispose, formatValue, contourId, navKey, isRtl, cssLength , safeColor, warnBadJson, labelText } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, parseArrayAttr, stateLabel } from './states.mjs';
import { donutSlices, barRects, smoothPath, polylinePoints, contourPaths } from './svg.mjs';
import { paintDonutGlyph, paintSparklineGlyph, paintPurityRing } from './glyph.mjs';

/* R24-88: streaming buffer cap + decimation. A live stream that only ever
   pushes grows without bound — a 1 s cadence reaches 86k points in a day, and
   every render re-scales the whole series. capBuffer bounds the retained
   window: once `max` is exceeded it decimates by a whole-number stride (so the
   shape survives) and always keeps the newest point (so the live dot is the
   real last sample). The cap is a default, not a contract — a consumer that
   wants full history uses a non-streaming chart. */
const STREAM_BUFFER_MAX = 600;
const capBuffer = (arr, max = STREAM_BUFFER_MAX) => {
  if (!Array.isArray(arr) || arr.length <= max) return arr;
  const step = Math.ceil(arr.length / max);
  const out = [];
  for (let i = 0; i < arr.length; i += step) out.push(arr[i]);
  const last = arr[arr.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
};

/* R24-88 keyed mark diffing. The chart rebuilds its plot from a fresh fragment
   every render; wiping with innerHTML="" replaced every mark node on a 1-value
   edit (losing focus and re-allocating the whole subtree). patchChildren walks
   the freshly built fragment against the live children by position + tag and
   updates attributes in place, reusing the nodes that still match — the drawn
   result is identical, only node identity is preserved. A position that changed
   tag (a series switched type) is replaced; a removed tail is dropped. */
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
 * Readout: web component wrapper.
 * Attributes: `rows`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `format`, `locale`.
 */
class ContourReadout extends ContourBase {
    static get observed() { return ["rows", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "format", "locale", "unit", "precision", "cache-key", "no-cache"]; }
    static get properties() { return { rows: { attribute: "rows" }, format: { attribute: "format" }, locale: { attribute: "locale" }, precision: { attribute: "precision" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-readout");
      wireStates(this);
      loadRemote(this, "rows");
      if (renderStates(this, "readout")) return;
      const rows = remoteData(this, "rows");
      Array.from(this.querySelectorAll(".c-readout__row")).forEach((n) => n.remove());
      const authored = Array.from(this.children).filter((n) => !n.classList || !n.classList.contains("c-readout__row"));
      if (rows && !authored.length) {
        try {
          const parsed = JSON.parse(rows);
          parsed.forEach((r) => {
            const row = document.createElement("div");
            row.className = "c-readout__row";
            const key = document.createElement("span");
            key.className = "c-readout__key";
            key.textContent = r.key || r[0];
            const val = document.createElement("span");
             val.className = "c-readout__value" + (r.primary ? " c-readout__value--primary" : "") + (r.accent ? " c-readout__value--accent" : "") + (r.coord ? " c-readout__value--coord" : "");
             val.setAttribute("aria-live", "polite");
            const rawVal = r.value !== undefined ? r.value : r[1];
            const prec = r.precision !== undefined ? r.precision : this.getAttribute("precision");
            if (prec !== null && prec !== "") val.dataset.precision = String(prec);
            const displayVal = (prec !== null && prec !== "" && typeof rawVal === "number" && Number.isFinite(rawVal))
              ? rawVal.toFixed(Math.max(0, Math.min(20, Number(prec) || 0)))
              : rawVal;
            val.textContent = formatValue(displayVal, this.getAttribute("format"), this.getAttribute("locale"), (r.unit !== undefined ? r.unit : this.getAttribute("unit")));
            row.appendChild(key);
            row.appendChild(val);
            if (r.order) {
              const ord = document.createElement("span");
              ord.className = "c-readout__order";
              ord.textContent = r.order;
              row.appendChild(ord);
            }
            this.appendChild(row);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!rows && !authored.length) {
        renderEmpty(this, "readout");
      }
    }
  }
define("contour-readout", ContourReadout);
/**
 * Kpi: web component wrapper.
 * Attributes: `value`, `label`, `delta`, `direction`, `note`, `variant`, `unit`, `format`, `locale`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `thresholds`, `threshold`, `sparkline`, `polarity`.
 */
class ContourKpi extends ContourBase {
    static get observed() { return ["value", "label", "delta", "direction", "note", "variant", "unit", "format", "locale", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "thresholds", "threshold", "sparkline", "polarity", "cache-key", "no-cache"]; }
    static get properties() {
      return { value: { attribute: "value" }, label: { attribute: "label" }, delta: { attribute: "delta" }, direction: { attribute: "direction" }, note: { attribute: "note" }, variant: { attribute: "variant" }, unit: { attribute: "unit" }, format: { attribute: "format" }, locale: { attribute: "locale" }, thresholds: { attribute: "thresholds" }, threshold: { attribute: "threshold" }, sparkline: { attribute: "sparkline" }, polarity: { attribute: "polarity" } };
    }
    render() {
      this.classList.add("c-kpi");
      wireStates(this);
      loadRemote(this, ["value", "label"]);
      if (renderStates(this, "kpi")) return;
      const value = remoteData(this, "value");
      const label = remoteData(this, "label");
      const delta = this.getAttribute("delta");
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-kpi--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-kpi--" + variant);
      if (value) {
        const v = this.ensure(".c-kpi__value", () => { const el = document.createElement("div"); el.className = "c-kpi__value"; el.setAttribute("aria-live", "polite"); return el; });
        v.textContent = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"), this.getAttribute("unit"));
      } else {
        const v = this.querySelector(".c-kpi__value");
        if (v) v.remove();
      }
      if (label) {
        const h = this.ensure(".c-kpi__head", () => { const el = document.createElement("div"); el.className = "c-kpi__head"; return el; });
        let l = h.querySelector(".c-kpi__label");
        if (!l) { l = document.createElement("div"); l.className = "c-kpi__label"; h.appendChild(l); }
        l.textContent = label;
        if (h.parentNode !== this) this.insertBefore(h, this.firstChild);
      } else {
        const h = this.querySelector(".c-kpi__head");
        if (h) h.remove();
      }
       if (delta) {
         const f = this.ensure(".c-kpi__foot", () => { const el = document.createElement("div"); el.className = "c-kpi__foot"; return el; });
         const d = f.querySelector(".c-delta") || document.createElement("span");
         if (!d.parentNode) f.insertBefore(d, f.firstChild);
         const dir = this.getAttribute("direction") || "up";
         const polarity = this.getAttribute("polarity") || "neutral";
         let tone = "neutral";
         if (polarity === "good" || polarity === "up-good" || polarity === "auto") {
           tone = (dir === "up") ? "good" : (dir === "down" ? "bad" : "neutral");
         } else if (polarity === "bad" || polarity === "down-good") {
           tone = (dir === "up") ? "bad" : (dir === "down" ? "good" : "neutral");
         }
         d.className = "c-delta c-delta--" + dir + " c-delta--" + tone;
         d.textContent = delta;
       } else {
        const d = this.querySelector(".c-kpi__foot .c-delta");
        if (d) d.remove();
      }
      const note = this.getAttribute("note");
      if (note) {
        const f = this.ensure(".c-kpi__foot", () => { const el = document.createElement("div"); el.className = "c-kpi__foot"; return el; });
        const n = f.querySelector(".c-kpi__note") || (() => { const el = document.createElement("span"); el.className = "c-kpi__note"; f.appendChild(el); return el; })();
        n.textContent = note;
      } else {
        const n = this.querySelector(".c-kpi__note");
        if (n) n.remove();
      }
      const unit = this.getAttribute("unit");
      const v = this.querySelector(".c-kpi__value");
      if (v) {
        if (unit) {
          let u = v.querySelector(".c-kpi__unit");
          if (!u) { u = document.createElement("span"); u.className = "c-kpi__unit"; v.appendChild(u); }
          u.textContent = unit;
        } else {
          const u = v.querySelector(".c-kpi__unit");
          if (u) u.remove();
        }
      }
      const threshold = this.getAttribute("threshold") || this.getAttribute("thresholds");
      if (threshold) {
        const f = this.ensure(".c-kpi__foot", () => { const el = document.createElement("div"); el.className = "c-kpi__foot"; return el; });
        let badge = f.querySelector(".c-kpi__threshold-badge");
        if (!badge) { badge = document.createElement("span"); badge.className = "c-kpi__threshold-badge"; f.appendChild(badge); }
        badge.textContent = threshold;
        badge.setAttribute("part", "threshold-badge");
      } else {
        const b = this.querySelector(".c-kpi__threshold-badge");
        if (b) b.remove();
      }
      // remove orphaned foot container when no children remain
      const foot = this.querySelector(".c-kpi__foot");
      if (foot && !foot.querySelector(".c-delta, .c-kpi__note, .c-kpi__threshold-badge")) foot.remove();
      // Sparkline: draw series via contour-sparkline geometry (F-FC11).
      const spark = this.getAttribute("sparkline");
      const sparkOn = spark !== null && spark !== "" && spark !== "0" && spark.toLowerCase() !== "false";
      const oldCanvas = this.querySelector(".c-kpi__sparkline-canvas");
      if (oldCanvas) oldCanvas.remove();
      if (sparkOn) {
        let series = null;
        try { series = JSON.parse(spark); } catch (e) { series = null; }
        if (!Array.isArray(series)) series = null;
        const nums = (series || []).map((v) => Number(v)).filter((n) => Number.isFinite(n));
        if (nums.length > 1) {
          const canvas = document.createElement("canvas");
          canvas.className = "c-kpi__sparkline-canvas";
          canvas.setAttribute("part", "sparkline-canvas");
          canvas.setAttribute("aria-hidden", "true");
          this.appendChild(canvas);
          this._sparkSeries = nums;
          // Draw after layout: the canvas has no box until it is in the
          // document, and a 0-width canvas silently draws nothing.
          const draw = () => {
            if (!canvas.isConnected) return;
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            if (!w || !h) return;
            const dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            const ctx = canvas.getContext && canvas.getContext("2d");
            if (!ctx) return;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);
            const lo = Math.min.apply(null, nums);
            const hi = Math.max.apply(null, nums);
            const range = (hi - lo) || 1;
            const pad = 2;
            const x = (i) => (i / (nums.length - 1)) * (w - pad * 2) + pad;
            const y = (v) => h - pad - ((v - lo) / range) * (h - pad * 2);
            // Resolve --chart-1 through a probe element so light-dark()/var() resolve against host scheme (R25-01).
            let stroke = getComputedStyle(this).getPropertyValue("--chart-1").trim();
            if (!stroke || /^(var|light-dark)\(/.test(stroke)) {
              const probe = document.createElement("span");
              probe.style.display = "none";
              probe.style.color = stroke || "var(--chart-1, #666)";
              this.appendChild(probe);
              stroke = getComputedStyle(probe).color || "#666";
              probe.remove();
            }
            ctx.beginPath();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = stroke;
            nums.forEach((v, i) => { const px = x(i), py = y(v); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
            ctx.stroke();
          };
          // First draw on the next frame so the box has been laid out; a
          // ResizeObserver keeps it correct when the host is resized.
          if (typeof requestAnimationFrame === "function") requestAnimationFrame(draw);
          else draw();
          if (typeof ResizeObserver !== "undefined" && !this._sparkRO) {
            this._sparkRO = new ResizeObserver(() => draw());
            onDispose(this, () => { if (this._sparkRO) { this._sparkRO.disconnect(); this._sparkRO = null; } });
          }
          if (this._sparkRO) this._sparkRO.observe(canvas);
        }
      }
      if (!value && !label) {
        renderEmpty(this, "kpi");
      }
    }
  }
define("contour-kpi", ContourKpi);
/**
 * Table: web component wrapper.
 * Attributes: `columns`, `rows`, `page`, `page-size`, `sort`, `sort-dir`, `virtual`, `title`, `selected`, `empty`, `loading`, `error`, `retry`, `skeleton`, `persist`.
 *
 * Controlled selection (R25-04, the write-half of the crossfilter contract;
 * the identity half is R24-161). `selected` is a JSON array of ROW KEYS and
 * drives the checkboxes from an external store; the `selected` JS property
 * (array) is the same door and wins over the attribute while pushed.
 *
 * Keying — shared with R24-161's "key by row datum not view position":
 *   1. an object row's `id` (or `key`) field;
 *   2. the cell of a column declared `{key: true}` (stringified);
 *   3. fallback: the row datum's canonical JSON (content identity — stable
 *      across sort/filter/virtual windowing; duplicate rows share a key, so
 *      declare a key column when the data repeats).
 * Every rendered row carries its key as `data-row-key`.
 *
 * Events keep the legacy positional fields and add identity alongside:
 * `contour:select` gains `key`/`index` on a checkbox change (`rows` stays the
 * positional array), and `contour:filter-change`'s filter gains
 * `selectedKeys` next to `selectedRows`. A consumer round-trips by writing
 * `filter.selectedKeys` back to `selected`. The attribute is read only when
 * it CHANGES — the component never reflects it back (an observed attribute
 * a component writes to itself would re-enter render). Without a `selected`
 * write the table keeps its legacy positional behaviour untouched.
 */
class ContourTable extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["columns", "rows", "page", "page-size", "sort", "sort-dir", "virtual", "title", "selected", "empty", "loading", "error", "retry", "skeleton", "persist", "density", "cache-key", "lazy", "no-cache", "refresh", "src", "timeout"]; }
    static get properties() { return { columns: { attribute: "columns" }, rows: { attribute: "rows" }, page: { attribute: "page", type: Number }, pageSize: { attribute: "page-size", type: Number } }; }
    // R25-04: the property door. A push re-renders; a read returns the keys
    // actually selected (identity), whichever mode the table is in.
    get selected() { return this._selectionKeys(); }
    set selected(value) {
      this._pushedSelection = Array.isArray(value) ? value.map(String) : [];
      this.requestRender();
    }
    _rowKey(row) {
      if (row && typeof row === "object" && !Array.isArray(row)) {
        if (row.id !== undefined && row.id !== null) return String(row.id);
        if (row.key !== undefined && row.key !== null) return String(row.key);
      }
      const ki = this._keyCol;
      if (ki !== null && ki !== undefined && ki >= 0 && row && row[ki] !== undefined && row[ki] !== null) {
        const v = this._cellValue(row[ki]);
        if (v !== "") return String(v);
      }
      return JSON.stringify(row === undefined ? null : row);
    }
    _selectionKeys() {
      if (this._selectionControlled) return Array.from(this._selectedKeys || []);
      const data = this._rowData || [];
      return Array.from(this._selectedRows || []).map((i) => this._rowKey(data[i]));
    }
    // Controlled mode: the positional legacy field is DERIVED from the
    // identity state, so `rows` and `selectedKeys` can never disagree.
    _syncSelectionRows() {
      const data = this._rowData || [];
      const set = new Set();
      data.forEach((r, i) => { if (this._selectedKeys.has(this._rowKey(r))) set.add(i); });
      this._selectedRows = set;
    }
    _cellValue(cell) {
      if (cell === null || cell === undefined) return "";
      if (typeof cell === "object") return cell.value !== undefined ? cell.value : (cell.label !== undefined ? cell.label : JSON.stringify(cell));
      return cell;
    }
    // R28-13 (CD-12): resolve a row's cell for a column. Array rows are
    // positional (row[ci]); object rows are keyed by the column's key/label,
    // the same contract contour-data-grid uses — the two table siblings must
    // agree on the row shape. A positional read on an object row returned
    // undefined, so every cell painted blank.
    _cellFor(row, c, ci) {
      if (row && typeof row === "object" && !Array.isArray(row)) {
        const key = typeof c === "string" ? c : ((c && (c.key || c.label || c.title)) || "");
        if (key && row[key] !== undefined) return row[key];
        return row[ci];
      }
      return row ? row[ci] : undefined;
    }
    _compare(a, b, type) {
      const av = this._cellValue(a);
      const bv = this._cellValue(b);
      if (type === "number" || type === "numeric") {
        return (parseFloat(av) || 0) - (parseFloat(bv) || 0);
      }
      return String(av).localeCompare(String(bv), undefined, { numeric: true });
    }
    render() {
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      // An authored label names the table; "Table" is the fallback.
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Table");
      wireStates(this);
      loadRemote(this, "rows");
      if (renderStates(this, "table")) return;
      // The host is not a <table>, so it carries no table rule. The scroller the
      // reflow contract requires is a real block element inside it.
      const columns = this.getAttribute("columns");
      const rows = remoteData(this, "rows");
      // Slot composition: an authored table wins over the JSON attributes.
      const authored = Array.from(this.children).filter((n) => !n.classList || !n.classList.contains("c-table-wrap"));
      if (columns && rows && !authored.length) {
        try {
          const cols = JSON.parse(columns);
          const data = JSON.parse(rows);
          // Sync sort state from attributes on first render or external change.
          const sortAttr = this.getAttribute("sort");
          const dirAttr = this.getAttribute("sort-dir");
          if (this._sortCol === undefined || sortAttr !== this._sortAttrLast || dirAttr !== this._sortDirAttrLast) {
            this._sortAttrLast = sortAttr;
            this._sortDirAttrLast = dirAttr;
            if (sortAttr !== null) {
              const idx = Number(sortAttr);
              this._sortCol = Number.isFinite(idx) ? idx : cols.findIndex((c) => (typeof c === "object" && c && (c.label || c.title || c) === sortAttr));
              if (this._sortCol < 0) this._sortCol = null;
            } else {
              this._sortCol = null;
            }
            this._sortDir = dirAttr === "descending" || dirAttr === "desc" ? -1 : 1;
          }
          // Apply sort.
          let working = Array.isArray(data) ? data.slice() : [];
          if (this._sortCol !== null && this._sortCol !== undefined && this._sortCol >= 0 && this._sortCol < cols.length) {
            const col = this._sortCol;
            const dir = this._sortDir || 1;
            const colSpec = cols[col];
            const type = (typeof colSpec === "object" && colSpec && colSpec.sortType) ? colSpec.sortType : "text";
            // R28-37 (CD-12 residue): resolve the sort cell by column key for
            // object rows, exactly like the render path (_cellFor) — the
            // positional a[col] read undefined on every object row, so the
            // comparator saw equal keys and the sort was a no-op.
            working.sort((a, b) => this._compare(this._cellFor(a, colSpec, col), this._cellFor(b, colSpec, col), type) * dir);
          }
          // Column filters (F-09): narrow `working` by each active filter.
          if (!this._filters) this._filters = {};
          const activeFilters = Object.keys(this._filters).filter((k) => this._filters[k]);
          if (activeFilters.length) {
            working = working.filter((row) => activeFilters.every((k) => {
              const ci = Number(k);
              const q = String(this._filters[ci] || "").toLowerCase();
              if (!q) return true;
              // R28-37: key-resolved cell for object rows (the positional
              // row[ci] read undefined, so every object row filtered out).
              return String(this._cellValue(this._cellFor(row, cols[ci], ci))).toLowerCase().includes(q);
            }));
          }
          // Pagination.
          const pageSizeRaw = this.getAttribute("page-size");
          const pageSize = pageSizeRaw !== null ? parseInt(pageSizeRaw, 10) : NaN;
          const usePaging = Number.isFinite(pageSize) && pageSize > 0;
          // Sync internal page state with external attribute changes.
          let pageAttr = this.getAttribute("page");
          if (this.getAttribute("persist") && this.id) {
            const mode = this.getAttribute("persist");
            let stored = null;
            if (mode === "storage") { try { stored = localStorage.getItem("contour-table:" + this.id); } catch (e) {} }
            else if (mode === "url") { try { stored = new URLSearchParams(window.location.search).get("c-table-" + this.id); } catch (e) {} }
            if (stored !== null) pageAttr = stored;
          }
          if (this._pageInternal) {
            this._pageInternal = false;
            this._pageAttrLast = pageAttr;
          } else if (pageAttr !== this._pageAttrLast) {
            this._page = null;
            this._pageAttrLast = pageAttr;
          }
          let page = this._page !== null ? this._page : (parseInt(pageAttr || "1", 10));
          if (!Number.isFinite(page) || page < 1) page = 1;
          let totalPages = 1;
          let pageData = working;
          if (usePaging) {
            totalPages = Math.max(1, Math.ceil(working.length / pageSize));
            if (page > totalPages) page = totalPages;
            const start = (page - 1) * pageSize;
            pageData = working.slice(start, start + pageSize);
          }
          this._page = page;
          this._totalPages = totalPages;
          this._pageSize = pageSize;
          // Keep the row objects in memory instead of serializing each one into
          // a data-row attribute: the JSON duplicated the data the component
          // already holds and bloated every row.
          this._rowData = pageData;
          // R25-04: controlled selection input. The key column is resolved
          // from the column specs; the `selected` attribute is parsed only
          // when it changes (internal changes emit events for the store to
          // write back — reflecting the attribute here would re-enter render).
          this._keyCol = cols.findIndex((c) => typeof c === "object" && c !== null && c.key === true);
          this._selectedRows = this._selectedRows || new Set();
          this._selectedKeys = this._selectedKeys || new Set();
          const selAttr = this.getAttribute("selected");
          if (selAttr !== this._selectedAttrLast) {
            this._selectedAttrLast = selAttr;
            if (selAttr !== null) {
              try {
                const p = JSON.parse(selAttr);
                if (Array.isArray(p)) { this._selectedKeys = new Set(p.map(String)); this._selectionControlled = true; }
                else warnBadJson(this, "selected", new Error("not an array"));
              } catch (e) { warnBadJson(this, "selected", e); }
            } else if (this._pushedSelection === undefined) {
              this._selectionControlled = false;
            }
          }
          if (this._pushedSelection !== undefined) {
            this._selectedKeys = new Set(this._pushedSelection);
            this._selectionControlled = true;
          }
          if (this._selectionControlled) this._syncSelectionRows();

          // The scroller must survive a re-render. Created through ensure() it
          // was an ordinary generated node, so the base class dropped and
          // rebuilt it on every render — including the render a scroll frame
          // triggers. The replacement then had scrollTop 0, so the virtual
          // window recomputed from the top and the table snapped back to row 0
          // on the first wheel tick (DW-5). keepNode() leaves it alive; its
          // scroll offset is carried by the element instead of by a snapshot.
          const wrap = this._virtualWrap || this.keepNode(
            this.ensure(".c-table-wrap", () => {
              const el = document.createElement("div");
              el.className = "c-table-wrap";
              // R24-04: scroller wrapper needs to be focusable and labelled
              // so keyboard users can scroll it and screen readers announce it.
              el.setAttribute("tabindex", "0");
              el.setAttribute("role", "region");
              el.setAttribute("aria-label", "Table data");
              return el;
            })
          );
          this._virtualWrap = wrap;
          // Reuse the existing table when columns are unchanged, rebuilding
          // only the body. This avoids O(n) DOM churn on row-only updates.
          const colsKey = JSON.stringify(cols);
          const table = (wrap.querySelector("table.c-table") && this._tableCols === colsKey)
            ? wrap.querySelector("table.c-table")
            : (() => {
                const t = document.createElement("table");
                t.className = "c-table";
                // A table needs a caption: the host's region label is outside the
                // table, so a reader who enters it hears column headers with no
                // statement of what the table is. Visually hidden keeps the block
                // layout unchanged.
                const captionEl = document.createElement("caption");
                captionEl.className = "visually-hidden";
                captionEl.textContent = this.getAttribute("title") || this.getAttribute("aria-label") || "Table";
                t.appendChild(captionEl);
                const thead = document.createElement("thead");
                const tr = document.createElement("tr");
                cols.forEach((c, i) => {
                  const colLabel = typeof c === "string" ? c : (c.label || c.title || c);
                  const th = document.createElement("th");
                  const sortable = (typeof c === "object" && c !== null && c.sort);
                  const isSelect = (typeof c === "object" && c !== null && c.select);
                  const isFilter = (typeof c === "object" && c !== null && c.filter);
                  if (isFilter) {
                     th.className = th.className.trim();
                    const inp = document.createElement("input");
                    inp.type = "search";
                    inp.className = "c-table__filter-input";
                    inp.placeholder = colLabel;
                    // A placeholder is not a label: a reader who tabs into the
                    // filter hears "edit text" with no column name. Name it.
                    inp.setAttribute("aria-label", "Filter " + colLabel);
                    inp.dataset.filterIndex = String(i);
                    if (this._filters && this._filters[i]) inp.value = this._filters[i];
                    th.appendChild(inp);
                  } else if (isSelect) {
                    th.className = (th.className + " c-table__select").trim();
                    const cb = document.createElement("input");
                    cb.type = "checkbox";
                    cb.className = "c-table__select-all";
                    cb.setAttribute("aria-label", "Select all rows");
                    // Stable identity for the base class's control-state
                    // restoration, so it never index-matches onto a row box.
                    cb.dataset.contourPreserveKey = "select-all";
                    th.appendChild(cb);
                  } else if (sortable) {
                    th.setAttribute("aria-sort", (this._sortCol === i)
                      ? (this._sortDir === -1 ? "descending" : "ascending")
                      : "none");
                    const wrapEl = document.createElement("span");
                    wrapEl.className = "c-table__sort";
                    wrapEl.textContent = colLabel;
                    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                    svg.setAttribute("aria-hidden", "true");
                    svg.innerHTML = '<use href="#i-chevron-down" />';
                    wrapEl.appendChild(svg);
                    th.appendChild(wrapEl);
                  } else if (typeof c === "object" && c !== null && c.pinned) {
                    th.className = "c-table__pinned";
                    th.textContent = colLabel;
                  } else {
                    th.textContent = colLabel;
                  }
                  if (sortable) {
                    th.setAttribute("tabindex", "0");
                    th.setAttribute("role", "columnheader");
                    th.dataset.sortIndex = String(i);
                  }
                  tr.appendChild(th);
                });
                thead.appendChild(tr);
                t.appendChild(thead);
                t.appendChild(document.createElement("tbody"));
                return t;
              })();
          this._tableCols = colsKey;
          // Keep sort indicators in sync even when the table element is reused.
          cols.forEach((c, i) => {
            if (typeof c === "object" && c !== null && c.sort) {
              const th = table.querySelector("thead tr th:nth-child(" + (i + 1) + ")");
              if (th) th.setAttribute("aria-sort", (this._sortCol === i) ? (this._sortDir === -1 ? "descending" : "ascending") : "none");
            }
          });
          const tbody = table.querySelector("tbody");
          // Clearing the body clamps the scroller's scrollTop to 0 (the content
          // is momentarily gone), so the virtual window would recompute from
          // the top on the next scroll frame and the table would snap back to
          // row 0 (DW-5). Carry the offset across the rebuild and restore it
          // once the new rows are in. The scroll handler records what the
          // reader asked for, because by the time render() runs the element may
          // already have been clamped by the previous rebuild.
          const wrapScrollTop = this._tablePendingScrollTop != null ? this._tablePendingScrollTop : wrap.scrollTop;
          this._tablePendingScrollTop = null;
          tbody.innerHTML = "";
          const useVirtual = this.hasAttribute("virtual") && !usePaging && pageData.length > 100;
          // One fallback, matching ui.mjs: the two used to disagree (36 vs 32),
          // so a table and a data grid on the same page computed different
          // windows from the same token.
          const rowHeight = this._measuredRowHeight || cssLength("--data-grid-row-height", 32);
          const windowSize = 30;
          const overscan = 10;
          let windowStart = 0;
          let visibleData = pageData;
          if (useVirtual) {
            const maxStart = Math.max(0, pageData.length - windowSize);
            // Compute from wrapScrollTop, not wrap.scrollTop: clearing the body
            // above already clamped the live scrollTop to 0, so reading it here
            // would always yield windowStart 0 and the table would snap back to
            // the first row on every scroll frame (DW-5).
            windowStart = Math.min(maxStart, Math.max(0, Math.floor(wrapScrollTop / rowHeight) - overscan));
            visibleData = pageData.slice(windowStart, windowStart + windowSize + overscan * 2);
            table.setAttribute("aria-rowcount", String(pageData.length + 1));
            // Record which window is on screen so the scroll handler can tell a
            // scroll that moves the window from one that does not.
            this._tableWindowStart = windowStart;
          } else {
            table.removeAttribute("aria-rowcount");
          }
          const addSpacer = (height) => {
            const tr = document.createElement("tr");
            tr.setAttribute("aria-hidden", "true");
            const td = document.createElement("td");
            td.colSpan = cols.length;
            td.style.blockSize = `${height}px`;
            td.style.padding = "0";
            tr.appendChild(td);
            tbody.appendChild(tr);
          };
          if (useVirtual) addSpacer(windowStart * rowHeight);
          if (visibleData.length === 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = cols.length;
            td.textContent = this.getAttribute("empty") || "No data";
            td.style.textAlign = "center";
            td.style.color = "var(--color-text-muted)";
            tr.appendChild(td);
            tbody.appendChild(tr);
          } else {
            visibleData.forEach((row, ri) => {
              const tr = document.createElement("tr");
              tr.dataset.rowIndex = String(windowStart + ri);
              // R25-04: the datum key rides the row so handlers and consumers
              // can address identity, not view position.
              const rowKey = this._rowKey(row);
              tr.dataset.rowKey = rowKey;
              // One tab stop per grid, not one per row: every row is -1 and the
              // arrow keys move a roving tabindex. A 1,000-row table was 1,000
              // tab stops before this.
              tr.setAttribute("tabindex", "-1");
              cols.forEach((c, ci) => {
                const isSelect = (typeof c === "object" && c !== null && c.select);
                const td = document.createElement("td");
                if (isSelect) {
                  const cb = document.createElement("input");
                  cb.type = "checkbox";
                  cb.className = "c-table__row-select";
                  cb.dataset.rowIndex = String(windowStart + ri);
                  // The base class preserves form-control state across a
                  // re-render; UNKEYED checkboxes restore by position, which
                  // would paint the pre-sort checked positions onto the new
                  // row order (and a virtual window's onto different rows).
                  // The preserve key makes that restoration identity-based:
                  // a row's checked state follows its datum, and a row newly
                  // scrolled into the window keeps the state render gave it.
                  cb.dataset.contourPreserveKey = rowKey;
                  // Controlled mode checks by KEY (survives sort/filter/window
                  // moves); legacy mode keeps the positional contract. The
                  // checkbox's checked state is the ARIA reflection — a plain
                  // <table> row must not carry aria-selected (grid-only state).
                  if (this._selectionControlled) {
                    if (this._selectedKeys.has(rowKey)) cb.checked = true;
                  } else if (this._selectedRows && this._selectedRows.has(windowStart + ri)) {
                    cb.checked = true;
                  }
                  td.appendChild(cb);
                } else {
                  td.textContent = this._cellValue(this._cellFor(row, c, ci));
                }
                tr.appendChild(td);
              });
              tbody.appendChild(tr);
            });
          }
          if (useVirtual) addSpacer(Math.max(0, pageData.length - windowStart - visibleData.length) * rowHeight);
          // Keep exactly one row in the tab order: the first rendered row when
          // none is active yet, so the grid is a single tab stop.
          if (!tbody.querySelector('tr[tabindex="0"]')) {
            const first = tbody.querySelector("tr[data-row-index]");
            if (first) first.setAttribute("tabindex", "0");
          }
          // Measure a real row so the virtual window uses the rendered height,
          // not a guess: the old fixed 36px disagreed with the measured 64.1px,
          // so the spacers and the scroll math were both wrong.
          if (!this._measuredRowHeight && !this._measuringRow) {
            const firstRow = tbody.querySelector("tr[data-row-index]");
            const h = firstRow ? firstRow.getBoundingClientRect().height : 0;
            if (h > 0) {
              this._measuredRowHeight = h;
              if (Math.abs(h - rowHeight) > 1) {
                this._measuringRow = true;
                requestAnimationFrame(() => { this._measuringRow = false; this.render(); });
              }
            }
          }
          if (table.parentNode !== wrap) {
            // Clear the contents, not the scroller: innerHTML = "" on the wrap
            // would also reset its scrollTop, which is the offset the virtual
            // window is computed from.
            while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
            wrap.appendChild(table);
          }
          if (wrap.parentNode !== this) this.appendChild(wrap);
          // Restore the scroll offset the body rebuild clamped away. Doing it
          // here, before the browser has painted the empty body, is what keeps
          // the virtual window anchored to the row the reader is looking at.
          if (useVirtual && wrapScrollTop > 0 && wrap.scrollTop !== wrapScrollTop) {
            // The scroll event this assignment emits is asynchronous — it fires
            // after this task, by which time a try/finally flag has already
            // been cleared. A timestamp is what survives the gap: the handler
            // below ignores any scroll that arrives within a frame of a
            // restore, because that scroll is the restore, not the reader.
            this._tableScrollRestoredAt = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
            wrap.scrollTop = wrapScrollTop;
          }
          // Optional fixed-row DOM windowing for large datasets. Opt-in via `virtual`.
          if (this.hasAttribute("virtual")) {
            wrap.style.maxHeight = wrap.style.maxHeight || "24rem";
            wrap.style.overflow = "auto";
            // content-visibility: auto on the wrap collapses its scrollHeight to
            // the contain-intrinsic-size placeholder (300px), so a virtual
            // scroller has nothing to scroll through and the window never
            // advances (DW-5). The wrap is the scroll target here, so it must
            // render its contents; the windowing already keeps the DOM small.
            wrap.style.contentVisibility = "visible";
            table.classList.add("c-table--virtual");
          } else {
            wrap.style.maxHeight = "";
            wrap.style.overflow = "";
            wrap.style.contentVisibility = "";
            table.classList.remove("c-table--virtual");
          }
          // Pagination footer.
          if (usePaging) {
            const footer = this.ensure(".c-table__pagination", () => { const el = document.createElement("div"); el.className = "c-table__pagination"; return el; });
            footer.innerHTML = "";
            const prev = document.createElement("button");
            prev.className = "c-btn c-btn--ghost c-btn--sm";
            prev.type = "button";
            prev.textContent = labelText(this, "prev", "Previous");
            prev.disabled = page <= 1;
            prev.dataset.action = "prev";
            const info = document.createElement("span");
            info.textContent = `${labelText(this, "page", "Page")} ${page} ${labelText(this, "of", "of")} ${totalPages}`;
            const next = document.createElement("button");
            next.className = "c-btn c-btn--ghost c-btn--sm";
            next.type = "button";
            next.textContent = labelText(this, "next", "Next");
            next.disabled = page >= totalPages;
            next.dataset.action = "next";
            footer.appendChild(prev);
            footer.appendChild(info);
            footer.appendChild(next);
          } else {
            const footer = this.querySelector(".c-table__pagination");
            if (footer) footer.remove();
          }
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!rows && !authored.length) {
        renderEmpty(this, "table");
      }
    }
    // R25-04: re-assert the selection AFTER the base's form-control restore.
    // That restore preserves user-typed state across a re-render and runs
    // after render(); for a CONTROLLED selection the store-driven state is
    // the truth, so the rendered checks are re-applied here — enhance() runs
    // last on both the connect and the re-render path. Idempotent and
    // window-sized; the select-all box keeps the base's own restoration.
    _applySelectionToDom() {
      this.querySelectorAll(".c-table__row-select").forEach((cb) => {
        const idx = Number(cb.dataset.rowIndex);
        if (!Number.isFinite(idx)) return;
        const row = this._rowData ? this._rowData[idx] : undefined;
        const checked = this._selectionControlled
          ? this._selectedKeys.has(this._rowKey(row))
          : !!(this._selectedRows && this._selectedRows.has(idx));
        if (cb.checked !== checked) cb.checked = checked;
      });
    }
    enhance() {
      this._applySelectionToDom();
      if (this._wiredTable) return;
      this._wiredTable = true;
      const handleSort = (th) => {
        const idx = Number(th.dataset.sortIndex);
        if (!Number.isFinite(idx)) return;
        if (this._sortCol === idx) {
          this._sortDir = (this._sortDir === 1) ? -1 : 1;
        } else {
          this._sortCol = idx;
          this._sortDir = 1;
        }
        this.dispatchEvent(new CustomEvent("contour:sort", { bubbles: true, composed: true, detail: { column: idx, direction: this._sortDir === 1 ? "ascending" : "descending" } }));
        this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { sort: idx, sortDir: this._sortDir === 1 ? "ascending" : "descending" } } }));
        this.requestRender();
      };
      this.addEventListener("click", (e) => {
        const retryBtn = e.target && e.target.closest ? e.target.closest('button[data-action="retry"]') : null;
        if (retryBtn && this.contains(retryBtn)) {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:retry", { detail: { src: this.getAttribute("src") }, bubbles: true, composed: true }));
          return;
        }
        const th = e.target && e.target.closest ? e.target.closest("th[aria-sort]") : null;
        if (th && this.contains(th)) {
          e.preventDefault();
          handleSort(th);
          return;
        }
          const btn = e.target && e.target.closest ? e.target.closest(".c-table__pagination button") : null;
        if (btn && this.contains(btn)) {
          e.preventDefault();
          const action = btn.dataset.action;
          let page = this._page !== null ? this._page : (parseInt(this.getAttribute("page") || "1", 10));
          if (!Number.isFinite(page) || page < 1) page = 1;
          if (action === "prev" && page > 1) page -= 1;
          if (action === "next") page += 1;
            this._page = page;
            this._pageAttrLast = String(page);
            // Reflect the page on the host so consumers can key off the attribute
            // (D-04). Marked internal so the resulting render preserves _page
            // instead of nulling it (B3-01).
            this._pageInternal = true;
            this.setAttribute("page", String(page));
            this.dispatchEvent(new CustomEvent("contour:page", { bubbles: true, composed: true, detail: { page } }));
            this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { page } } }));
          const persist = this.getAttribute("persist");
          if (persist === "storage" && this.id) { try { localStorage.setItem("contour-table:" + this.id, String(page)); } catch (e) {} }
          else if (persist === "url" && this.id) { try { const url = new URL(window.location.href); url.searchParams.set("c-table-" + this.id, String(page)); window.history.replaceState(null, "", url.toString()); } catch (e) {} }
       }
       });
       this.addEventListener("keydown", (e) => {
         if (e.key !== "Enter" && e.key !== " ") return;
        const th = e.target && e.target.closest ? e.target.closest("th[aria-sort]") : null;
        if (th && this.contains(th)) {
          e.preventDefault();
          handleSort(th);
        }
      });
      // Column filter (F-09): re-render on filter input change.
      this.addEventListener("input", (e) => {
        const inp = e.target && e.target.closest ? e.target.closest(".c-table__filter-input") : null;
        if (!inp || !this.contains(inp)) return;
        const idx = Number(inp.dataset.filterIndex);
        if (!Number.isFinite(idx)) return;
        if (!this._filters) this._filters = {};
        this._filters[idx] = inp.value;
        this.requestRender();
        this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { column: idx, value: inp.value } } }));
      });
      this.addEventListener("scroll", (e) => {
        if (!this.hasAttribute("virtual") || !e.target || !e.target.classList || !e.target.classList.contains("c-table-wrap")) return;
        // Only re-render when the computed window would actually move. The
        // scroller emits a scroll event for every pixel of a wheel tick, and
        // rebuilding 50 rows per event is both wasteful and — because the
        // rebuild itself emits scroll — a feedback loop. The window is a
        // function of scrollTop / rowHeight, so compare that index instead.
        const wrap = e.target;
        const rowHeight = this._measuredRowHeight || cssLength("--data-grid-row-height", 32);
        const maxStart = Math.max(0, (this._rowData ? this._rowData.length : 0) - 30);
        const start = Math.min(maxStart, Math.max(0, Math.floor(wrap.scrollTop / rowHeight) - 10));
        if (this._tableWindowStart === start) return;
        if (this._tableVirtualRaf) return;
        // Remember the offset the reader asked for. The render that follows
        // clears the body, which clamps scrollTop to 0 before the render can
        // read it — so the value has to be carried here, not read there.
        this._tablePendingScrollTop = wrap.scrollTop;
        const run = () => { this._tableVirtualRaf = 0; this.requestRender(); };
        this._tableVirtualRaf = typeof requestAnimationFrame === "function" ? requestAnimationFrame(run) : setTimeout(run, 16);
      }, true);
      // A pending virtual-scroll frame must not outlive its host: the callback
      // calls requestRender() on a detached element. Cancel whichever handle
      // the environment produced (rAF id or setTimeout id).
      onDispose(this, () => {
        if (this._tableVirtualRaf) {
          if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(this._tableVirtualRaf);
          else clearTimeout(this._tableVirtualRaf);
          this._tableVirtualRaf = 0;
        }
      });
      // Row selection (F-09): track checked rows and emit contour:select.
      // R25-04: in controlled mode the KEY set is the source of truth and the
      // positional set is derived; in legacy mode the positional set stays the
      // source of truth and keys are derived for the additive event fields.
      this._selectedRows = this._selectedRows || new Set();
      this.addEventListener("change", (e) => {
        const cb = e.target && e.target.closest ? e.target.closest(".c-table__row-select") : null;
        if (cb && this.contains(cb)) {
          const idx = Number(cb.dataset.rowIndex);
          if (!Number.isFinite(idx)) return;
          const key = this._rowKey(this._rowData ? this._rowData[idx] : undefined);
          if (this._selectionControlled) {
            if (cb.checked) this._selectedKeys.add(key); else this._selectedKeys.delete(key);
            this._syncSelectionRows();
          } else {
            if (cb.checked) this._selectedRows.add(idx); else this._selectedRows.delete(idx);
          }
          const rows = Array.from(this._selectedRows);
          const keys = this._selectionKeys();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { rows, key, index: idx } }));
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { selectedRows: rows, selectedKeys: keys } } }));
          return;
        }
        const all = e.target && e.target.closest ? e.target.closest(".c-table__select-all") : null;
        if (all && this.contains(all)) {
          const cbs = Array.from(this.querySelectorAll(".c-table__row-select"));
          cbs.forEach((c) => { c.checked = all.checked; });
          if (this._selectionControlled) {
            // Select-all's scope stays the RENDERED rows (R24-161 owns the
            // scope question); controlled mode adds/removes their keys and
            // keeps selections outside the current window.
            cbs.forEach((c) => {
              const i = Number(c.dataset.rowIndex);
              const k = this._rowKey(this._rowData ? this._rowData[i] : undefined);
              if (all.checked) this._selectedKeys.add(k); else this._selectedKeys.delete(k);
            });
            this._syncSelectionRows();
          } else {
            this._selectedRows = new Set(all.checked ? cbs.map((c) => Number(c.dataset.rowIndex)) : []);
          }
          const rows = Array.from(this._selectedRows);
          const keys = this._selectionKeys();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { rows } }));
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { selectedRows: rows, selectedKeys: keys } } }));
        }
      });
      // Map-linked table (CARTO-inspired): emit contour:hover on row hover so a
      // consumer can highlight/zoom the corresponding feature on the map.
      // Contour stays engine-agnostic: it only announces the row.
      this.addEventListener("mouseover", (e) => {
        const tr = e.target && e.target.closest ? e.target.closest("tbody tr") : null;
        if (!tr || !this.contains(tr)) return;
        const idx = Number(tr.dataset.rowIndex);
        if (!Number.isFinite(idx)) return;
        if (this._hoveredRow === idx) return;
        this._hoveredRow = idx;
        this.dispatchEvent(new CustomEvent("contour:hover", { bubbles: true, composed: true, detail: { row: idx } }));
      });
      this.addEventListener("mouseout", (e) => {
        const tr = e.target && e.target.closest ? e.target.closest("tbody tr") : null;
        if (!tr || !this.contains(tr)) return;
        const related = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest("tbody tr") : null;
        if (related === tr) return;
        this._hoveredRow = null;
        this.dispatchEvent(new CustomEvent("contour:leave", { bubbles: true, composed: true, detail: {} }));
      });
      // Map-linked table (R16-17): click-to-zoom on a row emits contour:zoom so
      // a map consumer can zoom to the corresponding feature. Contour stays
      // engine-agnostic: it only announces the row index and data.
      this.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest("input, button, select, textarea, a[href], label")) return;
        const tr = e.target && e.target.closest ? e.target.closest("tbody tr") : null;
        if (!tr || !this.contains(tr)) return;
        const rawIdx = tr.dataset.rowIndex !== undefined ? tr.dataset.rowIndex : tr.dataset.row;
        const idx = Number(rawIdx);
        if (!Number.isFinite(idx)) return;
        const rowData = (this._rowData && this._rowData[idx]) || null;
        this.dispatchEvent(new CustomEvent("contour:zoom", { bubbles: true, composed: true, detail: { row: idx, index: idx, data: rowData } }));
      });
      this.addEventListener("keydown", (e) => {
        const tr = e.target && e.target.closest ? e.target.closest("tbody tr") : null;
        if (!tr || !this.contains(tr)) return;
        const idx = Number(tr.dataset.rowIndex);
        if (!Number.isFinite(idx)) return;
        // Roving tabindex: arrows move the single tab stop, Home/End jump.
        if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
          const rows = Array.from(this.querySelectorAll("tbody tr[data-row-index]"));
          const at = rows.indexOf(tr);
          let next = at;
          if (e.key === "ArrowDown") next = Math.min(rows.length - 1, at + 1);
          else if (e.key === "ArrowUp") next = Math.max(0, at - 1);
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = rows.length - 1;
          if (next !== at && rows[next]) {
            e.preventDefault();
            rows.forEach((r) => r.setAttribute("tabindex", "-1"));
            rows[next].setAttribute("tabindex", "0");
            try { rows[next].focus(); } catch (err) {}
          }
          return;
        }
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true, detail: { row: idx } }));
      });
      // Cross-filter contract (R16-16): clear-all resets table sort/page/filter/selection state.
      this.addEventListener("contour:clear-all", () => {
        let changed = false;
        if (this.hasAttribute("sort")) { this.removeAttribute("sort"); changed = true; }
        if (this.hasAttribute("sort-dir")) { this.removeAttribute("sort-dir"); changed = true; }
        if (this._sortCol !== null && this._sortCol !== undefined) { this._sortCol = null; this._sortDir = 1; changed = true; }
        if (this.hasAttribute("page")) { this.removeAttribute("page"); changed = true; }
        if (this._filters && Object.keys(this._filters).length) {
          this._filters = {};
          this.querySelectorAll(".c-table__filter-input").forEach((inp) => { inp.value = ""; });
          changed = true;
        }
        if (this._selectedRows && this._selectedRows.size) { this._selectedRows.clear(); changed = true; }
        if (!this._selectionControlled && this._selectedKeys && this._selectedKeys.size) { this._selectedKeys.clear(); changed = true; }
        if (changed) {
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { sort: null, sortDir: null, page: null, filters: null } } }));
          this.requestRender();
        }
      });
    }
  }
  define("contour-table", ContourTable);
class ContourDataTable extends ContourTable {
    render() {
      super.render();
      this.classList.add("c-data-table");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Data table");
    }
  }
  define("contour-data-table", ContourDataTable);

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
  return out;
};

/**
 * Chart: web component wrapper.
 * Attributes: `series`, `axis`, `color`, `label`, `legend`, `brownout`, `brownout-level`, `empty`, `loading`, `error`, `retry`, `skeleton`, `zoomable`, `data-table`, `brush`, `brush-min`, `brush-max`, `brush-start`, `brush-end`.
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
  static get observed() { return ["series", "axis", "color", "label", "legend", "brownout", "brownout-level", "empty", "loading", "error", "retry", "skeleton", "zoomable", "data-table", "brush", "brush-min", "brush-max", "brush-start", "brush-end", "note", "bucket-count", "limit-values", "title", "cache-key", "dir", "src"]; }
  static get properties() { return { series: { attribute: "series" }, axis: { attribute: "axis" }, color: { attribute: "color" }, label: { attribute: "label" }, legend: { attribute: "legend" }, zoomable: { attribute: "zoomable", type: Boolean }, brush: { attribute: "brush", type: Boolean }, note: { attribute: "note" }, "bucket-count": { attribute: "bucket-count" }, "limit-values": { attribute: "limit-values" } }; }
  // Bindable histogram contract (R18-68). A histogram consumer drives a widget
  // by assigning `bins` / `backgroundData` and reading `range`; libreship's
  // `bindHistogram` is the one this was written against, and it writes those
  // three as JS properties, not attributes. These accessors are the widget's
  // side of that contract: a push re-renders, and a read returns the bins
  // actually drawn rather than the last thing someone assigned.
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
  // `range` is a JS property, not an attribute write: the chart observes
  // brush/brush-start/brush-end, so a setter that called `setAttribute` on
  // itself would fire the callback that renders it (wc-contract's re-entrancy
  // rule). The override is consumed by render() and never reflected back into
  // attributes, which stay the author's.
  _showsBrush() {
    return this.hasAttribute("brush") || this._rangeOverride !== undefined;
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
          // R25-13: the top-level shape (`label`/`title`/`name`) names the
          // chart; a per-axis `x.label` is the category axis's own title and
          // is the next fallback. `y.label` titles the value axis and is
          // rendered by _renderValueAxis, not here.
          const x = parsed.x;
          return parsed.label || parsed.title || parsed.name
            || (x && typeof x === "object" && (x.label || x.title || x.name)) || "";
        }
        return String(parsed);
      } catch (e) { return raw; }
    }
    // R25-02: one colour decision for marks AND legend swatches, so the two
    // can never disagree. Precedence: the series' own colour > the chart-wide
    // `color` attribute > the categorical ramp (wrapped at 8, the ramp's cap).
    // safeColor keeps a consumer-supplied string from becoming an injection
    // sink, the same guard the standalone donut uses.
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
    // R25-03: the chart-family shed table. Chrome (decorative gridlines) at
    // level ≥2; marks-only at ≥3 (axis, note, brush). Legend and tooltip are
    // shed where they are built (_renderLegend / the tooltip block), so a
    // shed node is removed rather than hidden — the gauge/donut pattern.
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
    _valueDomain() {
      const series = this.getAttribute("series");
      if (!series) return null;
      try {
        const parsed = JSON.parse(series);
        let min = Infinity, max = -Infinity;
        (Array.isArray(parsed) ? parsed : []).forEach((s) => {
          if (s && Array.isArray(s.values)) s.values.forEach((v) => {
            const n = Number(v);
            if (Number.isFinite(n)) { if (n < min) min = n; if (n > max) max = n; }
          });
        });
        return Number.isFinite(min) && Number.isFinite(max) ? [min, max] : null;
      } catch (e) { return null; }
    }
    _renderValueAxis() {
      const ax = this.querySelector(".c-chart__axis");
      if (!ax) return;
      const cfg = this._axisConfig();
      const y = cfg && cfg.y;
      const domain = (y && y.domain) || this._valueDomain();
      if (!domain) { ax.textContent = this._axisLabel(); return; }
      const chart = (typeof window !== "undefined" && window.Contour && window.Contour.chart) || null;
      const ticks = (y && y.ticks) || (chart && chart.ticks ? chart.ticks(domain[0], domain[1], 5) : [domain[0], domain[1]]);
      const format = (y && y.format) || ((v) => String(v));
      ax.textContent = "";
      // R25-13: per-axis titles. `y.label` titles the value axis whose ticks
      // this row prints; the category label (top-level or `x.label`) used to
      // be wiped by the ticks — it now rides the same row as a trailing span.
      // Both wear .c-chart__tick so they inherit the axis's own type, and
      // carry data-axis-title so a consumer can address them.
      const title = (text, which) => {
        const span = document.createElement("span");
        span.className = "c-chart__tick";
        span.dataset.axisTitle = which;
        span.textContent = text;
        return span;
      };
      if (y && typeof y === "object" && (y.label || y.title || y.name)) ax.appendChild(title(y.label || y.title || y.name, "y"));
      ticks.forEach((t) => {
        const span = document.createElement("span");
        span.className = "c-chart__tick";
        span.textContent = typeof format === "function" ? format(t) : String(t);
        ax.appendChild(span);
      });
      const catLabel = this._axisLabel();
      if (catLabel) ax.appendChild(title(catLabel, "x"));
      this.style.setProperty("--chart-ticks", String(ticks.length));
    }
    _renderLegend() {
      const series = this.getAttribute("series");
      let legend = this.querySelector(".c-chart__legend");
      // R25-14 opt-out and R25-03 shed both remove the legend outright, so a
      // level change or an attribute write re-renders it back in.
      if (!series || this._legendOff() || this.shed("legend", 2)) { if (legend) legend.remove(); return; }
      try {
        const parsed = JSON.parse(series);
        // Keep the ORIGINAL series index: the swatch must wear the same ramp
        // stop as the mark, and filtering first used to shift the colour of
        // every legend item after an unlabelled series.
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
          item.appendChild(swatch);
          item.appendChild(document.createTextNode(s.label));
          legend.appendChild(item);
        });
      } catch (e) { /* ignore */ }
    }
    render() {
      this.classList.add("c-chart");
      // A chart with brush handles has focusable descendants, which role="img"
      // forbids (an img is a leaf). A named group exposes the marks and keeps
      // the controls reachable; the data table remains the alternative.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-roledescription")) this.setAttribute("aria-roledescription", "chart");
      // R25-13: `label` names the chart, with the axis label as the fallback.
      // An author's own aria-label is never overwritten; an aria-label WE
      // wrote is refreshed when the name changes (tracked by its last value,
      // so a later author edit is detected and left alone). An empty name
      // writes nothing — the old code set aria-label="" for an axis JSON with
      // only per-axis labels.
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
        err.style.color = "var(--color-danger, var(--color-text))";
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
      // Value axis: when `axis` is {y:{domain,ticks,format}} (or the series
      // carries values), print the ticks and publish --chart-ticks.
      this._renderValueAxis();
      // Legend from series[].label, so a chart with named series is readable
      // without the consumer hand-building a legend.
      this._renderLegend();
// A bindable histogram may be driven by `bins` alone: a binder pushes the
// engine's distribution rather than serialising a `series` attribute, so with
// no series declared the pushed bins become the series this render reads.
let series = this.getAttribute("series");
if (!series && this._pushedBins && this._pushedBins.length) {
  series = JSON.stringify([{ type: "histogram", bins: this._pushedBins }]);
}
       if (series) {
          const parsed = parseArrayAttr(this, "series", warnBadJson);
          if (parsed.length === 0) { renderEmpty(this, "chart"); return; }
          const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
          // R24-88: keep the plot alive across renders so patchChildren can
          // reuse its marks instead of the base dropping and rebuilding them.
          this.keepNode(plot);
          const frag = document.createDocumentFragment();
           // Structured series: an item may carry `values` plus a `type`
           // ("donut" | "histogram" | "line") instead of a pre-computed `d`
           // path, or carry pre-binned `bins` instead of raw `values`. The
           // helpers in svg.mjs turn those into geometry so a consumer does
           // not have to hand-compute arc or bar math.
           const hasStructured = parsed.some((s) => s && (Array.isArray(s.values) || Array.isArray(s.bins)));
           if (hasStructured) {
             // Each structured render rebuilds the published bins from the
             // series it draws; without this a chart switched from a histogram
             // to a line keeps reporting the old distribution.
             this._renderedBins = [];
             this._renderedBackground = [];
              parsed.forEach((s, i) => {
                // R25-02: series[].color > chart `color` > --chart-N ramp.
                const color = this._seriesColor(s, i);
               if (s.type === "donut") {
                 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                 svg.setAttribute("viewBox", "0 0 200 200");
                 svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                 // R28-36: the slices are focusable marks (roving tabindex +
                 // arrows below), so the ring must not be aria-hidden — that
                 // hid the very nodes a keyboard user lands on. A role=img
                 // with focusable children is a nested-interactive violation
                 // (axe), so the ring is a group: named, and it permits the
                 // focusable slices inside it.
                 svg.setAttribute("role", "group");
                 svg.setAttribute("aria-label", s.label || "Donut chart");
                  donutSlices(s.values).forEach((sl, si) => {
                    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                    // R28-11 (CD-02): a donut slice is a FILLED annular sector,
                    // not a stroked line. Wearing c-chart__line gave it fill:none
                    // and one series colour for every slice — monochrome outlines.
                    // c-donut__slice carries the fill rule (fill:var(--c)); each
                    // slice takes its own ramp colour, like contour-donut.
                    path.setAttribute("class", "c-donut__slice");
                    path.setAttribute("data-series", String(i + 1));
                    path.dataset.index = String(si);
                    path.style.setProperty("--c", safeColor("var(--chart-" + ((si % 8) + 1) + ")") || "var(--chart-1)");
                    path.setAttribute("d", sl.path);
                    path.setAttribute("data-title", String(s.values[si]));
                    path.setAttribute("aria-label", "Series " + (i + 1) + ": " + String(s.values[si]));
                    // R28-36: a clickable, focusable mark is a button, and the
                    // ring is ONE tab stop — the same contract the bar and point
                    // marks carry (and contour-donut after R28-35).
                    path.setAttribute("role", "button");
                    path.setAttribute("tabindex", si === 0 ? "0" : "-1");
                    svg.appendChild(path);
                  });
                 frag.appendChild(svg);
                } else if (s.type === "bar") {
                  // A bar series is the histogram's geometry without the
                  // bucketing: one rect per value, in value order. The
                  // histogram branch bins its input into equal-width buckets
                  // and plots the counts, which is a different question, so
                  // `bar` cannot be folded into it. `barRects()` already
                  // normalises the values against the plot box, so the only
                  // difference here is that `plotVals` is the series itself.
                  const vals = Array.isArray(s.values) ? s.values : [];
                  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                  svg.setAttribute("viewBox", "0 0 300 120");
                  svg.setAttribute("preserveAspectRatio", "none");
                  svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                  barRects(vals).forEach((r, ri) => {
                    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
                    rect.setAttribute("class", "c-chart__bar");
                    rect.setAttribute("data-series", String(i + 1));
                    rect.style.setProperty("--c", color);
                    rect.setAttribute("x", r.x);
                    rect.setAttribute("y", r.y);
                    rect.setAttribute("width", r.width);
                    rect.setAttribute("height", r.height);
                    rect.setAttribute("data-title", String(vals[ri]));
                    rect.setAttribute("aria-label", "Series " + (i + 1) + ": " + String(vals[ri]));
                    rect.setAttribute("tabindex", "0");
                    rect.setAttribute("role", "button");
                    rect.dataset.index = String(ri);
                    svg.appendChild(rect);
                  });
                  frag.appendChild(svg);
                } else if (s.type === "histogram") {
                  // R16-23: bucket-count / limit-values controls.
                  // `limit-values` truncates the input array; `bucket-count`
                  // bins values into equal-width buckets and renders the
                  // per-bucket counts as bars. R18-68 adds the other door: a
                  // series may arrive pre-binned (`bins`) or be pushed whole by
                  // a binder, and either way the boundaries are published as
                  // `chart.bins` so a consumer can read them back.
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
                  // Raw values with no bucket count have no boundaries to
                  // publish: those bars are counts at index positions, not a
                  // distribution over a domain, so `bins` stays empty and the
                  // consumer is told there is nothing to map a range onto.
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
                    // Context bars: the unfiltered distribution behind the
                    // selection. Deliberately not focusable and not announced —
                    // they are the backdrop the marks are read against, and a
                    // second set of stops would double the tab sequence.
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
                  barRects(plotVals, backgroundVals.length ? { max: sharedMax } : undefined).forEach((r, ri) => {
                    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
                    rect.setAttribute("class", "c-chart__bar");
                    rect.setAttribute("data-series", String(i + 1));
                    rect.style.setProperty("--c", color);
                    rect.setAttribute("x", r.x);
                    rect.setAttribute("y", r.y);
                    rect.setAttribute("width", r.width);
                    rect.setAttribute("height", r.height);
                    const markValue = bins ? bins[ri].count : (Array.isArray(s.values) ? s.values[ri] : ri);
                    rect.setAttribute("data-title", String(markValue));
                    rect.setAttribute("aria-label", "Series " + (i + 1) + ": " + String(markValue));
                    rect.setAttribute("tabindex", "0");
                    rect.setAttribute("role", "button");
                    rect.dataset.index = String(ri);
                    svg.appendChild(rect);
                  });
                  frag.appendChild(svg);
               } else if (s.type === "scatter") {
                 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                 svg.setAttribute("viewBox", "0 0 300 120");
                 svg.setAttribute("preserveAspectRatio", "none");
                 svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                 const pts = (Array.isArray(s.values) ? s.values : []).map((v) => {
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
                 pts.forEach((p, pi) => {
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
                   circle.setAttribute("aria-label", "Series " + (i + 1) + ": " + p.x + ", " + p.y);
                   svg.appendChild(circle);
                 });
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
                 // Point markers for keyboard/click access.
                 const pts = polylinePoints(s.values).split(" ").map((p) => p.split(",").map(Number));
                 pts.forEach((pt, pi) => {
                   const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                   circle.setAttribute("class", "c-chart__point");
                   circle.setAttribute("data-series", String(i + 1));
                   circle.setAttribute("data-index", String(pi));
                   circle.style.setProperty("--c", color);
                   circle.setAttribute("cx", String(pt[0]));
                   circle.setAttribute("cy", String(pt[1]));
                   circle.setAttribute("r", "3");
                   circle.setAttribute("tabindex", pi === 0 ? "0" : "-1");
                   circle.setAttribute("role", "button");
                    circle.setAttribute("data-title", String(s.values[pi]));
                    circle.setAttribute("aria-label", "Series " + (i + 1) + ": " + String(s.values[pi]));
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
               // R25-02: the legacy precomputed-`d` branch used to ignore
               // colour entirely — even the chart-wide attribute. It now
               // shares the structured branch's precedence.
               path.style.setProperty("--c", this._seriesColor(s, i));
               path.setAttribute("d", (typeof s.d === "string" && s.d.trim()) ? s.d : (Array.isArray(s.values) ? smoothPath(s.values) : ""));
               svg.appendChild(path);
             });
              frag.appendChild(svg);
            }
          patchChildren(plot, frag);
          // Styled tooltip element (positioned via --chart-tip-*).
          // R25-03: shed at level ≥2. The hover/focus handlers re-query the
          // tip per event and no-op when it is absent, so removing it is safe.
          if (this.shed("tooltip", 2)) {
            const oldTip = this.querySelector(".c-chart__tooltip");
            if (oldTip) oldTip.remove();
          } else {
            const tip = this.ensure(".c-chart__tooltip", () => { const el = document.createElement("div"); el.className = "c-chart__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); el.id = contourId("chart-tip"); return el; });
            tip.setAttribute("hidden", "");
          }
          // Accessible data-table fallback (R12-18): opt-in via `data-table`
          // attribute. Renders a visually-hidden table of the series values so
          // screen readers and no-JS consumers can read the data behind the
          // graphic. The graphic remains the primary presentation.
          if (this.hasAttribute("data-table")) {
            let table = this.querySelector(".c-chart__data-table");
            if (!table) {
              table = document.createElement("table");
              table.className = "c-chart__data-table visually-hidden";
              this.appendChild(table);
            }
            table.innerHTML = "";
            // A caption names the table: a reader who lands on it hears what it
            // holds before the first cell, not "table, 5 rows, 3 columns".
            const title = this.getAttribute("title") || this.getAttribute("aria-label") || labelText(this, "chart-data", "Chart data");
            const cap = document.createElement("caption");
            cap.textContent = title;
            table.appendChild(cap);
            const thead = document.createElement("thead");
            const hr = document.createElement("tr");
            const h = document.createElement("th");
            h.setAttribute("scope", "col");
            h.textContent = labelText(this, "series", "Series");
            hr.appendChild(h);
            const maxLen = parsed.reduce((m, s) => Math.max(m, Array.isArray(s.values) ? s.values.length : (Array.isArray(s) ? s.length : 0)), 0);
            for (let i = 0; i < maxLen; i++) {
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
              for (let i = 0; i < maxLen; i++) {
                const td = document.createElement("td");
                td.textContent = vals[i] != null ? String(vals[i]) : "";
                tr.appendChild(td);
              }
              tbody.appendChild(tr);
            });
            table.appendChild(tbody);
          } else {
            const old = this.querySelector(".c-chart__data-table");
            if (old) old.remove();
          }
            if (this._showsBrush()) {
              const brush = this.ensure("contour-brush", () => document.createElement("contour-brush"));
              // A binned histogram's brush is in data units, so the track
              // defaults to the bins' own extent; a consumer that supplies
              // brush-min/brush-max still wins. Without this a binder's
              // `range` would be positioned against a 0–100 track it never set.
              const drawnBins = this._renderedBins || [];
              const trackMin = this.getAttribute("brush-min") || (drawnBins.length ? String(drawnBins[0].x0) : "0");
              const trackMax = this.getAttribute("brush-max") || (drawnBins.length ? String(drawnBins[drawnBins.length - 1].x1) : "100");
              const override = Array.isArray(this._rangeOverride) ? this._rangeOverride : null;
              // `range = null` means "no constraint": the brush keeps its
              // affordance and shows the full track, rather than vanishing.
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
         // No series: nothing is drawn, so nothing is published either. A
         // consumer reading `bins` must see the empty state, not the last one.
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
       // R25-03: gridlines/axis/note/brush shed last, over whatever the
       // branches above built. The loading/error/skeleton returns are state
       // chrome, not data chrome, and deliberately skip the shed table.
       this._applyBrownout();
     }
    enhance() {
      if (this._wiredChart) return;
      this._wiredChart = true;
      // R24-25: wire retry button so clicking it re-fetches.
      wireStates(this);
      // Series toggle responding to legend (F-10): hide/show series when a
      // legend item is toggled. The legend may be a sibling of the chart, so
      // listen on the shared parent (which catches both a child and a sibling
      // legend) and match by key, data-key, or the item's index.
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
        // The brush moves its own attributes, so a chart already driven through the
        // `range` property records the new pair here; an author-driven chart stays
        // attribute-only and reads the brush itself. `undefined` is the switch:
        // once the property has been written, drags keep it current.
        if (this._rangeOverride !== undefined && e.detail && Array.isArray(e.detail.range)) {
          this._rangeOverride = e.detail.range.slice();
        }
        this.dispatchEvent(new CustomEvent("contour:select", {
          bubbles: true,
          composed: true,
          detail: e.detail,
        }));
      });
      // Zoom/pan (F-10 deferred): wheel to zoom, drag to pan, double-click to reset.
      if (this.hasAttribute("zoomable")) {
        let zoom = 1, panX = 0, panY = 0;
        const plot = this.querySelector(".c-chart__plot");
        const apply = () => {
          if (!plot) return;
          plot.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
          plot.style.transformOrigin = "center center";
        };
        this.addEventListener("wheel", (e) => {
          e.preventDefault();
          const factor = e.deltaY < 0 ? 1.1 : 0.9;
          zoom = Math.min(5, Math.max(0.5, zoom * factor));
          apply();
        }, { passive: false });
        let dragging = false, startX = 0, startY = 0, startPanX = 0, startPanY = 0;
        this.addEventListener("mousedown", (e) => {
          if (e.button !== 0) return;
          dragging = true; startX = e.clientX; startY = e.clientY; startPanX = panX; startPanY = panY;
          this.style.cursor = "grabbing";
        });
        const onMove = (e) => {
          if (!dragging) return;
          panX = startPanX + (e.clientX - startX);
          panY = startPanY + (e.clientY - startY);
          apply();
        };
        const onUp = () => { if (dragging) { dragging = false; this.style.cursor = ""; } };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
        onDispose(this, () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); });
        this.addEventListener("dblclick", () => { zoom = 1; panX = 0; panY = 0; apply(); });
      }
      // Tooltip: show on hover of a mark.
      // Cache the plot rect across mousemove events: it only changes on
      // resize/scroll, so re-measuring it on every pixel of movement is
      // wasted layout work (B3-22). A ResizeObserver invalidates the cache;
      // scroll invalidates via the same observer-less fallback (recompute).
      let plotRectCache = null;
      let plotRectObserver = null;
      const invalidatePlotRect = () => { plotRectCache = null; };
      const showTip = (e) => {
        const plot = this.querySelector(".c-chart__plot");
        const tip = this.querySelector(".c-chart__tooltip");
        if (!plot || !tip) return;
        const mark = e.target && e.target.closest ? e.target.closest(".c-chart__bar, .c-chart__point, .c-chart__line, .c-donut__slice") : null;
        if (!mark || !plot.contains(mark)) { tip.setAttribute("hidden", ""); return; }
        const title = mark.getAttribute("data-title") || mark.getAttribute("title");
        if (title) tip.textContent = title;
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
      };
      // Host-delegated so the handlers survive re-renders (rule 12).
      this.addEventListener("mousemove", showTip);
      this.addEventListener("mouseleave", hideTip);
      onDispose(this, () => { if (plotRectObserver) { plotRectObserver.disconnect(); plotRectObserver = null; } });
      // Keyboard path (BY-39): the marks already carry roving tabindex, so a
      // focused mark shows the same tooltip as a hovered one.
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
        if (e.target !== this) return;
        let seriesCount = 0;
        try { seriesCount = JSON.parse(this.getAttribute("series") || "[]").length; } catch (e) { seriesCount = 0; }
        if (seriesCount === 0) return;
        if (this._activeSeries === undefined) this._activeSeries = 0;
        let next = this._activeSeries;
        const rtl = (this.getAttribute("dir") || document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl";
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
  }
  define("contour-chart", ContourChart);
/**
 * Comparison: web component wrapper.
 * Attributes: `divider`, `value`, `before`, `after`.
 */
class ContourComparison extends ContourBase {
    static get observed() { return ["divider", "value", "before", "after"]; }
    static get properties() { return { divider: { attribute: "divider" }, value: { attribute: "value" }, before: { attribute: "before" }, after: { attribute: "after" } }; }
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
      // R24-34: sync the divider's aria-valuenow from the value attribute at
      // creation. The old code hardcoded "50" here, so a `value="70"` host
      // rendered a divider that announced 50 — the aria value was frozen at
      // the markup and only `setPos` (drag/keyboard) ever moved it.
      const v0 = this.getAttribute("value");
      this.style.setProperty("--comparison-pos", (v0 ?? "50") + "%");
      // Ensure two panes exist.
      const beforeLabel = this.getAttribute("before") ?? "Before";
      const afterLabel = this.getAttribute("after") ?? "After";
      if (!this.querySelector(".c-comparison__pane--before")) {
        const p = document.createElement("div");
        p.className = "c-comparison__pane c-comparison__pane--before";
        p.textContent = beforeLabel;
        this.appendChild(p);
      } else {
        const p = this.querySelector(".c-comparison__pane--before");
        if (p) p.textContent = beforeLabel;
      }
      if (!this.querySelector(".c-comparison__pane:not(.c-comparison__pane--before)")) {
        const p = document.createElement("div");
        p.className = "c-comparison__pane";
        p.textContent = afterLabel;
        this.appendChild(p);
      } else {
        const p = this.querySelector(".c-comparison__pane:not(.c-comparison__pane--before)");
        if (p) p.textContent = afterLabel;
      }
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
        const d = this.ensure(".c-comparison__divider", () => { const el = document.createElement("div"); el.className = "c-comparison__divider"; el.setAttribute("role", "slider"); el.setAttribute("aria-orientation", "vertical"); el.setAttribute("aria-valuemin", "0"); el.setAttribute("aria-valuemax", "100"); el.setAttribute("aria-valuenow", String(Math.round(parseFloat(v0 ?? "50")))); el.setAttribute("aria-label", "Comparison divider"); el.setAttribute("tabindex", "0"); return el; });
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
      // R24-34: touch support. The old path was `mousedown` + `mousemove` on
      // `window`, which a touch device never fires — the sheet's own
      // `touch-action: none` cancelled the scroll and the divider was a dead
      // control on touch. Pointer events cover mouse and touch in one API, and
      // `setPointerCapture` keeps the move/up following the finger when it
      // leaves the divider (the same pattern the brush uses).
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
      this.classList.add("c-streaming-chart");
      // R24-31: role=group (not img) since the chart has an interactive
      // pause/play button.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Streaming chart");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      // R24-31: visible pause/play button with aria-pressed. The button is a
      // generated node rebuilt every render, so re-apply the paused state from
      // the host on every render instead of baking it into creation.
      let btn = this.querySelector(".c-streaming-chart__pause");
      if (!btn) {
        btn = document.createElement("button");
        btn.className = "c-btn c-btn--icon c-btn--ghost c-btn--sm c-streaming-chart__pause";
        btn.type = "button";
        this.appendChild(btn);
      }
      const paused = !!this._streamPausedByUser;
      btn.setAttribute("aria-pressed", String(paused));
      btn.setAttribute("aria-label", paused ? "Play stream" : "Pause stream");
      btn.innerHTML = paused
        ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-play" /></svg>'
        : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pause" /></svg>';
      wireStates(this);
      loadRemote(this, ["line", "values"]);
      if (renderStates(this, "streaming-chart")) return;
      let line = remoteData(this, "line");
      let dot = remoteData(this, "dot");
      // R25-09: the values door. `line` wins when both are set; the pushed
      // property wins over the attribute/remote payload. Geometry is the
      // svg.mjs helpers' — scaled to this element's own 300×192 viewBox, not
      // a second copy of the chart's maths.
      let nums = this._pushedValues;
      if (nums === undefined) {
        nums = null;
        const raw = remoteData(this, "values");
        if (raw) {
          try {
            const p = JSON.parse(raw);
            if (Array.isArray(p)) nums = p;
            else warnBadJson(this, "values", new Error("not an array"));
          } catch (e) { warnBadJson(this, "values", e); }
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
        const svg = this.querySelector("svg");
        if (svg) svg.remove();
        renderEmpty(this, "streaming-chart");
        return;
      }
      if (line) {
        let svg = this.querySelector("svg");
        if (!svg) {
          svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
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
        // R25-03: the live dot is decorative motion — shed at level ≥2. The
        // line is the mark and survives every level; the pause control is
        // NEVER shed (WCAG 2.2.2: the stream must stay pausable).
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
      // Stream cadence (BY-40). The layer had no timer at all — the literal
      // gap the row names — so the chart gets its own `interval` loop rather
      // than a second clock inside the loader. Each tick emits contour:tick
      // and, when a src is present, re-validates through the loader's own
      // cache path (remoteInvalidate + requestRender — the two steps the
      // loader's refresh tick performs), so the shared cache and abort
      // semantics stay the loader's. The loader's `refresh` attribute is NOT
      // written here: an attribute a component writes to itself must never be
      // observed, or the write re-enters render (measured by the gate).
      // `pause` stops the loop; `interval` growth is clamped to the loader's
      // own 1 s floor so the two cannot disagree.
      const sync = () => {
        const seconds = parseFloat(this.getAttribute("interval") || "");
        const want = Number.isFinite(seconds) && seconds > 0 && !this.hasAttribute("pause") && !this._streamPausedByUser && this._viewVisible !== false;
        if (want === this._streamRunning) return;
        this._streamRunning = want;
        if (this._streamTimer !== undefined) { clearInterval(this._streamTimer); this._streamTimer = undefined; }
        this.dispatchEvent(new CustomEvent("contour:stream-state", { detail: { running: want }, bubbles: true, composed: true }));
        if (!want) return;
        this._streamTimer = setInterval(() => {
          if (!this.isConnected || this.hasAttribute("pause")) return;
          this._streamFrame += 1;
          this.dispatchEvent(new CustomEvent("contour:tick", { detail: { frame: this._streamFrame }, bubbles: true, composed: true }));
          const src = this.getAttribute("src");
          if (src) { remoteInvalidate(src); this.requestRender(); }
        }, Math.max(1000, seconds * 1000));
      };
      sync();
      // Pause the stream while the chart is off-screen (B3-22): watchViewport
      // is the loader's own visibility seam, so the stream reuses it instead of
      // a second observer. A user-set `pause` still wins; this only adds an
      // off-screen pause on top.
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
      onDispose(this, () => { if (this._streamTimer !== undefined) { clearInterval(this._streamTimer); this._streamTimer = undefined; } });
      // Keyboard: Space/Enter toggles pause (BY-08 keyboard contract).
      // Uses an internal flag so the toggle does not re-enter render.
      this._streamPausedByUser = false;
      // R24-31: delegate the pause/play click on the host. The button is a
      // generated node rebuilt every render, so a listener attached to the
      // button inside the _wiredStream guard dies at the first re-render.
      // A host listener outlives the button; look the button up inside the
      // handler so the click survives re-render (AGENTS.md rule 12).
      this.addEventListener("click", (e) => {
        const target = e.target;
        const b = this.querySelector(".c-streaming-chart__pause");
        if (!b || (target !== b && !b.contains(target))) return;
        e.preventDefault();
        this._streamPausedByUser = !this._streamPausedByUser;
        b.setAttribute("aria-pressed", String(this._streamPausedByUser));
        b.setAttribute("aria-label", this._streamPausedByUser ? "Play stream" : "Pause stream");
        b.innerHTML = this._streamPausedByUser
          ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-play" /></svg>'
          : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pause" /></svg>';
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
/**
 * Meter: web component wrapper.
 * Attributes: `value`, `label`, `variant`, `min`, `max`, `low`, `high`, `optimum`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourMeter extends ContourBase {
    static get observed() { return ["value", "label", "variant", "min", "max", "low", "high", "optimum", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, variant: { attribute: "variant" }, min: { attribute: "min" }, max: { attribute: "max" }, low: { attribute: "low" }, high: { attribute: "high" }, optimum: { attribute: "optimum" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-meter");
      wireStates(this);
      loadRemote(this, ["value", "label"]);
      if (renderStates(this, "meter")) return;
      const rValue = remoteData(this, "value") || (this._remoteData && this._remoteData.value);
      const label = remoteData(this, "label") || (this._remoteData && this._remoteData.label) || "";
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-meter--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-meter--" + variant);
      if (!rValue && !label) {
        renderEmpty(this, "meter");
        return;
      }
       if (rValue === null) {
         this.style.removeProperty("--meter-value");
       } else {
         const num = parseFloat(rValue);
         const min = parseFloat(this.getAttribute("min")) || 0;
         const max = parseFloat(this.getAttribute("max")) || 100;
         // R24-27: normalize to (num-min)/(max-min) and write the parsed
         // number, not the raw string. Clamp to [0, 1].
         if (Number.isFinite(num)) {
           const norm = max > min ? Math.min(1, Math.max(0, (num - min) / (max - min))) : 0;
           this.style.setProperty("--meter-value", String(norm));
         } else this.style.removeProperty("--meter-value");
       }
       const core = this.ensure(".c-meter__core", () => { const el = document.createElement("span"); el.className = "c-meter__core"; return el; });
       let val = core.querySelector(".c-meter__value");
       if (!val) { val = document.createElement("span"); val.className = "c-meter__value"; core.appendChild(val); }
       // R24-27: show the normalized percentage, not num*100.
       const num2 = parseFloat(rValue);
       const min2 = parseFloat(this.getAttribute("min")) || 0;
       const max2 = parseFloat(this.getAttribute("max")) || 100;
       const norm2 = Number.isFinite(num2) && max2 > min2 ? Math.min(1, Math.max(0, (num2 - min2) / (max2 - min2))) : 0;
       val.textContent = Math.round(norm2 * 100) + "%";
      if (label) {
        const lbl = core.querySelector(".c-meter__label") || (() => { const el = document.createElement("span"); el.className = "c-meter__label"; core.appendChild(el); return el; })();
        lbl.textContent = label;
      }
       if (!this.hasAttribute("role")) this.setAttribute("role", "meter");
       if (label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
      // ARIA requires `aria-valuenow` to be a number. The raw attribute string
      // would put `aria-valuenow="abc"` on the host while the text showed 0%
      // (F-RO14), so mirror the same finite-number guard the label uses.
      const ariaValue = Number.isFinite(num2) ? String(num2) : "0";
      const prevVal = this._meterAriaValue;
      if (!this.hasAttribute("aria-valuenow") || this.getAttribute("aria-valuenow") === prevVal) {
        this.setAttribute("aria-valuenow", ariaValue);
        this._meterAriaValue = ariaValue;
      }
      const min = this.getAttribute("min");
      const max = this.getAttribute("max");
      if (min !== null) this.setAttribute("aria-valuemin", min);
      else if (!this.hasAttribute("aria-valuemin")) this.setAttribute("aria-valuemin", "0");
      if (max !== null) this.setAttribute("aria-valuemax", max);
      else if (!this.hasAttribute("aria-valuemax")) this.setAttribute("aria-valuemax", "1");
      for (const a of ["low", "high", "optimum"]) {
        const v = this.getAttribute(a);
        if (v !== null) this.setAttribute("data-" + a, v);
        else this.removeAttribute("data-" + a);
      }
    }
  }
define("contour-meter", ContourMeter);
/**
 * Delta: web component wrapper.
 * Attributes: `value`, `direction`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourDelta extends ContourBase {
    static get observed() { return ["value", "direction", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, direction: { attribute: "direction" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-delta");
      wireStates(this);
      loadRemote(this, "value");
      if (renderStates(this, "delta")) return;
      const value = remoteData(this, "value") || "";
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-delta--")) this.classList.remove(c); });
      const direction = this.getAttribute("direction") || (this._remoteData && this._remoteData.direction) || "up";
      if (!value) {
        renderEmpty(this, "delta");
        return;
      }
      this.classList.add("c-delta--" + direction);
      const icon = { up: "#i-arrow-up", down: "#i-arrow-down", flat: "#i-minus" }[direction] || "#i-arrow-up";
      this.querySelectorAll("svg").forEach((s) => s.remove());
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", icon);
      svg.appendChild(use);
      this.appendChild(svg);
      this.appendChild(document.createTextNode(" " + value));
    }
  }
define("contour-delta", ContourDelta);
/**
 * Stat: web component wrapper.
 * Attributes: `value`, `label`, `delta`, `unit`, `format`, `locale`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourStat extends ContourBase {
    static get observed() { return ["value", "label", "delta", "unit", "format", "locale", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, delta: { attribute: "delta" }, unit: { attribute: "unit" }, format: { attribute: "format" }, locale: { attribute: "locale" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-stat");
      wireStates(this);
      loadRemote(this, ["value", "label"]);
      if (renderStates(this, "stat")) return;
      const value = remoteData(this, "value");
      const label = remoteData(this, "label");
      const delta = this.getAttribute("delta");
      if (value) {
        const v = this.ensure(".c-stat__value", () => { const el = document.createElement("div"); el.className = "c-stat__value"; el.setAttribute("aria-live", "polite"); return el; });
        v.textContent = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"), this.getAttribute("unit"));
      } else {
        const v = this.querySelector(".c-stat__value");
        if (v) v.remove();
      }
      if (label) {
        const l = this.ensure(".c-stat__label", () => { const el = document.createElement("div"); el.className = "c-stat__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-stat__label");
        if (l) l.remove();
      }
      if (delta) {
        const d = this.ensure(".c-stat__delta", () => { const el = document.createElement("div"); el.className = "c-stat__delta"; return el; });
        d.textContent = delta;
      } else {
        const d = this.querySelector(".c-stat__delta");
        if (d) d.remove();
      }
      const unit = this.getAttribute("unit");
      const v = this.querySelector(".c-stat__value");
      if (v) {
        if (unit) {
          let u = v.querySelector(".c-stat__unit");
          if (!u) { u = document.createElement("span"); u.className = "c-stat__unit"; v.appendChild(u); }
          u.textContent = unit;
        } else {
          const u = v.querySelector(".c-stat__unit");
          if (u) u.remove();
        }
      }
      if (!value && !label) {
        renderEmpty(this, "stat");
      }
    }
  }
define("contour-stat", ContourStat);
/**
 * Gauge: web component wrapper.
 * Attributes: `value`, `min`, `max`, `heading`, `thresholds`, `format`, `locale`, `unit`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `brownout`, `brownout-level`, `no-data-message`, `show-header`, `description`.
 */
class ContourGauge extends ContourBase {
    static get observed() { return ["value", "min", "max", "heading", "thresholds", "format", "locale", "unit", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "brownout", "brownout-level", "no-data-message", "show-header", "description", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, min: { attribute: "min" }, max: { attribute: "max" }, heading: { attribute: "heading" }, thresholds: { attribute: "thresholds" }, format: { attribute: "format" }, locale: { attribute: "locale" }, unit: { attribute: "unit" }, src: { attribute: "src" }, brownout: { attribute: "brownout" } }; }
    render() {
      this.classList.add("c-gauge");
      wireStates(this);
      loadRemote(this, ["value"]);
      if (renderStates(this, "gauge")) return;
      const rawValue = this.getAttribute("value");
      const num = parseFloat(rawValue);
      const hasValue = rawValue !== null && rawValue !== "" && Number.isFinite(num);
      // R24-28: finite-guard min/max so a NaN doesn't propagate to the needle.
      const min = Number.isFinite(parseFloat(this.getAttribute("min"))) ? parseFloat(this.getAttribute("min")) : 0;
      const max = Number.isFinite(parseFloat(this.getAttribute("max"))) ? parseFloat(this.getAttribute("max")) : 100;
      const heading = this.getAttribute("heading");
      const showHeader = this.getAttribute("show-header") !== "false";
      const description = this.getAttribute("description");
      const noDataMessage = this.getAttribute("no-data-message") || "No readings in view";
      const brownoutLevel = this.brownoutLevel();
      // empty state
      if (!hasValue) {
        if (heading && showHeader) {
          const t = this.ensure(".c-gauge__title", () => { const el = document.createElement("div"); el.className = "c-gauge__title"; return el; });
          t.textContent = heading;
        }
        const empty = this.ensure(".c-gauge__empty", () => { const el = document.createElement("div"); el.className = "c-gauge__empty"; el.setAttribute("part", "empty"); return el; });
        empty.textContent = noDataMessage;
        // remove dial/value/band if present
        [".c-gauge__dial", ".c-gauge__value", ".c-gauge__band"].forEach((sel) => { const n = this.querySelector(sel); if (n) n.remove(); });
        return;
      }
      // heading
      if (heading && showHeader) {
        const t = this.ensure(".c-gauge__title", () => { const el = document.createElement("div"); el.className = "c-gauge__title"; el.setAttribute("part", "title"); return el; });
        t.textContent = heading;
      } else {
        const t = this.querySelector(".c-gauge__title"); if (t) t.remove();
      }
      // thresholds
      let thresholds = [];
      const tAttr = this.getAttribute("thresholds");
      // R24-28: Array.isArray guard so a malformed thresholds attr doesn't crash.
      if (tAttr) { try { const p = JSON.parse(tAttr); if (Array.isArray(p)) thresholds = p; else warnBadJson(this, "thresholds", new Error("not an array")); } catch (e) { thresholds = []; } }
      // band determination
      let band = null;
      if (thresholds && thresholds.length) {
        // thresholds sorted ascending by value
        const sorted = [...thresholds].sort((a, b) => (a.value || 0) - (b.value || 0));
        for (let i = sorted.length - 1; i >= 0; i--) {
          if (num >= (sorted[i].value || 0)) { band = sorted[i]; break; }
        }
      }
      // dial (unless brownout >= 3)
      const shedDial = this.shed("dial", 3);
      let dial = this.querySelector(".c-gauge__dial");
      if (shedDial) {
        if (dial) dial.remove();
      } else {
        if (!dial) {
          dial = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          dial.setAttribute("class", "c-gauge__dial");
          dial.setAttribute("part", "dial");
          dial.setAttribute("aria-hidden", "true");
          dial.setAttribute("viewBox", "0 0 100 100");
          this.appendChild(dial);
        }
        // rebuild dial content
        dial.innerHTML = "";
        // track arc (semicircle)
        const track = document.createElementNS("http://www.w3.org/2000/svg", "path");
        track.setAttribute("class", "c-gauge__track");
        track.setAttribute("d", "M 10 90 A 40 40 0 0 1 90 90");
        dial.appendChild(track);
        // zones: each threshold defines a band from its value to the next
        // threshold's value (or max), drawn as an arc along the track so the
        // bands no longer stack on top of one another.
        if (thresholds && thresholds.length) {
          const sorted = [...thresholds].sort((a, b) => (a.value || 0) - (b.value || 0));
          const toPoint = (v) => {
            const pos = (1 - (v - min) / (max - min || 1)) * Math.PI;
            return { x: 50 + 40 * Math.cos(pos), y: 90 - 40 * Math.sin(pos) };
          };
          for (let i = 0; i < sorted.length; i++) {
            const v1 = sorted[i].value || 0;
            const v2 = (i + 1 < sorted.length) ? (sorted[i + 1].value || max) : max;
            const p1 = toPoint(v1);
            const p2 = toPoint(v2);
            const z = document.createElementNS("http://www.w3.org/2000/svg", "path");
            z.setAttribute("class", "c-gauge__zone");
            z.setAttribute("stroke", sorted[i].color || "var(--color-primary)");
            z.setAttribute("d", "M " + p1.x.toFixed(2) + " " + p1.y.toFixed(2) + " A 40 40 0 0 1 " + p2.x.toFixed(2) + " " + p2.y.toFixed(2));
            dial.appendChild(z);
          }
        }
        // needle (pivot at dial centre 50,90; 0 -> left, 100 -> right)
        // R24-28: clamp ratio to [0, 1] so a value outside min/max doesn't
        // produce a needle angle beyond the dial.
        const ratio = Math.max(0, Math.min(1, (num - min) / (max - min || 1)));
        const angle = Math.PI * (1 - ratio);
        const needle = document.createElementNS("http://www.w3.org/2000/svg", "line");
        needle.setAttribute("class", "c-gauge__needle needle");
        needle.setAttribute("x1", "50"); needle.setAttribute("y1", "90");
        needle.setAttribute("x2", String(50 + 35 * Math.cos(angle)));
        needle.setAttribute("y2", String(90 - 35 * Math.sin(angle)));
        dial.appendChild(needle);
        const hub = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        hub.setAttribute("class", "c-gauge__hub hub");
        hub.setAttribute("cx", "50"); hub.setAttribute("cy", "90"); hub.setAttribute("r", "4");
        dial.appendChild(hub);
      }
      // value element (meter)
      const valueEl = this.ensure(".c-gauge__value", () => { const el = document.createElement("div"); el.className = "c-gauge__value"; el.setAttribute("part", "value"); return el; });
      valueEl.textContent = formatValue(String(num), this.getAttribute("format"), this.getAttribute("locale")) + (this.getAttribute("unit") ? " " + this.getAttribute("unit") : "");
      valueEl.setAttribute("role", "meter");
      // R24-28: clamp aria-valuenow to [min, max] so a value outside the range
      // (value=150 max=100) does not announce a now above valuemax — the needle
      // was already clamped, the ARIA was not.
      const ariaNow = Math.max(min, Math.min(max, num));
      valueEl.setAttribute("aria-valuenow", String(ariaNow));
      valueEl.setAttribute("aria-valuemin", String(min));
      valueEl.setAttribute("aria-valuemax", String(max));
      if (heading) {
        // labelledby
        if (!valueEl.id) valueEl.id = contourId("gauge-value");
      }
      if (band) {
        valueEl.setAttribute("aria-valuetext", num + ", " + (band.label || (">= " + band.value)));
      } else {
        valueEl.setAttribute("aria-valuetext", String(num));
      }
      // aria-labelledby / aria-label
      const titleEl = this.querySelector(".c-gauge__title");
      if (titleEl) {
        if (!titleEl.id) titleEl.id = contourId("gauge-title");
        valueEl.setAttribute("aria-labelledby", titleEl.id);
        valueEl.removeAttribute("aria-label");
      } else {
        valueEl.removeAttribute("aria-labelledby");
        if (heading) valueEl.setAttribute("aria-label", heading);
        else valueEl.setAttribute("aria-label", valueEl.textContent || "Gauge");
      }
      // band word
      const bandEl = this.querySelector(".c-gauge__band");
      if (band) {
        const b = this.ensure(".c-gauge__band", () => { const el = document.createElement("div"); el.className = "c-gauge__band"; el.setAttribute("part", "band"); return el; });
        b.textContent = band.label || (">= " + band.value);
      } else {
        if (bandEl) bandEl.remove();
      }
      // description
      if (description) {
        let d = this.querySelector(".c-gauge__desc");
        if (!d) { d = document.createElement("div"); d.className = "c-gauge__desc"; this.appendChild(d); }
        d.textContent = description;
      }
    }
    enhance() {}
  }
define("contour-gauge", ContourGauge);
/**
 * Axis: web component wrapper.
 * Attributes: `orientation`, `values`, `ticks`, `format`, `locale`, `padding`, `min`, `max`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourAxis extends ContourBase {
    static get observed() { return ["orientation", "values", "ticks", "format", "locale", "min", "max", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { orientation: { attribute: "orientation" }, values: { attribute: "values" }, ticks: { attribute: "ticks" }, format: { attribute: "format" }, locale: { attribute: "locale" }, min: { attribute: "min" }, max: { attribute: "max" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-axis");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Axis");
      const orientation = this.getAttribute("orientation") || "horizontal";
      this.classList.toggle("c-axis--horizontal", orientation === "horizontal");
      this.classList.toggle("c-axis--vertical", orientation === "vertical");
      if (orientation === "horizontal") this.setAttribute("part", "axis-x");
      else this.setAttribute("part", "axis-y");
      wireStates(this);
      loadRemote(this, ["values"]);
      if (renderStates(this, "axis")) return;
      // parse values
      let values = [];
      const vAttr = this.getAttribute("values");
      if (vAttr) { try { values = JSON.parse(vAttr); } catch (e) { values = vAttr.split(",").map((x) => x.trim()); } }
      const ticks = parseInt(this.getAttribute("ticks") || "0", 10) || values.length;
      // Slotted content support: authored .c-axis__tick children take
      // precedence over the JSON `values` attribute.
      const authoredTicks = Array.from(this.querySelectorAll(":scope > .c-axis__tick"));
      // R24-34: the generated-ticks branch pins each tick to its value's
      // position. Toggle the host class so the sheet can switch the tick
      // layout from flex (authored children) to absolute (value-positioned).
      this.classList.toggle("c-axis--value-ticks", !authoredTicks.length);
      if (authoredTicks.length) {
        // keep authored ticks, just ensure labels are formatted
        authoredTicks.forEach((tick) => {
          const label = tick.querySelector(".c-axis__label");
          if (label && !label.textContent) label.textContent = tick.textContent;
        });
      } else {
        // clear
        Array.from(this.querySelectorAll(".c-axis__tick")).forEach((n) => n.remove());
        const list = values.length ? values : Array.from({ length: ticks }, (_, i) => i);
        // R24-34: position ticks by VALUE, not by flex spacing. The old rule
        // was `justify-content: space-between`, which lays a 0–100 scale out
        // with "1" at the midpoint of a 0–10 range — the axis lied about where
        // its own ticks sit. Compute the numeric range from `min`/`max`
        // (falling back to the data's own extent) and pin each tick to the
        // position its value actually occupies.
        const nums = list.map((v) => Number(v)).filter(Number.isFinite);
        let lo = nums.length ? Math.min(...nums) : 0;
        let hi = nums.length ? Math.max(...nums) : 0;
        const minAttr = parseFloat(this.getAttribute("min"));
        const maxAttr = parseFloat(this.getAttribute("max"));
        if (Number.isFinite(minAttr)) lo = minAttr;
        if (Number.isFinite(maxAttr)) hi = maxAttr;
        const range = (hi - lo) || 1;
        list.forEach((v) => {
          const tick = document.createElement("span");
          tick.className = "c-axis__tick";
          const label = document.createElement("span");
          label.className = "c-axis__label";
          label.textContent = formatValue(String(v), this.getAttribute("format"), this.getAttribute("locale"));
          tick.appendChild(label);
          // R24-34: `--tick-pos` is the value's share of the range, in percent.
          // The sheet's `.c-axis__tick` rule reads it to place the tick.
          const n = Number(v);
          tick.style.setProperty("--tick-pos", Number.isFinite(n) ? (((n - lo) / range) * 100) + "%" : "0%");
          this.appendChild(tick);
        });
      }
    }
    enhance() {}
  }
define("contour-axis", ContourAxis);
/**
 * Brush: web component wrapper.
 * Attributes: `start`, `end`, `min`, `max`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourBrush extends ContourBase {
    static get observed() { return ["start", "end", "min", "max", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { start: { attribute: "start" }, end: { attribute: "end" }, min: { attribute: "min" }, max: { attribute: "max" }, src: { attribute: "src" } }; }
    // The selection as a numeric pair in the track's own units. `start`/`end`
    // stay the attribute strings they have always been; `range` is the shape a
    // cross-filter consumer wants, and libreship's histogram binder reads it.
    _rangeValue() {
      const start = parseFloat(this.getAttribute("start"));
      const end = parseFloat(this.getAttribute("end"));
      return Number.isFinite(start) && Number.isFinite(end) ? [start, end] : null;
    }
    // R24-153: one numeric detail shape for every brush event. `start`/`end`/
    // `value` are numbers (the track's own units), never the raw attribute
    // strings, so a consumer reading `detail.start` gets a number on the
    // pointer path and the keyboard path alike.
    _brushDetail() {
      const r = this._rangeValue();
      return { start: r ? r[0] : null, end: r ? r[1] : null, value: r ? r[1] : null, range: r };
    }
    render() {
      this.classList.add("c-brush");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", "Brush selection");
      wireStates(this);
      loadRemote(this, []);
      if (renderStates(this, "brush")) return;
      let sel = this.querySelector(".c-brush__selection");
      if (!sel) { sel = document.createElement("div"); sel.className = "c-brush__selection"; this.appendChild(sel); }
      const start = parseFloat(this.getAttribute("start") || "0");
      const end = parseFloat(this.getAttribute("end") || "100");
      const min = parseFloat(this.getAttribute("min") || "0");
      const max = parseFloat(this.getAttribute("max") || "100");
      const range = max - min || 1;
      const left = ((start - min) / range) * 100;
      const width = ((end - start) / range) * 100;
      sel.style.insetInlineStart = left + "%";
      sel.style.inlineSize = width + "%";
      // handles
      ["start","end"].forEach((h) => {
        let handle = this.querySelector(".c-brush__handle--" + h);
        if (!handle) { handle = document.createElement("div"); handle.className = "c-brush__handle c-brush__handle--" + h; this.appendChild(handle); }
        const val = h === "start" ? start : end;
        handle.style.insetInlineStart = (((val - min) / range) * 100) + "%";
        // R24-153: each handle is a focusable slider (APG dual-slider pattern),
        // so keyboard users can adjust the range. Values are the track's own
        // units; aria-valuenow is kept in sync on every render.
        handle.setAttribute("role", "slider");
        handle.setAttribute("tabindex", "0");
        handle.setAttribute("aria-valuemin", String(min));
        handle.setAttribute("aria-valuemax", String(max));
        handle.setAttribute("aria-valuenow", String(val));
        handle.setAttribute("aria-label", h === "start" ? "Start" : "End");
      });
    }
    enhance() {
      if (this._wiredBrush) return;
      this._wiredBrush = true;
      let dragging = null;
      const min = () => parseFloat(this.getAttribute("min") || "0");
      const max = () => parseFloat(this.getAttribute("max") || "100");
      const toValue = (clientX) => {
        const r = this.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - r.left) / (r.width || 1)));
        return min() + ratio * (max() - min());
      };
      this.addEventListener("pointerdown", (e) => {
        const handle = e.target && e.target.classList && e.target.classList.contains("c-brush__handle") ? e.target : null;
        dragging = handle ? (handle.classList.contains("c-brush__handle--start") ? "start" : "end") : "move";
        try { this.setPointerCapture(e.pointerId); } catch (err) {}
        this.dispatchEvent(new CustomEvent("contour:brush-start", { bubbles: true, composed: true, detail: this._brushDetail() }));
      });
      this.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const v = toValue(e.clientX);
        const mn = min(), mx = max(), range = mx - mn || 1;
        const sel = this.querySelector(".c-brush__selection");
        let ns = parseFloat(this.getAttribute("start") || "0");
        let ne = parseFloat(this.getAttribute("end") || "100");
        if (dragging === "start") {
          ns = Math.min(v, ne);
        } else if (dragging === "end") {
          ne = Math.max(v, ns);
        } else {
          const width = ne - ns;
          ns = v - width / 2;
          ne = v + width / 2;
          if (ns < mn) { ne += mn - ns; ns = mn; }
          if (ne > mx) { ns -= ne - mx; ne = mx; }
        }
        ns = Math.max(mn, Math.min(mx, ns));
        ne = Math.max(mn, Math.min(mx, ne));
        // update DOM directly to avoid re-render during drag
        if (sel) {
          sel.style.insetInlineStart = (((ns - mn) / range) * 100) + "%";
          sel.style.inlineSize = (((ne - ns) / range) * 100) + "%";
        }
        const sh = this.querySelector(".c-brush__handle--start");
        const eh = this.querySelector(".c-brush__handle--end");
        if (sh) sh.style.insetInlineStart = (((ns - mn) / range) * 100) + "%";
        if (eh) eh.style.insetInlineStart = (((ne - mn) / range) * 100) + "%";
        // stash pending values
        this._brushPending = { start: ns, end: ne };
        this.dispatchEvent(new CustomEvent("contour:brush", { bubbles: true, composed: true, detail: { start: ns, end: ne, value: ns, range: [ns, ne] } }));
      });
      this.addEventListener("pointerup", (e) => {
        if (!dragging) return;
        dragging = null;
        const p = this._brushPending;
        if (p) {
          this.setAttribute("start", String(p.start));
          this.setAttribute("end", String(p.end));
          this._brushPending = null;
        }
        this.dispatchEvent(new CustomEvent("contour:brush-end", { bubbles: true, composed: true, detail: this._brushDetail() }));
        this.dispatchEvent(new CustomEvent("contour:brush", { bubbles: true, composed: true, detail: this._brushDetail() }));
      });
      // A cancelled pointer (window blur, browser gesture, lost capture) never
      // fires `pointerup`, so without this the next hover kept brushing (F-RO13).
      // R24-153: re-render so the handles snap back to the committed range —
      // the drag mutated the DOM directly and the attributes never changed.
      this.addEventListener("pointercancel", () => {
        if (!dragging) return;
        dragging = null;
        this._brushPending = null;
        this.requestRender();
      });
      // Keyboard (R24-153 / WCAG 2.1.1): the focused handle is a slider.
      // ArrowLeft/Right (and Up/Down) adjust it by one step; Home/End jump to
      // the track bounds; Enter/Space commits the current selection. Each
      // adjustment is a complete transaction (start → brush → end) with the
      // numeric detail shape, matching the pointer path.
      this.addEventListener("keydown", (e) => {
        const handle = e.target && e.target.classList && e.target.classList.contains("c-brush__handle") ? e.target : null;
        const which = handle ? (handle.classList.contains("c-brush__handle--start") ? "start" : "end") : null;
        const mn = min(), mx = max();
        const step = (mx - mn) / 100 || 1;
        let ns = parseFloat(this.getAttribute("start") || "0");
        let ne = parseFloat(this.getAttribute("end") || "100");
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:brush-start", { bubbles: true, composed: true, detail: this._brushDetail() }));
          this.dispatchEvent(new CustomEvent("contour:brush-end", { bubbles: true, composed: true, detail: this._brushDetail() }));
          return;
        }
        let handled = true;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          if (which === "start") ns -= step;
          else if (which === "end") ne -= step;
          else { const w = ne - ns; ns -= step; ne = ns + w; }
        } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          if (which === "start") ns += step;
          else if (which === "end") ne += step;
          else { const w = ne - ns; ne += step; ns = ne - w; }
        } else if (e.key === "Home") {
          if (which === "end") ne = ns; else ns = mn;
        } else if (e.key === "End") {
          if (which === "start") ns = ne; else ne = mx;
        } else handled = false;
        if (!handled) return;
        e.preventDefault();
        ns = Math.max(mn, Math.min(mx, ns));
        ne = Math.max(mn, Math.min(mx, ne));
        if (ns > ne) { const t = ns; ns = ne; ne = t; }
        this.dispatchEvent(new CustomEvent("contour:brush-start", { bubbles: true, composed: true, detail: this._brushDetail() }));
        this.setAttribute("start", String(ns));
        this.setAttribute("end", String(ne));
        this.dispatchEvent(new CustomEvent("contour:brush", { bubbles: true, composed: true, detail: this._brushDetail() }));
        this.dispatchEvent(new CustomEvent("contour:brush-end", { bubbles: true, composed: true, detail: this._brushDetail() }));
      });
      // Cross-filter contract (R16-16): clear-all resets brush range.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("start") || this.hasAttribute("end")) {
          this.removeAttribute("start");
          this.removeAttribute("end");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "brush", filter: { start: null, end: null } } }));
          this.requestRender();
        }
      });
    }
  }
define("contour-brush", ContourBrush);
/**
 * Stacked Bar: web component wrapper.
 * Attributes: `segments`, `values`, `colors`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `normalize`.
 */
class ContourStackedBar extends ContourBase {
    static get observed() { return ["segments", "values", "colors", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "normalize", "cache-key", "max", "no-cache"]; }
    static get properties() { return { segments: { attribute: "segments" }, values: { attribute: "values" }, colors: { attribute: "colors" }, src: { attribute: "src" }, normalize: { attribute: "normalize" }, max: { attribute: "max" } }; }
    render() {
      this.classList.add("c-stacked-bar");
      // The bar carries a listbox of selectable segments; role=img would make
      // every one of them presentational. A named group exposes them.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Stacked bar");
      wireStates(this);
      loadRemote(this, ["segments", "values"]);
      if (renderStates(this, "stacked-bar")) return;
      Array.from(this.querySelectorAll(".c-stacked-bar__segment")).forEach((n) => n.remove());
      // Slotted content support: authored .c-stacked-bar__segment children take
      // precedence over the JSON `segments` attribute.
      const authoredSegments = Array.from(this.querySelectorAll(":scope > .c-stacked-bar__segment"));
      let segments = [];
      if (authoredSegments.length) {
        segments = authoredSegments.map((el) => ({
          label: el.getAttribute("data-title") || el.getAttribute("title") || el.textContent || "",
          value: parseFloat(el.style.inlineSize) || 0,
          color: (el.dataset && el.dataset.color) || el.style.background || undefined,
        }));
        authoredSegments.forEach((el) => el.remove());
      } else {
        const sAttr = this.getAttribute("segments");
        if (sAttr) { segments = parseArrayAttr(this, "segments", warnBadJson); }
      }
      const values = segments.map((seg) => (typeof seg === "object" ? (seg.value || 0) : Number(seg) || 0));
      const total = values.reduce((a, b) => a + b, 0) || 1;
      const normalize = this.hasAttribute("normalize");
      const denom = normalize ? total : (parseFloat(this.getAttribute("max") || String(total)) || total);
      segments.forEach((seg, i) => {
        const v = values[i];
        const el = document.createElement("div");
        el.className = "c-stacked-bar__segment";
        el.style.inlineSize = ((v / denom) * 100) + "%";
        el.style.background = safeColor((typeof seg === "object" && seg.color) ? seg.color : "var(--chart-" + ((i % 8) + 1) + ")");
        el.dataset.color = (typeof seg === "object" && seg.color) ? seg.color : el.style.background;
        el.setAttribute("data-title", (typeof seg === "object" ? (seg.label || "") : "") + " " + v);
        this.appendChild(el);
      });
      if (!segments.length) renderEmpty(this, "stacked-bar");
    }
    enhance() {}
  }
define("contour-stacked-bar", ContourStackedBar);
/**
 * Category: web component wrapper.
 * Attributes: `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 * R24-35: `search` is a clear-all signal (read in the clear-all handler, not
 * render()), so it stays in `observed` to satisfy the reads-but-observes arm;
 * it is not a reflected property.
 */
class ContourCategory extends ContourBase {
    static get observed() { return ["items", "search", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "note", "limit", "sort", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" }, note: { attribute: "note" }, limit: { attribute: "limit" }, sort: { attribute: "sort" } }; }
    render() {
      this.classList.add("c-category");
      this.setAttribute("role", "listbox");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Category");
      wireStates(this);
      loadRemote(this, ["items"]);
      if (renderStates(this, "category")) return;
      Array.from(this.querySelectorAll(".c-category__item")).forEach((n) => n.remove());
      // Slotted content support: authored .c-category__item children take
      // precedence over the JSON `items` attribute.
      const authoredItems = Array.from(this.querySelectorAll(":scope > .c-category__item"));
      let items = [];
      if (authoredItems.length) {
        authoredItems.forEach((el) => {
          const lbl = el.querySelector(".c-category__label");
          items.push({ label: lbl ? lbl.textContent : el.textContent, value: 0 });
        });
        authoredItems.forEach((el) => el.remove());
      } else {
        const iAttr = this.getAttribute("items");
        if (iAttr) { items = parseArrayAttr(this, "items", warnBadJson); }
      }
      // Top-N + sort (CARTO-inspired): optional `limit` and `sort` attributes.
      const sort = this.getAttribute("sort") || "value-desc";
      items.sort((a, b) => {
        const va = (typeof a === "object") ? (a.value || 0) : (Number(a) || 0);
        const vb = (typeof b === "object") ? (b.value || 0) : (Number(b) || 0);
        const la = (typeof a === "object") ? (a.label || a.name || "") : String(a);
        const lb = (typeof b === "object") ? (b.label || b.name || "") : String(b);
        if (sort === "value-asc") return va - vb;
        if (sort === "alpha-asc") return String(la).localeCompare(String(lb));
        if (sort === "alpha-desc") return String(lb).localeCompare(String(la));
        return vb - va; // value-desc (default)
      });
      const limit = parseInt(this.getAttribute("limit") || "0", 10);
      if (limit > 0) items = items.slice(0, limit);
      const max = items.reduce((m, it) => Math.max(m, (typeof it === "object" ? (it.value || 0) : Number(it) || 0)), 0) || 1;
      items.forEach((it, idx) => {
        const value = (typeof it === "object") ? (it.value || 0) : (Number(it) || 0);
        const label = (typeof it === "object") ? (it.label || it.name || "") : String(it);
        const item = document.createElement("div");
        item.className = "c-category__item";
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", "false");
        item.setAttribute("tabindex", idx === 0 ? "0" : "-1");
        const lbl = document.createElement("span");
        lbl.className = "c-category__label";
        lbl.textContent = label;
        const barWrap = document.createElement("div");
        barWrap.style.flex = "1";
        const bar = document.createElement("div");
        bar.className = "c-category__bar";
        bar.style.inlineSize = ((value / max) * 100) + "%";
        barWrap.appendChild(bar);
        const val = document.createElement("span");
        val.className = "c-category__value";
        val.textContent = String(value);
        item.appendChild(lbl);
        item.appendChild(barWrap);
        item.appendChild(val);
        this.appendChild(item);
      });
      if (!items.length) renderEmpty(this, "category");
      const note = this.getAttribute("note");
      let noteEl = this.querySelector(".c-category__note");
      if (note) {
        if (!noteEl) { noteEl = document.createElement("div"); noteEl.className = "c-category__note"; this.appendChild(noteEl); }
        noteEl.textContent = note;
      } else if (noteEl) {
        noteEl.remove();
      }
    }
    enhance() {
      if (this._wiredCategory) return;
      this._wiredCategory = true;
      const items = () => Array.from(this.querySelectorAll(".c-category__item"));
      const showTip = (e) => {};
      this.addEventListener("click", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-category__item") : null;
        if (!item || !this.contains(item)) return;
        const all = items();
        const idx = all.indexOf(item);
        all.forEach((o, i) => o.setAttribute("aria-selected", i === idx ? "true" : "false"));
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx, label: item.querySelector(".c-category__label") ? item.querySelector(".c-category__label").textContent : item.textContent.trim() } }));
      });
      this.addEventListener("keydown", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-category__item") : null;
        if (!item || !this.contains(item)) return;
        const all = items();
        const idx = all.indexOf(item);
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          all.forEach((o, i) => o.setAttribute("aria-selected", i === idx ? "true" : "false"));
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx, label: item.querySelector(".c-category__label") ? item.querySelector(".c-category__label").textContent : item.textContent.trim() } }));
          return;
        }
        navKey(e, all, {
          wrap: false,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => all.forEach((it, j) => it.setAttribute("tabindex", j === i ? "0" : "-1")),
          onKey: () => {
            if (e.key === "Enter" || e.key === " ") {
              const idx2 = all.indexOf(document.activeElement);
              all.forEach((o, j) => o.setAttribute("aria-selected", j === idx2 ? "true" : "false"));
              this.dispatchEvent(new CustomEvent("contour:select", {
                bubbles: true,
                composed: true,
                detail: {
                  index: idx2,
                  label: document.activeElement.querySelector(".c-category__label")
                    ? document.activeElement.querySelector(".c-category__label").textContent
                    : document.activeElement.textContent.trim()
                }
              }));
            }
          }
        });
      });
      // Cross-filter contract (R16-16): clear-all resets search filter.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("search")) {
          this.removeAttribute("search");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "category", filter: { search: null } } }));
        }
      });
    }
  }
define("contour-category", ContourCategory);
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
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Donut chart");
      wireStates(this);
      loadRemote(this, ["items", "values"]);
      if (renderStates(this, "donut")) return;
      Array.from(this.querySelectorAll(".c-donut__ring, .c-donut__center, .c-donut__list, .c-donut__empty")).forEach((n) => n.remove());
      // Slotted content support: authored .c-donut__item children take precedence
      // over the JSON `items` attribute, so consumers can compose legend rows
      // by hand instead of serialising them into an attribute.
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
      const total = values.reduce((a, b) => a + b, 0) || 1;
      const brownoutLevel = this.brownoutLevel();
      const layerColor = this.getAttribute("color");
      const shedRing = this.shed("ring", 3);
      if (!shedRing) {
        // Filled annular slices, not stroked circles (DC-3). The old ring drew
        // one <circle fill="none" stroke=…> per item, so every slice was an
        // outline: five values rendered as five monochrome rings with no
        // per-slice colour and no shape a reader could tell apart. `arcPath()`
        // already produces a real annulus sector, so each slice is a filled
        // path wearing its own `--c`.
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "c-donut__ring");
        svg.setAttribute("viewBox", "0 0 32 32");
        svg.setAttribute("role", "img");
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
          // R28-35 (CD-14): roving tabindex FROM THE FIRST RENDER — one tab
          // stop for the ring, not one per slice. The arrow-key handler roves
          // it from here; before, every slice was tabindex 0 until the first
          // arrow press, so a 12-slice donut was 12 tab stops.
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
      // Slices are focusable marks, so they need the same keyboard contract
      // the bar and point marks carry: roving tabindex, arrow traversal, and
      // Enter/Space activation. Without this the slices were tab stops with
      // no way to move between them and no way to select one (DC-3).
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
      // Series management (R16-21): support multiple series via `series` JSON
      // attribute, with per-series style (line|bar), color binding, and
      // interval control. Falls back to single `values` attribute for
      // backward compatibility.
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
          // R28-34: `style` is the GLOBAL HTML inline-CSS attribute — reading
          // it as the chart style meant `style="line"` clobbered the element's
          // CSS, and authored inline CSS was misread as a series style. The
          // namespaced `series-style` is the door now (observed, so it
          // re-renders); the legacy `style` is honoured only when its whole
          // value is exactly a style keyword, so inline CSS is never misread.
          const legacy = (this.getAttribute("style") || "").trim().toLowerCase();
          const seriesStyle = this.getAttribute("series-style") || ((legacy === "line" || legacy === "bar") ? legacy : "bar");
          series = [{ label: "Series 1", values, style: seriesStyle, color: "var(--chart-1)" }];
        }
      }
      const max = series.reduce((m, s) => { const v = Array.isArray(s.values) ? Math.max(...s.values, 0) : 0; return Math.max(m, v); }, 1);
      const min = series.reduce((m, s) => { const v = Array.isArray(s.values) ? Math.min(...s.values, 0) : 0; return Math.min(m, v); }, 0);
      const plot = document.createElement("div");
      plot.className = "c-time-series__plot";
      plot.setAttribute("part", "plot");
      series.forEach((s, si) => {
        const values = Array.isArray(s.values) ? s.values : [];
        const style = s.style || "bar";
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
            const y = 120 - ((v - min) / range) * 120;
            return x.toFixed(2) + "," + y.toFixed(2);
          }).join(" ");
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("class", "c-time-series__line");
          // R24-30: 1-based series index, matching the chart family and the
          // [data-series="1..8"] dash rules. The old 0-based value left series
          // 0 with no rule (solid) and shifted every other series by one.
          path.setAttribute("data-series", String(si + 1));
          path.setAttribute("d", "M " + pts.replace(/ /g, " L "));
          path.style.stroke = color;
          path.style.fill = "none";
          path.style.strokeWidth = "2";
          svg.appendChild(path);
          // point markers
          values.forEach((v, i) => {
            const x = (i / Math.max(1, n - 1)) * 300;
            const y = 120 - ((v - min) / range) * 120;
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
            bar.style.blockSize = ((v / max) * 100) + "%";
            bar.style.background = safeColor(color);
            bar.setAttribute("data-title", String(v));
            // A clickable, focusable mark is a button, not an image; the point
            // marks above already carry this role.
            bar.setAttribute("role", "button");
            bar.setAttribute("aria-label", label + ": " + String(v));
            bar.setAttribute("tabindex", i === 0 && si === 0 ? "0" : "-1");
            plot.appendChild(bar);
          });
        }
      });
      this.appendChild(plot);
      if (!series.length || !series.some((s) => Array.isArray(s.values) && s.values.length)) renderEmpty(this, "time-series");
      // R25-03: the note is chrome (shed ≥2); an authored axis row is chrome
      // too and sheds at marks-only (≥3). The bars/points are the marks and
      // survive every level.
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
    static get observed() { return ["rows", "columns", "values", "data", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "filter", "aggregate", "cache-key", "no-cache"]; }
    static get properties() { return { rows: { attribute: "rows" }, columns: { attribute: "columns" }, values: { attribute: "values" }, data: { attribute: "data" }, src: { attribute: "src" }, filter: { attribute: "filter" }, aggregate: { attribute: "aggregate" } }; }
    _aggregateFn(name) {
      const n = (name || "sum").toLowerCase();
      if (n === "avg" || n === "average" || n === "mean") return (vals) => vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : 0;
      if (n === "count") return (vals) => vals.length;
      if (n === "min") return (vals) => vals.length ? Math.min(...vals) : 0;
      if (n === "max") return (vals) => vals.length ? Math.max(...vals) : 0;
      return (vals) => vals.reduce((a,b)=>a+b,0);
    }
    render() {
      this.classList.add("c-pivot");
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
      filterInput.placeholder = "Filter…";
      filterInput.value = this.getAttribute("filter") || "";
      filterInput.setAttribute("aria-label", "Filter pivot");
      const aggSelect = document.createElement("select");
      aggSelect.className = "c-select c-pivot__aggregate";
      aggSelect.setAttribute("aria-label", "Aggregation");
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
      const wrap = document.createElement("div");
      wrap.className = "c-table-wrap c-pivot__wrap";
      const table = document.createElement("table");
      table.className = "c-table c-pivot__table";
      table.setAttribute("role", "grid");
      table.setAttribute("aria-rowcount", String(visibleRows.length + 1));
      table.setAttribute("aria-colcount", String(visibleCols.length + 1));
      const thead = document.createElement("thead");
      const hr = document.createElement("tr");
      const corner = document.createElement("th");
      corner.textContent = "";
      corner.setAttribute("role", "columnheader");
      corner.setAttribute("aria-label", "Row");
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
          if (!td.textContent.trim()) td.setAttribute("aria-label", "Empty");
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      this.appendChild(wrap);
    }
    enhance() {
      if (this._wiredPivot) return;
      this._wiredPivot = true;
      this.addEventListener("click", (e) => {
        const th = e.target && e.target.closest ? e.target.closest("th") : null;
        const td = e.target && e.target.closest ? e.target.closest("td") : null;
        const filterInput = e.target && e.target.closest ? e.target.closest(".c-pivot__filter") : null;
        const aggSelect = e.target && e.target.closest ? e.target.closest(".c-pivot__aggregate") : null;
        if (filterInput) return;
        if (aggSelect) return;
        if (th && this.contains(th) && th.parentElement && th.parentElement.parentElement && th.parentElement.parentElement.tagName === "THEAD") {
          this.dispatchEvent(new CustomEvent("contour:sort", { bubbles: true, composed: true, detail: { column: th.textContent.trim() } }));
          return;
        }
        if (td && this.contains(td)) {
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { row: td.dataset.row || "", col: td.dataset.col || "", value: td.textContent } }));
        }
      });
      this.addEventListener("input", (e) => {
        const fi = e.target && e.target.closest ? e.target.closest(".c-pivot__filter") : null;
        if (fi && this.contains(fi)) {
          // setAttribute alone re-renders: `filter` is in `observed`, and the
          // base class preserves focus across the rebuild. The extra direct
          // this.render() that used to sit here ran a SECOND render outside
          // that preservation path, which rebuilt the toolbar again and left
          // document.activeElement on <body> after the first keystroke (DW-3).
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
    static get observed() { return ["loading", "error", "empty", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { loading: { attribute: "loading" }, error: { attribute: "error" }, empty: { attribute: "empty" }, retry: { attribute: "retry" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-widget-state");
      wireStates(this);
      loadRemote(this, []);
      if (renderStates(this, "widget-state")) return;
      // if no state, render slotted content (already in DOM)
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
      lbl.textContent = "Level " + level;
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
      // The block's two parts are `__item` and `__value`: the label is the text
      // the item opens with, and the value is the span inside it. There is no
      // `__row` and no `__key` — the separators between items are CSS `::before`.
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
        // Default two-hue ramp (blue×red) when no colors attribute is provided,
        // so a no-colors instance still encodes a bivariate relationship rather
        // than rendering a uniform surface-2 matrix.
        if (!colors.length) {
          const defaultRamp = ["#e8e8e8","#b5c0da","#2a5a99","#e4acac","#b07f99","#2d3a6b","#c85a5a","#994d6e","#2a1a30"];
          colors = defaultRamp.slice(0, size * size);
        }
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const cell = document.createElement("div");
            cell.className = `${this._bvBlock}__cell`;
            cell.setAttribute("role", "button");
            // R24-33: roving tabindex — one tab stop for the whole matrix, not
            // one per cell. A 12×12 grid was 144 tab stops; ArrowRight moves
            // focus to the next cell and rewrites the single "0" onto it.
            cell.setAttribute("tabindex", (r === 0 && c === 0) ? "0" : "-1");
            // R24-33: name the axes the reader actually gets, matching the
            // subclass: "Density 2 of 3, Income 2 of 3". Rows count from the
            // bottom, matching the palette order below.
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
      // R24-33: roving arrow-key navigation. The matrix renders with one
      // tabindex=0 (top-left) and the rest -1; ArrowRight/Down advance and
      // ArrowLeft/Up retreat, Home/End jump to the corners. Without this the
      // nine cells were nine tab stops with no way to move between them.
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
        renderEmpty(this, "threshold");
        return;
      }
      // R24-34: publish the meter's value range. The fill is the value, the
      // target is the goal; both are numbers, so the meter announces a real
      // percentage rather than a bare string.
      const numValue = Number(rValue);
      if (Number.isFinite(numValue)) {
        this.setAttribute("aria-valuenow", String(numValue));
        this.setAttribute("aria-valuemin", "0");
        this.setAttribute("aria-valuemax", "100");
      } else {
        this.removeAttribute("aria-valuenow");
        this.removeAttribute("aria-valuemin");
        this.removeAttribute("aria-valuemax");
      }
      if (label) this.setAttribute("aria-valuetext", label);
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
 * Legend: web component wrapper.
 * Attributes: `title`, `ramp`, `scale`, `items`, `method`, `norm`, `selectable`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `glyphs`, `thresholds`, `breaks`, `no-data-color`, `size`, `table`, `classification`, `audit`, `continuous`, `ends`, `caption`.
 */
class ContourLegend extends ContourBase {
    static get observed() { return ["title", "ramp", "scale", "items", "method", "norm", "selectable", "brownout", "brownout-level", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "glyphs", "thresholds", "breaks", "no-data-color", "no-data-label", "size", "table", "classification", "audit", "continuous", "ends", "caption", "graduated", "cache-key", "no-cache"]; }
    static get properties() { return { title: { attribute: "title" }, ramp: { attribute: "ramp" }, scale: { attribute: "scale" }, items: { attribute: "items" }, method: { attribute: "method" }, norm: { attribute: "norm" }, selectable: { attribute: "selectable", type: Boolean }, src: { attribute: "src" }, graduated: { attribute: "graduated", type: Boolean } }; }
    render() {
      this.classList.add("c-legend");
      const graduated = this.hasAttribute("graduated");
      if (graduated) this.classList.add("c-legend--graduated");
      const continuous = this.hasAttribute("continuous");
      if (continuous || this.hasAttribute("selectable")) {
        this.setAttribute("role", "group");
      } else {
        this.setAttribute("role", "list");
      }
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "legend")) return;
      // Selectable legends (BY-41): items become toggle buttons with
      // aria-pressed, and the sheet's existing `.c-legend--interactive` rules
      // (hover, dim when pressed=false) apply.
      const selectable = this.hasAttribute("selectable");
      // R24-32: the sheet's `.c-legend--interactive` rules (hover, dim when
      // pressed=false) never applied because the host never carried the class.
      if (selectable) this.classList.add("c-legend--interactive");
      else this.classList.remove("c-legend--interactive");
      // Slotted content support: authored .c-legend__item children take
      // precedence over the JSON `items` attribute.
      const authoredLegendItems = Array.from(this.querySelectorAll(":scope > .c-legend__item"));
      let items = remoteData(this, "items");
      if (authoredLegendItems.length) {
        items = JSON.stringify(authoredLegendItems.map((el) => {
          const sw = el.querySelector(".c-legend__swatch");
          const lbl = el.querySelector(".c-legend__label") || el;
          return { label: lbl ? lbl.textContent.trim() : el.textContent.trim(), color: sw ? (sw.dataset && sw.dataset.color) || sw.style.background || undefined : undefined };
        }));
        authoredLegendItems.forEach((el) => el.remove());
      }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-legend__title", () => { const el = document.createElement("div"); el.className = "c-legend__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-legend__title");
        if (t) t.remove();
      }
      if (items) {
        try {
          const parsed = JSON.parse(items);
          const list = this.ensure(".c-legend__items", () => { const el = document.createElement("div"); el.className = "c-legend__items"; return el; });
          if (this.hasAttribute("selectable")) {
            list.setAttribute("role", "group");
          } else {
            // Host already has role="list"; inner container should be generic
            list.removeAttribute("role");
          }
          if (title) list.setAttribute("aria-label", title);
          list.innerHTML = "";
          parsed.forEach((it) => {
            const label = typeof it === "string" ? it : (it.label || String(it));
            const key = typeof it === "string" ? it : (it.key || it.label || String(it));
            const item = document.createElement("div");
            item.className = "c-legend__item";
            item.setAttribute("tabindex", "-1");
            if (selectable) {
              item.setAttribute("role", "button");
              // R24-32: restore the pressed state from the host's set so a
              // re-render (title/items change) does not reset every item to
              // pressed=true. The set tracks UNPRESSED keys; empty = all pressed.
              const unpressed = this._legendUnpressed && this._legendUnpressed.has(key);
              item.setAttribute("aria-pressed", unpressed ? "false" : "true");
              item.dataset.key = key;
            } else {
              item.setAttribute("role", "listitem");
              // aria-selected is not valid on role="listitem"; omit for non-selectable legends
            }
            const sw = document.createElement("span");
            if (graduated) {
              sw.className = "c-legend__swatch c-legend__swatch--graduated";
              const gSize = it && it.size != null ? it.size : (it && it.value != null ? it.value : 1);
              const sizePx = Math.max(6, Math.min(24, parseFloat(gSize) * 4));
              sw.style.inlineSize = sizePx + "px";
              sw.style.blockSize = sizePx + "px";
            } else {
              sw.className = "c-legend__swatch";
            }
            if (it && it.color) { const safe = safeColor(it.color); if (safe) { sw.style.background = safe; sw.dataset.color = safe; } }
            item.appendChild(sw);
            // graduated break label
            if (graduated && (it && it.break != null)) {
              const bl = document.createElement("span");
              bl.className = "c-legend__break-label";
              bl.textContent = String(it.break);
              item.appendChild(bl);
            }
            // geometry glyph
             const glyphShape = (it && (it.shape || it.marker || it.glyph)) || this.getAttribute("glyphs");
             if (glyphShape) {
               const g = document.createElement("span");
               g.className = "c-legend__glyph";
               g.setAttribute("part", "glyph");
               g.textContent = glyphShape === "circle" ? "●" : glyphShape === "square" ? "■" : glyphShape === "triangle" ? "▲" : glyphShape === "diamond" ? "◆" : glyphShape === "star" ? "★" : String(glyphShape);
               if (it && it.size != null) g.style.fontSize = (typeof it.size === "number" ? it.size + "px" : String(it.size));
               item.appendChild(g);
             }
            // threshold break marker
            if (it && it.break != null) {
              const b = document.createElement("span");
              b.className = "c-legend__break";
              b.textContent = String(it.break);
              item.appendChild(b);
            }
             const lbl = document.createElement("span");
             // R25-15: the bare item label, addressable two ways — the class
             // the authored-item parser already reads, and a data attribute
             // the toggle handler reads so glyph/break/caption siblings can
             // never pollute the event's identity.
             lbl.className = "c-legend__label";
             lbl.textContent = label;
             item.dataset.label = label;
             item.appendChild(lbl);
             // caption (source-and-method line)
             const caption = (typeof it === "object" && it) ? (it.caption || it.note || "") : "";
             if (caption) {
               const cap = document.createElement("span");
               cap.className = "c-legend__caption";
               cap.textContent = caption;
               item.appendChild(cap);
             }
             // threshold mark: outline on swatches that begin at a threshold
             if (it && (it.threshold || it.break != null)) {
               sw.style.outline = "2px solid var(--color-border-strong)";
             }
            list.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        const list = this.querySelector(".c-legend__items");
        if (list) list.remove();
        const hasOther = this.getAttribute("title") || this.getAttribute("ramp") || this.getAttribute("scale") || this.getAttribute("method") || this.getAttribute("norm");
        if (!hasOther) {
          renderEmpty(this, "legend");
        }
      }
       // caption as option description (aria-describedby), not part of name
       const caption = this.getAttribute("caption");
       let captionEl = this.querySelector(".c-legend__caption");
       if (caption) {
         if (!captionEl) { captionEl = document.createElement("span"); captionEl.className = "c-legend__caption"; this.appendChild(captionEl); }
         captionEl.id = captionEl.id || contourId("legend-caption");
         captionEl.textContent = caption;
         captionEl.style.position = "absolute"; captionEl.style.width = "1px"; captionEl.style.height = "1px"; captionEl.style.overflow = "hidden"; captionEl.style.clip = "rect(0,0,0,0)";
       } else if (captionEl) {
         // The caption is going away, so an option that described itself with
         // it would point at nothing. Drop the id from every option first.
         const gone = captionEl.id;
         captionEl.remove();
         if (gone) this.querySelectorAll(".c-legend__item").forEach((o) => {
           const db = (o.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== gone);
           if (db.length) o.setAttribute("aria-describedby", db.join(" "));
           else o.removeAttribute("aria-describedby");
         });
       }
        // single tab stop: first option (selectable legends only). Non-selectable
        // legend items are not tab stops (R24-87).
        const _items = this.querySelector(".c-legend__items");
        if (_items) {
          const opts = Array.from(_items.querySelectorAll(".c-legend__item"));
          if (selectable) opts.forEach((o, i) => o.setAttribute("tabindex", i === 0 ? "0" : "-1"));
          else opts.forEach((o) => o.setAttribute("tabindex", "-1"));
          if (captionEl) opts.forEach((o) => o.setAttribute("aria-describedby", captionEl.id));
        }
       // no-data entry from palette / no-data-color
       const ndColor = this.getAttribute("no-data-color");
       const ndLabel = this.getAttribute("no-data-label") || "No data";
       if (ndColor) {
         let nd = this.querySelector(".c-legend__no-data");
         if (!nd) { nd = document.createElement("div"); nd.className = "c-legend__no-data"; this.appendChild(nd); }
         nd.setAttribute("part", "no-data");
         nd.setAttribute("aria-label", ndLabel);
         nd.textContent = ndLabel;
         const glyph = document.createElement("span");
         glyph.className = "glyph";
         glyph.style.background = safeColor(ndColor);
         glyph.dataset.color = ndColor;
         nd.prepend(glyph);
       } else {
         const nd = this.querySelector(".c-legend__no-data");
         if (nd) nd.remove();
       }
       // audit notice
       const audit = this.getAttribute("audit");
       if (audit) {
         const a = this.ensure(".c-legend__audit", () => { const el = document.createElement("div"); el.className = "c-legend__audit"; return el; });
         a.textContent = audit;
       } else {
         const a = this.querySelector(".c-legend__audit");
         if (a) a.remove();
       }
       // continuous variant: ramp with two ends labelled
       if (this.hasAttribute("continuous")) {
         const ends = this.getAttribute("ends");
         let parsedEnds = null;
         if (ends) { try { parsedEnds = JSON.parse(ends); } catch (e) { parsedEnds = ends.split(","); } }
         if (Array.isArray(parsedEnds) && parsedEnds.length >= 2) {
           const r = this.ensure(".c-legend__ramp", () => { const el = document.createElement("div"); el.className = "c-legend__ramp"; return el; });
           // labels
           let left = this.querySelector(".c-legend__ramp-label--start");
           if (!left) { left = document.createElement("span"); left.className = "c-legend__ramp-label c-legend__ramp-label--start"; r.appendChild(left); }
           left.textContent = parsedEnds[0];
           let right = this.querySelector(".c-legend__ramp-label--end");
           if (!right) { right = document.createElement("span"); right.className = "c-legend__ramp-label c-legend__ramp-label--end"; r.appendChild(right); }
           right.textContent = parsedEnds[parsedEnds.length - 1];
         }
       }
       // size variant: differently-sized glyphs
       const sizeAttr = this.getAttribute("size");
       if (sizeAttr) {
         const sc = this.ensure(".c-legend__size", () => { const el = document.createElement("div"); el.className = "c-legend__size"; return el; });
         sc.textContent = sizeAttr;
       } else {
         const sc = this.querySelector(".c-legend__size");
         if (sc) sc.remove();
       }
       // classification line
       const classification = this.getAttribute("classification");
       if (classification) {
         const c = this.ensure(".c-legend__classification", () => { const el = document.createElement("div"); el.className = "c-legend__classification"; return el; });
         c.textContent = classification;
       } else {
         const c = this.querySelector(".c-legend__classification");
         if (c) c.remove();
       }
       // data table (collapsible)
       const tableAttr = this.getAttribute("table");
       if (tableAttr) {
         let parsed = null;
         try { parsed = JSON.parse(tableAttr); } catch (e) { parsed = null; }
         if (Array.isArray(parsed)) {
           let det = this.querySelector(".c-legend__table-wrap");
           if (!det) { det = document.createElement("details"); det.className = "c-legend__table-wrap"; this.appendChild(det); }
           det.innerHTML = "";
           const sum = document.createElement("summary"); sum.textContent = labelText(this, "data-table", "Data table"); det.appendChild(sum);
           const tbl = document.createElement("table"); tbl.className = "c-legend__table";
           const tbody = document.createElement("tbody");
           parsed.forEach((row) => {
             const tr = document.createElement("tr");
             const cells = Array.isArray(row) ? row : [row.label ?? row.key ?? "", row.value ?? ""];
             cells.forEach((cell) => { const td = document.createElement("td"); td.textContent = cell; tr.appendChild(td); });
             tbody.appendChild(tr);
           });
           tbl.appendChild(tbody);
           det.appendChild(tbl);
         }
       } else {
         const det = this.querySelector(".c-legend__table-wrap");
         if (det) det.remove();
       }
       // size variant on glyphs
       if (items) {
         // apply size to glyphs already rendered? handled below via re-render not needed
       }
       const method = this.getAttribute("method");
      if (method) {
        const m = this.ensure(".c-legend__method", () => { const el = document.createElement("div"); el.className = "c-legend__method"; return el; });
        m.textContent = method;
      } else {
        const m = this.querySelector(".c-legend__method");
        if (m) m.remove();
      }
      const norm = this.getAttribute("norm");
      if (norm) {
        const n = this.ensure(".c-legend__norm", () => { const el = document.createElement("span"); el.className = "c-legend__norm"; return el; });
        n.textContent = norm;
      } else {
        const n = this.querySelector(".c-legend__norm");
        if (n) n.remove();
      }
       const ramp = this.getAttribute("ramp");
       if (ramp) {
         const r = this.ensure(".c-legend__ramp", () => { const el = document.createElement("div"); el.className = "c-legend__ramp"; return el; });
         r.style.background = safeColor(ramp);
         // ramp routing: equal-width segments with break labels
         const breaksAttr = this.getAttribute("breaks");
         if (breaksAttr) {
           let breaks = null;
           try { breaks = JSON.parse(breaksAttr); } catch (e) { breaks = breaksAttr.split(",").map((s) => s.trim()); }
           if (Array.isArray(breaks)) {
             // remove old segments
             Array.from(r.querySelectorAll(".c-legend__ramp-segment")).forEach((n) => n.remove());
             breaks.forEach((b, i) => {
               const seg = document.createElement("span");
               seg.className = "c-legend__ramp-segment";
               seg.style.flex = "1";
               const lbl = document.createElement("span");
               lbl.className = "c-legend__ramp-break";
               lbl.textContent = String(b);
               seg.appendChild(lbl);
               r.appendChild(seg);
             });
           }
         }
       } else {
         const r = this.querySelector(".c-legend__ramp");
         if (r) r.remove();
       }
      const scale = this.getAttribute("scale");
      if (scale) {
        const sc = this.ensure(".c-legend__scale", () => { const el = document.createElement("div"); el.className = "c-legend__scale"; return el; });
        sc.textContent = scale;
      } else {
        const sc = this.querySelector(".c-legend__scale");
        if (sc) sc.remove();
      }
      // R25-03: a legend is chart chrome. Level ≥2 sheds the decorative
      // ramp/scale/caption rows; level ≥3 (marks-only elsewhere) sheds the
      // item list too. Hidden, not removed: the items carry the toggle state
      // (aria-pressed) a consumer's crossfilter still reads at level 3.
      const shedChrome = this.shed("chrome", 2);
      const shedItems = this.shed("items", 3);
      [".c-legend__ramp", ".c-legend__scale"].forEach((sel) => {
        const n = this.querySelector(sel);
        if (n) n.style.display = shedChrome ? "none" : "";
      });
      this.querySelectorAll(".c-legend__caption").forEach((n) => { n.style.display = shedChrome ? "none" : ""; });
      const legendList = this.querySelector(".c-legend__items");
      if (legendList) legendList.style.display = shedItems ? "none" : "";
    }
    enhance() {
      if (this._wiredLegend) return;
      this._wiredLegend = true;
      this.addEventListener("click", (e) => {
        // R24-32: read selectable PER-CLICK, not captured in enhance. If the
        // attribute is added/removed after enhance() runs, the handler still
        // uses the old value (LS-5 consumer-documented 1.8.1 behavioral break).
        if (!this.hasAttribute("selectable")) return;
        const btn = e.target && e.target.closest ? e.target.closest(".c-legend__item") : null;
        if (!btn || !this.contains(btn)) return;
        const pressed = btn.getAttribute("aria-pressed") !== "true";
        btn.setAttribute("aria-pressed", String(pressed));
        // R24-32: persist the pressed state on the host so a re-render restores
        // it. The set tracks UNPRESSED keys (empty = all pressed by default).
        this._legendUnpressed = this._legendUnpressed || new Set();
        const toggleKey = btn.dataset.key || btn.textContent.trim();
        if (toggleKey) { if (pressed) this._legendUnpressed.delete(toggleKey); else this._legendUnpressed.add(toggleKey); }
        const items = Array.from(this.querySelectorAll(".c-legend__item"));
        const index = items.indexOf(btn);
        // R25-15: the event's label is the BARE item label. Whole-item
        // textContent concatenated the glyph symbol, break label and caption
        // into the identity consumers match on ("●Alpha" instead of "Alpha").
        // Read the label the render recorded; the span and the full text are
        // fallbacks for hand-authored items that predate the data attribute.
        const labelSpan = btn.querySelector(".c-legend__label");
        const bare = btn.dataset.label
          || (labelSpan ? labelSpan.textContent.trim() : btn.textContent.trim());
        this.dispatchEvent(new CustomEvent("contour:legend-toggle", {
          detail: { label: bare, key: btn.dataset.key || bare, pressed, index },
          bubbles: true,
          composed: true,
        }));
        this.dispatchEvent(new CustomEvent("contour:select", {
          detail: { label: bare, key: btn.dataset.key || bare, value: btn.dataset.key || bare },
          bubbles: true,
          composed: true,
        }));
      });
      // emit style-resolved once on enhance
      try {
        let parsed = null;
        try { parsed = JSON.parse(this.getAttribute("items") || "null"); } catch (e) { parsed = this.getAttribute("items"); }
        this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: this.getAttribute("items"), items: parsed }, bubbles: true, composed: true }));
      } catch (e) {}
      // break-change delegated
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList && t.classList.contains("c-legend__break-input")) {
          this.dispatchEvent(new CustomEvent("contour:break-change", { detail: { value: t.value }, bubbles: true, composed: true }));
        }
      });
      // keyboard nav (listbox) - only for selectable legends. R24-32: read
      // selectable PER-EVENT, like the click handler, so adding or removing
      // the attribute after enhance() still governs keyboard nav.
      this.addEventListener("keydown", (e) => {
        if (!this.hasAttribute("selectable")) return;
        const items = Array.from(this.querySelectorAll(".c-legend__item"));
        if (!items.length) return;
        const active = document.activeElement;
        const idx = items.indexOf(active);
        if (e.key === "Escape") {
          // clear selection
          items.forEach((o) => o.setAttribute("aria-pressed", "false"));
          this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true }));
          return;
        }
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          // type-ahead
          if (items.length > 7) {
            const start = idx >= 0 ? idx + 1 : 0;
            for (let i = 0; i < items.length; i++) {
              const ii = (start + i) % items.length;
              const txt = (items[ii].textContent || "").trim().toLowerCase();
              if (txt.startsWith(e.key.toLowerCase())) {
                e.preventDefault();
                items[ii].focus();
                items.forEach((o,j)=>o.setAttribute("tabindex", j===ii?"0":"-1"));
                break;
              }
            }
          }
          return;
        }
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (active && active.classList.contains("c-legend__item")) {
            active.click();
          }
          return;
        }
        navKey(e, items, {
          wrap: true,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => items.forEach((o, j) => o.setAttribute("tabindex", j === i ? "0" : "-1")),
          onKey: () => {}
        });
      });
      // Cross-filter contract (R16-16): clear-all resets legend selection.
      this.addEventListener("contour:clear-all", () => {
        const items = Array.from(this.querySelectorAll(".c-legend__item"));
        let changed = false;
        items.forEach((o) => {
          if (o.getAttribute("role") === "button" && o.getAttribute("aria-pressed") === "true") {
            o.setAttribute("aria-pressed", "false");
            changed = true;
          }
        });
        if (changed) {
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "legend", filter: { selection: null } } }));
        }
      });
    }
  }
define("contour-legend", ContourLegend);
/**
 * Measure: web component wrapper.
 * Attributes: `label`, `value`, `point`, `line`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourMeasure extends ContourBase {
    static get observed() { return ["label", "value", "point", "line", "unit", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, value: { attribute: "value" }, point: { attribute: "point" }, line: { attribute: "line" }, unit: { attribute: "unit" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-measure");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", "Measure");
      wireStates(this);
      loadRemote(this, ["label", "value", "point", "line"]);
      if (renderStates(this, "measure")) return;
      const rLabel = remoteData(this, "label");
      const rValue = remoteData(this, "value");
      const rPoint = remoteData(this, "point");
      const rLine = remoteData(this, "line");
      if (!rLabel && !rValue && !rPoint && !rLine) {
        renderEmpty(this, "measure");
        return;
      }
      if (rLabel) {
        const l = this.ensure(".c-measure__label", () => { const el = document.createElement("span"); el.className = "c-measure__label"; return el; });
        l.textContent = rLabel;
      } else {
        const l = this.querySelector(".c-measure__label");
        if (l) l.remove();
      }
      if (rValue) {
        const r = this.ensure(".c-measure__readout", () => { const el = document.createElement("span"); el.className = "c-measure__readout"; return el; });
        r.textContent = rValue;
      } else {
        const r = this.querySelector(".c-measure__readout");
        if (r) r.remove();
      }
      // unit selector
      let sel = this.querySelector(".c-measure__unit-select");
      if (!sel) { sel = document.createElement("select"); sel.className = "c-measure__unit-select"; sel.setAttribute("aria-label", labelText(this, "unit", "Unit")); sel.setAttribute("data-contour-label", "true"); this.appendChild(sel); }
      ["m","km","mi","ft"].forEach((u) => {
        if (!sel.querySelector('option[value="' + u + '"]')) { const o = document.createElement("option"); o.value = u; o.textContent = u; sel.appendChild(o); }
      });
      const curUnit = this._measureUnit !== undefined ? this._measureUnit : this.getAttribute("unit");
      if (curUnit && sel.querySelector('option[value="' + curUnit + '"]')) sel.value = curUnit;
      if (rPoint) {
        const p = this.ensure(".c-measure__point", () => { const el = document.createElement("span"); el.className = "c-measure__point"; return el; });
        p.textContent = rPoint;
      } else {
        const p = this.querySelector(".c-measure__point");
        if (p) p.remove();
      }
      if (!rLine) {
        const svg = this.querySelector("svg");
        if (svg) svg.remove();
        return;
      }
      if (rLine) {
        const ln = this.ensure(".c-measure__line", () => { const el = document.createElement("span"); el.className = "c-measure__line"; return el; });
        ln.style.inlineSize = rLine;
      } else {
        const ln = this.querySelector(".c-measure__line");
        if (ln) ln.remove();
      }
    }
    enhance() {
      if (this._wiredMeasure) return;
      this._wiredMeasure = true;
      this.addEventListener("change", (e) => {
        const sel = e.target && e.target.closest ? e.target.closest(".c-measure__unit-select") : null;
        if (sel && this.contains(sel)) {
          // Hold the user's choice in a private field, not the observed `unit`
          // attribute: writing an attribute the element observes re-enters
          // render. The select already shows the value; render reads the field.
          this._measureUnit = sel.value;
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { unit: sel.value } }));
        }
      });
    }
  }
define("contour-measure", ContourMeasure);
/**
 * Timeline: web component wrapper.
 * Attributes: `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourTimeline extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-timeline");
      // Native list semantics: an <ol> with <li> items, not a role="list" on a
      // <div> recreating the platform's list numbering and association.
      let list = this.querySelector(".c-timeline__list");
      if (!list) { list = document.createElement("ol"); list.className = "c-timeline__list"; list.setAttribute("aria-label", this.getAttribute("aria-label") || "Timeline"); this.appendChild(list); }
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "timeline")) return;
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-timeline__item"));
      const items = remoteData(this, "items");
      if (items && !authored.length) {
        Array.from(list.querySelectorAll(".c-timeline__item")).forEach((n) => n.remove());
        try {
          const parsed = JSON.parse(items);
          parsed.forEach((it, idx) => {
            const item = document.createElement("li");
            item.className = "c-timeline__item";
            item.setAttribute("tabindex", idx === 0 ? "0" : "-1");
            if (it.time) {
              const t = document.createElement("time");
              t.className = "c-timeline__time";
              t.setAttribute("datetime", String(it.time));
              t.textContent = it.time;
              item.appendChild(t);
            }
            if (it.title) {
              const ti = document.createElement("div");
              ti.className = "c-timeline__title";
              ti.textContent = it.title;
              item.appendChild(ti);
            }
            if (it.text) {
              const tx = document.createElement("div");
              tx.className = "c-timeline__text";
              tx.textContent = it.text;
              item.appendChild(tx);
            }
            list.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!authored.length) {
        renderEmpty(this, "timeline");
      }
     }
     enhance() {
       if (this._wiredTimeline) return;
       this._wiredTimeline = true;
       const items = Array.from(this.querySelectorAll(".c-timeline__item"));
       items.forEach((it, i) => it.setAttribute("tabindex", i === 0 ? "0" : "-1"));
       this.addEventListener("click", (e) => {
         const item = e.target && e.target.closest ? e.target.closest(".c-timeline__item") : null;
         if (!item || !this.contains(item)) return;
         const items = Array.from(this.querySelectorAll(".c-timeline__item"));
         const idx = items.indexOf(item);
         this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx } }));
       });
        this.addEventListener("keydown", (e) => {
          const items = Array.from(this.querySelectorAll(".c-timeline__item"));
          if (!items.length) return;
          navKey(e, items, { wrap: false, homeEnd: true, onNavigate: (i) => items.forEach((it, j) => it.setAttribute("tabindex", j === i ? "0" : "-1")), onKey: () => { if (e.key === "Enter" || e.key === " ") this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: items.indexOf(document.activeElement) } })); } });
        });
     }
  }
define("contour-timeline", ContourTimeline);
/**
 * Heatmap: web component wrapper.
 * Attributes: `cells`, `count`, `legend`, `empty`, `loading`, `values`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourHeatmap extends ContourBase {
    static get observed() { return ["cells", "count", "legend", "brownout", "brownout-level", "empty", "loading", "values", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "dir", "no-cache"]; }
    static get properties() { return { cells: { attribute: "cells" }, count: { attribute: "count" }, legend: { attribute: "legend" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-heatmap");
      if (!this.hasAttribute("role")) this.setAttribute("role", "grid");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Heatmap");
      wireStates(this);
      loadRemote(this, "cells");
      if (renderStates(this, "heatmap")) return;
      // Slotted content support: authored .c-heatmap__cell children take
      // precedence over the generated grid.
      const authoredCells = Array.from(this.querySelectorAll(":scope > .c-heatmap__cell"));
      if (authoredCells.length) {
        const cols = Math.ceil(Math.sqrt(authoredCells.length));
        this.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
        this.style.inlineSize = "16rem";
        // Wrap authored cells in rows so gridcells have a required row parent
        let row = null;
        let col = 0;
        const newRow = () => { row = document.createElement("div"); row.setAttribute("role", "row"); this.appendChild(row); col = 0; };
        newRow();
        authoredCells.forEach((cell) => {
          cell.setAttribute("role", "gridcell");
          row.appendChild(cell);
          col++;
          if (col === cols) newRow();
        });
      } else {
        Array.from(this.querySelectorAll(".c-heatmap__cell")).forEach((n) => n.remove());
        const count = Math.min(200, Math.max(0, parseInt(this.getAttribute("cells") || this.getAttribute("count") || "0", 10) || 0));
        const cols = count > 0 ? Math.ceil(Math.sqrt(count)) : 1;
        this.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
        this.style.inlineSize = "16rem";
        if (count > 0) {
         let values = [];
         try { values = JSON.parse(this.getAttribute("values") || "[]"); } catch (e) { values = []; }
         // Value → colour encoding (DC-2). The cells used to be painted
         // `--color-surface-1` and nothing else, so nine cells carrying nine
         // different values rendered as nine identical white boxes: the
         // component's entire premise — magnitude shown as colour — was absent.
         // Values are normalised to a sequential band (`--chart-seq-1..7`, the
         // system's ordered ramp) and the cell's `--c` drives its background.
         // Non-numeric and missing cells fall back to the empty surface, so a
         // sparse grid still reads as "no data here" rather than as a value.
         const nums = values.map((v) => {
           const n = Number(v);
           return Number.isFinite(n) ? n : null;
         });
         const present = nums.filter((n) => n !== null);
         const dMin = present.length ? Math.min.apply(null, present) : 0;
         const dMax = present.length ? Math.max.apply(null, present) : 0;
         const dRange = dMax - dMin;
         const bandFor = (n) => {
           if (n === null) return 0;
           if (dRange <= 0) return 4; // every value equal: one mid band
           return Math.min(7, 1 + Math.floor(((n - dMin) / dRange) * 7));
         };
         let row = null;
         let col = 0;
         const newRow = () => { row = document.createElement("div"); row.setAttribute("role", "row"); this.appendChild(row); col = 0; };
         newRow();
           for (let i = 0; i < count; i++) {
            const cell = document.createElement("div");
            cell.className = "c-heatmap__cell";
            cell.setAttribute("role", "gridcell");
            cell.setAttribute("tabindex", i === 0 ? "0" : "-1");
            cell.dataset.index = String(i);
            const band = bandFor(nums[i]);
            if (band) {
              cell.style.setProperty("--c", "var(--chart-seq-" + band + ")");
              cell.dataset.band = String(band);
            }
            if (values[i] !== undefined) cell.setAttribute("data-title", String(values[i]));
            row.appendChild(cell);
            col++;
            if (col === cols && i < count - 1) newRow();
          }
          // R25-03: tooltip sheds at level ≥2; the hover/focus handlers
          // re-query it per event and no-op when absent. The cells are the
          // marks and survive every level.
          if (this.shed("tooltip", 2)) {
            const oldTip = this.querySelector(".c-heatmap__tooltip");
            if (oldTip) oldTip.remove();
          } else {
            const tip = this.ensure(".c-heatmap__tooltip", () => { const el = document.createElement("div"); el.className = "c-heatmap__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); el.id = contourId("heatmap-tip"); return el; });
            tip.setAttribute("hidden", "");
          }
       } else if (!authoredCells.length) {
         renderEmpty(this, "heatmap");
       }
      }
       // R25-03: the legend bar is chrome — shed at level ≥2.
       if (this.hasAttribute("legend") && !this.shed("legend", 2)) {
        const leg = this.ensure(".c-heatmap__legend", () => {
          const el = document.createElement("div");
          el.className = "c-heatmap__legend";
          const bar = document.createElement("div");
          bar.className = "c-heatmap__legend-bar";
          el.appendChild(bar);
          return el;
        });
      } else {
        const leg = this.querySelector(".c-heatmap__legend");
        if (leg) leg.remove();
      }
     }
    enhance() {
      if (this._wiredHeatmap) return;
      this._wiredHeatmap = true;
      const cells = () => Array.from(this.querySelectorAll(".c-heatmap__cell"));
      // The tip is rebuilt on every render (the base wipes generated children),
      // so handlers re-query it per event (rule 12) — a captured node would be
      // detached after the first re-render and the tooltip would silently die.
      const showTip = (e) => {
        const tip = this.querySelector(".c-heatmap__tooltip");
        if (!tip) return;
        const cell = e.target && e.target.closest ? e.target.closest(".c-heatmap__cell") : null;
        if (!cell || !this.contains(cell)) { tip.setAttribute("hidden", ""); return; }
        const title = cell.getAttribute("data-title") || cell.getAttribute("title");
        if (title) tip.textContent = title;
        else tip.textContent = labelText(this, "cell", "Cell") + " " + (cell.dataset.index || "");
        const rect = this.getBoundingClientRect();
        const cr = cell.getBoundingClientRect();
        this.style.position = this.style.position || "relative";
        // Logical positioning (BY-48): the CSS positions the tip through the
        // --chart-tip-* tokens, the same contract the chart tooltip uses, so
        // the block flips with dir="rtl" instead of staying pinned to the
        // physical left edge of an RTL host.
        tip.style.setProperty("--chart-tip-inline-start", (cr.left - rect.left + cr.width / 2) + "px");
        tip.style.setProperty("--chart-tip-block-start", (cr.top - rect.top) + "px");
        tip.removeAttribute("hidden");
      };
      const hideTip = () => {
        const tip = this.querySelector(".c-heatmap__tooltip");
        if (tip) tip.setAttribute("hidden", "");
      };
      this.addEventListener("mouseover", showTip);
      this.addEventListener("mouseout", (e) => {
        if (!e.relatedTarget || !this.contains(e.relatedTarget)) hideTip();
       });
       this.addEventListener("focusin", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-heatmap__cell") : null;
        if (cell && this.contains(cell)) {
          showTip({ target: cell });
          const tip = this.querySelector(".c-heatmap__tooltip");
          if (tip && tip.id) cell.setAttribute("aria-describedby", tip.id);
        }
      });
       this.addEventListener("focusout", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-heatmap__cell") : null;
        if (cell && this.contains(cell)) cell.removeAttribute("aria-describedby");
        if (!this.contains(e.relatedTarget)) hideTip();
       });
       this.addEventListener("keydown", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-heatmap__cell") : null;
        if (!cell || !this.contains(cell)) return;
        const list = cells();
        const idx = list.indexOf(cell);
        let next = -1;
        const rtl = (this.getAttribute("dir") || document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl";
        if (e.key === "ArrowRight") next = rtl ? Math.max(idx - 1, 0) : Math.min(idx + 1, list.length - 1);
        else if (e.key === "ArrowLeft") next = rtl ? Math.min(idx + 1, list.length - 1) : Math.max(idx - 1, 0);
        else if (e.key === "ArrowDown") next = Math.min(idx + Math.ceil(Math.sqrt(list.length)), list.length - 1);
        else if (e.key === "ArrowUp") next = Math.max(idx - Math.ceil(Math.sqrt(list.length)), 0);
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = list.length - 1;
        else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: 1, index: idx } }));
          return;
        }
        if (next >= 0 && next !== idx) {
          e.preventDefault();
          list.forEach((c, i) => c.setAttribute("tabindex", i === next ? "0" : "-1"));
          try { list[next].focus(); } catch (e) {}
        }
      });
      this.addEventListener("click", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-heatmap__cell") : null;
        if (!cell || !this.contains(cell)) return;
        const idx = cells().indexOf(cell);
        if (idx >= 0) this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: 1, index: idx } }));
      });
    }
  }
define("contour-heatmap", ContourHeatmap);
/**
 * Compare: web component wrapper.
 * Attributes: `no`, `text`, `yes`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourCompare extends ContourBase {
    static get observed() { return ["no", "text", "yes", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { no: { attribute: "no" }, text: { attribute: "text" }, yes: { attribute: "yes" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-compare");
      this.setAttribute("role", "group");
      // R24-36: avoid clobbering author-provided aria-label; track auto-set value
      const name = "Comparison";
      const currentAria = this.getAttribute("aria-label");
      if (currentAria === null || currentAria === this._lastAutoAria) {
        this.setAttribute("aria-label", name);
        this._lastAutoAria = name;
      }

      wireStates(this);
      loadRemote(this, ["no", "text", "yes"]);
      if (renderStates(this, "compare")) return;
      const rYes = remoteData(this, "yes") || (this._remoteData && this._remoteData.yes);
      const rNo = remoteData(this, "no") || (this._remoteData && this._remoteData.no);
      const rText = remoteData(this, "text") || (this._remoteData && this._remoteData.text);
      Array.from(this.querySelectorAll(".c-compare__yes, .c-compare__no, .c-compare__text")).forEach((n) => n.remove());
      if (rYes) {
        const y = document.createElement("span");
        y.className = "c-compare__yes";
        y.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>';
        this.appendChild(y);
      }
      if (rNo) {
        const n = document.createElement("div");
        n.className = "c-compare__no";
        n.textContent = rNo;
        this.appendChild(n);
      }
      if (rText) {
        const t = document.createElement("p");
        t.className = "c-compare__text";
        t.textContent = rText;
        this.appendChild(t);
      }
      if (!rYes && !rNo && !rText) {
        renderEmpty(this, "compare");
      }
    }
  }
define("contour-compare", ContourCompare);
/**
 * Sparkline: web component wrapper.
 * Attributes: `points`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourSparkline extends ContourBase {
    static get observed() { return ["points", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { points: { attribute: "points" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-sparkline");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Sparkline");
      wireStates(this);
      loadRemote(this, "points");
      if (renderStates(this, "sparkline")) return;
      const points = remoteData(this, "points");
      if (points) {
        try {
          const parsed = JSON.parse(points);
          // R24-26: filter to finite numbers so NaN/Infinity don't produce
          // off-canvas coordinates.
          const vals = Array.isArray(parsed) ? parsed.filter(Number.isFinite) : [];
          if (vals.length === 0) throw new Error("empty");
          Array.from(this.querySelectorAll(".c-sparkline__dot, .c-sparkline__line, .c-sparkline__area")).forEach((n) => n.remove());
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("class", "c-sparkline__line");
          svg.setAttribute("viewBox", "0 0 100 30");
          svg.setAttribute("preserveAspectRatio", "none");
          svg.style.inlineSize = "100%";
          svg.style.blockSize = "100%";
          svg.setAttribute("width", "100%");
          svg.setAttribute("height", "100%");
          svg.setAttribute("title", this.getAttribute("aria-label") || "Sparkline");
          // R24-26: domain auto-scaling. Find min/max of the data and scale
          // to 0-30 so values outside 0-1 don't go off-canvas.
          const dMin = Math.min(...vals);
          const dMax = Math.max(...vals);
          const dRange = dMax - dMin || 1;
          const scale = (v) => 30 - ((v - dMin) / dRange) * 30;
          const n = vals.length;
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", vals.map((p, i) => (i === 0 ? "M" : "L") + " " + (n === 1 ? 50 : i * 100 / (n - 1)) + " " + scale(p)).join(" "));
           svg.appendChild(path);
           // R24-26: dot visibility via class, not hidden attribute.
           const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
           dot.setAttribute("class", "c-sparkline__dot");
           dot.setAttribute("r", "2");
           dot.setAttribute("cx", "0");
           dot.setAttribute("cy", "15");
           svg.appendChild(dot);
           this.appendChild(svg);
            this._sparkPoints = parsed;
            const tip = this.ensure(".c-sparkline__tooltip", () => { const el = document.createElement("div"); el.className = "c-sparkline__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); el.id = contourId("sparkline-tip"); return el; });
            tip.setAttribute("hidden", "");
        } catch (e) {
           Array.from(this.querySelectorAll("svg")).forEach((n) => n.remove());
           renderEmpty(this, "sparkline");
        }
      } else {
        renderEmpty(this, "sparkline");
      }
    }
    enhance() {
      if (this._wiredSparkline) return;
      this._wiredSparkline = true;
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      // The svg, dot and tip are rebuilt on every render (the base wipes
      // generated children), so the handlers re-query them per event (rule 12);
      // a capture made at wiring time is a detached node the moment the first
      // attribute changes, and every tooltip after that writes into limbo.
      const showTip = (e) => {
        const svg = this.querySelector("svg");
        const tip = this.querySelector(".c-sparkline__tooltip");
        const dot = this.querySelector(".c-sparkline__dot");
        if (!tip || !svg) return;
        const rect = svg.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const pct = Math.max(0, Math.min(1, x / rect.width));
        const pts = this._sparkPoints || [];
        if (pts.length === 0) return;
        const idx = Math.round(pct * (pts.length - 1));
        const val = pts[idx];
        const cx = pts.length === 1 ? 50 : (idx * 100 / (pts.length - 1));
        const cy = 30 - val * 30;
        if (dot) {
          dot.setAttribute("cx", String(cx));
          dot.setAttribute("cy", String(cy));
          dot.removeAttribute("hidden");
        }
        tip.textContent = String(val);
        const tipX = (cx / 100) * rect.width;
        // Logical positioning (BY-48): same token contract as the heatmap and
        // the chart tooltip, so the pointer-tracking tip stays inside the
        // block in an RTL layout rather than being measured from the left.
        tip.style.setProperty("--chart-tip-inline-start", tipX + "px");
        tip.style.setProperty("--chart-tip-block-start", "0px");
        tip.removeAttribute("hidden");
      };
      const hideTip = () => {
        const tip = this.querySelector(".c-sparkline__tooltip");
        const dot = this.querySelector(".c-sparkline__dot");
        if (tip) tip.setAttribute("hidden", "");
        if (dot) dot.setAttribute("hidden", "");
      };
      this.addEventListener("mousemove", showTip);
       this.addEventListener("mouseleave", hideTip);
       // Keyboard path (BY-39): the host carries tabindex; a focused sparkline
      // shows its last value, which is the point a keyboard reader can reach.
      this.addEventListener("focusin", () => {
        const pts = this._sparkPoints || [];
        if (!pts.length) return;
        const svg = this.querySelector("svg");
        if (!svg) return;
        const r = svg.getBoundingClientRect();
        showTip({ clientX: r.left + r.width - 1 });
        const tip = this.querySelector(".c-sparkline__tooltip");
        if (tip && tip.id) this.setAttribute("aria-describedby", tip.id);
      });
      this.addEventListener("focusout", () => {
        this.removeAttribute("aria-describedby");
        hideTip();
      });
       this.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: 1 } }));
        }
      });
    }
  }
define("contour-sparkline", ContourSparkline);
/**
 * Chart Grid: web component wrapper.
 * Attributes: `title`, `series`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourChartGrid extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["title", "series", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { title: { attribute: "title" }, series: { attribute: "series" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-chart-grid");
      this.setAttribute("role", "group");
      // R24-36: avoid clobbering author-provided aria-label; track auto-set value
      const name = "Chart grid";
      const currentAria = this.getAttribute("aria-label");
      if (currentAria === null || currentAria === this._lastAutoAria) {
        this.setAttribute("aria-label", name);
        this._lastAutoAria = name;
      }
      wireStates(this);
      loadRemote(this, "series");
      if (renderStates(this, "chart-grid")) return;
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-chart-grid__title", () => { const el = document.createElement("div"); el.className = "c-chart-grid__title"; return el; });
        t.textContent = title;
      }
      const series = remoteData(this, "series");
      if (!series && !title) renderEmpty(this, "chart-grid");
    }
  }
  define("contour-chart-grid", ContourChartGrid);
/**
 * Contour Plot: web component wrapper.
 * Attributes: `values` (row-major 2D field), `levels`, `label`, `empty`.
 *
 * Mark contract (R25-10, decision D4): each isoline is a focusable, named
 * mark (role=button, roving tabindex, arrows/Home/End via navKey). Click or
 * Enter/Space emits `contour:select {level, value, index}` — level is the
 * 1-based isoline ordinal, value the iso-level the path was drawn at. The
 * host is role=group (author-set role wins); handlers are host-delegated so
 * ResizeObserver redraws cannot strand them. NOTE: `level` needs adding to
 * the CONTOUR_EVENTS contour:select payload union (core.mjs) — outside this
 * pass's write scope; tracked in the agent report.
 */
class ContourContourPlot extends ContourBase {
    static get observed() { return ["values", "levels", "label", "empty"]; }
    static get properties() { return { values: { attribute: "values" }, levels: { attribute: "levels" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-contour-plot");
      // R25-10 (decision D4): the isolines are focusable selection targets,
      // which role=img (a leaf) forbids — a named group exposes them, the
      // same contract the chart family carries. An author's role still wins.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      const label = this.getAttribute("label");
      if (label || !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label || "Contour plot");
      const valuesAttr = this.getAttribute("values");
      const levelsAttr = this.getAttribute("levels");
      let grid = null;
      if (valuesAttr) { try { grid = JSON.parse(valuesAttr); } catch (e) { grid = null; } }
      let levels = [0.3, 0.5, 0.7];
      if (levelsAttr) { try { const l = JSON.parse(levelsAttr); if (Array.isArray(l) && l.length) levels = l; } catch (e) { /* keep defaults */ } }

      let svg = this.querySelector("svg");
      if (!svg) {
        svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "c-contour-plot__svg");
        this.appendChild(svg);
      }
      // R25-10: the paths inside are named, focusable marks — the svg must
      // not hide them from the accessibility tree (also on a reused svg).
      svg.removeAttribute("aria-hidden");
      // Clear previous contours so a re-render cannot stack a second set.
      Array.from(svg.querySelectorAll(".c-contour-plot__contour")).forEach((n) => n.remove());

      // R24-24: degenerate grid (empty or malformed) → empty branch, not a blank SVG.
      if (!Array.isArray(grid) || grid.length === 0 || !Array.isArray(grid[0]) || grid[0].length === 0) {
        const empty = document.createElement("div");
        empty.className = "c-contour-plot__empty";
        empty.textContent = this.getAttribute("empty") || stateLabel(this, "contour");
        this.appendChild(empty);
        return;
      }
      if (Array.isArray(grid) && grid.length > 1 && Array.isArray(grid[0]) && grid[0].length > 1) {
        const draw = () => {
          const w = this.clientWidth || 300;
          const h = this.clientHeight || 300;
          svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
          svg.querySelectorAll(".c-contour-plot__contour").forEach((n) => n.remove());
          // R25-10: every regenerated path is a named, focusable mark. The
          // identity rides data-level/data-value so the HOST-DELEGATED
          // handlers survive a ResizeObserver redraw (rule 12) — a listener
          // on the path itself would die with the node.
          let drawn = 0;
          contourPaths(grid, levels, w, h).forEach((line, li) => {
            if (!line.d) return;
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", line.d);
            path.setAttribute("class", "c-contour-plot__contour" + (li > 0 ? " c-contour-plot__contour--level-" + (li + 1) : ""));
            path.setAttribute("tabindex", drawn === 0 ? "0" : "-1");
            path.setAttribute("role", "button");
            path.setAttribute("aria-label", "Level " + (li + 1) + ": " + line.level);
            path.dataset.level = String(li + 1);
            path.dataset.value = String(line.level);
            drawn += 1;
            svg.appendChild(path);
          });
        };
        draw();
        // Re-render on resize so pixel-space paths track the container.
        if (typeof ResizeObserver !== "undefined" && !this._contourResize) {
          this._contourResize = new ResizeObserver(() => draw());
          this._contourResize.observe(this);
          onDispose(this, () => { this._contourResize.disconnect(); this._contourResize = null; });
        }
      } else if (!Array.isArray(grid)) {
        const empty = document.createElement("div");
        empty.className = "c-contour-plot__empty";
        empty.textContent = this.getAttribute("empty") || "No field";
        this.appendChild(empty);
      }
    }
    enhance() {
      // R25-10 (D4): the mark contract, host-delegated exactly like
      // wireMapItems (map.mjs) so a ResizeObserver redraw — which regenerates
      // every path — cannot strand a listener or a stale closure.
      if (this._wiredContourPlot) return;
      this._wiredContourPlot = true;
      const paths = () => Array.from(this.querySelectorAll(".c-contour-plot__contour"));
      const activate = (path) => {
        const all = paths();
        const index = all.indexOf(path);
        if (index < 0) return;
        const level = Number(path.dataset.level);
        const value = Number(path.dataset.value);
        this.dispatchEvent(new CustomEvent("contour:select", {
          bubbles: true,
          composed: true,
          detail: { level, value, index },
        }));
      };
      this.addEventListener("click", (e) => {
        const path = e.target && e.target.closest ? e.target.closest(".c-contour-plot__contour") : null;
        if (path && this.contains(path)) activate(path);
      });
      this.addEventListener("keydown", (e) => {
        const path = e.target && e.target.closest ? e.target.closest(".c-contour-plot__contour") : null;
        if (!path || !this.contains(path)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate(path);
        } else {
          const all = paths();
          navKey(e, all, { wrap: false, homeEnd: true, rtl: isRtl(this), onNavigate: (i) => all.forEach((c, j) => c.setAttribute("tabindex", j === i ? "0" : "-1")) });
        }
      });
    }
  }
define("contour-contour-plot", ContourContourPlot);
/**
 * Error Boundary: web component wrapper.
 * Attributes: `fallback`, `error`.
 */
class ContourErrorBoundary extends ContourBase {
    static get observed() { return ["fallback", "error"]; }
    static get properties() { return { fallback: { attribute: "fallback" }, error: { attribute: "error" } }; }
    render() {
      this.classList.add("c-error-boundary");
      // An author's role and live-region choice outrank the boundary's own
      // defaults; overwriting them silently changed the host's semantics
      // (F-RO18).
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-live")) this.setAttribute("aria-live", "polite");
      const err = this.getAttribute("error");
      if (err) {
        this.dataset.state = "error";
        // Hide authored children, show fallback. `display: none` is restored
        // from the value it had, not from `""` — the empty string resolves to
        // the UA default, which turned a <span> or a <tr> into a block (F-RO17).
        Array.from(this.children).forEach((c) => {
          if (c.hasAttribute("data-fallback")) return;
          if (c.dataset.contourDisplay === undefined) {
            c.dataset.contourDisplay = c.style.display;
          }
          c.style.display = "none";
        });
        let fb = this.querySelector("[data-fallback]");
        if (!fb) {
          fb = document.createElement("div");
          fb.className = "c-error-boundary__fallback";
          fb.dataset.fallback = "";
          fb.dataset.contourGenerated = "1";
          fb.textContent = this.getAttribute("fallback") || "Something went wrong.";
          this.appendChild(fb);
        } else {
          if (fb.style.display === "none") fb.style.display = "";
          if (fb.dataset.contourGenerated === "1" || this.hasAttribute("fallback")) {
            fb.textContent = this.getAttribute("fallback") || fb.textContent || "Something went wrong.";
          }
        }
      } else {
        this.dataset.state = "ready";
        Array.from(this.children).forEach((c) => {
          if (c.hasAttribute("data-fallback")) {
            if (c.dataset.contourGenerated === "1") c.remove();
            else c.style.display = "none";
            return;
          }
          if (c.dataset.contourDisplay !== undefined) {
            c.style.display = c.dataset.contourDisplay;
            delete c.dataset.contourDisplay;
          } else if (c.style.display === "none") {
            c.style.display = "";
          }
        });
      }
    }
    enhance() {
      if (this._wiredErrorBoundary) return;
      this._wiredErrorBoundary = true;
      // Catch errors thrown by descendants during render/event handling.
      this.addEventListener("error", (e) => {
        e.stopPropagation();
        const msg = (e && e.error && e.error.message) ? e.error.message : (e && e.message) ? e.message : "Unknown error";
        const src = e && e.target && (e.target.src || e.target.href) ? (e.target.src || e.target.href) : undefined;
        this.setAttribute("error", msg);
        this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: src ? { message: msg, src } : { message: msg } }));
      }, true);
    }
  }
  define("contour-error-boundary", ContourErrorBoundary);

class ContourDataExport extends ContourBase {
    static get observed() { return ["data", "format", "filename", "label"]; }
    static get properties() { return { data: { attribute: "data" }, format: { attribute: "format" }, filename: { attribute: "filename" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-data-export");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Data export");
      const rawFmt = (this.getAttribute("format") || "json").toLowerCase();
      const fmt = (rawFmt === "csv" || rawFmt === "json") ? rawFmt : "json";
      const btn = this.ensure(".c-data-export__btn", () => {
        const b = document.createElement("button");
        // `c-btn` carries the control contract — press language, focus ring,
        // disabled state — which the block's own hand-rolled rule could not
        // keep in step with (F-CSS21).
        b.className = "c-btn c-data-export__btn";
        b.type = "button";
        return b;
      });
      btn.textContent = this.getAttribute("label") || (labelText(this, "export", "Export") + " " + fmt.toUpperCase());
      if (btn.parentNode !== this) this.appendChild(btn);
    }
    enhance() {
      if (this._wiredDataExport) return;
      this._wiredDataExport = true;
      const csvCell = (v) => {
        const s = v == null ? "" : String(v);
        return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-data-export__btn") : null;
        if (!btn || !this.contains(btn)) return;
        const rawFmt = (this.getAttribute("format") || "json").toLowerCase();
        const fmt = (rawFmt === "csv" || rawFmt === "json") ? rawFmt : (console.warn("[contour-data-export] unsupported format:", rawFmt), "json");
        const raw = this.getAttribute("data") || "[]";
        let text = raw;
        if (fmt === "csv") {
          try {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) {
              if (arr.length === 0) {
                text = "";
              } else {
                const keys = Object.keys(arr[0]);
                text = [keys.map(csvCell).join(",")].concat(arr.map((r) => keys.map((k) => csvCell(r[k])).join(","))).join("\r\n");
              }
            }
          } catch (err) { warnBadJson(this, "data", err); }
        }
        const blob = new Blob([text], { type: fmt === "csv" ? "text/csv" : "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = this.getAttribute("filename") || ("export." + fmt);
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        this.dispatchEvent(new CustomEvent("contour:export", { bubbles: true, composed: true, detail: { format: fmt } }));
      });
    }
  }
  define("contour-data-export", ContourDataExport);

// Query builder: a list of field/operator/value rows with AND/OR connectors,
// a remove button per row, and an Add rule button. The component renders the
// rows from a `query` JSON attribute and emits contour:change with the
// serialised query.
class ContourQueryBuilder extends ContourBase {
  static get observed() { return ["query", "fields"]; }
  static get properties() { return { query: { attribute: "query" }, fields: { attribute: "fields" } }; }
  // One reader for the whole component. Add, remove, move and group-edit all
  // need the same projection of the DOM back into the `query` data model, and
  // three copies of it had already drifted (the connector was never read at
  // all, so an AND/OR edit was silently dropped).
  readRules() {
    const rows = [];
    const nodes = Array.from(this.querySelectorAll(".c-query-builder__row"));
    // One connector per gap, in order: connector i-1 is the one that joins
    // row i-1 to row i. They are siblings of the rows and of the groups, so
    // the lookup is by position rather than by parentage.
    const conns = Array.from(this.querySelectorAll(".c-query-builder__connector__op"));
    nodes.forEach((r, i) => {
      const rule = {
        field: r.querySelector(".c-query-builder__field")?.value || "",
        op: r.querySelector(".c-query-builder__op")?.value || "=",
        value: r.querySelector(".c-query-builder__value")?.value || "",
      };
      if (i > 0 && conns[i - 1]) rule.connector = conns[i - 1].value || "AND";
      const g = r.closest(".c-query-builder__group");
      if (g) rule.group = g._groupName || "";
      rows.push(rule);
    });
    return rows;
  }
  // Connectors belong to the GAP between two rules, not to a rule. A structural
  // edit changes which rule sits on each side of a gap, so the connector is
  // re-applied by position afterwards: carrying it on the rule object made an
  // AND/OR choice travel with a rule that moved, and left a stray connector on
  // a rule that had become the first row.
  static reindexConnectors(rows, conns) {
    rows.forEach((r, i) => {
      if (i > 0 && conns && conns[i]) r.connector = conns[i];
      else delete r.connector;
    });
    return rows;
  }
  // A `query` write-back normally rebuilds the rows. During a field edit that
  // is exactly wrong: `change` fires on blur or on a select commit, and
  // rebuilding destroys the control the reader just left — focus falls to
  // <body> and the next Tab restarts at the top of the document (WC5-76).
  // The attribute still has to carry the edit, so the write is allowed
  // through with the re-render suppressed.
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "query" && this._suppressQueryRender) return;
    super.attributeChangedCallback(name, oldValue, newValue);
  }
  // Write the model back and say so.
  commit(rows, rerender = true) {
    if (rerender) {
      this.setAttribute("query", JSON.stringify(rows));
    } else {
      this._suppressQueryRender = true;
      try { this.setAttribute("query", JSON.stringify(rows)); }
      finally { this._suppressQueryRender = false; }
    }
    this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { query: rows } }));
  }
  render() {
    this.classList.add("c-query-builder");
    const fields = this.getAttribute("fields");
    let fieldList = [];
    if (fields) { try { fieldList = JSON.parse(fields); } catch (e) { fieldList = []; } }
    const query = this.getAttribute("query");
    let rules = [];
    if (query) { try { rules = JSON.parse(query); } catch (e) { rules = []; } }
    const list = this.ensure(".c-query-builder__list", () => { const el = document.createElement("div"); el.className = "c-query-builder__list"; return el; });
    Array.from(list.querySelectorAll(".c-query-builder__row, .c-query-builder__connector, .c-query-builder__group")).forEach((n) => n.remove());
    let currentGroup = null;
    rules.forEach((rule, i) => {
      // Grouping: consecutive rules sharing a non-empty `group` label are
      // wrapped in a .c-query-builder__group with a .c-query-builder__group-label.
      const groupName = (rule && rule.group) ? String(rule.group) : "";
      const sameGroup = !!(groupName && currentGroup && currentGroup._groupName === groupName);
      let conn = null;
      if (i > 0) {
        conn = document.createElement("div");
        conn.className = "c-query-builder__connector";
        const sel = document.createElement("select");
        sel.className = "c-input c-query-builder__connector__op";
        sel.setAttribute("aria-label", "Connector " + i);
        ["AND", "OR"].forEach((c) => {
          const opt = document.createElement("option");
          opt.value = c; opt.textContent = c;
          if (c === (rule.connector || "AND")) opt.selected = true;
          sel.appendChild(opt);
        });
        conn.appendChild(sel);
      }
      if (groupName) {
        if (!sameGroup) {
          if (conn) list.appendChild(conn);
          currentGroup = document.createElement("div");
          currentGroup.className = "c-query-builder__group";
          currentGroup._groupName = groupName;
          const head = document.createElement("div");
          head.className = "c-query-builder__group-head";
          const lbl = document.createElement("div");
          lbl.className = "c-query-builder__group-label";
          lbl.textContent = groupName;
          // Groups are part of the model, so they have to be editable from the
          // page rather than only from the JSON attribute (WC5-33).
          const rm = document.createElement("button");
          rm.type = "button";
          rm.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__group-remove";
          rm.setAttribute("aria-label", "Remove group " + groupName);
          rm.setAttribute("data-group", groupName);
          rm.textContent = "\u00d7";
          head.appendChild(lbl);
          head.appendChild(rm);
          currentGroup.appendChild(head);
          list.appendChild(currentGroup);
        } else if (conn) {
          currentGroup.appendChild(conn);
        }
      } else {
        if (conn) list.appendChild(conn);
        currentGroup = null;
      }
      const row = document.createElement("div");
      row.className = "c-query-builder__row";
      const field = document.createElement("select");
      field.className = "c-input c-query-builder__field";
      field.setAttribute("aria-label", "Field " + (i + 1));
      fieldList.forEach((f) => {
        const opt = document.createElement("option");
        opt.value = typeof f === "string" ? f : (f.value || f.label || "");
        opt.textContent = typeof f === "string" ? f : (f.label || f.value || "");
        if (opt.value === rule.field) opt.selected = true;
        field.appendChild(opt);
      });
      const op = document.createElement("select");
      op.className = "c-input c-query-builder__op";
      op.setAttribute("aria-label", "Operator " + (i + 1));
      ["=", "!=", ">", "<", "contains"].forEach((o) => {
        const opt = document.createElement("option");
        opt.value = o; opt.textContent = o;
        if (o === rule.op) opt.selected = true;
        op.appendChild(opt);
      });
      const val = document.createElement("input");
      val.className = "c-input c-query-builder__value";
      val.type = "text";
      // The value attribute is the identity the base class restores from. A
      // QB row has no `name`/`id`, so without it the control is matched by
      // index among focusables — and after a structural edit (add / move /
      // remove) the indexes shift, so the base class wrote row 0's typed value
      // onto whichever row now occupied index 0. The DOM then showed the same
      // value in two rows while the model held it in one (DW-4). Writing the
      // attribute makes the control keyed by its own value instead.
      val.setAttribute("value", rule.value || "");
      val.value = rule.value || "";
      val.setAttribute("aria-label", "Value " + (i + 1));
      // Reordering (WC5-75). Buttons, not drag handles: a drag handle is a
      // pointer-only affordance, and the same operation has to be reachable
      // from the keyboard.
      const up = document.createElement("button");
      up.type = "button";
      up.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__move c-query-builder__move--up";
      up.setAttribute("aria-label", "Move rule " + (i + 1) + " up");
      up.textContent = "\u2191";
      if (i === 0) up.disabled = true;
      const down = document.createElement("button");
      down.type = "button";
      down.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__move c-query-builder__move--down";
      down.setAttribute("aria-label", "Move rule " + (i + 1) + " down");
      down.textContent = "\u2193";
      if (i === rules.length - 1) down.disabled = true;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__remove";
      remove.setAttribute("aria-label", "Remove rule " + (i + 1));
      remove.textContent = "\u00d7";
      row.appendChild(field); row.appendChild(op); row.appendChild(val);
      row.appendChild(up); row.appendChild(down); row.appendChild(remove);
      if (currentGroup) currentGroup.appendChild(row); else list.appendChild(row);
    });
    const add = this.ensure(".c-query-builder__add", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-query-builder__add"; return b; });
    add.textContent = labelText(this, "add-rule", "Add rule");
    if (add.parentNode !== this) this.appendChild(add);
    const addGroup = this.ensure(".c-query-builder__add-group", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__add-group"; return b; });
    addGroup.textContent = labelText(this, "add-group", "Add group");
    if (addGroup.parentNode !== this) this.appendChild(addGroup);
  }
  enhance() {
    if (this._wiredQueryBuilder) return;
    this._wiredQueryBuilder = true;
    // Field, operator, value and connector edits all reach the consumer. The
    // connector select is a native `<select>`, so its keyboard behaviour is
    // the platform's (WC5-76); what was missing is that changing it did
    // nothing at all.
    this.addEventListener("change", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (!t.matches(".c-query-builder__field, .c-query-builder__op, .c-query-builder__value, .c-query-builder__connector__op")) return;
      this.commit(this.readRules(), false);
    });
    this.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest(".c-query-builder__add")) {
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        rows.push({ field: "", op: "=", value: "" });
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        const all = this.querySelectorAll(".c-query-builder__row");
        const added = all[all.length - 1];
        const f = added && added.querySelector(".c-query-builder__field");
        if (f) try { f.focus(); } catch (err) {}
        return;
      }
      if (t.closest(".c-query-builder__add-group")) {
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        const used = new Set(rows.map((r) => r.group).filter(Boolean));
        let n = 1;
        while (used.has("Group " + n)) n++;
        rows.push({ field: "", op: "=", value: "", group: "Group " + n });
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        const all = this.querySelectorAll(".c-query-builder__row");
        const added = all[all.length - 1];
        const f = added && added.querySelector(".c-query-builder__field");
        if (f) try { f.focus(); } catch (err) {}
        return;
      }
      const groupBtn = t.closest(".c-query-builder__group-remove");
      if (groupBtn) {
        const name = groupBtn.getAttribute("data-group") || "";
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules().filter((r) => (r.group || "") !== name);
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        return;
      }
      const moveBtn = t.closest(".c-query-builder__move");
      if (moveBtn) {
        const row = moveBtn.closest(".c-query-builder__row");
        if (!row) return;
        const isUp = moveBtn.classList.contains("c-query-builder__move--up");
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        const nodes = Array.from(this.querySelectorAll(".c-query-builder__row"));
        const idx = nodes.indexOf(row);
        if (idx < 0) return;
        const to = isUp ? idx - 1 : idx + 1;
        if (to < 0 || to >= rows.length) return;
        const tmp = rows[to]; rows[to] = rows[idx]; rows[idx] = tmp;
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        const movedRow = this.querySelectorAll(".c-query-builder__row")[to];
        const focusBtn = movedRow && movedRow.querySelector(isUp ? ".c-query-builder__move--up" : ".c-query-builder__move--down");
        if (focusBtn && !focusBtn.disabled) try { focusBtn.focus(); } catch (err) {}
        return;
      }
      if (t.closest(".c-query-builder__remove")) {
        const row = t.closest(".c-query-builder__row");
        if (!row) return;
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        const idx = Array.from(this.querySelectorAll(".c-query-builder__row")).indexOf(row);
        if (idx >= 0) rows.splice(idx, 1);
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
      }
    });
  }
}
define("contour-query-builder", ContourQueryBuilder);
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
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Donut glyph");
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
        color: safeColor(this.getAttribute("color")) || "#1f77b4",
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
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Sparkline glyph");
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
        color: safeColor(this.getAttribute("color")) || "#1f77b4",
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
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Purity ring");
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
        color: safeColor(this.getAttribute("color")) || undefined,
        uncertainty: Number(this.getAttribute("uncertainty")) || 0,
        timeStep: this.getAttribute("time-step") ? Number(this.getAttribute("time-step")) : undefined,
        timeSteps: this.getAttribute("time-steps") ? Number(this.getAttribute("time-steps")) : 4,
      });
      this.appendChild(canvas);
    }
  }
  define("contour-purity-ring", ContourPurityRing);
