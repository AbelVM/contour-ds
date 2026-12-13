import { setHTML, ContourBase, define, onDispose, formatValue, contourId, navKey, isRtl, cssLength , safeColor, warnBadJson, labelText } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, parseArrayAttr, stateLabel } from './states.mjs';
import { donutSlices, barRects, smoothPath, polylinePoints, contourPaths } from './svg.mjs';
import { paintDonutGlyph, paintSparklineGlyph, paintPurityRing } from './glyph.mjs';

/**
 * Measure: web component wrapper.
 * Attributes: `label`, `value`, `point`, `line`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourMeasure extends ContourBase {
    static get observed() { return ["label", "unit-label", "value", "point", "line", "unit", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, "unit-label": { attribute: "unit-label" }, value: { attribute: "value" }, point: { attribute: "point" }, line: { attribute: "line" }, unit: { attribute: "unit" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-measure");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "measure", "Measure"));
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
        l.title = rLabel;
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
      if (!sel) { sel = document.createElement("select"); sel.className = "c-select c-measure__unit-select"; sel.setAttribute("data-contour-label", "true"); this.appendChild(sel); }
      // U-29: the unit select accepts an explicit accessible name.
      sel.setAttribute("aria-label", this.getAttribute("unit-label") || labelText(this, "unit", "Unit"));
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
// Hold choice in private field (not observed `unit` attr): writing observed attr re-enters render; select already shows value, render reads field.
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
 * Attributes: `cells`, `count`, `columns`, `values`, `legend`, `empty`,
 * `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 *
 * Cell geometry is arbitrary: `columns` sets the row width (rows = ceil(cells /
 * columns)); without it the grid is as square as possible. `cells`/`count`
 * defaults to the length of `values`, so a flat value list defines the shape.
 * Large data is bounded by a documented **cell budget of 200**: beyond it the
 * render is sampled to the first 200 cells and `contour:cap` reports
 * `{ series: 1, total, shown }` so a consumer knows the grid was truncated.
 */
class ContourHeatmap extends ContourBase {
    static get observed() { return ["cells", "count", "columns", "legend", "brownout", "brownout-level", "empty", "loading", "values", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "dir", "no-cache", "headers", "row-headers"]; }
    static get properties() { return { cells: { attribute: "cells" }, count: { attribute: "count" }, columns: { attribute: "columns" }, legend: { attribute: "legend" }, headers: { attribute: "headers" }, "row-headers": { attribute: "row-headers" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-heatmap");
      if (!this.hasAttribute("role")) this.setAttribute("role", "grid");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "heatmap", "Heatmap"));
      wireStates(this);
      loadRemote(this, "cells");
      if (renderStates(this, "heatmap")) return;
      // Slotted content support: authored .c-heatmap__cell children take
      // precedence over the generated grid.
      const authoredCells = Array.from(this.querySelectorAll(":scope > .c-heatmap__cell"));
      if (authoredCells.length) {
        const cols = Math.max(1, parseInt(this.getAttribute("columns") || "0", 10) || Math.ceil(Math.sqrt(authoredCells.length)));
        this.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
        this.style.inlineSize = "16rem";
        // Wrap authored cells in rows so gridcells have a required row parent
        let row = null;
        let col = 0;
        let rowIndex = 0;
        // U-36: generated rows and cells carry accessible names (row/column/
        // value); bare role="row"/"gridcell" with only data-title left every
        // one of them unnamed to the a11y_names gate.
        const newRow = () => { rowIndex++; row = document.createElement("div"); row.setAttribute("role", "row"); row.setAttribute("aria-label", "Row " + rowIndex); this.appendChild(row); col = 0; };
        newRow();
        authoredCells.forEach((cell) => {
          cell.setAttribute("role", "gridcell");
          if (!cell.hasAttribute("aria-label")) cell.setAttribute("aria-label", cell.getAttribute("data-title") || cell.textContent.trim() || ("Row " + rowIndex + ", column " + (col + 1)));
          row.appendChild(cell);
          col++;
          if (col === cols) newRow();
        });
      } else {
        Array.from(this.querySelectorAll(".c-heatmap__cell")).forEach((n) => n.remove());
        let values = [];
        try { values = JSON.parse(this.getAttribute("values") || "[]"); } catch (e) { values = []; }
        if (!Array.isArray(values)) values = [];
        const HEATMAP_CELL_CAP = 200;
        const declaredCount = parseInt(this.getAttribute("cells") || this.getAttribute("count") || "0", 10) || 0;
        const requested = declaredCount > 0 ? declaredCount : values.length;
        const count = Math.min(HEATMAP_CELL_CAP, Math.max(0, requested));
        const cols = count > 0 ? Math.max(1, parseInt(this.getAttribute("columns") || "0", 10) || Math.ceil(Math.sqrt(count))) : 1;
        this.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
        this.style.inlineSize = "16rem";
        if (requested > HEATMAP_CELL_CAP) this.dispatchEvent(new CustomEvent("contour:cap", { bubbles: true, composed: true, detail: { series: 1, total: requested, shown: HEATMAP_CELL_CAP } }));
        if (count > 0) {
// Value→colour (DC-2): cells were all `--color-surface-1` (white boxes); now normalised to --chart-seq-1..7 ramp via --c; non-numeric falls back to empty surface.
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
         // Header labels (P18): `headers` (JSON/comma column labels) renders a header row; `row-headers` labels each row.
         const parseLabels = (attr) => { if (!attr) return null; try { const v = JSON.parse(attr); return Array.isArray(v) ? v.map(String) : null; } catch (e) { return attr.split(",").map((x) => x.trim()); } };
         const colHeaders = parseLabels(this.getAttribute("headers"));
         const rowHeaders = parseLabels(this.getAttribute("row-headers"));
         if (colHeaders && colHeaders.length) {
           const hr = document.createElement("div"); hr.setAttribute("role", "row"); hr.className = "c-heatmap__header-row";
           if (rowHeaders) { const corner = document.createElement("div"); corner.setAttribute("role", "columnheader"); corner.className = "c-heatmap__header"; hr.appendChild(corner); }
           colHeaders.slice(0, cols).forEach((h) => { const c = document.createElement("div"); c.setAttribute("role", "columnheader"); c.className = "c-heatmap__header"; c.textContent = h; hr.appendChild(c); });
           this.appendChild(hr);
         }
         let row = null;
         let col = 0;
         let rowIndex = 0;
         const newRow = () => { rowIndex++; row = document.createElement("div"); row.setAttribute("role", "row"); row.setAttribute("aria-label", (rowHeaders && rowHeaders[rowIndex - 1]) || ("Row " + rowIndex)); this.appendChild(row); col = 0; if (rowHeaders && rowHeaders[rowIndex - 1]) { const rh = document.createElement("div"); rh.setAttribute("role", "rowheader"); rh.className = "c-heatmap__header"; rh.textContent = rowHeaders[rowIndex - 1]; row.appendChild(rh); } };
         newRow();
           for (let i = 0; i < count; i++) {
            const cell = document.createElement("div");
            cell.className = "c-heatmap__cell";
            cell.setAttribute("role", "gridcell");
            cell.setAttribute("aria-label", "Row " + rowIndex + ", column " + (col + 1) + (values[i] !== undefined ? ": " + values[i] : ""));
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
// Tooltip shed ≥2; handlers re-query per event (no-op when absent); cells are marks (survive all levels).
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
// Tip rebuilt each render (base wipes generated); handlers re-query per event (rule 12) — captured node would detach after first re-render, tooltip dies silently.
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
// Logical positioning (BY-48): CSS uses --chart-tip-* tokens (like chart tooltip); block flips in RTL instead of pinning to physical left.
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
        setHTML(y, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>');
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
    static get observed() { return ["points", "label", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { points: { attribute: "points" }, label: { attribute: "label" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-sparkline");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      // Label door (gap 5): `label` is the aria-label source when no explicit aria-label is authored.
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "sparkline", "Sparkline"));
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
           // R31-52: the hover dot must use the SAME min/max mapping as the
           // line. It used `30 - val*30` (raw value), so a mid hover on
           // [100,200,300,400] placed the dot at cy -8970, far off-canvas.
           this._sparkScale = { min: dMin, range: dRange };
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
// SVG/dot/tip rebuilt every render (base wipes generated children); handlers re-query per event (rule 12) — captured node detaches on first attr change.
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
        // R31-52: map through the line's own domain, not the raw value.
        const sc = this._sparkScale || { min: Math.min(...pts), range: (Math.max(...pts) - Math.min(...pts)) || 1 };
        const cy = 30 - ((val - sc.min) / sc.range) * 30;
        if (dot) {
          dot.setAttribute("cx", String(cx));
          dot.setAttribute("cy", String(cy));
          dot.removeAttribute("hidden");
        }
        tip.textContent = String(val);
        const tipX = (cx / 100) * rect.width;
// Logical positioning (BY-48): same --chart-tip-* token contract as heatmap/chart; tip stays inside block in RTL.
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
    static get observed() { return ["title", "series", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache", "layout"]; }
    static get properties() { return { title: { attribute: "title" }, series: { attribute: "series" }, layout: { attribute: "layout" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-chart-grid");
      // Sparkline-grid layout (P18): layout="sparkline-grid" switches to auto-fill minmax cells (the ls-sparkline-grid shape).
      this.classList.toggle("c-chart-grid--sparkline-grid", this.getAttribute("layout") === "sparkline-grid");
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
      // R31-54: the element read `series` and drew only a title — a grid with
      // no cells. Render one mini-sparkline cell per series so the data is
      // actually shown. Accepts [{label,values}] or [[…],[…]].
      let parsedSeries = [];
      if (series) { try { const p = JSON.parse(series); if (Array.isArray(p)) parsedSeries = p; } catch (e) { /* keep empty */ } }
      Array.from(this.querySelectorAll(".c-chart-grid__cell")).forEach((n) => n.remove());
      parsedSeries.forEach((s, i) => {
        const values = Array.isArray(s) ? s : (s && Array.isArray(s.values) ? s.values : []);
        const label = (!Array.isArray(s) && s && s.label) ? s.label : labelText(this, "series", "Series") + " " + (i + 1);
        const nums = values.map(Number).filter(Number.isFinite);
        const cell = document.createElement("div");
        cell.className = "c-chart-grid__cell";
        const lbl = document.createElement("span");
        lbl.className = "c-chart-grid__label";
        lbl.textContent = label;
        cell.appendChild(lbl);
        if (nums.length > 1) {
          const lo = Math.min(...nums), hi = Math.max(...nums), range = (hi - lo) || 1;
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("class", "c-chart-grid__spark");
          svg.setAttribute("viewBox", "0 0 100 30");
          svg.setAttribute("preserveAspectRatio", "none");
          svg.setAttribute("aria-hidden", "true");
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", nums.map((v, idx) => (idx === 0 ? "M" : "L") + " " + (idx * 100 / (nums.length - 1)) + " " + (30 - ((v - lo) / range) * 30)).join(" "));
          path.style.stroke = "var(--chart-" + ((i % 8) + 1) + ")";
          path.style.fill = "none";
          path.style.strokeWidth = "2";
          svg.appendChild(path);
          cell.appendChild(svg);
        }
        this.appendChild(cell);
      });
      if (!parsedSeries.length && !title) renderEmpty(this, "chart-grid");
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
// Isolines are focusable selection targets; role=img forbids this — named group exposes them (author role wins).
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
// Regenerated paths are named focusable marks; identity on data-level/data-value so HOST-DELEGATED handlers survive ResizeObserver redraw (rule 12).
          let drawn = 0;
          contourPaths(grid, levels, w, h).forEach((line, li) => {
            if (!line.d) return;
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", line.d);
            path.setAttribute("class", "c-contour-plot__contour" + (li > 0 ? " c-contour-plot__contour--level-" + (li + 1) : ""));
            path.setAttribute("tabindex", drawn === 0 ? "0" : "-1");
            path.setAttribute("role", "button");
            path.setAttribute("aria-label", labelText(this, "level", "Level") + " " + (li + 1) + ": " + line.level);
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
// Mark contract (D4): host-delegated like wireMapItems so ResizeObserver redraw (regenerates paths) can't strand listeners.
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
