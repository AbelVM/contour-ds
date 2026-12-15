import { setHTML, ContourBase, define, onDispose, cssLength, warnBadJson, labelText } from './core.mjs';
import { renderEmpty, virtualRange } from './states.mjs';

/**
 * Data Grid: web component wrapper.
 * Attributes: `columns`, `rows`, `page`, `filter`, `page-size`, `resizable`, `selected`.
 *
 * R25-04 (grid half, mirrors ContourTable's contract): `selected` is a JSON
 * array of row keys driving `aria-selected` from an external store; the
 * `selected` property is the same door and wins while pushed. Keys, in order:
 * an object row's `id` → its `key` field → the cell of a column declared
 * `{key:true}` (read by that column's label as the property name) → the row
 * datum's canonical JSON (content identity; duplicate rows share a key, so
 * declare a key column when the data repeats). Every rendered row carries
 * `data-row-key` and its DATUM index as `data-index` — not its DOM position,
 * which the virtual spacers shift. Row click toggles the key in the selection
 * and emits `contour:select {row, key, index}` (row/index are the datum index;
 * the legacy positional-only detail was the R24-122 identity bug). The
 * attribute is read only when it changes; the component never reflects it
 * back. Without a `selected` write, clicks still emit identity-bearing detail.
 */
class ContourDataGrid extends ContourBase {
    static get updateMode() { return "keyed"; }
  static get observed() { return ["columns", "rows", "page", "filter", "page-size", "resizable", "virtual", "row-height", "selected", "label", "loading", "error", "empty"]; }
  static get properties() { return { columns: { attribute: "columns" }, rows: { attribute: "rows" }, page: { attribute: "page" }, filter: { attribute: "filter" }, "page-size": { attribute: "page-size" }, resizable: { attribute: "resizable", type: Boolean }, virtual: { attribute: "virtual", type: Boolean }, "row-height": { attribute: "row-height" }, label: { attribute: "label" }, loading: { attribute: "loading" }, error: { attribute: "error" }, empty: { attribute: "empty" } }; }
    get selected() { return Array.from(this._dgSelectedKeys || []); }
    set selected(value) {
      this._dgPushedSelection = Array.isArray(value) ? value.map(String) : [];
      this._dgSelectionControlled = true;
      this.requestRender();
    }
    _dgRowKey(row) {
      if (row && typeof row === "object" && !Array.isArray(row)) {
        if (row.id !== undefined && row.id !== null) return String(row.id);
        if (row.key !== undefined && row.key !== null) return String(row.key);
      }
      const cols = this._dgCols || [];
      const ki = cols.findIndex((c) => c && typeof c === "object" && c.key === true);
      if (ki >= 0 && row) {
        const prop = typeof cols[ki].label === "string" ? cols[ki].label : "";
        const v = prop && row[prop] != null ? String(row[prop]) : "";
        if (v !== "") return v;
      }
      return JSON.stringify(row === undefined ? null : row);
    }
    _dgReadSelection() {
      if (this._dgPushedSelection) { this._dgSelectedKeys = new Set(this._dgPushedSelection); return; }
      const raw = this.getAttribute("selected");
      if (raw !== null && raw !== this._dgLastSelectedRaw) {
        this._dgLastSelectedRaw = raw;
        this._dgSelectionControlled = true;
        try {
          const parsed = JSON.parse(raw);
          this._dgSelectedKeys = new Set(Array.isArray(parsed) ? parsed.map(String) : []);
        } catch (e) { this._dgSelectedKeys = new Set(); }
      } else {
        this._dgSelectedKeys = this._dgSelectedKeys || new Set();
      }
    }
    _dgApplySelection(tbody) {
      if (!tbody) return;
      const keys = this._dgSelectedKeys || new Set();
      tbody.querySelectorAll("tr[data-row-key]").forEach((tr) => {
        tr.setAttribute("aria-selected", String(keys.has(tr.dataset.rowKey)));
      });
    }
    // U-10: focus snapshot/restore. A full re-render (page/filter/rows change)
    // rebuilds the cells and drops focus to <body>; these capture the focused
    // cell's column + row key and restore focus to the same cell afterwards.
    _dgCaptureFocus() {
      // The base class drops the focused (generated) cell before render() runs,
      // so document.activeElement is already <body> here. Use the last cell the
      // user focused, recorded by the delegated focusin listener in enhance().
      if (this._dgFocus) return this._dgFocus;
      const el = document.activeElement;
      if (!el || !this.contains(el)) return null;
      const cell = el.closest ? el.closest("[role='gridcell'], [role='columnheader']") : null;
      if (!cell || !this.contains(cell)) return null;
      const tr = cell.parentElement;
      if (!tr) return null;
      return {
        rowKey: tr.dataset ? tr.dataset.rowKey : undefined,
        index: tr.dataset ? tr.dataset.index : undefined,
        col: Array.from(tr.children).indexOf(cell),
        isHeader: cell.getAttribute("role") === "columnheader",
      };
    }
    _dgRestoreFocus(snap) {
      if (!snap) return;
      // Deferred to a microtask so it runs AFTER the base class's generic
      // (index-based) focus preservation, which would otherwise land focus on
      // whatever focusable sits at the old index — often a columnheader, not the
      // same column's cell. The rowKey + column restore is the U-10 contract.
      queueMicrotask(() => {
        if (!this.isConnected) return;
        const active = document.activeElement;
        // A different control outside the grid now owns focus — do not steal it.
        if (active && active !== this && active !== document.body && !this.contains(active)) return;
        const table = this.querySelector(".c-data-grid__table");
        if (!table) return;
        let cell = null;
        if (snap.isHeader) {
          cell = table.querySelectorAll("thead th")[snap.col] || null;
        } else {
          let tr = null;
          if (snap.rowKey !== undefined) tr = Array.from(table.querySelectorAll("tbody tr[data-row-key]")).find((r) => r.dataset.rowKey === snap.rowKey) || null;
          if (!tr && snap.index != null) tr = table.querySelector('tr[data-index="' + snap.index + '"]');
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
      this.classList.add("c-data-grid");
      const focusSnap = this._dgCaptureFocus();
      if (this.hasAttribute("loading") || this.hasAttribute("error") || this.hasAttribute("empty")) {
        const table = this.ensure(".c-data-grid__table", () => { const el = document.createElement("table"); el.className = "c-table c-data-grid__table"; el.setAttribute("role", "grid"); el.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "data-grid", "Data grid")); return el; });
        const tbody = this.ensure("tbody", () => { const el = document.createElement("tbody"); return el; });
        if (tbody.parentNode !== table) table.appendChild(tbody);
        setHTML(tbody, "");
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 1;
        td.style.textAlign = "center";
        td.style.color = "var(--color-text-muted)";
        if (this.hasAttribute("loading")) td.textContent = this.getAttribute("loading") || "Loading…";
        else if (this.hasAttribute("error")) td.textContent = this.getAttribute("error") || "Error";
        else td.textContent = this.getAttribute("empty") || "No data";
        tr.appendChild(td);
        tbody.appendChild(tr);
        // Wrap in a scroll container for virtualization of large datasets.
      let wrap = this.querySelector(".c-data-grid__wrap");
      if (!wrap) { wrap = document.createElement("div"); wrap.className = "c-table-wrap c-data-grid__wrap"; }
      // R38-H: the wrap is a horizontal scroller — name it and make it
      // keyboard-focusable (same treatment as the data-table wrap, R24-04).
      if (!wrap.hasAttribute("tabindex")) wrap.setAttribute("tabindex", "0");
      if (!wrap.hasAttribute("role")) wrap.setAttribute("role", "region");
      if (!wrap.hasAttribute("aria-label")) wrap.setAttribute("aria-label", labelText(this, "data-grid", "Data grid"));
      if (table.parentNode !== wrap) wrap.appendChild(table);
      if (wrap.parentNode !== this) this.appendChild(wrap);
        return;
      }
      const table = this.ensure(".c-data-grid__table", () => { const el = document.createElement("table"); el.className = "c-table c-data-grid__table"; el.setAttribute("role", "grid"); el.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "data-grid", "Data grid")); return el; });
      const thead = this.ensure("thead", () => { const el = document.createElement("thead"); return el; });
      const tbody = this.ensure("tbody", () => { const el = document.createElement("tbody"); return el; });
      if (thead.parentNode !== table) table.appendChild(thead);
      if (tbody.parentNode !== table) table.appendChild(tbody);
      const cols = this.getAttribute("columns");
      let parsedCols = [];
      try { parsedCols = cols ? JSON.parse(cols) : []; } catch (e) { parsedCols = []; }
      if (parsedCols.length && !thead.querySelector("tr")) {
        const tr = document.createElement("tr");
        parsedCols.forEach((c) => {
          const th = document.createElement("th");
          th.setAttribute("role", "columnheader");
          th.setAttribute("aria-sort", "none");
          th.setAttribute("tabindex", "0");
          th.textContent = typeof c === "string" ? c : (c.label || c.key || "");
          tr.appendChild(th);
        });
        thead.appendChild(tr);
      }
      if (this.hasAttribute("resizable")) {
        Array.from(thead.querySelectorAll("th")).forEach((th) => {
          th.style.position = "relative";
          th.setAttribute("data-resizable", "true");
        });
      }
      const rows = this.getAttribute("rows");
      let parsedRows = [];
      try { parsedRows = rows ? JSON.parse(rows) : []; } catch (e) { parsedRows = []; }
      table.setAttribute("aria-rowcount", String(parsedRows.length));
      table.setAttribute("aria-colcount", String(parsedCols.length));
      const filter = this.getAttribute("filter");
      if (filter) {
        const q = filter.toLowerCase();
        parsedRows = parsedRows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
      }
      // Re-apply active sort across re-renders (page change, filter, etc.).
      if (this._dgSortCol != null && this._dgSortCol >= 0 && this._dgSortCol < parsedCols.length) {
        const si = this._dgSortCol;
        const sdir = this._dgSortDir || "asc";
        const sc = parsedCols[si];
        const skey = sc ? (typeof sc === "string" ? sc : (sc.key || sc.label || "")) : String(si);
        parsedRows = parsedRows.slice().sort((a, b) => {
          const va = Array.isArray(a) ? (a[si] ?? "") : (a && a[skey] != null ? a[skey] : "");
          const vb = Array.isArray(b) ? (b[si] ?? "") : (b && b[skey] != null ? b[skey] : "");
          const na = Number(va), nb = Number(vb);
          const cmp = (va !== "" && vb !== "" && !isNaN(na) && !isNaN(nb)) ? na - nb : String(va).localeCompare(String(vb));
          return sdir === "asc" ? cmp : -cmp;
        });
        Array.from(thead.querySelectorAll("th")).forEach((h, i) => {
          h.setAttribute("aria-sort", i === si ? (sdir === "asc" ? "ascending" : "descending") : "none");
        });
      }
      this._dgFilteredRows = parsedRows;
      const page = Number(this.getAttribute("page") || 1);
      const pageSize = Number(this.getAttribute("page-size") || 0);
      if (pageSize > 0) {
        const start = (page - 1) * pageSize;
        parsedRows = parsedRows.slice(start, start + pageSize);
      }
      this._dgCols = parsedCols;
      this._dgRows = parsedRows;
      this._dgReadSelection();
      const virtual = this.hasAttribute("virtual") && !(Number(this.getAttribute("page-size")) > 0);
      if (!virtual) {
        setHTML(tbody, "");
        const selStart = pageSize > 0 ? (page - 1) * pageSize : 0;
        parsedRows.forEach((r, di) => {
          const tr = document.createElement("tr");
          tr.dataset.rowKey = this._dgRowKey(r);
          tr.dataset.index = String(selStart + di);
          parsedCols.forEach((c, ci) => {
            const key = typeof c === "string" ? c : (c.key || c.label || "");
            const td = document.createElement("td");
            td.setAttribute("role", "gridcell");
            td.setAttribute("tabindex", "-1");
            const val = Array.isArray(r) ? r[ci] : (r ? r[key] : undefined);
            td.textContent = val != null ? val : "";
            if (!String(td.textContent).trim()) td.setAttribute("aria-label", labelText(this, "empty", "Empty"));
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        this._dgApplySelection(tbody);
      }
      // Wrap in a scroll container for virtualization of large datasets.
      let wrap = this.querySelector(".c-data-grid__wrap");
      if (!wrap) { wrap = document.createElement("div"); wrap.className = "c-table-wrap c-data-grid__wrap"; }
      // R38-H: scroller operability (see the empty-state branch above).
      if (!wrap.hasAttribute("tabindex")) wrap.setAttribute("tabindex", "0");
      if (!wrap.hasAttribute("role")) wrap.setAttribute("role", "region");
      if (!wrap.hasAttribute("aria-label")) wrap.setAttribute("aria-label", labelText(this, "data-grid", "Data grid"));
      if (table.parentNode !== wrap) wrap.appendChild(table);
      if (wrap.parentNode !== this) this.appendChild(wrap);
      // R34-04: paint the virtual window only after the wrap exists, so the
      // first measurement is the real clientHeight rather than the 400px
      // fallback (which under-rendered a tall scroller and over-rendered a
      // short one).
      if (virtual) this._renderDataGridWindow(wrap.scrollTop);
      // One tab stop per grid: cells are -1 and the arrow keys move a roving
      // tabindex, so a 1,000-row grid is not 1,000 tab stops.
      if (!table.querySelector('[tabindex="0"]')) {
        const first = table.querySelector("tbody td, thead th");
        if (first) first.setAttribute("tabindex", "0");
      }
      // U-10: restore focus to the same cell after the rebuild.
      this._dgRestoreFocus(focusSnap);
    }
    _rowHeight() {
      const h = Number(this.getAttribute("row-height"));
      if (Number.isFinite(h) && h > 0) return h;
      if (this._measuredRowHeight > 0) return this._measuredRowHeight;
      return cssLength("--data-grid-row-height", 32);
    }
    // R34-04: first-paint viewport fallback, used only before the wrap has a
    // measured clientHeight. The measured height is the source of truth; this
    // is the documented pre-layout estimate.
    _dataGridViewport() {
      return 400;
    }
    _renderDataGridWindow(scrollTop) {
      const table = this.querySelector(".c-data-grid__table");
      const tbody = table && table.querySelector("tbody");
      if (!tbody) return;
      const cols = this._dgCols || [];
      const rows = this._dgRows || [];
      const rh = this._rowHeight();
      // R34-04: the window is sized to the *actual* scroller, not a 400px guess.
      // A short wrapper over-rendered and a tall one under-rendered (a blank
      // scroller); the measured clientHeight is the source of truth, with the
      // `viewport` attribute / 400px only as a first-paint fallback before the
      // wrap is laid out. A ResizeObserver (enhance) re-runs this on resize.
      const wrapEl = this.querySelector(".c-data-grid__wrap");
      const measured = wrapEl ? wrapEl.clientHeight : 0;
      const viewport = measured > 0 ? measured : this._dataGridViewport();
      // R34-17: the range math is the shared `virtualRange` helper, so the grid
      // and the table clamp and overscan identically.
      const { start, end } = virtualRange(scrollTop, rh, viewport, rows.length);
      setHTML(tbody, "");
      // top spacer
      if (start > 0) {
        const sp = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = Math.max(1, cols.length);
        td.style.blockSize = (start * rh) + "px";
        td.style.padding = "0";
        sp.appendChild(td);
        tbody.appendChild(sp);
      }
      for (let i = start; i < end; i++) {
        const r = rows[i];
        const tr = document.createElement("tr");
        tr.dataset.index = String(i);
        tr.dataset.rowKey = this._dgRowKey(r);
        cols.forEach((c, ci) => {
          const key = typeof c === "string" ? c : (c.key || c.label || "");
          const td = document.createElement("td");
          td.setAttribute("role", "gridcell");
          td.setAttribute("tabindex", "-1");
          const val = Array.isArray(r) ? r[ci] : (r ? r[key] : undefined);
          td.textContent = val != null ? val : "";
          if (!String(td.textContent).trim()) td.setAttribute("aria-label", labelText(this, "empty", "Empty"));
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      }
      if (end < rows.length) {
        const sp = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = Math.max(1, cols.length);
        td.style.blockSize = ((rows.length - end) * rh) + "px";
        td.style.padding = "0";
        sp.appendChild(td);
        tbody.appendChild(sp);
      }
      // The window re-renders rows, so the single tab stop has to be re-seeded
      // here too, or a scroll would leave the grid with no tabbable cell.
      if (!tbody.querySelector('[tabindex="0"]')) {
        const first = tbody.querySelector("tr[data-index] td");
        if (first) first.setAttribute("tabindex", "0");
      }
      this._dgApplySelection(tbody);
    }
    enhance() {
      if (this._wiredDataGrid) return;
      this._wiredDataGrid = true;
      // U-10: remember the last focused cell so a re-render can restore focus to
      // the same row/column (the base drops the focused node before render runs).
      this.addEventListener("focusin", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest("[role='gridcell'], [role='columnheader']") : null;
        if (!cell || !this.contains(cell)) return;
        const tr = cell.parentElement;
        if (!tr) return;
        this._dgFocus = {
          rowKey: tr.dataset ? tr.dataset.rowKey : undefined,
          index: tr.dataset ? tr.dataset.index : undefined,
          col: Array.from(tr.children).indexOf(cell),
          isHeader: cell.getAttribute("role") === "columnheader",
        };
      });
      const wrap = () => this.querySelector(".c-data-grid__wrap");
      const onScroll = () => {
        const w = wrap();
        if (w && this.hasAttribute("virtual")) this._renderDataGridWindow(w.scrollTop);
      };
      // attach after render creates wrap; use delegated listener on host
      this.addEventListener("scroll", (e) => {
        const w = e.target && e.target.classList && e.target.classList.contains("c-data-grid__wrap") ? e.target : null;
        if (w && this.hasAttribute("virtual")) this._renderDataGridWindow(w.scrollTop);
      }, true);
      // R34-04: re-render the window when the scroller's height changes (a layout
      // shift, a responsive breakpoint, a panel opening), so the rendered band
      // always covers the measured viewport instead of a stale first guess.
      if (typeof ResizeObserver === "function") {
        const ro = new ResizeObserver(() => {
          const w = wrap();
          if (w && this.hasAttribute("virtual")) this._renderDataGridWindow(w.scrollTop);
        });
        const w0 = wrap();
        if (w0) ro.observe(w0);
        onDispose(this, () => ro.disconnect());
      }
      this.addEventListener("keydown", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest("[role='gridcell'], [role='columnheader']") : null;
        if (!cell || !this.contains(cell)) return;
        const row = cell.parentElement;
        const table = this.querySelector(".c-data-grid__table");
        if (!table) return;
        // Keyboard column resize (Alt+ArrowLeft/Right on resizable th).
        if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight") && cell.hasAttribute("data-resizable")) {
          e.preventDefault();
          const ci = Array.from(row.children).indexOf(cell);
          const cur = cell.getBoundingClientRect().width || 100;
          const width = Math.max(48, cur + (e.key === "ArrowRight" ? 16 : -16));
          Array.from(table.rows).forEach((r) => { if (r.children[ci]) r.children[ci].style.inlineSize = width + "px"; });
          this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { column: ci, width } }));
          return;
        }
        // Keyboard sort on columnheader, keyboard select on gridcell.
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (cell.getAttribute("role") === "columnheader") cell.click();
          else if (row) row.click();
          return;
        }
        const rows = Array.from(table.querySelectorAll("tr"));
        const ri = rows.indexOf(row);
        const ci = Array.from(row.children).indexOf(cell);
        let target = null;
        if (e.key === "ArrowRight") target = row.children[ci + 1];
        else if (e.key === "ArrowLeft") target = row.children[ci - 1];
        else if (e.key === "ArrowDown") { const r = rows[ri + 1]; target = r && r.dataset.index !== undefined ? r.children[ci] : null; }
        else if (e.key === "ArrowUp") { const r = rows[ri - 1]; target = r && r.dataset.index !== undefined ? r.children[ci] : null; }
        if (target) {
          e.preventDefault();
          // Move the single tab stop with the focus.
          table.querySelectorAll('[tabindex="0"]').forEach((c) => c.setAttribute("tabindex", "-1"));
          target.setAttribute("tabindex", "0");
          try { target.focus(); } catch (err) {}
        } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && this.hasAttribute("virtual")) {
          // R34-16: the next row is outside the rendered window. Step the window
          // by one row and focus the cell that scrolled in, so arrowing down
          // through a large virtual grid never dead-ends at the window edge.
          const cur = Number(row.dataset.index);
          if (!Number.isFinite(cur)) return;
          const next = cur + (e.key === "ArrowDown" ? 1 : -1);
          const total = (this._dgRows || []).length;
          if (next < 0 || next >= total) return;
          e.preventDefault();
          const wrapEl = wrap();
          if (wrapEl) wrapEl.scrollTop = Math.max(0, next * this._rowHeight());
          this._renderDataGridWindow(wrapEl ? wrapEl.scrollTop : 0);
          const nextRow = this.querySelector('tr[data-index="' + next + '"]');
          const nextCell = nextRow && nextRow.children[ci];
          if (nextCell) {
            table.querySelectorAll('[tabindex="0"]').forEach((c) => c.setAttribute("tabindex", "-1"));
            nextCell.setAttribute("tabindex", "0");
            try { nextCell.focus(); } catch (err) {}
          }
        }
      });
      this.addEventListener("click", (e) => {
        const tr = e.target && e.target.closest ? e.target.closest("tr") : null;
        const th = e.target && e.target.closest ? e.target.closest("th") : null;
        if (tr && this.contains(tr) && !th && tr.dataset.rowKey !== undefined) {
          const key = tr.dataset.rowKey;
          const di = Number(tr.dataset.index);
          const keys = this._dgSelectedKeys || (this._dgSelectedKeys = new Set());
          if (keys.has(key)) keys.delete(key); else keys.add(key);
          this._dgApplySelection(tr.parentElement);
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { row: di, key, index: di } }));
        }
        if (th && this.contains(th)) {
          const idx = Array.from(th.parentElement.children).indexOf(th);
          if (this._dgSortCol === idx) this._dgSortDir = this._dgSortDir === "asc" ? "desc" : "asc";
          else { this._dgSortCol = idx; this._dgSortDir = "asc"; }
          const dir = this._dgSortDir;
          const table = this.querySelector(".c-data-grid__table");
          const tbody = table && table.querySelector("tbody");
          const thead = table && table.querySelector("thead");
          const cols = this._dgCols || [];
          const key = cols[idx] ? (typeof cols[idx] === "string" ? cols[idx] : (cols[idx].key || cols[idx].label || "")) : String(idx);
          const full = (this._dgFilteredRows || []).slice();
          full.sort((a, b) => {
            const va = Array.isArray(a) ? (a[idx] ?? "") : (a && a[key] != null ? a[key] : "");
            const vb = Array.isArray(b) ? (b[idx] ?? "") : (b && b[key] != null ? b[key] : "");
            const na = Number(va), nb = Number(vb);
            const cmp = (va !== "" && vb !== "" && !isNaN(na) && !isNaN(nb)) ? na - nb : String(va).localeCompare(String(vb));
            return dir === "asc" ? cmp : -cmp;
          });
          this._dgFilteredRows = full;
          if (this.hasAttribute("virtual") && !(Number(this.getAttribute("page-size")) > 0)) {
            this._dgRows = full;
            const w = wrap();
            this._renderDataGridWindow(w ? w.scrollTop : 0);
          } else if (tbody) {
            const page = Number(this.getAttribute("page") || 1);
            const pageSize = Number(this.getAttribute("page-size") || 0);
            let pageRows = full;
            if (pageSize > 0) { const start = (page - 1) * pageSize; pageRows = full.slice(start, start + pageSize); }
            setHTML(tbody, "");
            const selStart = pageSize > 0 ? (page - 1) * pageSize : 0;
            pageRows.forEach((r, li) => {
              const tr = document.createElement("tr");
              tr.dataset.rowKey = this._dgRowKey(r);
              tr.dataset.index = String(selStart + li);
              cols.forEach((c, ci) => {
                const k = typeof c === "string" ? c : (c.key || c.label || "");
                const td = document.createElement("td");
                td.setAttribute("role", "gridcell");
                td.setAttribute("tabindex", "-1");
                const val = Array.isArray(r) ? r[ci] : (r ? r[k] : undefined);
                td.textContent = val != null ? val : "";
                tr.appendChild(td);
              });
              tbody.appendChild(tr);
            });
            this._dgApplySelection(tbody);
          }
          // Update aria-sort on headers.
          if (thead) Array.from(thead.querySelectorAll("th")).forEach((h, i) => {
            h.setAttribute("aria-sort", i === idx ? (dir === "asc" ? "ascending" : "descending") : "none");
          });
          this.dispatchEvent(new CustomEvent("contour:sort", { bubbles: true, composed: true, detail: { column: idx, direction: dir } }));
        }
      });
      this.addEventListener("pointerdown", (e) => {
        if (!this.hasAttribute("resizable")) return;
        const th = e.target && e.target.closest ? e.target.closest("th[data-resizable]") : null;
        if (!th || !this.contains(th) || th.getBoundingClientRect().right - e.clientX > 10) return;
        e.preventDefault();
        const startX = e.clientX;
        const startWidth = th.getBoundingClientRect().width;
        const index = Array.from(th.parentElement.children).indexOf(th);
        let lastWidth = startWidth;
        const move = (event) => {
          lastWidth = Math.max(48, startWidth + event.clientX - startX);
          const table = this.querySelector(".c-data-grid__table");
          if (table) Array.from(table.rows).forEach((row) => { if (row.children[index]) row.children[index].style.inlineSize = lastWidth + "px"; });
        };
        const stop = () => {
          window.removeEventListener("pointermove", move);
          this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { column: index, width: lastWidth } }));
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", stop, { once: true });
        onDispose(this, stop);
      });
      // The base class's keyed restore runs before enhance; re-assert the
      // store-driven selection so a restore cannot clobber it (R25-04).
      this._dgApplySelection(this.querySelector(".c-data-grid__table tbody"));
    }
  }
  define("contour-data-grid", ContourDataGrid);

/**
 * Tree Grid: web component wrapper.
 * Attributes: `items`, `expanded`.
 */
class ContourTreeGrid extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["items", "rows", "expanded", "loading", "error", "empty"]; }
    static get properties() { return { items: { attribute: "items" }, rows: { attribute: "rows" }, expanded: { attribute: "expanded" }, loading: { attribute: "loading" }, error: { attribute: "error" }, empty: { attribute: "empty" } }; }
    _expandedSet() {
      const raw = this.getAttribute("expanded");
      if (!raw) return new Set();
      try { return new Set(JSON.parse(raw)); } catch (e) { return new Set([raw]); }
    }
    render() {
      this.classList.add("c-tree-grid");
      const table = this.ensure(".c-tree-grid__table", () => { const el = document.createElement("table"); el.className = "c-table c-tree-grid__table"; el.setAttribute("role", "treegrid"); return el; });
      table.setAttribute("aria-label", labelText(this, "tree-grid", "Tree grid"));
      const tbody = this.ensure("tbody", () => { const el = document.createElement("tbody"); return el; });
      if (tbody.parentNode !== table) table.appendChild(tbody);
      setHTML(tbody, "");
      if (this.hasAttribute("loading") || this.hasAttribute("error") || this.hasAttribute("empty")) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.style.textAlign = "center";
        td.style.color = "var(--color-text-muted)";
        if (this.hasAttribute("loading")) td.textContent = this.getAttribute("loading") || "Loading…";
        else if (this.hasAttribute("error")) td.textContent = this.getAttribute("error") || "Error";
        else td.textContent = this.getAttribute("empty") || "No data";
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        const items = this.getAttribute("items") || this.getAttribute("rows");
        let parsed = [];
        try { parsed = items ? JSON.parse(items) : []; } catch (e) { parsed = []; }
        if (!Array.isArray(parsed)) parsed = [];
        const expanded = this._expandedSet();
        const rows = [];
        const renderNode = (node, depth, path, posInSet, setSize) => {
          const tr = document.createElement("tr");
          tr.setAttribute("role", "row");
          tr.setAttribute("tabindex", rows.length === 0 ? "0" : "-1");
          tr.setAttribute("aria-level", String(depth + 1));
          tr.setAttribute("aria-posinset", String(posInSet));
          tr.setAttribute("aria-setsize", String(setSize));
          tr.dataset.path = path;
          if (this._tgSelectedPath === path) tr.setAttribute("aria-selected", "true");
          const hasChildren = !!(node && Array.isArray(node.children) && node.children.length);
          if (hasChildren) {
            tr.setAttribute("aria-expanded", expanded.has(path) ? "true" : "false");
          }
          const td = document.createElement("td");
          td.setAttribute("role", "gridcell");
          td.style.setProperty("--tree-depth", String(depth));
          const label = (node && (node.label || node.text || node.name)) || "";
          if (hasChildren) {
            const toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "c-tree-grid__toggle";
            toggle.tabIndex = -1;
            toggle.textContent = expanded.has(path) ? "▾" : "▸";
            toggle.setAttribute("aria-label", (expanded.has(path) ? "Collapse" : "Expand") + " " + label);
            td.appendChild(toggle);
          }
          const span = document.createElement("span");
          span.className = "c-tree-grid__label";
          span.textContent = label;
          td.appendChild(span);
          tr.appendChild(td);
          tbody.appendChild(tr);
          rows.push(tr);
          if (hasChildren && expanded.has(path)) {
            node.children.forEach((c, i) => renderNode(c, depth + 1, path + "." + i, i + 1, node.children.length));
          }
        };
        parsed.forEach((n, i) => renderNode(n, 0, String(i), i + 1, parsed.length));
      }
      // Wrap the table in the same scroller the reflow gate requires, so a
      // tree grid is not a bare .c-table that stretches the page.
      let wrap = this.querySelector(".c-tree-grid__wrap");
      if (!wrap) { wrap = document.createElement("div"); wrap.className = "c-table-wrap c-tree-grid__wrap"; }
      if (table.parentNode !== wrap) wrap.appendChild(table);
      if (wrap.parentNode !== this) this.appendChild(wrap);
    }
    enhance() {
      if (this._wiredTreeGrid) return;
      this._wiredTreeGrid = true;
      const rows = () => Array.from(this.querySelectorAll("tr[role='row']"));
      const focusRow = (target) => {
        if (!target) return;
        rows().forEach((r) => r.setAttribute("tabindex", r === target ? "0" : "-1"));
        try { target.focus(); } catch (err) {}
      };
      this.addEventListener("click", (e) => {
        const toggle = e.target && e.target.closest ? e.target.closest(".c-tree-grid__toggle") : null;
        const tr = e.target && e.target.closest ? e.target.closest("tr[role='row']") : null;
        if (!tr || !this.contains(tr)) return;
        const path = tr.dataset.path;
        focusRow(tr);
        if (toggle) {
          e.preventDefault();
          const expanded = this._expandedSet();
          if (expanded.has(path)) expanded.delete(path); else expanded.add(path);
          this.setAttribute("expanded", JSON.stringify([...expanded]));
          this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { path, expanded: expanded.has(path) } }));
        } else {
          this._tgSelectedPath = path;
          rows().forEach((r) => r.setAttribute("aria-selected", String(r === tr)));
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { path } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const tr = e.target && e.target.closest ? e.target.closest("tr[role='row']") : null;
        if (!tr || !this.contains(tr)) return;
        const all = rows();
        const idx = all.indexOf(tr);
        const path = tr.dataset.path || "";
        const hasChildren = tr.getAttribute("aria-expanded") !== null;
        const expanded = this._expandedSet();
        if (e.key === "ArrowRight") {
          e.preventDefault();
          if (hasChildren && !expanded.has(path)) {
            expanded.add(path);
            this.setAttribute("expanded", JSON.stringify([...expanded]));
            this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { path, expanded: true } }));
          } else if (hasChildren && expanded.has(path) && all[idx + 1]) {
            focusRow(all[idx + 1]);
          }
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (hasChildren && expanded.has(path)) {
            expanded.delete(path);
            this.setAttribute("expanded", JSON.stringify([...expanded]));
            this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { path, expanded: false } }));
          } else if (path.includes(".")) {
            const parentPath = path.slice(0, path.lastIndexOf("."));
            const parent = all.find((r) => r.dataset.path === parentPath);
            if (parent) focusRow(parent);
          }
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          if (all[idx + 1]) focusRow(all[idx + 1]);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          if (all[idx - 1]) focusRow(all[idx - 1]);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const toggle = tr.querySelector(".c-tree-grid__toggle");
          if (e.key === "Enter" && toggle) toggle.click();
          else {
            this._tgSelectedPath = path;
            all.forEach((r) => r.setAttribute("aria-selected", String(r === tr)));
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { path } }));
          }
        }
      });
    }
  }
  define("contour-tree-grid", ContourTreeGrid);

/**
 * Data Quality (R33-46): a compact indicator of a dataset's quality —
 * completeness, freshness and accuracy, each 0–100. Attributes: `label`,
 * `completeness`, `freshness`, `accuracy`. Renders one labelled bar per
 * dimension; a dimension with no value is hidden rather than shown as zero.
 *
 * `variant="checklist"` replaces the bars with pass/warn/fail rows read from a
 * `checks` JSON array (`[{ label, status, detail }]`). The status carries a
 * word as well as a hue, so the result is readable without colour, and `detail`
 * is the row's supporting sentence. This is the list-shaped contract a
 * data-quality panel needs when the question is "what failed", not "how much".
 */
class ContourDataQuality extends ContourBase {
    static get observed() { return ["label", "completeness", "freshness", "accuracy", "variant", "checks", "empty"]; }
    static get properties() { return { label: { attribute: "label" }, completeness: { attribute: "completeness", type: Number }, freshness: { attribute: "freshness", type: Number }, accuracy: { attribute: "accuracy", type: Number }, variant: { attribute: "variant" }, checks: { attribute: "checks" }, empty: { attribute: "empty" } }; }
    render() {
      this.classList.add("c-data-quality");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      const label = this.getAttribute("label");
      if (label) this.setAttribute("aria-label", label); else this.removeAttribute("aria-label");
      const checklist = this.getAttribute("variant") === "checklist";
      this.classList.toggle("c-data-quality--checklist", checklist);
      if (checklist) {
        // The bar rows belong to the percentage form; drop them and any stale
        // list so switching variant never leaves both shapes in one host.
        Array.from(this.querySelectorAll(".c-data-quality__row")).forEach((n) => n.remove());
        const list = this.ensure(".c-data-quality__list", () => {
          const ul = document.createElement("ul"); ul.className = "c-data-quality__list"; ul.setAttribute("role", "list"); return ul;
        });
        setHTML(list, "");
        let checks = [];
        try { const p = JSON.parse(this.getAttribute("checks") || "[]"); if (Array.isArray(p)) checks = p; } catch (e) { warnBadJson(this, "checks", e); }
        if (!checks.length) { list.remove(); renderEmpty(this, "data-quality"); return; }
        checks.forEach((c) => {
          const name = typeof c === "string" ? c : (c.label || c.name || "");
          const raw = (typeof c === "object" && c && c.status) ? String(c.status).toLowerCase() : "pass";
          const status = raw === "warn" || raw === "fail" ? raw : "pass";
          const detail = (typeof c === "object" && c && c.detail) ? String(c.detail) : "";
          const li = document.createElement("li");
          li.className = "c-data-quality__check";
          li.dataset.status = status;
          const badge = document.createElement("span");
          badge.className = "c-data-quality__status c-data-quality__status--" + status;
          badge.textContent = status === "fail" ? "Fail" : status === "warn" ? "Warn" : "Pass";
          const lbl = document.createElement("span");
          lbl.className = "c-data-quality__check-label";
          lbl.textContent = name;
          li.appendChild(badge);
          li.appendChild(lbl);
          if (detail) {
            const d = document.createElement("span");
            d.className = "c-data-quality__detail";
            d.textContent = detail;
            li.appendChild(d);
          }
          list.appendChild(li);
        });
        return;
      }
      const staleList = this.querySelector(".c-data-quality__list");
      if (staleList) staleList.remove();
      for (const [attr, name] of [["completeness", "Completeness"], ["freshness", "Freshness"], ["accuracy", "Accuracy"]]) {
        const row = this.ensure(".c-data-quality__row[data-dim='" + attr + "']", () => {
          const r = document.createElement("div"); r.className = "c-data-quality__row"; r.dataset.dim = attr;
          const l = document.createElement("span"); l.className = "c-data-quality__label"; r.appendChild(l);
          const bar = document.createElement("span"); bar.className = "c-data-quality__bar"; r.appendChild(bar);
          const v = document.createElement("span"); v.className = "c-data-quality__value"; r.appendChild(v);
          return r;
        });
        const raw = this.getAttribute(attr);
        if (raw === null || raw === "") { row.setAttribute("hidden", ""); continue; }
        row.removeAttribute("hidden");
        const pct = Math.max(0, Math.min(100, Number(raw) || 0));
        row.querySelector(".c-data-quality__label").textContent = name;
        row.querySelector(".c-data-quality__bar").style.setProperty("--dq", pct + "%");
        row.querySelector(".c-data-quality__value").textContent = pct + "%";
      }
    }
  }
  define("contour-data-quality", ContourDataQuality);
