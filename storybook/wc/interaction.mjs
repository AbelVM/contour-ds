import { ContourBase, define, onDispose , flagOn, warnBadJson, safeHref } from './core.mjs';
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
      // R24-05: disabled activation guard. A disabled pressable must not
      // activate on click or keydown. Capture-phase so the guard fires before
      // any inner handler.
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
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Resize handle");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      if (!this.hasAttribute("aria-orientation")) this.setAttribute("aria-orientation", "horizontal");
    }
    enhance() {
      if (this._wiredResizeHandle) return;
      this._wiredResizeHandle = true;
      // Keyboard alternative for pointer resize: arrow keys nudge the split
      // value by 5%, Home/End jump to min/max. Dispatches contour:resize so a
      // host (c-resizable, c-split-view) can apply the change.
      this.addEventListener("keydown", (e) => {
        // R24-84: Home/End must send a finite delta (±Infinity serialises to
        // null across an event boundary and corrupts the resize detail).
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
      // R24-62: shortcut-list rows are role-less; expose listitem so a
      // role="list" container's children resolve validly (list > listitem).
      if (!this.hasAttribute("role")) this.setAttribute("role", "listitem");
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
      // R24-65: capture the opener, then move focus into the overlay's first
      // focusable element instead of leaving it on <body>.
      this._opener = document.activeElement;
      this.setAttribute("open", "");
      this.removeAttribute("hidden");
      modalContain(this, true);
      this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
      const first = this.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
      if (first) first.focus();
    }
    hide() {
      this.removeAttribute("open");
      this.setAttribute("hidden", "");
      modalContain(this, false);
      this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
      // R24-65: restore focus to the element that opened the overlay.
      if (this._opener && typeof this._opener.focus === "function") this._opener.focus();
      this._opener = null;
    }
    toggle() { if (this.hasAttribute("open")) this.hide(); else this.show(); }
    enhance() {
      if (this._wiredShortcutOverlay) return;
      this._wiredShortcutOverlay = true;
      // The global "?" (Shift+/) toggle is OPT-IN through `keybind` (R26-74):
      // a component that captures a page-wide key by default hijacks the
      // reader's keyboard — a specimen on a documentation page stole "?" from
      // the page's own overlay handler. Absent means off; a bare `keybind`
      // means on; `keybind="false"` means off (flagOn). The attribute is
      // re-read per event, so changing it takes effect without re-wiring.
      // Escape closes while open regardless: that is the dialog's own modal
      // behaviour, guarded by `open`, not a capture of the page's keys.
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
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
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
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (this.hasAttribute("disabled")) {
        this.setAttribute("aria-disabled", "true");
        this.setAttribute("tabindex", "-1");
      } else {
        this.removeAttribute("aria-disabled");
        if (!this.hasAttribute("tabindex") || this.getAttribute("tabindex") === "-1") this.setAttribute("tabindex", "0");
      }
      const label = this.getAttribute("label");
      if (label && !this.hasChildNodes()) this.textContent = label;
      if (label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
    }
    enhance() {
      if (this._wiredRowAction) return;
      this._wiredRowAction = true;
      // R24-05: disabled activation guard (same pattern as c-btn).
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
    static get observed() { return ["options", "selected", "label", "value"]; }
    static get properties() { return { options: { attribute: "options" }, selected: { attribute: "selected" }, label: { attribute: "label" }, value: { attribute: "value" } }; }
    render() {
      this.classList.add("c-segmented");
      const options = this.getAttribute("options");
      if (options) {
        let parsed = null;
        try { parsed = JSON.parse(options); } catch (e) { parsed = null; }
        if (Array.isArray(parsed)) {
          // Drop previously generated buttons.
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
    // The value a drop partner receives: the authored `value` attribute, else
    // the `label`, else the element's own text. One shape, so a consumer's
    // contour:drop handler sees the same detail a contour:dragstart carried.
    // `label` and `value` are shared-list attributes (they are not overridden
    // here), so the inherited full shared list stays the observed contract.
    _dragValue() {
      return this.getAttribute("value") || this.getAttribute("label") || (this.textContent || "").trim() || "draggable";
    }
    enhance() {
      if (this._wiredDraggable) return;
      this._wiredDraggable = true;
      // Native drag-and-drop (BY-26). The platform owns the drag gesture; the
      // component owns the payload and the visual state. dragstart writes
      // text/plain (the portable payload nearly every drop partner can read),
      // marks the item with the shipped .c-draggable--dragging state, and
      // announces contour:dragstart so a dashboard can react before the drop.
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
      // Keyboard alternative: HTML5 DnD has no keyboard story, so the focused
      // draggable offers ArrowUp/ArrowDown as a move action the consumer
      // handles exactly like a drop (the accessible reorder pattern). It rides
      // the same event vocabulary — contour:move {direction} — and never fakes
      // a drag it cannot perform.
      this.addEventListener("keydown", (e) => {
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
      // A focusable separator is a range widget: a value without a range is an
      // incomplete one, and some AT expose it as an unlabelled slider.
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
      // R27-04: render the grip. The handle used to set ARIA only and paint
      // nothing — an invisible tab stop. The glyph is the signifier; the
      // .c-drag-handle base rule gives it size, cursor and a focus ring.
      const grip = this.ensure(".c-drag-handle__grip", () => {
        const s = document.createElement("span");
        s.className = "c-drag-handle__grip";
        s.setAttribute("aria-hidden", "true");
        s.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-drag" /></svg>';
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
        // Home/End are absolute moves. A delta of ±Infinity serialises to null
        // the moment it crosses an event boundary, so send the finite distance
        // from the current value to the end it names.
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
      // Visibility is a state, not a constant: the indicator is shown while a
      // drag is over a drop target, so it is only visible when `open` is set.
      // The old code stamped --visible on every render, so it was always on.
      this.classList.toggle("c-drop-indicator--visible", this.hasAttribute("open"));
      if (!this.hasAttribute("role")) this.setAttribute("role", "presentation");
      // A presentation role is purely decorative: strip any accessible name
      // so axe does not flag aria-label/aria-labelledby as prohibited.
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
        t.textContent = label;
      }
    }
    enhance() {
      if (this._wiredDropZone) return;
      this._wiredDropZone = true;
      // Native drop target (BY-26), delegated on the host (rule 12). dragover
      // is where the platform asks "may it land here?": a text/plain payload
      // is allowed (preventDefault + the shipped --active state), anything
      // else is refused (--reject, no preventDefault so the drop never lands).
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
      // The keyboard path lives on the draggable (contour:move, BY-26):
      // HTML5 DnD has no keyboard story, and a target that only receives a
      // pointer gesture does not get a focus role it cannot act on alone.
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
        // Structural panes only: the author fills them. The old code wrote
        // "Pane A"/"Pane B" into a shipped component.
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
      if (v) {
        const p1 = this.querySelector(".c-resizable__pane");
        if (p1) p1.style.flex = `0 0 ${v}%`;
      }
    }
    enhance() {
      if (this._wiredResizable) return;
      this._wiredResizable = true;
      // Pointer resize (BY-27): the handle is generated on every render, so
      // the listeners are delegated on the host and re-query per event (rule
      // 12). Dragging sets the first pane's flex-basis; the second pane's
      // `flex: 1 1 0` takes the rest, so the split is the drag's own number.
      // One split writer for pointer and keyboard (F-FC12): both paths set the
      // first pane's flex-basis and mirror the percentage onto the host, so a
      // keyboard resize lands on exactly the same state a drag leaves behind.
      const applySplit = (pct) => {
        const p1 = this.querySelector(".c-resizable__pane");
        if (p1) p1.style.flex = `0 0 ${pct}%`;
        this._splitValue = String(pct);
        // R24-21: sync ARIA on the handle so screen readers announce the
        // split position. The handle is the separator; the host is the group.
        const handle = this.querySelector(".c-resize-handle");
        if (handle) {
          const vertical = this.classList.contains("c-resizable--vertical");
          handle.setAttribute("role", "separator");
          handle.setAttribute("aria-valuenow", String(pct));
          handle.setAttribute("aria-valuemin", "10");
          handle.setAttribute("aria-valuemax", "90");
          handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
          handle.setAttribute("aria-label", "Resize panels");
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
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); applySplit(Math.max(10, cur - 5)); this._splitValue = null; this.setAttribute("value", String(Math.max(10, cur - 5))); }
        else if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); applySplit(Math.min(90, cur + 5)); this._splitValue = null; this.setAttribute("value", String(Math.min(90, cur + 5))); }
        const r = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { width: Math.round(r.width), height: Math.round(r.height) } }));
      });
    }
  }
  define("contour-resizable", ContourResizable);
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
        p1.className = "c-split-view__pane c-split-view__pane--left";
        p1.setAttribute("role", "region");
        if (this.getAttribute("left-label")) p1.setAttribute("aria-label", this.getAttribute("left-label"));
        const divider = document.createElement("div");
        divider.className = "c-split-view__divider";
        divider.setAttribute("tabindex", "0");
        divider.setAttribute("role", "separator");
        divider.setAttribute("aria-valuenow", this.getAttribute("value") || "50");
        divider.setAttribute("aria-valuemin", "10");
        divider.setAttribute("aria-valuemax", "90");
        divider.setAttribute("aria-orientation", vertical ? "vertical" : "horizontal");
        divider.setAttribute("aria-label", "Split divider");
        const p2 = document.createElement("div");
        p2.className = "c-split-view__pane c-split-view__pane--right";
        p2.setAttribute("role", "region");
        if (this.getAttribute("right-label")) p2.setAttribute("aria-label", this.getAttribute("right-label"));
        this.appendChild(p1);
        this.appendChild(divider);
        this.appendChild(p2);
      }
      // The divider is the control surface: an author who supplies their own
      // panes still needs it, so create it independently of the pane guard.
      if (!this.querySelector(".c-split-view__divider")) {
        const divider = document.createElement("div");
        divider.className = "c-split-view__divider";
        divider.setAttribute("tabindex", "0");
        divider.setAttribute("role", "separator");
        divider.setAttribute("aria-valuenow", this.getAttribute("value") || "50");
        divider.setAttribute("aria-valuemin", "10");
        divider.setAttribute("aria-valuemax", "90");
        divider.setAttribute("aria-orientation", vertical ? "vertical" : "horizontal");
        divider.setAttribute("aria-label", "Split divider");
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
        divider.setAttribute("aria-orientation", vertical ? "vertical" : "horizontal");
      }
    }
    enhance() {
      if (this._wiredSplitView) return;
      this._wiredSplitView = true;
      const setSplit = (clientX, clientY) => {
        const rect = this.getBoundingClientRect();
        const vertical = this.classList.contains("c-split-view--vertical");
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
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); const nv = Math.max(10, cur - 5); const p1 = this.querySelector(".c-split-view__pane--left"); if (p1) p1.style.flex = `0 0 ${nv}%`; this.setAttribute("value", String(nv)); const d = this.querySelector(".c-split-view__divider"); if (d) d.setAttribute("aria-valuenow", String(nv)); }
        else if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); const nv = Math.min(90, cur + 5); const p1 = this.querySelector(".c-split-view__pane--left"); if (p1) p1.style.flex = `0 0 ${nv}%`; this.setAttribute("value", String(nv)); const d = this.querySelector(".c-split-view__divider"); if (d) d.setAttribute("aria-valuenow", String(nv)); }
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
      Array.from(this.childNodes).forEach((n) => { if (n.nodeType === Node.TEXT_NODE) n.remove(); else if (n.nodeType === Node.ELEMENT_NODE && n.tagName === "SPAN") n.remove(); });
      // A shipped component must not invent a table: the author supplies the
      // <table>. The old code rendered an A/B/1/2 grid when empty.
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
      // R24-68: do not strip authored variant classes (e.g. c-btn--ghost);
      // only add the attribute-driven ones on top so authored modifiers survive
      // re-render.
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
      // R24-05: disabled activation guard. A disabled button must not
      // activate on click or keydown. Capture-phase so the guard fires
      // before any inner handler.
      const isDisabled = () => this.hasAttribute("disabled") || this.getAttribute("aria-disabled") === "true";
      this.addEventListener("click", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      // R24-68: optional href mode — sanitize via safeHref and navigate on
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
