import { setHTML, ContourBase, define, onDispose, formatValue, contourId, navKey, isRtl, cssLength , safeColor, warnBadJson, labelText, flagOn } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, parseArrayAttr, stateLabel, virtualRange } from './states.mjs';
import { donutSlices, barRects, smoothPath, polylinePoints, contourPaths } from './svg.mjs';
import { paintDonutGlyph, paintSparklineGlyph, paintPurityRing } from './glyph.mjs';

/**
 * Table: web component wrapper.
 * Composition contract (P16, stable): authored content wins over the `rows`/`columns` JSON attributes — when authored children exist the JSON path is skipped entirely. Generated regions carry part="header"/part="body".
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
    static get observed() { return ["columns", "rows", "page", "page-size", "sort", "sort-dir", "virtual", "title", "selected", "empty", "loading", "error", "retry", "skeleton", "persist", "density", "visible-columns", "cache-key", "lazy", "no-cache", "refresh", "src", "timeout"]; }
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
    // Resolve a row's cell for a column: array rows positional, object rows keyed (matches contour-data-grid).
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
    // R31-29: hide columns not listed in `visible-columns` (JSON index array).
    _applyVisibleColumns(table) {
      const raw = this.getAttribute("visible-columns");
      if (!raw) return;
      let vis = null;
      try { const p = JSON.parse(raw); if (Array.isArray(p)) vis = new Set(p.map(Number)); } catch (e) { /* ignore */ }
      if (!vis || !vis.size) return;
      const show = (i) => vis.has(i);
      table.querySelectorAll("thead tr th").forEach((th, i) => { th.hidden = !show(i); });
      table.querySelectorAll("tbody tr").forEach((tr) => {
        if (tr.children.length === 1 && tr.children[0].hasAttribute("colspan")) return; // spacer row
        Array.from(tr.children).forEach((td, i) => { td.hidden = !show(i); });
      });
    }
    render() {
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      // An authored label names the table; "Table" is the fallback.
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Table");
      // R34-123: a stable, announced selected-count. The region is visually
      // hidden and polite, so the count is read without shifting the layout;
      // clearing the selection (select-all off) resets it to empty.
      let selStatus = this.querySelector(".c-table__selection-status");
      if (!selStatus) {
        selStatus = document.createElement("span");
        selStatus.className = "c-table__selection-status visually-hidden";
        selStatus.setAttribute("aria-live", "polite");
        this.appendChild(selStatus);
      }
      const selCount = this._selectionControlled
        ? (this._selectedKeys ? this._selectedKeys.size : 0)
        : (this._selectedRows ? this._selectedRows.size : 0);
      selStatus.textContent = selCount ? `${selCount} selected` : "";
      wireStates(this);
      loadRemote(this, "rows");
      if (renderStates(this, "table")) return;
      // The host is not a <table>, so it carries no table rule. The scroller the
      // reflow contract requires is a real block element inside it.
      const columns = this.getAttribute("columns");
      const rows = remoteData(this, "rows");
      // Slot composition: an authored table wins over the JSON attributes.
      const authored = Array.from(this.children).filter((n) => !n.classList || (!n.classList.contains("c-table-wrap") && !n.classList.contains("c-table__selection-status")));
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
            // Resolve the sort cell by column key for object rows (matches _cellFor); positional read was a no-op.
            working.sort((a, b) => this._compare(this._cellFor(a, colSpec, col), this._cellFor(b, colSpec, col), type) * dir);
          }
          // Column filters: narrow `working` by each active filter.
          if (!this._filters) this._filters = {};
          const activeFilters = Object.keys(this._filters).filter((k) => this._filters[k]);
          if (activeFilters.length) {
            working = working.filter((row) => activeFilters.every((k) => {
              const ci = Number(k);
              const q = String(this._filters[ci] || "").toLowerCase();
              if (!q) return true;
              // R28-37: key-resolved cell for object rows (positional row[ci] read undefined, filtering out all object rows).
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
          // Keep row objects in memory instead of serializing each into a data-row attribute: JSON duplicated data and bloated every row.
          this._rowData = pageData;
// R25-04: controlled selection input. The key column is resolved from column specs; `selected` attribute is parsed only when it changes (internal changes emit events for the store to write back — reflecting the attribute would re-enter render).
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

// The scroller must survive a re-render. Created through ensure() it was an ordinary generated node, so the base class dropped and rebuilt it on every render — including the render a scroll frame triggers. The replacement then had scrollTop 0, so the virtual window recomputed from the top and the table snapped back to row 0 on the first wheel tick (DW-5). keepNode() leaves it alive; its scroll offset is carried by the element instead of by a snapshot.
          const wrap = this._virtualWrap || this.keepNode(
            this.ensure(".c-table-wrap", () => {
              const el = document.createElement("div");
              el.className = "c-table-wrap";
              // R24-04: scroller wrapper needs to be focusable and labelled
              // so keyboard users can scroll it and screen readers announce it.
              el.setAttribute("tabindex", "0");
              el.setAttribute("role", "region");
              el.setAttribute("aria-label", labelText(this, "table-data", "Table data"));
              return el;
            })
          );
          this._virtualWrap = wrap;
// Reuse the existing table when columns are unchanged, rebuilding only the body. This avoids O(n) DOM churn on row-only updates.
          const colsKey = JSON.stringify(cols);
          const table = (wrap.querySelector("table.c-table") && this._tableCols === colsKey)
            ? wrap.querySelector("table.c-table")
            : (() => {
                const t = document.createElement("table");
                t.className = "c-table";
                // A table needs a caption: the host's region label is outside the table, so a reader who enters it hears column headers with no statement of what the table is. Visually hidden keeps the block layout unchanged.
                const captionEl = document.createElement("caption");
                captionEl.className = "visually-hidden";
                captionEl.textContent = this.getAttribute("title") || this.getAttribute("aria-label") || "Table";
                t.appendChild(captionEl);
                const thead = document.createElement("thead");
                thead.setAttribute("part", "header");
                const tr = document.createElement("tr");
                cols.forEach((c, i) => {
                  const colLabel = typeof c === "string" ? c : (c.label || c.title || c);
                  const th = document.createElement("th");
                  const sortable = (typeof c === "object" && c !== null && c.sort);
                  const isSelect = (typeof c === "object" && c !== null && c.select);
                  const isFilter = (typeof c === "object" && c !== null && c.filter);
                  const numeric = (typeof c === "object" && c !== null && (c.type === "number" || c.type === "numeric"));
                  if (numeric) th.classList.add("c-table__number");
if (isFilter) {
                      th.className = th.className.trim();
                      const inp = document.createElement("input");
                      inp.type = "search";
                      inp.className = "c-table__filter-input";
                      inp.placeholder = colLabel;
                      // A placeholder is not a label: a reader who tabs into the filter hears "edit text" with no column name. Name it.
                      inp.setAttribute("aria-label", labelText(this, "filter", "Filter") + " " + colLabel);
                      inp.dataset.filterIndex = String(i);
                      if (this._filters && this._filters[i]) inp.value = this._filters[i];
                      th.appendChild(inp);
                    } else if (isSelect) {
                      th.className = (th.className + " c-table__select").trim();
                      const cb = document.createElement("input");
                      cb.type = "checkbox";
                      cb.className = "c-table__select-all";
                      cb.setAttribute("aria-label", labelText(this, "select-all-rows", "Select all rows"));
                      // Stable identity for the base class's control-state restoration, so it never index-matches onto a row box.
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
                    setHTML(svg, '<use href="#i-chevron-down" />');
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
                const tbodyEl = document.createElement("tbody");
                tbodyEl.setAttribute("part", "body");
                t.appendChild(tbodyEl);
                return t;
              })();
          this._tableCols = colsKey;
          // R31-29: visible-columns (JSON array of column indices) hides the
          // others. Applied as a post-render hide so the sort indices and the
          // data model stay on the full column set.
          this._applyVisibleColumns(table);
          // Keep sort indicators in sync even when the table element is reused.
          cols.forEach((c, i) => {
            if (typeof c === "object" && c !== null && c.sort) {
              const th = table.querySelector("thead tr th:nth-child(" + (i + 1) + ")");
              if (th) th.setAttribute("aria-sort", (this._sortCol === i) ? (this._sortDir === -1 ? "descending" : "ascending") : "none");
            }
          });
          const tbody = table.querySelector("tbody");
          // Clearing the body clamps the scroller's scrollTop to 0 (the content is momentarily gone), so the virtual window would recompute from the top on the next scroll frame and the table would snap back to row 0 (DW-5). Carry the offset across the rebuild and restore it once the new rows are in. The scroll handler records what the reader asked for, because by the time render() runs the element may already have been clamped by the previous rebuild.
          const wrapScrollTop = this._tablePendingScrollTop != null ? this._tablePendingScrollTop : wrap.scrollTop;
          this._tablePendingScrollTop = null;
          tbody.innerHTML = "";
          const useVirtual = this.hasAttribute("virtual") && !usePaging && pageData.length > 100;
          // One fallback matching ui.mjs: the two used to disagree (36 vs 32), so a table and a data grid on the same page computed different windows from the same token.
          const rowHeight = this._measuredRowHeight || cssLength("--data-grid-row-height", 32);
          const windowSize = 30;
          const overscan = 10;
          let windowStart = 0;
          let visibleData = pageData;
          if (useVirtual) {
            // R34-58: the start clamp is the shared virtualRange geometry (the
            // grid uses the same helper), so the table and grid agree on where a
            // scroll offset lands; the table keeps its count-based window size.
            windowStart = virtualRange(wrapScrollTop, rowHeight, (windowSize - overscan) * rowHeight, pageData.length, overscan).start;
            visibleData = pageData.slice(windowStart, windowStart + windowSize + overscan * 2);
            table.setAttribute("aria-rowcount", String(pageData.length + 1));
            // Record which window is on screen so the scroll handler can tell a scroll that moves the window from one that does not.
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
              // R25-04: the datum key rides the row so handlers and consumers can address identity, not view position.
              const rowKey = this._rowKey(row);
              tr.dataset.rowKey = rowKey;
              // One tab stop per grid, not one per row: every row is -1 and the arrow keys move a roving tabindex. A 1,000-row table was 1,000 tab stops before this.
              tr.setAttribute("tabindex", "-1");
              cols.forEach((c, ci) => {
                const isSelect = (typeof c === "object" && c !== null && c.select);
                const numeric = (typeof c === "object" && c !== null && (c.type === "number" || c.type === "numeric"));
                const td = document.createElement("td");
                if (numeric) td.classList.add("c-table__number");
if (isSelect) {
                    const cb = document.createElement("input");
                    cb.type = "checkbox";
                    cb.className = "c-table__row-select";
                    cb.dataset.rowIndex = String(windowStart + ri);
                    cb.setAttribute("aria-label", labelText(this, "select-row", "Select row") + " " + (rowKey ?? (windowStart + ri + 1)));
                    // The base class preserves form-control state across a re-render; UNKEYED checkboxes restore by position, which would paint the pre-sort checked positions onto the new row order (and a virtual window's onto different rows). The preserve key makes that restoration identity-based: a row's checked state follows its datum, and a row newly scrolled into the window keeps the state render gave it.
                    cb.dataset.contourPreserveKey = rowKey;
                    // Controlled mode checks by KEY (survives sort/filter/window moves); legacy mode keeps the positional contract. The checkbox's checked state is the ARIA reflection — a plain <table> row must not carry aria-selected (grid-only state).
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
          // Keep exactly one row in the tab order: the first rendered row when none is active yet, so the grid is a single tab stop.
          if (!tbody.querySelector('tr[tabindex="0"]')) {
            const first = tbody.querySelector("tr[data-row-index]");
            if (first) first.setAttribute("tabindex", "0");
          }
// Measure a real row so the virtual window uses the rendered height, not a guess: the old fixed 36px disagreed with the measured 64.1px, so the spacers and the scroll math were both wrong.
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
            // Clear the contents, not the scroller: innerHTML = "" on the wrap would also reset its scrollTop, which is the offset the virtual window is computed from.
            while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
            wrap.appendChild(table);
          }
          if (wrap.parentNode !== this) this.appendChild(wrap);
          // Restore the scroll offset the body rebuild clamped away. Doing it here, before the browser has painted the empty body, is what keeps the virtual window anchored to the row the reader is looking at.
          if (useVirtual && wrapScrollTop > 0 && wrap.scrollTop !== wrapScrollTop) {
            // The scroll event this assignment emits is asynchronous — it fires after this task, by which time a try/finally flag has already been cleared. A timestamp is what survives the gap: the handler below ignores any scroll that arrives within a frame of a restore, because that scroll is the restore, not the reader.
            this._tableScrollRestoredAt = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
            wrap.scrollTop = wrapScrollTop;
          }
          // Optional fixed-row DOM windowing for large datasets. Opt-in via `virtual`.
          if (this.hasAttribute("virtual")) {
            wrap.style.maxHeight = wrap.style.maxHeight || "24rem";
            wrap.style.overflow = "auto";
            // content-visibility: auto on the wrap collapses its scrollHeight to the contain-intrinsic-size placeholder (300px), so a virtual scroller has nothing to scroll through and the window never advances (DW-5). The wrap is the scroll target here, so it must render its contents; the windowing already keeps the DOM small.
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
// R25-04: re-assert the selection AFTER the base's form-control restore. That restore preserves user-typed state across a re-render and runs after render(); for a CONTROLLED selection the store-driven state is the truth, so the rendered checks are re-applied here — enhance() runs last on both the connect and the re-render path. Idempotent and window-sized; the select-all box keeps the base's own restoration.
    // R34-123: refresh the announced selected-count without a full re-render.
    _updateSelectionStatus() {
      const st = this.querySelector(".c-table__selection-status");
      if (!st) return;
      const n = this._selectionControlled ? (this._selectedKeys ? this._selectedKeys.size : 0) : (this._selectedRows ? this._selectedRows.size : 0);
      st.textContent = n ? `${n} selected` : "";
    }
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
      // R31-32: the select-all box is tri-state when only part of the rendered
      // window is selected; without this it read as "nothing selected".
      const all = this.querySelector(".c-table__select-all");
      if (all) {
        const boxes = Array.from(this.querySelectorAll(".c-table__row-select"));
        const n = boxes.filter((cb) => cb.checked).length;
        all.checked = boxes.length > 0 && n === boxes.length;
        all.indeterminate = n > 0 && n < boxes.length;
        // A windowed table selects the rendered page, not the dataset, so its
        // control must say so — "Select all rows" would overstate the scope.
        all.setAttribute("aria-label", flagOn(this, "virtual")
          ? labelText(this, "select-visible-rows", "Select visible rows")
          : labelText(this, "select-all-rows", "Select all rows"));
      }
    }
    enhance() {
      this._applySelectionToDom();
      if (this._wiredTable) return;
      this._wiredTable = true;
      const handleSort = (th) => {
        const idx = Number(th.dataset.sortIndex);
        if (!Number.isFinite(idx)) return;
        // R34-122: three-state cycle — ascending → descending → none (reset), so
        // a reader can clear the sort from the header without a separate control.
        if (this._sortCol === idx) {
          if (this._sortDir === 1) this._sortDir = -1;
          else { this._sortCol = null; this._sortDir = 1; }
        } else {
          this._sortCol = idx;
          this._sortDir = 1;
        }
        const dir = this._sortCol === idx ? (this._sortDir === 1 ? "ascending" : "descending") : "none";
        this.dispatchEvent(new CustomEvent("contour:sort", { bubbles: true, composed: true, detail: { column: idx, direction: dir } }));
        this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { sort: this._sortCol === idx ? idx : null, sortDir: dir } } }));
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
// Reflect page on host for consumers (D-04); marked internal so render preserves _page (B3-01).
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
// Only re-render when computed window moves. Scroller emits per-pixel scroll; rebuilding 50 rows per event is wasteful and creates feedback loop (rebuild emits scroll). Window = scrollTop/rowHeight; compare that index.
        const wrap = e.target;
        const rowHeight = this._measuredRowHeight || cssLength("--data-grid-row-height", 32);
        const maxStart = Math.max(0, (this._rowData ? this._rowData.length : 0) - 30);
        const start = Math.min(maxStart, Math.max(0, Math.floor(wrap.scrollTop / rowHeight) - 10));
        if (this._tableWindowStart === start) return;
        if (this._tableVirtualRaf) return;
// Remember offset reader asked for; render clears body clamping scrollTop to 0 before render reads it — carry value here.
        this._tablePendingScrollTop = wrap.scrollTop;
        const run = () => { this._tableVirtualRaf = 0; this.requestRender(); };
        this._tableVirtualRaf = typeof requestAnimationFrame === "function" ? requestAnimationFrame(run) : setTimeout(run, 16);
      }, true);
// A pending virtual-scroll frame must not outlive its host: the callback calls requestRender() on a detached element. Cancel whichever handle the environment produced (rAF id or setTimeout id).
      onDispose(this, () => {
        if (this._tableVirtualRaf) {
          if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(this._tableVirtualRaf);
          else clearTimeout(this._tableVirtualRaf);
          this._tableVirtualRaf = 0;
        }
      });
// Row selection (F-09): track checked rows and emit contour:select.
      // R25-04: in controlled mode the KEY set is the source of truth and the positional set is derived; in legacy mode the positional set stays the source of truth and keys are derived for the additive event fields.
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
          this._applySelectionToDom();
          this._updateSelectionStatus();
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
// Select-all scope = rendered rows (R24-161); controlled mode adds/removes keys, keeps selections outside window.
            cbs.forEach((c) => {
              const i = Number(c.dataset.rowIndex);
              const k = this._rowKey(this._rowData ? this._rowData[i] : undefined);
              if (all.checked) this._selectedKeys.add(k); else this._selectedKeys.delete(k);
            });
            this._syncSelectionRows();
          } else {
            this._selectedRows = new Set(all.checked ? cbs.map((c) => Number(c.dataset.rowIndex)) : []);
          }
          all.indeterminate = false;
          this._updateSelectionStatus();
          const rows = Array.from(this._selectedRows);
          const keys = this._selectionKeys();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { rows } }));
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { selectedRows: rows, selectedKeys: keys } } }));
        }
      });
// Map-linked table (CARTO-inspired): emit contour:hover on row hover so a consumer can highlight/zoom the corresponding feature on the map. Contour stays engine-agnostic: it only announces the row.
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
// Map-linked table (R16-17): click-to-zoom emits contour:zoom for engine-agnostic row highlighting.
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
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "data-table", "Data table"));
    }
  }
  define("contour-data-table", ContourDataTable);
// R31-130: column picker over the table `columns` contract. A list of
// checkboxes (one per column); toggling one emits contour:column-toggle
// {column,visible} so the table can show/hide that column. No table fork.
class ContourColumnPicker extends ContourBase {
    static get observed() { return ["columns", "label"]; }
    static get properties() { return { columns: { attribute: "columns" }, label: { attribute: "label" } }; }
    // Contract (U-13): `columns` is a JSON array. Each item is either a string
    // (the column key) or an object `{ key?, value?, name?, label?, checked? }`.
    // The checkbox `data-column` (and the `contour:column-toggle` detail) always
    // carries a STRING key — `key ?? value ?? name ?? label` — never the object
    // stringified to "[object Object]". `checked`/`visible` default to true.
    render() {
      this.classList.add("c-column-picker");
      const btn = this.ensure(".c-column-picker__trigger", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-column-picker__trigger"; return b; });
      setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-sliders" /></svg>');
      btn.appendChild(document.createTextNode(" " + (this.getAttribute("label") || labelText(this, "columns", "Columns"))));
      const panel = this.ensure(".c-column-picker__panel", () => { const p = document.createElement("div"); p.className = "c-column-picker__panel"; return p; });
      let cols = [];
      try { const p = JSON.parse(this.getAttribute("columns") || "[]"); if (Array.isArray(p)) cols = p; } catch (e) { /* empty */ }
      panel.innerHTML = "";
      cols.forEach((c) => {
        const isStr = typeof c === "string";
        const name = isStr ? c : (c.label || c.name || c.key || c.value || "");
        // U-13: a string key, never "[object Object]".
        let key = isStr ? c : (c.key != null ? c.key : (c.value != null ? c.value : (c.name != null ? c.name : name)));
        key = String(key);
        const item = document.createElement("label");
        item.className = "c-column-picker__item";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = isStr ? true : (c.checked != null ? !!c.checked : (c.visible != null ? !!c.visible : true));
        cb.dataset.column = key;
        item.appendChild(cb);
        item.appendChild(document.createTextNode(" " + (name || key)));
        panel.appendChild(item);
      });
    }
    enhance() {
      if (this._wiredColPicker) return;
      this._wiredColPicker = true;
      this.addEventListener("change", (e) => {
        const cb = e.target && e.target.closest ? e.target.closest(".c-column-picker__item input") : null;
        if (!cb || !this.contains(cb)) return;
        this.dispatchEvent(new CustomEvent("contour:column-toggle", { bubbles: true, composed: true, detail: { column: cb.dataset.column, visible: cb.checked } }));
      });
    }
  }
  define("contour-column-picker", ContourColumnPicker);
