import { setHTML, ContourBase, define, contourId, onDispose, navKey, safeColor, safeHref, cssLength , warnBadJson, labelText, flagOn, formatValue, wcEmitOverlay } from './core.mjs';
import { wireRemovable, modalContain } from './behaviours.mjs';
import { parseArrayAttr, renderEmpty } from './states.mjs';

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
      document.addEventListener("keydown", handler);
      onDispose(this, () => document.removeEventListener("keydown", handler));
    }
  }
  define("contour-shortcut", ContourShortcut);
/**
 * Date Picker: web component wrapper.
 * Attributes: `value`, `range`, `range-start`, `range-end`, `label`, `disabled`, `error`, `help`, `time`, `min`, `max`, `locale`.
 */
class ContourDatePicker extends ContourBase {
  static get formAssociated() { return true; }
  static get observed() { return ["value", "range", "range-start", "range-end", "label", "disabled", "error", "help", "time", "min", "max", "locale", "required", "name"]; }
  static get properties() { return { value: { attribute: "value" }, range: { attribute: "range", type: Boolean }, rangeStart: { attribute: "range-start" }, rangeEnd: { attribute: "range-end" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, time: { attribute: "time", type: Boolean }, min: { attribute: "min" }, max: { attribute: "max" }, locale: { attribute: "locale" } }; }
    render() {
      this.classList.add("c-date-picker");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "date-picker", "Date picker"));
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-date-picker__label", () => { const el = document.createElement("label"); el.className = "c-date-picker__label"; return el; });
        l.textContent = label;
      }
      const input = this.keepNode(this.ensure(".c-date-picker__input", () => { const el = document.createElement("input"); el.className = "c-input c-date-picker__input"; return el; }));
      const range = this.hasAttribute("range");
      const type = this.hasAttribute("time") ? "datetime-local" : "date";
      const configure = (control, value, name) => {
        control.type = type;
        // Don't clobber typed value: only write when not focused and value differs. Old code set value on every render, reverting typed date.
        const next = value || "";
        if (document.activeElement !== control && control.value !== next) control.value = next;
        control.setAttribute("aria-label", name);
        if (this.hasAttribute("min")) control.min = this.getAttribute("min"); else control.removeAttribute("min");
        if (this.hasAttribute("max")) control.max = this.getAttribute("max"); else control.removeAttribute("max");
        if (this.hasAttribute("locale")) control.lang = this.getAttribute("locale"); else control.removeAttribute("lang");
        if (this.hasAttribute("disabled")) control.setAttribute("disabled", ""); else control.removeAttribute("disabled");
      };
      configure(input, range ? this.getAttribute("range-start") : this.getAttribute("value"), range ? "Start date" : (label || "Date"));
      let end = this.querySelector(".c-date-picker__end");
      if (range) {
        end = this.keepNode(end || document.createElement("input"));
        end.className = "c-input c-date-picker__input c-date-picker__end";
        configure(end, this.getAttribute("range-end"), "End date");
        if (end.parentNode !== this) this.appendChild(end);
      } else if (end) end.remove();
      // Clamp values to [min, max] so picker never holds out-of-range date native input would accept.
      const dpMin = this.getAttribute("min");
      const dpMax = this.getAttribute("max");
      const clampDp = (control) => {
        if (!dpMin && !dpMax) return;
        const v = control.value;
        if (!v) return;
        let next = v;
        if (dpMin && next < dpMin) next = dpMin;
        if (dpMax && next > dpMax) next = dpMax;
        if (next !== v && document.activeElement !== control) control.value = next;
      };
      clampDp(input);
      if (end) clampDp(end);
      if (this.hasAttribute("disabled")) this.classList.add("is-disabled"); else this.classList.remove("is-disabled");
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-date-picker__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-date-picker__message"; if (!msg.id) msg.id = contourId("c-date-picker-message"); this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-date-picker__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
      // Associate error/help with inputs; flag inverted range.
      let pickerInvalid = !!err;
      if (this.hasAttribute("range")) pickerInvalid = pickerInvalid || this._validateRange();
      const describedBy = msg ? msg.id : "";
      const applyMsg = (ctrl) => {
        if (pickerInvalid) ctrl.setAttribute("aria-invalid", "true"); else ctrl.removeAttribute("aria-invalid");
        if (describedBy) ctrl.setAttribute("aria-describedby", describedBy); else ctrl.removeAttribute("aria-describedby");
      };
      applyMsg(input);
      const endEl = this.querySelector(".c-date-picker__end");
      if (endEl) applyMsg(endEl);
      // Calendar affordance: toggle + month grid alongside native input.
      const toggle = this.keepNode(this.ensure(".c-date-picker__calendar-toggle", () => {
        const el = document.createElement("button");
        el.className = "c-btn c-btn--sm c-date-picker__calendar-toggle";
        el.type = "button";
        el.setAttribute("aria-label", labelText(this, "open-calendar", "Open calendar"));
        el.setAttribute("aria-expanded", "false");
        // SVG glyph, not an emoji: the platform draws emoji in its own font,
        // off the DS type ramp.
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#i-chevron-down");
        svg.appendChild(use);
        el.appendChild(svg);
        return el;
      }));
      let cal = this.querySelector(".c-date-picker__calendar");
      if (!cal) { cal = document.createElement("div"); cal.className = "c-date-picker__calendar"; cal.setAttribute("hidden", ""); cal.setAttribute("role", "dialog"); cal.setAttribute("aria-label", labelText(this, "calendar", "Calendar")); this.appendChild(cal); }
      this.keepNode(cal);
      // `required` observed; post-upgrade change re-renders. Re-sync validity so empty required picker reports invalid.
      if (this._internals) this._syncFormValue();
    }
    _renderCalendar() {
      const cal = this.querySelector(".c-date-picker__calendar");
      if (!cal) return;
      const input = this.querySelector(".c-date-picker__input");
      // R31-72: a date-only string parsed by `new Date()` is UTC midnight, which
      // renders the previous day west of Greenwich. Build the local calendar day.
      // R37-021: prefer Temporal.PlainDate when available (timezone-free).
      const hasTemporal = typeof Temporal !== "undefined" && !!Temporal.PlainDate;
      const localDate = (s) => {
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || "");
        if (m) {
          if (hasTemporal) return Temporal.PlainDate.from(`${m[1]}-${m[2]}-${m[3]}`);
          return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        }
        return hasTemporal ? Temporal.Now.plainDateISO() : new Date();
      };
      const base = (input && input.value) ? localDate(input.value) : (hasTemporal ? Temporal.Now.plainDateISO() : new Date());
      const baseYear = (typeof base.getFullYear === "function") ? base.getFullYear() : base.year;
      const baseMonth = (typeof base.getMonth === "function") ? base.getMonth() : (base.month - 1);
      const month = this._calMonth || new Date(baseYear, baseMonth, 1);
      this._calMonth = month;
      const y = month.getFullYear();
      const m = month.getMonth();
      const locale = this.getAttribute("locale") || undefined;
      const firstDow = this._datePickerFirstDayOfWeek(locale);
      const first = new Date(y, m, 1);
      const startDay = (first.getDay() - firstDow + 7) % 7;
      const daysInMonth = hasTemporal ? Temporal.PlainDate.from({ year: y, month: m + 1, day: 1 }).daysInMonth : new Date(y, m + 1, 0).getDate();
      setHTML(cal, "");
      const header = document.createElement("div");
      header.className = "c-date-picker__calendar-header";
      const prev = document.createElement("button"); prev.type = "button"; prev.className = "c-btn c-btn--sm c-btn--icon"; setHTML(prev, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-left" /></svg>'); prev.setAttribute("aria-label", labelText(this, "previous-month", "Previous month"));
      const title = document.createElement("span"); title.className = "c-date-picker__calendar-title"; title.textContent = month.toLocaleString(this.getAttribute("locale") || undefined, { month: "long", year: "numeric" });
      const next = document.createElement("button"); next.type = "button"; next.className = "c-btn c-btn--sm c-btn--icon"; setHTML(next, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>'); next.setAttribute("aria-label", labelText(this, "next-month", "Next month"));
      header.appendChild(prev); header.appendChild(title); header.appendChild(next);
      cal.appendChild(header);
      const grid = document.createElement("div");
      grid.className = "c-date-picker__calendar-grid";
      grid.setAttribute("role", "grid");
      // Grid rows use `display: contents`: visual 7-col layout untouched; a11y tree gets real row/gridcell structure.
      grid.setAttribute("aria-label", title.textContent);
      const rowEl = () => {
        const row = document.createElement("div");
        row.className = "c-date-picker__calendar-row";
        row.setAttribute("role", "row");
        grid.appendChild(row);
        return row;
      };
      let row = rowEl();
      let cells = 0;
      const push = (cell) => {
        if (cells === 7) { row = rowEl(); cells = 0; }
        row.appendChild(cell);
        cells++;
      };
      const weekdaysShort = ["Su","Mo","Tu","We","Th","Fr","Sa"];
      const weekdaysLong = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
      for (let i = 0; i < 7; i++) {
        const w = (firstDow + i) % 7;
        const h = document.createElement("div");
        h.className = "c-date-picker__calendar-weekday";
        h.setAttribute("role", "columnheader");
        const ref = new Date(2026, 0, w + 1);
        h.setAttribute("aria-label", ref.toLocaleDateString(locale, { weekday: "long" }) || weekdaysLong[w]);
        h.textContent = ref.toLocaleDateString(locale, { weekday: "short" }) || weekdaysShort[w];
        push(h);
      }
      for (let i = 0; i < startDay; i++) {
        const empty = document.createElement("div");
        empty.className = "c-date-picker__calendar-day c-date-picker__calendar-day--empty";
        empty.setAttribute("role", "gridcell");
        empty.setAttribute("aria-hidden", "true");
        push(empty);
      }
      const selected = input ? input.value : "";
      const inMonth = selected && selected.slice(0, 7) === `${y}-${String(m + 1).padStart(2, "0")}`;
      const stopDay = inMonth ? parseInt(selected.slice(8, 10), 10) || 1 : 1;
      const dpMin = this.getAttribute("min");
      const dpMax = this.getAttribute("max");
      for (let d = 1; d <= daysInMonth; d++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "c-date-picker__calendar-day";
        btn.textContent = String(d);
        btn.setAttribute("role", "gridcell");
        // One tab stop for month; arrows move within grid.
        btn.setAttribute("tabindex", d === stopDay ? "0" : "-1");
        // "12" is a number, not a date; cell's name says the whole date.
        btn.setAttribute("aria-label", new Date(y, m, d).toLocaleDateString(this.getAttribute("locale") || undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
        const iso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        if (selected && selected.startsWith(iso)) { btn.classList.add("is-selected"); btn.setAttribute("aria-selected", "true"); }
        // Days outside [min, max] disabled and never commit.
        const outOfRange = (dpMin && iso < dpMin) || (dpMax && iso > dpMax);
        btn.disabled = outOfRange;
        if (outOfRange) btn.setAttribute("aria-disabled", "true");
        btn.setAttribute("tabindex", outOfRange ? "-1" : (d === stopDay ? "0" : "-1"));
        if (outOfRange) {
          push(btn);
          continue;
        }
        btn.addEventListener("click", () => {
          if (!input) return;
          const range = this.hasAttribute("range");
          // R31-63: write the HOST value attribute, not only the inner input, so
          // `valueAttr` reflects the pick and a re-render restores it. The base
          // re-renders on the attribute write; _syncFormValue below reads the
          // rebuilt control, and the change event is emitted from the host.
          if (range) {
            const endInput = this.querySelector(".c-date-picker__end");
            const setStart = this._rangeStartNext !== false;
            if (setStart) { this.setAttribute("range-start", iso); this._rangeStartNext = false; }
            else if (endInput) { this.setAttribute("range-end", iso); this._rangeStartNext = true; }
          } else {
            this.setAttribute("value", iso);
          }
          cal.setAttribute("hidden", "");
          const tgl = this.querySelector(".c-date-picker__calendar-toggle");
          if (tgl) tgl.setAttribute("aria-expanded", "false");
          this._validateRange();
          if (this._internals) this._syncFormValue();
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: this.getAttribute("value") } }));
        });
        push(btn);
      }
      cal.appendChild(grid);
      prev.addEventListener("click", () => { this._calMonth = new Date(y, m - 1, 1); this._renderCalendar(); });
      next.addEventListener("click", () => { this._calMonth = new Date(y, m + 1, 1); this._renderCalendar(); });
      if (this._internals) this._syncFormValue();
    }
    _syncFormValue() {
      if (!this._internals) return;
      const start = this.querySelector(".c-date-picker__input");
      const end = this.querySelector(".c-date-picker__end");
      // A range picker submits both ends; a single picker submits its value.
      if (this.hasAttribute("range") && end) {
        const s = start ? start.value : "";
        const e = end.value || "";
        const name = this.getAttribute("name");
        if (name && (s || e)) {
          const fd = new FormData();
          if (s) fd.append(name, s);
          if (e) fd.append(name, e);
          this._setFormValue(fd);
        } else {
          this._setFormValue(null);
        }
      } else {
        this._setFormValue(start && start.value ? start.value : null);
      }
      this._syncValidity(this.hasAttribute("required") && !(start && start.value));
    }
    formResetCallback() {
      const apply = () => {
        const start = this.querySelector(".c-date-picker__input");
        const end = this.querySelector(".c-date-picker__end");
        if (start) start.value = this.getAttribute("range-start") || this.getAttribute("value") || "";
        if (end) end.value = this.getAttribute("range-end") || "";
        this._syncFormValue();
      };
      apply();
      // The platform reset clears the inner inputs after this callback; re-apply
      // on the next microtask so the authored range survives.
      if (typeof queueMicrotask === "function") queueMicrotask(apply);
    }
    // R24-81: first day of week respected from locale (Sunday vs Monday).
    _datePickerFirstDayOfWeek(locale) {
      const sundayStart = ["en-US","en-CA","en-PH","ja-JP","ko-KR","th-TH","ar-SA","he-IL"];
      return sundayStart.includes(String(locale || "").toLowerCase()) ? 0 : 1;
    }
    // R24-81: flag an inverted range (start > end) on both inputs, unless an
    // explicit error attribute already owns aria-invalid.
    _validateRange() {
      if (!this.hasAttribute("range")) return false;
      const start = this.querySelector(".c-date-picker__input");
      const end = this.querySelector(".c-date-picker__end");
      if (!start || !end) return false;
      const inverted = !!start.value && !!end.value && start.value > end.value;
      if (this.getAttribute("error")) return inverted;
      if (inverted) { start.setAttribute("aria-invalid", "true"); end.setAttribute("aria-invalid", "true"); }
      else { start.removeAttribute("aria-invalid"); end.removeAttribute("aria-invalid"); }
      return inverted;
    }
    enhance() {
      if (this._wiredDatePicker) return;
      this._wiredDatePicker = true;
      this._syncFormValue();
      this.addEventListener("change", () => { this._syncFormValue(); });
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList.contains("c-date-picker__input")) {
          const end = this.querySelector(".c-date-picker__end");
          const detail = end ? { start: this.querySelector(".c-date-picker__input").value, end: end.value } : { value: t.value };
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail }));
        }
      });
      const toggle = () => {
        const cal = this.querySelector(".c-date-picker__calendar");
        const btn = this.querySelector(".c-date-picker__calendar-toggle");
        if (!cal) return;
        const hidden = cal.hasAttribute("hidden");
        if (hidden) { cal.removeAttribute("hidden"); if (btn) btn.setAttribute("aria-expanded", "true"); this._renderCalendar(); }
        else { cal.setAttribute("hidden", ""); if (btn) btn.setAttribute("aria-expanded", "false"); }
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-date-picker__calendar-toggle") : null;
        if (btn && this.contains(btn)) { e.preventDefault(); toggle(); }
        // R24-52: outside-click closes the calendar.
        const cal = this.querySelector(".c-date-picker__calendar");
        if (cal && !cal.hasAttribute("hidden") && !cal.contains(e.target) && !btn) {
          cal.setAttribute("hidden", "");
          const toggleBtn = this.querySelector(".c-date-picker__calendar-toggle");
          if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
        }
      });
      // Grid keyboard: one tab stop, arrows move by day/week, Home/End reach month ends, PageUp/Down change month; delegated on the host since cells are rebuilt.
      this.addEventListener("keydown", (e) => {
        const cal = this.querySelector(".c-date-picker__calendar");
        if (!cal || cal.hasAttribute("hidden")) return;
        // R24-52: Escape closes the calendar and returns focus to the toggle.
        if (e.key === "Escape") {
          e.preventDefault();
          cal.setAttribute("hidden", "");
          const btn = this.querySelector(".c-date-picker__calendar-toggle");
          if (btn) { btn.setAttribute("aria-expanded", "false"); btn.focus(); }
          return;
        }
        const cells = Array.from(cal.querySelectorAll('[role="gridcell"]:not([aria-hidden="true"])'));
        const i = cells.indexOf(document.activeElement);
        if (i < 0) return;
        if (e.key === "PageUp" || e.key === "PageDown") {
          e.preventDefault();
          const btn = this.querySelector(e.key === "PageUp" ? ".c-date-picker__calendar-header button:first-child" : ".c-date-picker__calendar-header button:last-child");
          if (btn) btn.click();
          return;
        }
        const isDisabled = (c) => c.disabled === true || c.getAttribute("aria-disabled") === "true";
        let next = -1;
        let delta = 0;
        if (e.key === "ArrowRight") { next = i + 1; delta = 1; }
        else if (e.key === "ArrowLeft") { next = i - 1; delta = -1; }
        else if (e.key === "ArrowDown") { next = i + 7; delta = 7; }
        else if (e.key === "ArrowUp") { next = i - 7; delta = -7; }
        else if (e.key === "Home" || e.key === "End") {
          // R34-14: Home/End land on the first/last *enabled* cell, not a disabled one.
          e.preventDefault();
          if (e.key === "Home") next = cells.findIndex((c) => !isDisabled(c));
          else { for (let k = cells.length - 1; k >= 0; k--) { if (!isDisabled(cells[k])) { next = k; break; } } }
          if (next < 0) return;
          cells.forEach((cell, j) => cell.setAttribute("tabindex", j === next ? "0" : "-1"));
          cells[next].focus();
          return;
        } else return;
        e.preventDefault();
        // R34-14: arrow navigation skips disabled (out-of-range) cells in the move
        // direction instead of focusing a disabled button.
        while (next >= 0 && next < cells.length && isDisabled(cells[next])) next += delta;
        if (next < 0 || next >= cells.length || isDisabled(cells[next])) return;
        cells.forEach((cell, j) => cell.setAttribute("tabindex", j === next ? "0" : "-1"));
        cells[next].focus();
      });
    }
  }
  define("contour-date-picker", ContourDatePicker);

/**
 * Rating: web component wrapper.
 * Attributes: `value`, `max`, `color`, `readonly`, `disabled`, `name`.
 */
class ContourRating extends ContourBase {
    static get observed() { return ["value", "max", "color", "readonly", "disabled", "name"]; }
    static get properties() { return { value: { attribute: "value", type: Number }, max: { attribute: "max", type: Number }, color: { attribute: "color" }, readonly: { attribute: "readonly", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, name: { attribute: "name" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-rating");
      if (!this.hasAttribute("role")) this.setAttribute("role", "radiogroup");
      // The group's name is the author's choice; "Rating" is only the fallback.
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "rating", "Rating"));
      const max = parseInt(this.getAttribute("max") || "5", 10) || 5;
      const value = parseInt(this.getAttribute("value") || "0", 10) || 0;
      const color = this.getAttribute("color");
      const readonly = flagOn(this, "readonly");
      const disabled = flagOn(this, "disabled");
      Array.from(this.querySelectorAll(".c-rating__star")).forEach((n) => n.remove());
      // A radiogroup is one tab stop, arrow keys move within it. The checked
      // star (or the first when nothing is rated) is the one Tab reaches.
      const stop = value >= 1 && value <= max ? value : 1;
      for (let i = 1; i <= max; i++) {
        const star = document.createElement("button");
        star.className = "c-rating__star" + (i <= value ? " c-rating__star--filled" : "");
        star.type = "button";
        star.setAttribute("role", "radio");
        star.setAttribute("aria-checked", String(i === value));
        // A radio with no name is unnamed; the swatch is aria-hidden, so the star must carry a name.
        star.setAttribute("aria-label", i + (i === 1 ? " star" : " stars"));
        star.setAttribute("tabindex", String(i === stop ? 0 : -1));
        if (readonly || disabled) {
          star.setAttribute("aria-disabled", "true");
          star.disabled = true;
          star.tabIndex = -1;
        }
        setHTML(star, '<span class="c-rating__swatch' + (i <= value ? ' c-rating__swatch--filled' : '') + '" aria-hidden="true"></span>');
        if (color && i <= value) {
          const sw = star.firstChild;
          const safe = safeColor(color);
          if (sw && safe) {
            sw.style.backgroundColor = safe;
            sw.style.borderColor = safe;
          }
        }
        star.dataset.value = String(i);
        star.setAttribute("aria-label", i + " star" + (i > 1 ? "s" : ""));
        this.appendChild(star);
      }
      if (this._internals) this._syncFormValue();
    }
    _syncFormValue() {
      if (!this._internals) return;
      const name = this.getAttribute("name");
      const value = this.getAttribute("value");
      if (name && value) this._setFormValue(value);
      else this._setFormValue(null);
    }
    enhance() {
      if (this._wiredRating) return;
      this._wiredRating = true;
      const stars = () => Array.from(this.querySelectorAll(".c-rating__star"));
      // Selection is one state change: aria-checked, the roving tab stop and the event move together.
      const select = (v) => {
        if (flagOn(this, "readonly") || flagOn(this, "disabled")) return;
        stars().forEach((st) => {
          const on = parseInt(st.dataset.value, 10) === v;
          st.setAttribute("aria-checked", String(on));
          st.setAttribute("tabindex", on ? "0" : "-1");
          st.classList.toggle("c-rating__star--filled", parseInt(st.dataset.value, 10) <= v);
          const sw = st.querySelector(".c-rating__swatch");
          if (sw) sw.classList.toggle("c-rating__swatch--filled", parseInt(st.dataset.value, 10) <= v);
        });
        // R24-50: write the value back to the attribute so the selection
        // survives a re-render.
        this.setAttribute("value", String(v));
        this._syncFormValue();
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: v } }));
      };
      this.addEventListener("click", (e) => {
        const star = e.target && e.target.closest ? e.target.closest(".c-rating__star") : null;
        if (star && this.contains(star)) select(parseInt(star.dataset.value, 10));
      });
      this.addEventListener("keydown", (e) => {
        const all = stars();
        if (!all.length) return;
        navKey(e, all, {
          wrap: false,
          homeEnd: true,
          onNavigate: (i) => { select(parseInt(all[i].dataset.value, 10)); },
          onKey: (key, i) => { if (key === "Enter" || key === " ") select(parseInt(all[i].dataset.value, 10)); },
        });
      });
    }
  }
  define("contour-rating", ContourRating);

/**
 * Time Picker: web component wrapper.
 * Attributes: `value`, `label`, `disabled`, `error`, `help`.
 */
class ContourTimePicker extends ContourBase {
    static get formAssociated() { return true; }
    static get observed() { return ["value", "label", "disabled", "error", "help"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" } }; }
    render() {
      this.classList.add("c-time-picker");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "time-picker", "Time picker"));
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-time-picker__label", () => { const el = document.createElement("label"); el.className = "c-time-picker__label"; return el; });
        l.textContent = label;
      }
      const input = this.ensure(".c-time-picker__input", () => { const el = document.createElement("input"); el.className = "c-input c-time-picker__input"; el.type = "time"; el.setAttribute("aria-label", this.getAttribute("label") || "Time picker"); return el; });
      input.value = this.getAttribute("value") || "";
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-time-picker__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-time-picker__message"; if (!msg.id) msg.id = contourId("c-time-picker-message"); this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-time-picker__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
      // R24-81: associate the error/help message with the input.
      const tMsg = msg ? msg.id : "";
      if (err) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
      if (tMsg) input.setAttribute("aria-describedby", tMsg); else input.removeAttribute("aria-describedby");
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredTimePicker) return;
      this._wiredTimePicker = true;
      this._syncFormValue();
      this.addEventListener("change", () => { this._syncFormValue(); });
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList.contains("c-time-picker__input")) {
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: t.value } }));
        }
      });
    }
  }
  define("contour-time-picker", ContourTimePicker);

/**
 * Color Picker: web component wrapper.
 * Attributes: `value`, `label`, `disabled`, `error`, `help`, `alpha`, `presets`.
 */
class ContourColorPicker extends ContourBase {
    static get formAssociated() { return true; }
    static get observed() { return ["value", "label", "disabled", "required", "error", "help", "alpha", "presets"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean }, required: { attribute: "required", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, alpha: { attribute: "alpha", type: Boolean }, presets: { attribute: "presets" } }; }
    render() {
      this.classList.add("c-color-picker");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "color-picker", "Color picker"));
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-color-picker__label", () => { const el = document.createElement("label"); el.className = "c-color-picker__label"; return el; });
        l.textContent = label;
      }
      const input = this.ensure(".c-color-picker__input", () => { const el = document.createElement("input"); el.className = "c-color-picker__input"; el.type = "color"; return el; });
      // R31-68: do not default an unset picker to #000000. A native color input
      // always paints some colour, so an unset value is marked `data-empty`
      // (CSS shows a "No colour" swatch) and the input is left at the platform
      // default rather than the component asserting black.
      const rawValue = this.getAttribute("value") || "";
      const hasColor = /^#?[0-9a-f]{6}([0-9a-f]{2})?$/i.test(rawValue);
      if (hasColor) { input.value = rawValue.slice(0, 7); this.removeAttribute("data-empty"); }
      else { input.value = ""; this.setAttribute("data-empty", ""); }
      // R34-20: the empty swatch is a CSS ::before pseudo (visual only); give
      // assistive tech real text so an empty picker is not announced as a bare
      // colour input. The pseudo stays for the visual, this carries the words.
      let emptyNode = this.querySelector(".c-color-picker__empty");
      if (!hasColor) {
        if (!emptyNode) {
          emptyNode = document.createElement("span");
          emptyNode.className = "c-color-picker__empty visually-hidden";
          this.appendChild(emptyNode);
        }
        emptyNode.textContent = labelText(this, "no-color", "No colour");
      } else if (emptyNode) {
        emptyNode.remove();
      }
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", label || "Color");
      // R31-68: a required picker propagates `required` to the native input, so
      // an empty (data-empty) value blocks form submission.
      if (this.hasAttribute("required")) input.setAttribute("required", ""); else input.removeAttribute("required");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      // Alpha channel (optional).
      if (this.hasAttribute("alpha")) {
        const alpha = this.ensure(".c-color-picker__alpha", () => { const el = document.createElement("input"); el.className = "c-color-picker__alpha"; el.type = "range"; el.min = "0"; el.max = "1"; el.step = "0.01"; return el; });
        // R31-68: parse alpha only from a real #rrggbbaa value; an unset picker
        // must not report alpha 1 over an implicit black.
        const a = hasColor && rawValue.length === 9 ? parseInt(rawValue.slice(7, 9), 16) / 255 : 1;
        alpha.value = String(a);
        alpha.setAttribute("aria-label", labelText(this, "alpha", "Alpha"));
      } else {
        const a = this.querySelector(".c-color-picker__alpha");
        if (a) a.remove();
      }
      // Presets.
      const presetsAttr = this.getAttribute("presets");
      let presets = [];
      if (presetsAttr) { try { presets = JSON.parse(presetsAttr); } catch (e) { warnBadJson(this, "presets", e); presets = []; } }
      const oldPresets = this.querySelector(".c-color-picker__presets");
      if (oldPresets) oldPresets.remove();
      if (Array.isArray(presets) && presets.length) {
        const wrap = document.createElement("div");
        wrap.className = "c-color-picker__presets";
        presets.forEach((c) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "c-color-picker__preset";
          const safe = safeColor(c);
          if (!safe) return;
          btn.style.background = safe;
          btn.dataset.color = safe;
          btn.setAttribute("aria-label", labelText(this, "preset", "Preset") + " " + c);
          wrap.appendChild(btn);
        });
        this.appendChild(wrap);
      }
      // Eyedropper (if supported).
      if (typeof window !== "undefined" && "EyeDropper" in window) {
        const ed = this.ensure(".c-color-picker__eyedropper", () => { const el = document.createElement("button"); el.className = "c-color-picker__eyedropper"; el.type = "button"; el.textContent = labelText(this, "pick", "Pick"); el.setAttribute("aria-label", labelText(this, "pick-color", "Pick color from screen")); return el; });
        if (this.hasAttribute("disabled")) ed.setAttribute("disabled", "");
        else ed.removeAttribute("disabled");
      } else {
        const ed = this.querySelector(".c-color-picker__eyedropper");
        if (ed) ed.remove();
      }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-color-picker__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-color-picker__message"; if (!msg.id) msg.id = contourId("c-color-picker-message"); this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-color-picker__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
      // R24-81: associate the error/help message with the input.
      const cMsg = msg ? msg.id : "";
      if (err) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
      if (cMsg) input.setAttribute("aria-describedby", cMsg); else input.removeAttribute("aria-describedby");
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredColorPicker) return;
      this._wiredColorPicker = true;
      this._syncFormValue();
      this.addEventListener("change", () => { this._syncFormValue(); });
      this.addEventListener("contour:change", () => { this._syncFormValue(); });
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList.contains("c-color-picker__input")) {
          // R24-50: write the value back to the attribute so the selection
          // survives a re-render. R31-68: keep any existing alpha suffix so a
          // base-colour change does not silently drop the alpha channel.
          const prev = this.getAttribute("value") || "";
          const alphaSuffix = prev.length === 9 ? prev.slice(7, 9) : "";
          const next = t.value.slice(0, 7) + alphaSuffix;
          this.setAttribute("value", next);
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: next } }));
        }
        if (t && t.classList.contains("c-color-picker__alpha")) {
          const base = (this.getAttribute("value") || "#000000").slice(0, 7);
          const a = Math.round(parseFloat(t.value) * 255).toString(16).padStart(2, "0");
          const val = base + a;
          this.setAttribute("value", val);
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: val } }));
        }
      });
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-color-picker__preset") : null;
        if (btn && this.contains(btn)) {
          const c = btn.dataset.color;
          if (c) {
            this.setAttribute("value", c);
            const input = this.querySelector(".c-color-picker__input");
            if (input) input.value = c.slice(0, 7);
            this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: c } }));
          }
        }
        const ed = e.target && e.target.closest ? e.target.closest(".c-color-picker__eyedropper") : null;
        if (ed && this.contains(ed) && typeof window !== "undefined" && "EyeDropper" in window) {
          e.preventDefault();
          const dropper = new window.EyeDropper();
          dropper.open().then((r) => {
            if (r && r.sRGBHex) {
              this.setAttribute("value", r.sRGBHex);
              const input = this.querySelector(".c-color-picker__input");
              if (input) input.value = r.sRGBHex;
              this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: r.sRGBHex } }));
            }
          }).catch(() => {});
        }
      });
    }
  }
  define("contour-color-picker", ContourColorPicker);

/**
 * Number Field: web component wrapper.
 * Attributes: `value`, `min`, `max`, `step`, `label`, `disabled`, `error`, `help`.
 */
class ContourNumberField extends ContourBase {
    static get formAssociated() { return true; }
    static get observed() { return ["value", "min", "max", "step", "label", "disabled", "error", "help"]; }
    static get properties() { return { value: { attribute: "value" }, min: { attribute: "min" }, max: { attribute: "max" }, step: { attribute: "step" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" } }; }
    render() {
      this.classList.add("c-number-field");
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-number-field__label", () => { const el = document.createElement("label"); el.className = "c-number-field__label"; return el; });
        l.textContent = label;
      }
      const input = this.ensure(".c-number-field__input", () => { const el = document.createElement("input"); el.className = "c-input c-number-field__input"; el.type = "number"; el.setAttribute("role", "spinbutton"); return el; });
      if (!input.id) input.id = contourId("nf-input");
      const lblEl = this.querySelector(".c-number-field__label");
      if (lblEl) lblEl.setAttribute("for", input.id);
      if (this.getAttribute("value") !== null) input.value = this.getAttribute("value");
      if (this.getAttribute("min") !== null) input.min = this.getAttribute("min");
      if (this.getAttribute("max") !== null) input.max = this.getAttribute("max");
      if (this.getAttribute("step") !== null) input.step = this.getAttribute("step");
      const v = input.value;
      input.setAttribute("aria-valuenow", v === "" ? "" : v);
      if (input.min !== "") input.setAttribute("aria-valuemin", input.min);
      if (input.max !== "") input.setAttribute("aria-valuemax", input.max);
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", label || "Number");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-number-field__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-number-field__message"; this.appendChild(msg); }
        if (!msg.id) msg.id = contourId("nf-msg");
        msg.textContent = err || help || "";
        msg.classList.toggle("c-number-field__message--error", !!err);
        if (err) msg.setAttribute("role", "alert"); else msg.removeAttribute("role");
        input.setAttribute("aria-describedby", msg.id);
      } else {
        if (msg) msg.remove();
        input.removeAttribute("aria-describedby");
      }
      if (err) {
        this.classList.add("is-error");
        input.setAttribute("aria-invalid", "true");
      } else {
        this.classList.remove("is-error");
        input.removeAttribute("aria-invalid");
      }
      // R24-117: removed dead calendar toggle — a number field has no calendar.
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredNumberField) return;
      this._wiredNumberField = true;
      this._syncFormValue();
      this.addEventListener("change", () => { this._syncFormValue(); });
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList.contains("c-number-field__input")) {
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: t.value } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const input = this.querySelector(".c-number-field__input");
        if (!input || document.activeElement !== input) return;
        const step = Number(input.step) || 1;
        const min = input.min === "" ? -Infinity : Number(input.min);
        const max = input.max === "" ? Infinity : Number(input.max);
        let next = null;
        if (e.key === "ArrowUp") next = (Number(input.value) || 0) + step;
        else if (e.key === "ArrowDown") next = (Number(input.value) || 0) - step;
        else if (e.key === "Home") next = min === -Infinity ? 0 : min;
        else if (e.key === "End") next = max === Infinity ? (Number(input.value) || 0) : max;
        if (next !== null) {
          e.preventDefault();
          next = Math.min(max, Math.max(min, next));
          input.value = String(next);
          input.setAttribute("aria-valuenow", String(next));
          // R24-117: write value back to attribute so it survives re-render.
          this.setAttribute("value", String(next));
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: input.value } }));
        }
      });
    }
  }
  define("contour-number-field", ContourNumberField);
/**
 * File Upload: web component wrapper.
 * Attributes: `label`, `accept`, `multiple`, `progress`.
 */
class ContourFileUpload extends ContourBase {
    static get formAssociated() { return true; }
    static get observed() { return ["label", "accept", "multiple", "progress", "name"]; }
    static get properties() { return { label: { attribute: "label" }, accept: { attribute: "accept" }, multiple: { attribute: "multiple", type: Boolean }, progress: { attribute: "progress" }, name: { attribute: "name" } }; }
    render() {
      this.classList.add("c-file-upload");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "File upload");
      const label = this.getAttribute("label") || "Drop files here or click to browse";
      const dz = this.ensure(".c-file-upload__dropzone", () => { const el = document.createElement("div"); el.className = "c-file-upload__dropzone"; el.setAttribute("role", "button"); el.tabIndex = 0; return el; });
      dz.textContent = label;
      const input = this.ensure(".c-file-upload__input", () => { const el = document.createElement("input"); el.className = "c-file-upload__input"; el.type = "file"; el.hidden = true; return el; });
      // Keep the file input alive across re-renders: it carries the selected FileList, which a rebuild would drop.
      this.keepNode(input);
      input.accept = this.getAttribute("accept") || "";
      input.multiple = this.hasAttribute("multiple");
      const p = this.getAttribute("progress");
      if (p !== null) {
        const bar = this.ensure(".c-file-upload__progress", () => { const el = document.createElement("progress"); el.className = "c-file-upload__progress"; return el; });
        bar.value = Number(p) || 0;
        bar.max = 100;
      } else {
        const bar = this.querySelector(".c-file-upload__progress");
        if (bar) bar.remove();
      }
      const preview = this.ensure(".c-file-upload__preview", () => { const el = document.createElement("div"); el.className = "c-file-upload__preview"; return el; });
      if (!preview) {}
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredFileUpload) return;
      this._wiredFileUpload = true;
      this._syncFormValue();
      this.addEventListener("change", () => { this._syncFormValue(); });
      const dz = () => this.querySelector(".c-file-upload__dropzone");
      const input = () => this.querySelector(".c-file-upload__input");
      const activate = () => { const i = input(); if (i) i.click(); };
      // `input.files` is a FileList, not an Array; build a real one via DataTransfer so the drop reaches the input.
      const assignFiles = (i, files) => {
        try {
          const dt = new DataTransfer();
          Array.from(files || []).forEach((f) => dt.items.add(f));
          i.files = dt.files;
        } catch (err) { /* unsupported: leave the native picker as the source */ }
      };
      this.addEventListener("click", (e) => { const d = dz(); if (e.target === d || (d && d.contains(e.target))) { activate(); } });
      this.addEventListener("keydown", (e) => { const d = dz(); if ((e.target === d || (d && d.contains(e.target))) && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); activate(); } });
      const renderPreview = (files) => {
        const preview = this.querySelector(".c-file-upload__preview");
        if (!preview) return;
        // Revoke the previous object URLs before dropping the <img> nodes, or
        // every re-render leaks a blob.
        this._revokeObjectUrls();
        setHTML(preview, "");
        Array.from(files || []).forEach((f) => {
          const item = document.createElement("div");
          item.className = "c-file-upload__preview-item";
          if (f.type && f.type.startsWith("image/")) {
            const img = document.createElement("img");
            img.className = "c-file-upload__preview-thumb";
            img.alt = f.name;
            img.loading = "lazy";
            img.decoding = "async";
            try { const u = URL.createObjectURL(f); img.src = u; (this._objectUrls || (this._objectUrls = [])).push(u); } catch (e) {}
            item.appendChild(img);
          } else {
            const name = document.createElement("span");
            name.className = "c-file-upload__preview-name";
            name.textContent = f.name;
            name.title = f.name;
            item.appendChild(name);
          }
          preview.appendChild(item);
        });
      };
      this.addEventListener("change", (e) => { const t = e.target; if (t && t.classList.contains("c-file-upload__input")) { renderPreview(t.files); this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { files: t.files } })); } });
      // drag-drop already dispatches contour:change; also render preview there
      this.addEventListener("dragover", (e) => { e.preventDefault(); this.classList.add("is-dragover"); });
      this.addEventListener("dragleave", () => this.classList.remove("is-dragover"));
      this.addEventListener("drop", (e) => {
        e.preventDefault();
        this.classList.remove("is-dragover");
        const i = input();
        if (i && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          // R24-116: enforce accept on drop.
          const accept = this.getAttribute("accept");
          if (accept) {
            const acceptTypes = accept.split(",").map((s) => s.trim().toLowerCase());
            const valid = Array.from(e.dataTransfer.files).filter((f) => {
              const name = f.name.toLowerCase();
              return acceptTypes.some((a) => {
                if (a.startsWith(".")) return name.endsWith(a);
                if (a.endsWith("/*")) return f.type.toLowerCase().startsWith(a.slice(0, -1));
                return f.type.toLowerCase() === a;
              });
            });
            if (valid.length === 0) {
              // R34-21: a fully rejected drop is announced, not swallowed.
              const msg = labelText(this, "file-rejected", "No files match the accepted types");
              this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: { src: "", message: msg, name: "file-rejected", status: 0 } }));
              return;
            }
            // R34-21: enforce multiple=false — keep only the first accepted file.
            const accepted = this.hasAttribute("multiple") ? valid : valid.slice(0, 1);
            assignFiles(i, accepted);
            renderPreview(accepted);
            // R24-116: sync form value on drop.
            this._syncFormValue();
            this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { files: accepted } }));
          } else {
            assignFiles(i, e.dataTransfer.files);
            renderPreview(e.dataTransfer.files);
            this._syncFormValue();
            this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { files: e.dataTransfer.files } }));
          }
        }
      });
    }
    disconnectedCallback() {
      super.disconnectedCallback();
      this._revokeObjectUrls();
    }
    _revokeObjectUrls() {
      if (!this._objectUrls) return;
      this._objectUrls.forEach((u) => { try { URL.revokeObjectURL(u); } catch (e) {} });
      this._objectUrls = [];
    }
    // Form-value sync override (R16-06): submit the selected File(s) via
    // FormData rather than the input's (useless) path string.
    _syncFormValue() {
      if (!this._internals) return;
      const inp = this.querySelector(".c-file-upload__input");
      if (inp && inp.files && inp.files.length) {
        const fd = new FormData();
        // Use the host's name so the entry matches the control the author
        // declared, not a hard-coded "file" key.
        const key = this.getAttribute("name") || "file";
        Array.from(inp.files).forEach((f) => fd.append(key, f));
        this._setFormValue(fd);
      } else {
        this._setFormValue(null);
      }
    }
  }
  define("contour-file-upload", ContourFileUpload);
/**
 * Tags Input: web component wrapper.
 * Attributes: `value`, `placeholder`, `disabled`, `error`, `help`.
 */
class ContourTagsInput extends ContourBase {
    static get formAssociated() { return true; }
    static get observed() { return ["value", "placeholder", "disabled", "error", "help", "required", "max"]; }
    static get properties() { return { value: { attribute: "value" }, placeholder: { attribute: "placeholder" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, required: { attribute: "required", type: Boolean }, max: { attribute: "max" } }; }
    render() {
      this.classList.add("c-tags-input");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "tags-input", "Tags input"));
      const input = this.ensure(".c-tags-input__input", () => { const el = document.createElement("input"); el.className = "c-input c-tags-input__input"; el.type = "text"; el.setAttribute("aria-label", labelText(this, "add-tag", "Add tag")); return el; });
      input.placeholder = this.getAttribute("placeholder") || "Add tag…";
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-tags-input__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-tags-input__message"; this.appendChild(msg); }
        if (!msg.id) msg.id = contourId("ti-msg");
        msg.textContent = err || help || "";
        msg.classList.toggle("c-tags-input__message--error", !!err);
        if (err) msg.setAttribute("role", "alert"); else msg.removeAttribute("role");
        input.setAttribute("aria-describedby", msg.id);
      } else {
        if (msg) msg.remove();
        input.removeAttribute("aria-describedby");
      }
      if (err) {
        this.classList.add("is-error");
        input.setAttribute("aria-invalid", "true");
      } else {
        this.classList.remove("is-error");
        input.removeAttribute("aria-invalid");
      }
      const tags = this.getAttribute("value");
      let parsed = [];
      try { parsed = tags ? JSON.parse(tags) : []; } catch (e) { parsed = tags ? tags.split(",").map((s) => s.trim()).filter(Boolean) : []; }
      Array.from(this.querySelectorAll(".c-tags-input__tag")).forEach((n) => n.remove());
      parsed.forEach((t) => {
        const chip = document.createElement("span");
        chip.className = "c-tag c-tags-input__tag";
        chip.textContent = t;
        const rm = document.createElement("button");
        rm.className = "c-tags-input__remove";
        rm.type = "button";
        rm.textContent = "×";
        rm.setAttribute("aria-label", labelText(this, "remove", "Remove") + " " + t);
        rm.dataset.value = t;
        chip.appendChild(rm);
        this.insertBefore(chip, input);
      });
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredTagsInput) return;
      this._wiredTagsInput = true;
      this._syncFormValue();
      this.addEventListener("contour:add", () => { this._syncFormValue(); });
      this.addEventListener("contour:remove", () => { this._syncFormValue(); });
      // The live region is a generated node: a re-render drops it, so look
      // it up (and recreate it) per announcement — rule 12.
      const announce = (msg) => {
        let live = this.querySelector(".c-tags-input__live");
        if (!live) {
          live = document.createElement("span");
          live.className = "c-tags-input__live visually-hidden";
          live.setAttribute("aria-live", "polite");
          live.setAttribute("aria-atomic", "true");
          this.appendChild(live);
        }
        live.textContent = msg;
      };
      const readTags = () => {
        const raw = this.getAttribute("value") || "";
        let tags = [];
        try { tags = JSON.parse(raw); } catch (err) { tags = raw.split(",").map((s) => s.trim()).filter(Boolean); }
        return Array.isArray(tags) ? tags.map(String) : [];
      };
      // One add path for Enter, comma and paste (R20 T-21): dedupe and the
      // `max` limit are announced, not silent.
      const addMany = (candidates) => {
        if (this.hasAttribute("disabled")) return;
        const tags = readTags();
        const max = Number(this.getAttribute("max"));
        const added = [], dups = [];
        let limitHit = false;
        for (const raw of candidates) {
          const v = String(raw).trim();
          if (!v) continue;
          if (tags.includes(v)) { dups.push(v); continue; }
          if (Number.isFinite(max) && max > 0 && tags.length >= max) { limitHit = true; break; }
          tags.push(v);
          added.push(v);
        }
        if (added.length) {
          this.setAttribute("value", JSON.stringify(tags));
          // R34-22: one atomic contour:change for the whole batch (paste adds
          // many), so a consumer sees a single event with the full value rather
          // than a loop of per-tag notifications. contour:add still fires per
          // tag for granular listeners.
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: tags } }));
          for (const v of added) this.dispatchEvent(new CustomEvent("contour:add", { bubbles: true, composed: true, detail: { value: v } }));
        }
        // One composed announcement AFTER the writeback re-render, so the
        // limit/duplicate feedback is not overwritten by the "Added" line.
        const parts = [];
        if (added.length) parts.push("Added " + added.join(", "));
        if (dups.length) parts.push(dups.join(", ") + " already added");
        if (limitHit) parts.push("Tag limit reached (" + max + ")");
        if (parts.length) announce(parts.join(". "));
      };
      this.addEventListener("keydown", (e) => {
        const input = this.querySelector(".c-tags-input__input");
        if (!input || this.hasAttribute("disabled")) return;
        if (e.key === "Enter" && e.target === input) {
          e.preventDefault();
          // Clear before addMany: its attribute write re-renders, so a later clear would hit the detached node.
          const v = input.value;
          input.value = "";
          addMany([v]);
        } else if (e.key === "Backspace" && e.target === input && input.value === "") {
          const tags = readTags();
          if (tags.length) {
            const removed = tags.pop();
            this.setAttribute("value", JSON.stringify(tags));
            announce("Removed " + removed);
            this.dispatchEvent(new CustomEvent("contour:remove", { bubbles: true, composed: true, detail: { value: removed } }));
          }
        }
      });
      // A typed comma commits the segment before it, the way tag fields do.
      this.addEventListener("input", (e) => {
        const input = this.querySelector(".c-tags-input__input");
        if (!input || e.target !== input || this.hasAttribute("disabled")) return;
        if (input.value.includes(",")) {
          const parts = input.value.split(",");
          input.value = parts.pop();
          addMany(parts);
        }
      });
      // Paste splits on commas, semicolons and newlines into separate tags.
      this.addEventListener("paste", (e) => {
        const input = this.querySelector(".c-tags-input__input");
        if (!input || e.target !== input || this.hasAttribute("disabled")) return;
        const text = e.clipboardData && e.clipboardData.getData("text/plain");
        if (text && /[,;\n]/.test(text)) {
          e.preventDefault();
          addMany(text.split(/[,;\n]+/));
        }
      });
      this.addEventListener("click", (e) => {
        const rm = e.target && e.target.closest ? e.target.closest(".c-tags-input__remove") : null;
        // The remove buttons used to work while the host was disabled.
        if (rm && this.contains(rm) && !this.hasAttribute("disabled")) {
          const val = rm.dataset.value;
          const next = readTags().filter((t) => t !== val);
          this.setAttribute("value", JSON.stringify(next));
          announce("Removed " + val);
          this.dispatchEvent(new CustomEvent("contour:remove", { bubbles: true, composed: true, detail: { value: val } }));
        }
      });
    }
    // Form-value sync override: tags live as a JSON array on the host, so submit the host's value; required means at least one tag.
    _syncFormValue() {
      if (!this._internals) return;
      this._setFormValue(this.getAttribute("value") || "[]");
      let count = 0;
      try { const p = JSON.parse(this.getAttribute("value") || "[]"); count = Array.isArray(p) ? p.length : 0; } catch (err) { count = (this.getAttribute("value") || "").split(",").filter((s) => s.trim()).length; }
      this._syncValidity(this.hasAttribute("required") && count === 0);
    }
  }
  define("contour-tags-input", ContourTagsInput);
/**
 * Swatch: web component wrapper.
 * Attributes: `color`, `selected`, `label`.
 */
class ContourSwatch extends ContourBase {
    static get observed() { return ["color", "selected", "label"]; }
    static get properties() { return { color: { attribute: "color" }, selected: { attribute: "selected", type: Boolean }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-swatch");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      // role=button on a span is not focusable by itself. Without a tab stop the
      // swatch is mouse-only; a keyboard user cannot reach the picker at all.
      if (this.getAttribute("role") === "button" && !this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || this.getAttribute("color") || "Swatch");
      const color = safeColor(this.getAttribute("color")) || "var(--color-surface-3)";
      this.style.setProperty("--swatch-color", color);
      if (this.hasAttribute("selected")) this.classList.add("is-selected");
      else this.classList.remove("is-selected");
      if (this.getAttribute("role") === "button") {
        this.setAttribute("aria-pressed", String(this.hasAttribute("selected")));
      }
      if (!this.hasAttribute("aria-label")) {
        const label = this.getAttribute("label") || color;
        this.setAttribute("aria-label", label);
      }
      if (!this.querySelector("button") && !this.querySelector("span")) {
        const span = document.createElement("span");
        span.className = "c-swatch__btn";
        span.setAttribute("aria-hidden", "true");
        this.appendChild(span);
      }
    }
    enhance() {
      if (this._wiredSwatch) return;
      this._wiredSwatch = true;
      this.addEventListener("click", () => {
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { value: this.getAttribute("color") } }));
      });
      // A role=button must answer Enter and Space as well as the pointer.
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { value: this.getAttribute("color") } }));
      });
    }
  }
  define("contour-swatch", ContourSwatch);

/**
 * Calendar: a month grid with keyboard navigation and optional range
 * selection (R20 T-23). Attributes: `value` (ISO date), `month` (0-11),
 * `year`, and `range` with `start`/`end`. Dates are local ISO date strings —
 * deliberately timezone-free; a consumer who needs instants converts at its
 * own boundary. One tab stop roves the grid: arrows move by day/week and
 * cross month boundaries, PageUp/PageDown change month (Shift: year),
 * Home/End jump to the month's first/last day. Weekday columnheaders name
 * the columns. In range mode the first click sets start, the second sets
 * end (ordered), and contour:select carries { value, range: [start, end] }.
 */
class ContourCalendar extends ContourBase {
    static get observed() { return ["value", "month", "year", "range", "start", "end"]; }
    static get properties() { return { value: { attribute: "value" }, month: { attribute: "month" }, year: { attribute: "year" }, range: { attribute: "range", type: Boolean }, start: { attribute: "start" }, end: { attribute: "end" } }; }
    // month="0" is January, not "unset": the old `Number(attr) || fallback`
    // made January unreachable unless the current month happened to be it.
    _attrNum(name, fallback) {
      const raw = this.getAttribute(name);
      const n = Number(raw);
      return raw !== null && Number.isFinite(n) ? n : fallback;
    }
    _ym() {
      const now = new Date();
      return { year: this._attrNum("year", now.getFullYear()), month: this._attrNum("month", now.getMonth()) };
    }
    render() {
      this.classList.add("c-calendar");
      const now = new Date();
      const { year, month } = this._ym();
      const header = this.ensure(".c-calendar__header", () => { const el = document.createElement("div"); el.className = "c-calendar__header"; return el; });
      setHTML(header, "");
      const navBtn = (cls, glyph, label) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "c-btn c-btn--sm " + cls; b.textContent = glyph; b.setAttribute("aria-label", label);
        return b;
      };
      const prevYear = navBtn("c-calendar__prev-year", "", "Previous year");
      // R31-142: year jump uses the double-chevron sprite, not a text glyph.
      setHTML(prevYear, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevrons-left" /></svg>');
      const prev = navBtn("c-calendar__prev", "", "Previous month");
      // R31-143: month prev/next use the chevron sprite, not a text glyph.
      setHTML(prev, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-left" /></svg>');
      const title = document.createElement("span");
      title.className = "c-calendar__title";
      title.textContent = new Date(year, month, 1).toLocaleString(undefined, { month: "long", year: "numeric" });
      const next = navBtn("c-calendar__next", "", "Next month");
      setHTML(next, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>');
      const nextYear = navBtn("c-calendar__next-year", "", "Next year");
      setHTML(nextYear, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevrons-right" /></svg>');
      header.append(prevYear, prev, title, next, nextYear);
      const grid = this.ensure(".c-calendar__grid", () => { const el = document.createElement("div"); el.className = "c-calendar__grid"; el.setAttribute("role", "grid"); return el; });
      grid.setAttribute("aria-label", title.textContent);
      setHTML(grid, "");
      const first = new Date(year, month, 1);
      const startDay = first.getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const isRange = this.hasAttribute("range");
      const selected = this.getAttribute("value");
      const rStart = this.getAttribute("start");
      const rEnd = this.getAttribute("end");
      let row = null;
      let col = 0;
      const newRow = () => { row = document.createElement("div"); row.className = "c-calendar__row"; row.setAttribute("role", "row"); grid.appendChild(row); col = 0; };
      // Weekday columnheaders: the grid's columns had no names.
      const wdFmt = new Intl.DateTimeFormat(undefined, { weekday: "short" });
      newRow();
      for (let i = 0; i < 7; i++) {
        const wd = document.createElement("div");
        wd.className = "c-calendar__weekday";
        wd.setAttribute("role", "columnheader");
        wd.textContent = wdFmt.format(new Date(2023, 0, 1 + i)); // 2023-01-01 was a Sunday
        row.appendChild(wd);
      }
      newRow();
      for (let i = 0; i < startDay; i++) {
        const empty = document.createElement("div");
        empty.className = "c-calendar__day c-calendar__day--empty";
        row.appendChild(empty);
        col++;
        if (col === 7) newRow();
      }
      const todayIso = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
      // One tab stop: the selected day, else today, else the first of the month.
      const focusIso = (selected && selected.startsWith(year + "-" + String(month + 1).padStart(2, "0"))) ? selected
        : (todayIso.startsWith(year + "-" + String(month + 1).padStart(2, "0")) ? todayIso : year + "-" + String(month + 1).padStart(2, "0") + "-01");
      for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement("button");
        cell.className = "c-calendar__day";
        cell.type = "button";
        cell.setAttribute("role", "gridcell");
        cell.textContent = String(d);
        const iso = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
        const isSelected = isRange ? (iso === rStart || iso === rEnd) : iso === selected;
        if (isSelected) cell.classList.add("is-selected");
        if (isRange && rStart && rEnd && iso > rStart && iso < rEnd) cell.classList.add("is-in-range");
        cell.setAttribute("aria-selected", String(isSelected));
        if (iso === todayIso) cell.setAttribute("aria-current", "date");
        cell.setAttribute("tabindex", iso === focusIso ? "0" : "-1");
        cell.dataset.value = iso;
        row.appendChild(cell);
        col++;
        if (col === 7) newRow();
      }
      if (header.parentNode !== this) this.insertBefore(header, grid);
    }
    enhance() {
      if (this._wiredCalendar) return;
      this._wiredCalendar = true;
      const navigate = (m, y) => {
        this.batch(() => {
          this.setAttribute("month", String(m));
          this.setAttribute("year", String(y));
        });
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { month: m, year: y } }));
      };
      const focusIso = (iso) => {
        const cell = this.querySelector('.c-calendar__day[data-value="' + iso + '"]');
        if (cell) { try { cell.focus(); } catch (err) {} }
      };
      // Roving tab stop follows focus wherever it lands (click or keyboard).
      this.addEventListener("focusin", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-calendar__day:not(.c-calendar__day--empty)") : null;
        if (!cell || !this.contains(cell)) return;
        for (const c of this.querySelectorAll(".c-calendar__day")) c.tabIndex = -1;
        cell.tabIndex = 0;
      });
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        const { year, month } = this._ym();
        if (t.closest(".c-calendar__prev")) { const d = new Date(year, month - 1, 1); navigate(d.getMonth(), d.getFullYear()); return; }
        if (t.closest(".c-calendar__next")) { const d = new Date(year, month + 1, 1); navigate(d.getMonth(), d.getFullYear()); return; }
        if (t.closest(".c-calendar__prev-year")) { navigate(month, year - 1); return; }
        if (t.closest(".c-calendar__next-year")) { navigate(month, year + 1); return; }
        const cell = t.closest(".c-calendar__day");
        if (cell && this.contains(cell) && cell.dataset.value) {
          const iso = cell.dataset.value;
          if (this.hasAttribute("range")) {
            const start = this.getAttribute("start");
            const end = this.getAttribute("end");
            let s, en;
            if (!start || (start && end)) { s = iso; en = null; }
            else { s = iso < start ? iso : start; en = iso < start ? start : iso; }
            this.batch(() => {
              this.setAttribute("start", s);
              if (en === null) this.removeAttribute("end"); else this.setAttribute("end", en);
            });
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { value: iso, range: en ? [s, en] : [s] } }));
          } else {
            this.setAttribute("value", iso);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { value: iso } }));
          }
        }
      });
      this.addEventListener("keydown", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-calendar__day:not(.c-calendar__day--empty)") : null;
        if (!cell || !this.contains(cell) || !cell.dataset.value) return;
        const [y, m, d] = cell.dataset.value.split("-").map(Number);
        const cur = new Date(y, m - 1, d);
        const { year, month } = this._ym();
        const hasTemporal = typeof Temporal !== "undefined" && !!Temporal.PlainDate;
        const daysInMonth = hasTemporal ? Temporal.PlainDate.from({ year, month: month + 1, day: 1 }).daysInMonth : new Date(year, month + 1, 0).getDate();
        const isoOf = (dt) => {
          if (hasTemporal && dt && !(dt instanceof Date)) return dt.toString();
          return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
        };
        let target = null;
        if (hasTemporal) {
          const pd = Temporal.PlainDate.from(cell.dataset.value);
          if (e.key === "ArrowRight") target = pd.add({ days: 1 });
          else if (e.key === "ArrowLeft") target = pd.add({ days: -1 });
          else if (e.key === "ArrowDown") target = pd.add({ days: 7 });
          else if (e.key === "ArrowUp") target = pd.add({ days: -7 });
          else if (e.key === "PageUp") target = e.shiftKey ? pd.add({ years: -1 }) : pd.add({ months: -1 });
          else if (e.key === "PageDown") target = e.shiftKey ? pd.add({ years: 1 }) : pd.add({ months: 1 });
          else if (e.key === "Home") target = Temporal.PlainDate.from({ year, month: month + 1, day: 1 });
          else if (e.key === "End") target = Temporal.PlainDate.from({ year, month: month + 1, day: daysInMonth });
          else return;
        } else {
        if (e.key === "ArrowRight") target = new Date(y, m - 1, d + 1);
        else if (e.key === "ArrowLeft") target = new Date(y, m - 1, d - 1);
        else if (e.key === "ArrowDown") target = new Date(y, m - 1, d + 7);
        else if (e.key === "ArrowUp") target = new Date(y, m - 1, d - 7);
        else if (e.key === "PageUp") target = e.shiftKey ? new Date(y - 1, m - 1, Math.min(d, new Date(y - 1, m, 0).getDate())) : new Date(y, m - 2, Math.min(d, new Date(y, m - 1, 0).getDate()));
        else if (e.key === "PageDown") target = e.shiftKey ? new Date(y + 1, m - 1, Math.min(d, new Date(y + 1, m, 0).getDate())) : new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate()));
        else if (e.key === "Home") target = new Date(year, month, 1);
        else if (e.key === "End") target = new Date(year, month, daysInMonth);
        else return;
        }
        e.preventDefault();
        const iso = isoOf(target);
        const tYear = (target instanceof Date) ? target.getFullYear() : target.year;
        const tMonth = (target instanceof Date) ? target.getMonth() : (target.month - 1);
        if (tYear === year && tMonth === month) {
          focusIso(iso);
        } else {
          // Cross the month boundary, then land on the target day.
          navigate(tMonth, tYear);
          focusIso(iso);
        }
      });
    }
  }
  define("contour-calendar", ContourCalendar);
