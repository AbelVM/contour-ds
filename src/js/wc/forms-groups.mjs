import { ContourBase, define, contourId, cssLength , warnBadJson, labelText, applyLabel, onDispose } from './core.mjs';
import { wireCombobox } from './behaviours.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';

/**
 * RadioList: a `role="radiogroup"` of radio options from a JSON `items`
 * attribute (or remote `src`). Supports roving tabindex, Home/End navigation,
 * RTL, empty/loading/error states, and `formResetCallback` that re-renders from
 * the authored `items` payload. Form associated; emits `contour:change`.
 */
class ContourRadioList extends ContourBase {
    static get observed() { return ["items", "options", "name", "value", "required", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "dir", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, options: { attribute: "options" }, name: { attribute: "name" }, value: { attribute: "value" }, required: { attribute: "required", type: Boolean }, src: { attribute: "src" } }; }
    static get formAssociated() { return true; }
    attributeChangedCallback(name, oldValue, newValue) {
      // A `value` written by sync() reflects the user's pick; the radios already
      // show it, so a re-render would only rebuild the list and detach the
      // focused input (losing focus mid-interaction). The attribute still sets,
      // so el.value reads it and a later render restores from it.
      if (name === "value" && this._radioSync) return;
      super.attributeChangedCallback(name, oldValue, newValue);
    }
    render() {
      this.classList.add("c-radio-list");
      this.setAttribute("role", "radiogroup");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("name") || "Options");
      // R31-74: required is a group constraint; mirror it to the radiogroup.
      if (this.hasAttribute("required")) this.setAttribute("aria-required", "true"); else this.removeAttribute("aria-required");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "radio-list")) return;
       const items = remoteData(this, "items") || this.getAttribute("options") || this.getAttribute("items");
       // R31-74: keep the current selection across a re-render. The radios are
       // rebuilt from `items` every render, so without this a host attribute
       // change (or a form reset) drops the checked item. The authored `value`
       // attribute seeds it; otherwise the previously checked item is kept.
       const prevChecked = this.querySelector("input.c-radio__input:checked");
       const desired = this.hasAttribute("value") ? this.getAttribute("value") : (prevChecked ? prevChecked.value : null);
       Array.from(this.querySelectorAll("label.c-radio")).forEach((l) => l.remove());
       if (items) {
         try {
           const parsed = JSON.parse(items);
           const groupName = this.getAttribute("name") || contourId("radio-list");
           parsed.forEach((it) => {
             const lbl = document.createElement("label");
             lbl.className = "c-radio";
             const input = document.createElement("input");
             input.type = "radio";
             input.className = "c-radio__input";
             input.name = groupName;
            input.tabIndex = -1;
            if (typeof it === "string") { input.value = it; if (it === desired) input.checked = true; lbl.appendChild(input); lbl.appendChild(document.createTextNode(" " + it)); }
            else { input.value = it.value || it.label; if (it.checked || (desired != null && String(it.value || it.label) === String(desired))) input.checked = true; lbl.appendChild(input); const span = document.createElement("span"); span.textContent = it.label || it.value; lbl.appendChild(span); }
            this.appendChild(lbl);
          });
          // Roving tabindex: only the checked item (or the first) is in the tab
          // order, exactly like a native radiogroup.
          const radios = Array.from(this.querySelectorAll("input.c-radio__input"));
          const checked = radios.find((r) => r.checked) || radios[0];
          if (checked) checked.tabIndex = 0;
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        renderEmpty(this, "radio-list");
      }
    }
    enhance() {
      const sync = () => {
        const checked = this.querySelector("input.c-radio__input:checked");
        const val = checked ? checked.value : null;
        if (this._internals) this._internals.setFormValue(val);
        // R31-74: reflect the selection into `value` so el.value reads it and a
        // re-render restores it; required reports group validity. The self-write
        // is flagged so it does not re-render and detach the focused radio.
        if (val != null && this.getAttribute("value") !== val) {
          this._radioSync = true;
          try { this.setAttribute("value", val); } finally { this._radioSync = false; }
        }
        this._syncValidity(this.hasAttribute("required") && val == null);
      };
      sync();
      if (this._wiredRadioList) return;
      this._wiredRadioList = true;
      // Form life + group semantics, delegated on the host (rule 12): the
      // inputs are rebuilt on every render, so node-bound listeners would die.
      this.addEventListener("change", (e) => {
        const input = e.target && e.target.closest ? e.target.closest("input.c-radio__input") : null;
        if (!input || !this.contains(input)) return;
        sync();
        this._emitForm("contour:change");
      });
      this.addEventListener("keydown", (e) => {
        const radios = Array.from(this.querySelectorAll("input.c-radio__input"));
        if (!radios.length) return;
        const idx = radios.indexOf(e.target);
        if (idx === -1) return;
        const rtl = (this.getAttribute("dir") || document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl";
        let next = -1;
        if (e.key === "ArrowDown") next = (idx + 1) % radios.length;
        else if (e.key === "ArrowUp") next = (idx - 1 + radios.length) % radios.length;
        else if (e.key === "ArrowRight") next = rtl ? (idx - 1 + radios.length) % radios.length : (idx + 1) % radios.length;
        else if (e.key === "ArrowLeft") next = rtl ? (idx + 1) % radios.length : (idx - 1 + radios.length) % radios.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = radios.length - 1;
        else return;
        e.preventDefault();
        const before = radios.find((r) => r.checked);
        for (const r of radios) r.tabIndex = -1;
        radios[next].tabIndex = 0;
        radios[next].checked = true;
        radios[next].focus();
        sync();
        // Native radio groups fire change when an arrow moves the selection;
        // wrap-around onto the same radio is not a change.
        if (before !== radios[next]) this._emitForm("contour:change");
      });
    }
    formResetCallback() {
      // Authored default lives in the `items` payload (it.checked); re-render from data under the resetting flag so base checked-restore doesn't resurrect the user's selection.
      this._contourResetting = true;
      try {
        if (this.isConnected && this._contourAuthored) this.attributeChangedCallback("__rerender__", null, "");
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
define("contour-radio-list", ContourRadioList);

// Fieldset: a <fieldset> with a <legend> for grouping controls; platform draws the boundary.
class ContourFieldset extends ContourBase {
  static get observed() { return ["legend", "disabled"]; }
  static get properties() { return { legend: { attribute: "legend" }, disabled: { attribute: "disabled", type: Boolean } }; }
  render() {
    const fs = this.ensure("fieldset", () => { const el = document.createElement("fieldset"); el.className = "c-fieldset"; return el; });
    if (this.hasAttribute("disabled")) fs.setAttribute("disabled", ""); else fs.removeAttribute("disabled");
    const legend = this.getAttribute("legend");
    let lg = fs.querySelector("legend");
    if (legend) {
      if (!lg) { lg = document.createElement("legend"); lg.className = "c-fieldset__legend"; fs.prepend(lg); }
      lg.textContent = legend;
    } else if (lg) lg.remove();
    // Move authored children into the fieldset (light DOM).
    const authored = Array.from(this.children).filter((c) => c !== fs);
    if (authored.length) { authored.forEach((c) => fs.appendChild(c)); }
  }
}
define("contour-fieldset", ContourFieldset);

// Checkbox group: a fieldset of checkboxes with a shared name. Form associated: host owns group value, value reflects comma-joined selection, required reports group validity, emits contour:change { value, values }.
// R31-36: the option payload answers to both spellings this system uses — `options` (a select's word) and `items` (a list's word) — so one vocabulary does not stop at the component boundary.
class ContourCheckboxGroup extends ContourBase {
  static get observed() { return ["legend", "name", "options", "items", "value", "required", "disabled"]; }
  static get properties() { return { legend: { attribute: "legend" }, name: { attribute: "name" }, options: { attribute: "options" }, items: { attribute: "items" }, value: { attribute: "value" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean } }; }
  static get formAssociated() { return true; }
  render() {
    this.classList.add("c-checkbox-group");
    // Authored default captured before any toggle reflects into `value`.
    if (this._checkboxGroupDefault === undefined) this._checkboxGroupDefault = this.getAttribute("value");
    const fs = this.ensure("fieldset", () => { const el = document.createElement("fieldset"); el.className = "c-checkbox-group__fieldset"; return el; });
    if (this.hasAttribute("disabled")) fs.setAttribute("disabled", ""); else fs.removeAttribute("disabled");
    // `aria-required` is not allowed on a <fieldset> (axe aria-allowed-attr);
    // a checkbox does accept it, so the required flag travels on each box.
    // The group's own validity still enforces "at least one checked".
    fs.removeAttribute("aria-required");
    const legend = this.getAttribute("legend");
    let lg = fs.querySelector("legend");
    if (legend) {
      if (!lg) { lg = document.createElement("legend"); lg.className = "c-checkbox-group__legend"; fs.prepend(lg); }
      lg.textContent = legend;
    } else if (lg) lg.remove();
    const name = this.getAttribute("name") || "group";
    const options = this.getAttribute("options") || this.getAttribute("items");
    const selected = (this.getAttribute("value") || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (options) {
      try {
        const parsed = JSON.parse(options);
        Array.from(fs.querySelectorAll(".c-check")).forEach((n) => n.remove());
        parsed.forEach((opt) => {
          const label = typeof opt === "string" ? opt : (opt.label || opt.value || "");
          const value = typeof opt === "string" ? opt : (opt.value || opt.label || "");
          const wrap = document.createElement("label");
          wrap.className = "c-check";
          const input = document.createElement("input");
          input.type = "checkbox";
          input.className = "c-check__input";
          input.name = name;
          input.value = value;
          // Boxes share the group name, so name-based focus matching lands on the first; per-option preserve key restores focus to the clicked box.
          input.setAttribute("data-contour-preserve-key", value);
          if (selected.includes(value)) input.checked = true;
          const span = document.createElement("span");
          span.textContent = label;
          wrap.appendChild(input);
          wrap.appendChild(span);
          fs.appendChild(wrap);
        });
      } catch (e) { warnBadJson(this, "attribute", e); }
    }
    // R31-62: apply `value` to authored checkbox children too, not only the JSON
    // `options` branch. A consumer who authors <input type="checkbox" value="a">
    // with value="a,c" must see both boxes checked and submit both entries.
    // Authored <contour-check> children upgrade after this render and only then
    // create their inner input, so re-apply on the next microtask and frame.
    if (selected.length) {
      const apply = () => {
        if (!this.isConnected) return;
        // Enforce the EXACT, CURRENT selection — re-read the live value, do not
        // trust the snapshot captured when this render ran. A reset schedules an
        // apply on a microtask AND a frame; if the user unchecks before that
        // frame fires (a loaded machine delays rAF past the test's settle), a
        // snapshot-based apply would re-check the old box and the required group
        // would never report empty. Reading the live value makes a stale apply a
        // no-op that agrees with the newest state.
        const current = (this.getAttribute("value") || "").split(",").map((s) => s.trim()).filter(Boolean);
        for (const input of this.querySelectorAll("input[type=checkbox]")) {
          input.checked = current.includes(input.value);
        }
        if (this._internals) this._syncFormValue();
      };
      apply();
      if (typeof queueMicrotask === "function") queueMicrotask(apply);
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(apply);
    }
    // Required travels on each checkbox, not the fieldset (see above).
    this._syncRequired();
  }
  _syncRequired() {
    const req = this.hasAttribute("required");
    for (const input of this.querySelectorAll("input[type=checkbox]")) {
      if (req) input.setAttribute("aria-required", "true");
      else input.removeAttribute("aria-required");
    }
  }
  enhance() {
    if (this._internals) this._syncFormValue();
    // Authored children create their inner input during upgrade, after render;
    // re-apply the required flag once they exist.
    this._syncRequired();
    if (this._wiredCheckboxGroup) return;
    this._wiredCheckboxGroup = true;
    this.addEventListener("change", (e) => {
      const t = e.target;
      if (t && t.matches && t.matches("input[type=checkbox]")) {
        const values = Array.from(this.querySelectorAll("input[type=checkbox]:checked")).map((i) => i.value);
        // Reflect the group value so `el.value` reads the live selection and
        // a re-render rebuilds it; the attribute write re-renders synchronously.
        this.setAttribute("value", values.join(","));
        this._syncFormValue();
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: values.join(","), values } }));
      }
    });
  }
  // Each checked box is its own entry under the host name (native repeated-entry shape); host owns reset/validity; formdata re-sync calls this.
  _syncFormValue() {
    if (!this._internals) return;
    const checked = Array.from(this.querySelectorAll("input[type=checkbox]:checked"));
    const name = this.getAttribute("name");
    if (name && checked.length) {
      const fd = new FormData();
      for (const c of checked) fd.append(name, c.value);
      this._internals.setFormValue(fd);
    } else {
      this._internals.setFormValue(null);
    }
    this._syncValidity(this.hasAttribute("required") && !checked.length);
  }
  formResetCallback() {
    // Restore the authored default, not the last reflected selection.
    this._contourResetting = true;
    try {
      const def = this._checkboxGroupDefault ?? null;
      if (def === null) this.removeAttribute("value");
      else this.setAttribute("value", def);
      this._syncFormValue();
    } finally {
      this._contourResetting = false;
    }
  }
  formStateRestoreCallback(state) {
    const values = state instanceof FormData
      ? Array.from(state.getAll(this.getAttribute("name"))).map(String)
      : (state == null ? [] : String(state).split(",").map((v) => v.trim()).filter(Boolean));
    this._contourResetting = true;
    try {
      this.setAttribute("value", values.join(","));
      this._syncFormValue();
    } finally {
      this._contourResetting = false;
    }
  }
}
define("contour-checkbox-group", ContourCheckboxGroup);

// Search field: type=search with a search icon and accessible name; form associated via ElementInternals with reset/required validity.
class ContourSearchField extends ContourBase {
  static get observed() { return ["value", "placeholder", "label", "name", "required", "disabled"]; }
  static get properties() { return { value: { attribute: "value" }, placeholder: { attribute: "placeholder" }, label: { attribute: "label" }, name: { attribute: "name" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean } }; }
  static get formAssociated() { return true; }
  render() {
    this.classList.add("c-search-field");
    const input = this.ensure("input", () => { const el = document.createElement("input"); el.type = "search"; el.className = "c-search-field__input"; return el; });
    input.placeholder = this.getAttribute("placeholder") || "Search";
    if (this.getAttribute("value") !== null) input.value = this.getAttribute("value");
    if (this.hasAttribute("name")) input.name = this.getAttribute("name");
    if (this.hasAttribute("required")) input.setAttribute("required", "");
    else input.removeAttribute("required");
    if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
    else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
    const label = this.getAttribute("label");
    if (label) input.setAttribute("aria-label", label);
    else if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "search", "Search"));
  }
  enhance() {
    const input = this.querySelector("input");
    if (input && this._internals) {
      this._internals.setFormValue(input.value);
      this._syncValidity(this.hasAttribute("required") && !input.value.trim());
    }
    if (this._wiredSearchField) return;
    this._wiredSearchField = true;
    this.addEventListener("input", (e) => {
      const t = e.target;
      if (t && t.matches && t.matches("input")) {
        if (this._internals) {
          this._internals.setFormValue(t.value);
          this._syncValidity(this.hasAttribute("required") && !t.value.trim());
        }
        this._emitForm("contour:input");
      }
    });
    this.addEventListener("change", (e) => {
      const t = e.target;
      if (!t || !t.matches || !t.matches("input") || !this._internals) return;
      this._internals.setFormValue(t.value);
      this._emitForm("contour:change");
      this._syncValidity(this.hasAttribute("required") && !t.value.trim());
    });
  }
}
define("contour-search-field", ContourSearchField);

// Density toggle: a two-state control (comfortable / compact) that sets a
// data-density attribute on the host. The consumer's CSS reads it.
class ContourDensityToggle extends ContourBase {
  static get observed() { return ["value", "label"]; }
  static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" } }; }
  render() {
    this.classList.add("c-density-toggle");
    const value = this.getAttribute("value") || "comfortable";
    this.setAttribute("data-density", value);
    const btn = this.ensure("button", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-density-toggle__btn"; el.type = "button"; return el; });
    const label = this.getAttribute("label") || (value === "compact" ? "Compact" : "Comfortable");
    btn.textContent = label;
    btn.setAttribute("aria-pressed", value === "compact" ? "true" : "false");
  }
  enhance() {
    if (this._wiredDensityToggle) return;
    this._wiredDensityToggle = true;
    this.addEventListener("click", () => {
      const next = this.getAttribute("data-density") === "compact" ? "comfortable" : "compact";
      this.setAttribute("value", next);
      this.setAttribute("data-density", next);
      const btn = this.querySelector(".c-density-toggle__btn");
      if (btn) { btn.textContent = next === "compact" ? "Compact" : "Comfortable"; btn.setAttribute("aria-pressed", next === "compact" ? "true" : "false"); }
      this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: next } }));
    });
  }
}
define("contour-density-toggle", ContourDensityToggle);
