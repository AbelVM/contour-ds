import { setHTML, ContourBase, define, navKey, safeColor, warnBadJson, labelText } from './core.mjs';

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

