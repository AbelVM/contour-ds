import { setHTML, ContourBase, define, contourId, navKey, safeColor, warnBadJson, labelText, flagOn } from './core.mjs';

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

