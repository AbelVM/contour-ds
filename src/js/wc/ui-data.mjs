import { setHTML, ContourBase, define, contourId, onDispose, navKey, safeColor, safeHref, cssLength , warnBadJson, labelText, flagOn, formatValue, wcEmitOverlay } from './core.mjs';
import { wireRemovable, modalContain } from './behaviours.mjs';
import { parseArrayAttr, renderEmpty, virtualRange } from './states.mjs';

/**
 * Notification Center: web component wrapper.
 * Attributes: `count`, `items`, `color`.
 */
class ContourNotificationCenter extends ContourBase {
    static get observed() { return ["count", "items", "color"]; }
    static get properties() { return { count: { attribute: "count" }, items: { attribute: "items" }, color: { attribute: "color" } }; }
    render() {
      this.classList.add("c-notification-center");
      this.setAttribute("role", "group");
      const btn = this.ensure(".c-notification-center__trigger", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-notification-center__trigger"; el.type = "button"; setHTML(el, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-bell" /></svg><span class="c-notification-center__bullet" aria-hidden="true"></span>'); el.setAttribute("aria-haspopup", "dialog"); el.setAttribute("aria-expanded", "false"); el.setAttribute("aria-label", labelText(this, "notifications", "Notifications")); return el; });
      const color = this.getAttribute("color");
      const bullet = btn.querySelector(".c-notification-center__bullet");
      if (bullet && color) { bullet.style.background = safeColor(color); bullet.dataset.color = color; }
      const panel = this.ensure(".c-notification-center__panel", () => { const el = document.createElement("div"); el.className = "c-notification-center__panel"; el.hidden = true; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", labelText(this, "notifications", "Notifications")); return el; });
      // The panel is a generated node: a re-render (show more, items change)
      // rebuilds it, so the open state lives on the host, not on the node.
      panel.hidden = !this._notifOpen;
      btn.setAttribute("aria-expanded", String(!!this._notifOpen));
      // Slotted content: authored .c-notification-center__item children take
      // precedence over the JSON `items` attribute.
      const authoredItems = Array.from(this.querySelectorAll(":scope > .c-notification-center__item"));
      const items = this.getAttribute("items");
      if (authoredItems.length) {
        setHTML(panel, "");
        const lb = document.createElement("div");
        // R24-113: list not listbox.
        lb.setAttribute("role", "list");
          lb.setAttribute("aria-label", labelText(this, "notifications", "Notifications"));
        // R24-113: preserve authored items — move them into the list but
        // keep a reference so they can be restored on re-render.
        if (!this._notifAuthored) this._notifAuthored = [];
        authoredItems.forEach((it) => { lb.appendChild(it); this._notifAuthored.push(it); });
        panel.appendChild(lb);
      } else if (items) {
        let parsed = null;
        try { parsed = JSON.parse(items); } catch (e) { warnBadJson(this, "items", e); }
        setHTML(panel, "");
        if (!Array.isArray(parsed)) {
          // A malformed payload is an error state, not a silent empty panel.
          const err = document.createElement("div");
          err.className = "c-notification-center__error";
          err.setAttribute("role", "alert");
          err.textContent = labelText(this, "error", "Could not load notifications");
          panel.appendChild(err);
        } else {
          const lb = document.createElement("div");
          // R24-113: list not listbox.
          lb.setAttribute("role", "list");
        lb.setAttribute("aria-label", labelText(this, "notifications", "Notifications"));
          // Incremental rendering keeps a long list's DOM bounded: the first
          // window renders, and a control asks for the next (R20 T-17).
          const shown = this._notifShown || 50;
          parsed.slice(0, shown).forEach((it) => {
            const row = document.createElement("div");
            row.className = "c-notification-center__item" + (it && it.read ? " is-read" : "");
            row.setAttribute("tabindex", "-1");
            // R24-113: rows are listitems, not options. aria-current not aria-selected.
            row.setAttribute("role", "listitem");
            if (it && it.current) row.setAttribute("aria-current", "true");
            row.dataset.read = it && it.read ? "true" : "false";
            const label = document.createElement("span");
            label.className = "c-notification-center__item-label";
            label.textContent = typeof it === "string" ? it : (it.text || it.title || "");
            row.appendChild(label);
            // Archive keeps the notification out of the list without the
            // dismiss semantics; both are reachable by keyboard.
            const archive = document.createElement("button");
            archive.type = "button";
            archive.className = "c-notification-center__archive";
            archive.setAttribute("aria-label", labelText(this, "archive", "Archive notification"));
            archive.textContent = "⤓";
            archive.tabIndex = -1;
            row.appendChild(archive);
            const dismiss = document.createElement("button");
            dismiss.type = "button";
            dismiss.className = "c-notification-center__dismiss";
            dismiss.setAttribute("aria-label", labelText(this, "dismiss", "Dismiss notification"));
            dismiss.textContent = "×";
            dismiss.tabIndex = -1;
            row.appendChild(dismiss);
            lb.appendChild(row);
          });
          // Roving tab stop: the first row is reachable, arrows rove.
          const firstRow = lb.querySelector(".c-notification-center__item");
          if (firstRow) firstRow.tabIndex = 0;
          panel.appendChild(lb);
          if (!parsed.length) {
            const empty = document.createElement("div");
            empty.className = "c-notification-center__empty";
            empty.textContent = labelText(this, "empty", "No notifications");
            panel.appendChild(empty);
          } else if (parsed.length > shown) {
            const more = document.createElement("button");
            more.type = "button";
            more.className = "c-btn c-btn--sm c-notification-center__more";
            more.textContent = labelText(this, "more", "Show more") + " (" + (parsed.length - shown) + ")";
            panel.appendChild(more);
          }
        }
      }
      this._syncNotifBadge();
    }
    // The badge follows the LIVE unread count after read/dismiss/archive;
    // the authored `count` seeds it until the first interaction (R20 T-17).
    _syncNotifBadge() {
      const btn = this.querySelector(".c-notification-center__trigger");
      if (!btn) return;
      const rows = Array.from(this.querySelectorAll(".c-notification-center__item"));
      let unread;
      if (this._notifInteracted || !this.hasAttribute("count")) unread = rows.filter((r) => r.dataset.read !== "true").length;
      else unread = Number(this.getAttribute("count")) || 0;
      let badge = btn.querySelector(".c-notification-center__badge");
      if (unread > 0) {
        if (!badge) { badge = document.createElement("span"); badge.className = "c-notification-center__badge c-badge c-badge--dot"; btn.appendChild(badge); }
        badge.textContent = String(unread);
      } else if (badge) { badge.remove(); }
    }
    enhance() {
      if (this._wiredNotifCenter) return;
      this._wiredNotifCenter = true;
      const activate = (item) => {
        if (item.dataset.read !== "true") {
          item.dataset.read = "true";
          item.classList.add("is-read");
          this._notifInteracted = true;
          this._syncNotifBadge();
          this.dispatchEvent(new CustomEvent("contour:read", { bubbles: true, composed: true, detail: { label: item.querySelector(".c-notification-center__item-label")?.textContent || item.textContent } }));
        }
        // R24-113: aria-current not aria-selected.
        for (const r of this.querySelectorAll(".c-notification-center__item")) {
          if (r === item) r.setAttribute("aria-current", "true");
          else r.removeAttribute("aria-current");
        }
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { label: item.querySelector(".c-notification-center__item-label")?.textContent || item.textContent } }));
      };
      const removeRow = (item, kind) => {
        const label = item.querySelector(".c-notification-center__item-label")?.textContent || item.textContent;
        item.remove();
        this._notifInteracted = true;
        this._syncNotifBadge();
        this.dispatchEvent(new CustomEvent(kind === "archive" ? "contour:remove" : "contour:dismiss", { bubbles: true, composed: true, detail: { label } }));
      };
      this.addEventListener("click", (e) => {
        const btn = this.querySelector(".c-notification-center__trigger");
        const panel = this.querySelector(".c-notification-center__panel");
        if (btn && (e.target === btn || btn.contains(e.target))) {
          if (panel) { panel.hidden = !panel.hidden; this._notifOpen = !panel.hidden; btn.setAttribute("aria-expanded", String(!panel.hidden)); this.dispatchEvent(new CustomEvent(panel.hidden ? "contour:close" : "contour:open", { bubbles: true, composed: true })); }
          return;
        }
        const more = e.target && e.target.closest ? e.target.closest(".c-notification-center__more") : null;
        if (more && this.contains(more)) {
          this._notifShown = (this._notifShown || 50) + 50;
          this.requestRender();
          return;
        }
        const archive = e.target && e.target.closest ? e.target.closest(".c-notification-center__archive") : null;
        if (archive && this.contains(archive)) {
          const item = archive.closest(".c-notification-center__item");
          if (item) removeRow(item, "archive");
          return;
        }
        const dismiss = e.target && e.target.closest ? e.target.closest(".c-notification-center__dismiss") : null;
        if (dismiss && this.contains(dismiss)) {
          const item = dismiss.closest(".c-notification-center__item");
          if (item) removeRow(item, "dismiss");
          return;
        }
        const item = e.target && e.target.closest ? e.target.closest(".c-notification-center__item") : null;
        if (item && this.contains(item)) activate(item);
      });
      const docClick = (e) => {
        const panel = this.querySelector(".c-notification-center__panel");
        const btn = this.querySelector(".c-notification-center__trigger");
        if (panel && !panel.hidden && !this.contains(e.target)) { panel.hidden = true; this._notifOpen = false; if (btn) btn.setAttribute("aria-expanded", "false"); }
      };
      this.listen(document, "click", docClick);
      const keyHandler = (e) => {
        const panel = this.querySelector(".c-notification-center__panel");
        const btn = this.querySelector(".c-notification-center__trigger");
        if (e.key === "Escape" && panel && !panel.hidden) { panel.hidden = true; this._notifOpen = false; if (btn) { btn.setAttribute("aria-expanded", "false"); try { btn.focus(); } catch (err) {} } return; }
        if (!panel || panel.hidden) return;
        const items = Array.from(panel.querySelectorAll(".c-notification-center__item"));
        if (!items.length) return;
        // Enter/Space activate the focused row (a div synthesizes no click);
        // Delete dismisses it. navKey roves the tab stop with the focus. The
        // row's buttons are pointer shortcuts (tabindex -1) so the row is the
        // single tab stop and the listitem is not a nested tab stop.
        if ((e.key === "Enter" || e.key === " ") && items.includes(e.target)) {
          e.preventDefault();
          activate(e.target);
          return;
        }
        if ((e.key === "Delete" || e.key === "Backspace") && items.includes(e.target)) {
          e.preventDefault();
          const idx = items.indexOf(e.target);
          removeRow(e.target, "dismiss");
          const next = items[idx + 1] || items[idx - 1];
          if (next && next.isConnected) { try { next.focus(); } catch (err) {} }
          return;
        }
        navKey(e, items, { wrap: true, onNavigate: (i) => { items.forEach((r, j) => { r.tabIndex = j === i ? 0 : -1; }); } });
      };
      this.listen(document, "keydown", keyHandler);
    }
  }
  define("contour-notification-center", ContourNotificationCenter);

/**
 * Stepper: web component wrapper.
 * Attributes: `steps`, `current`.
 */
class ContourStepper extends ContourBase {
    static get observed() { return ["steps", "current"]; }
    static get properties() { return { steps: { attribute: "steps" }, current: { attribute: "current" } }; }
    render() {
      this.classList.add("c-stepper");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "stepper", "Stepper"));
      const steps = this.getAttribute("steps");
      const current = Number(this.getAttribute("current") || 0);
      const list = this.ensure(".c-stepper__list", () => { const el = document.createElement("ol"); el.className = "c-stepper__list"; return el; });
      setHTML(list, "");
      // Slotted content: authored .c-stepper__step children take precedence.
      const authoredSteps = Array.from(this.querySelectorAll(":scope > .c-stepper__step"));
      let parsed = [];
      if (authoredSteps.length) {
        parsed = authoredSteps.map((el) => el.textContent.trim());
        // Keep authored steps in a private cache across re-renders; an explicit `steps` attribute still wins.
        this._stepperAuthored = parsed;
        authoredSteps.forEach((el) => el.remove());
      } else if (steps) {
        try { parsed = JSON.parse(steps); } catch (e) { warnBadJson(this, "steps", e); parsed = this._stepperAuthored || []; }
      } else {
        parsed = this._stepperAuthored || [];
      }
      parsed.forEach((s, i) => {
        const li = document.createElement("li");
        li.className = "c-stepper__step" + (i === current ? " is-current" : "") + (i < current ? " is-done" : "");
        if (i === current) li.setAttribute("aria-current", "step");
        // R24-114: steps are focusable.
        li.setAttribute("tabindex", i === current ? "0" : "-1");
        // R31-149: a done step shows a check, the rest show their number; the
        // marker is decorative (aria-hidden) and the label carries the name.
        const marker = document.createElement("span");
        marker.className = "c-stepper__marker";
        marker.setAttribute("aria-hidden", "true");
        if (i < current) setHTML(marker, '<svg viewBox="0 0 24 24"><use href="#i-check" /></svg>');
        else marker.textContent = String(i + 1);
        li.appendChild(marker);
        const label = document.createElement("span");
        label.className = "c-stepper__label";
        label.textContent = typeof s === "string" ? s : (s.title || s.label || "");
        li.appendChild(label);
        list.appendChild(li);
      });
      const nav = this.ensure(".c-stepper__nav", () => { const el = document.createElement("div"); el.className = "c-stepper__nav c-btn-group"; return el; });
      const prev = this.ensure(".c-stepper__prev", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-stepper__prev"; el.type = "button"; return el; });
      // Copy is set on every render, not only at creation: `ensure()` builds the
      // node once, so a `labels` change would otherwise reach nothing.
      prev.textContent = labelText(this, "prev", "Back");
      // R24-114: disable prev at boundary.
      if (current <= 0) prev.setAttribute("disabled", ""); else prev.removeAttribute("disabled");
      const next = this.ensure(".c-stepper__next", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-stepper__next"; el.type = "button"; return el; });
      next.textContent = labelText(this, "next", "Next");
      // R24-114: disable next at boundary.
      if (current >= parsed.length - 1) next.setAttribute("disabled", ""); else next.removeAttribute("disabled");
      if (!nav.contains(prev)) nav.appendChild(prev);
      if (!nav.contains(next)) nav.appendChild(next);
      if (nav.parentNode !== this) this.appendChild(nav);
    }
    enhance() {
      if (this._wiredStepper) return;
      this._wiredStepper = true;
      const go = (dir) => {
        const list = this.querySelector(".c-stepper__list");
        const total = list ? list.querySelectorAll(".c-stepper__step").length : 0;
        if (!total) return;
        let cur = Number(this.getAttribute("current") || 0);
        if (dir === "prev") cur = Math.max(0, cur - 1);
        else cur = Math.min(total - 1, cur + 1);
        this.setAttribute("current", String(cur));
        this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { direction: dir, index: cur } }));
      };
      this.addEventListener("click", (e) => {
        const prev = e.target && e.target.closest ? e.target.closest(".c-stepper__prev") : null;
        const next = e.target && e.target.closest ? e.target.closest(".c-stepper__next") : null;
        if (prev && this.contains(prev)) { go("prev"); return; }
        if (next && this.contains(next)) { go("next"); return; }
        // Click a step to jump to it: the step is a control, not just a label.
        const step = e.target && e.target.closest ? e.target.closest(".c-stepper__step") : null;
        if (step && this.contains(step)) {
          const items = Array.from(this.querySelectorAll(".c-stepper__step"));
          const idx = items.indexOf(step);
          if (idx >= 0 && idx !== Number(this.getAttribute("current") || 0)) {
            this.setAttribute("current", String(idx));
            this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { direction: "jump", index: idx } }));
          }
        }
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go("prev"); }
        else if (e.key === "ArrowRight") { e.preventDefault(); go("next"); }
      });
    }
  }
  define("contour-stepper", ContourStepper);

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
