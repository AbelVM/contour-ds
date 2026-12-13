import { ContourBase, define, contourId, cssLength , warnBadJson, labelText, applyLabel, onDispose } from './core.mjs';
import { wireCombobox } from './behaviours.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';


  /**
 * Range: a native `<input type=range>` wrapper with optional dual-handle range
 * mode (`range`, `low`, `high`) and a sparkline canvas (`sparkline`). Form
 * associated; emits `contour:input` / `contour:change` with the current value
 * (or `{low, high}` in range mode). Renders a `--fill` custom property for the
 * filled track.
 */
class ContourRange extends ContourBase {
    static get observed() { return ["min", "max", "value", "low", "high", "range", "sparkline", "label", "disabled", "error", "help", "name", "step", "show-inputs"]; }
    static get formAssociated() { return true; }
    static get properties() { return { min: { attribute: "min" }, max: { attribute: "max" }, value: { attribute: "value" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, name: { attribute: "name" }, step: { attribute: "step" } }; }
     render() {
       this.classList.add("c-range");
       const min = this.getAttribute("min") || "0";
       const max = this.getAttribute("max") || "100";
       const rangeMode = this.hasAttribute("range") || this.hasAttribute("low") || this.hasAttribute("high");
       // sparkline canvas
        const spark = this.getAttribute("sparkline");
        if (spark) {
          let canvas = this.querySelector(".c-range__sparkline");
          if (!canvas) { canvas = document.createElement("canvas"); canvas.className = "c-range__sparkline"; canvas.setAttribute("part", "sparkline-canvas"); canvas.setAttribute("aria-hidden", "true"); this.insertBefore(canvas, this.firstChild); }
          // R31-67: the canvas was created but never painted. Draw the series.
          this._drawRangeSpark(canvas, spark);
        } else {
          const c = this.querySelector(".c-range__sparkline");
          if (c) c.remove();
        }
       if (rangeMode) {
         // R32-04: drop the previous single-thumb input when switching into dual
         // mode, otherwise it lingers beside the low/high pair. Keep focus on the
         // control by moving it to the low thumb if the removed input held it.
         const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
         const singleHadFocus = !!single && this.ownerDocument.activeElement === single;
         if (single) single.remove();
         let lowInput = this.querySelector("input.c-range__low");
         if (!lowInput) { lowInput = document.createElement("input"); lowInput.type = "range"; lowInput.className = "c-range c-range__low"; lowInput.setAttribute("part", "input"); this.appendChild(lowInput); }
         let highInput = this.querySelector("input.c-range__high");
         if (!highInput) { highInput = document.createElement("input"); highInput.type = "range"; highInput.className = "c-range c-range__high"; highInput.setAttribute("part", "input"); this.appendChild(highInput); }
         lowInput.min = min; lowInput.max = max;
         highInput.min = min; highInput.max = max;
         const step = this.getAttribute("step");
         if (step) { lowInput.step = step; highInput.step = step; } else { lowInput.removeAttribute("step"); highInput.removeAttribute("step"); }
         if (this.hasAttribute("disabled")) { lowInput.setAttribute("disabled", ""); highInput.setAttribute("disabled", ""); } else { lowInput.removeAttribute("disabled"); highInput.removeAttribute("disabled"); }
         const lowVal = this.getAttribute("low") || min;
         const highVal = this.getAttribute("high") || max;
         if (this._rangeUserLow !== null && this._rangeAttrLowAtDirty === (this.getAttribute("low") || min)) lowInput.value = this._rangeUserLow;
         else { lowInput.value = lowVal; this._rangeUserLow = null; this._rangeAttrLowAtDirty = null; }
          if (this._rangeUserHigh !== null && this._rangeAttrHighAtDirty === (this.getAttribute("high") || max)) highInput.value = this._rangeUserHigh;
          else { highInput.value = highVal; this._rangeUserHigh = null; this._rangeAttrHighAtDirty = null; }
          // R34-06: enforce low <= high on first paint too, so an authored or
          // restored crossed pair cannot render an inverted fill.
          this._rangeClamp(lowInput, highInput, null);
         const label = this.getAttribute("label");
         if (label) { lowInput.setAttribute("aria-label", label + " low"); highInput.setAttribute("aria-label", label + " high"); }
         if (singleHadFocus) lowInput.focus();
// Remove hidden mirrors from previous dual render.
       } else {
         // remove dual inputs and any leftover mirrors from a dual render
         const dualHadFocus = this.contains(this.ownerDocument.activeElement) &&
           !!this.ownerDocument.activeElement.matches("input.c-range__low, input.c-range__high");
         Array.from(this.querySelectorAll("input.c-range__low, input.c-range__high, input[type='hidden'][data-range]")).forEach((n) => n.remove());
         const input = this.ensure("input.c-range", () => { const el = document.createElement("input"); el.type = "range"; el.setAttribute("part", "input"); return el; });
         if (dualHadFocus) input.focus();
         // ensure class
         input.className = "c-range";
         input.type = "range";
         input.min = min;
         input.max = max;
         const step = this.getAttribute("step");
         if (step) input.step = step; else input.removeAttribute("step");
         if (this.hasAttribute("disabled")) input.setAttribute("disabled", ""); else input.removeAttribute("disabled");
         const attrVal = this.getAttribute("value") || "50";
         // Drag write-back suppression (P17): while the user drags, a host re-render that writes `value` back must not move the thumb — the user's value wins until the attribute actually changes to a new value (then _rangeUserValue clears in attributeChangedCallback). contour:input is live, contour:change is commit.
         if (this._rangeUserValue !== null && this._rangeAttrAtDirty === (this.getAttribute("value") || "50")) {
           input.value = this._rangeUserValue;
         } else {
           input.value = attrVal;
           this._rangeUserValue = null;
           this._rangeAttrAtDirty = null;
         }
         const label = this.getAttribute("label");
         if (label) input.setAttribute("aria-label", label);
          else if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "range", "Range"));
         const updateFill = () => {
           const mn = Number(input.min) || 0;
           const mx = Number(input.max) || 100;
           const val = Number(input.value) || 0;
           const pct = mx > mn ? ((val - mn) / (mx - mn)) * 100 : 0;
           input.style.setProperty("--fill", pct + "%");
         };
         updateFill();
         if (!input._fillWired) {
           input._fillWired = true;
            input.addEventListener("input", updateFill);
          }
        }
        // U-26: optional numeric input(s) mirror the slider value(s); the host
        // can omit them entirely (default) for the bare slider.
        if (this.hasAttribute("show-inputs")) {
          const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
          const lowInput = this.querySelector("input.c-range__low");
          const highInput = this.querySelector("input.c-range__high");
          const mkNum = (cls, srcInput, name) => {
            let n = this.querySelector("input." + cls);
            if (!n) { n = document.createElement("input"); n.type = "number"; n.className = "c-range__number " + cls; n.setAttribute("part", "number"); this.appendChild(n); }
            n.min = srcInput.min; n.max = srcInput.max;
            if (srcInput.step) n.step = srcInput.step;
            if (document.activeElement !== n) n.value = srcInput.value;
            n.dataset.rangeFor = srcInput.classList.contains("c-range__low") ? "low" : (srcInput.classList.contains("c-range__high") ? "high" : "single");
            n.setAttribute("aria-label", name);
          };
          if (lowInput && highInput) {
            mkNum("c-range__number--low", lowInput, (this.getAttribute("label") || labelText(this, "range", "Range")) + " low");
            mkNum("c-range__number--high", highInput, (this.getAttribute("label") || labelText(this, "range", "Range")) + " high");
          } else if (single) {
            mkNum("c-range__number--single", single, this.getAttribute("label") || labelText(this, "range", "Range"));
          }
        } else {
          Array.from(this.querySelectorAll(".c-range__number")).forEach((n) => n.remove());
        }
      }
      // R31-67: paint the sparkline series onto the canvas. The canvas has no
      // box until it is laid out, so the first draw waits a frame; a 0-width
      // canvas silently draws nothing.
      _drawRangeSpark(canvas, raw) {
        let nums = [];
        try { const p = JSON.parse(raw); if (Array.isArray(p)) nums = p.map(Number).filter(Number.isFinite); } catch (e) { /* not JSON */ }
        if (nums.length < 2) return;
        const draw = () => {
          if (!canvas.isConnected) return;
          const w = canvas.clientWidth, h = canvas.clientHeight;
          if (!w || !h) return;
          const dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          const ctx = canvas.getContext && canvas.getContext("2d");
          if (!ctx) return;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          const lo = Math.min.apply(null, nums), hi = Math.max.apply(null, nums), range = (hi - lo) || 1;
          const pad = 2;
          const x = (i) => (i / (nums.length - 1)) * (w - pad * 2) + pad;
          const y = (v) => h - pad - ((v - lo) / range) * (h - pad * 2);
          let stroke = "";
          try { stroke = getComputedStyle(this).getPropertyValue("--chart-1").trim(); } catch (e) { /* no computed style */ }
          if (!stroke || /^(var|light-dark)\(/.test(stroke)) stroke = "#1f77b4";
          ctx.beginPath();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = stroke;
          nums.forEach((v, i) => { const px = x(i), py = y(v); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
          ctx.stroke();
        };
        if (typeof requestAnimationFrame === "function") requestAnimationFrame(draw); else draw();
      }
   }
  // patch enhance onto ContourRange
  const _origRangeRender = ContourRange.prototype.render;
   ContourRange.prototype.attributeChangedCallback = function(name, oldValue, newValue) {
     if (name === "value") { this._rangeUserValue = null; this._rangeAttrAtDirty = null; }
     if (name === "low") { this._rangeUserLow = null; this._rangeAttrLowAtDirty = null; }
     if (name === "high") { this._rangeUserHigh = null; this._rangeAttrHighAtDirty = null; }
     return ContourBase.prototype.attributeChangedCallback.call(this, name, oldValue, newValue);
   };
// Form value (R20 T-08): single submits handle value; dual submits two entries via FormData.
   ContourRange.prototype._syncFormValue = function() {
     // jsdom does not implement ElementInternals.setFormValue; a missing API is
     // not a value — skip the sync rather than throw during enhance.
     if (!this._internals || typeof this._internals.setFormValue !== "function") return;
     const low = this.querySelector("input.c-range__low");
     const high = this.querySelector("input.c-range__high");
     if (low && high) {
       const name = this.getAttribute("name");
       if (name) {
         const fd = new FormData();
         fd.append(name, low.value);
         fd.append(name, high.value);
         this._setFormValue(fd);
       } else {
         this._setFormValue(null);
       }
     } else {
       const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
       if (single) this._setFormValue(single.value);
     }
   };
   ContourRange.prototype.formResetCallback = function() {
// Clear user-drag tracking so re-render reads authored defaults under resetting flag.
     this._contourResetting = true;
     try {
       this._rangeUserValue = null; this._rangeAttrAtDirty = null;
       this._rangeUserLow = null; this._rangeAttrLowAtDirty = null;
       this._rangeUserHigh = null; this._rangeAttrHighAtDirty = null;
       if (this.isConnected && this._contourAuthored) this.attributeChangedCallback("__rerender__", null, "");
       this._syncFormValue();
     } finally {
       this._contourResetting = false;
     }
   };
   ContourRange.prototype.formStateRestoreCallback = function(state) {
     if (!this._internals || state === null || state === undefined) return;
     const low = this.querySelector("input.c-range__low");
     const high = this.querySelector("input.c-range__high");
     if (low && high && state instanceof FormData) {
       const vals = state.getAll(this.getAttribute("name"));
       if (vals.length >= 2) { low.value = String(vals[0]); high.value = String(vals[1]); }
     } else {
       const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
       if (single) single.value = String(state);
     }
     this._syncFormValue();
    };
    ContourRange.prototype.enhance = function() {
      if (this._wiredRange) return;
      this._wiredRange = true;
      // R24-59: sync form value on every render, not only after _wiredRange guard.
      this._syncFormValue();
      const sync = () => { this._syncFormValue(); };
      this.addEventListener("input", (e) => {
       // U-26: a numeric mirror drives its slider (which re-emits through this handler).
       const num = e.target && e.target.classList && e.target.classList.contains("c-range__number") ? e.target : null;
       if (num) {
         const which = num.dataset.rangeFor;
         const slider = which === "low" ? this.querySelector("input.c-range__low")
           : which === "high" ? this.querySelector("input.c-range__high")
           : this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
         if (slider) { slider.value = num.value; slider.dispatchEvent(new Event("input", { bubbles: true })); }
         return;
       }
       const low = this.querySelector("input.c-range__low");
       const high = this.querySelector("input.c-range__high");
       const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
        if (low && high && (e.target === low || e.target === high)) {
          // R34-06: the moved thumb cannot cross the other — clamp before read.
          this._rangeClamp(low, high, e.target);
          this._rangeUserLow = low.value;
          this._rangeUserHigh = high.value;
          this._rangeAttrLowAtDirty = this.getAttribute("low") || (this.getAttribute("min") || "0");
          this._rangeAttrHighAtDirty = this.getAttribute("high") || (this.getAttribute("max") || "100");
          sync();
         this._emitForm("contour:input", { low: Number(low.value), high: Number(high.value) });
         this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { low: Number(low.value), high: Number(high.value) } }));
       } else if (single && e.target === single) {
         this._rangeUserValue = single.value;
         this._rangeAttrAtDirty = this.getAttribute("value") || "50";
         sync();
         this._emitForm("contour:input");
       }
     });
     this.addEventListener("change", (e) => {
       const low = this.querySelector("input.c-range__low");
       const high = this.querySelector("input.c-range__high");
       const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
        if (low && high && (e.target === low || e.target === high)) {
          // R34-06: clamp on commit too, so change events never carry crossed values.
          this._rangeClamp(low, high, e.target);
          sync();
         this._emitForm("contour:change", { low: Number(low.value), high: Number(high.value) });
         this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { low: Number(low.value), high: Number(high.value) } }));
       } else if (single && e.target === single) {
         sync();
         this._emitForm("contour:change");
       }
     });
      sync();
    };
   // R34-06: shared dual-range ordering invariant. The moved thumb is clamped to
   // the other so `low <= high` always holds — for the initial paint (moved=null),
   // live input and committed change alike. Without it the two thumbs cross, the
   // fill inverts and the emitted values disagree with what the reader sees.
   ContourRange.prototype._rangeClamp = function(low, high, moved) {
     if (!low || !high) return;
     const lo = Number(low.value), hi = Number(high.value);
     if (moved === low && lo > hi) low.value = high.value;
     else if (moved === high && hi < lo) high.value = low.value;
     else if (moved === null && lo > hi) low.value = high.value;
   };
   define("contour-range", ContourRange);
/**
 * Switch: a `role="switch"` checkbox control with label, required, disabled,
 * error and help states. Form associated; emits `contour:change` on toggle.
 * The input's ::after draws the track; there is no separate track element.
 */
class ContourSwitch extends ContourBase {
    static get observed() { return ["label", "required", "checked", "disabled", "error", "help"]; }
    static get properties() { return { label: { attribute: "label" }, required: { attribute: "required", type: Boolean }, checked: { attribute: "checked", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-switch");
      // Authored default captured before toggle reflects into checked.
      if (this._switchDefaultChecked === undefined) this._switchDefaultChecked = this.hasAttribute("checked");
      const label = this.getAttribute("label");
      // Guide's control is label.c-switch wrapping input; sheet paints track on input.
       const input = this.ensure("input.c-switch__input", () => { const el = document.createElement("input"); el.className = "c-switch__input"; el.type = "checkbox"; return el; });
       input.checked = this.hasAttribute("checked");
       input.setAttribute("role", "switch");
      input.setAttribute("aria-checked", String(input.checked));
      this._setCustomState("data-checked", input.checked);
      // `is-disabled` dims the whole host via opacity, so the label span is not
      // a form control axe can recognise as inactive; aria-disabled marks the
      // component inactive for AT (and exempts the dimmed text from contrast).
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); this.setAttribute("aria-disabled", "true"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); this.removeAttribute("aria-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-switch__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-switch__message"; this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-switch__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
      // Input's ::after draws track; separate track span would be unstyled (R18-41).
      if (label) {
        input.setAttribute("aria-label", label);
        const txt = this.querySelector(":scope > span:not([class])") || (() => { const el = document.createElement("span"); this.appendChild(el); return el; })();
        txt.textContent = label;
      }
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "switch", "Switch"));
    }
    enhance() {
      const input = this.querySelector("input");
      if (input && this._internals) {
        input.setAttribute("aria-checked", String(input.checked));
        this._setCustomState("data-checked", input.checked);
        this._setFormValue(input.checked ? (input.value || "on") : null);
        this._syncValidity(this.hasAttribute("required") && !input.checked);
      }
      if (this._wiredSwitch) return;
      this._wiredSwitch = true;
      // Label activation: host not native label, click text/track toggles input; input click left to platform.
      this.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest("input")) return;
        const inp = this.querySelector("input");
        if (!inp || inp.disabled) return;
        e.preventDefault();
        inp.click();
      });
      this.addEventListener("change", (e) => {
        const inp = this.querySelector("input");
        if (!inp || e.target !== inp || !this._internals) return;
        inp.setAttribute("aria-checked", String(inp.checked));
        this._setCustomState("data-checked", inp.checked);
        this._setCustomState("data-indeterminate", false);
        this.removeAttribute("indeterminate");
        this.toggleAttribute("checked", inp.checked);
        this._setFormValue(inp.checked ? (inp.value || "on") : null);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !inp.checked);
      });
    }
    formResetCallback() {
      // checked reflected on toggle; authored default from first-render capture (R20 T-08).
      this._contourResetting = true;
      try {
        this.toggleAttribute("checked", !!this._switchDefaultChecked);
        const inp = this.querySelector("input");
        if (inp) inp.checked = this.hasAttribute("checked");
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
  define("contour-switch", ContourSwitch);
/**
 * Check: a checkbox (or `type="radio"` when `type` is set) with label, name,
 * value, required, checked, disabled, error and help states. The input's
 * ::after draws the box; there is no separate box element. Form associated;
 * emits `contour:change` on toggle.
 */
class ContourCheck extends ContourBase {
    static get observed() { return ["label", "name", "value", "required", "type", "checked", "indeterminate", "disabled", "error", "help"]; }
    static get properties() { return { label: { attribute: "label" }, name: { attribute: "name" }, value: { attribute: "value" }, required: { attribute: "required", type: Boolean }, type: { attribute: "type" }, checked: { attribute: "checked", type: Boolean }, indeterminate: { attribute: "indeterminate", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-check");
      // Authored default captured before toggle reflects into checked.
      if (this._checkDefaultChecked === undefined) this._checkDefaultChecked = this.hasAttribute("checked");
      const label = this.getAttribute("label");
       const input = this.ensure("input.c-check__input", () => { const el = document.createElement("input"); el.className = "c-check__input"; el.type = this.getAttribute("type") === "radio" ? "radio" : "checkbox"; return el; });
       input.checked = this.hasAttribute("checked");
       input.indeterminate = this.hasAttribute("indeterminate") && !input.checked;
      // Input's ::after draws box; separate box span would be unstyled (R18-41).
      if (label) {
        input.setAttribute("aria-label", label);
        const txt = this.querySelector(":scope > span:not([class])") || (() => { const el = document.createElement("span"); this.appendChild(el); return el; })();
        txt.textContent = label;
      }
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "checkbox", "Checkbox"));
      if (this.hasAttribute("name")) input.name = this.getAttribute("name");
      if (this.hasAttribute("value")) input.value = this.getAttribute("value");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-check__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-check__message"; this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-check__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
    }
    enhance() {
      const input = this.querySelector("input");
      if (input && this._internals) {
        this._setCustomState("data-checked", input.checked);
        this._setCustomState("data-indeterminate", input.indeterminate);
        this._setFormValue(input.checked ? (input.value || "on") : null);
        this._syncValidity(this.hasAttribute("required") && !input.checked);
      }
      if (this._wiredCheck) return;
      this._wiredCheck = true;
      // Label activation: host not native label, click text/box toggles input; input click left to platform.
      this.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest("input")) return;
        const inp = this.querySelector("input");
        if (!inp || inp.disabled) return;
        e.preventDefault();
        inp.click();
      });
      this.addEventListener("change", (e) => {
        const inp = this.querySelector("input");
        if (!inp || e.target !== inp || !this._internals) return;
        this._setCustomState("data-checked", inp.checked);
        this._setCustomState("data-indeterminate", false);
        this.removeAttribute("indeterminate");
        this.toggleAttribute("checked", inp.checked);
        this._setFormValue(inp.checked ? (inp.value || "on") : null);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !inp.checked);
      });
    }
    formResetCallback() {
      // Same default-capture contract as contour-switch (R20 T-08).
      this._contourResetting = true;
      try {
        this.toggleAttribute("checked", !!this._checkDefaultChecked);
        const inp = this.querySelector("input");
        if (inp) inp.checked = this.hasAttribute("checked");
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
  define("contour-check", ContourCheck);
/**
 * Radio: a radio button with label, name, value, required, checked, disabled,
 * error and help states. Form associated; unchecking clears the stale FormData
 * entry. Emits `contour:change` on toggle.
 */
class ContourRadio extends ContourBase {
    static get observed() { return ["label", "name", "value", "required", "checked", "disabled", "error", "help"]; }
    static get properties() { return { label: { attribute: "label" }, name: { attribute: "name" }, value: { attribute: "value" }, required: { attribute: "required", type: Boolean }, checked: { attribute: "checked", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-radio");
      const label = this.getAttribute("label");
       const input = this.ensure("input.c-radio__input", () => { const el = document.createElement("input"); el.className = "c-radio__input"; el.type = "radio"; return el; });
       input.checked = this.hasAttribute("checked");
      if (this.hasAttribute("name")) input.name = this.getAttribute("name");
      if (this.hasAttribute("value")) input.value = this.getAttribute("value");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-radio__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-radio__message"; this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-radio__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
      if (label) {
        input.setAttribute("aria-label", label);
        const txt = this.querySelector(":scope > span:not([class])") || (() => { const el = document.createElement("span"); this.appendChild(el); return el; })();
        txt.textContent = label;
      }
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "radio", "Radio"));
    }
    enhance() {
      const input = this.querySelector("input");
      if (input && this._internals) {
        this._setCustomState("data-checked", input.checked);
        this._setCustomState("data-indeterminate", input.indeterminate);
        this._setFormValue(input.checked ? (input.value || "on") : null);
        this._syncValidity(this.hasAttribute("required") && !input.checked);
      }
      if (this._wiredRadio) return;
      this._wiredRadio = true;
      // Label activation: host not native label, click text selects radio; input click left to platform.
      this.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest("input")) return;
        const inp = this.querySelector("input");
        if (!inp || inp.disabled) return;
        e.preventDefault();
        inp.click();
      });
      this.addEventListener("change", (e) => {
        const inp = this.querySelector("input");
        if (!inp || e.target !== inp || !this._internals) return;
        // Unchecking (group movement) must clear stale FormData entry.
        this._setCustomState("data-checked", inp.checked);
        this._setFormValue(inp.checked ? (inp.value || "on") : null);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !inp.checked);
      });
    }
  }
  define("contour-radio", ContourRadio);
  /**
 * Select: a native `<select>` wrapper populated from a JSON `options` attribute
 * (with optgroup support) or an authored `<select>`. Supports label, placeholder,
 * required, disabled, error and help. Form associated; emits `contour:change`.
 */
class ContourSelect extends ContourBase {
    static get observed() { return ["options", "items", "required", "label", "placeholder", "disabled", "error", "help", "value", "name", "multiple", "autocomplete"]; }
    static get properties() { return { options: { attribute: "options" }, items: { attribute: "items" }, required: { attribute: "required", type: Boolean }, label: { attribute: "label" }, placeholder: { attribute: "placeholder" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, value: { attribute: "value" }, name: { attribute: "name" }, multiple: { attribute: "multiple", type: Boolean }, autocomplete: { attribute: "autocomplete" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-select");
      // Authored default captured before commit reflects into value.
      if (this._selectDefault === undefined) this._selectDefault = this.getAttribute("value");
      const options = this.getAttribute("options") || this.getAttribute("items");
      // Slot composition: authored <select> wins over JSON attribute.
      const generated = new Set(this._contourGenerated || []);
      const authored = Array.from(this.children).filter((n) => !generated.has(n));
      if (options && !authored.length) {
        try {
          const parsed = JSON.parse(options);
           const select = this.ensure("select.c-select", () => { const el = document.createElement("select"); el.className = "c-select"; return el; });
           select.innerHTML = "";
           const label = this.getAttribute("label");
           if (label) {
             select.setAttribute("aria-label", label);
           }
           const placeholder = this.getAttribute("placeholder");
           if (placeholder) {
             const ph = document.createElement("option");
             ph.value = "";
             ph.textContent = placeholder;
             ph.disabled = true;
             ph.selected = true;
             select.appendChild(ph);
           }
           // Group support.
           const groups = {};
           parsed.forEach((opt) => {
             const g = (typeof opt === "object" && opt !== null) ? opt.group : null;
             if (g) {
               if (!groups[g]) { groups[g] = document.createElement("optgroup"); groups[g].label = g; select.appendChild(groups[g]); }
               const option = document.createElement("option");
               option.value = typeof opt === "string" ? opt : opt.value;
               option.textContent = typeof opt === "string" ? opt : opt.label;
               groups[g].appendChild(option);
             } else {
               const option = document.createElement("option");
               option.value = typeof opt === "string" ? opt : opt.value;
               option.textContent = typeof opt === "string" ? opt : opt.label;
               select.appendChild(option);
             }
           });
          if (select.parentNode !== this) this.appendChild(select);
          this.classList.remove("c-select");
          select.classList.add("c-select");
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
      // Ensure authored select gets c-select styling.
      const authoredSel = this.querySelector("select");
      if (authoredSel && !authoredSel.classList.contains("c-select")) {
        authoredSel.classList.add("c-select");
        this.classList.remove("c-select");
      }
      // Disabled / error / help contract (applies to authored or generated select).
      const sel = this.querySelector("select");
      if (sel) {
        if (this.hasAttribute("disabled")) { sel.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
        else { sel.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
        // Reflect native attrs: FormData needs name, multi-select needs multiple, value is committed selection.
        if (this.hasAttribute("name")) sel.setAttribute("name", this.getAttribute("name"));
        if (this.hasAttribute("multiple")) sel.setAttribute("multiple", ""); else sel.removeAttribute("multiple");
        if (this.hasAttribute("autocomplete")) sel.setAttribute("autocomplete", this.getAttribute("autocomplete"));
        if (this.hasAttribute("required")) sel.setAttribute("required", ""); else sel.removeAttribute("required");
        const val = this.getAttribute("value");
        if (val !== null) {
          if (sel.multiple) {
            const wanted = new Set(String(val).split(",").map((v) => v.trim()).filter(Boolean));
            Array.from(sel.options).forEach((o) => { o.selected = wanted.has(o.value); });
          } else {
            sel.value = val;
          }
        }
        // R36-011: the closed select ellipsizes its value; title carries the full text.
        sel.title = Array.from(sel.options).filter((o) => o.selected).map((o) => o.textContent).join(", ");
      }
      // Label (applies to both JSON and authored options).
      const label = this.getAttribute("label");
      if (label) {
        let lbl = this.querySelector("label.c-select__label");
        if (!lbl) { lbl = document.createElement("label"); lbl.className = "c-select__label"; this.insertBefore(lbl, sel || this.firstChild); }
        lbl.textContent = label;
        if (sel) {
          if (!sel.id) sel.id = contourId("contour-select");
          lbl.setAttribute("for", sel.id);
          sel.setAttribute("aria-label", label);
        }
      }
      if (!this.querySelector("select")?.hasAttribute("aria-label")) {
        const sel = this.querySelector("select");
        if (sel) sel.setAttribute("aria-label", labelText(this, "select", "Select"));
      }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-select__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-select__message"; this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-select__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
    }
    enhance() {
      if (this._internals) this._syncFormValue();
      if (this._wiredSelect) return;
      this._wiredSelect = true;
      this.addEventListener("input", (e) => {
        const sel = this.querySelector("select");
        if (!sel || e.target !== sel) return;
        this._emitForm("contour:input");
      });
      this.addEventListener("change", (e) => {
        const sel = this.querySelector("select");
        if (!sel || e.target !== sel || !this._internals) return;
        // Reflect whole selection: multi-select sel.value is first only; reflected attr rebuilds on re-render (R20 T-06).
        const committed = sel.multiple ? Array.from(sel.selectedOptions).map((o) => o.value).join(",") : sel.value;
        this.setAttribute("value", committed);
        this._syncFormValue();
        this._emitForm("contour:change");
      });
    }
    // Multi-select submits every selected option under the host name (not select.value); base generic must not collapse to one entry.
    _syncFormValue() {
      if (!this._internals) return;
      const sel = this.querySelector("select");
      if (!sel) return;
      if (sel.multiple) {
        const chosen = Array.from(sel.selectedOptions).map((o) => o.value);
        const name = this.getAttribute("name");
        if (name && chosen.length) {
          const fd = new FormData();
          for (const v of chosen) fd.append(name, v);
          this._setFormValue(fd);
        } else {
          this._setFormValue(null);
        }
        this._syncValidity(this.hasAttribute("required") && !chosen.length);
      } else {
        this._setFormValue(sel.value);
        this._syncValidity(this.hasAttribute("required") && !sel.value);
      }
    }
    formResetCallback() {
      // Restore authored default (not first option or last commit); resetting flag keeps base restore out.
      this._contourResetting = true;
      try {
        const def = this._selectDefault ?? null;
        if (def === null) this.removeAttribute("value");
        else this.setAttribute("value", def);
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
    formStateRestoreCallback(state) {
      const sel = this.querySelector("select");
      if (!sel || !this._internals) return;
      const values = state instanceof FormData
        ? Array.from(state.getAll(this.getAttribute("name"))).map(String)
        : (state == null ? [] : String(state).split(",").map((v) => v.trim()).filter(Boolean));
      this._contourResetting = true;
      try {
        if (sel.multiple) {
          const wanted = new Set(values);
          for (const o of sel.options) o.selected = wanted.has(o.value);
          this.setAttribute("value", values.join(","));
        } else {
          sel.value = values[0] || "";
          this.setAttribute("value", sel.value);
        }
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
  define("contour-select", ContourSelect);
