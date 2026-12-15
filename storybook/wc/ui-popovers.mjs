import { ContourBase, define, contourId, onDispose, navKey, warnBadJson, labelText, wcEmitOverlay } from './core.mjs';

/**
 * Popover: web component wrapper.
 * Attributes: `title`, `content`.
 *
 * Default content area (the light-DOM equivalent of a default `<slot>`): any
 * authored child nodes are moved into `.c-popover__body`, so a consumer can host
 * arbitrary markup — an infowindow's image, a form, a nested component — rather
 * than a single `content` string. The `content` attribute still fills the body
 * when the author supplies no children, and authored children win when both are
 * present. The base class unwraps `.c-popover__body` before dropping generated
 * nodes on re-render (see core.mjs), so authored children survive an attribute
 * change.
 */
class ContourPopover extends ContourBase {
    static get observed() { return ["title", "content", "anchor"]; }
    static get properties() { return { title: { attribute: "title" }, content: { attribute: "content" } }; }
    render() {
      this.classList.add("c-popover");
      if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "popover", "Popover"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("popover");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-popover__title", () => { const el = document.createElement("div"); el.className = "c-popover__title"; return el; });
        t.textContent = title;
      }
      // Collect author's child nodes (base class dropped generated title/body; this is authored light DOM). Whitespace-only text ignored.
      const authored = Array.from(this.childNodes).filter((n) => {
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-popover__title") || n.classList.contains("c-popover__body"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        return true;
      });
      const content = this.getAttribute("content");
      if (authored.length) {
        const body = this.ensure(".c-popover__body", () => { const el = document.createElement("div"); el.className = "c-popover__body"; return el; });
        for (const n of authored) body.appendChild(n);
      } else if (content) {
        const body = this.ensure(".c-popover__body", () => { const el = document.createElement("div"); el.className = "c-popover__body"; return el; });
        body.textContent = content;
      }
      this._applyPopoverAnchor();
    }
    // Wire anchor like map-popup from render() so anchor attr changes after upgrade re-anchor. Idempotent: re-render re-applies names; new target releases old.
    _applyPopoverAnchor() {
      const anchorSel = this.getAttribute("anchor");
      const anchorEl = anchorSel ? (anchorSel.startsWith("#") ? document.getElementById(anchorSel.slice(1)) : document.querySelector(anchorSel)) : null;
      if (this._popoverAnchorEl && this._popoverAnchorEl !== anchorEl) {
        this._popoverAnchorEl.style.removeProperty("anchor-name");
        this._popoverAnchorEl.removeAttribute("aria-controls");
        this._popoverAnchorEl.removeAttribute("aria-expanded");
      }
      this._popoverAnchorEl = anchorEl || null;
      if (anchorEl) {
        const anchorName = "--popover-" + this.id;
        anchorEl.style.setProperty("anchor-name", anchorName);
        this.style.setProperty("position-anchor", anchorName);
        anchorEl.setAttribute("aria-controls", this.id);
        if (!this._popoverAnchorDispose) {
          this._popoverAnchorDispose = true;
          onDispose(this, () => {
            if (this._popoverAnchorEl) this._popoverAnchorEl.style.removeProperty("anchor-name");
            this._popoverAnchorDispose = false;
          });
        }
      } else {
        this.style.removeProperty("position-anchor");
      }
    }
    // Reflect popover open state on anchor trigger: announces control (aria-controls) and expansion (aria-expanded). No-op without anchor.
    _setPopoverTriggerExpanded(open) {
      const trg = this._popoverAnchorEl;
      if (!trg) return;
      trg.setAttribute("aria-controls", this.id);
      trg.setAttribute("aria-expanded", String(!!open));
    }
    enhance() {
      if (this._wiredPopover) return;
      this._wiredPopover = true;
      // R34-01: one canonical open/close mirror. Native light-dismiss, Escape,
      // a `popovertarget` trigger and an explicit `hidePopover()` all flip the
      // top layer without running the close button's handler, so the close
      // transition is owned here (beforetoggle, both states) and every path
      // funnels through the idempotent finalize* pair — exactly one
      // `contour:close`, one trigger-state release, one focus restore.
      let openState = false;
      const focusables = () => Array.from(this.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      const finalizeOpen = () => {
        if (openState) return;
        openState = true;
        this.classList.add("is-open");
        wcEmitOverlay(this, "contour:open", {});
        const f = focusables();
        if (f.length) { try { f[0].focus(); } catch (e) {} }
        else { try { this.focus(); } catch (e) {} }
        this._setPopoverTriggerExpanded(true);
      };
      const finalizeClose = () => {
        if (!openState) return;
        openState = false;
        // If focus is still inside the popover it is about to be hidden with the
        // top layer; return it to the anchor trigger (WCAG 2.4.3). Native
        // light-dismiss usually moved focus already, in which case this is a
        // no-op and never steals focus from elsewhere.
        const restore = this.contains(document.activeElement) ? this._popoverAnchorEl : null;
        this.classList.remove("is-open");
        wcEmitOverlay(this, "contour:close", {});
        this._setPopoverTriggerExpanded(false);
        if (restore && typeof restore.focus === "function") { try { restore.focus(); } catch (e) {} }
      };
      const close = () => {
        if (typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (e) {} }
        finalizeClose();
      };
      const keyHandler = (e) => {
        const open = openState || this.classList.contains("is-open") || this.matches(":popover-open");
        if (!open) return;
        if (e.key === "Escape") { e.preventDefault(); close(); return; }
        // Focus trap: keep Tab within the popover.
        if (e.key === "Tab") {
          const focusable = focusables();
          if (!focusable.length) { e.preventDefault(); return; }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
      // Canonical open AND close both come from the native toggle transition, so
      // a close the component never initiated (Escape, light-dismiss, external
      // hidePopover) still releases is-open, the trigger and focus exactly once.
      this.addEventListener("beforetoggle", (e) => {
        if (e.newState === "open") finalizeOpen();
        else if (e.newState === "closed") finalizeClose();
      });
      // Anchor wiring in render() (_applyPopoverAnchor) so post-upgrade anchor change re-anchors — enhance() is one-shot.
      // Nested popover support: mark parent on nested open. Listen to contour:open and deprecated contour:show.
      const markParent = (e) => { if (e.target && e.target !== this && this.contains(e.target)) this.classList.add("is-parent"); };
      const unmarkParent = (e) => { if (e.target && e.target !== this) this.classList.remove("is-parent"); };
      this.addEventListener("contour:open", markParent);
      this.addEventListener("contour:show", markParent);
      this.addEventListener("contour:close", unmarkParent);
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-popover__close") : null;
        if (btn && this.contains(btn)) close();
      });
    }
  }
  define("contour-popover", ContourPopover);
/**
 * Hover Card: web component wrapper.
 * Attributes: `title`, `content`, `anchor`.
 *
 * Default content area (the light-DOM equivalent of a default `<slot>`): the
 * author's own child nodes are moved into `.c-hover-card__body`, so a hover card
 * can host an image, a table or a nested component rather than a single
 * `content` string. The `content` attribute still fills the body when the author
 * supplies no children; authored children win when both exist. The base class
 * unwraps `.c-hover-card__body` before dropping generated nodes on re-render (see
 * core.mjs), so authored children survive an attribute change.
 */
/**
 * Hover card: a popover card shown while its anchor is hovered or focused.
 *
 * Contract (U-17): `title` is the heading, `content` the body (authored children
 * win over `content`), `anchor` a selector for the trigger element. Open state:
 * the host gains `is-open` / `:popover-open` on pointer-enter or focus and
 * closes on pointer-leave, blur, or Escape. Focus moves into the card only when
 * it holds focusable content, and returns to the anchor on close.
 */
class ContourHoverCard extends ContourBase {
    static get observed() { return ["title", "content", "anchor"]; }
    static get properties() { return { title: { attribute: "title" }, content: { attribute: "content" }, anchor: { attribute: "anchor" } }; }
    render() {
      this.classList.add("c-hover-card");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "hover-card", "Hover card"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("hover-card");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-hover-card__title", () => { const el = document.createElement("div"); el.className = "c-hover-card__title"; return el; });
        t.textContent = title;
      }
      const authored = Array.from(this.childNodes).filter((n) => {
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-hover-card__title") || n.classList.contains("c-hover-card__body"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        return true;
      });
      const content = this.getAttribute("content");
      if (authored.length) {
        const c = this.ensure(".c-hover-card__body", () => { const el = document.createElement("div"); el.className = "c-hover-card__body"; return el; });
        for (const n of authored) c.appendChild(n);
      } else if (content) {
        const c = this.ensure(".c-hover-card__body", () => { const el = document.createElement("div"); el.className = "c-hover-card__body"; return el; });
        c.textContent = content;
      }
      // Role fit: interactive content inside a tooltip is unreachable for some
      // screen readers; use dialog when the card contains focusable controls.
      if (!this.hasAttribute("role")) {
        const hasInteractive = !!this.querySelector("a[href], button, input, select, textarea");
        this.setAttribute("role", hasInteractive ? "dialog" : "tooltip");
      }
      if (typeof this._wireHoverAnchor === "function") this._wireHoverAnchor();
    }
    enhance() {
      if (this._wiredHoverCard) return;
      this._wiredHoverCard = true;
      let showTimer = null;
      let hideTimer = null;
      const hasPopover = typeof this.showPopover === "function";
      const cancelTimers = () => {
        if (showTimer) { clearTimeout(showTimer); showTimer = null; }
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      };
      const show = (trigger) => {
        cancelTimers();
        if (hasPopover) {
          try { this.showPopover(trigger ? { source: trigger } : undefined); }
          catch (e) { try { this.showPopover(); } catch (e2) {} }
        } else this.classList.add("is-open");
        this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
      };
      const hide = () => {
        cancelTimers();
        if (hasPopover) { try { this.hidePopover(); } catch (e) {} }
        else this.classList.remove("is-open");
        this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
      };
      const scheduleHide = () => {
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(hide, 300);
      };
      // R34-15: open state is readable for the explicit touch/pen tap toggle.
      const isOpen = () => (hasPopover ? this.matches(":popover-open") : this.classList.contains("is-open"));
      // WCAG 1.4.13: hoverable — moving the pointer onto the card keeps it open.
      this.addEventListener("mouseenter", cancelTimers);
      this.addEventListener("mouseleave", scheduleHide);
      this.addEventListener("focusin", cancelTimers);
      this.addEventListener("focusout", (e) => {
        if (!this.contains(e.relatedTarget)) scheduleHide();
      });
      this._wireHoverAnchor = () => {
        const anchorSel = this.getAttribute("anchor") || "";
        if (this._hoverAnchorSel === anchorSel && this._hoverAnchorCleanup) return;
        if (this._hoverAnchorCleanup) { this._hoverAnchorCleanup(); this._hoverAnchorCleanup = null; }
        this._hoverAnchorSel = anchorSel;
        if (!anchorSel) return;
        const trigger = anchorSel.startsWith("#") ? document.getElementById(anchorSel.slice(1)) : document.querySelector(anchorSel);
        if (!trigger) return;
        trigger.setAttribute("popovertarget", this.id);
        trigger.setAttribute("aria-describedby", this.id);
        const anchorName = "--hover-card-" + this.id;
        trigger.style.setProperty("anchor-name", anchorName);
        this.style.setProperty("position-anchor", anchorName);
        const onEnter = () => { cancelTimers(); showTimer = setTimeout(() => show(trigger), 300); };
        const onLeave = () => { scheduleHide(); };
        const onFocus = () => show(trigger);
        const onBlur = () => { scheduleHide(); };
        // R34-15: mouse hover and keyboard focus are the hover/focus paths above;
        // a touch or pen tap is its own path — it toggles the card explicitly
        // (there is no hover on a coarse pointer). A mouse click is swallowed so
        // it does not immediately close a card the hover already opened.
        let lastPointerType = "mouse";
        const onPointerDown = (e) => { lastPointerType = e.pointerType || "mouse"; };
        const onClick = (e) => {
          if (e && e.preventDefault) e.preventDefault();
          if (lastPointerType === "touch" || lastPointerType === "pen") {
            if (isOpen()) hide(); else show(trigger);
          }
        };
        trigger.addEventListener("pointerdown", onPointerDown);
        trigger.addEventListener("mouseenter", onEnter);
        trigger.addEventListener("mouseleave", onLeave);
        trigger.addEventListener("focus", onFocus);
        trigger.addEventListener("blur", onBlur);
        trigger.addEventListener("click", onClick);
        this._hoverAnchorCleanup = () => {
          trigger.removeEventListener("pointerdown", onPointerDown);
          trigger.removeEventListener("mouseenter", onEnter);
          trigger.removeEventListener("mouseleave", onLeave);
          trigger.removeEventListener("focus", onFocus);
          trigger.removeEventListener("blur", onBlur);
          trigger.removeEventListener("click", onClick);
          trigger.style.removeProperty("anchor-name");
          if (trigger.getAttribute("aria-describedby") === this.id) trigger.removeAttribute("aria-describedby");
        };
      };
      this._wireHoverAnchor();
      const keyHandler = (e) => { if (e.key === "Escape" && (this.classList.contains("is-open") || this.matches(":popover-open"))) { e.preventDefault(); hide(); } };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => {
        cancelTimers();
        if (this._hoverAnchorCleanup) { this._hoverAnchorCleanup(); this._hoverAnchorCleanup = null; }
        this._hoverAnchorSel = null;
        document.removeEventListener("keydown", keyHandler);
      });
    }
  }
  define("contour-hover-card", ContourHoverCard);

/**
 * Context Menu: web component wrapper.
 * Attributes: `items`.
 */
/**
 * Context menu: a native popover menu opened at a pointer position.
 *
 * Contract (U-17): `items` is a JSON array of labels or `{ label }` objects;
 * `trigger` is a selector for the element whose right-click (the `contextmenu`
 * event) opens the menu — a right-click anywhere else is left to the platform.
 * Open state: the host gains `is-open` / `:popover-open`, is positioned
 * `fixed` at the pointer (clamped to the viewport), and focuses the first
 * enabled item. `contour:select` fires with `{ label }` on item activation;
 * Escape closes and returns focus to the opener (`document.activeElement` at
 * open time). Without `trigger`, right-click the host element itself to open.
 */
class ContourContextMenu extends ContourBase {
    static get observed() { return ["items", "trigger", "label"]; }
    static get properties() { return { items: { attribute: "items" }, trigger: { attribute: "trigger" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-context-menu");
      if (!this.hasAttribute("role")) this.setAttribute("role", "menu");
      // Label door (gap 5): `label` is the aria-label source when no explicit aria-label is authored.
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "context-menu", "Context menu"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("context-menu");
      const items = this.getAttribute("items");
      if (items) {
        try {
          const parsed = JSON.parse(items);
          Array.from(this.querySelectorAll("[data-contour-generated='1']")).forEach((n) => n.remove());
          parsed.forEach((it) => {
            const btn = document.createElement("button");
            btn.className = "c-menu__item";
            btn.type = "button";
            btn.setAttribute("role", "menuitem");
            btn.dataset.contourGenerated = "1";
            btn.textContent = typeof it === "string" ? it : (it.label || it.title || "");
            this.appendChild(btn);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
    }
    enhance() {
      if (this._wiredContextMenu) return;
      this._wiredContextMenu = true;
      const closeMenu = (restoreFocus) => {
        if (typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (err) {} }
        this.classList.remove("is-open");
        if (restoreFocus && this._ctxOpener && this._ctxOpener.isConnected && typeof this._ctxOpener.focus === "function") {
          try { this._ctxOpener.focus(); } catch (err) {}
        }
        this._ctxOpener = null;
      };
      const openAt = (x, y) => {
        this._ctxOpener = document.activeElement;
        if (typeof this.showPopover === "function") { try { this.showPopover(); } catch (err) {} }
        else this.classList.add("is-open");
        if (Number.isFinite(x) && Number.isFinite(y)) {
          this.style.position = "fixed";
          this.style.left = x + "px";
          this.style.top = y + "px";
          const rect = this.getBoundingClientRect();
          const vw = window.innerWidth || document.documentElement.clientWidth;
          const vh = window.innerHeight || document.documentElement.clientHeight;
          const cx = Math.max(8, Math.min(x, Math.max(8, vw - rect.width - 8)));
          const cy = Math.max(8, Math.min(y, Math.max(8, vh - rect.height - 8)));
          this.style.left = cx + "px";
          this.style.top = cy + "px";
        }
        const first = this.querySelector(".c-menu__item:not([disabled])");
        if (first && typeof first.focus === "function") {
          try { first.focus(); } catch (err) {}
        }
      };
      // A context menu is opened by its trigger, not by a right-click on the
      // menu itself (which is empty until opened). `trigger` names the element.
      const triggerSel = this.getAttribute("trigger");
      if (triggerSel) {
        const trigger = document.querySelector(triggerSel);
        if (trigger) {
          if (!trigger.hasAttribute("aria-haspopup")) trigger.setAttribute("aria-haspopup", "menu");
          const onCtx = (e) => { e.preventDefault(); openAt(e.clientX, e.clientY); };
          trigger.addEventListener("contextmenu", onCtx);
          onDispose(this, () => trigger.removeEventListener("contextmenu", onCtx));
        }
      }
      this.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        openAt(e.clientX, e.clientY);
      });
      this.addEventListener("click", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-menu__item") : null;
        if (item && this.contains(item)) {
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { label: item.textContent.trim() } }));
          closeMenu(false);
        }
      });
      this.addEventListener("keydown", (e) => {
        const items = Array.from(this.querySelectorAll(".c-menu__item"));
        navKey(e, items, { wrap: true, onKey: () => { if (e.key === "Enter" || e.key === " ") document.activeElement.click(); } });
        if (e.key === "Escape") { e.preventDefault(); closeMenu(true); }
      });
    }
  }
  define("contour-context-menu", ContourContextMenu);

/**
 * Fab: web component wrapper.
 * Attributes: `label`, `icon`.
 */
class ContourFab extends ContourBase {
    static get observed() { return ["label", "icon"]; }
    static get properties() { return { label: { attribute: "label" }, icon: { attribute: "icon" } }; }
    render() {
      this.classList.add("c-fab");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      const label = this.getAttribute("label");
      if (label) this.setAttribute("aria-label", label);
      const icon = this.getAttribute("icon");
      if (icon && !this.querySelector("svg")) {
        // Render the icon through the sprite, not as text: an <svg><use> paints
        // the glyph; the old code wrote the icon name into the button.
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("viewBox", "0 0 24 24");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", icon.startsWith("#") ? icon : "#" + icon);
        svg.appendChild(use);
        this.appendChild(svg);
      }
    }
    enhance() {
      if (this._wiredFab) return;
      this._wiredFab = true;
      this.addEventListener("click", () => {
        this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true }));
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); }
      });
    }
  }
  define("contour-fab", ContourFab);
