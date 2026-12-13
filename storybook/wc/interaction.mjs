import { setHTML, ContourBase, define, onDispose , flagOn, warnBadJson, safeHref, labelText } from './core.mjs';
import { wireSegmented, modalContain } from './behaviours.mjs';
class ContourPressableFull extends ContourBase {
    static get observed() { return ["disabled", "label"]; }
    static get properties() { return { disabled: { attribute: "disabled", type: Boolean } }; }
    render() {
      this.classList.add("c-pressable");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Pressable");
      if (this.hasAttribute("disabled")) {
        this.setAttribute("aria-disabled", "true");
        this.setAttribute("tabindex", "-1");
      } else {
        this.removeAttribute("aria-disabled");
        if (!this.hasAttribute("tabindex") || this.getAttribute("tabindex") === "-1") this.setAttribute("tabindex", "0");
      }
    }
    enhance() {
      if (this._wiredPressable) return;
      this._wiredPressable = true;
// disabled pressable must not activate (capture phase fires first).
      const isDisabled = () => this.hasAttribute("disabled") || this.getAttribute("aria-disabled") === "true";
      this.addEventListener("click", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      this.addEventListener("keydown", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.click(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); }
      });
    }
  }
  define("contour-pressable", ContourPressableFull);
class ContourResizeHandleFull extends ContourBase {
    render() {
      this.classList.add("c-resize-handle");
      if (!this.hasAttribute("role")) this.setAttribute("role", "separator");
      if (!this.hasAttribute("aria-valuenow")) this.setAttribute("aria-valuenow", "0");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "resize-handle", "Resize handle"));
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      if (!this.hasAttribute("aria-orientation")) this.setAttribute("aria-orientation", "horizontal");
    }
    enhance() {
      if (this._wiredResizeHandle) return;
      this._wiredResizeHandle = true;
// Keyboard resize: arrows nudge 5%, Home/End to min/max; dispatches contour:resize.
      this.addEventListener("keydown", (e) => {
// Home/End send finite delta (±Infinity serialises to null).
        const cur = Number(this.getAttribute("aria-valuenow")) || 0;
        let delta = 0;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -5;
        else if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = 5;
        else if (e.key === "Home") delta = -cur;           // jump to min (0)
        else if (e.key === "End") delta = 100 - cur;       // jump to max (100)
        else return;
        e.preventDefault();
        const next = Math.min(100, Math.max(0, cur + delta));
        this.setAttribute("aria-valuenow", String(next));
        this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { value: next, delta } }));
      });
    }
  }
  define("contour-resize-handle", ContourResizeHandleFull);
class ContourSearchTriggerFull extends ContourBase {
    static get observed() { return ["label", "shortcut"]; }
    static get properties() { return { label: { attribute: "label" }, shortcut: { attribute: "shortcut" } }; }
    render() {
      this.classList.add("c-search-trigger");
      const label = this.getAttribute("label") || "Search";
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
      const span = this.ensure(".c-search-trigger__text", () => { const el = document.createElement("span"); el.className = "c-search-trigger__text"; return el; });
      span.className = "c-search-trigger__text";
      if (!span.textContent.trim() || span.textContent.trim() !== label) span.textContent = label;
      const kbd = this.ensure("kbd.c-search-trigger__kbd", () => { const el = document.createElement("kbd"); el.className = "c-search-trigger__kbd"; return el; });
      kbd.className = "c-search-trigger__kbd";
      kbd.textContent = this.getAttribute("shortcut") || "⌘K";
    }
  }
  define("contour-search-trigger", ContourSearchTriggerFull);
class ContourShortcutListFull extends ContourBase {
    static get observed() { return ["title"]; }
    static get properties() { return { title: { attribute: "title" } }; }
    render() {
      this.classList.add("c-shortcut-list");
      this.setAttribute("role", "list");
      // R38-I: the list owns the listitem contract for its rows (a row
      // mounted standalone claims no role — see ContourShortcutRowFull).
      this.querySelectorAll("contour-shortcut-row").forEach((r) => {
        if (!r.hasAttribute("role")) r.setAttribute("role", "listitem");
      });
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-shortcut-list__title", () => { const el = document.createElement("div"); el.className = "c-shortcut-list__title"; return el; });
        t.textContent = title;
      }
    }
  }
  define("contour-shortcut-list", ContourShortcutListFull);
class ContourShortcutRowFull extends ContourBase {
    static get observed() { return ["desc", "key"]; }
    static get properties() { return { desc: { attribute: "desc" }, key: { attribute: "key" } }; }
    render() {
      this.classList.add("c-shortcut-row");
// Rows get role=listitem so list > listitem is valid — but only inside a
// list. A standalone row claiming listitem violates aria-required-parent
// (R38-I); contour-shortcut-list stamps its rows, and a row rendered into
// any list ancestor claims the role itself.
      const inList = this.closest("contour-shortcut-list, [role='list'], ul, ol");
      if (!this.hasAttribute("role") && inList) this.setAttribute("role", "listitem");
      const key = this.getAttribute("key");
      const desc = this.getAttribute("desc");
      if (key) {
        const k = this.ensure(".c-shortcut-row__keys", () => { const el = document.createElement("kbd"); el.className = "c-shortcut-row__keys"; return el; });
        k.className = "c-shortcut-row__keys";
        k.textContent = key;
      } else {
        const k = this.querySelector(".c-shortcut-row__keys");
        if (k) k.remove();
      }
      if (desc) {
        const s = this.ensure(".c-shortcut-row__label", () => { const el = document.createElement("span"); el.className = "c-shortcut-row__label"; return el; });
        s.className = "c-shortcut-row__label";
        s.textContent = desc;
      } else {
        const s = this.querySelector(".c-shortcut-row__label");
        if (s) s.remove();
      }
    }
  }
  define("contour-shortcut-row", ContourShortcutRowFull);
class ContourShortcutPanelFull extends ContourBase {
    static get observed() { return ["title"]; }
    static get properties() { return { title: { attribute: "title" } }; }
    render() {
      this.classList.add("c-shortcut-panel");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-shortcut-panel__title", () => { const el = document.createElement("div"); el.className = "c-shortcut-panel__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-shortcut-panel__title");
        if (t) t.remove();
      }
    }
  }
  define("contour-shortcut-panel", ContourShortcutPanelFull);
  class ContourShortcutOverlayFull extends ContourBase {
    static get observed() { return ["title", "open", "keybind"]; }
    static get properties() { return { title: { attribute: "title" }, open: { attribute: "open", type: Boolean }, keybind: { attribute: "keybind" } }; }
    render() {
      this.classList.add("c-shortcut-overlay");
      if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
      if (!this.hasAttribute("aria-modal")) this.setAttribute("aria-modal", "true");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Keyboard shortcuts");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-shortcut-overlay__title", () => { const el = document.createElement("div"); el.className = "c-shortcut-overlay__title"; return el; });
        t.textContent = title;
      }
      if (this.hasAttribute("open")) this.removeAttribute("hidden");
      else if (!this.hasAttribute("hidden")) this.setAttribute("hidden", "");
    }
    show() {
// R31-73: re-entry (a keydown plus a click) must not stack the modal lock.
      if (this.hasAttribute("open")) return;
// capture opener, focus first focusable element.
      this._opener = document.activeElement;
      this.setAttribute("open", "");
      this.removeAttribute("hidden");
      modalContain(this, true);
      this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
      const first = this.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
      if (first) first.focus();
    }
    hide() {
      if (!this.hasAttribute("open")) return;
      this.removeAttribute("open");
      this.setAttribute("hidden", "");
      modalContain(this, false);
      this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
      // restore focus to the element that opened the overlay.
      if (this._opener && typeof this._opener.focus === "function") this._opener.focus();
      this._opener = null;
    }
    toggle() { if (this.hasAttribute("open")) this.hide(); else this.show(); }
    enhance() {
      if (this._wiredShortcutOverlay) return;
      this._wiredShortcutOverlay = true;
// `keybind` opts into global "?" toggle: absent=off, bare=on, "false"=off. Escape closes while open regardless.
      const keyHandler = (e) => {
        if (e.key === "?" && flagOn(this, "keybind") && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const tag = (e.target && e.target.tagName) || "";
          if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
          e.preventDefault();
          this.toggle();
        } else if (e.key === "Escape" && this.hasAttribute("open")) {
          this.hide();
        }
      };
      this.listen(document, "keydown", keyHandler);
      this.addEventListener("click", (e) => {
        if (e.target === this) this.hide();
      });
    }
  }
  define("contour-shortcut-overlay", ContourShortcutOverlayFull);
class ContourRowActionFull extends ContourBase {
    static get observed() { return ["label", "disabled"]; }
    static get properties() { return { label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean } }; }
    render() {
      this.classList.add("c-row-action");
      const label = this.getAttribute("label");
      // R38-I: an unnamed button is never valid (axe aria-command-name), so
      // the button role + tab stop are claimed only when a name source
      // exists — label attribute, authored text, or an aria name. A bare
      // mount renders inert instead of violating.
      const named = !!(label || this.hasAttribute("aria-label") || this.hasAttribute("aria-labelledby") || (this.textContent || "").trim());
      if (!this.hasAttribute("role") && named) this.setAttribute("role", "button");
      const actionable = named || this.hasAttribute("role");
      if (this.hasAttribute("disabled")) {
        this.setAttribute("aria-disabled", "true");
        this.setAttribute("tabindex", "-1");
      } else {
        this.removeAttribute("aria-disabled");
        if (actionable && (!this.hasAttribute("tabindex") || this.getAttribute("tabindex") === "-1")) this.setAttribute("tabindex", "0");
      }
      if (label && !this.hasChildNodes()) this.textContent = label;
      if (label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
    }
    enhance() {
      if (this._wiredRowAction) return;
      this._wiredRowAction = true;
      // disabled activation guard (same pattern as c-btn).
      const isDisabled = () => this.hasAttribute("disabled") || this.getAttribute("aria-disabled") === "true";
      this.addEventListener("click", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      this.addEventListener("keydown", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.click(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); }
      });
    }
  }
  define("contour-row-action", ContourRowActionFull);
class ContourSegmented extends ContourBase {
    static get observed() { return ["options", "items", "selected", "label", "value"]; }
    static get properties() { return { options: { attribute: "options" }, items: { attribute: "items" }, selected: { attribute: "selected" }, label: { attribute: "label" }, value: { attribute: "value" } }; }
    render() {
      this.classList.add("c-segmented");
      const options = this.getAttribute("options") || this.getAttribute("items");
      if (options) {
        let parsed = null;
        try { parsed = JSON.parse(options); } catch (e) { parsed = null; }
        if (Array.isArray(parsed)) {
          Array.from(this.querySelectorAll("button.c-segmented__option")).forEach((n) => n.remove());
          const selected = this.getAttribute("selected") || this.getAttribute("value");
          parsed.forEach((opt, i) => {
            const label = typeof opt === "string" ? opt : (opt.label || opt.value || "");
            const val = typeof opt === "string" ? opt : (opt.value || opt.label || "");
            const btn = document.createElement("button");
            btn.className = "c-segmented__option";
            btn.type = "button";
            btn.textContent = label;
            btn.dataset.value = val;
            if (selected !== null && String(val) === String(selected)) btn.setAttribute("aria-pressed", "true");
            else if (selected === null && i === 0) btn.setAttribute("aria-pressed", "true");
            else btn.setAttribute("aria-pressed", "false");
            this.appendChild(btn);
          });
        }
      }
    }
    enhance() {
      wireSegmented(this);
    }
  }
  define("contour-segmented", ContourSegmented);
class ContourDraggable extends ContourBase {
    render() {
      this.classList.add("c-draggable");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      if (!this.hasAttribute("draggable")) this.setAttribute("draggable", "true");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Draggable item");
    }
// _dragValue: value || label || textContent. Same detail for dragstart and drop.
    _dragValue() {
      return this.getAttribute("value") || this.getAttribute("label") || (this.textContent || "").trim() || "draggable";
    }
    enhance() {
      if (this._wiredDraggable) return;
      this._wiredDraggable = true;
// Native DnD (BY-26): dragstart writes text/plain payload, adds dragging state, dispatches contour:dragstart.
      this.addEventListener("dragstart", (e) => {
        if (!e.dataTransfer) return;
        const value = this._dragValue();
        try { e.dataTransfer.effectAllowed = "move"; } catch (err) { /* synthetic drag: read-only */ }
        e.dataTransfer.setData("text/plain", value);
        this.classList.add("c-draggable--dragging");
        this.dispatchEvent(new CustomEvent("contour:dragstart", { bubbles: true, composed: true, detail: { value } }));
      });
      this.addEventListener("dragend", () => {
        this.classList.remove("c-draggable--dragging");
        this.dispatchEvent(new CustomEvent("contour:dragend", { bubbles: true, composed: true, detail: { value: this._dragValue() } }));
      });
      // R34-56: pointer-capture drag for touch/pen (native DnD is mouse-only).
      // It reuses the SAME dragstart/dragend detail shape, so keyboard and
      // pointer parity hold; Escape cancels an in-flight drag.
      let pointerDrag = null;
      this.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse") return; // mouse keeps native DnD
        pointerDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
        if (this.setPointerCapture) { try { this.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ } }
      });
      this.addEventListener("pointermove", (e) => {
        if (!pointerDrag || e.pointerId !== pointerDrag.id) return;
        if (!pointerDrag.moved && (Math.abs(e.clientX - pointerDrag.x) > 6 || Math.abs(e.clientY - pointerDrag.y) > 6)) {
          pointerDrag.moved = true;
          this.classList.add("c-draggable--dragging");
          this.dispatchEvent(new CustomEvent("contour:dragstart", { bubbles: true, composed: true, detail: { value: this._dragValue() } }));
        }
      });
      const endPointer = (e) => {
        if (!pointerDrag || e.pointerId !== pointerDrag.id) return;
        if (pointerDrag.moved) {
          this.classList.remove("c-draggable--dragging");
          this.dispatchEvent(new CustomEvent("contour:dragend", { bubbles: true, composed: true, detail: { value: this._dragValue() } }));
        }
        try { if (this.hasPointerCapture && this.hasPointerCapture(e.pointerId)) this.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        pointerDrag = null;
      };
      this.addEventListener("pointerup", endPointer);
      this.addEventListener("pointercancel", endPointer);
// Keyboard move: ArrowUp/Down dispatches contour:move (DnD has no keyboard story).
      this.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && (pointerDrag && pointerDrag.moved)) {
          // R34-56: Escape cancels an in-flight pointer drag (same end shape).
          e.preventDefault();
          this.classList.remove("c-draggable--dragging");
          this.dispatchEvent(new CustomEvent("contour:dragend", { bubbles: true, composed: true, detail: { value: this._dragValue() } }));
          pointerDrag = null;
          return;
        }
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); return; }
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:move", { bubbles: true, composed: true, detail: { direction: e.key === "ArrowUp" ? "up" : "down" } }));
        }
      });
    }
  }
  define("contour-draggable", ContourDraggable);
class ContourDragHandle extends ContourBase {
    render() {
      this.classList.add("c-drag-handle");
      if (!this.hasAttribute("role")) this.setAttribute("role", "separator");
// Focusable separator = range widget; needs value range for AT.
      const min = this.getAttribute("min") || "0";
      const max = this.getAttribute("max") || "100";
      if (!this.hasAttribute("aria-valuenow")) this.setAttribute("aria-valuenow", min);
      if (!this.hasAttribute("aria-valuemin")) this.setAttribute("aria-valuemin", min);
      if (!this.hasAttribute("aria-valuemax")) this.setAttribute("aria-valuemax", max);
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Drag handle");
      if (!this.hasAttribute("aria-orientation")) this.setAttribute("aria-orientation", "horizontal");
      // Name the pane the handle resizes, when the author says which.
      const controls = this.getAttribute("controls");
      if (controls && !this.hasAttribute("aria-controls")) this.setAttribute("aria-controls", controls);
// grip glyph is the signifier; base rule gives size/cursor/ring.
      const grip = this.ensure(".c-drag-handle__grip", () => {
        const s = document.createElement("span");
        s.className = "c-drag-handle__grip";
        s.setAttribute("aria-hidden", "true");
        setHTML(s, '<svg viewBox="0 0 24 24"><use href="#i-drag" /></svg>');
        return s;
      });
      if (grip.parentNode !== this) this.appendChild(grip);
    }
    enhance() {
      if (this._wiredDragHandle) return;
      this._wiredDragHandle = true;
      this.addEventListener("keydown", (e) => {
        const now = Number(this.getAttribute("aria-valuenow") || 0);
        const min = Number(this.getAttribute("aria-valuemin") || 0);
        const max = Number(this.getAttribute("aria-valuemax") || 100);
        let delta = 0;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -1;
        else if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = 1;
// Home/End: finite delta to min/max (±Infinity serialises to null).
        else if (e.key === "Home") delta = min - now;
        else if (e.key === "End") delta = max - now;
        else return;
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("contour:drag", { bubbles: true, composed: true, detail: { key: e.key, delta, value: now } }));
      });
    }
  }
  define("contour-drag-handle", ContourDragHandle);
class ContourDropIndicator extends ContourBase {
    static get observed() { return ["label", "open"]; }
    static get properties() { return { label: { attribute: "label" }, open: { attribute: "open", type: Boolean } }; }
    render() {
      this.classList.add("c-drop-indicator");
// Visible only while `open` is set (old code stamped --visible always on).
      this.classList.toggle("c-drop-indicator--visible", this.hasAttribute("open"));
      if (!this.hasAttribute("role")) this.setAttribute("role", "presentation");
// presentation role strips accessible name (axe prohibits on role=presentation).
      if (this.getAttribute("role") === "presentation") {
        this.removeAttribute("aria-label");
        this.removeAttribute("aria-labelledby");
      }
      Array.from(this.childNodes).forEach((n) => { if (n.nodeType === Node.TEXT_NODE) n.remove(); else if (n.nodeType === Node.ELEMENT_NODE && n.tagName === "SPAN") n.remove(); });
      const label = this.getAttribute("label");
      if (label) {
        const t = this.ensure(".c-drop-indicator__label", () => { const el = document.createElement("span"); el.className = "c-drop-indicator__label"; return el; });
        t.textContent = label;
      }
    }
  }
  define("contour-drop-indicator", ContourDropIndicator);
class ContourDropZone extends ContourBase {
    static get observed() { return ["label"]; }
    static get properties() { return { label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-drop-zone");
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Drop zone");
      Array.from(this.childNodes).forEach((n) => { if (n.nodeType === Node.TEXT_NODE) n.remove(); else if (n.nodeType === Node.ELEMENT_NODE && n.tagName === "SPAN") n.remove(); });
      const label = this.getAttribute("label");
      if (label) {
        const t = this.ensure(".c-drop-zone__label", () => { const el = document.createElement("p"); el.className = "c-drop-zone__label"; return el; });
        // R31-150: an upload glyph makes the drop zone scannable.
        setHTML(t, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-upload" /></svg>');
        t.appendChild(document.createTextNode(" " + label));
      }
    }
    enhance() {
      if (this._wiredDropZone) return;
      this._wiredDropZone = true;
// Native drop target (BY-26, host-delegated): dragover allows text/plain (--active), refuses others (--reject).
      const accepts = (e) => e.dataTransfer && Array.from(e.dataTransfer.types).includes("text/plain");
      const clear = () => { this.classList.remove("c-drop-zone--active", "c-drop-zone--reject"); };
      this.addEventListener("dragenter", (e) => {
        if (!e.dataTransfer) return;
        this.classList.toggle("c-drop-zone--reject", !accepts(e));
        if (accepts(e)) { e.preventDefault(); this.classList.add("c-drop-zone--active"); }
      });
      this.addEventListener("dragover", (e) => {
        if (!e.dataTransfer) return;
        this.classList.toggle("c-drop-zone--reject", !accepts(e));
        if (accepts(e)) { e.preventDefault(); this.classList.add("c-drop-zone--active"); }
      });
      this.addEventListener("dragleave", clear);
      this.addEventListener("drop", (e) => {
        if (!accepts(e)) return;
        e.preventDefault();
        clear();
        const value = e.dataTransfer.getData("text/plain") || "";
        this.dispatchEvent(new CustomEvent("contour:drop", { bubbles: true, composed: true, detail: { value, label: this.getAttribute("label") } }));
      });
// Keyboard path on the draggable (contour:move); target only needs pointer role.
    }
  }
  define("contour-drop-zone", ContourDropZone);
class ContourResizable extends ContourBase {
    static get observed() { return ["direction", "value"]; }
    static get properties() { return { direction: { attribute: "direction" }, value: { attribute: "value" } }; }
    render() {
      this.classList.add("c-resizable");
      this.classList.remove("c-resizable--vertical", "c-resizable--horizontal");
      const vertical = this.getAttribute("direction") === "vertical";
      this.classList.add(vertical ? "c-resizable--vertical" : "c-resizable--horizontal");
      if (!this.querySelector(".c-resizable__pane")) {
// Structural panes only; author fills them (no invented Pane A/B).
        const p1 = document.createElement("div");
        p1.className = "c-resizable__pane";
        const handle = document.createElement("div");
        handle.className = "c-resize-handle";
        handle.setAttribute("tabindex", "0");
        handle.setAttribute("role", "separator");
        handle.setAttribute("aria-valuenow", "0");
        const p2 = document.createElement("div");
        p2.className = "c-resizable__pane";
        this.appendChild(p1);
        this.appendChild(handle);
        this.appendChild(p2);
      }
      const v = this._splitValue || this.getAttribute("value");
      const handle = this.querySelector(".c-resize-handle");
      if (handle) {
        // R31-66: the first paint must already be a named separator, not an
        // unnamed 0-valued handle that only becomes valid after a drag.
        handle.setAttribute("role", "separator");
        handle.setAttribute("tabindex", "0");
        handle.setAttribute("aria-valuenow", String(Math.round(parseFloat(v) || 50)));
        handle.setAttribute("aria-valuemin", "10");
        handle.setAttribute("aria-valuemax", "90");
        handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
        handle.setAttribute("aria-label", labelText(this, "resize-panels", "Resize panels"));
      }
      if (v) {
        const p1 = this.querySelector(".c-resizable__pane");
        if (p1) p1.style.flex = `0 0 ${v}%`;
      }
    }
    enhance() {
      if (this._wiredResizable) return;
      this._wiredResizable = true;
// Pointer resize (BY-27): host-delegated listeners; first pane flex-basis = drag value. One split writer for pointer+keyboard.
      const applySplit = (pct) => {
        const p1 = this.querySelector(".c-resizable__pane");
        if (p1) p1.style.flex = `0 0 ${pct}%`;
        this._splitValue = String(pct);
// sync ARIA on handle so readers announce split position.
        const handle = this.querySelector(".c-resize-handle");
        if (handle) {
          const vertical = this.classList.contains("c-resizable--vertical");
          handle.setAttribute("role", "separator");
          handle.setAttribute("aria-valuenow", String(pct));
          handle.setAttribute("aria-valuemin", "10");
          handle.setAttribute("aria-valuemax", "90");
          handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
          handle.setAttribute("aria-label", labelText(this, "resize-panels", "Resize panels"));
          handle.setAttribute("tabindex", "0");
        }
      };
      const setSplit = (clientX, clientY) => {
        const rect = this.getBoundingClientRect();
        const vertical = this.classList.contains("c-resizable--vertical");
        const span = vertical ? rect.height : rect.width;
        const pos = vertical ? clientY - rect.top : clientX - rect.left;
        const frac = span > 0 ? Math.min(0.9, Math.max(0.1, pos / span)) : 0.5;
        applySplit(Math.round(frac * 100));
      };
      // R34-126: double-click the handle to reset the split to its default, so
      // the handle is discoverable as a reversible control, not a one-way drag.
      this.addEventListener("dblclick", (e) => {
        const handle = this.querySelector(".c-resize-handle");
        if (!handle || e.target !== handle) return;
        e.preventDefault();
        applySplit(50);
        this.setAttribute("value", "50");
        this._splitValue = null;
        const rect = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { value: 50, width: Math.round(rect.width), height: Math.round(rect.height) } }));
      });
      this.addEventListener("pointerdown", (e) => {
        const handle = this.querySelector(".c-resize-handle");
        if (!handle || e.target !== handle) return;
        this._resizing = true;
        handle.classList.add("c-resize-handle--dragging");
        if (handle.setPointerCapture) { try { handle.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer: ignore */ } }
        e.preventDefault();
      });
      this.addEventListener("pointermove", (e) => {
        if (!this._resizing) return;
        setSplit(e.clientX, e.clientY);
      });
      const stopResize = (e) => {
        if (!this._resizing) return;
        this._resizing = false;
        if (this._splitValue) { this.setAttribute("value", this._splitValue); this._splitValue = null; }
        const rect = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { width: Math.round(rect.width), height: Math.round(rect.height) } }));
        const handle = this.querySelector(".c-resize-handle");
        if (handle) {
          handle.classList.remove("c-resize-handle--dragging");
          if (handle.hasPointerCapture && handle.hasPointerCapture(e.pointerId)) {
            try { handle.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          }
        }
      };
      this.addEventListener("pointerup", stopResize);
      this.addEventListener("pointercancel", stopResize);
      this.addEventListener("keydown", (e) => {
        const handle = this.querySelector(".c-resize-handle");
        if (!handle || document.activeElement !== handle) return;
        const vertical = this.classList.contains("c-resizable--vertical");
        const cur = parseFloat(this.getAttribute("value")) || 50;
        if (e.key === "Home") { e.preventDefault(); applySplit(50); this._splitValue = null; this.setAttribute("value", "50"); const r = this.getBoundingClientRect(); this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { value: 50, width: Math.round(r.width), height: Math.round(r.height) } })); return; }
        // R34-99: in a horizontal RTL resizable the arrow keys follow the logical direction.
        const rtl = (this.ownerDocument.defaultView ? this.ownerDocument.defaultView.getComputedStyle(this).direction : "ltr") === "rtl";
        const leftKey = rtl && !vertical ? "ArrowRight" : "ArrowLeft";
        const rightKey = rtl && !vertical ? "ArrowLeft" : "ArrowRight";
        if (e.key === leftKey || e.key === "ArrowDown") { e.preventDefault(); applySplit(Math.max(10, cur - 5)); this._splitValue = null; this.setAttribute("value", String(Math.max(10, cur - 5))); }
        else if (e.key === rightKey || e.key === "ArrowUp") { e.preventDefault(); applySplit(Math.min(90, cur + 5)); this._splitValue = null; this.setAttribute("value", String(Math.min(90, cur + 5))); }
        const r = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { width: Math.round(r.width), height: Math.round(r.height) } }));
      });
    }
  }
  define("contour-resizable", ContourResizable);
// R31-96: the ONE split primitive. `contour-split-view` is a generic two-pane
// resizer; `contour-split-map` (map before/after) and `contour-comparison`
// (chart A/B) are specialized compositions of it, not separate primitives. A
// new split need must extend this, not add a fourth.
// U-30: named slots — an authored child with `slot="left"` / `slot="right"` is
// projected into the matching pane, so a host supplies content without touching
// private pane classes. Pane content is sized to fill its pane (width/height
// 100%) and clipped, so a nested map or canvas never overflows the split.
class ContourSplitView extends ContourBase {
    static get observed() { return ["direction", "value", "left-label", "right-label"]; }
    static get properties() { return { direction: { attribute: "direction" }, value: { attribute: "value" }, "left-label": { attribute: "left-label" }, "right-label": { attribute: "right-label" } }; }
    render() {
      this.classList.add("c-split-view");
      this.setAttribute("role", "region");
      const vertical = this.getAttribute("direction") === "vertical";
      if (vertical) {
        this.classList.add("c-split-view--vertical");
        this.classList.remove("c-split-view--horizontal");
      } else {
        this.classList.add("c-split-view--horizontal");
        this.classList.remove("c-split-view--vertical");
      }
      if (this.getAttribute("left-label")) this.setAttribute("aria-label", this.getAttribute("left-label"));
      if (!this.querySelector(".c-split-view__pane")) {
        const p1 = document.createElement("div");
        p1.className = "c-split-view__pane c-split-view__pane--left"; p1.setAttribute("part", "pane-left");
        p1.setAttribute("role", "region");
        if (this.getAttribute("left-label")) p1.setAttribute("aria-label", this.getAttribute("left-label"));
        const divider = document.createElement("div");
        divider.className = "c-split-view__divider"; divider.setAttribute("part", "divider");
        divider.setAttribute("tabindex", "0");
        divider.setAttribute("role", "separator");
        divider.setAttribute("aria-valuenow", this.getAttribute("value") || "50");
        divider.setAttribute("aria-valuemin", "10");
        divider.setAttribute("aria-valuemax", "90");
        divider.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
        divider.setAttribute("aria-label", labelText(this, "split-divider", "Split divider"));
        const p2 = document.createElement("div");
        p2.className = "c-split-view__pane c-split-view__pane--right"; p2.setAttribute("part", "pane-right");
        p2.setAttribute("role", "region");
        if (this.getAttribute("right-label")) p2.setAttribute("aria-label", this.getAttribute("right-label"));
        this.appendChild(p1);
        this.appendChild(divider);
        this.appendChild(p2);
      }
// U-30: project authored named-slot children into their pane.
      const slotLeftPane = this.querySelector(".c-split-view__pane--left");
      const slotRightPane = this.querySelector(".c-split-view__pane--right");
      if (slotLeftPane) Array.from(this.querySelectorAll(':scope > [slot="left"]')).forEach((n) => { if (n.parentNode !== slotLeftPane) slotLeftPane.appendChild(n); });
      if (slotRightPane) Array.from(this.querySelectorAll(':scope > [slot="right"]')).forEach((n) => { if (n.parentNode !== slotRightPane) slotRightPane.appendChild(n); });
// Divider created independently of pane guard; author panes still need it.
      if (!this.querySelector(".c-split-view__divider")) {
        const divider = document.createElement("div");
        divider.className = "c-split-view__divider"; divider.setAttribute("part", "divider");
        divider.setAttribute("tabindex", "0");
        divider.setAttribute("role", "separator");
        divider.setAttribute("aria-valuenow", this.getAttribute("value") || "50");
        divider.setAttribute("aria-valuemin", "10");
        divider.setAttribute("aria-valuemax", "90");
        divider.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
        divider.setAttribute("aria-label", labelText(this, "split-divider", "Split divider"));
        this.appendChild(divider);
      }
      const v = this.getAttribute("value") || "50";
      const p1 = this.querySelector(".c-split-view__pane--left");
      if (p1) p1.style.flex = `0 0 ${v}%`;
      const divider = this.querySelector(".c-split-view__divider");
      if (divider) {
        divider.setAttribute("aria-valuenow", v);
        divider.setAttribute("aria-valuemin", "10");
        divider.setAttribute("aria-valuemax", "90");
        divider.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
      }
    }
    enhance() {
      if (this._wiredSplitView) return;
      this._wiredSplitView = true;
// R31-114: the stylesheet stacks a horizontal split below 40rem. A media query
// cannot restyle its own container, so the class still says what the author
// asked for while the rendered axis says what the reader got — the drag maths
// and the separator's announced orientation follow the second.
      const isColumn = () => getComputedStyle(this).flexDirection === "column";
      const syncAxis = () => {
        const d = this.querySelector(".c-split-view__divider");
        if (d) d.setAttribute("aria-orientation", isColumn() ? "horizontal" : "vertical");
      };
      syncAxis();
      if (typeof ResizeObserver === "function") {
        const ro = new ResizeObserver(syncAxis);
        ro.observe(this);
        onDispose(this, () => ro.disconnect());
      }
      const setSplit = (clientX, clientY) => {
        const rect = this.getBoundingClientRect();
        const vertical = isColumn();
        const span = vertical ? rect.height : rect.width;
        const pos = vertical ? clientY - rect.top : clientX - rect.left;
        const frac = span > 0 ? Math.min(0.9, Math.max(0.1, pos / span)) : 0.5;
        const pct = Math.round(frac * 100);
        const p1 = this.querySelector(".c-split-view__pane--left");
        if (p1) p1.style.flex = `0 0 ${pct}%`;
        const divider = this.querySelector(".c-split-view__divider");
        if (divider) divider.setAttribute("aria-valuenow", String(pct));
        this.setAttribute("value", String(pct));
      };
      this.addEventListener("pointerdown", (e) => {
        const divider = this.querySelector(".c-split-view__divider");
        if (!divider || e.target !== divider) return;
        this._resizing = true;
        divider.classList.add("c-split-view__divider--dragging");
        if (divider.setPointerCapture) { try { divider.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
        e.preventDefault();
      });
      this.addEventListener("pointermove", (e) => {
        if (!this._resizing) return;
        setSplit(e.clientX, e.clientY);
      });
      const stopResize = (e) => {
        if (!this._resizing) return;
        this._resizing = false;
        const divider = this.querySelector(".c-split-view__divider");
        if (divider) {
          divider.classList.remove("c-split-view__divider--dragging");
          if (divider.hasPointerCapture && divider.hasPointerCapture(e.pointerId)) {
            try { divider.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          }
        }
        const r = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:split-change", { bubbles: true, composed: true, detail: { value: this.getAttribute("value"), width: Math.round(r.width), height: Math.round(r.height) } }));
      };
      this.addEventListener("pointerup", stopResize);
      this.addEventListener("pointercancel", stopResize);
      this.addEventListener("keydown", (e) => {
        const divider = this.querySelector(".c-split-view__divider");
        if (!divider || document.activeElement !== divider) return;
        const cur = parseFloat(this.getAttribute("value")) || 50;
        // R34-09: in a horizontal RTL split the panes are mirrored, so the arrow
        // keys follow the LOGICAL direction — ArrowLeft grows the start pane.
        const rtl = (this.ownerDocument.defaultView ? this.ownerDocument.defaultView.getComputedStyle(this).direction : "ltr") === "rtl";
        const horiz = !this.classList.contains("c-split-view--vertical");
        const leftKey = rtl && horiz ? "ArrowRight" : "ArrowLeft";
        const rightKey = rtl && horiz ? "ArrowLeft" : "ArrowRight";
        if (e.key === leftKey || e.key === "ArrowDown") { e.preventDefault(); const nv = Math.max(10, cur - 5); const p1 = this.querySelector(".c-split-view__pane--left"); if (p1) p1.style.flex = `0 0 ${nv}%`; this.setAttribute("value", String(nv)); const d = this.querySelector(".c-split-view__divider"); if (d) d.setAttribute("aria-valuenow", String(nv)); }
        else if (e.key === rightKey || e.key === "ArrowUp") { e.preventDefault(); const nv = Math.min(90, cur + 5); const p1 = this.querySelector(".c-split-view__pane--left"); if (p1) p1.style.flex = `0 0 ${nv}%`; this.setAttribute("value", String(nv)); const d = this.querySelector(".c-split-view__divider"); if (d) d.setAttribute("aria-valuenow", String(nv)); }
        const r = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:split-change", { bubbles: true, composed: true, detail: { value: this.getAttribute("value"), width: Math.round(r.width), height: Math.round(r.height) } }));
      });
    }
  }
  define("contour-split-view", ContourSplitView);
class ContourTableWrap extends ContourBase {
    static get observed() { return []; }
    static get properties() { return {}; }
    render() {
      this.classList.add("c-table-wrap");
      // R36-050: the wrap is a horizontal scroller; name it and make it
      // keyboard-focusable (same treatment as the data-table wrap, R24-04).
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "table-data", "Table data"));
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      Array.from(this.childNodes).forEach((n) => { if (n.nodeType === Node.TEXT_NODE) n.remove(); else if (n.nodeType === Node.ELEMENT_NODE && n.tagName === "SPAN") n.remove(); });
// Author supplies the <table>; component doesn't invent one (old code rendered A/B/1/2).
    }
  }
  define("contour-table-wrap", ContourTableWrap);
class ContourScrollArea extends ContourBase {
    static get observed() { return ["title"]; }
    static get properties() { return { title: { attribute: "title" } }; }
    render() {
      this.classList.add("c-scroll-area");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-scroll-area__title", () => { const el = document.createElement("div"); el.className = "c-scroll-area__title"; return el; });
        t.textContent = title;
      }
    }
  }
  define("contour-scroll-area", ContourScrollArea);
class ContourBtn extends ContourBase {
    static get observed() { return ["variant", "size", "color", "label", "disabled", "href", "loading", "title"]; }
    static get properties() { return { variant: { attribute: "variant" }, size: { attribute: "size" }, color: { attribute: "color" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean } }; }
    render() {
      this.classList.add("c-btn");
          // keep authored variant classes; add attribute-driven ones on top.
      for (const attr of ["variant", "size", "color"]) {
        const val = this.getAttribute(attr);
        if (val) this.classList.add("c-btn--" + val);
      }
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (this.hasAttribute("disabled")) {
        this.setAttribute("aria-disabled", "true");
        this.setAttribute("tabindex", "-1");
      } else {
        this.removeAttribute("aria-disabled");
        if (!this.hasAttribute("tabindex") || this.getAttribute("tabindex") === "-1") this.setAttribute("tabindex", "0");
      }
      // Name icon-only buttons from label/title when there is no text content.
      const label = this.getAttribute("label") || this.getAttribute("title");
      if (label && !this.hasChildNodes()) this.textContent = label;
      if (label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
      // Loading state: expose data-loading + aria-busy so the spinner CSS and
      // assistive technology both reflect the busy state.
      if (this.hasAttribute("loading")) {
        this.setAttribute("data-loading", "true");
        this.setAttribute("aria-busy", "true");
      } else {
        this.removeAttribute("data-loading");
        this.removeAttribute("aria-busy");
      }
    }
    enhance() {
      if (this._wiredBtn) return;
      this._wiredBtn = true;
          // disabled guard: no activation on click/keydown; capture-phase.
      const isDisabled = () => this.hasAttribute("disabled") || this.getAttribute("aria-disabled") === "true";
      this.addEventListener("click", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      // optional href mode — sanitize via safeHref and navigate on
      // click/Enter (guard above keeps disabled buttons from navigating).
      this.addEventListener("click", (e) => {
        if (isDisabled()) return;
        const href = safeHref(this.getAttribute("href"));
        if (href && href !== "#") location.href = href;
      });
      this.addEventListener("keydown", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.click(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); }
      });
    }
  }
  define("contour-btn", ContourBtn);
