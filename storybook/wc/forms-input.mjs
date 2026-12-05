import { ContourBase, define, contourId, cssLength , warnBadJson, labelText, applyLabel, onDispose } from './core.mjs';
import { wireCombobox } from './behaviours.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';

/**
 * Version: a `<select>` of version options from a JSON `options` attribute,
 * with `selected` support per option. Form associated; emits `contour:change`.
 */
class ContourVersionControl extends ContourBase {
    static get observed() { return ["options", "items", "value", "name"]; }
    static get formAssociated() { return true; }
    static get properties() { return { options: { attribute: "options" }, items: { attribute: "items" }, value: { attribute: "value" }, name: { attribute: "name" } }; }
    render() {
      this.classList.add("c-version");
      // Authored default captured before any commit reflects into `value`.
      if (this._versionDefault === undefined) this._versionDefault = this.getAttribute("value");
      const options = this.getAttribute("options") || this.getAttribute("items");
      const generated = new Set(this._contourGenerated || []);
      const authored = Array.from(this.children).filter((n) => !generated.has(n));
      if (options && !authored.length) {
        try {
          const parsed = JSON.parse(options);
           const select = this.ensure("select.c-version", () => { const el = document.createElement("select"); el.className = "c-version"; return el; });
           select.innerHTML = "";
           if (!select.hasAttribute("aria-label")) select.setAttribute("aria-label", labelText(this, "version", "Version"));
          parsed.forEach((opt) => {
            const option = document.createElement("option");
            if (typeof opt === "string") { option.value = opt; option.textContent = opt; }
            else { option.value = opt.value || opt.label; option.textContent = opt.label || opt.value; if (opt.selected) option.selected = true; }
            select.appendChild(option);
          });
          if (select.parentNode !== this) this.appendChild(select);
          this.classList.remove("c-version");
          select.classList.add("c-version");
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
      // The committed value selects the option (R20 T-07): without this the
      // host always submitted the first option regardless of `value`.
      const sel = this.querySelector("select");
      if (sel) {
        if (this.hasAttribute("name")) sel.setAttribute("name", this.getAttribute("name"));
        const val = this.getAttribute("value");
        if (val !== null) sel.value = val;
      }
    }
    enhance() {
      const sync = () => {
        const select = this.querySelector("select");
        if (!select || !this._internals) return;
        this._setFormValue(select.value);
      };
      sync();
      if (this._wiredVersion) return;
      this._wiredVersion = true;
      this.addEventListener("change", (e) => {
        const select = this.querySelector("select");
        if (!select || e.target !== select) return;
        // Reflect the committed selection so a consumer reading `value` sees
        // what the user picked, and a re-render rebuilds it.
        this.setAttribute("value", select.value);
        sync();
        this._emitForm("contour:change");
      });
    }
    formResetCallback() {
      // Restore the authored default, not the first option (R20 T-08).
      this._contourResetting = true;
      try {
        const def = this._versionDefault ?? null;
        if (def === null) this.removeAttribute("value");
        else this.setAttribute("value", def);
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
  define("contour-version", ContourVersionControl);
/**
 * Textarea: a `<textarea>` wrapper with placeholder, required, disabled, error
 * and help states. Form associated; emits `contour:input` / `contour:change`.
 */
class ContourTextarea extends ContourBase {
    static get observed() { return ["placeholder", "required", "disabled", "error", "help", "value", "name", "label"]; }
    static get properties() { return { placeholder: { attribute: "placeholder" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, value: { attribute: "value" }, name: { attribute: "name" }, label: { attribute: "label" } }; }
    static get formAssociated() { return true; }
    render() {
      const ta = this.ensure("textarea", () => { const el = document.createElement("textarea"); el.className = "c-textarea"; return el; });
      ta.className = "c-textarea";
      // value and name reach the generated control; typed text survives re-renders via base user-dirty tracking.
      if (this.hasAttribute("name")) ta.name = this.getAttribute("name");
      else ta.removeAttribute("name");
      if (this.hasAttribute("value")) ta.value = this.getAttribute("value");
      if (this.hasAttribute("aria-label") && !ta.hasAttribute("aria-label")) ta.setAttribute("aria-label", this.getAttribute("aria-label"));
      if (this.hasAttribute("label") && !ta.hasAttribute("aria-label")) ta.setAttribute("aria-label", this.getAttribute("label"));
      if (!ta.hasAttribute("aria-label")) ta.setAttribute("aria-label", labelText(this, "textarea", "Textarea"));
      if (this.hasAttribute("placeholder")) ta.placeholder = this.getAttribute("placeholder");
      else ta.removeAttribute("placeholder");
      if (this.hasAttribute("required")) ta.setAttribute("required", "");
      else ta.removeAttribute("required");
      if (this.hasAttribute("disabled")) { ta.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { ta.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-textarea__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-textarea__message"; this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-textarea__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
    }
    enhance() {
      const ta = this.querySelector("textarea");
      if (ta && this._internals) {
        this._setFormValue(ta.value);
        this._syncValidity(this.hasAttribute("required") && !ta.value.trim());
      }
      if (this._wiredTextarea) return;
      this._wiredTextarea = true;
      this.addEventListener("input", (e) => {
        const t = this.querySelector("textarea");
        if (!t || e.target !== t || !this._internals) return;
        this._setFormValue(t.value);
        this._emitForm("contour:input");
        this._syncValidity(this.hasAttribute("required") && !t.value.trim());
      });
      this.addEventListener("change", (e) => {
        const t = this.querySelector("textarea");
        if (!t || e.target !== t || !this._internals) return;
        this._setFormValue(t.value);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !t.value.trim());
      });
    }
  }
  define("contour-textarea", ContourTextarea);
/**
 * Input: an `<input>` wrapper with type, placeholder, required, value, disabled,
 * error and help states. Form associated; emits `contour:input` / `contour:change`.
 *
 * The help/error message (`.c-input__message`) carries a per-instance `id` and is
 * linked to the generated `<input>` with `aria-describedby`; `error` also sets
 * `aria-invalid="true"`. The CSS `:user-valid` / `:user-invalid` de-emphasis is
 * the visual half of that state — it activates only after the user has edited and
 * blurred the control (the browser's `:user-*` heuristic), so a pristine field is
 * never marked invalid before the user types.
 */
class ContourInputFull extends ContourBase {
    static get observed() { return ["type", "placeholder", "required", "value", "disabled", "error", "help", "label", "name"]; }
    static get properties() { return { type: { attribute: "type" }, placeholder: { attribute: "placeholder" }, required: { attribute: "required", type: Boolean }, value: { attribute: "value" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, label: { attribute: "label" }, name: { attribute: "name" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-input");
      const input = this.ensure("input", () => { const el = document.createElement("input"); el.className = "c-input"; return el; });
      input.className = "c-input";
      input.type = this.getAttribute("type") || "text";
       input.placeholder = this.getAttribute("placeholder") || "";
      // The name keys the base class's value/focus preservation and matches
      // the native control's own contract (R20 T-02/T-08).
      if (this.hasAttribute("name")) input.name = this.getAttribute("name");
      else input.removeAttribute("name");
       let label = this.getAttribute("label");
       if (!label) {
         const field = this.closest("contour-field");
         if (field) label = field.getAttribute("label");
       }
       if (label) input.setAttribute("aria-label", label);
       else if (!input.getAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "input", "Input"));
      if (this.hasAttribute("value")) input.value = this.getAttribute("value");
      if (this.hasAttribute("required")) input.setAttribute("required", "");
      else input.removeAttribute("required");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      // Error/help text
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-input__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-input__message"; this.appendChild(msg); }
        // U-11: a stable per-instance id links the message to the control via
        // aria-describedby, so a screen reader reads help/error on focus.
        if (!msg.id) msg.id = contourId("input-message");
        msg.textContent = err || help || "";
        msg.classList.toggle("c-input__message--error", !!err);
        input.setAttribute("aria-describedby", msg.id);
      } else if (msg) { msg.remove(); input.removeAttribute("aria-describedby"); }
      // U-11: `aria-invalid` reflects the error state to AT (the CSS :user-invalid
      // de-emphasis is the visual half; this is the semantic half).
      if (err) { this.classList.add("is-error"); input.setAttribute("aria-invalid", "true"); }
      else { this.classList.remove("is-error"); input.removeAttribute("aria-invalid"); }
    }
    enhance() {
      const input = this.querySelector("input");
      if (input && this._internals) {
        this._setFormValue(input.value);
        this._syncValidity(this.hasAttribute("required") && !input.value.trim());
      }
      if (this._wiredInput) return;
      this._wiredInput = true;
      this.addEventListener("input", (e) => {
        const inp = this.querySelector("input");
        if (!inp || e.target !== inp || !this._internals) return;
        this._setFormValue(inp.value);
        this._emitForm("contour:input");
        this._syncValidity(this.hasAttribute("required") && !inp.value.trim());
      });
      this.addEventListener("change", (e) => {
        const inp = this.querySelector("input");
        if (!inp || e.target !== inp || !this._internals) return;
        this._setFormValue(inp.value);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !inp.value.trim());
      });
    }
  }
  define("contour-input", ContourInputFull);
/**
 * InputGroup: a text input with an optional search icon, a clear (×) affordance
 * and a submit (→) affordance. Attributes: `label`, `placeholder`, `clearable`,
 * `submit`, `value`, `name`, `required`, `disabled`. Form associated: the host
 * submits its value through ElementInternals. Emits `contour:input` /
 * `contour:change`, and `contour:change` (bubbles, composed) with `{ value: "" }`
 * on clear.
 */
class ContourInputGroup extends ContourBase {
    static get observed() { return ["label", "placeholder", "clearable", "submit", "value", "name", "required", "disabled"]; }
    static get properties() { return { label: { attribute: "label" }, placeholder: { attribute: "placeholder" }, clearable: { attribute: "clearable", type: Boolean }, submit: { attribute: "submit", type: Boolean }, value: { attribute: "value" }, name: { attribute: "name" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-input-group");
      const icon = this.ensure("svg", () => { const el = document.createElementNS("http://www.w3.org/2000/svg", "svg"); el.setAttribute("aria-hidden", "true"); const use = document.createElementNS("http://www.w3.org/2000/svg", "use"); use.setAttribute("href", "#i-search"); el.appendChild(use); return el; });
      const input = this.ensure("input.c-input", () => { const el = document.createElement("input"); el.className = "c-input"; el.type = "text"; return el; });
      input.placeholder = this.getAttribute("placeholder") || this.getAttribute("label") || "";
      // Form participation (R20 T-05): the host submits through internals,
      // and the inner control carries the name/value the author wrote.
      if (this.hasAttribute("name")) input.name = this.getAttribute("name");
      else input.removeAttribute("name");
      if (this.hasAttribute("value")) input.value = this.getAttribute("value");
      if (this.hasAttribute("required")) input.setAttribute("required", "");
      else input.removeAttribute("required");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const label = this.getAttribute("label");
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", label || "Search");
      // Clear affordance.
      const oldClear = this.querySelector(".c-input-group__clear");
      if (oldClear) oldClear.remove();
      if (this.hasAttribute("clearable")) {
        const btn = document.createElement("button");
        btn.className = "c-input-group__clear";
        btn.type = "button";
        btn.setAttribute("aria-label", labelText(this, "clear", "Clear"));
        btn.textContent = "×";
        this.appendChild(btn);
      }
      // Submit affordance.
      const oldSubmit = this.querySelector(".c-input-group__submit");
      if (oldSubmit) oldSubmit.remove();
      if (this.hasAttribute("submit")) {
        const btn = document.createElement("button");
        btn.className = "c-input-group__submit";
        btn.type = "submit";
        btn.setAttribute("aria-label", labelText(this, "submit", "Submit"));
        btn.textContent = "→";
        this.appendChild(btn);
      }
    }
    enhance() {
      const input = this.querySelector("input.c-input");
      if (input && this._internals) {
        this._setFormValue(input.value);
        this._syncValidity(this.hasAttribute("required") && !input.value.trim());
      }
      if (this._wiredInputGroup) return;
      this._wiredInputGroup = true;
      this.addEventListener("input", (e) => {
        const inp = this.querySelector("input.c-input");
        if (!inp || e.target !== inp || !this._internals) return;
        this._setFormValue(inp.value);
        this._emitForm("contour:input");
        this._syncValidity(this.hasAttribute("required") && !inp.value.trim());
      });
      this.addEventListener("change", (e) => {
        const inp = this.querySelector("input.c-input");
        if (!inp || e.target !== inp || !this._internals) return;
        this._setFormValue(inp.value);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !inp.value.trim());
      });
      this.addEventListener("click", (e) => {
        const clear = e.target && e.target.closest ? e.target.closest(".c-input-group__clear") : null;
        if (clear && this.contains(clear)) {
          e.preventDefault();
          const input = this.querySelector("input.c-input");
          if (input) { input.value = ""; input.focus(); }
          if (this._internals) {
            this._setFormValue("");
            this._syncValidity(this.hasAttribute("required"));
          }
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: "" } }));
        }
      });
    }
  }
  define("contour-input-group", ContourInputGroup);
