import { ContourBase, define, onDispose, formatValue, contourId, navKey, isRtl, cssLength , safeColor, warnBadJson, labelText } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, parseArrayAttr, stateLabel } from './states.mjs';
import { donutSlices, barRects, smoothPath, polylinePoints, contourPaths } from './svg.mjs';
import { paintDonutGlyph, paintSparklineGlyph, paintPurityRing } from './glyph.mjs';

/**
 * Meter: web component wrapper.
 * Attributes: `value`, `label`, `variant`, `min`, `max`, `low`, `high`, `optimum`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourMeter extends ContourBase {
    static get observed() { return ["value", "label", "variant", "min", "max", "low", "high", "optimum", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, variant: { attribute: "variant" }, min: { attribute: "min" }, max: { attribute: "max" }, low: { attribute: "low" }, high: { attribute: "high" }, optimum: { attribute: "optimum" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-meter");
      wireStates(this);
      loadRemote(this, ["value", "label"]);
      if (renderStates(this, "meter")) return;
      const rValue = remoteData(this, "value") || (this._remoteData && this._remoteData.value);
      const label = remoteData(this, "label") || (this._remoteData && this._remoteData.label) || "";
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-meter--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-meter--" + variant);
      if (!rValue && !label) {
        renderEmpty(this, "meter");
        return;
      }
       if (rValue === null) {
         this.style.removeProperty("--meter-value");
       } else {
         const num = parseFloat(rValue);
         const min = parseFloat(this.getAttribute("min")) || 0;
         const max = parseFloat(this.getAttribute("max")) || 100;
         // R24-27: normalize to (num-min)/(max-min) and write the parsed
         // number, not the raw string. Clamp to [0, 1].
         if (Number.isFinite(num)) {
           const norm = max > min ? Math.min(1, Math.max(0, (num - min) / (max - min))) : 0;
           this.style.setProperty("--meter-value", String(norm));
         } else this.style.removeProperty("--meter-value");
       }
       const core = this.ensure(".c-meter__core", () => { const el = document.createElement("span"); el.className = "c-meter__core"; return el; });
       let val = core.querySelector(".c-meter__value");
       if (!val) { val = document.createElement("span"); val.className = "c-meter__value"; core.appendChild(val); }
       // R24-27: show the normalized percentage, not num*100.
       const num2 = parseFloat(rValue);
       const min2 = parseFloat(this.getAttribute("min")) || 0;
       const max2 = parseFloat(this.getAttribute("max")) || 100;
       const norm2 = Number.isFinite(num2) && max2 > min2 ? Math.min(1, Math.max(0, (num2 - min2) / (max2 - min2))) : 0;
       val.textContent = Math.round(norm2 * 100) + "%";
      if (label) {
        const lbl = core.querySelector(".c-meter__label") || (() => { const el = document.createElement("span"); el.className = "c-meter__label"; core.appendChild(el); return el; })();
        lbl.textContent = label;
      }
       if (!this.hasAttribute("role")) this.setAttribute("role", "meter");
       if (label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
// ARIA requires `aria-valuenow` to be a number. The raw attribute string would put `aria-valuenow="abc"` on the host while the text showed 0% (F-RO14), so mirror the same finite-number guard the label uses.
      const ariaValue = Number.isFinite(num2) ? String(num2) : "0";
      const prevVal = this._meterAriaValue;
      if (!this.hasAttribute("aria-valuenow") || this.getAttribute("aria-valuenow") === prevVal) {
        this.setAttribute("aria-valuenow", ariaValue);
        this._meterAriaValue = ariaValue;
      }
       const min = this.getAttribute("min");
       const max = this.getAttribute("max");
       // R31-57: aria-valuemax/min must match the value the bar is normalised
       // against. The old default was "1", so a value of 35 announced
       // "aria-valuemax=1" while the bar showed 35 %. Use the resolved bounds.
       if (min !== null) this.setAttribute("aria-valuemin", min);
       else this.setAttribute("aria-valuemin", String(min2));
       if (max !== null) this.setAttribute("aria-valuemax", max);
       else this.setAttribute("aria-valuemax", String(max2));
      for (const a of ["low", "high", "optimum"]) {
        const v = this.getAttribute(a);
        if (v !== null) this.setAttribute("data-" + a, v);
        else this.removeAttribute("data-" + a);
      }
    }
  }
define("contour-meter", ContourMeter);
/**
 * Delta: web component wrapper.
 * Attributes: `value`, `direction`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourDelta extends ContourBase {
    static get observed() { return ["value", "direction", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, direction: { attribute: "direction" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-delta");
      wireStates(this);
      loadRemote(this, "value");
      if (renderStates(this, "delta")) return;
      const value = remoteData(this, "value") || "";
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-delta--")) this.classList.remove(c); });
      const direction = this.getAttribute("direction") || (this._remoteData && this._remoteData.direction) || "up";
      if (!value) {
        renderEmpty(this, "delta");
        return;
      }
      this.classList.add("c-delta--" + direction);
      const icon = { up: "#i-arrow-up", down: "#i-arrow-down", flat: "#i-minus" }[direction] || "#i-arrow-up";
      this.querySelectorAll("svg").forEach((s) => s.remove());
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", icon);
      svg.appendChild(use);
      this.appendChild(svg);
      this.appendChild(document.createTextNode(" " + value));
    }
  }
define("contour-delta", ContourDelta);
/**
 * Stat: web component wrapper.
 * Attributes: `value`, `label`, `delta`, `unit`, `format`, `locale`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourStat extends ContourBase {
    static get observed() { return ["value", "label", "delta", "unit", "format", "locale", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, delta: { attribute: "delta" }, unit: { attribute: "unit" }, format: { attribute: "format" }, locale: { attribute: "locale" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-stat");
      wireStates(this);
      loadRemote(this, ["value", "label"]);
      if (renderStates(this, "stat")) return;
      const value = remoteData(this, "value");
      const label = remoteData(this, "label");
      const delta = this.getAttribute("delta");
      if (value) {
        const v = this.ensure(".c-stat__value", () => { const el = document.createElement("div"); el.className = "c-stat__value"; el.setAttribute("aria-live", "polite"); return el; });
        v.textContent = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"), this.getAttribute("unit"));
      } else {
        const v = this.querySelector(".c-stat__value");
        if (v) v.remove();
      }
      if (label) {
        const l = this.ensure(".c-stat__label", () => { const el = document.createElement("div"); el.className = "c-stat__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-stat__label");
        if (l) l.remove();
      }
      if (delta) {
        const d = this.ensure(".c-stat__delta", () => { const el = document.createElement("div"); el.className = "c-stat__delta"; return el; });
        d.textContent = delta;
      } else {
        const d = this.querySelector(".c-stat__delta");
        if (d) d.remove();
      }
      const unit = this.getAttribute("unit");
      const v = this.querySelector(".c-stat__value");
      if (v) {
        if (unit) {
          let u = v.querySelector(".c-stat__unit");
          if (!u) { u = document.createElement("span"); u.className = "c-stat__unit"; v.appendChild(u); }
          u.textContent = unit;
        } else {
          const u = v.querySelector(".c-stat__unit");
          if (u) u.remove();
        }
      }
      if (!value && !label) {
        renderEmpty(this, "stat");
      }
    }
  }
define("contour-stat", ContourStat);
/**
 * Gauge: web component wrapper.
 * Attributes: `value`, `min`, `max`, `heading`, `thresholds`, `format`, `locale`, `unit`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `brownout`, `brownout-level`, `no-data-message`, `show-header`, `description`.
 */
class ContourGauge extends ContourBase {
    static get observed() { return ["value", "min", "max", "heading", "thresholds", "format", "locale", "unit", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "brownout", "brownout-level", "no-data-message", "show-header", "description", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, min: { attribute: "min" }, max: { attribute: "max" }, heading: { attribute: "heading" }, thresholds: { attribute: "thresholds" }, format: { attribute: "format" }, locale: { attribute: "locale" }, unit: { attribute: "unit" }, src: { attribute: "src" }, brownout: { attribute: "brownout" } }; }
    render() {
      this.classList.add("c-gauge");
      wireStates(this);
      loadRemote(this, ["value"]);
      if (renderStates(this, "gauge")) return;
      const rawValue = this.getAttribute("value");
      const num = parseFloat(rawValue);
      const hasValue = rawValue !== null && rawValue !== "" && Number.isFinite(num);
      // R24-28: finite-guard min/max so a NaN doesn't propagate to the needle.
      const min = Number.isFinite(parseFloat(this.getAttribute("min"))) ? parseFloat(this.getAttribute("min")) : 0;
      const max = Number.isFinite(parseFloat(this.getAttribute("max"))) ? parseFloat(this.getAttribute("max")) : 100;
      const heading = this.getAttribute("heading");
      const showHeader = this.getAttribute("show-header") !== "false";
      const description = this.getAttribute("description");
      const noDataMessage = this.getAttribute("no-data-message") || "No readings in view";
      const brownoutLevel = this.brownoutLevel();
      // empty state
      if (!hasValue) {
        if (heading && showHeader) {
          const t = this.ensure(".c-gauge__title", () => { const el = document.createElement("div"); el.className = "c-gauge__title"; return el; });
          t.textContent = heading;
        }
        const empty = this.ensure(".c-gauge__empty", () => { const el = document.createElement("div"); el.className = "c-gauge__empty"; el.setAttribute("part", "empty"); return el; });
        empty.textContent = noDataMessage;
        // remove dial/value/band if present
        [".c-gauge__dial", ".c-gauge__value", ".c-gauge__band"].forEach((sel) => { const n = this.querySelector(sel); if (n) n.remove(); });
        return;
      }
      // heading
      if (heading && showHeader) {
        const t = this.ensure(".c-gauge__title", () => { const el = document.createElement("div"); el.className = "c-gauge__title"; el.setAttribute("part", "title"); return el; });
        t.textContent = heading;
      } else {
        const t = this.querySelector(".c-gauge__title"); if (t) t.remove();
      }
      // thresholds
      let thresholds = [];
      const tAttr = this.getAttribute("thresholds");
      // R24-28: Array.isArray guard so a malformed thresholds attr doesn't crash.
      if (tAttr) { try { const p = JSON.parse(tAttr); if (Array.isArray(p)) thresholds = p; else warnBadJson(this, "thresholds", new Error("not an array")); } catch (e) { thresholds = []; } }
      // band determination
      let band = null;
      if (thresholds && thresholds.length) {
        // thresholds sorted ascending by value
        const sorted = [...thresholds].sort((a, b) => (a.value || 0) - (b.value || 0));
        for (let i = sorted.length - 1; i >= 0; i--) {
          if (num >= (sorted[i].value || 0)) { band = sorted[i]; break; }
        }
      }
      // dial (unless brownout >= 3)
      const shedDial = this.shed("dial", 3);
      let dial = this.querySelector(".c-gauge__dial");
      if (shedDial) {
        if (dial) dial.remove();
      } else {
        if (!dial) {
          dial = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          dial.setAttribute("class", "c-gauge__dial");
          dial.setAttribute("part", "dial");
          dial.setAttribute("aria-hidden", "true");
          dial.setAttribute("viewBox", "0 0 100 100");
          this.appendChild(dial);
        }
        // rebuild dial content
        dial.innerHTML = "";
        // track arc (semicircle)
        const track = document.createElementNS("http://www.w3.org/2000/svg", "path");
        track.setAttribute("class", "c-gauge__track");
        track.setAttribute("d", "M 10 90 A 40 40 0 0 1 90 90");
        dial.appendChild(track);
// zones: each threshold defines a band from its value to the next threshold's value (or max), drawn as an arc along the track so the bands no longer stack on top of one another.
        if (thresholds && thresholds.length) {
          const sorted = [...thresholds].sort((a, b) => (a.value || 0) - (b.value || 0));
          const toPoint = (v) => {
            const pos = (1 - (v - min) / (max - min || 1)) * Math.PI;
            return { x: 50 + 40 * Math.cos(pos), y: 90 - 40 * Math.sin(pos) };
          };
          for (let i = 0; i < sorted.length; i++) {
            const v1 = sorted[i].value || 0;
            const v2 = (i + 1 < sorted.length) ? (sorted[i + 1].value || max) : max;
            const p1 = toPoint(v1);
            const p2 = toPoint(v2);
            const z = document.createElementNS("http://www.w3.org/2000/svg", "path");
            z.setAttribute("class", "c-gauge__zone");
            z.setAttribute("stroke", sorted[i].color || "var(--color-primary)");
            z.setAttribute("d", "M " + p1.x.toFixed(2) + " " + p1.y.toFixed(2) + " A 40 40 0 0 1 " + p2.x.toFixed(2) + " " + p2.y.toFixed(2));
            dial.appendChild(z);
          }
        }
// Needle pivot at dial centre (50,90); 0→left, 100→right. R24-28: clamp ratio to [0,1] so value outside min/max doesn't exceed dial.
        const ratio = Math.max(0, Math.min(1, (num - min) / (max - min || 1)));
        const angle = Math.PI * (1 - ratio);
        const needle = document.createElementNS("http://www.w3.org/2000/svg", "line");
        needle.setAttribute("class", "c-gauge__needle needle");
        needle.setAttribute("x1", "50"); needle.setAttribute("y1", "90");
        needle.setAttribute("x2", String(50 + 35 * Math.cos(angle)));
        needle.setAttribute("y2", String(90 - 35 * Math.sin(angle)));
        dial.appendChild(needle);
        const hub = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        hub.setAttribute("class", "c-gauge__hub hub");
        hub.setAttribute("cx", "50"); hub.setAttribute("cy", "90"); hub.setAttribute("r", "4");
        dial.appendChild(hub);
      }
      // value element (meter)
      const valueEl = this.ensure(".c-gauge__value", () => { const el = document.createElement("div"); el.className = "c-gauge__value"; el.setAttribute("part", "value"); return el; });
      valueEl.textContent = formatValue(String(num), this.getAttribute("format"), this.getAttribute("locale")) + (this.getAttribute("unit") ? " " + this.getAttribute("unit") : "");
      valueEl.setAttribute("role", "meter");
// Clamp aria-valuenow to [min,max] so value>max doesn't announce above valuemax — needle already clamped, ARIA wasn't.
      const ariaNow = Math.max(min, Math.min(max, num));
      valueEl.setAttribute("aria-valuenow", String(ariaNow));
      valueEl.setAttribute("aria-valuemin", String(min));
      valueEl.setAttribute("aria-valuemax", String(max));
      if (heading) {
        // labelledby
        if (!valueEl.id) valueEl.id = contourId("gauge-value");
      }
      if (band) {
        valueEl.setAttribute("aria-valuetext", num + ", " + (band.label || (">= " + band.value)));
      } else {
        valueEl.setAttribute("aria-valuetext", String(num));
      }
      // aria-labelledby / aria-label
      const titleEl = this.querySelector(".c-gauge__title");
      if (titleEl) {
        if (!titleEl.id) titleEl.id = contourId("gauge-title");
        valueEl.setAttribute("aria-labelledby", titleEl.id);
        valueEl.removeAttribute("aria-label");
      } else {
        valueEl.removeAttribute("aria-labelledby");
        if (heading) valueEl.setAttribute("aria-label", heading);
        else valueEl.setAttribute("aria-label", valueEl.textContent || "Gauge");
      }
      // band word
      const bandEl = this.querySelector(".c-gauge__band");
      if (band) {
        const b = this.ensure(".c-gauge__band", () => { const el = document.createElement("div"); el.className = "c-gauge__band"; el.setAttribute("part", "band"); return el; });
        b.textContent = band.label || (">= " + band.value);
      } else {
        if (bandEl) bandEl.remove();
      }
      // description
      if (description) {
        let d = this.querySelector(".c-gauge__desc");
        if (!d) { d = document.createElement("div"); d.className = "c-gauge__desc"; this.appendChild(d); }
        d.textContent = description;
      }
    }
    enhance() {}
  }
define("contour-gauge", ContourGauge);
/**
 * Axis: web component wrapper.
 * Attributes: `orientation`, `values`, `ticks`, `format`, `locale`, `padding`, `min`, `max`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourAxis extends ContourBase {
    static get observed() { return ["orientation", "values", "ticks", "format", "locale", "min", "max", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { orientation: { attribute: "orientation" }, values: { attribute: "values" }, ticks: { attribute: "ticks" }, format: { attribute: "format" }, locale: { attribute: "locale" }, min: { attribute: "min" }, max: { attribute: "max" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-axis");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "axis", "Axis"));
      const orientation = this.getAttribute("orientation") || "horizontal";
      this.classList.toggle("c-axis--horizontal", orientation === "horizontal");
      this.classList.toggle("c-axis--vertical", orientation === "vertical");
      if (orientation === "horizontal") this.setAttribute("part", "axis-x");
      else this.setAttribute("part", "axis-y");
      wireStates(this);
      loadRemote(this, ["values"]);
      if (renderStates(this, "axis")) return;
      // parse values
      let values = [];
      const vAttr = this.getAttribute("values");
      if (vAttr) { try { values = JSON.parse(vAttr); } catch (e) { values = vAttr.split(",").map((x) => x.trim()); } }
      const ticks = parseInt(this.getAttribute("ticks") || "0", 10) || values.length;
      // Slotted content support: authored .c-axis__tick children take
      // precedence over the JSON `values` attribute.
      const authoredTicks = Array.from(this.querySelectorAll(":scope > .c-axis__tick"));
// R24-34: the generated-ticks branch pins each tick to its value's position. Toggle the host class so the sheet can switch the tick layout from flex (authored children) to absolute (value-positioned).
      this.classList.toggle("c-axis--value-ticks", !authoredTicks.length);
      if (authoredTicks.length) {
        // keep authored ticks, just ensure labels are formatted
        authoredTicks.forEach((tick) => {
          const label = tick.querySelector(".c-axis__label");
          if (label && !label.textContent) label.textContent = tick.textContent;
        });
      } else {
        // clear
        Array.from(this.querySelectorAll(".c-axis__tick")).forEach((n) => n.remove());
        const list = values.length ? values : Array.from({ length: ticks }, (_, i) => i);
// Position ticks by VALUE, not flex spacing: old justify-content:space-between lied about tick positions; compute range from min/max and pin each tick to its value's position.
        const nums = list.map((v) => Number(v)).filter(Number.isFinite);
        let lo = nums.length ? Math.min(...nums) : 0;
        let hi = nums.length ? Math.max(...nums) : 0;
        const minAttr = parseFloat(this.getAttribute("min"));
        const maxAttr = parseFloat(this.getAttribute("max"));
        if (Number.isFinite(minAttr)) lo = minAttr;
        if (Number.isFinite(maxAttr)) hi = maxAttr;
        const range = (hi - lo) || 1;
        list.forEach((v) => {
          const tick = document.createElement("span");
          tick.className = "c-axis__tick";
          const label = document.createElement("span");
          label.className = "c-axis__label";
          label.textContent = formatValue(String(v), this.getAttribute("format"), this.getAttribute("locale"));
          label.title = label.textContent;
          tick.appendChild(label);
          // R24-34: `--tick-pos` is the value's share of the range, in percent.
          // The sheet's `.c-axis__tick` rule reads it to place the tick.
          const n = Number(v);
          tick.style.setProperty("--tick-pos", Number.isFinite(n) ? (((n - lo) / range) * 100) + "%" : "0%");
          this.appendChild(tick);
        });
      }
    }
    enhance() {}
  }
define("contour-axis", ContourAxis);
/**
 * Brush: web component wrapper.
 * Attributes: `start`, `end`, `min`, `max`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourBrush extends ContourBase {
    static get observed() { return ["start", "end", "min", "max", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { start: { attribute: "start" }, end: { attribute: "end" }, min: { attribute: "min" }, max: { attribute: "max" }, src: { attribute: "src" } }; }
// The selection as a numeric pair in the track's own units. `start`/`end` stay the attribute strings; `range` is the shape a cross-filter consumer wants, and libreship's histogram binder reads it.
    _rangeValue() {
      const start = parseFloat(this.getAttribute("start"));
      const end = parseFloat(this.getAttribute("end"));
      return Number.isFinite(start) && Number.isFinite(end) ? [start, end] : null;
    }
// R24-153: one numeric detail shape for every brush event. `start`/`end`/`value` are numbers (the track's own units), never the raw attribute strings, so a consumer reading `detail.start` gets a number on the pointer path and the keyboard path alike.
    _brushDetail() {
      const r = this._rangeValue();
      return { start: r ? r[0] : null, end: r ? r[1] : null, value: r ? r[1] : null, range: r };
    }
    render() {
      this.classList.add("c-brush");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "brush-selection", "Brush selection"));
      wireStates(this);
      loadRemote(this, []);
      if (renderStates(this, "brush")) return;
      let sel = this.querySelector(".c-brush__selection");
      if (!sel) { sel = document.createElement("div"); sel.className = "c-brush__selection"; this.appendChild(sel); }
      const start = parseFloat(this.getAttribute("start") || "0");
      const end = parseFloat(this.getAttribute("end") || "100");
      const min = parseFloat(this.getAttribute("min") || "0");
      const max = parseFloat(this.getAttribute("max") || "100");
      const range = max - min || 1;
      const left = ((start - min) / range) * 100;
      const width = ((end - start) / range) * 100;
      sel.style.insetInlineStart = left + "%";
      sel.style.inlineSize = width + "%";
      // handles
      ["start","end"].forEach((h) => {
        let handle = this.querySelector(".c-brush__handle--" + h);
        if (!handle) { handle = document.createElement("div"); handle.className = "c-brush__handle c-brush__handle--" + h; this.appendChild(handle); }
        const val = h === "start" ? start : end;
        handle.style.insetInlineStart = (((val - min) / range) * 100) + "%";
// Brush handles are focusable sliders (APG dual-slider); keyboard users adjust range in track units, aria-valuenow synced on render.
        handle.setAttribute("role", "slider");
        handle.setAttribute("tabindex", "0");
        handle.setAttribute("aria-valuemin", String(min));
        handle.setAttribute("aria-valuemax", String(max));
        handle.setAttribute("aria-valuenow", String(val));
        handle.setAttribute("aria-label", h === "start" ? "Start" : "End");
      });
    }
    enhance() {
      if (this._wiredBrush) return;
      this._wiredBrush = true;
      let dragging = null;
      const min = () => parseFloat(this.getAttribute("min") || "0");
      const max = () => parseFloat(this.getAttribute("max") || "100");
      const toValue = (clientX) => {
        const r = this.getBoundingClientRect();
        // R34-09: in RTL the logical start is at the right, so the physical
        // ratio is mirrored — the pointer maps to the same track unit either way.
        const rtl = (this.ownerDocument.defaultView ? this.ownerDocument.defaultView.getComputedStyle(this).direction : "ltr") === "rtl";
        const ratio = rtl ? (r.right - clientX) / (r.width || 1) : (clientX - r.left) / (r.width || 1);
        return min() + Math.max(0, Math.min(1, ratio)) * (max() - min());
      };
      this.addEventListener("pointerdown", (e) => {
        const handle = e.target && e.target.classList && e.target.classList.contains("c-brush__handle") ? e.target : null;
        dragging = handle ? (handle.classList.contains("c-brush__handle--start") ? "start" : "end") : "move";
        try { this.setPointerCapture(e.pointerId); } catch (err) {}
        this.dispatchEvent(new CustomEvent("contour:brush-start", { bubbles: true, composed: true, detail: this._brushDetail() }));
      });
      this.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const v = toValue(e.clientX);
        const mn = min(), mx = max(), range = mx - mn || 1;
        const sel = this.querySelector(".c-brush__selection");
        let ns = parseFloat(this.getAttribute("start") || "0");
        let ne = parseFloat(this.getAttribute("end") || "100");
        if (dragging === "start") {
          ns = Math.min(v, ne);
        } else if (dragging === "end") {
          ne = Math.max(v, ns);
        } else {
          const width = ne - ns;
          ns = v - width / 2;
          ne = v + width / 2;
          if (ns < mn) { ne += mn - ns; ns = mn; }
          if (ne > mx) { ns -= ne - mx; ne = mx; }
        }
        ns = Math.max(mn, Math.min(mx, ns));
        ne = Math.max(mn, Math.min(mx, ne));
        // update DOM directly to avoid re-render during drag
        if (sel) {
          sel.style.insetInlineStart = (((ns - mn) / range) * 100) + "%";
          sel.style.inlineSize = (((ne - ns) / range) * 100) + "%";
        }
        const sh = this.querySelector(".c-brush__handle--start");
        const eh = this.querySelector(".c-brush__handle--end");
        if (sh) sh.style.insetInlineStart = (((ns - mn) / range) * 100) + "%";
        if (eh) eh.style.insetInlineStart = (((ne - mn) / range) * 100) + "%";
        // stash pending values
        this._brushPending = { start: ns, end: ne };
        this.dispatchEvent(new CustomEvent("contour:brush", { bubbles: true, composed: true, detail: { start: ns, end: ne, value: ns, range: [ns, ne] } }));
      });
      this.addEventListener("pointerup", (e) => {
        if (!dragging) return;
        dragging = null;
        const p = this._brushPending;
        if (p) {
          this.setAttribute("start", String(p.start));
          this.setAttribute("end", String(p.end));
          this._brushPending = null;
        }
        this.dispatchEvent(new CustomEvent("contour:brush-end", { bubbles: true, composed: true, detail: this._brushDetail() }));
        this.dispatchEvent(new CustomEvent("contour:brush", { bubbles: true, composed: true, detail: this._brushDetail() }));
      });
// Cancelled pointer never fires pointerup; without re-render, handles stay mid-drag (F-RO13). Re-render snaps handles to committed range.
      this.addEventListener("pointercancel", () => {
        if (!dragging) return;
        dragging = null;
        this._brushPending = null;
        this.requestRender();
      });
// Keyboard: focused handle is a slider; arrows/UpDown step, Home/End jump bounds, Enter/Space commits — each adjustment is a full transaction (start→brush→end) with numeric detail matching pointer path.
      this.addEventListener("keydown", (e) => {
        const handle = e.target && e.target.classList && e.target.classList.contains("c-brush__handle") ? e.target : null;
        const which = handle ? (handle.classList.contains("c-brush__handle--start") ? "start" : "end") : null;
        const mn = min(), mx = max();
        const step = (mx - mn) / 100 || 1;
        let ns = parseFloat(this.getAttribute("start") || "0");
        let ne = parseFloat(this.getAttribute("end") || "100");
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:brush-start", { bubbles: true, composed: true, detail: this._brushDetail() }));
          this.dispatchEvent(new CustomEvent("contour:brush-end", { bubbles: true, composed: true, detail: this._brushDetail() }));
          return;
        }
        let handled = true;
        // R34-09: in RTL the arrow keys follow the logical direction.
        const rtl = (this.ownerDocument.defaultView ? this.ownerDocument.defaultView.getComputedStyle(this).direction : "ltr") === "rtl";
        const leftKey = rtl ? "ArrowRight" : "ArrowLeft";
        const rightKey = rtl ? "ArrowLeft" : "ArrowRight";
        if (e.key === leftKey || e.key === "ArrowDown") {
          if (which === "start") ns -= step;
          else if (which === "end") ne -= step;
          else { const w = ne - ns; ns -= step; ne = ns + w; }
        } else if (e.key === rightKey || e.key === "ArrowUp") {
          if (which === "start") ns += step;
          else if (which === "end") ne += step;
          else { const w = ne - ns; ne += step; ns = ne - w; }
        } else if (e.key === "Home") {
          if (which === "end") ne = ns; else ns = mn;
        } else if (e.key === "End") {
          if (which === "start") ns = ne; else ne = mx;
        } else handled = false;
        if (!handled) return;
        e.preventDefault();
        ns = Math.max(mn, Math.min(mx, ns));
        ne = Math.max(mn, Math.min(mx, ne));
        if (ns > ne) { const t = ns; ns = ne; ne = t; }
        this.dispatchEvent(new CustomEvent("contour:brush-start", { bubbles: true, composed: true, detail: this._brushDetail() }));
        this.setAttribute("start", String(ns));
        this.setAttribute("end", String(ne));
        this.dispatchEvent(new CustomEvent("contour:brush", { bubbles: true, composed: true, detail: this._brushDetail() }));
        this.dispatchEvent(new CustomEvent("contour:brush-end", { bubbles: true, composed: true, detail: this._brushDetail() }));
      });
      // Cross-filter contract (R16-16): clear-all resets brush range.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("start") || this.hasAttribute("end")) {
          this.removeAttribute("start");
          this.removeAttribute("end");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "brush", filter: { start: null, end: null } } }));
          this.requestRender();
        }
      });
    }
  }
define("contour-brush", ContourBrush);
/**
 * Stacked Bar: web component wrapper.
 * Attributes: `segments`, `values`, `colors`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `normalize`.
 */
class ContourStackedBar extends ContourBase {
    static get observed() { return ["segments", "values", "colors", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "max", "no-cache", "selected"]; }
    static get properties() { return { segments: { attribute: "segments" }, values: { attribute: "values" }, colors: { attribute: "colors" }, selected: { attribute: "selected" }, src: { attribute: "src" }, max: { attribute: "max" } }; }
    render() {
      this.classList.add("c-stacked-bar");
      // The segments are selectable marks, not decoration: role=img would make
      // them presentational, so a named group holds focusable buttons and
      // `enhance()` emits `contour:select` (same contract as time-series).
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "stacked-bar", "Stacked bar"));
      wireStates(this);
      loadRemote(this, ["segments", "values"]);
      if (renderStates(this, "stacked-bar")) return;
      Array.from(this.querySelectorAll(".c-stacked-bar__segment")).forEach((n) => n.remove());
      // Slotted content support: authored .c-stacked-bar__segment children take
      // precedence over the JSON `segments` attribute.
      const authoredSegments = Array.from(this.querySelectorAll(":scope > .c-stacked-bar__segment"));
      let segments = [];
      if (authoredSegments.length) {
        segments = authoredSegments.map((el) => ({
          label: el.getAttribute("data-title") || el.getAttribute("title") || el.textContent || "",
          value: parseFloat(el.style.inlineSize) || 0,
          color: (el.dataset && el.dataset.color) || el.style.background || undefined,
        }));
        authoredSegments.forEach((el) => el.remove());
      } else {
        const sAttr = this.getAttribute("segments");
        if (sAttr) { segments = parseArrayAttr(this, "segments", warnBadJson); }
      }
      const values = segments.map((seg) => (typeof seg === "object" ? (seg.value || 0) : Number(seg) || 0));
      const hasNegative = values.some((v) => v < 0);
      const posSum = values.filter((v) => v > 0).reduce((a, b) => a + b, 0);
      const negSum = Math.abs(values.filter((v) => v < 0).reduce((a, b) => a + b, 0));
      const totalAbs = posSum + negSum;
      const sideMax = Math.max(posSum, negSum, 1);
      const scale = Math.max(1, parseFloat(this.getAttribute("max")) || (hasNegative ? sideMax : totalAbs));
      this.querySelectorAll(".c-stacked-bar__track").forEach((n) => n.remove());
      const makeSegment = (seg, i, widthPct) => {
        const v = values[i];
        const el = document.createElement("div");
        el.className = "c-stacked-bar__segment" + (v === 0 ? " c-stacked-bar__segment--zero" : "");
        el.style.inlineSize = widthPct + "%";
        el.style.background = safeColor((typeof seg === "object" && seg.color) ? seg.color : "var(--chart-" + ((i % 8) + 1) + ")");
        el.dataset.color = (typeof seg === "object" && seg.color) ? seg.color : el.style.background;
        const label = typeof seg === "object" ? (seg.label || "") : "";
        el.setAttribute("data-title", label + " " + v);
        el.dataset.index = String(i);
        el.dataset.value = String(v);
        el.dataset.label = label;
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "-1");
        el.setAttribute("aria-label", (label ? label + ": " : "") + v);
        // Selected-segment contract (P18): controlled `selected` (index or label) marks the segment; click updates it.
        const selRaw = this._stackedSelected !== undefined ? this._stackedSelected : this.getAttribute("selected");
        const isSel = selRaw !== null && (String(i) === selRaw || label === selRaw);
        el.classList.toggle("is-selected", isSel);
        if (isSel) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current");
        return el;
      };
      if (hasNegative) {
        this.classList.add("c-stacked-bar--diverging");
        const negTrack = document.createElement("div");
        negTrack.className = "c-stacked-bar__track c-stacked-bar__track--neg";
        const posTrack = document.createElement("div");
        posTrack.className = "c-stacked-bar__track";
        segments.forEach((seg, i) => {
          const v = values[i];
          if (v === 0) return;
          const width = (Math.abs(v) / scale) * 100;
          (v < 0 ? negTrack : posTrack).appendChild(makeSegment(seg, i, width));
        });
        this.appendChild(negTrack);
        this.appendChild(posTrack);
      } else {
        this.classList.remove("c-stacked-bar--diverging");
        const track = document.createElement("div");
        track.className = "c-stacked-bar__track";
        segments.forEach((seg, i) => track.appendChild(makeSegment(seg, i, (values[i] / scale) * 100)));
        this.appendChild(track);
      }
      if (!segments.length) renderEmpty(this, "stacked-bar");
      // Roving entry point: one tab stop for the stack, arrows move within it.
      const marks = this.querySelectorAll(".c-stacked-bar__segment");
      marks.forEach((el, i) => el.setAttribute("tabindex", i === 0 ? "0" : "-1"));
    }
    enhance() {
      if (this._wiredStackedBar) return;
      this._wiredStackedBar = true;
      const marks = () => Array.from(this.querySelectorAll(".c-stacked-bar__segment"));
      const emit = (mark) => {
        const idx = Number(mark.dataset.index || "0");
        this._stackedSelected = String(idx);
        marks().forEach((m) => { const on = m === mark; m.classList.toggle("is-selected", on); if (on) m.setAttribute("aria-current", "true"); else m.removeAttribute("aria-current"); });
        this.dispatchEvent(new CustomEvent("contour:select", {
          bubbles: true,
          composed: true,
          detail: {
            index: Number(mark.dataset.index || "0"),
            key: mark.dataset.label || String(mark.dataset.index || "0"),
            label: mark.dataset.label || "",
            value: Number(mark.dataset.value || "0"),
          },
        }));
      };
      this.addEventListener("click", (e) => {
        const mark = e.target && e.target.closest ? e.target.closest(".c-stacked-bar__segment") : null;
        if (!mark || !this.contains(mark)) return;
        emit(mark);
      });
      this.addEventListener("keydown", (e) => {
        const mark = e.target && e.target.closest ? e.target.closest(".c-stacked-bar__segment") : null;
        if (!mark || !this.contains(mark)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          emit(mark);
          return;
        }
        const all = marks();
        navKey(e, all, {
          wrap: false,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => all.forEach((m, j) => m.setAttribute("tabindex", j === i ? "0" : "-1")),
        });
      });
    }
  }
define("contour-stacked-bar", ContourStackedBar);
/**
 * Category: web component wrapper.
 * Attributes: `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 * R24-35: `search` is a clear-all signal (read in the clear-all handler, not
 * render()), so it stays in `observed` to satisfy the reads-but-observes arm;
 * it is not a reflected property.
 */
class ContourCategory extends ContourBase {
    static get observed() { return ["items", "search", "selected", "label", "list-label", "aria-label", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "note", "limit", "sort", "format", "locale", "unit", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, selected: { attribute: "selected" }, label: { attribute: "label" }, "list-label": { attribute: "list-label" }, src: { attribute: "src" }, note: { attribute: "note" }, limit: { attribute: "limit" }, sort: { attribute: "sort" }, format: { attribute: "format" }, locale: { attribute: "locale" }, unit: { attribute: "unit" } }; }
    render() {
      this.classList.add("c-category");
      const searchAttr = this.getAttribute("search");
      // U-35: a search field may not be a child of role="listbox" (only options
      // are allowed), so with `search` the host becomes a group and the options
      // move into a named inner listbox beside the field.
      this.setAttribute("role", searchAttr !== null ? "group" : "listbox");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("list-label") || this.getAttribute("label") || labelText(this, "category", "Category"));
      this._categoryListEl = null;
      if (searchAttr !== null) {
        const s = this.ensure(".c-category__search", () => { const el = document.createElement("input"); el.type = "search"; el.className = "c-input c-category__search"; return el; });
        s.setAttribute("aria-label", labelText(this, "search-categories", "Search categories"));
        s.placeholder = (searchAttr && !/^(true|on|1)$/i.test(searchAttr)) ? searchAttr : labelText(this, "search", "Search…");
        if (this._categoryQuery && document.activeElement !== s) s.value = this._categoryQuery;
        const listEl = this.ensure(".c-category__list", () => { const el = document.createElement("div"); el.className = "c-category__list"; el.setAttribute("role", "listbox"); return el; });
        listEl.setAttribute("role", "listbox");
        listEl.setAttribute("aria-label", this.getAttribute("list-label") || this.getAttribute("label") || this.getAttribute("aria-label") || labelText(this, "category", "Category"));
        this._categoryListEl = listEl;
      } else {
        const s = this.querySelector(".c-category__search");
        if (s) s.remove();
        const listEl = this.querySelector(".c-category__list");
        if (listEl) listEl.remove();
      }
      wireStates(this);
      loadRemote(this, ["items"]);
      if (renderStates(this, "category")) return;
      // U-24: remove only generated items; authored .c-category__item children are
      // adopted in place (they used to be deleted before they were read, so the
      // authored path never worked).
      Array.from(this.querySelectorAll('.c-category__item[data-generated="true"]')).forEach((n) => n.remove());
      const authoredItems = Array.from(this.querySelectorAll(".c-category__item"));
      const usingAuthored = authoredItems.length > 0;
      let items = [];
      if (usingAuthored) {
        items = authoredItems.map((el) => {
          const lbl = el.querySelector(".c-category__label");
          const valEl = el.querySelector(".c-category__value");
          const numeric = valEl ? Number(String(valEl.textContent).replace(/[^\d.-]/g, "")) : 0;
          return { label: (lbl ? lbl.textContent : el.textContent).trim(), value: Number.isFinite(numeric) ? numeric : 0, color: el.dataset.color || undefined, shape: el.dataset.shape || undefined };
        });
      } else {
        const iAttr = this.getAttribute("items");
        if (iAttr) { items = parseArrayAttr(this, "items", warnBadJson); }
        // Top-N + sort (CARTO-inspired) for JSON items only; authored order is the author's.
        const sort = this.getAttribute("sort") || "value-desc";
        items.sort((a, b) => {
          const va = (typeof a === "object") ? (a.value || 0) : (Number(a) || 0);
          const vb = (typeof b === "object") ? (b.value || 0) : (Number(b) || 0);
          const la = (typeof a === "object") ? (a.label || a.name || "") : String(a);
          const lb = (typeof b === "object") ? (b.label || b.name || "") : String(b);
          if (sort === "value-asc") return va - vb;
          if (sort === "alpha-asc") return String(la).localeCompare(String(lb));
          if (sort === "alpha-desc") return String(lb).localeCompare(String(la));
          return vb - va; // value-desc (default)
        });
        const limit = parseInt(this.getAttribute("limit") || "0", 10);
        if (limit > 0) items = items.slice(0, limit);
      }
      // R31-60: scale bars against the largest MAGNITUDE, so a negative value
      // produces a positive-width bar (a negative inline-size is invalid CSS
      // and rendered nothing) and the sign is carried by the formatted value.
      const max = items.reduce((m, it) => Math.max(m, Math.abs(typeof it === "object" ? (it.value || 0) : Number(it) || 0)), 0) || 1;
      // U-24: controlled selected values (JSON array or comma list), matched by
      // label, key or value. The host owns selection; a click still emits contour:select.
      const selectedRaw = this.getAttribute("selected");
      let selectedSet = new Set();
      if (selectedRaw) {
        try { const p = JSON.parse(selectedRaw); selectedSet = new Set((Array.isArray(p) ? p : [selectedRaw]).map(String)); }
        catch (e) { selectedSet = new Set(selectedRaw.split(",").map((s) => s.trim()).filter(Boolean)); }
      }
      const entryValue = (it) => (typeof it === "object") ? (it.value || 0) : (Number(it) || 0);
      const entryLabel = (it) => (typeof it === "object") ? (it.label || it.name || "") : String(it);
      const entryKey = (it) => typeof it === "object" ? String(it.key != null ? it.key : (it.label || it.name || "")) : String(it);
      const isSelectedEntry = (it) => selectedSet.has(entryKey(it)) || selectedSet.has(String(entryValue(it))) || selectedSet.has(String(entryLabel(it)));
      const decorate = (el, it, idx, keepAuthorLabel) => {
        const value = entryValue(it);
        const label = entryLabel(it);
        // Per-item colour/shape slots (P3): item.color tints the bar; item.shape adds a marker class + data-shape.
        const itemColor = (typeof it === "object" && it) ? (it.color || it.colour) : null;
        const itemShape = (typeof it === "object" && it) ? (it.shape || it.marker || it.glyph) : null;
        if (itemColor) { const safe = safeColor(itemColor); if (safe) el.style.setProperty("--category-color", safe); }
        if (itemShape) { el.dataset.shape = String(itemShape); el.classList.add("c-category__item--shape-" + String(itemShape).replace(/[^a-z0-9-]/gi, "")); }
        el.setAttribute("role", "option");
        const sel = isSelectedEntry(it);
        el.setAttribute("aria-selected", sel ? "true" : "false");
        el.classList.toggle("is-selected", sel);
        // U-24: the option's accessible name carries label + value unless the
        // author already named the authored element.
        if (!keepAuthorLabel || !el.hasAttribute("aria-label")) {
          el.setAttribute("aria-label", String(label) + ": " + formatValue(value, this.getAttribute("format"), this.getAttribute("locale"), this.getAttribute("unit")));
        }
        el.setAttribute("tabindex", idx === 0 ? "0" : "-1");
      };
      if (usingAuthored) {
        const mount = this._categoryListEl || this;
        authoredItems.forEach((el, idx) => {
          decorate(el, items[idx], idx, true);
          if (el.parentNode !== mount) mount.appendChild(el);
        });
      } else {
        items.forEach((it, idx) => {
          const value = entryValue(it);
          const label = entryLabel(it);
          const item = document.createElement("div");
          item.className = "c-category__item";
          item.dataset.generated = "true";
          decorate(item, it, idx, false);
          const lbl = document.createElement("span");
          lbl.className = "c-category__label";
          lbl.textContent = label;
          const barWrap = document.createElement("div");
          barWrap.style.flex = "1";
          const bar = document.createElement("div");
          bar.className = "c-category__bar";
          bar.style.inlineSize = ((Math.abs(value) / max) * 100) + "%";
          barWrap.appendChild(bar);
          const val = document.createElement("span");
          val.className = "c-category__value";
          val.textContent = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"), this.getAttribute("unit"));
          item.appendChild(lbl);
          item.appendChild(barWrap);
          item.appendChild(val);
          (this._categoryListEl || this).appendChild(item);
        });
      }
      if (!items.length) renderEmpty(this, "category");
      // U-35: re-apply the search filter after a re-render.
      if (this._categoryQuery) {
        const q = this._categoryQuery.toLowerCase().trim();
        this.querySelectorAll(".c-category__item").forEach((it) => {
          const lbl = (it.querySelector(".c-category__label") ? it.querySelector(".c-category__label").textContent : it.textContent) || "";
          it.hidden = q !== "" && !lbl.toLowerCase().includes(q);
        });
      }
      const note = this.getAttribute("note");
      let noteEl = this.querySelector(".c-category__note");
      if (note) {
        if (!noteEl) { noteEl = document.createElement("div"); noteEl.className = "c-category__note"; this.appendChild(noteEl); }
        noteEl.textContent = note;
      } else if (noteEl) {
        noteEl.remove();
      }
    }
    enhance() {
      if (this._wiredCategory) return;
      this._wiredCategory = true;
      const items = () => Array.from(this.querySelectorAll(".c-category__item"));
      const showTip = (e) => {};
      // U-35: filter the list as the search field is typed.
      this.addEventListener("input", (e) => {
        const s = e.target && e.target.closest ? e.target.closest(".c-category__search") : null;
        if (!s || !this.contains(s)) return;
        this._categoryQuery = s.value;
        const q = s.value.toLowerCase().trim();
        items().forEach((it) => {
          const lbl = (it.querySelector(".c-category__label") ? it.querySelector(".c-category__label").textContent : it.textContent) || "";
          it.hidden = q !== "" && !lbl.toLowerCase().includes(q);
        });
        this.dispatchEvent(new CustomEvent("contour:filter", { bubbles: true, composed: true, detail: { query: s.value } }));
      });
      this.addEventListener("click", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-category__item") : null;
        if (!item || !this.contains(item)) return;
        const all = items();
        const idx = all.indexOf(item);
        all.forEach((o, i) => { o.setAttribute("aria-selected", i === idx ? "true" : "false"); o.classList.toggle("is-selected", i === idx); });
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx, label: item.querySelector(".c-category__label") ? item.querySelector(".c-category__label").textContent : item.textContent.trim() } }));
      });
      this.addEventListener("keydown", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-category__item") : null;
        if (!item || !this.contains(item)) return;
        const all = items();
        const idx = all.indexOf(item);
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          all.forEach((o, i) => { o.setAttribute("aria-selected", i === idx ? "true" : "false"); o.classList.toggle("is-selected", i === idx); });
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx, label: item.querySelector(".c-category__label") ? item.querySelector(".c-category__label").textContent : item.textContent.trim() } }));
          return;
        }
        navKey(e, all, {
          wrap: false,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => all.forEach((it, j) => it.setAttribute("tabindex", j === i ? "0" : "-1")),
          onKey: () => {
            if (e.key === "Enter" || e.key === " ") {
              const idx2 = all.indexOf(document.activeElement);
              all.forEach((o, j) => { o.setAttribute("aria-selected", j === idx2 ? "true" : "false"); o.classList.toggle("is-selected", j === idx2); });
              this.dispatchEvent(new CustomEvent("contour:select", {
                bubbles: true,
                composed: true,
                detail: {
                  index: idx2,
                  label: document.activeElement.querySelector(".c-category__label")
                    ? document.activeElement.querySelector(".c-category__label").textContent
                    : document.activeElement.textContent.trim()
                }
              }));
            }
          }
        });
      });
      // Cross-filter contract (R16-16): clear-all resets search filter.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("search")) {
          this.removeAttribute("search");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "category", filter: { search: null } } }));
        }
      });
    }
  }
define("contour-category", ContourCategory);
