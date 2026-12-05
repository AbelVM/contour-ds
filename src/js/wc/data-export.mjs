import { setHTML, ContourBase, define, onDispose, formatValue, contourId, navKey, isRtl, cssLength , safeColor, warnBadJson, labelText } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, parseArrayAttr, stateLabel } from './states.mjs';
import { donutSlices, barRects, smoothPath, polylinePoints, contourPaths } from './svg.mjs';
import { paintDonutGlyph, paintSparklineGlyph, paintPurityRing } from './glyph.mjs';

/**
 * Error Boundary: web component wrapper.
 * Attributes: `fallback`, `error`.
 */
class ContourErrorBoundary extends ContourBase {
    static get observed() { return ["fallback", "error"]; }
    static get properties() { return { fallback: { attribute: "fallback" }, error: { attribute: "error" } }; }
    render() {
      this.classList.add("c-error-boundary");
// Author's role/live-region outranks boundary defaults; overwriting silently changed host semantics (F-RO18).
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-live")) this.setAttribute("aria-live", "polite");
      const err = this.getAttribute("error");
      if (err) {
        this.dataset.state = "error";
// Hide authored children, show fallback. `display: none` restored from prior value, not `""` (UA default turns span/tr into block, F-RO17).
        Array.from(this.children).forEach((c) => {
          if (c.hasAttribute("data-fallback")) return;
          if (c.dataset.contourDisplay === undefined) {
            c.dataset.contourDisplay = c.style.display;
          }
          c.style.display = "none";
        });
        let fb = this.querySelector("[data-fallback]");
        if (!fb) {
          fb = document.createElement("div");
          fb.className = "c-error-boundary__fallback";
          fb.dataset.fallback = "";
          fb.dataset.contourGenerated = "1";
          fb.textContent = this.getAttribute("fallback") || "Something went wrong.";
          this.appendChild(fb);
        } else {
          if (fb.style.display === "none") fb.style.display = "";
          if (fb.dataset.contourGenerated === "1" || this.hasAttribute("fallback")) {
            fb.textContent = this.getAttribute("fallback") || fb.textContent || "Something went wrong.";
          }
        }
      } else {
        this.dataset.state = "ready";
        Array.from(this.children).forEach((c) => {
          if (c.hasAttribute("data-fallback")) {
            if (c.dataset.contourGenerated === "1") c.remove();
            else c.style.display = "none";
            return;
          }
          if (c.dataset.contourDisplay !== undefined) {
            c.style.display = c.dataset.contourDisplay;
            delete c.dataset.contourDisplay;
          } else if (c.style.display === "none") {
            c.style.display = "";
          }
        });
      }
    }
    enhance() {
      if (this._wiredErrorBoundary) return;
      this._wiredErrorBoundary = true;
      // Catch errors thrown by descendants during render/event handling.
      this.addEventListener("error", (e) => {
        e.stopPropagation();
        const msg = (e && e.error && e.error.message) ? e.error.message : (e && e.message) ? e.message : "Unknown error";
        const src = e && e.target && (e.target.src || e.target.href) ? (e.target.src || e.target.href) : undefined;
        this.setAttribute("error", msg);
        this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: src ? { message: msg, src } : { message: msg } }));
      }, true);
    }
  }
  define("contour-error-boundary", ContourErrorBoundary);

class ContourDataExport extends ContourBase {
    static get observed() { return ["data", "format", "filename", "label", "scope", "crs", "provenance", "selected"]; }
    static get properties() { return { data: { attribute: "data" }, format: { attribute: "format" }, filename: { attribute: "filename" }, label: { attribute: "label" }, scope: { attribute: "scope" }, crs: { attribute: "crs" }, provenance: { attribute: "provenance" }, selected: { attribute: "selected" } }; }
// R34-164: export intent. `scope` narrows the `data` array to the rows a
// consumer means to export — visible / filtered / selected / all (default).
// `selected` is a JSON array of row keys (or rows carrying `selected: true`);
// `visible`/`filtered` read a per-row flag so a host that already computed the
// view can hand the full array and let the export honour the scope.
  scopeRows(rows, scope) {
    if (scope === "selected") {
      let keys = null;
      const sel = this.getAttribute("selected");
      if (sel) { try { const a = JSON.parse(sel); if (Array.isArray(a)) keys = new Set(a.map((k) => String(k))); } catch (e) { warnBadJson(this, "selected", e); } }
      return rows.filter((r) => (keys ? keys.has(String(r && (r.key ?? r.id ?? ""))) : !!(r && r.selected)));
    }
    if (scope === "visible") return rows.filter((r) => r && r.visible !== false);
    if (scope === "filtered") return rows.filter((r) => r && r.filtered !== true);
    return rows;
  }
    render() {
      this.classList.add("c-data-export");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "data-export", "Data export"));
      const rawFmt = (this.getAttribute("format") || "json").toLowerCase();
      const fmt = (rawFmt === "csv" || rawFmt === "json") ? rawFmt : "json";
      const btn = this.ensure(".c-data-export__btn", () => {
        const b = document.createElement("button");
// `c-btn` carries control contract (press language, focus ring, disabled) — hand-rolled rule couldn't keep in step (F-CSS21).
        b.className = "c-btn c-data-export__btn";
        b.type = "button";
        return b;
      });
      // R31-145: a primary action keeps its text and gains an icon (icon+text).
      setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-download" /></svg>');
      btn.appendChild(document.createTextNode(" " + (this.getAttribute("label") || (labelText(this, "export", "Export") + " " + fmt.toUpperCase()))));
      if (btn.parentNode !== this) this.appendChild(btn);
    }
    enhance() {
      if (this._wiredDataExport) return;
      this._wiredDataExport = true;
      const csvCell = (v) => {
        let s = v == null ? "" : String(v);
        // R31-49: neutralize spreadsheet formula injection (CSV injection). A
        // cell beginning with = + - @ (or a leading tab/CR) is executed as a
        // formula by Excel/Sheets; prefix a single quote so it stays text.
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-data-export__btn") : null;
        if (!btn || !this.contains(btn)) return;
        const rawFmt = (this.getAttribute("format") || "json").toLowerCase();
        const fmt = (rawFmt === "csv" || rawFmt === "json") ? rawFmt : (console.warn("[contour-data-export] unsupported format:", rawFmt), "json");
        const scope = (this.getAttribute("scope") || "all").toLowerCase();
        const raw = this.getAttribute("data") || "[]";
        let allRows = [];
        let parsed = false;
        try { const a = JSON.parse(raw); if (Array.isArray(a)) { allRows = a; parsed = true; } } catch (err) { warnBadJson(this, "data", err); }
        const rows = this.scopeRows(allRows, scope);
        const count = rows.length;
        const total = allRows.length;
        let text = raw;
        if (parsed && (scope !== "all" || fmt === "csv")) {
          if (fmt === "csv") {
            if (rows.length === 0) {
              text = "";
            } else {
              const keys = Object.keys(rows[0]);
              text = [keys.map(csvCell).join(",")].concat(rows.map((r) => keys.map((k) => csvCell(r[k])).join(","))).join("\r\n");
            }
          } else {
            text = JSON.stringify(rows);
          }
        }
        // R31-49: prepend a UTF-8 BOM to CSV so Excel/Sheets read non-ASCII
        // correctly; revoke the object URL asynchronously so the download has
        // actually started before the blob is released (a sync revoke can cancel
        // it in some engines).
        const blob = new Blob([fmt === "csv" ? "\uFEFF" + text : text], { type: fmt === "csv" ? "text/csv" : "application/json" });
        const url = URL.createObjectURL(blob);
        const filename = this.getAttribute("filename") || ("export." + fmt);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 0);
        // R34-164: file metadata + intent so a host can report what was written
        // (scope, count/total for progress, resolved filename, CRS/provenance).
        const detail = { format: fmt, scope, count, total, filename };
        const crs = this.getAttribute("crs");
        if (crs) detail.crs = crs;
        const provenance = this.getAttribute("provenance");
        if (provenance) detail.provenance = provenance;
        this.dispatchEvent(new CustomEvent("contour:export", { bubbles: true, composed: true, detail }));
      });
    }
  }
  define("contour-data-export", ContourDataExport);

// Query builder: field/operator/value rows with AND/OR connectors, remove button per row, Add rule button; renders from `query` JSON, emits contour:change.
/**
 * Read a rule's value from its type-aware editor (R34-165): a range is two
 * inputs joined "low,high", a null checkbox is the string "null", everything
 * else is the single control's value.
 */
function readRuleValue(row) {
  const low = row.querySelector('.c-query-builder__value[data-part="low"]');
  const high = row.querySelector('.c-query-builder__value[data-part="high"]');
  if (low || high) return [low ? low.value : "", high ? high.value : ""].join(",");
  const nullBox = row.querySelector(".c-query-builder__null");
  if (nullBox) return nullBox.checked ? "null" : "";
  return row.querySelector(".c-query-builder__value")?.value || "";
}
/**
 * Query builder: a controlled rule editor. Emits `contour:change` with
 * `{ query, draft }`.
 *
 * Contract (U-13) — all three inputs are JSON **attribute strings**:
 * - `fields`: an array of column definitions. Each item is a string, or an
 *   object `{ value?, key?, label?, name?, type?, options? }`. `type` is one of
 *   `text | number | date | enum | null | range` and selects the value editor;
 *   `enum` requires `options` (array of strings or `{ value, label }`). A map
 *   object (`{ "<key>": <meta> }`) is also accepted and normalised to the array
 *   form. A non-array, non-map value degrades to an empty field list rather than
 *   throwing (which used to surface as "Component failed to render").
 * - `query`: an array of rule objects `{ id?, field, op, value, connector?,
 *   group?, not? }` (`op` ∈ `= != > < contains`; `connector` ∈ `AND OR` on every
 *   rule after the first; `group` groups consecutive rules; `not` negates). An
 *   object with a `rules` array is also accepted.
 * - `draft`: boolean. While present, edits are held locally and announced with
 *   `draft:true`; removing it (or `commitDraft()`) finalises the draft into
 *   `query` and announces `draft:false`.
 */
class ContourQueryBuilder extends ContourBase {
  static get observed() { return ["query", "fields", "draft"]; }
  static get properties() { return { query: { attribute: "query" }, fields: { attribute: "fields" }, draft: { attribute: "draft", type: Boolean } }; }
// Single reader for whole component: add/remove/move/group-edit all need same DOM→query projection; three copies had drifted (connector never read, AND/OR edits silently dropped).
  readRules() {
    const rows = [];
    const nodes = Array.from(this.querySelectorAll(".c-query-builder__row"));
// One connector per gap (connector i-1 joins row i-1 to row i); siblings of rows/groups, lookup by position not parentage.
    const conns = Array.from(this.querySelectorAll(".c-query-builder__connector__op"));
    nodes.forEach((r, i) => {
      const rule = {
// R34-165: stable identity. A rule keeps its `id` across structural edits so a
// consumer's optimistic write targets the same rule, not the row that slid into
// its index.
        id: r.dataset.ruleId || ("r" + i),
        field: r.querySelector(".c-query-builder__field")?.value || "",
        op: r.querySelector(".c-query-builder__op")?.value || "=",
        value: readRuleValue(r),
      };
      if (i > 0 && conns[i - 1]) rule.connector = conns[i - 1].value || "AND";
      const g = r.closest(".c-query-builder__group");
      if (g) rule.group = g._groupName || "";
      // R34-165: NOT is a per-rule negation, a shape+word toggle (never colour).
      if (r.querySelector(".c-query-builder__not")?.getAttribute("aria-pressed") === "true") rule.not = true;
      rows.push(rule);
    });
    return rows;
  }
// Connectors belong to GAP between rules, not to a rule. Structural edit changes which rule sits on each side of gap, so connector re-applied by position after: carrying on rule made AND/OR travel with moved rule, left stray on first row.
  static reindexConnectors(rows, conns) {
    rows.forEach((r, i) => {
      if (i > 0 && conns && conns[i]) r.connector = conns[i];
      else delete r.connector;
    });
    return rows;
  }
// `query` write-back normally rebuilds rows; wrong during field edit: `change` fires on blur/select, rebuild destroys control (focus falls to body, WC5-76). Write allowed with re-render suppressed.
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "query" && this._suppressQueryRender) return;
    super.attributeChangedCallback(name, oldValue, newValue);
    // R34-165: removing `draft` finalizes the held draft into `query`.
    if (name === "draft" && oldValue != null && newValue == null && this._draftRows) {
      this.commitDraft();
    }
  }
  // Write the model back and say so.
  commit(rows, rerender = true) {
    // R34-165: draft/commit. In draft mode edits are held locally and announced
    // with draft:true; the author's `query` attribute is untouched until the
    // draft is committed (attribute removed or commitDraft() called).
    const draft = this.hasAttribute("draft");
    if (draft) {
      this._draftRows = rows;
    } else if (rerender) {
      this.setAttribute("query", JSON.stringify(rows));
    } else {
      this._suppressQueryRender = true;
      try { this.setAttribute("query", JSON.stringify(rows)); }
      finally { this._suppressQueryRender = false; }
    }
    this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { query: rows, draft } }));
  }
  // Finalize a draft: write it to `query` and announce draft:false (R34-165).
  commitDraft() {
    const rows = this._draftRows || this.readRules();
    this._draftRows = null;
    this.removeAttribute("draft");
    this.setAttribute("query", JSON.stringify(rows));
    this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { query: rows, draft: false } }));
  }
  render() {
    this.classList.add("c-query-builder");
    const fields = this.getAttribute("fields");
    // U-13: accept an array of strings/objects OR a `{ key: meta }` map; never
    // throw on an unexpected shape (that surfaced as "Component failed to
    // render"). A field item's key is `value ?? key ?? label ?? name`.
    const fieldKey = (f) => (typeof f === "string" ? f : (f.value ?? f.key ?? f.label ?? f.name ?? ""));
    const fieldLabel = (f) => (typeof f === "string" ? f : (f.label ?? f.name ?? f.value ?? f.key ?? ""));
    let fieldList = [];
    if (fields) {
      try {
        const p = JSON.parse(fields);
        if (Array.isArray(p)) fieldList = p;
        else if (p && typeof p === "object") fieldList = Object.keys(p).map((k) => (p[k] && typeof p[k] === "object" ? { value: k, ...p[k] } : k));
      } catch (e) { fieldList = []; }
    }
    const query = this.getAttribute("query");
    let rules = [];
    // R34-165: in draft mode the rows come from the held draft, not the attr.
    if (this.hasAttribute("draft") && this._draftRows) {
      rules = this._draftRows;
    } else if (query) {
      try {
        const p = JSON.parse(query);
        // U-13: an array of rules, or an object carrying a `rules` array.
        if (Array.isArray(p)) rules = p;
        else if (p && Array.isArray(p.rules)) rules = p.rules;
      } catch (e) { rules = []; }
    }
    // Field metadata (type/options) drives the value editor (R34-165).
    const fieldMeta = (name) => fieldList.find((f) => fieldKey(f) === name) || {};
    const list = this.ensure(".c-query-builder__list", () => { const el = document.createElement("div"); el.className = "c-query-builder__list"; return el; });
    Array.from(list.querySelectorAll(".c-query-builder__row, .c-query-builder__connector, .c-query-builder__group")).forEach((n) => n.remove());
    let currentGroup = null;
    rules.forEach((rule, i) => {
      // Grouping: consecutive rules sharing a non-empty `group` label are
      // wrapped in a .c-query-builder__group with a .c-query-builder__group-label.
      const groupName = (rule && rule.group) ? String(rule.group) : "";
      const sameGroup = !!(groupName && currentGroup && currentGroup._groupName === groupName);
      let conn = null;
      if (i > 0) {
        conn = document.createElement("div");
        conn.className = "c-query-builder__connector";
        const sel = document.createElement("select");
        sel.className = "c-input c-query-builder__connector__op";
        sel.setAttribute("aria-label", labelText(this, "connector", "Connector") + " " + i);
        ["AND", "OR"].forEach((c) => {
          const opt = document.createElement("option");
          opt.value = c; opt.textContent = c;
          if (c === (rule.connector || "AND")) opt.selected = true;
          sel.appendChild(opt);
        });
        conn.appendChild(sel);
      }
      if (groupName) {
        if (!sameGroup) {
          if (conn) list.appendChild(conn);
          currentGroup = document.createElement("div");
          currentGroup.className = "c-query-builder__group";
          currentGroup._groupName = groupName;
          const head = document.createElement("div");
          head.className = "c-query-builder__group-head";
          const lbl = document.createElement("div");
          lbl.className = "c-query-builder__group-label";
          lbl.textContent = groupName;
          // Groups are part of the model, so they have to be editable from the
          // page rather than only from the JSON attribute (WC5-33).
          const rm = document.createElement("button");
          rm.type = "button";
          rm.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__group-remove";
          rm.setAttribute("aria-label", labelText(this, "remove-group", "Remove group") + " " + groupName);
          rm.setAttribute("data-group", groupName);
          rm.textContent = "\u00d7";
          head.appendChild(lbl);
          head.appendChild(rm);
          currentGroup.appendChild(head);
          list.appendChild(currentGroup);
        } else if (conn) {
          currentGroup.appendChild(conn);
        }
      } else {
        if (conn) list.appendChild(conn);
        currentGroup = null;
      }
      const row = document.createElement("div");
      row.className = "c-query-builder__row";
      row.dataset.ruleId = rule.id || ("r" + i);
      const field = document.createElement("select");
      field.className = "c-input c-query-builder__field";
      field.setAttribute("aria-label", labelText(this, "field", "Field") + " " + (i + 1));
      fieldList.forEach((f) => {
        const opt = document.createElement("option");
        opt.value = fieldKey(f);
        opt.textContent = fieldLabel(f);
        if (opt.value === rule.field) opt.selected = true;
        field.appendChild(opt);
      });
      const op = document.createElement("select");
      op.className = "c-input c-query-builder__op";
      op.setAttribute("aria-label", labelText(this, "operator", "Operator") + " " + (i + 1));
      ["=", "!=", ">", "<", "contains"].forEach((o) => {
        const opt = document.createElement("option");
        opt.value = o; opt.textContent = o;
        if (o === rule.op) opt.selected = true;
        op.appendChild(opt);
      });
// R34-165: type-aware value editor from field metadata — date picker, enum
// select, null checkbox, range (two inputs), text fallback.
      const meta = fieldMeta(rule.field);
      const vtype = meta.type || "text";
      const mkText = (type, value, part) => {
        const el = document.createElement("input");
        el.className = "c-input c-query-builder__value";
        el.type = type;
        if (part) el.dataset.part = part;
        el.setAttribute("value", value || "");
        el.value = value || "";
        el.setAttribute("aria-label", labelText(this, "value", "Value") + " " + (i + 1) + (part ? " " + part : ""));
        return el;
      };
      let val;
      if (vtype === "enum" && Array.isArray(meta.options) && meta.options.length) {
        val = document.createElement("select");
        val.className = "c-input c-query-builder__value";
        val.setAttribute("aria-label", labelText(this, "value", "Value") + " " + (i + 1));
        meta.options.forEach((o) => {
          const opt = document.createElement("option");
          opt.value = typeof o === "string" ? o : (o.value ?? o);
          opt.textContent = typeof o === "string" ? o : (o.label ?? o.value ?? o);
          if (opt.value === rule.value) opt.selected = true;
          val.appendChild(opt);
        });
      } else if (vtype === "null") {
        val = document.createElement("input");
        val.type = "checkbox";
        val.className = "c-query-builder__value c-query-builder__null";
        val.checked = rule.value === "null";
        val.setAttribute("aria-label", labelText(this, "is-null", "Is null") + " " + (i + 1));
      } else if (vtype === "range") {
        const parts = String(rule.value || "").split(",");
        val = document.createDocumentFragment();
        val.appendChild(mkText("number", parts[0], "low"));
        val.appendChild(mkText("number", parts[1], "high"));
      } else {
        val = mkText(vtype === "date" ? "date" : "text", rule.value);
      }
// R34-165: NOT is a per-rule negation toggle (shape+word, aria-pressed).
      const notBtn = document.createElement("button");
      notBtn.type = "button";
      notBtn.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__not";
      notBtn.setAttribute("aria-label", labelText(this, "negate", "Negate") + " " + (i + 1));
      notBtn.setAttribute("aria-pressed", rule.not ? "true" : "false");
      notBtn.textContent = "NOT";
// Reordering (WC5-75): buttons not drag handles (pointer-only), so keyboard can reach same operation.
      const up = document.createElement("button");
      up.type = "button";
      up.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__move c-query-builder__move--up";
      up.setAttribute("aria-label", labelText(this, "move-rule", "Move rule") + " " + (i + 1) + " " + labelText(this, "up", "up"));
      up.textContent = "\u2191";
      if (i === 0) up.disabled = true;
      const down = document.createElement("button");
      down.type = "button";
      down.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__move c-query-builder__move--down";
      down.setAttribute("aria-label", labelText(this, "move-rule", "Move rule") + " " + (i + 1) + " " + labelText(this, "down", "down"));
      down.textContent = "\u2193";
      if (i === rules.length - 1) down.disabled = true;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__remove";
      remove.setAttribute("aria-label", labelText(this, "remove-rule", "Remove rule") + " " + (i + 1));
      remove.textContent = "\u00d7";
      row.appendChild(field); row.appendChild(op); row.appendChild(val); row.appendChild(notBtn);
      row.appendChild(up); row.appendChild(down); row.appendChild(remove);
      if (currentGroup) currentGroup.appendChild(row); else list.appendChild(row);
    });
    const add = this.ensure(".c-query-builder__add", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-query-builder__add"; return b; });
    // R31-145: primary add actions are icon+text.
    setHTML(add, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-plus" /></svg>');
    add.appendChild(document.createTextNode(" " + labelText(this, "add-rule", "Add rule")));
    if (add.parentNode !== this) this.appendChild(add);
    const addGroup = this.ensure(".c-query-builder__add-group", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__add-group"; return b; });
    setHTML(addGroup, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-plus" /></svg>');
    addGroup.appendChild(document.createTextNode(" " + labelText(this, "add-group", "Add group")));
    if (addGroup.parentNode !== this) this.appendChild(addGroup);
  }
  enhance() {
    if (this._wiredQueryBuilder) return;
    this._wiredQueryBuilder = true;
// Field/op/value/connector edits reach consumer; connector <select> keyboard is platform's (WC5-76); changing it was a no-op.
    this.addEventListener("change", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (!t.matches(".c-query-builder__field, .c-query-builder__op, .c-query-builder__value, .c-query-builder__connector__op")) return;
      this.commit(this.readRules(), false);
    });
    this.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      // R34-165: NOT toggle flips aria-pressed and commits the negation.
      const notBtn = t.closest(".c-query-builder__not");
      if (notBtn) {
        const next = notBtn.getAttribute("aria-pressed") !== "true";
        notBtn.setAttribute("aria-pressed", String(next));
        this.commit(this.readRules(), false);
        return;
      }
      if (t.closest(".c-query-builder__add")) {
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        rows.push({ field: "", op: "=", value: "" });
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        const all = this.querySelectorAll(".c-query-builder__row");
        const added = all[all.length - 1];
        const f = added && added.querySelector(".c-query-builder__field");
        if (f) try { f.focus(); } catch (err) {}
        return;
      }
      if (t.closest(".c-query-builder__add-group")) {
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        const used = new Set(rows.map((r) => r.group).filter(Boolean));
        let n = 1;
        while (used.has("Group " + n)) n++;
        rows.push({ field: "", op: "=", value: "", group: "Group " + n });
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        const all = this.querySelectorAll(".c-query-builder__row");
        const added = all[all.length - 1];
        const f = added && added.querySelector(".c-query-builder__field");
        if (f) try { f.focus(); } catch (err) {}
        return;
      }
      const groupBtn = t.closest(".c-query-builder__group-remove");
      if (groupBtn) {
        const name = groupBtn.getAttribute("data-group") || "";
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules().filter((r) => (r.group || "") !== name);
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        return;
      }
      const moveBtn = t.closest(".c-query-builder__move");
      if (moveBtn) {
        const row = moveBtn.closest(".c-query-builder__row");
        if (!row) return;
        const isUp = moveBtn.classList.contains("c-query-builder__move--up");
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        const nodes = Array.from(this.querySelectorAll(".c-query-builder__row"));
        const idx = nodes.indexOf(row);
        if (idx < 0) return;
        const to = isUp ? idx - 1 : idx + 1;
        if (to < 0 || to >= rows.length) return;
        const tmp = rows[to]; rows[to] = rows[idx]; rows[idx] = tmp;
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        const movedRow = this.querySelectorAll(".c-query-builder__row")[to];
        const focusBtn = movedRow && movedRow.querySelector(isUp ? ".c-query-builder__move--up" : ".c-query-builder__move--down");
        if (focusBtn && !focusBtn.disabled) try { focusBtn.focus(); } catch (err) {}
        return;
      }
      if (t.closest(".c-query-builder__remove")) {
        const row = t.closest(".c-query-builder__row");
        if (!row) return;
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        const idx = Array.from(this.querySelectorAll(".c-query-builder__row")).indexOf(row);
        if (idx >= 0) rows.splice(idx, 1);
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
      }
    });
  }
}
define("contour-query-builder", ContourQueryBuilder);
