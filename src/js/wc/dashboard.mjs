import { ContourBase, define, formatValue, navKey , warnBadJson, labelText, applyLabel, isRtl, readUrlState, writeUrlState, onDispose } from './core.mjs';
import { renderJsonError, clearJsonError } from './states.mjs';

/**
 * Dashboard state machine (R13-06).
 *
 * A dashboard widget moves through a small, well-defined set of states:
 *   loading  -> data is being fetched/rendered (show skeleton/spinner)
 *   empty    -> fetch resolved but no rows/points (show empty state)
 *   error    -> fetch failed (show error + retry affordance)
 *   stale    -> data present but older than the freshness threshold
 *   ready    -> data present and current (default)
 *
 * Analysis overlays (R34-162): on top of the load lifecycle a widget may be
 * loading/stale/partial/filtered/selected/locked/pinned. That vocabulary is
 * shared (states.mjs `ANALYSIS_STATES`): contour-widget-state reflects it as
 * `data-analysis-state` and announces the label, so a dashboard shell badges
 * every widget with one set of words rather than per-widget inventions.
 *
 * Components that participate:
 *   - contour-widget-state  : renders the state chrome (loading/empty/error)
 *     via its `state` attribute; emits `contour:retry` on retry click.
 *   - contour-brownout      : indicates the power level AND sheds its
 *     light-DOM children: a child hides at level >= its `data-shed`
 *     threshold (default 2) unless marked `data-essential`. The dial/ring
 *     shed at level 3 belongs to contour-gauge / contour-donut themselves;
 *     the chart family sheds legend/tooltip/gridlines at >= 2 and goes
 *     marks-only at >= 3 (R25-03).
 *   - contour-dash-freshness : live region announcing the last-updated value;
 *     consumers set `value` to an ISO timestamp and `format`/`locale`.
 *   - contour-dash-kpi-row  : renders one contour-kpi per item; emits
 *     `contour:select` with { index } on click.
 *
 * Retry/offline handling lives in the consumer (libreship): contour-ds only
 * provides the affordances (retry button in widget-state, brownout levels,
 * freshness live region). No data fetching or state management is shipped.
 *
 * Slot contracts (R13-17):
 *   - contour-dash-shell    : light-DOM children become the grid cells; the
 *     optional `title` attribute generates a contour-dash-toolbar with a
 *     `.c-dash-toolbar__title`. No shadow slots.
 *   - contour-dash-toolbar  : light-DOM children are appended after the
 *     generated title/actions; `.c-dash-toolbar__actions` is generated from
 *     the `actions` JSON attribute.
 *   - contour-dash-kpi-row  : light-DOM children are replaced by generated
 *     contour-kpi elements from the `items` attribute; authored children are
 *     only kept when no items are provided.
 *   - contour-dash-freshness : no slots; renders a `.c-dot` + text node.
 *   - contour-widget-state   : light-DOM children are the fallback content
 *     shown in the ready state.
 *   - contour-brownout       : light-DOM children are shed at level >= their
 *     `data-shed` threshold (default 2); `data-essential` children survive
 *     every level. Shedding is display-only and reversible.
 */
class ContourDashShell extends ContourBase {
    static get observed() { return ["title", "data-url-state"]; }
    static get properties() { return { title: { attribute: "title" }, "data-url-state": { attribute: "data-url-state" } }; }
    // R37-058: shareable dashboard state. Opt-in via data-url-state (param
    // name, default "dash"). The hash carries, compactly:
    //   widgets: { <id>: <effective state> } for descendant contour-widget-state
    //            hosts (ready omitted — the neutral default stays out of the URL)
    //   filters: the last contour:filter-change detail seen inside the shell
    //            (table column filters/sort/page/selection, chart filters)
    // Restore runs on enhance (URL wins): widget states are re-applied and a
    // contour:dash-state-restore event carries the filters for consumers to
    // re-apply to their engines/tables. Writes use replaceState (no scroll).
    _dashStateParam() {
      const v = this.getAttribute("data-url-state");
      return v === null ? null : (String(v).trim() || "dash");
    }
    _collectDashState() {
      const widgets = {};
      this.querySelectorAll("contour-widget-state").forEach((w) => {
        const id = w.id || w.getAttribute("name") || w.getAttribute("data-widget");
        if (!id) return;
        const state = w.getAttribute("data-state") || (typeof w._effectiveState === "function" ? w._effectiveState() : "ready");
        const analysis = w.getAttribute("data-analysis-state") || "";
        if (state !== "ready" || analysis) widgets[id] = analysis ? `${state}:${analysis}` : state;
      });
      const out = {};
      if (Object.keys(widgets).length) out.widgets = widgets;
      if (this._dashFilters) out.filters = this._dashFilters;
      return out;
    }
    _writeDashState() {
      const param = this._dashStateParam();
      if (!param) return;
      try {
        const state = this._collectDashState();
        if (!Object.keys(state).length) { writeUrlState({ [param]: null }); return; }
        writeUrlState({ [param]: JSON.stringify(state) });
      } catch (e) { /* no history API / circular detail */ }
    }
    _restoreDashState() {
      const param = this._dashStateParam();
      if (!param) return;
      let state = null;
      try {
        const st = readUrlState();
        const raw = st && st[param];
        if (raw) state = JSON.parse(raw);
      } catch (e) { state = null; }
      if (!state || typeof state !== "object") return;
      if (state.widgets && typeof state.widgets === "object") {
        for (const [id, val] of Object.entries(state.widgets)) {
          const w = this.querySelector(`contour-widget-state[id="${CSS.escape(id)}"]`)
            || this.querySelector(`contour-widget-state[name="${CSS.escape(id)}"]`)
            || this.querySelector(`contour-widget-state[data-widget="${CSS.escape(id)}"]`);
          if (!w) continue;
          const [eff, analysis] = String(val).split(":");
          if (eff && eff !== "ready") w.setAttribute("state", eff);
          else w.removeAttribute("state");
          if (analysis) w.setAttribute("analysis-state", analysis);
        }
      }
      if (state.filters) {
        this._dashFilters = state.filters;
        this.dispatchEvent(new CustomEvent("contour:dash-state-restore", { bubbles: true, composed: true, detail: { filters: state.filters, widgets: state.widgets || {} } }));
      }
    }
    enhance() {
      if (this._wiredDashShell) return;
      this._wiredDashShell = true;
      if (!this._dashStateParam()) return;
      this._restoreDashState();
      const onState = (e) => {
        if (e.target && this.contains(e.target)) this._writeDashState();
      };
      const onFilter = (e) => {
        if (e.target && this.contains(e.target)) {
          this._dashFilters = e.detail && e.detail.filter !== undefined ? e.detail.filter : e.detail;
          this._writeDashState();
        }
      };
      this.addEventListener("contour:state-change", onState);
      this.addEventListener("contour:filter-change", onFilter);
      onDispose(this, () => {
        this.removeEventListener("contour:state-change", onState);
        this.removeEventListener("contour:filter-change", onFilter);
      });
    }
    render() {
      this.classList.add("c-dash-shell");
      this.setAttribute("role", "region");
      const title = this.getAttribute("title");
      if (title) {
// `.c-dash-shell` owns no title; toolbar carries `.c-dash-toolbar__title`.
        const bar = this.ensure(".c-dash-toolbar", () => { const el = document.createElement("div"); el.className = "c-dash-toolbar"; return el; });
        if (bar.parentNode === this && this.firstChild !== bar) this.prepend(bar);
        const h = bar.querySelector(".c-dash-toolbar__title") || (() => { const el = document.createElement("span"); el.className = "c-dash-toolbar__title"; bar.appendChild(el); return el; })();
        h.textContent = title;
        this.setAttribute("aria-label", title);
      }
    }
  }
  define("contour-dash-shell", ContourDashShell);
class ContourDashToolbar extends ContourBase {
    static get observed() { return ["title", "actions"]; }
    static get properties() { return { title: { attribute: "title" }, actions: { attribute: "actions" } }; }
    render() {
      clearJsonError(this);
      this.classList.add("c-dash-toolbar");
      this.setAttribute("role", "toolbar");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-dash-toolbar__title", () => { const el = document.createElement("span"); el.className = "c-dash-toolbar__title"; return el; });
        t.textContent = title;
        this.setAttribute("aria-label", title);
      } else {
        const t = this.querySelector(".c-dash-toolbar__title");
        if (t) t.remove();
      }
      const actions = this.getAttribute("actions");
      if (actions) {
        try {
          const parsed = JSON.parse(actions);
          const wrap = this.ensure(".c-dash-toolbar__actions", () => { const el = document.createElement("div"); el.className = "c-dash-toolbar__actions"; return el; });
          wrap.innerHTML = "";
          parsed.forEach((a) => {
            const btn = document.createElement("button");
            btn.className = "c-btn c-btn--ghost c-btn--sm";
            btn.type = "button";
            btn.textContent = typeof a === "string" ? a : (a.label || a);
            wrap.appendChild(btn);
          });
        } catch (e) { warnBadJson(this, "attribute", e); renderJsonError(this, "dash-toolbar", "actions"); }
      } else {
        const w = this.querySelector(".c-dash-toolbar__actions");
        if (w) w.remove();
      }
    }
    enhance() {
      if (this._wiredDashToolbar) return;
      this._wiredDashToolbar = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-btn") : null;
        if (btn && this.contains(btn)) {
          const label = btn.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:dash-action", { bubbles: true, composed: true, detail: { label } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-btn") : null;
        if (!btn || !this.contains(btn)) return;
        const btns = Array.from(this.querySelectorAll(".c-btn"));
        const idx = btns.indexOf(btn);
        let next = -1;
        if (e.key === "ArrowRight") next = Math.min(btns.length - 1, idx + 1);
        else if (e.key === "ArrowLeft") next = Math.max(0, idx - 1);
        if (next >= 0) { e.preventDefault(); try { btns[next].focus(); } catch (err) {} }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); btn.click(); }
      });
    }
  }
  define("contour-dash-toolbar", ContourDashToolbar);
class ContourDashKpiRow extends ContourBase {
    static get observed() { return ["items", "title"]; }
    static get properties() { return { items: { attribute: "items" } }; }
    render() {
      this.classList.add("c-dash-kpi-row");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "KPI row");
// Remove only generated kpis on re-render; authored ones stay.
      Array.from(this.querySelectorAll("contour-kpi[data-contour-generated]")).forEach((n) => n.remove());
      const items = this.getAttribute("items");
      let parsed = null;
      if (items) { try { parsed = JSON.parse(items); } catch (e) { parsed = null; } }
      if (Array.isArray(parsed) && parsed.length) {
// Row projects the full KPI API (delta, direction, note, unit...).
        const passthrough = ["value", "label", "delta", "direction", "note", "unit", "format", "variant", "thresholds", "threshold", "sparkline", "polarity", "locale"];
        parsed.forEach((it, i) => {
          const k = document.createElement("contour-kpi");
          if (typeof it === "object" && it !== null) {
            for (const key of passthrough) {
              const val = it[key];
              if (val !== undefined && val !== null) {
// JSON.stringify non-string values so thresholds survive as attributes.
                k.setAttribute(key, typeof val === "string" ? val : JSON.stringify(val));
              }
            }
          } else {
            k.setAttribute("value", String(it));
          }
// One tab stop; roving keydown needs a tabbable item.
          k.setAttribute("tabindex", i === 0 ? "0" : "-1");
          k.dataset.contourGenerated = "";
          this.appendChild(k);
        });
      }
// Empty row keeps authored children or nothing; no invented KPI.
    }
    enhance() {
      if (this._wiredDashKpiRow) return;
      this._wiredDashKpiRow = true;
      this.addEventListener("click", (e) => {
        const kpi = e.target && e.target.closest ? e.target.closest("contour-kpi") : null;
        if (kpi && this.contains(kpi)) {
          const kpis = Array.from(this.querySelectorAll("contour-kpi"));
          const idx = kpis.indexOf(kpi);
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const kpis = Array.from(this.querySelectorAll("contour-kpi"));
        if (!kpis.length) return;
        navKey(e, kpis, {
          wrap: true,
          homeEnd: true,
          onNavigate: (i) => {
            kpis.forEach((k, j) => k.setAttribute("tabindex", j === i ? "0" : "-1"));
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: i } }));
          },
          onKey: (key, i) => {
            if (key === "Enter" || key === " ") this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: i } }));
          },
        });
      });
    }
  }
  define("contour-dash-kpi-row", ContourDashKpiRow);
class ContourDashFreshness extends ContourBase {
    static get observed() { return ["label", "value", "format", "locale"]; }
    static get properties() { return { label: { attribute: "label" }, value: { attribute: "value" }, format: { attribute: "format" }, locale: { attribute: "locale" } }; }
    render() {
      this.classList.add("c-dash-freshness");
      this.setAttribute("role", "status");
      this.setAttribute("aria-live", "polite");
      const label = this.getAttribute("label");
      const value = this.getAttribute("value");
// `.c-dot` is the live dot; words are a text node.
      const dot = this.ensure(".c-dot", () => { const el = document.createElement("span"); el.className = "c-dot c-dot--live c-dot--accent"; el.setAttribute("aria-hidden", "true"); return el; });
      if (dot.parentNode !== this) this.appendChild(dot);
      // Reset stale text node reference after base-class cleanup.
      if (!this._freshnessText || !this._freshnessText.parentNode) {
        this._freshnessText = document.createTextNode("");
        this.appendChild(this._freshnessText);
      }
      const formattedValue = value ? formatValue(value, this.getAttribute("format"), this.getAttribute("locale")) : value;
      this._freshnessText.nodeValue = [label, formattedValue].filter(Boolean).join(" ");
    }
  }
  define("contour-dash-freshness", ContourDashFreshness);
class ContourSavedView extends ContourBase {
    static get observed() { return ["name", "updated", "source", "active", "dirty", "conflict", "default"]; }
    static get properties() { return { name: { attribute: "name" }, updated: { attribute: "updated" }, source: { attribute: "source" }, active: { attribute: "active", type: Boolean }, dirty: { attribute: "dirty", type: Boolean }, conflict: { attribute: "conflict", type: Boolean }, "default": { attribute: "default", type: Boolean } }; }
    render() {
      this.classList.add("c-saved-view");
      this.setAttribute("role", "region");
      if (this.getAttribute("name")) this.setAttribute("aria-label", this.getAttribute("name"));
      if (this.hasAttribute("active")) {
        this.classList.add("c-saved-view--active");
      } else {
        this.classList.remove("c-saved-view--active");
      }
// Thumb named, not aria-hidden: name already covers it.
      const thumb = this.ensure(".c-saved-view__thumb", () => {
        const el = document.createElement("div");
        el.className = "c-saved-view__thumb";
        return el;
      });
// role + aria-label on thumb every render; factory covers generated only.
      thumb.setAttribute("role", "img");
      thumb.setAttribute("aria-label", `${labelText(this, "preview", "Preview")} — ${this.getAttribute("name") || labelText(this, "unnamed", "Saved view")}`);
      if (thumb.parentNode !== this) this.appendChild(thumb);
      const name = this.ensure(".c-saved-view__name", () => { const el = document.createElement("div"); el.className = "c-saved-view__name"; return el; });
      name.textContent = this.getAttribute("name") || "Saved view";
      let meta = this.querySelector(".c-saved-view__meta");
      if (!meta) { meta = document.createElement("div"); meta.className = "c-saved-view__meta"; this.appendChild(meta); }
      const updated = this.getAttribute("updated");
      const source = this.getAttribute("source");
      meta.replaceChildren();
      // R34-163: lifecycle badges. Default/dirty/conflict are shape+word, never
      // colour alone; they lead the meta line so a shell reads the view's state
      // before its provenance.
      const badges = [];
      if (this.hasAttribute("default")) badges.push(labelText(this, "default", "Default"));
      if (this.hasAttribute("dirty")) badges.push(labelText(this, "dirty", "Unsaved"));
      if (this.hasAttribute("conflict")) badges.push(labelText(this, "conflict", "Conflict"));
      badges.forEach((text, i) => {
        if (i > 0 || updated || source) meta.appendChild(document.createTextNode(" · "));
        const wrap = document.createElement("span");
        wrap.className = "c-saved-view__badge";
        wrap.textContent = text;
        meta.appendChild(wrap);
      });
      if (updated) {
        if (meta.childNodes.length) meta.appendChild(document.createTextNode(" · "));
        const wrap = document.createElement("span");
        wrap.textContent = `Updated ${updated}`;
        meta.appendChild(wrap);
      }
      if (source) {
        if (meta.childNodes.length) meta.appendChild(document.createTextNode(" · "));
        const wrap = document.createElement("span");
        wrap.textContent = `${labelText(this, "source", "Source")}: ${source}`;
        meta.appendChild(wrap);
      }
      let actions = this.querySelector(".c-saved-view__actions");
      if (!actions) { actions = document.createElement("div"); actions.className = "c-saved-view__actions"; this.appendChild(actions); }
// Controls matched by data-*, not text (localisation + R18-80 defect).
      const apply = actions.querySelector(".c-saved-view__apply") || (() => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--ghost c-btn--sm"; b.setAttribute("data-saved-view-apply", ""); actions.appendChild(b); return b; })();
      applyLabel(apply, this, "apply", "Apply");
      // R34-163: full lifecycle actions — rename, duplicate, share, and a
      // default toggle — alongside apply/remove. Each is a small ghost button
      // with an accessible name; the host owns the actual create/rename/share.
      const lifecycle = [
        ["rename", "rename", "Rename"],
        ["duplicate", "duplicate", "Duplicate"],
        ["share", "share", "Share"],
      ];
      lifecycle.forEach(([key, labelKey, fallback]) => {
        const btn = actions.querySelector(`.c-saved-view__${key}`) || (() => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--ghost c-btn--sm"; b.setAttribute(`data-saved-view-${key}`, ""); actions.appendChild(b); return b; })();
        applyLabel(btn, this, labelKey, fallback);
      });
      const defBtn = actions.querySelector(".c-saved-view__default") || (() => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--ghost c-btn--sm"; b.setAttribute("data-saved-view-default", ""); actions.appendChild(b); return b; })();
      applyLabel(defBtn, this, "default", "Set as default");
      defBtn.setAttribute("aria-pressed", this.hasAttribute("default") ? "true" : "false");
      const remove = actions.querySelector(".c-saved-view__remove") || (() => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--ghost c-btn--sm"; b.setAttribute("data-saved-view-remove", ""); actions.appendChild(b); return b; })();
      applyLabel(remove, this, "remove", "Remove");
    }
    enhance() {
      if (this._wiredSavedView) return;
      this._wiredSavedView = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!btn || !this.contains(btn)) return;
        const name = this.getAttribute("name");
        if (btn.hasAttribute("data-saved-view-apply")) {
          this.dispatchEvent(new CustomEvent("contour:apply", { bubbles: true, composed: true, detail: { name } }));
        } else if (btn.hasAttribute("data-saved-view-remove")) {
          this.dispatchEvent(new CustomEvent("contour:remove", { bubbles: true, composed: true, detail: { name } }));
        } else if (btn.hasAttribute("data-saved-view-rename")) {
          this.dispatchEvent(new CustomEvent("contour:rename", { bubbles: true, composed: true, detail: { name } }));
        } else if (btn.hasAttribute("data-saved-view-duplicate")) {
          this.dispatchEvent(new CustomEvent("contour:duplicate", { bubbles: true, composed: true, detail: { name } }));
        } else if (btn.hasAttribute("data-saved-view-share")) {
          this.dispatchEvent(new CustomEvent("contour:share", { bubbles: true, composed: true, detail: { name } }));
        } else if (btn.hasAttribute("data-saved-view-default")) {
          const next = !this.hasAttribute("default");
          this.dispatchEvent(new CustomEvent("contour:default", { bubbles: true, composed: true, detail: { name, default: next } }));
        }
      });
    }
  }
  define("contour-saved-view", ContourSavedView);
class ContourProvenance extends ContourBase {
    static get observed() { return ["source", "confidence", "resolution", "coverage", "warning", "methodology"]; }
    static get properties() { return { source: { attribute: "source" }, confidence: { attribute: "confidence" }, resolution: { attribute: "resolution" }, coverage: { attribute: "coverage" }, warning: { attribute: "warning" }, methodology: { attribute: "methodology" } }; }
    render() {
      this.classList.add("c-provenance");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "provenance", "Data provenance"));
// Provenance updates silently without a live region; polite one set unless authored.
      if (!this.hasAttribute("aria-live")) this.setAttribute("aria-live", "polite");
      const source = this.getAttribute("source");
      if (source) {
        const s = this.ensure(".c-provenance__source", () => { const el = document.createElement("span"); el.className = "c-provenance__source"; return el; });
        const b = document.createElement("b");
        b.textContent = labelText(this, "source", "Source") + ":";
        s.replaceChildren(b, document.createTextNode(" " + source));
      } else {
        const s = this.querySelector(".c-provenance__source");
        if (s) s.remove();
      }
      const confidence = this.getAttribute("confidence");
      if (confidence) {
        const c = this.ensure(".c-provenance__confidence", () => { const el = document.createElement("span"); el.className = "c-provenance__confidence"; return el; });
// Only high/medium/low get a modifier; unknown → --unknown (no-rule class dropped, F-CSS23).
        const level = String(confidence).toLowerCase();
        const known = level === "high" || level === "medium" || level === "low";
        c.className = "c-provenance__confidence" + (known ? " c-provenance__confidence--" + level : " c-provenance__confidence--unknown");
        c.textContent = `Confidence: ${confidence}`;
      } else {
        const c = this.querySelector(".c-provenance__confidence");
        if (c) c.remove();
      }
      const resolution = this.getAttribute("resolution");
      if (resolution) {
        const r = this.ensure(".c-provenance__resolution", () => { const el = document.createElement("span"); el.className = "c-provenance__resolution"; return el; });
        r.textContent = `Resolution: ${resolution}`;
      } else {
        const r = this.querySelector(".c-provenance__resolution");
        if (r) r.remove();
      }
      const coverage = this.getAttribute("coverage");
      if (coverage) {
        const c = this.ensure(".c-provenance__coverage", () => { const el = document.createElement("span"); el.className = "c-provenance__coverage"; return el; });
        c.textContent = `Coverage: ${coverage}`;
      } else {
        const c = this.querySelector(".c-provenance__coverage");
        if (c) c.remove();
      }
      const methodology = this.getAttribute("methodology");
      if (methodology) {
        const m = this.ensure(".c-provenance__methodology", () => { const el = document.createElement("span"); el.className = "c-provenance__methodology"; return el; });
        m.textContent = `Methodology: ${methodology}`;
      } else {
        const m = this.querySelector(".c-provenance__methodology");
        if (m) m.remove();
      }
      const warning = this.getAttribute("warning");
      if (warning) {
        const w = this.ensure(".c-provenance__warning", () => { const el = document.createElement("span"); el.className = "c-provenance__warning"; return el; });
        w.textContent = `Warning: ${warning}`;
      } else {
        const w = this.querySelector(".c-provenance__warning");
        if (w) w.remove();
      }
    }
  }
  define("contour-provenance", ContourProvenance);
/** Parse a JSON object attribute into a plain map, or {} when absent/invalid. */
function parseJsonMap(raw) {
  if (!raw) return {};
  try { const v = JSON.parse(raw); return (v && typeof v === "object" && !Array.isArray(v)) ? v : {}; }
  catch (e) { return {}; }
}
/** True for a GeoJSON-style geometry object (rendered as a scalar, not a group). */
function isGeometryObject(v) {
  return !!(v && typeof v === "object" && !Array.isArray(v) && typeof v.type === "string" && ("coordinates" in v || "geometry" in v || "features" in v));
}
/** Render one inspector field (group/list/scalar) into `container` (R34-167). */
function addInspectorFields(container, data, ctx, depth) {
  for (const [k, v] of Object.entries(data)) {
    if (v && typeof v === "object" && !Array.isArray(v) && !isGeometryObject(v)) {
      const group = document.createElement("div");
      group.className = "c-feature-inspector__group";
      const head = document.createElement("div");
      head.className = "c-feature-inspector__group-label";
      head.textContent = k;
      group.appendChild(head);
      addInspectorFields(group, v, ctx, depth + 1);
      container.appendChild(group);
      continue;
    }
    const field = document.createElement("div");
    field.className = "c-feature-inspector__field";
    const label = document.createElement("span");
    label.className = "c-feature-inspector__label";
    label.textContent = k;
    const value = document.createElement("span");
    value.className = "c-feature-inspector__value";
    if (Array.isArray(v)) {
      const list = document.createElement("ul");
      list.className = "c-feature-inspector__list";
      v.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = (item && typeof item === "object") ? JSON.stringify(item) : String(item);
        list.appendChild(li);
      });
      value.appendChild(list);
    } else {
      const type = ctx.types[k];
      let text;
      if (type === "timestamp" && v) { const d = new Date(v); text = Number.isNaN(d.getTime()) ? String(v) : d.toISOString(); }
      else if (type === "geometry" || isGeometryObject(v)) text = geometrySummary(v);
      else text = String(v);
      if (ctx.units[k]) text += " " + ctx.units[k];
      value.textContent = text;
      if (ctx.conf[k] != null && ctx.conf[k] !== "") {
        const bar = document.createElement("span");
        bar.className = "c-feature-inspector__confidence";
        bar.setAttribute("role", "img");
        bar.setAttribute("aria-label", `Confidence ${ctx.conf[k]}`);
        bar.dataset.confidence = String(ctx.conf[k]);
        value.appendChild(document.createTextNode(" "));
        value.appendChild(bar);
      }
    }
    field.appendChild(label);
    field.appendChild(value);
    container.appendChild(field);
  }
}
/** Compact one-line summary of a geometry object (R34-167). */
function geometrySummary(v) {
  if (!v || typeof v !== "object") return String(v);
  if (v.type === "Point" && Array.isArray(v.coordinates)) return `Point (${v.coordinates.join(", ")})`;
  if (Array.isArray(v.coordinates)) return `${v.type || "Geometry"} (${v.coordinates.length} pts)`;
  return v.type || "Geometry";
}
class ContourFeatureInspector extends ContourBase {
    static get observed() { return ["title", "open", "data", "actions", "units", "types", "confidence"]; }
    static get properties() { return { title: { attribute: "title" }, open: { attribute: "open", type: Boolean }, data: { attribute: "data" }, units: { attribute: "units" }, types: { attribute: "types" }, confidence: { attribute: "confidence" } }; }
    render() {
      clearJsonError(this);
      this.classList.add("c-feature-inspector");
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (this.getAttribute("title")) this.setAttribute("aria-label", this.getAttribute("title"));
// open="false" closes; presence alone is not open.
      const openAttr = this.getAttribute("open");
      const open = openAttr !== null && openAttr !== "false";
      if (open) this.setAttribute("open", "");
      else this.removeAttribute("open");
      const head = this.ensure(".c-feature-inspector__head", () => { const el = document.createElement("div"); el.className = "c-feature-inspector__head"; return el; });
      const title = this.ensure(".c-feature-inspector__title", () => { const el = document.createElement("span"); el.className = "c-feature-inspector__title"; return el; });
      // resolve the title through labels i18n like other chrome text.
      title.textContent = labelText(this, "title", this.getAttribute("title") || "Feature inspector");
      const body = this.ensure(".c-feature-inspector__body", () => { const el = document.createElement("div"); el.className = "c-feature-inspector__body"; return el; });
      const fields = this.querySelectorAll(".c-feature-inspector__field");
      fields.forEach((f) => f.remove());
      const data = this.getAttribute("data");
      if (data) {
        try {
          const parsed = JSON.parse(data);
// R34-167: rich field schema. A plain object becomes a group (recursive), an
// array becomes a list, and a scalar is formatted by `types` (timestamp/
// geometry), suffixed by `units`, and badged with `confidence`.
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            const units = parseJsonMap(this.getAttribute("units"));
            const types = parseJsonMap(this.getAttribute("types"));
            const conf = parseJsonMap(this.getAttribute("confidence"));
            addInspectorFields(body, parsed, { units, types, conf }, 0);
          }
        } catch (e) { warnBadJson(this, "attribute", e); renderJsonError(this, "feature-inspector", "data"); }
      }
      const actions = this.ensure(".c-feature-inspector__actions", () => { const el = document.createElement("div"); el.className = "c-feature-inspector__actions"; return el; });
// Empty actions strip could never fire contour:inspect-action; `actions` fills it.
      Array.from(actions.querySelectorAll("[data-inspect-action]")).forEach((n) => n.remove());
      const actionsAttr = this.getAttribute("actions");
      if (actionsAttr) {
        try {
          const list = JSON.parse(actionsAttr);
          if (Array.isArray(list)) {
            list.forEach((it) => {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "c-btn c-btn--sm c-feature-inspector__action";
              btn.setAttribute("data-inspect-action", "");
              btn.textContent = typeof it === "string" ? it : (it && (it.label || it.action)) || "";
              if (it && typeof it === "object" && it.value !== undefined) btn.setAttribute("data-action", String(it.value));
              actions.appendChild(btn);
            });
          }
        } catch (e) { warnBadJson(this, "attribute", e); renderJsonError(this, "feature-inspector", "actions"); }
      }
// hide strip when empty; authored buttons stay (generated nodes only).
      actions.style.display = actions.hasChildNodes() ? "" : "none";
    }
    enhance() {
      if (this._wiredFeatureInspector) return;
      this._wiredFeatureInspector = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!btn || !this.contains(btn)) return;
        this.dispatchEvent(new CustomEvent("contour:inspect-action", { bubbles: true, composed: true, detail: { label: btn.textContent || "", value: btn.getAttribute("data-action") || "" } }));
      });
    }
  }
  define("contour-feature-inspector", ContourFeatureInspector);
function getWidgets(host) {
  return Array.from(host.children).filter((el) => el.nodeType === 1 && !el.classList.contains("c-dash-toolbar"));
}
function renderSpatialNav(host) {
  if (!host.hasAttribute("data-spatial-nav")) return;
  // R37-104: roving-tabindex group, NOT an ARIA grid — gridcell requires a
  // row parent (axe aria-required-parent), and dashboard widgets are direct
  // CSS-grid children, so wrapping them in rows would break the layout.
  // The group + roving tabindex carries the pattern; each widget keeps its
  // own heading/content as its accessible name.
  host.setAttribute("role", "group");
  host.setAttribute("tabindex", "0");
  const widgets = getWidgets(host);
  widgets.forEach((w, i) => {
    w.setAttribute("tabindex", i === 0 ? "0" : "-1");
  });
}
function enhanceSpatialNav(host) {
  if (host._wiredSpatialNav) return;
  host._wiredSpatialNav = true;
  host.addEventListener("keydown", (e) => onKeyDown(host, e));
  host.addEventListener("focusin", (e) => onFocusIn(host, e));
}
function onFocusIn(host, e) {
  if (!host.hasAttribute("data-spatial-nav")) return;
  const target = e.target;
  const widgets = getWidgets(host);
  const widget = widgets.find((w) => w === target);
  if (widget) widgets.forEach((w) => w.setAttribute("tabindex", w === widget ? "0" : "-1"));
}
function onKeyDown(host, e) {
  if (!host.hasAttribute("data-spatial-nav")) return;
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const target = e.target;
  const tag = target.tagName.toLowerCase();
  const isInput = tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
  if (isInput) return;
  const widgets = getWidgets(host);
  if (!widgets.length) return;
  const focusedWidget = widgets.find((w) => w === target || w.contains(target));
  if (!focusedWidget) return;
  const widgetRects = widgets.map((w) => ({ el: w, rect: w.getBoundingClientRect() }));
  const currentRect = focusedWidget.getBoundingClientRect();
  let nextWidget = null;
  switch (e.key) {
    case "ArrowRight":
    case "ArrowLeft":
    case "ArrowUp":
    case "ArrowDown":
      e.preventDefault();
      nextWidget = findNearestWidget(widgetRects, focusedWidget, currentRect, e.key, isRtl(host));
      if (nextWidget) {
        widgets.forEach((w) => w.setAttribute("tabindex", w === nextWidget ? "0" : "-1"));
        nextWidget.focus();
      }
      break;
    case "Enter":
    case " ":
      if (target === focusedWidget) {
        e.preventDefault();
        diveIntoWidget(focusedWidget);
      }
      break;
    case "Escape":
      if (target !== focusedWidget) {
        e.preventDefault();
        focusedWidget.focus();
      }
      break;
  }
}
function findNearestWidget(widgetRects, focusedWidget, currentRect, direction, rtl) {
  const cx = currentRect.left + currentRect.width / 2;
  const cy = currentRect.top + currentRect.height / 2;
  let best = null;
  let bestScore = Infinity;
  for (const { el, rect } of widgetRects) {
    if (el === focusedWidget) continue;
    const tx = rect.left + rect.width / 2;
    const ty = rect.top + rect.height / 2;
    const dx = tx - cx;
    const dy = ty - cy;
    let aligned = false;
    switch (direction) {
      case "ArrowRight": aligned = rtl ? dx < -1 : dx > 1; break;
      case "ArrowLeft": aligned = rtl ? dx > 1 : dx < -1; break;
      case "ArrowDown": aligned = dy > 1; break;
      case "ArrowUp": aligned = dy < -1; break;
    }
    if (!aligned) continue;
    const ortho = direction === "ArrowRight" || direction === "ArrowLeft" ? Math.abs(dy) : Math.abs(dx);
    const forward = direction === "ArrowRight" ? (rtl ? -dx : dx) : direction === "ArrowLeft" ? (rtl ? dx : -dx) : direction === "ArrowDown" ? dy : -dy;
    if (forward <= 0) continue;
    const score = forward * 10 + ortho;
    if (score < bestScore) { bestScore = score; best = el; }
  }
  return best;
}
function diveIntoWidget(widget) {
  const focusable = widget.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
  if (focusable) { widget.setAttribute("tabindex", "-1"); focusable.focus(); }
}
function applySpatialNav(host) {
  if (!host || host._spatialNavApplied) return;
  host._spatialNavApplied = true;
  renderSpatialNav(host);
  enhanceSpatialNav(host);
  const obs = new MutationObserver(() => renderSpatialNav(host));
  obs.observe(host, { attributes: true, attributeFilter: ["data-spatial-nav"] });
  host._spatialNavObs = obs;
}
if (typeof document !== "undefined") {
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "attributes" && m.attributeName === "data-spatial-nav") {
        const el = m.target;
        if (el.hasAttribute("data-spatial-nav")) applySpatialNav(el);
      }
    }
    for (const m of mutations) {
      if (m.type === "childList") {
        for (const node of m.removedNodes) {
          if (node.nodeType === 1 && node._spatialNavObs) { node._spatialNavObs.disconnect(); node._spatialNavObs = null; node._spatialNavApplied = false; }
        }
        for (const node of m.addedNodes) {
          if (node.nodeType === 1) {
            if (node.hasAttribute("data-spatial-nav")) applySpatialNav(node);
            node.querySelectorAll?.("[data-spatial-nav]").forEach(applySpatialNav);
          }
        }
      }
    }
  });
  observer.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["data-spatial-nav"], childList: true });
}
export { applySpatialNav };
