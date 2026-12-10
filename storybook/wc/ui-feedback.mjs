import { setHTML, ContourBase, define, contourId, onDispose, navKey, safeColor, safeHref, cssLength , warnBadJson, labelText, flagOn, formatValue, wcEmitOverlay, statusIcon } from './core.mjs';
import { wireRemovable, modalContain } from './behaviours.mjs';
import { parseArrayAttr, renderEmpty } from './states.mjs';

/**
 * Tooltip: a popover-triggered tooltip with anchor association, delay, and
 * viewport flip.
 *
 * Contract (U-17): `text` is the tooltip content; `anchor` (a selector, `#id`
 * or CSS) links a trigger element; `trigger` is the event that opens it
 * (`hover` default, or `focus`/`click`); `delay` is the hover delay in ms.
 * Open state: the host gains `is-open` and the native `:popover-open` while
 * shown; it closes on pointer-leave, blur, or Escape. Focus is never moved into
 * a tooltip (it is non-interactive) and returns to the anchor on close.
 */
class ContourTooltip extends ContourBase {
    static get observed() { return ["text", "anchor", "delay", "trigger", "position", "placement"]; }
    static get properties() { return { text: { attribute: "text" }, anchor: { attribute: "anchor" }, delay: { attribute: "delay", type: Number }, trigger: { attribute: "trigger" }, position: { attribute: "position" }, placement: { attribute: "placement" } }; }
    render() {
      this.classList.add("c-tooltip");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "tooltip", "Tooltip"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.hasAttribute("role")) this.setAttribute("role", "tooltip");
      if (!this.id) this.id = contourId("tip");
      const text = this.getAttribute("text");
      if (text !== null && !this.hasChildNodes()) {
        this.textContent = text;
      }
    }
    enhance() {
      if (this._wiredTooltip) return;
      this._wiredTooltip = true;
      // Anchor association: link a trigger element to this tooltip.
      const anchorSel = this.getAttribute("anchor");
      if (anchorSel) {
        let trigger = null;
        if (anchorSel.startsWith("#")) {
          trigger = document.getElementById(anchorSel.slice(1));
        } else {
          trigger = document.querySelector(anchorSel);
        }
        if (trigger) {
          trigger.setAttribute("popovertarget", this.id || (this.id = contourId("tip")));
          trigger.setAttribute("aria-describedby", this.id);
        }
      }
      const delayMs = (this.delay && this.delay > 0) ? this.delay : 0;
      // CSS anchor positioning so tooltip anchors to trigger, not (0,0).
      const tipAnchorSel = this.getAttribute("anchor");
      let anchorEl = null;
      if (tipAnchorSel) {
        anchorEl = tipAnchorSel.startsWith("#") ? document.getElementById(tipAnchorSel.slice(1)) : document.querySelector(tipAnchorSel);
      }
      const anchorName = "--tooltip-" + (this.id || (this.id = contourId("tip")));
      const applyAnchor = () => {
        if (anchorEl) {
          anchorEl.style.setProperty("anchor-name", anchorName);
          this.style.setProperty("position-anchor", anchorName);
          // U-42: placement → position-area. `top`/`bottom` flip on the block
          // axis, `left`/`right` on the inline axis; unset keeps the default.
          const raw = (this.getAttribute("position") || this.getAttribute("placement") || "").toLowerCase();
          const placeMap = { top: "block-start", bottom: "block-end", left: "inline-start", right: "inline-end" };
          if (placeMap[raw]) {
            this.style.setProperty("position-area", placeMap[raw]);
            this.style.setProperty("position-try-fallbacks", raw === "top" || raw === "bottom" ? "flip-block" : "flip-inline");
          } else {
            this.style.removeProperty("position-area");
            this.style.removeProperty("position-try-fallbacks");
          }
        }
      };
      applyAnchor();
      // Hoverable grace period (WC 1.4.13): keep tooltip open while pointer moves to it.
      const hasPopover = typeof this.showPopover === "function";
      let showTimer = null;
      let hoverTimer = null;
      const showTooltip = () => {
        if (hasPopover) { try { this.showPopover(); } catch (e) {} }
        else {
          this.classList.add("is-open");
          // Non-popover fallback is position:fixed, so it needs the tooltip z-index rung; the top layer does not.
          this.style.zIndex = "var(--z-tooltip)";
        }
        try { requestAnimationFrame(flipIfNeeded); } catch (e) { flipIfNeeded(); }
      };
      const hideTooltip = () => {
        if (hoverTimer) { clearTimeout(hoverTimer); hoverTimer = null; }
        if (hasPopover) { try { this.hidePopover(); } catch (e) {} }
        else { this.classList.remove("is-open"); this.style.removeProperty("z-index"); }
      };
      const show = () => {
        if (showTimer) clearTimeout(showTimer);
        if (delayMs > 0) showTimer = setTimeout(showTooltip, delayMs);
        else showTooltip();
      };
      const hide = () => {
        if (showTimer) { clearTimeout(showTimer); showTimer = null; }
        // Grace period: keep tooltip open briefly so pointer can reach it (WC 1.4.13).
        if (hoverTimer) clearTimeout(hoverTimer);
        hoverTimer = setTimeout(hideTooltip, 300);
      };
      // Hoverable: cancel hide when pointer enters tooltip.
      this.addEventListener("pointerenter", () => { if (hoverTimer) { clearTimeout(hoverTimer); hoverTimer = null; } });
      this.addEventListener("pointerleave", hide);
      onDispose(this, () => { if (anchorEl) anchorEl.style.removeProperty("anchor-name"); });
      const triggerMode = this.getAttribute("trigger") || "hover";
      const trigger = tipAnchorSel ? (tipAnchorSel.startsWith("#") ? document.getElementById(tipAnchorSel.slice(1)) : document.querySelector(tipAnchorSel)) : null;
       const target = trigger || this;
       const onEnter = () => { if (triggerMode !== "click") show(); };
       const onLeave = () => { if (triggerMode !== "click") hide(); };
       const onFocus = () => { if (triggerMode !== "click") show(); };
       const onBlur = () => { if (triggerMode !== "click") hide(); };
       const onClick = (e) => {
         // A trigger with `popovertarget` toggles natively; our toggle would race it.
         if (trigger && trigger.hasAttribute("popovertarget")) {
           // In hover/focus mode, native click toggle closes tooltip on Enter — suppress it.
           if (triggerMode !== "click" && e && e.preventDefault) e.preventDefault();
           return;
         }
         if (triggerMode === "click" || triggerMode === "hover") {
           if (this.matches(":popover-open")) hide(); else show();
         }
       };
       const onTouchStart = () => { if (triggerMode !== "click") show(); };
       const onTouchEnd = () => { if (triggerMode !== "click") { setTimeout(hide, 1500); } };
       target.addEventListener("mouseenter", onEnter);
       target.addEventListener("mouseleave", onLeave);
       target.addEventListener("focus", onFocus);
       target.addEventListener("blur", onBlur);
       target.addEventListener("click", onClick);
       target.addEventListener("touchstart", onTouchStart, { passive: true });
       target.addEventListener("touchend", onTouchEnd, { passive: true });
       // Placement flip: if the tooltip would overflow the viewport, flip it.
       const flipIfNeeded = () => {
         try {
           const r = this.getBoundingClientRect();
           if (r.right > window.innerWidth) this.classList.add("c-tooltip--flip-x");
           else this.classList.remove("c-tooltip--flip-x");
           if (r.bottom > window.innerHeight) this.classList.add("c-tooltip--flip-y");
           else this.classList.remove("c-tooltip--flip-y");
         } catch (e) {}
       };
       const origShow = show;
       // wrap show to flip after display
       onDispose(this, () => {
         target.removeEventListener("mouseenter", onEnter);
         target.removeEventListener("mouseleave", onLeave);
         target.removeEventListener("focus", onFocus);
         target.removeEventListener("blur", onBlur);
         target.removeEventListener("click", onClick);
         target.removeEventListener("touchstart", onTouchStart);
         target.removeEventListener("touchend", onTouchEnd);
         if (showTimer) clearTimeout(showTimer);
       });
      this.addEventListener("toggle", (e) => {
        const t = e.target;
        if (t && t === this) {
          const open = this.matches(":popover-open");
          wcEmitOverlay(this, open ? "contour:open" : "contour:close", { open });
        }
      });
      // U-87: Escape dismisses the non-popover fallback. A popover:auto
      // tooltip already light-dismisses on Escape natively; the position:fixed
      // fallback does not, so close it here.
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        if (hasPopover) return; // native light-dismiss handles it
        if (this.classList.contains("is-open")) { hideTooltip(); wcEmitOverlay(this, "contour:close", { open: false }); }
      });
      // Canonical contour:open/close emitted from post-flip toggle; beforetoggle would double-fire.
    }
  }
  define("contour-tooltip", ContourTooltip);
/**
 * Progress: a determinate or indeterminate progress bar with value, min/max,
 * paused and pausable states. Attributes: `value`, `label`, `min`, `max`,
 * `paused`, `pausable`.
 */
class ContourProgress extends ContourBase {
    static get observed() { return ["value", "label", "min", "max", "paused", "pausable"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, min: { attribute: "min" }, max: { attribute: "max" }, paused: { attribute: "paused", type: Boolean }, pausable: { attribute: "pausable", type: Boolean } }; }
    render() {
      this.classList.add("c-progress");
      const value = this.getAttribute("value");
      // min/max normalise percentage: value=75 min=50 max=100 is 50%, not 75%.
      const min = this.getAttribute("min");
      const max = this.getAttribute("max");
      const minV = min !== null ? Number(min) : 0;
      const maxV = max !== null ? Number(max) : 100;
      const rangeV = (maxV - minV) || 1;
      // pct must be declared before branches: else-block ReferenceError left screen readers with no value.
      if (value === null) {
        // Indeterminate: no fill, no value announced.
        this.style.removeProperty("--progress");
        this.classList.add("c-progress--indeterminate");
        if (this.getAttribute("aria-valuenow") === this._progressAriaValue) {
          this.removeAttribute("aria-valuenow");
        }
        this.removeAttribute("aria-valuetext");
        this._progressAriaValue = null;
      } else {
        this.classList.remove("c-progress--indeterminate");
        const num = Number(value);
        // Accept 0-1 (fraction) or 0-100 (percentage). <=1 with decimal = fraction; else normalise against min/max.
        let pct;
        if (!Number.isFinite(num)) pct = 0;
        else if (num <= 1 && value.includes(".")) pct = num * 100;
        else pct = ((num - minV) / rangeV) * 100;
        pct = Math.max(0, Math.min(100, pct));
        this.style.setProperty("--progress", String(pct / 100));
        this.style.setProperty("--progress-pct", pct + "%");
        // A quiet acknowledgement at full: the bar gets a one-shot settle
        // pulse (CSS), a "needle reaching the mark" rather than confetti.
        this.classList.toggle("c-progress--complete", pct >= 100);
        // R36-072: normalize fraction form (<=1 with decimal, default 0..100 scale)
        // so aria-valuenow agrees with aria-valuemax="100" and --progress.
        const isFraction = Number.isFinite(num) && num <= 1 && value.includes(".") && min === null && max === null;
        const ariaNow = !Number.isFinite(num) ? minV : (isFraction ? Math.round(pct) : Math.max(minV, Math.min(maxV, num)));
        const prevVal = this._progressAriaValue;
        if (!this.hasAttribute("aria-valuenow") || this.getAttribute("aria-valuenow") === prevVal) {
          this.setAttribute("aria-valuenow", String(ariaNow));
          this._progressAriaValue = String(ariaNow);
        }
        // R34-121: a text channel for the value, so completion is announced as a
        // word (not only a full bar / colour) and the percentage is readable.
        this.setAttribute("aria-valuetext", pct >= 100 ? labelText(this, "complete", "Complete") : Math.round(pct) + "%");
      }
      this.ensure(".c-progress__bar", () => { const el = document.createElement("span"); el.className = "c-progress__bar"; return el; });
       if (!this.hasAttribute("role")) this.setAttribute("role", "progressbar");
       const label = this.getAttribute("label");
       if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", label || "Progress");
      if (min !== null) this.setAttribute("aria-valuemin", min);
      else if (!this.hasAttribute("aria-valuemin")) this.setAttribute("aria-valuemin", "0");
      if (max !== null) this.setAttribute("aria-valuemax", max);
      else if (!this.hasAttribute("aria-valuemax")) this.setAttribute("aria-valuemax", "100");
      // aria-valuenow must sit inside declared min/max, not always 0-100.
      if (this.hasAttribute("aria-valuenow")) {
        const now = Number(this.getAttribute("aria-valuenow"));
        if (Number.isFinite(now)) this.setAttribute("aria-valuenow", String(Math.max(minV, Math.min(maxV, now))));
      }
      if (flagOn(this, "paused")) this.classList.add("c-progress--paused");
      else Array.from(this.classList).forEach((c) => { if (c === "c-progress--paused") this.classList.remove(c); });
      if (flagOn(this, "pausable")) {
        const paused = flagOn(this, "paused");
        const btn = this.ensure(".c-progress__pause", () => {
          const el = document.createElement("button");
          el.className = "c-progress__pause";
          el.type = "button";
          return el;
        });
        btn.setAttribute("aria-label", paused ? "Resume" : "Pause");
        btn.textContent = paused ? "▶" : "⏸";
      } else {
        const btn = this.querySelector(".c-progress__pause");
        if (btn) btn.remove();
      }
    }
    enhance() {
      if (this._wiredProgress) return;
      this._wiredProgress = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-progress__pause") : null;
        if (!btn || !this.contains(btn)) return;
        e.preventDefault();
        const paused = !flagOn(this, "paused");
        this.toggleAttribute("paused", paused);
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { paused } }));
      });
    }
  }
  define("contour-progress", ContourProgress);
/**
 * VersionBanner: a dismissible info banner with message, link and href.
 * Attributes: `message`, `link`, `href`, `dismissible`.
 */
class ContourVersionBannerFull extends ContourBase {
    static get observed() { return ["message", "link", "href", "dismissible"]; }
    static get properties() { return { message: { attribute: "message" }, link: { attribute: "link" }, href: { attribute: "href" }, dismissible: { attribute: "dismissible", type: Boolean } }; }
    render() {
      this.classList.add("c-version-banner");
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("message") || "Version banner");
      Array.from(this.children).forEach((n) => n.remove());
      const message = this.getAttribute("message");
      if (message) {
        // createElement("svg") makes HTMLUnknownElement; SVG namespace needed for <use> to render.
        const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        icon.setAttribute("aria-hidden", "true");
        setHTML(icon, '<use href="#i-info" />');
        this.appendChild(icon);
        const span = document.createElement("span");
        span.textContent = message;
        this.appendChild(span);
      }
      const link = this.getAttribute("link");
      const href = this.getAttribute("href");
      if (link && href) {
        const a = document.createElement("a");
        a.className = "c-version-banner__link";
        a.href = safeHref(href);
        a.textContent = link;
        this.appendChild(a);
      }
      if (flagOn(this, "dismissible")) {
        const btn = document.createElement("button");
        btn.className = "c-version-banner__dismiss";
        btn.type = "button";
        btn.setAttribute("aria-label", labelText(this, "dismiss", "Dismiss"));
        btn.textContent = "×";
        this.appendChild(btn);
      }
    }
    enhance() {
      if (this._wiredVersionBanner) return;
      this._wiredVersionBanner = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-version-banner__dismiss") : null;
        if (btn && this.contains(btn)) {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
          this.remove();
        }
      });
    }
  }
  define("contour-version-banner", ContourVersionBannerFull);
/**
 * Banner: a simple message banner with a variant modifier. Attributes:
 * `message`, `variant`.
 */
class ContourBanner extends ContourBase {
    static get observed() { return ["message", "variant"]; }
    static get properties() { return { message: { attribute: "message" }, variant: { attribute: "variant" } }; }
    render() {
      this.classList.add("c-banner");
      const variant = this.getAttribute("variant");
      // Validate variant against supported set so typos silently produce no class (state not conveyed by hue alone).
      const validVariants = ["info", "success", "warning", "danger", "error"];
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-banner--")) this.classList.remove(c); });
      if (variant && validVariants.includes(variant)) this.classList.add("c-banner--" + variant);
      const icon = statusIcon(variant);
      let ic = this.querySelector(".c-banner__icon");
      if (icon) {
        if (!ic) { ic = document.createElement("span"); ic.className = "c-banner__icon"; }
        setHTML(ic, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + String(icon).replace(/[^a-zA-Z0-9_-]/g, "") + '" /></svg>');
        if (this.firstChild !== ic) this.prepend(ic);
      } else if (ic) {
        ic.remove();
      }
      const message = this.getAttribute("message");
      if (message) {
        const span = this.ensure(".c-banner__message", () => { const el = document.createElement("span"); el.className = "c-banner__message"; return el; });
        span.textContent = message;
      }
    }
  }
  define("contour-banner", ContourBanner);
class ContourPullToRefresh extends ContourBase {
    static get observed() { return ["threshold", "resistance"]; }
    static get properties() { return { threshold: { attribute: "threshold" }, resistance: { attribute: "resistance" } }; }
    render() {
      this.classList.add("c-pull-to-refresh");
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "label", "Pull to refresh"));
      const ind = this.ensure(".c-pull-to-refresh__indicator", () => {
        const e = document.createElement("div");
        e.className = "c-pull-to-refresh__indicator";
        return e;
      });
      ind.innerHTML = "";
      const label = document.createElement("span");
      label.className = "c-pull-to-refresh__label";
      label.setAttribute("aria-live", "polite");
      label.textContent = this._ptrError
        ? this._ptrError
        : (this._ptrRefreshing ? labelText(this, "refreshing", "Refreshing…") : labelText(this, "label", "Pull to refresh"));
      ind.appendChild(label);
      // A keyboard-reachable refresh alternative: the gesture is pointer-only,
      // and a control the reader can press must exist anyway (R20 T-25).
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "c-pull-to-refresh__btn";
      btn.textContent = labelText(this, "refresh", "Refresh");
      ind.appendChild(btn);
      if (ind.parentNode !== this) this.prepend(ind);
      this.classList.toggle("is-refreshing", !!this._ptrRefreshing);
      this.classList.toggle("has-error", !!this._ptrError);
      this.setAttribute("aria-busy", String(!!this._ptrRefreshing));
    }
    // Completion is consumer-driven: the consumer calls complete() when its fetch settles, or fail(message); both clear the pull offset.
    complete() {
      this._ptrRefreshing = false;
      this._ptrError = null;
      this.style.removeProperty("--ptr-offset");
      this.requestRender();
    }
    fail(message) {
      this._ptrRefreshing = false;
      this._ptrError = String(message || labelText(this, "error", "Refresh failed"));
      this.style.removeProperty("--ptr-offset");
      this.requestRender();
      this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: { message: this._ptrError } }));
    }
    _refresh() {
      if (this._ptrRefreshing) return;
      this._ptrRefreshing = true;
      this._ptrError = null;
      this.style.removeProperty("--ptr-offset");
      this.requestRender();
      this.dispatchEvent(new CustomEvent("contour:refresh", { bubbles: true, composed: true }));
    }
    enhance() {
      if (this._wiredPullToRefresh) return;
      this._wiredPullToRefresh = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-pull-to-refresh__btn") : null;
        if (btn && this.contains(btn)) this._refresh();
      });
      // Pointer events cover touch AND mouse; the gesture had been touch-only.
      // R34-97 state machine: idle → pulling → (armed | cancelled) → refreshing.
      //  - threshold: `threshold` px of *offset* (post-resistance) arms a refresh.
      //  - resistance: `resistance` (0..1, default 0.6) damps the raw drag; a
      //    higher value resists more. Read live so both knobs are retunable.
      //  - cancel: pointercancel, a drag that reverses (dy<=0) or turns into a
      //    scroll (scrollTop>0) always snaps back and never commits a refresh,
      //    so a navigation/scroll gesture is never hijacked into a reload.
      //  - settle: complete()/fail() are the consumer's promise settle; both
      //    clear the offset. Disconnect mid-pull also clears it (navigation away).
      let startY = 0;
      let pulling = false;
      let offset = 0;
      const resistance = () => {
        const r = parseFloat(this.getAttribute("resistance"));
        return Number.isFinite(r) && r >= 0 && r <= 1 ? r : 0.6;
      };
      const reset = () => {
        pulling = false;
        offset = 0;
        this.style.removeProperty("--ptr-offset");
      };
      this.addEventListener("pointerdown", (e) => {
        if (this._ptrRefreshing || this.scrollTop > 0) return;
        if (pulling) return; // a second pointer mid-pull is not a new gesture
        if (e.target && e.target.closest && e.target.closest(".c-pull-to-refresh__btn")) return;
        startY = e.clientY;
        pulling = true;
        offset = 0;
        try { this.setPointerCapture(e.pointerId); } catch (err) {}
      });
      this.addEventListener("pointermove", (e) => {
        if (!pulling) return;
        const dy = e.clientY - startY;
        // Reverse or scroll: this is navigation, not a pull — cancel outright.
        if (dy <= 0 || this.scrollTop > 0) { reset(); return; }
        offset = Math.min(120, dy * resistance());
        this.style.setProperty("--ptr-offset", offset + "px");
      });
      const end = () => {
        if (!pulling) return;
        const thr = Number(this.getAttribute("threshold")) || 60;
        const armed = offset >= thr;
        reset();
        if (armed) this._refresh();
      };
      this.addEventListener("pointerup", end);
      // A cancelled pointer never commits: snap back without a refresh.
      this.addEventListener("pointercancel", reset);
      // Navigation away mid-pull must not leave a stale offset behind.
      onDispose(this, () => { if (pulling) reset(); });
    }
  }
  define("contour-pull-to-refresh", ContourPullToRefresh);
