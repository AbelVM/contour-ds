import { setHTML, ContourBase, define, contourId, safeColor, labelText } from './core.mjs';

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
