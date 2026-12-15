import { ContourBase, define, navKey, safeColor, warnBadJson, labelText } from './core.mjs';

/**
 * Responsive Content: web component wrapper.
 * Attributes: `breakpoint`.
 */
class ContourResponsiveContent extends ContourBase {
    static get observed() { return ["breakpoint"]; }
    static get properties() { return { breakpoint: { attribute: "breakpoint" } }; }
    render() {
      this.classList.add("c-responsive-content");
      const bp = this.getAttribute("breakpoint") || "md";
      this.dataset.breakpoint = bp;
    }
  }
  define("contour-responsive-content", ContourResponsiveContent);
/**
 * Palette Editor: web component wrapper.
 * Attributes: `colors`.
 */
class ContourPaletteEditor extends ContourBase {
    static get observed() { return ["colors"]; }
    static get properties() { return { colors: { attribute: "colors" } }; }
    _palette() {
      let parsed = [];
      try { const c = this.getAttribute("colors"); parsed = c ? JSON.parse(c) : []; } catch (e) { warnBadJson(this, "colors", e); }
      if (!Array.isArray(parsed)) parsed = [];
      return parsed.map((c) => typeof c === "string" ? { color: c, name: c } : { color: String(c.color || c.value || "#000000"), name: String(c.name || c.label || c.color || c.value || "color") });
    }
    _writePalette(entries) {
      // Colors attribute IS the serialization: every edit/add/remove writes it back, so re-render keeps user's work.
      this.setAttribute("colors", JSON.stringify(entries.map((e) => e.name === e.color ? e.color : { color: e.color, name: e.name })));
    }
    render() {
      this.classList.add("c-palette-editor");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "palette-editor", "Palette editor"));
      const entries = this._palette();
      Array.from(this.querySelectorAll(".c-palette-editor__swatch, .c-palette-editor__edit, .c-palette-editor__remove, .c-palette-editor__add, .c-palette-editor__contrast")).forEach((n) => n.remove());
      entries.forEach((entry, i) => {
        const sw = document.createElement("button");
        sw.className = "c-palette-editor__swatch c-swatch" + (this._paletteSelected === i ? " is-selected" : "");
        sw.type = "button";
        sw.style.background = safeColor(entry.color);
        sw.dataset.color = entry.color;
        sw.dataset.index = String(i);
        sw.setAttribute("aria-label", entry.name);
        sw.setAttribute("aria-pressed", String(this._paletteSelected === i));
        this.appendChild(sw);
        // Native color input is the edit surface — platform's picker, not reinvented.
        const edit = document.createElement("input");
        edit.type = "color";
        edit.className = "c-palette-editor__edit";
        edit.value = /^#[0-9a-f]{6}$/i.test(entry.color) ? entry.color : "#000000";
        edit.dataset.index = String(i);
        edit.setAttribute("aria-label", labelText(this, "edit", "Edit") + " " + entry.name);
        this.appendChild(edit);
        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "c-palette-editor__remove";
        rm.dataset.index = String(i);
        rm.setAttribute("aria-label", labelText(this, "remove", "Remove") + " " + entry.name);
        rm.textContent = "×";
        this.appendChild(rm);
      });
      const add = document.createElement("button");
      add.type = "button";
      add.className = "c-palette-editor__add";
      add.setAttribute("aria-label", labelText(this, "add-color", "Add color"));
      add.textContent = "+";
      this.appendChild(add);
      // Contrast feedback for selected color: ratio against white/black, whether better meets AA.
      const sel = entries[this._paletteSelected];
      if (sel) {
        const lum = (hex) => {
          const m = /^#([0-9a-f]{6})$/i.exec(hex);
          if (!m) return null;
          const n = parseInt(m[1], 16);
          const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
          return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
        };
        const l = lum(sel.color);
        const out = document.createElement("span");
        out.className = "c-palette-editor__contrast";
        if (l === null) {
          out.textContent = sel.color;
        } else {
          const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          const onWhite = ratio(l, 1), onBlack = ratio(l, 0);
          const best = Math.max(onWhite, onBlack);
          out.textContent = sel.name + ": " + onWhite.toFixed(1) + ":1 on white, " + onBlack.toFixed(1) + ":1 on black — " + (best >= 4.5 ? "AA" : "below AA");
        }
        this.appendChild(out);
      }
    }
    enhance() {
      if (this._wiredPaletteEditor) return;
      this._wiredPaletteEditor = true;
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        const sw = t.closest(".c-palette-editor__swatch");
        if (sw && this.contains(sw)) {
          this._paletteSelected = Number(sw.dataset.index);
          this.requestRender();
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { color: sw.dataset.color } }));
          return;
        }
        const rm = t.closest(".c-palette-editor__remove");
        if (rm && this.contains(rm)) {
          const entries = this._palette();
          const i = Number(rm.dataset.index);
          const [gone] = entries.splice(i, 1);
          if (this._paletteSelected >= entries.length) this._paletteSelected = entries.length - 1;
          this._writePalette(entries);
          this.dispatchEvent(new CustomEvent("contour:remove", { bubbles: true, composed: true, detail: { value: gone ? gone.color : "" } }));
          return;
        }
        if (t.closest(".c-palette-editor__add")) {
          const entries = this._palette();
          const next = "#888888";
          entries.push({ color: next, name: next });
          this._paletteSelected = entries.length - 1;
          this._writePalette(entries);
          this.dispatchEvent(new CustomEvent("contour:add", { bubbles: true, composed: true, detail: { value: next } }));
        }
      });
      this.addEventListener("change", (e) => {
        const edit = e.target && e.target.closest ? e.target.closest(".c-palette-editor__edit") : null;
        if (!edit || !this.contains(edit)) return;
        const entries = this._palette();
        const i = Number(edit.dataset.index);
        if (!entries[i]) return;
        entries[i].color = edit.value;
        if (entries[i].name === entries[i].color || /^#[0-9a-f]{6}$/i.test(entries[i].name)) entries[i].name = edit.value;
        this._writePalette(entries);
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { color: edit.value, values: entries.map((en) => en.color) } }));
      });
      this.addEventListener("keydown", (e) => {
        const swatches = Array.from(this.querySelectorAll(".c-palette-editor__swatch"));
        if (!swatches.includes(e.target)) return;
        navKey(e, swatches, { wrap: true, enter: true, onKey: (k, idx, item) => { if (k === "Enter" || k === " ") item.click(); } });
      });
    }
  }
  define("contour-palette-editor", ContourPaletteEditor);

/**
 * Date Range: two native date (or datetime-local with `time`) inputs with a
 * shared label. Attributes: `start`, `end`, `label`, `time`, `min`, `max`,
 * `locale`, `name`, `required`, `disabled`. Form associated (R20 T-16): the
 * host submits the two dates as repeated entries under its name, reports
 * required/inverted validity, and resets to the authored defaults. The
 * inputs are distinctly named for assistive tech and cross-constrained
 * (end.min = start, start.max = end); a committed change writes start/end
 * back. The native pickers supply the calendar; timezone is the consumer's
 * (the values are local ISO strings, date-only unless `time`).
 */
class ContourDateRange extends ContourBase {
  static get observed() { return ["start", "end", "label", "time", "min", "max", "locale", "name", "required", "disabled"]; }
  static get properties() { return { start: { attribute: "start" }, end: { attribute: "end" }, label: { attribute: "label" }, time: { attribute: "time", type: Boolean }, min: { attribute: "min" }, max: { attribute: "max" }, locale: { attribute: "locale" }, name: { attribute: "name" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean } }; }
  static get formAssociated() { return true; }
    render() {
      this.classList.add("c-date-range");
      // Authored defaults captured before commit reflects into them.
      if (this._dateRangeDefaultStart === undefined) {
        this._dateRangeDefaultStart = this.getAttribute("start");
        this._dateRangeDefaultEnd = this.getAttribute("end");
      }
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", this.getAttribute("label") || "Date range");
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-date-range__label", () => { const el = document.createElement("span"); el.className = "c-date-range__label"; return el; });
        l.textContent = label;
      }
      const start = this.ensure(".c-date-range__start", () => { const el = document.createElement("input"); el.className = "c-input c-date-range__start"; return el; });
      start.type = this.hasAttribute("time") ? "datetime-local" : "date";
      start.value = this.getAttribute("start") || "";
      // Distinct names: both inputs had identical aria-label, so screen reader couldn't tell start from end.
      start.setAttribute("aria-label", label ? label + " — start" : "Start date");
      const end = this.ensure(".c-date-range__end", () => { const el = document.createElement("input"); el.className = "c-input c-date-range__end"; return el; });
      end.type = start.type;
      end.value = this.getAttribute("end") || "";
      end.setAttribute("aria-label", label ? label + " — end" : "End date");
      const min = this.getAttribute("min");
      const max = this.getAttribute("max");
      [start, end].forEach((input) => {
        if (min) input.min = min; else input.removeAttribute("min");
        if (max) input.max = max; else input.removeAttribute("max");
        if (this.getAttribute("locale")) input.lang = this.getAttribute("locale");
        if (this.hasAttribute("disabled")) input.setAttribute("disabled", ""); else input.removeAttribute("disabled");
      });
      // Cross-constraint: picker cannot offer inverted range.
      if (start.value) end.min = min && min > start.value ? min : start.value;
      if (end.value) start.max = max && max < end.value ? max : end.value;
      if (this.hasAttribute("required")) this.setAttribute("aria-required", "true"); else this.removeAttribute("aria-required");
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredDateRange) return;
      this._wiredDateRange = true;
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && (t.classList.contains("c-date-range__start") || t.classList.contains("c-date-range__end"))) {
          const s = this.querySelector(".c-date-range__start");
          const en = this.querySelector(".c-date-range__end");
          // Commit writes back; re-render re-applies values and refreshes cross-constraint.
          this.batch(() => {
            if (s) this.setAttribute("start", s.value);
            if (en) this.setAttribute("end", en.value);
          });
          this._syncFormValue();
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { start: s?.value, end: en?.value } }));
        }
      });
    }
    _syncFormValue() {
      if (!this._internals) return;
      const start = this.querySelector(".c-date-range__start")?.value || "";
      const end = this.querySelector(".c-date-range__end")?.value || "";
      const name = this.getAttribute("name");
      if (name && (start || end)) {
        const fd = new FormData();
        if (start) fd.append(name, start);
        if (end) fd.append(name, end);
        this._setFormValue(fd);
      } else {
        this._setFormValue(null);
      }
      const missing = this.hasAttribute("required") && (!start || !end);
      const inverted = !!(start && end && start > end);
      if (missing) this._setValidity({ valueMissing: true }, "Both dates are required.");
      else if (inverted) this._setValidity({ customError: true }, "Start must be on or before end.");
      else this._setValidity({});
      this._setCustomState("data-invalid", missing || inverted);
      for (const input of this.querySelectorAll("input")) input.setAttribute("aria-invalid", String(missing || inverted));
    }
    formResetCallback() {
      this._contourResetting = true;
      try {
        if (this._dateRangeDefaultStart === null) this.removeAttribute("start"); else this.setAttribute("start", this._dateRangeDefaultStart);
        if (this._dateRangeDefaultEnd === null) this.removeAttribute("end"); else this.setAttribute("end", this._dateRangeDefaultEnd);
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
    formStateRestoreCallback(state) {
      if (!this._internals || state == null) return;
      const values = state instanceof FormData ? Array.from(state.getAll(this.getAttribute("name"))).map(String) : String(state).split(",");
      this._contourResetting = true;
      try {
        this.setAttribute("start", values[0] || "");
        this.setAttribute("end", values[1] || "");
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
  define("contour-date-range", ContourDateRange);

/**
 * Shortcut: web component wrapper.
 * Attributes: `key`, `label`.
 */
class ContourShortcut extends ContourBase {
    static get observed() { return ["key", "label"]; }
    static get properties() { return { key: { attribute: "key" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-shortcut");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Keyboard shortcut");
      const key = this.getAttribute("key") || "";
      const label = this.getAttribute("label") || "";
      if (key) {
        const k = this.ensure(".c-shortcut__key", () => { const el = document.createElement("kbd"); el.className = "c-shortcut__key"; return el; });
        k.textContent = key;
      }
      if (label) {
        const l = this.ensure(".c-shortcut__label", () => { const el = document.createElement("span"); el.className = "c-shortcut__label"; return el; });
        l.textContent = label;
      }
    }
    enhance() {
      if (this._wiredShortcut) return;
      this._wiredShortcut = true;
      // Read key attribute PER EVENT: capturing at wire time left old combo firing after key change.
      // Arming unconditionally lets key added after upgrade work; empty/absent key never matches.
      const handler = (e) => {
        const key = this.getAttribute("key");
        if (key && e.key === key && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true }));
        }
      };
      this.listen(document, "keydown", handler);
    }
  }
  define("contour-shortcut", ContourShortcut);
