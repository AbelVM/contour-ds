import { ContourBase, define, contourId, cssLength , warnBadJson, labelText, applyLabel, onDispose } from './core.mjs';
import { wireCombobox } from './behaviours.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';

/**
 * Combobox: a filterable, keyboard-navigable listbox backed by a JSON `options`
 * attribute or authored `<li>` options. Supports single and multi-select
 * (`multiple`), fixed-row virtualization (`virtual`), async/remote options
 * (`src`, `loading`, `error`, `retry`, `empty`, `skeleton`), a clear button and
 * form association. Emits `contour:select` on commit and `contour:input` on
 * filter. ArrowUp/Down/Home/End rove the cursor; Enter commits; Escape closes.
 * `list-label` names the generated `role="listbox"` (falling back to `label`),
 * and `autocomplete` is forwarded to the generated search input (default
 * `off`), so a host needs no post-render patch on the internal nodes.
 */
class ContourCombobox extends ContourBase {
  static get observed() { return ["options", "items", "placeholder", "label", "list-label", "autocomplete", "value", "multiple", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "empty", "skeleton", "virtual", "disabled", "required", "name", "cache-key", "no-cache"]; }
    static get formAssociated() { return true; }
    static get properties() { return { options: { attribute: "options" }, items: { attribute: "items" }, placeholder: { attribute: "placeholder" }, label: { attribute: "label" }, "list-label": { attribute: "list-label" }, autocomplete: { attribute: "autocomplete" }, value: { attribute: "value" }, multiple: { attribute: "multiple", type: Boolean }, virtual: { attribute: "virtual", type: Boolean }, src: { attribute: "src" }, disabled: { attribute: "disabled", type: Boolean }, required: { attribute: "required", type: Boolean }, name: { attribute: "name" } }; }
    render() {
      this.classList.add("c-combobox");
// Authored default captured before commit; form reset restores this.
      if (this._comboboxDefault === undefined) this._comboboxDefault = this.getAttribute("value");
      wireStates(this);
      loadRemote(this, "options");
      if (renderStates(this, "combobox")) return;
      const options = remoteData(this, "options") || this.getAttribute("options") || this.getAttribute("items");
      // U-33: the generated listbox needs its own accessible name, and the
      // generated search input must be able to opt out of browser autofill.
      // `list-label` falls back to `label`, then a generic "Suggestions".
      const listLabel = this.getAttribute("list-label") || this.getAttribute("label") || labelText(this, "suggestions", "Suggestions");
      const autocomplete = this.getAttribute("autocomplete") || "off";
      // Slot composition: authored <li> wins over JSON attribute.
      const authored = Array.from(this.children).filter((n) => !n.classList || (!n.classList.contains("c-combobox__input") && !n.classList.contains("c-combobox__list")));
      if ((options) && !authored.length) {
        try {
          const parsed = options ? JSON.parse(options) : [];
          this._comboboxOptions = parsed;
          const input = this.ensure(".c-combobox__input", () => { const el = document.createElement("input"); el.className = "c-input c-combobox__input"; el.type = "text"; return el; });
          input.type = "text";
          input.placeholder = this.getAttribute("placeholder") || labelText(this, "search", "Search…");
          input.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "search", "Search"));
        input.setAttribute("autocomplete", autocomplete);
// Reflect native constraints so platform validates and FormData sees name.
          if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
          else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
          if (this.hasAttribute("required")) { input.setAttribute("required", ""); input.setAttribute("aria-required", "true"); }
          else { input.removeAttribute("required"); input.removeAttribute("aria-required"); }
          if (this.hasAttribute("name")) input.setAttribute("name", this.getAttribute("name"));
          const val = this.getAttribute("value");
          if (val !== null) {
// Attribute holds submitted value; field shows option label, so they can differ.
            const values = String(val).split(",").map((s) => s.trim()).filter(Boolean);
            const labels = values.map((v) => {
              const match = parsed.find((o) => String(typeof o === "string" ? o : o.value) === v);
              return match ? String(typeof match === "string" ? match : match.label) : v;
            });
            if (this.hasAttribute("multiple")) {
              // R31-05: a multi-select must not put "Alpha,Charlie" in the
              // search field — that string filters out every option. Keep the
              // query empty and show the chosen labels as the placeholder.
              input.value = "";
              input.placeholder = labels.join(", ") || (this.getAttribute("placeholder") || labelText(this, "search", "Search…"));
            } else {
              const match = parsed.find((o) => String(typeof o === "string" ? o : o.value) === String(val));
              input.value = match ? String(typeof match === "string" ? match : match.label) : val;
            }
          }
          const list = this.ensure(".c-combobox__list", () => { const el = document.createElement("ul"); el.className = "c-combobox__list"; el.setAttribute("hidden", ""); return el; });
          list.setAttribute("aria-label", listLabel);
          list.innerHTML = "";
          list.setAttribute("hidden", "");
          this._comboboxVirtual = this.hasAttribute("virtual") && parsed.length > 100;
          if (this._comboboxVirtual) {
            list.classList.add("c-combobox__list--virtual");
            list.style.maxBlockSize = "20rem";
            list.style.overflow = "auto";
            this._renderComboboxWindow("", true);
          } else {
            list.classList.remove("c-combobox__list--virtual");
            list.style.maxBlockSize = "";
            list.style.overflow = "";
            this._renderComboboxWindow("", true);
          }
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!authored.length && !options) {
        renderEmpty(this, "combobox");
      } else if (authored.length) {
        // R31-18: authored <li> options. Build the input + list shell and adopt
        // the authored <li> as options (role=option), so a consumer can write
        // the list in markup instead of a JSON `options` attribute.
        const input = this.ensure(".c-combobox__input", () => { const el = document.createElement("input"); el.className = "c-input c-combobox__input"; el.type = "text"; return el; });
        input.type = "text";
        input.placeholder = this.getAttribute("placeholder") || labelText(this, "search", "Search…");
        input.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "search", "Search"));
        input.setAttribute("autocomplete", autocomplete);
        if (this.hasAttribute("required")) { input.setAttribute("required", ""); input.setAttribute("aria-required", "true"); }
        else { input.removeAttribute("required"); input.removeAttribute("aria-required"); }
        if (this.hasAttribute("name")) input.setAttribute("name", this.getAttribute("name"));
        const list = this.ensure(".c-combobox__list", () => { const el = document.createElement("ul"); el.className = "c-combobox__list"; el.setAttribute("hidden", ""); return el; });
          list.setAttribute("aria-label", listLabel);
        for (const li of authored) {
          if (li.tagName === "LI") { list.appendChild(li); li.setAttribute("role", "option"); }
        }
        this._comboboxOptions = Array.from(list.querySelectorAll("li")).map((li) => ({
          label: li.textContent.trim(),
          value: li.dataset.value != null ? li.dataset.value : li.textContent.trim(),
        }));
      }

      if (this.getAttribute("value")) {
        this.ensure(".c-combobox__clear", () => {
          const btn = document.createElement("button");
          btn.className = "c-combobox__clear";
          btn.type = "button";
          btn.setAttribute("aria-label", labelText(this, "clear", "Clear"));
          btn.textContent = "×";
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-combobox__clear");
        if (btn) btn.remove();
      }
    }
    _renderComboboxWindow(query = "", reset = false) {
      const list = this.querySelector(".c-combobox__list");
      const options = this._comboboxOptions || [];
      if (!list) return;
      const q = String(query || "").toLowerCase();
      const filtered = options.map((opt, index) => ({
        opt,
        index,
        label: typeof opt === "string" ? opt : opt.label,
        value: typeof opt === "string" ? opt : opt.value,
      })).filter((item) => !q || String(item.label).toLowerCase().includes(q));
      this._comboboxFiltered = filtered;
      const rowHeight = cssLength("--combobox-row-height", 32);
      const windowSize = 20;
      const overscan = 6;
      const oldScrollTop = list.scrollTop;
      const start = this._comboboxVirtual && !reset
        ? Math.min(Math.max(0, filtered.length - windowSize), Math.max(0, Math.floor(oldScrollTop / rowHeight) - overscan))
        : 0;
      this._comboboxWindowStart = start;
      const end = this._comboboxVirtual ? Math.min(filtered.length, start + windowSize + overscan * 2) : filtered.length;
      const selectedVals = (this.getAttribute("value") || "").split(",").map((v) => v.trim()).filter(Boolean);
      list.innerHTML = "";
      const addSpacer = (height) => {
        const spacer = document.createElement("li");
        spacer.setAttribute("aria-hidden", "true");
        spacer.style.blockSize = `${height}px`;
        list.appendChild(spacer);
      };
      if (this._comboboxVirtual) addSpacer(start * rowHeight);
      if (!filtered.length) {
        const empty = document.createElement("li");
        empty.className = "c-combobox__empty";
        // Disabled option, not a live region: a listbox may only contain
        // `option`, and `role="status"` inside one is an axe violation.
        empty.setAttribute("role", "option");
        empty.setAttribute("aria-disabled", "true");
        empty.setAttribute("aria-selected", "false");
        empty.textContent = this.getAttribute("empty") || labelText(this, "no-matches", "No matches");
        list.appendChild(empty);
      }
      if (this.hasAttribute("multiple")) list.setAttribute("aria-multiselectable", "true");
      else list.removeAttribute("aria-multiselectable");
      filtered.slice(start, end).forEach((item) => {
        const li = document.createElement("li");
        li.className = "c-combobox__option";
        li.dataset.optionIndex = String(item.index);
        li.dataset.optionValue = String(item.value != null ? item.value : item.label);
        li.setAttribute("role", "option");
        const label = String(item.label);
        const q = String(query || "").toLowerCase();
        if (q && label.toLowerCase().includes(q)) {
          const idx = label.toLowerCase().indexOf(q);
          const before = label.slice(0, idx);
          const match = label.slice(idx, idx + q.length);
          const after = label.slice(idx + q.length);
          li.innerHTML = "";
          if (before) li.appendChild(document.createTextNode(before));
          const mark = document.createElement("mark");
          mark.className = "c-combobox__match";
          mark.textContent = match;
          li.appendChild(mark);
          if (after) li.appendChild(document.createTextNode(after));
        } else {
          li.textContent = label;
        }
        const isSelected = this.hasAttribute("multiple") && selectedVals.includes(String(item.value));
        li.setAttribute("aria-selected", String(isSelected));
        if (isSelected) li.classList.add("c-combobox__option--selected");
        list.appendChild(li);
      });
      if (this._comboboxVirtual) addSpacer(Math.max(0, filtered.length - end) * rowHeight);
      if (this._comboboxVirtual && !reset) list.scrollTop = oldScrollTop;
    }
     _syncFormValue() {
       if (!this._internals) return;
// Committed value on host attribute; form submits value, field shows label.
       const raw = this.getAttribute("value");
       const value = raw != null && raw !== "" ? raw : null;
       this._setFormValue(value);
       this._syncValidity(this.hasAttribute("required") && !value);
     }
     enhance() {
       wireCombobox(this);
// Mirror committed input value into form association so host submits.
       if (this._internals && !this._wiredComboboxForm) {
         this._wiredComboboxForm = true;
         this._syncFormValue();
         this.addEventListener("contour:select", (e) => {
           const v = e && e.detail && (e.detail.value || e.detail.label);
           if (v != null) this.setAttribute("value", String(v));
           this._syncFormValue();
         });
       }
       if (!this._wiredComboboxClear) {
         this._wiredComboboxClear = true;
         this.addEventListener("click", (e) => {
           const btn = e.target && e.target.closest ? e.target.closest(".c-combobox__clear") : null;
           if (!btn || !this.contains(btn)) return;
           e.preventDefault();
           this.removeAttribute("value");
           const input = this.querySelector(".c-combobox__input");
           if (input) input.value = "";
           this._syncFormValue();
           this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { name: this.getAttribute("name"), value: null, checked: null } }));
         });
       }
     }
    formResetCallback() {
// Restore authored default; render maps to option label, base reset writes raw values.
      this._contourResetting = true;
      try {
        const def = this._comboboxDefault ?? null;
        if (def === null) this.removeAttribute("value");
        else this.setAttribute("value", def);
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
define("contour-combobox", ContourCombobox);
/**
 * Field: a labelled form control wrapper. Renders an `<input>`/`<textarea>`/
 * `<select>` (or adopts an authored one), associates a label via `for`/`id`,
 * and attaches hint and error text with `aria-describedby`. Drives inline
 * validation on blur (`aria-invalid`, `is-invalid`) and keeps the form value in
 * sync via `_internals.setFormValue`. Emits `contour:input` / `contour:change`.
 */
class ContourField extends ContourBase {
    static get observed() { return ["label", "hint", "error", "placeholder", "type", "required", "name", "value", "disabled", "custom-error", "min", "max", "step", "pattern", "minlength", "maxlength"]; }
    static get formAssociated() { return true; }
    static get properties() { return { label: { attribute: "label" }, hint: { attribute: "hint" }, error: { attribute: "error" }, placeholder: { attribute: "placeholder" }, type: { attribute: "type" }, required: { attribute: "required", type: Boolean }, name: { attribute: "name" }, value: { attribute: "value" }, disabled: { attribute: "disabled", type: Boolean }, customError: { attribute: "custom-error" }, min: { attribute: "min" }, max: { attribute: "max" }, step: { attribute: "step" }, pattern: { attribute: "pattern" }, minlength: { attribute: "minlength" }, maxlength: { attribute: "maxlength" } }; }
    render() {
      this.classList.add("c-field");
      const label = this.getAttribute("label");
      const hint = this.getAttribute("hint");
      const error = this.getAttribute("error");
      const placeholder = this.getAttribute("placeholder") || "";
      if (label) {
        const lbl = this.ensure(".c-field__label", () => { const el = document.createElement("label"); el.className = "c-field__label"; return el; });
        lbl.textContent = label;
      } else {
        const lbl = this.querySelector(".c-field__label");
        if (lbl) lbl.remove();
      }
// Skip generating input when nested form host submits its own value.
      const nestedFormHost = Array.from(this.children).find((c) => c.constructor && c.constructor.formAssociated);
      // R34-60: remember the nested host regardless of whether this render made
      // an input, so checkValidity() can delegate to it (input is null here).
      this._nestedFormHost = nestedFormHost || null;
      const input = nestedFormHost ? null : this.ensure("input.c-input, textarea, select", () => {
        const el = document.createElement("input");
        el.className = "c-input";
        return el;
      });
      if (input) {
      input.type = this.getAttribute("type") || "text";
      input.placeholder = placeholder;
// Stable id across renders; fresh id breaks keyed value/focus matching.
      if (!input.id) input.id = this._fieldInputId || (this._fieldInputId = contourId("contour-field"));

      const lbl = this.querySelector(".c-field__label");
      if (lbl) { if (!input.id) input.id = contourId("contour-field"); lbl.setAttribute("for", input.id); input.setAttribute("aria-label", lbl.textContent); }
      else if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "field", "Field"));
      if (hint) {
        const h = this.ensure(".c-field__hint", () => { const el = document.createElement("span"); el.className = "c-field__hint"; return el; });
        h.textContent = hint;
      } else {
        const h = this.querySelector(".c-field__hint");
        if (h) h.remove();
      }
      if (error) {
        const e = this.ensure(".c-field__error", () => { const el = document.createElement("span"); el.className = "c-field__error"; return el; });
        e.textContent = error;
      } else {
        const e = this.querySelector(".c-field__error");
        if (e) e.remove();
      }
      // R22 WC4-26: custom-error attribute — declarative setCustomValidity.
      const customError = this.getAttribute("custom-error");
      if (customError !== null) {
        input.setAttribute("aria-invalid", "true");
        this.classList.add("is-invalid");
        this.setAttribute("data-invalid", "");
        let errEl = this.querySelector(".c-field__error");
        if (!errEl) {
          errEl = document.createElement("span");
          errEl.className = "c-field__error";
          this.appendChild(errEl);
        }
        errEl.textContent = customError;
        if (!errEl.id) errEl.id = contourId("err");
        input.setAttribute("aria-describedby", (input.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== errEl.id).concat(errEl.id).join(" "));
      }
      // Link input to hint/error via aria-describedby; generated ids ensure both are announced.
      const hintEl = this.querySelector(".c-field__hint");
      const errEl = this.querySelector(".c-field__error");
      const describedBy = [];
      if (hintEl) { if (!hintEl.id) hintEl.id = contourId("hint"); describedBy.push(hintEl.id); }
      if (errEl) { if (!errEl.id) errEl.id = contourId("err"); describedBy.push(errEl.id); }
      if (describedBy.length) input.setAttribute("aria-describedby", describedBy.join(" "));
      // Reflect native constraints: checkValidity and FormData must see required/name/value.
      if (this.hasAttribute("required")) { input.setAttribute("aria-required", "true"); input.setAttribute("required", ""); }
      else { input.removeAttribute("aria-required"); input.removeAttribute("required"); }
      if (this.hasAttribute("name")) input.setAttribute("name", this.getAttribute("name"));
      if (this.hasAttribute("value")) input.value = this.getAttribute("value");
      // R34-60: reflect the full native constraint matrix so the platform's own
      // checkValidity enforces min/max/step/pattern/length — the field does not
      // re-implement validity, it forwards the author's constraints to the input.
      const CONSTRAINTS = ["min", "max", "step", "pattern", "minlength", "maxlength"];
      for (const c of CONSTRAINTS) {
        if (this.hasAttribute(c)) input.setAttribute(c, this.getAttribute(c));
        else input.removeAttribute(c);
      }
      // R34-60: a nested form host submits its own value; the field's checkValidity
      // delegates to the child rather than validating an input it did not render.
      // (this._nestedFormHost is set above, outside this branch.)
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      } // end if (input)
    }
  }
  const _invalidSweepForms = new WeakSet();
  ContourField.prototype.enhance = function() {
    if (this._wiredField) return;
    this._wiredField = true;
    const sync = () => {
      const input = this.querySelector("input, textarea, select");
      if (!input || !this._internals) return;
      this._setFormValue(input.value);
      // Mirror required-missing into form association (not just ARIA) so checkValidity fails.
      this._syncValidity(this.hasAttribute("required") && !input.value);
    };
    // R36-084: validation copy routes through the labels i18n seam
    // (validation-required/-type/-pattern/-length/-range/-step) with the
    // native message as fallback, so a localized page does not mix
    // localized chrome with browser-locale field errors.
    const validationText = (input) => {
      const native = input.validationMessage || "Invalid value";
      const v = input.validity;
      if (!v) return native;
      const key = v.valueMissing ? "validation-required"
        : v.typeMismatch ? "validation-type"
        : v.patternMismatch ? "validation-pattern"
        : (v.tooShort || v.tooLong) ? "validation-length"
        : (v.rangeUnderflow || v.rangeOverflow) ? "validation-range"
        : v.stepMismatch ? "validation-step"
        : null;
      return key ? labelText(this, key, native) : native;
    };
    const reflectValidity = () => {
      const input = this.querySelector("input, textarea, select");
      if (!input) return true;
      const valid = input.checkValidity();
      if (valid) {
        input.setAttribute("aria-invalid", "false");
        this.classList.remove("is-invalid");
        this.removeAttribute("data-invalid");
        // Clear transient validation error, not author-set error.
        if (!this.getAttribute("error")) {
          const stale = this.querySelector(".c-field__error");
          if (stale) {
            const id = stale.id;
            stale.remove();
            if (id) input.setAttribute("aria-describedby", (input.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== id).join(" "));
          }
        }
      } else {
        input.setAttribute("aria-invalid", "true");
        this.classList.add("is-invalid");
        this.setAttribute("data-invalid", "");
        // R22 WC4-26: emit cancelable contour:invalid; listener can suppress invalid state.
        const invalidEvent = new CustomEvent("contour:invalid", {
          bubbles: true,
          composed: true,
          cancelable: true,
          detail: { field: this, input, message: validationText(input) },
        });
        const notCancelled = this.dispatchEvent(invalidEvent);
        if (notCancelled) {
          // Surface browser validation message when no explicit error/custom-error attr.
          if (!this.getAttribute("error") && !this.getAttribute("custom-error")) {
            const msg = validationText(input);
            let errEl = this.querySelector(".c-field__error");
            if (!errEl) {
              errEl = document.createElement("span");
              errEl.className = "c-field__error";
              this.appendChild(errEl);
            }
            errEl.textContent = msg;
            if (!errEl.id) errEl.id = contourId("err");
            input.setAttribute("aria-describedby", (input.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== errEl.id).concat(errEl.id).join(" "));
          }
        }
      }
      sync();
      return valid;
    };
    this.addEventListener("input", (e) => {
      const input = this.querySelector("input, textarea, select");
      if (!input || e.target !== input) return;
      sync();
      this._emitForm("contour:input");
    });
    this.addEventListener("change", (e) => {
      const input = this.querySelector("input, textarea, select");
      if (!input || e.target !== input) return;
      sync();
      this._emitForm("contour:change");
    });
    // R36-079: submit-attempt invalid event on native input reflects aria-invalid/describedby
    // and focuses the first invalid control in the form instead of dropping focus to body.
    this.addEventListener("invalid", (e) => {
      const input = this.querySelector("input, textarea, select");
      // R36-071: the form-associated host is itself a listed element (its
      // ElementInternals validity mirrors required-missing), so validation
      // fires `invalid` on the HOST as well as on the inner input. Accept
      // both targets or the host event returns early and focus never moves.
      if (!input || (e.target !== input && e.target !== this)) return;
      // Do not call reflectValidity() here: setting aria-invalid on the input
      // can re-trigger validation in some engines and recurse. The browser
      // already knows the control is invalid; just focus it.
      const form = input.form || this.closest("form");
      if (form && !_invalidSweepForms.has(form)) {
        _invalidSweepForms.add(form);
        queueMicrotask(() => _invalidSweepForms.delete(form));
        try { input.focus(); } catch (err) {}
      }
    }, true);
// Inline validation on blur: reflect validity via aria-invalid; focusout bubbles, blur doesn't.
    this.addEventListener("focusout", (e) => {
      const input = this.querySelector("input, textarea, select");
      if (!input || e.target !== input) return;
      reflectValidity();
    }, true);
    sync();
  };
  define("contour-field", ContourField);

  // R34-60: async / programmatic validity. A consumer (or an async check) sets a
  // message; the field reflects aria-invalid and the error text, and clears back
  // to native validity when the message is empty. checkValidity delegates to a
  // nested form host when one is present, so the platform validates the control
  // that actually submits the value.
  ContourField.prototype.setValidity = function (message) {
    const input = this.querySelector("input, textarea, select");
    if (message) {
      this.setAttribute("custom-error", message);
      if (input) input.setAttribute("aria-invalid", "true");
      this.classList.add("is-invalid");
      this.setAttribute("data-invalid", "");
    } else {
      this.removeAttribute("custom-error");
      if (input) input.setAttribute("aria-invalid", "false");
      this.classList.remove("is-invalid");
      this.removeAttribute("data-invalid");
    }
    this.requestRender();
  };
  ContourField.prototype.checkValidity = function () {
    if (this._nestedFormHost && typeof this._nestedFormHost.checkValidity === "function") {
      return this._nestedFormHost.checkValidity();
    }
    const input = this.querySelector("input, textarea, select");
    return input ? input.checkValidity() : true;
  };

  /**
 * Field-group: a grouped field with a shared label, optional hint and error
 * text. Sets `role="group"` and `aria-required` when required; toggles
 * `is-error` when an error is present. Child fields are labelled by the group.
 */
class ContourFieldGroup extends ContourBase {
    static get observed() { return ["label", "hint", "error", "required"]; }
    static get properties() { return { label: { attribute: "label" }, hint: { attribute: "hint" }, error: { attribute: "error" }, required: { attribute: "required", type: Boolean } }; }
    render() {
      this.classList.add("c-field-group");
      this.setAttribute("role", "group");
      const label = this.getAttribute("label");
      if (label) {
        const lbl = this.ensure(".c-field-group__label", () => { const el = document.createElement("div"); el.className = "c-field-group__label"; return el; });
        lbl.textContent = label;
      } else {
        const lbl = this.querySelector(".c-field-group__label");
        if (lbl) lbl.remove();
      }
      const hint = this.getAttribute("hint");
      if (hint) {
        const h = this.ensure(".c-field-group__hint", () => { const el = document.createElement("span"); el.className = "c-field-group__hint"; return el; });
        h.textContent = hint;
      } else {
        const h = this.querySelector(".c-field-group__hint");
        if (h) h.remove();
      }
      const error = this.getAttribute("error");
      if (error) {
        const e = this.ensure(".c-field-group__error", () => { const el = document.createElement("span"); el.className = "c-field-group__error"; return el; });
        e.textContent = error;
      } else {
        const e = this.querySelector(".c-field-group__error");
        if (e) e.remove();
      }
      if (error) this.classList.add("is-error"); else this.classList.remove("is-error");
      // aria-required not allowed on role="group"; required semantics go on inner controls.
      const required = this.hasAttribute("required");
      this.querySelectorAll("input, select, textarea").forEach((el) => {
        if (required) { if (!el.hasAttribute("aria-required")) el.setAttribute("aria-required", "true"); }
        else if (el.getAttribute("aria-required") === "true") el.removeAttribute("aria-required");
      });
    }
    enhance() {
      if (this._wiredFieldGroup) return;
      this._wiredFieldGroup = true;
    }
  }
  define("contour-field-group", ContourFieldGroup);

  /**
   * Form: a form wrapper with submission state and a validation summary. Adds
   * `is-submitting` and disables the submit button while `submitting` is set.
   * On invalid submit, prevents default and renders a `role="alert"` summary
   * listing the invalid fields. Emits `contour:submit` on valid submit.
   *
   * Nesting contract: when `contour-form` is nested inside a real `<form>`,
   * submission listens on that enclosing form so `contour:submit` fires and
   * the real form is prevented from navigating. When standalone, the host
   * itself is the submit target. The component's own submit button (rendered
   * when `submit-label` is given) only handles the standalone case; inside a
   * real form the native button drives the form's submit event which the
   * enclosing-form listener catches.
   */
class ContourForm extends ContourBase {
    static get observed() { return ["submitting", "error", "summary", "title", "submit-label"]; }
    static get properties() { return { submitting: { attribute: "submitting", type: Boolean }, error: { attribute: "error" }, summary: { attribute: "summary" }, title: { attribute: "title" }, submitLabel: { attribute: "submit-label" } }; }
    render() {
      this.classList.add("c-form");
      if (this.hasAttribute("submitting")) this.classList.add("is-submitting"); else this.classList.remove("is-submitting");
      const title = this.getAttribute("title");
      let titleEl = this.querySelector(".c-form__title");
      if (title) {
        if (!titleEl) { titleEl = document.createElement("h2"); titleEl.className = "c-form__title"; this.prepend(titleEl); }
        titleEl.textContent = title;
      } else if (titleEl) {
        titleEl.remove();
      }
      const summaryText = this.getAttribute("summary") || this.getAttribute("error");
      let summary = this.querySelector(".c-form__summary");
      if (summaryText) {
        if (!summary) { summary = document.createElement("div"); summary.className = "c-form__summary"; summary.setAttribute("role", "alert"); this.prepend(summary); }
        summary.textContent = summaryText;
        summary.removeAttribute("hidden");
      } else if (summary) {
        summary.setAttribute("hidden", "");
      }
      // Component owns submission: renders submit control when submit-label given.
      const submitLabel = this.getAttribute("submit-label");
      let submit = this.querySelector(".c-form__submit");
      if (!submit) {
        submit = document.createElement("button");
        submit.type = "submit";
        submit.className = "c-btn c-btn--primary c-form__submit";
        this.appendChild(submit);
      }
      // submit-label is authored override; labels.submit is localised default; applyLabel re-applies default each render.
      if (submitLabel) {
        submit.textContent = submitLabel;
        if (submit.dataset) delete submit.dataset.contourLabel;
      } else {
        applyLabel(submit, this, "submit", "Submit");
      }
      if (this.hasAttribute("submitting")) submit.setAttribute("disabled", "");
      else submit.removeAttribute("disabled");
    }
    enhance() {
      if (this._wiredForm) return;
      this._wiredForm = true;
      // Nesting contract: submit bubbles to enclosing form; listen on closest form or host.
      const closestForm = this.closest("form");
      const submitTarget = closestForm || this;

      const onSubmit = (e) => {
        const form = e.target;
// Component claims submission ownership: never let nested form navigate.
        e.preventDefault();
        if (form && typeof form.checkValidity === "function" && !form.checkValidity()) {
          const invalid = Array.from(form.querySelectorAll(":invalid"));
          const names = invalid.map((el) => el.getAttribute("aria-label") || el.name || el.id || "field").join(", ");
          let summary = this.querySelector(".c-form__summary");
          if (!summary) { summary = document.createElement("div"); summary.className = "c-form__summary"; summary.setAttribute("role", "alert"); this.prepend(summary); }
          summary.textContent = labelText(this, "validation-summary", "Please fix") + ": " + (names || labelText(this, "invalid-fields", "invalid fields"));
          summary.removeAttribute("hidden");
          return;
        }
        this._submit();
      };

      // Click on component's submit control is submission path when no nested form.
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-form__submit") : null;
        if (!btn || !this.contains(btn)) return;
        if (e.target.closest("form")) return; // a nested real form handles it
        e.preventDefault();
        this._submit();
      });
      submitTarget.addEventListener("submit", onSubmit);
      onDispose(this, () => {
        if (submitTarget !== this) {
          submitTarget.removeEventListener("submit", onSubmit);
        }
      });
    }
    _submit() {
      this.classList.add("is-submitting");
      const submit = this.querySelector("[type='submit'], .c-form__submit");
      if (submit) submit.setAttribute("disabled", "");
      this.dispatchEvent(new CustomEvent("contour:submit", { bubbles: true, composed: true, detail: { submitting: true } }));
    }
  }
  define("contour-form", ContourForm);
