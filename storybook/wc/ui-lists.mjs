import { setHTML, ContourBase, define, onDispose, navKey, cssLength, warnBadJson, labelText } from './core.mjs';

/**
 * Virtual List: web component wrapper.
 * Attributes: `items`, `item-height`, `orientation`, `sticky`.
 */
class ContourVirtualList extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["items", "item-height", "orientation", "sticky", "capacity"]; }
    static get properties() { return { items: { attribute: "items" }, "item-height": { attribute: "item-height" }, orientation: { attribute: "orientation" }, sticky: { attribute: "sticky", type: Boolean }, capacity: { attribute: "capacity", type: Number } }; }
    _items() {
      const items = this.getAttribute("items");
      let parsed = [];
      try { parsed = items ? JSON.parse(items) : []; } catch (e) { warnBadJson(this, "items", e); parsed = []; }
      return Array.isArray(parsed) ? parsed : [];
    }
    // U-11: a hard cap on the data set (distinct from the render window). Past
    // the cap the list shows the first `capacity` rows and a status line, so a
    // consumer drops its ad hoc "showing N of M" label. Emits contour:cap once
    // per cap change.
    _capacity() {
      const c = Number(this.getAttribute("capacity"));
      return Number.isFinite(c) && c > 0 ? Math.floor(c) : 0;
    }
    _itemHeight() {
      const h = Number(this.getAttribute("item-height"));
      if (Number.isFinite(h) && h > 0) return h;
      return cssLength("--virtual-list-item-height", 28);
    }
    _autoHeight() {
      return this.getAttribute("item-height") === "auto";
    }
    render() {
      this.classList.add("c-virtual-list");
      this.setAttribute("role", "list");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "virtual-list", "Virtual list"));
      const scroller = this.ensure(".c-virtual-list__scroller", () => { const el = document.createElement("div"); el.className = "c-virtual-list__scroller"; return el; });
      scroller.setAttribute("role", "presentation");
      const horizontal = this.getAttribute("orientation") === "horizontal";
      scroller.style.overflowX = horizontal ? "auto" : "hidden";
      scroller.style.overflowY = horizontal ? "hidden" : "auto";
      const inner = this.ensure(".c-virtual-list__inner", () => { const el = document.createElement("div"); el.className = "c-virtual-list__inner"; el.style.position = "relative"; return el; });
      if (inner.parentNode !== scroller) scroller.appendChild(inner);
      // U-11: a capacity status line, a sibling of the scroller so it stays
      // visible while the list scrolls. Present only past the cap.
      const cap = this._capacity();
      const all = this._items();
      const status = this.querySelector(".c-virtual-list__capacity");
      if (cap > 0 && all.length > cap) {
        const line = status || document.createElement("div");
        line.className = "c-virtual-list__capacity";
        line.setAttribute("role", "status");
        line.setAttribute("aria-live", "polite");
        line.textContent = labelText(this, "capacity", "Showing {shown} of {total}")
          .replace("{shown}", String(cap)).replace("{total}", String(all.length));
        if (!status) this.appendChild(line);
        // Announce the cap once per change, not on every scroll re-render.
        if (this._vlCapKey !== cap + ":" + all.length) {
          this._vlCapKey = cap + ":" + all.length;
          this.dispatchEvent(new CustomEvent("contour:cap", { bubbles: true, composed: true, detail: { shown: cap, total: all.length } }));
        }
      } else if (status) {
        status.remove();
        this._vlCapKey = null;
      }
      this._renderWindow(scroller, inner, horizontal ? (scroller.scrollLeft || 0) : (scroller.scrollTop || 0));
    }
    _measureHeights(inner, horizontal) {
      const rows = Array.from(inner.querySelectorAll(".c-virtual-list__item"));
      return rows.map((r) => horizontal ? (r.getBoundingClientRect().width || this._itemHeight()) : (r.getBoundingClientRect().height || this._itemHeight()));
    }
    _renderWindow(scroller, inner, scrollTop) {
      const all = this._items();
      const cap = this._capacity();
      const capped = cap > 0 && all.length > cap;
      const items = capped ? all.slice(0, cap) : all;
      const ih = this._itemHeight();
      const horizontal = this.getAttribute("orientation") === "horizontal";
      const autoHeight = this._autoHeight();
      const viewportSize = horizontal ? (scroller.clientWidth || 320) : (scroller.clientHeight || 320);
      const total = items.length;
      // Reset measured heights when item count changes.
      if (this._vlItemCount !== total) { this._vlHeights = null; this._vlItemCount = total; }
      let heights = autoHeight ? this._vlHeights : null;
      let cumulative = null;
      if (autoHeight && heights && heights.length === total) {
        cumulative = [0];
        for (let i = 0; i < total; i++) cumulative.push(cumulative[i] + (heights[i] || this._itemHeight()));
      }
      const visibleCount = autoHeight && !cumulative ? total : (autoHeight ? Math.ceil(viewportSize / this._itemHeight()) + 6 : Math.ceil(viewportSize / ih) + 4);
      let start = 0;
      if (autoHeight && cumulative) {
        // binary search for start
        let lo = 0, hi = total;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (cumulative[mid] < (scrollTop || 0)) lo = mid + 1; else hi = mid;
        }
        start = Math.max(0, lo - 3);
      } else if (!autoHeight) {
        start = Math.floor((scrollTop || 0) / ih);
      }
      if (start < 0) start = 0;
      const end = autoHeight && cumulative
        ? Math.min(total, start + visibleCount)
        : Math.min(total, start + visibleCount);
      if (start > Math.max(0, total - visibleCount) && !autoHeight) start = Math.max(0, total - visibleCount);
      const topSpacerSize = autoHeight && cumulative ? cumulative[start] : (autoHeight ? 0 : start * ih);
      const bottomSpacerSize = autoHeight && cumulative ? Math.max(0, cumulative[total] - cumulative[end]) : (autoHeight ? 0 : Math.max(0, (total - end) * ih));
      inner.style.display = horizontal ? "flex" : "block";
      inner.style.width = horizontal && autoHeight ? "max-content" : "";
      inner.style.height = horizontal || autoHeight ? "" : (total * ih) + "px";
      setHTML(inner, "");
      const top = document.createElement("div");
      top.className = "c-virtual-list__spacer c-virtual-list__spacer--top";
      top.style[horizontal ? "width" : "height"] = topSpacerSize + "px";
      inner.appendChild(top);
      for (let i = start; i < end; i++) {
        const row = document.createElement("div");
        row.className = "c-virtual-list__item";
        row.setAttribute("role", "listitem");
        // A windowed list must publish its position in the whole set, or a
        // screen reader cannot tell "item 3 of 1,000" from "item 3 of 12".
        row.setAttribute("aria-setsize", String(total));
        row.setAttribute("aria-posinset", String(i + 1));
        row.setAttribute("tabindex", i === 0 ? "0" : "-1");
        row.textContent = typeof items[i] === "string" ? items[i] : (items[i].label || items[i].text || JSON.stringify(items[i]));
        if (this.hasAttribute("sticky") && items[i] && items[i].sticky) {
          row.style.position = "sticky";
          row.style.insetBlockStart = "0";
          row.style.zIndex = "1";
        }
        if (horizontal && !autoHeight) row.style.flex = "0 0 " + ih + "px";
        row.dataset.index = String(i);
        inner.appendChild(row);
      }
      const bottom = document.createElement("div");
      bottom.className = "c-virtual-list__spacer c-virtual-list__spacer--bottom";
      bottom.style[horizontal ? "width" : "height"] = bottomSpacerSize + "px";
      inner.appendChild(bottom);
      if (horizontal && !autoHeight) inner.style.width = (total * ih) + "px";
      // Measure heights in auto mode for future windowing.
      if (autoHeight && !this._vlHeights) {
        // defer measurement to next frame so layout is done
        requestAnimationFrame(() => {
          this._vlHeights = this._measureHeights(inner, horizontal);
          // re-render windowed now that heights known
          const s = scroller;
          const i = inner;
          if (s && i) this._renderWindow(s, i, s.scrollTop || 0);
        });
      }
    }
    enhance() {
      if (this._wiredVirtualList) return;
      this._wiredVirtualList = true;
      const scroller = () => this.querySelector(".c-virtual-list__scroller");
      const inner = () => this.querySelector(".c-virtual-list__inner");
      let raf = 0;
      const onScroll = () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const s = scroller(); const i = inner();
          if (s && i) this._renderWindow(s, i, this.getAttribute("orientation") === "horizontal" ? s.scrollLeft : s.scrollTop);
        });
      };
      // Delegate scroll on the host with capture: the scroller is rebuilt every render, so a listener on it is lost.
      this.addEventListener("scroll", onScroll, { passive: true, capture: true });
      onDispose(this, () => { this.removeEventListener("scroll", onScroll, { capture: true }); if (raf) cancelAnimationFrame(raf); });
      // keyboard + selection
      this.addEventListener("keydown", (e) => {
        const rows = Array.from(this.querySelectorAll(".c-virtual-list__item"));
        if (!rows.length) return;
        const horizontal = this.getAttribute("orientation") === "horizontal";
        const fwd = horizontal ? "ArrowRight" : "ArrowDown";
        const back = horizontal ? "ArrowLeft" : "ArrowUp";
        const active = document.activeElement;
        const at = rows.indexOf(active);
        const scroller = this.querySelector(".c-virtual-list__scroller");
        const inner = this.querySelector(".c-virtual-list__inner");
        // At the window edge the next item is not rendered: scroll one row and
        // re-render, then move focus, instead of stopping at the last node.
        if ((e.key === fwd && at === rows.length - 1) || (e.key === back && at === 0 && Number(active && active.dataset.index) > 0)) {
          e.preventDefault();
          if (scroller && inner) {
            const delta = (e.key === fwd ? 1 : -1) * this._itemHeight();
            if (horizontal) scroller.scrollLeft += delta; else scroller.scrollTop += delta;
            this._renderWindow(scroller, inner, horizontal ? scroller.scrollLeft : scroller.scrollTop);
            const targetIndex = Number(active && active.dataset.index) + (e.key === fwd ? 1 : -1);
            requestAnimationFrame(() => {
              const next = this.querySelector(`.c-virtual-list__item[data-index="${targetIndex}"]`);
              // R24-115: re-query rows after re-render — the old `rows` array
              // contains stale nodes that were removed by innerHTML = "".
              const freshRows = Array.from(this.querySelectorAll(".c-virtual-list__item"));
              if (next) { freshRows.forEach((r) => r.setAttribute("tabindex", "-1")); next.setAttribute("tabindex", "0"); try { next.focus(); } catch (err) {} }
            });
          }
          return;
        }
        navKey(e, rows, { wrap: false, homeEnd: true, onNavigate: (i) => rows.forEach((r, j) => r.setAttribute("tabindex", j === i ? "0" : "-1")), onKey: () => { if (e.key === "Enter" || e.key === " ") { const i = Number(document.activeElement.dataset.index); this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: i, value: document.activeElement.textContent } })); } } });
      });
      this.addEventListener("click", (e) => {
        const row = e.target && e.target.closest ? e.target.closest(".c-virtual-list__item") : null;
        if (!row || !this.contains(row)) return;
        const i = Number(row.dataset.index);
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: i, value: row.textContent } }));
      });
    }
  }
  define("contour-virtual-list", ContourVirtualList);
/**
 * Sortable List: a reorderable list. Attributes: `items` (JSON, the authored
 * data) and `order` (JSON array of source indices — the user's permutation,
 * written back on every move so a re-render never reverts it, R20 T-22).
 * Drag with the pointer, or focus a handle and use ArrowUp/Down/Home/End;
 * moves announce position and emit contour:move + contour:reorder.
 * Update mode is scaffold: the list rebuilds on render (the old "keyed"
 * claim was false — render cleared innerHTML).
 */
class ContourSortableList extends ContourBase {
    static get observed() { return ["items", "order", "reveal"]; }
    static get properties() { return { items: { attribute: "items" }, order: { attribute: "order" }, reveal: { attribute: "reveal" } }; }
    render() {
      this.classList.add("c-sortable-list");
      const list = this.ensure(".c-sortable-list__list", () => { const el = document.createElement("ul"); el.className = "c-sortable-list__list"; return el; });
      const items = this.getAttribute("items");
      let parsed = [];
      try { parsed = items ? JSON.parse(items) : []; } catch (e) { parsed = []; }
      if (!Array.isArray(parsed)) parsed = [];
      // Apply the user's permutation when it still fits the data; a changed
      // items payload with a stale order falls back to the authored sequence.
      let sourceOrder = Array.from({ length: parsed.length }, (_, i) => i);
      const orderRaw = this.getAttribute("order");
      if (orderRaw) {
        try {
          const order = JSON.parse(orderRaw);
          if (Array.isArray(order) && order.length === parsed.length && order.every((i) => Number.isInteger(i) && i >= 0 && i < parsed.length)) {
            sourceOrder = order.slice();
            parsed = order.map((i) => parsed[i]);
          }
        } catch (e) { /* a malformed order is ignored, not fatal */ }
      }
      this._sortableSourceOrder = sourceOrder;
      this._sortableItems = parsed;
      // R33-110: optional swipe-to-reveal actions (JSON array of labels).
      const revealRaw = this.getAttribute("reveal");
      let revealActions = [];
      if (revealRaw) {
        try { const p = JSON.parse(revealRaw); if (Array.isArray(p)) revealActions = p.map((x) => String(x)); } catch (e) { revealActions = [revealRaw]; }
      }
      this._sortableReveal = revealActions;
      setHTML(list, "");
      parsed.forEach((it, i) => {
        const li = document.createElement("li");
        li.className = "c-sortable-list__item";
        li.setAttribute("draggable", "true");
        li.dataset.index = String(i);
        const itemLabel = typeof it === "string" ? it : (it.label || it.text || "");
        // R33-110: with `reveal`, the row content moves into a front layer over
        // a behind layer of action buttons the swipe uncovers.
        let front = li;
        if (revealActions.length) {
          li.classList.add("has-reveal");
          const rev = document.createElement("div");
          rev.className = "c-sortable-list__reveal";
          revealActions.forEach((label) => {
            const rb = document.createElement("button");
            rb.type = "button";
            rb.className = "c-btn c-btn--sm c-sortable-list__reveal-btn";
            rb.dataset.reveal = label;
            rb.textContent = label;
            rev.appendChild(rb);
          });
          li.appendChild(rev);
          front = document.createElement("div");
          front.className = "c-sortable-list__front";
          li.appendChild(front);
        }
        const handle = document.createElement("span");
        handle.className = "c-sortable-list__handle";
        handle.textContent = "⋮⋮";
        handle.setAttribute("role", "button");
        // "⋮⋮" is the glyph, not a name. A screen reader hears the glyph as
        // punctuation unless the handle says what it moves.
        handle.setAttribute("aria-label", labelText(this, "reorder", "Reorder") + " " + (itemLabel || String(i + 1)));
        // The writeback re-render rebuilds the list; the preserve key puts
        // focus back on the handle that moved, not the one at its old index.
        handle.setAttribute("data-contour-preserve-key", itemLabel || String(i));
        handle.tabIndex = 0;
        front.appendChild(handle);
        const labelEl = document.createElement("span");
        labelEl.className = "c-sortable-list__label";
        labelEl.textContent = itemLabel;
        front.appendChild(labelEl);
        list.appendChild(li);
      });
    }
    enhance() {
      if (this._wiredSortableList) return;
      this._wiredSortableList = true;
      const list = () => this.querySelector(".c-sortable-list__list");
      // Live region for position announcements. Generated node: the writeback
      // re-render drops it, so look it up (and recreate it) per call — rule 12.
      const announce = (msg) => {
        let live = this.querySelector(".c-sortable-list__live");
        if (!live) {
          live = document.createElement("span");
          live.className = "c-sortable-list__live visually-hidden";
          live.setAttribute("aria-live", "polite");
          live.setAttribute("aria-atomic", "true");
          this.appendChild(live);
        }
        live.textContent = msg;
      };
      const index = (li) => Array.from(list().children).indexOf(li);
      // Persist the permutation: the DOM move alone is reverted by the next re-render; `order` maps display positions to source indices.
      const writeBack = (from, to) => {
        const n = (this._sortableItems || []).length;
        const cur = Array.isArray(this._sortableSourceOrder) && this._sortableSourceOrder.length === n
          ? this._sortableSourceOrder.slice()
          : Array.from({ length: n }, (_, i) => i);
        const [src] = cur.splice(from, 1);
        cur.splice(to, 0, src);
        this.setAttribute("order", JSON.stringify(cur));
      };
      // Pointer drag reorder.
      let dragFrom = null;
      this.addEventListener("dragstart", (e) => {
        const li = e.target && e.target.closest ? e.target.closest(".c-sortable-list__item") : null;
        if (!li || !this.contains(li)) return;
        dragFrom = index(li);
        if (e.dataTransfer) { e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", String(dragFrom)); } catch (err) {} }
        li.classList.add("is-dragging");
      });
      this.addEventListener("dragover", (e) => {
        const li = e.target && e.target.closest ? e.target.closest(".c-sortable-list__item") : null;
        if (!li || !this.contains(li) || dragFrom === null) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
      });
      this.addEventListener("drop", (e) => {
        const li = e.target && e.target.closest ? e.target.closest(".c-sortable-list__item") : null;
        if (!li || !this.contains(li) || dragFrom === null) return;
        e.preventDefault();
        const to = index(li);
        const l = list();
        const fromLi = l.children[dragFrom];
        if (fromLi && dragFrom !== to) {
          if (dragFrom < to) l.insertBefore(fromLi, l.children[to + 1] || null);
          else l.insertBefore(fromLi, l.children[to]);
          const item = fromLi.querySelector(".c-sortable-list__label");
          announce((item ? item.textContent : "Item") + " moved to position " + (to + 1));
          const from = dragFrom;
          writeBack(from, to);
          this.dispatchEvent(new CustomEvent("contour:reorder", { bubbles: true, composed: true, detail: { from, to } }));
        }
        dragFrom = null;
        Array.from(l.children).forEach((n) => n.classList.remove("is-dragging"));
      });
      this.addEventListener("dragend", () => {
        dragFrom = null;
        const l = list();
        if (l) Array.from(l.children).forEach((n) => n.classList.remove("is-dragging"));
      });
      // Handle activation (role=button must activate on click/Enter/Space).
      this.addEventListener("click", (e) => {
        const handle = e.target && e.target.closest ? e.target.closest(".c-sortable-list__handle") : null;
        if (!handle || !this.contains(handle)) return;
        const pressed = handle.getAttribute("aria-pressed") === "true";
        handle.setAttribute("aria-pressed", String(!pressed));
        handle.classList.toggle("is-grabbed", !pressed);
        const li = handle.closest(".c-sortable-list__item");
        const label = li && li.querySelector(".c-sortable-list__label");
        const name = label ? label.textContent : "Item";
        announce(!pressed ? `${name} grabbed; use Up or Down arrows to reorder` : `${name} released`);
      });
      // Keyboard reorder.
      this.addEventListener("keydown", (e) => {
        const handle = e.target && e.target.closest ? e.target.closest(".c-sortable-list__handle") : null;
        if (!handle) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handle.click();
          return;
        }
        const li = handle.closest(".c-sortable-list__item");
        if (!li) return;
        const l = list();
        const from = index(li);
        const moved = (direction, to) => {
          const label = li.querySelector(".c-sortable-list__label");
          announce((label ? label.textContent : "Item") + " moved to position " + (to + 1));
          writeBack(from, to);
          this.dispatchEvent(new CustomEvent("contour:move", { bubbles: true, composed: true, detail: { direction, from, to } }));
          this.dispatchEvent(new CustomEvent("contour:reorder", { bubbles: true, composed: true, detail: { from, to } }));
        };
        if (e.key === "ArrowUp" && li.previousElementSibling) {
          e.preventDefault();
          l.insertBefore(li, li.previousElementSibling);
          moved("up", index(li));
        } else if (e.key === "ArrowDown" && li.nextElementSibling) {
          e.preventDefault();
          l.insertBefore(li.nextElementSibling, li);
          moved("down", index(li));
        } else if (e.key === "Home" && from > 0) {
          e.preventDefault();
          l.insertBefore(li, l.firstElementChild);
          moved("up", 0);
        } else if (e.key === "End" && from < l.children.length - 1) {
          e.preventDefault();
          l.appendChild(li);
          moved("down", l.children.length - 1);
        }
      });
      // R33-110: swipe-to-reveal. Touch/pen only (mouse keeps native HTML5 drag);
      // a horizontal drag past 80 px opens the row's action layer, a shorter one
      // snaps back. Escape or a reveal action closes it.
      const closeAll = () => {
        this.querySelectorAll(".c-sortable-list__item.is-open").forEach((n) => {
          n.classList.remove("is-open");
          n.style.removeProperty("--reveal-w");
        });
      };
      let open = null;
      const onMove = (e) => {
        if (!open) return;
        const dx = e.clientX - open.x;
        open.dx = dx;
        if (!open.active && Math.abs(dx) > 8) { open.active = true; open.li.classList.add("is-revealing"); }
        if (open.active) open.li.style.setProperty("--reveal-x", dx + "px");
      };
      const endSwipe = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", endSwipe);
        window.removeEventListener("pointercancel", endSwipe);
        if (!open) return;
        const { li, dx, active } = open;
        open = null;
        li.classList.remove("is-revealing");
        li.style.removeProperty("--reveal-x");
        if (active && dx < -80) {
          closeAll();
          const rev = li.querySelector(".c-sortable-list__reveal");
          if (rev) li.style.setProperty("--reveal-w", rev.offsetWidth + "px");
          li.classList.add("is-open");
          const first = li.querySelector(".c-sortable-list__reveal-btn");
          if (first) first.focus();
        }
      };
      this.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse") return; // mouse = native drag reorder
        if (!(e.target && e.target.closest)) return;
        if (e.target.closest(".c-sortable-list__handle")) return;
        const li = e.target.closest(".c-sortable-list__item.has-reveal");
        if (!li || !this.contains(li)) return;
        closeAll();
        open = { li, x: e.clientX, dx: 0, active: false };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", endSwipe);
        window.addEventListener("pointercancel", endSwipe);
      });
      this.addEventListener("click", (e) => {
        const rb = e.target && e.target.closest ? e.target.closest(".c-sortable-list__reveal-btn") : null;
        if (!rb || !this.contains(rb)) return;
        const li = rb.closest(".c-sortable-list__item");
        const idx = Number(li && li.dataset.index);
        const item = (this._sortableItems || [])[idx];
        closeAll();
        this.dispatchEvent(new CustomEvent("contour:row-action", { bubbles: true, composed: true, detail: { index: idx, label: rb.dataset.reveal, item } }));
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeAll();
      });
      onDispose(this, () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", endSwipe);
        window.removeEventListener("pointercancel", endSwipe);
      });
    }
  }
  define("contour-sortable-list", ContourSortableList);
/**
 * Carousel: slides with prev/next, dots, swipe and arrow keys. Attributes:
 * `items`, `index`, `autoplay` (milliseconds per slide) and `paused`.
 * Autoplay ships with a pause/play control and never starts under
 * prefers-reduced-motion (WCAG 2.2.2, R20 T-24); the timer reconciles with
 * the attributes on every render and dies with the host.
 */
class ContourCarousel extends ContourBase {
    static get observed() { return ["items", "index", "autoplay", "paused"]; }
    static get properties() { return { items: { attribute: "items" }, index: { attribute: "index" }, autoplay: { attribute: "autoplay" }, paused: { attribute: "paused", type: Boolean } }; }
    _items() {
      const items = this.getAttribute("items");
      let parsed = [];
      try { parsed = items ? JSON.parse(items) : []; } catch (e) { parsed = []; }
      return Array.isArray(parsed) ? parsed : [];
    }
    _index() {
      const i = Number(this.getAttribute("index"));
      const items = this._items();
      if (Number.isFinite(i) && i >= 0 && i < items.length) return i;
      return 0;
    }
    render() {
      this.classList.add("c-carousel");
      this.setAttribute("role", "region");
      this.setAttribute("aria-roledescription", "carousel");
      // Authored slides (direct children) are replaced by generated ones from
      // the `items` attribute; clear them so they don't show alongside the track.
      Array.from(this.children).forEach((child) => {
        if (child.classList && child.classList.contains("c-carousel__slide") && child.parentElement === this) child.remove();
      });
      const track = this.ensure(".c-carousel__track", () => { const el = document.createElement("div"); el.className = "c-carousel__track c-carousel__track--slide"; el.setAttribute("role", "group"); el.setAttribute("aria-roledescription", "slide container"); return el; });
      track.classList.add("c-carousel__track--slide");
      const items = this._items();
      setHTML(track, "");
      const idx = this._index();
      // R37-112: slide by transform. LTR: track moves -index*(100%+gap); RTL
      // mirrors. Gap is var(--space-sm); percentage of track width + gap px
      // cannot be expressed in pure CSS, so the component sets the px offset
      // from the measured slide width (enhance re-measures on resize).
      const rtl = (() => { try { return getComputedStyle(this).direction === "rtl"; } catch (e) { return false; } })();
      const slideW = track.clientWidth || 0;
      let gap = 0;
      try { gap = parseFloat(getComputedStyle(track).columnGap) || 0; } catch (e) { gap = 0; }
      // R38-H: the offset is a plain signed px value. The R37-112 form
      // `translateX(-1 * 1216px)` is invalid CSS (multiplication needs
      // calc()) and the browser silently dropped it — the slide never ran.
      track.style.transform = items.length > 1 && slideW > 0
        ? `translateX(${rtl ? idx * (slideW + gap) : -idx * (slideW + gap)}px)`
        : "";
      items.forEach((it, i) => {
        const slide = document.createElement("div");
        slide.className = "c-carousel__slide" + (i === idx ? " is-active" : "");
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-roledescription", "slide");
        slide.setAttribute("aria-label", (i + 1) + " of " + items.length);
        slide.setAttribute("aria-hidden", i === idx ? "false" : "true");
        // R31-75: a slide may carry media (it.src / it.image / it.video) instead
        // of text. An <img> gets alt text; a <video> is controlled. A plain
        // string or {label|text} still renders as text.
        const mediaSrc = (typeof it === "object" && it) ? (it.src || it.image || it.video) : null;
        if (mediaSrc) {
          const isVideo = (typeof it === "object" && it) ? (it.type === "video" || !!it.video) : false;
          slide.classList.add("c-carousel__slide--media");
          const media = document.createElement(isVideo ? "video" : "img");
          media.src = mediaSrc;
          if (isVideo) {
            media.controls = true;
            if (it.poster) media.poster = it.poster;
          } else {
            media.alt = (typeof it === "object" && (it.alt || it.label)) || "";
          }
          slide.appendChild(media);
        } else {
          slide.textContent = typeof it === "string" ? it : (it.label || it.text || "");
        }
        slide.dataset.index = String(i);
        track.appendChild(slide);
      });
       const prev = this.ensure(".c-carousel__prev", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-carousel__prev"; el.type = "button"; setHTML(el, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-left" /></svg>'); el.setAttribute("aria-label", labelText(this, "previous-slide", "Previous slide")); return el; });
       const next = this.ensure(".c-carousel__next", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-carousel__next"; el.type = "button"; setHTML(el, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>'); el.setAttribute("aria-label", labelText(this, "next-slide", "Next slide")); return el; });
      const status = this.ensure(".c-carousel__status", () => { const el = document.createElement("span"); el.className = "c-carousel__status"; return el; });
      const autoplayAttr = Number(this.getAttribute("autoplay"));
      const isAutoplaying = Number.isFinite(autoplayAttr) && autoplayAttr > 0 && !this.hasAttribute("paused") && !this._reducedMotion();
      status.setAttribute("aria-live", isAutoplaying ? "off" : "polite");
      status.textContent = items.length ? ((idx + 1) + " of " + items.length) : "0 of 0";
      // Indicators: one dot per slide, using button + aria-current (not role=tab
      // without tabpanel/aria-controls, which violates axe aria-required-attr).
       const dots = this.ensure(".c-carousel__dots", () => { const el = document.createElement("div"); el.className = "c-carousel__dots"; el.setAttribute("role", "group"); el.setAttribute("aria-label", labelText(this, "slide-controls", "Slide controls")); return el; });
       dots.setAttribute("role", "group");
       dots.setAttribute("aria-label", labelText(this, "slide-controls", "Slide controls"));
      setHTML(dots, "");
      items.forEach((it, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "c-carousel__dot" + (i === idx ? " is-active" : "");
        dot.setAttribute("aria-label", labelText(this, "go-to-slide", "Go to slide") + " " + (i + 1));
        dot.setAttribute("aria-current", i === idx ? "true" : "false");
        dot.tabIndex = i === idx ? 0 : -1;
        dot.dataset.index = String(i);
        dots.appendChild(dot);
      });
      // Autoplay ships with its own pause control (WCAG 2.2.2): auto-starting content must be pausable.
      const autoplay = autoplayAttr;
      if (Number.isFinite(autoplay) && autoplay > 0) {
        const paused = this.hasAttribute("paused") || this._reducedMotion();
        const pp = this.ensure(".c-carousel__pause", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-carousel__pause"; el.type = "button"; return el; });
        // R31-139/R31-142: sprite glyph (not a Unicode triangle) and a
        // labelText'd name, so the control is icon-only and translatable.
        setHTML(pp, paused ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-play" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pause" /></svg>');
        pp.setAttribute("aria-label", paused ? labelText(this, "play-slides", "Play slides automatically") : labelText(this, "pause-slides", "Pause automatic slides"));
        pp.setAttribute("aria-pressed", String(paused));
        pp.disabled = this._reducedMotion();
      } else {
        const pp = this.querySelector(".c-carousel__pause");
        if (pp) pp.remove();
      }
    }
    _reducedMotion() {
      try { return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
    }
    // R34-55: one reconcile point for the autoplay timer. It is gated by every
    // pause reason — the `paused` attribute, reduced motion, a short list, the
    // reader hovering or focusing the carousel, an in-flight pointer drag, and a
    // background tab — so each trigger only flips a flag and re-syncs.
    _syncCarouselTimer() {
      const autoplay = Number(this.getAttribute("autoplay"));
      const want = Number.isFinite(autoplay) && autoplay > 0
        && !this.hasAttribute("paused")
        && !this._reducedMotion()
        && this._items().length > 1
        && !this._hoverPaused && !this._focusPaused && !this._dragPaused
        && !(typeof document !== "undefined" && document.hidden);
      if (want && !this._carouselTimer) {
        this._carouselTimer = setInterval(() => {
          const items = this._items();
          if (!items.length) return;
          const idx = (this._index() + 1) % items.length;
          this.setAttribute("index", String(idx));
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { index: idx, direction: "next" } }));
        }, Math.max(500, autoplay));
      } else if (!want && this._carouselTimer) {
        clearInterval(this._carouselTimer);
        this._carouselTimer = null;
      }
    }
    enhance() {
      // Autoplay reconciles with the attributes every render: `paused`, a removed `autoplay`, or reduced motion stops the timer.
      this._syncCarouselTimer();
      if (this._wiredCarousel) return;
      this._wiredCarousel = true;
      onDispose(this, () => {
        if (this._carouselTimer) { clearInterval(this._carouselTimer); this._carouselTimer = null; }
      });
      this._onVisibility = () => this._syncCarouselTimer();
      if (typeof document !== "undefined") this.listen(document, "visibilitychange", this._onVisibility);
      // R37-112: the slide offset is measured in px, so a resize re-renders
      // (render() re-measures) without a transition jump.
      if (typeof ResizeObserver === "function") {
        let lastW = 0;
        const ro = new ResizeObserver(() => {
          const t = this.querySelector(".c-carousel__track");
          const w = t ? t.clientWidth : 0;
          if (w && w !== lastW) { lastW = w; this.render(); }
        });
        const t0 = this.querySelector(".c-carousel__track");
        if (t0) ro.observe(t0);
        onDispose(this, () => ro.disconnect());
      }
      const go = (dir) => {
        const items = this._items();
        if (!items.length) return;
        let idx = this._index();
        if (dir === "prev") idx = (idx - 1 + items.length) % items.length;
        else idx = (idx + 1) % items.length;
        this.setAttribute("index", String(idx));
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { index: idx, direction: dir } }));
      };
      // Pause while the reader is over or inside the carousel (WCAG 2.2.2): the
      // timer stops, and resumes on leave/blur unless another reason still holds.
      this.addEventListener("pointerenter", () => { this._hoverPaused = true; this._syncCarouselTimer(); });
      this.addEventListener("pointerleave", () => { this._hoverPaused = false; this._syncCarouselTimer(); });
      this.addEventListener("focusin", () => { this._focusPaused = true; this._syncCarouselTimer(); });
      this.addEventListener("focusout", (e) => { if (!this.contains(e.relatedTarget)) { this._focusPaused = false; this._syncCarouselTimer(); } });
      this.addEventListener("click", (e) => {
        const pp = e.target && e.target.closest ? e.target.closest(".c-carousel__pause") : null;
        if (pp && this.contains(pp)) {
          // Reduced motion keeps the carousel static; the control cannot
          // start motion the reader asked not to see.
          if (this._reducedMotion()) return;
          const nowPaused = !this.hasAttribute("paused");
          // An explicit play is a deliberate override: drop the transient
          // hover/focus/drag pauses so the timer resumes even though the
          // control itself still holds focus.
          if (!nowPaused) { this._hoverPaused = false; this._focusPaused = false; this._dragPaused = false; }
          this.toggleAttribute("paused", nowPaused);
          this.dispatchEvent(new CustomEvent(nowPaused ? "contour:pause" : "contour:play", { bubbles: true, composed: true }));
          return;
        }
        const prev = e.target && e.target.closest ? e.target.closest(".c-carousel__prev") : null;
        const next = e.target && e.target.closest ? e.target.closest(".c-carousel__next") : null;
        if (prev && this.contains(prev)) { go("prev"); return; }
        if (next && this.contains(next)) { go("next"); return; }
        const dot = e.target && e.target.closest ? e.target.closest(".c-carousel__dot") : null;
        if (dot && this.contains(dot)) {
          const i = Number(dot.dataset.index);
          if (Number.isFinite(i) && i !== this._index()) {
            this.setAttribute("index", String(i));
            this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { index: i, direction: "jump" } }));
          }
        }
      });
      // R34-95: finger-following swipe. The active slide tracks the finger
      // (translateX); on release a distance OR velocity threshold commits to
      // the next/prev slide (go() re-renders the track at rest), otherwise the
      // track snaps back. A drag pauses autoplay for its duration so the timer
      // never advances a slide out from under the reader's finger.
      const SWIPE_DISTANCE = 40; // px
      const SWIPE_VELOCITY = 0.5; // px/ms — a fast flick commits even a short drag
      let startX = null;
      let lastX = 0;
      let startTime = 0;
      let lastT = 0;
      const trackEl = () => this.querySelector(".c-carousel__track");
      const resetTransform = (animate) => {
        const t = trackEl();
        if (!t) return;
        t.style.transition = animate && !this._reducedMotion() ? "transform 200ms" : "none";
        t.style.transform = animate ? "translateX(0px)" : "";
      };
      this.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target && e.target.closest && e.target.closest("button, a, input, select, textarea")) return;
        startX = lastX = e.clientX;
        startTime = lastT = performance.now();
        this._dragPaused = true;
        this._syncCarouselTimer();
        try { this.setPointerCapture(e.pointerId); } catch (_) { /* capture unsupported */ }
      });
      this.addEventListener("pointermove", (e) => {
        if (startX === null) return;
        const t = trackEl();
        if (t) { t.style.transition = "none"; t.style.transform = `translateX(${e.clientX - startX}px)`; }
        lastX = e.clientX;
        lastT = performance.now();
      });
      const endDrag = (commit) => {
        if (startX === null) return;
        const dx = lastX - startX;
        const elapsed = performance.now() - startTime;
        // Velocity only counts for a real gesture (>= one frame); a synchronous
        // or instant release is judged on distance alone.
        const v = elapsed >= 16 ? dx / elapsed : 0;
        startX = null;
        this._dragPaused = false;
        this._syncCarouselTimer();
        if (commit && (Math.abs(dx) > SWIPE_DISTANCE || Math.abs(v) > SWIPE_VELOCITY)) {
          if (dx < 0) go("next"); else go("prev");
          resetTransform(false); // the rebuilt track is already at rest
        } else {
          resetTransform(true); // snapback
        }
      };
      this.addEventListener("pointerup", () => endDrag(true));
      this.addEventListener("pointercancel", () => endDrag(false));
      this.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go("prev"); }
        else if (e.key === "ArrowRight") { e.preventDefault(); go("next"); }
        // index is observed: the attribute write re-renders through the base lifecycle, preserving focus.
        else if (e.key === "Home") { e.preventDefault(); this.setAttribute("index", "0"); this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { index: 0, direction: "home" } })); }
        else if (e.key === "End") { e.preventDefault(); const last = this._items().length - 1; if (last >= 0) { this.setAttribute("index", String(last)); this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { index: last, direction: "end" } })); } }
      });
    }
  }
  define("contour-carousel", ContourCarousel);

