import { ContourBase, define, onDispose, formatValue, contourId, navKey, isRtl, cssLength , safeColor, warnBadJson, labelText } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, parseArrayAttr, stateLabel } from './states.mjs';
import { donutSlices, barRects, smoothPath, polylinePoints, contourPaths } from './svg.mjs';
import { paintDonutGlyph, paintSparklineGlyph, paintPurityRing } from './glyph.mjs';

/**
 * Legend: web component wrapper.
 * Attributes: `title`, `ramp`, `scale`, `items`, `method`, `norm`, `selectable`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `glyphs`, `thresholds`, `breaks`, `no-data-color`, `size`, `table`, `classification`, `audit`, `continuous`, `ends`, `caption`.
 */
class ContourLegend extends ContourBase {
    static get observed() { return ["title", "ramp", "scale", "items", "method", "norm", "selectable", "selected", "collapsible", "collapsed", "brownout", "brownout-level", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "glyphs", "thresholds", "breaks", "no-data-color", "no-data-label", "size", "table", "classification", "audit", "continuous", "ends", "caption", "graduated", "cache-key", "no-cache", "domain", "reverse"]; }
    static get properties() { return { title: { attribute: "title" }, ramp: { attribute: "ramp" }, scale: { attribute: "scale" }, items: { attribute: "items" }, method: { attribute: "method" }, norm: { attribute: "norm" }, selectable: { attribute: "selectable", type: Boolean }, selected: { attribute: "selected" }, collapsible: { attribute: "collapsible", type: Boolean }, collapsed: { attribute: "collapsed", type: Boolean }, src: { attribute: "src" }, graduated: { attribute: "graduated", type: Boolean }, domain: { attribute: "domain" }, reverse: { attribute: "reverse", type: Boolean } }; }
    render() {
      this.classList.add("c-legend");
      const graduated = this.hasAttribute("graduated");
      if (graduated) this.classList.add("c-legend--graduated");
      const continuous = this.hasAttribute("continuous");
      if (this.hasAttribute("selectable")) {
        // Host stays a named group; the inner .c-legend__items is the listbox (options must be its direct children for axe aria-required-children).
        this.setAttribute("role", "group");
        if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || labelText(this, "legend-items", "Legend items"));
      } else if (continuous) {
        this.setAttribute("role", "group");
      } else {
        this.setAttribute("role", "list");
      }
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "legend")) return;
// Selectable legends (BY-41): items become toggle buttons with aria-pressed; .c-legend--interactive rules apply.
      const selectable = this.hasAttribute("selectable");
      // R24-32: the sheet's `.c-legend--interactive` rules (hover, dim when
      // pressed=false) never applied because the host never carried the class.
      if (selectable) this.classList.add("c-legend--interactive");
      else this.classList.remove("c-legend--interactive");
      // Slotted content support: authored .c-legend__item children take
      // precedence over the JSON `items` attribute.
      const authoredLegendItems = Array.from(this.querySelectorAll(":scope > .c-legend__item"));
      let items = remoteData(this, "items");
      if (authoredLegendItems.length) {
        items = JSON.stringify(authoredLegendItems.map((el) => {
          const sw = el.querySelector(".c-legend__swatch");
          const lbl = el.querySelector(".c-legend__label") || el;
          return { label: lbl ? lbl.textContent.trim() : el.textContent.trim(), color: sw ? (sw.dataset && sw.dataset.color) || sw.style.background || undefined : undefined };
        }));
        authoredLegendItems.forEach((el) => el.remove());
      }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-legend__title", () => { const el = document.createElement("div"); el.className = "c-legend__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-legend__title");
        if (t) t.remove();
      }
      if (items) {
        try {
          const parsed = JSON.parse(items);
          const list = this.ensure(".c-legend__items", () => { const el = document.createElement("div"); el.className = "c-legend__items"; return el; });
          list.setAttribute("part", "items");
          if (this.hasAttribute("selectable")) {
            list.setAttribute("role", "listbox");
            list.setAttribute("aria-label", this.getAttribute("aria-label") || title || labelText(this, "legend-items", "Legend items"));
          } else {
            // Host already has role="list"; the inner container must stay generic.
            // Naming it would make it an accessible child that is not a listitem
            // (axe aria-required-children), so the name belongs on the host list.
            list.removeAttribute("role");
            list.removeAttribute("aria-label");
            if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", title || labelText(this, "legend-items", "Legend items"));
          }
          list.innerHTML = "";
          // U-23: controlled selected keys (JSON array or comma list) highlight
          // matching items via `is-selected` + aria-current.
          const selectedRaw = this.getAttribute("selected");
          let selectedSet = new Set();
          if (selectedRaw) {
            try { const p = JSON.parse(selectedRaw); selectedSet = new Set((Array.isArray(p) ? p : [selectedRaw]).map(String)); }
            catch (e) { selectedSet = new Set(selectedRaw.split(",").map((s) => s.trim()).filter(Boolean)); }
          }
          parsed.forEach((it) => {
            const label = typeof it === "string" ? it : (it.label || String(it));
            const key = typeof it === "string" ? it : (it.key || it.label || String(it));
            const item = document.createElement("div");
            item.className = "c-legend__item";
            item.setAttribute("tabindex", "-1");
            if (selectedSet.has(String(key))) { item.classList.add("is-selected"); item.setAttribute("aria-current", "true"); }
            item.setAttribute("part", "item");
            if (selectable) {
              item.setAttribute("role", "option");
// Restore pressed state from host's set so re-render doesn't reset items to pressed=true; set tracks UNPRESSED keys.
              const unpressed = this._legendUnpressed && this._legendUnpressed.has(key);
              item.setAttribute("aria-selected", unpressed ? "false" : "true");
              item.dataset.key = key;
            } else {
              item.setAttribute("role", "listitem");
              // aria-selected is not valid on role="listitem"; omit for non-selectable legends
            }
            const sw = document.createElement("span");
            sw.setAttribute("part", "swatch");
            // U-23: the swatch is decorative; the item's label is its name.
            sw.setAttribute("aria-hidden", "true");
            if (graduated) {
              sw.className = "c-legend__swatch c-legend__swatch--graduated";
              const gSize = it && it.size != null ? it.size : (it && it.value != null ? it.value : 1);
              const sizePx = Math.max(6, Math.min(24, parseFloat(gSize) * 4));
              sw.style.inlineSize = sizePx + "px";
              sw.style.blockSize = sizePx + "px";
            } else {
              sw.className = "c-legend__swatch";
            }
            if (it && it.color) { const safe = safeColor(it.color); if (safe) { sw.style.background = safe; sw.dataset.color = safe; } }
            item.appendChild(sw);
            // graduated break label
            if (graduated && (it && it.break != null)) {
              const bl = document.createElement("span");
              bl.className = "c-legend__break-label";
              bl.textContent = String(it.break);
              item.appendChild(bl);
            }
            // geometry glyph
             const glyphShape = (it && (it.shape || it.marker || it.glyph)) || this.getAttribute("glyphs");
             if (glyphShape) {
               // Glyph write-back (P11): contour applies the shape to the swatch itself (class + data-shape), no host rewrite needed.
               const shapeName = String(glyphShape).replace(/[^a-z0-9-]/gi, "");
               if (shapeName) { sw.classList.add("c-legend__swatch--" + shapeName); sw.dataset.shape = shapeName; }
               const g = document.createElement("span");
               g.className = "c-legend__glyph";
               g.setAttribute("part", "glyph");
               g.setAttribute("aria-hidden", "true");
               g.textContent = glyphShape === "circle" ? "●" : glyphShape === "square" ? "■" : glyphShape === "triangle" ? "▲" : glyphShape === "diamond" ? "◆" : glyphShape === "star" ? "★" : String(glyphShape);
               if (it && it.size != null) g.style.fontSize = (typeof it.size === "number" ? it.size + "px" : String(it.size));
               item.appendChild(g);
             }
            // threshold break marker
            if (it && it.break != null) {
              const b = document.createElement("span");
              b.className = "c-legend__break";
              b.textContent = String(it.break);
              item.appendChild(b);
            }
             const lbl = document.createElement("span");
// Bare item label addressable two ways: class for parser, data-label for toggle handler (glyph/break/caption never pollute identity).
             lbl.className = "c-legend__label";
             lbl.setAttribute("part", "label");
             lbl.textContent = label;
             lbl.title = label;
             item.dataset.label = label;
             item.appendChild(lbl);
             // caption (source-and-method line)
             const caption = (typeof it === "object" && it) ? (it.caption || it.note || "") : "";
             if (caption) {
               const cap = document.createElement("span");
               cap.className = "c-legend__caption";
               cap.textContent = caption;
               item.appendChild(cap);
             }
             // threshold mark: outline on swatches that begin at a threshold
             if (it && (it.threshold || it.break != null)) {
               sw.style.outline = "2px solid var(--color-border-strong)";
             }
            list.appendChild(item);
          });
          // U-23: collapsible contract — a toggle button controls the list; the
          // `collapsed` attribute is the controlled state, so the host owns it.
          if (this.hasAttribute("collapsible")) {
            if (!list.id) list.id = contourId("legend-items");
            const toggle = this.ensure(".c-legend__toggle", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-legend__toggle"; el.type = "button"; return el; });
            const collapsed = this._legendCollapsed != null ? this._legendCollapsed : this.hasAttribute("collapsed");
            toggle.textContent = collapsed ? labelText(this, "show-legend", "Show legend") : labelText(this, "hide-legend", "Hide legend");
            toggle.setAttribute("aria-expanded", String(!collapsed));
            toggle.setAttribute("aria-controls", list.id);
            list.hidden = collapsed;
            if (toggle.parentNode !== this) this.insertBefore(toggle, list);
          } else {
            const toggle = this.querySelector(".c-legend__toggle");
            if (toggle) toggle.remove();
            list.hidden = false;
          }
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        const list = this.querySelector(".c-legend__items");
        if (list) list.remove();
        const hasOther = this.getAttribute("title") || this.getAttribute("ramp") || this.getAttribute("scale") || this.getAttribute("method") || this.getAttribute("norm");
        if (!hasOther) {
          renderEmpty(this, "legend");
        }
      }
       // caption as option description (aria-describedby), not part of name
       const caption = this.getAttribute("caption");
       let captionEl = this.querySelector(".c-legend__caption");
       if (caption) {
         if (!captionEl) { captionEl = document.createElement("span"); captionEl.className = "c-legend__caption"; this.appendChild(captionEl); }
         captionEl.id = captionEl.id || contourId("legend-caption");
         captionEl.textContent = caption;
         captionEl.style.position = "absolute"; captionEl.style.width = "1px"; captionEl.style.height = "1px"; captionEl.style.overflow = "hidden"; captionEl.style.clip = "rect(0,0,0,0)";
       } else if (captionEl) {
         // The caption is going away, so an option that described itself with
         // it would point at nothing. Drop the id from every option first.
         const gone = captionEl.id;
         captionEl.remove();
         if (gone) this.querySelectorAll(".c-legend__item").forEach((o) => {
           const db = (o.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== gone);
           if (db.length) o.setAttribute("aria-describedby", db.join(" "));
           else o.removeAttribute("aria-describedby");
         });
       }
        // single tab stop: first option (selectable legends only). Non-selectable
        // legend items are not tab stops (R24-87).
        const _items = this.querySelector(".c-legend__items");
        if (_items) {
          const opts = Array.from(_items.querySelectorAll(".c-legend__item"));
          if (selectable) opts.forEach((o, i) => o.setAttribute("tabindex", i === 0 ? "0" : "-1"));
          else opts.forEach((o) => o.setAttribute("tabindex", "-1"));
          if (captionEl) opts.forEach((o) => o.setAttribute("aria-describedby", captionEl.id));
        }
       // no-data entry from palette / no-data-color
       const ndColor = this.getAttribute("no-data-color");
       const ndLabel = this.getAttribute("no-data-label") || "No data";
       if (ndColor) {
         let nd = this.querySelector(".c-legend__no-data");
         if (!nd) { nd = document.createElement("div"); nd.className = "c-legend__no-data"; this.appendChild(nd); }
         nd.setAttribute("part", "no-data");
         nd.setAttribute("aria-label", ndLabel);
         nd.textContent = ndLabel;
         const glyph = document.createElement("span");
         glyph.className = "glyph";
         glyph.style.background = safeColor(ndColor);
         glyph.dataset.color = ndColor;
         nd.prepend(glyph);
       } else {
         const nd = this.querySelector(".c-legend__no-data");
         if (nd) nd.remove();
       }
       // audit notice
       const audit = this.getAttribute("audit");
       if (audit) {
         const a = this.ensure(".c-legend__audit", () => { const el = document.createElement("div"); el.className = "c-legend__audit"; return el; });
         a.textContent = audit;
       } else {
         const a = this.querySelector(".c-legend__audit");
         if (a) a.remove();
       }
       // continuous variant: ramp with two ends labelled
       if (this.hasAttribute("continuous")) {
         const ends = this.getAttribute("ends");
         let parsedEnds = null;
         if (ends) { try { parsedEnds = JSON.parse(ends); } catch (e) { parsedEnds = ends.split(","); } }
         if (Array.isArray(parsedEnds) && parsedEnds.length >= 2) {
           const r = this.ensure(".c-legend__ramp", () => { const el = document.createElement("div"); el.className = "c-legend__ramp"; return el; });
           // labels
           let left = this.querySelector(".c-legend__ramp-label--start");
           if (!left) { left = document.createElement("span"); left.className = "c-legend__ramp-label c-legend__ramp-label--start"; r.appendChild(left); }
           left.textContent = parsedEnds[0];
           let right = this.querySelector(".c-legend__ramp-label--end");
           if (!right) { right = document.createElement("span"); right.className = "c-legend__ramp-label c-legend__ramp-label--end"; r.appendChild(right); }
           right.textContent = parsedEnds[parsedEnds.length - 1];
         }
       }
       // size variant: differently-sized glyphs
       const sizeAttr = this.getAttribute("size");
       if (sizeAttr) {
         const sc = this.ensure(".c-legend__size", () => { const el = document.createElement("div"); el.className = "c-legend__size"; return el; });
         sc.textContent = sizeAttr;
       } else {
         const sc = this.querySelector(".c-legend__size");
         if (sc) sc.remove();
       }
       // classification line
       const classification = this.getAttribute("classification");
       if (classification) {
         const c = this.ensure(".c-legend__classification", () => { const el = document.createElement("div"); el.className = "c-legend__classification"; return el; });
         c.textContent = classification;
       } else {
         const c = this.querySelector(".c-legend__classification");
         if (c) c.remove();
       }
       // R34-169: value domain + ramp direction. The domain names the mapped
       // range; `reverse` flips the ramp so a high-is-low scale reads correctly.
       const domain = this.getAttribute("domain");
       if (domain) {
         const d = this.ensure(".c-legend__domain", () => { const el = document.createElement("div"); el.className = "c-legend__domain"; return el; });
         const parts = domain.split(",");
         d.textContent = (labelText(this, "domain", "Domain") || "Domain") + ": " + parts.join(" – ");
       } else {
         const d = this.querySelector(".c-legend__domain");
         if (d) d.remove();
       }
       if (this.hasAttribute("reverse")) this.classList.add("c-legend--reverse");
       else this.classList.remove("c-legend--reverse");
       // data table (collapsible)
       const tableAttr = this.getAttribute("table");
       if (tableAttr) {
         let parsed = null;
         try { parsed = JSON.parse(tableAttr); } catch (e) { parsed = null; }
         if (Array.isArray(parsed)) {
           let det = this.querySelector(".c-legend__table-wrap");
           if (!det) { det = document.createElement("details"); det.className = "c-legend__table-wrap"; this.appendChild(det); }
           det.innerHTML = "";
           const sum = document.createElement("summary"); sum.textContent = labelText(this, "data-table", "Data table"); det.appendChild(sum);
           const tbl = document.createElement("table"); tbl.className = "c-legend__table";
           const tbody = document.createElement("tbody");
           parsed.forEach((row) => {
             const tr = document.createElement("tr");
             const cells = Array.isArray(row) ? row : [row.label ?? row.key ?? "", row.value ?? ""];
             cells.forEach((cell) => { const td = document.createElement("td"); td.textContent = cell; tr.appendChild(td); });
             tbody.appendChild(tr);
           });
           tbl.appendChild(tbody);
           det.appendChild(tbl);
         }
       } else {
         const det = this.querySelector(".c-legend__table-wrap");
         if (det) det.remove();
       }
       // size variant on glyphs
       if (items) {
         // apply size to glyphs already rendered? handled below via re-render not needed
       }
       const method = this.getAttribute("method");
      if (method) {
        const m = this.ensure(".c-legend__method", () => { const el = document.createElement("div"); el.className = "c-legend__method"; return el; });
        m.textContent = method;
      } else {
        const m = this.querySelector(".c-legend__method");
        if (m) m.remove();
      }
      const norm = this.getAttribute("norm");
      if (norm) {
        const n = this.ensure(".c-legend__norm", () => { const el = document.createElement("span"); el.className = "c-legend__norm"; return el; });
        n.textContent = norm;
      } else {
        const n = this.querySelector(".c-legend__norm");
        if (n) n.remove();
      }
       const ramp = this.getAttribute("ramp");
       if (ramp) {
         const r = this.ensure(".c-legend__ramp", () => { const el = document.createElement("div"); el.className = "c-legend__ramp"; return el; });
         // U-23: the ramp is a named scale, not an unlabelled div.
         r.setAttribute("role", "group");
         r.setAttribute("aria-label", this.getAttribute("aria-label") || this.getAttribute("title") || labelText(this, "legend-ramp", "Legend scale"));
         r.style.background = safeColor(ramp);
         // ramp routing: equal-width segments with break labels
         const breaksAttr = this.getAttribute("breaks");
         if (breaksAttr) {
           let breaks = null;
           try { breaks = JSON.parse(breaksAttr); } catch (e) { breaks = breaksAttr.split(",").map((s) => s.trim()); }
           if (Array.isArray(breaks)) {
             // remove old segments
             Array.from(r.querySelectorAll(".c-legend__ramp-segment")).forEach((n) => n.remove());
             breaks.forEach((b, i) => {
               const seg = document.createElement("span");
               seg.className = "c-legend__ramp-segment";
               seg.style.flex = "1";
               const lbl = document.createElement("span");
               lbl.className = "c-legend__ramp-break";
               lbl.textContent = String(b);
               seg.appendChild(lbl);
               r.appendChild(seg);
             });
           }
         }
       } else {
         const r = this.querySelector(".c-legend__ramp");
         if (r) r.remove();
       }
      const scale = this.getAttribute("scale");
      if (scale) {
        const sc = this.ensure(".c-legend__scale", () => { const el = document.createElement("div"); el.className = "c-legend__scale"; return el; });
        sc.textContent = scale;
      } else {
        const sc = this.querySelector(".c-legend__scale");
        if (sc) sc.remove();
      }
// Legend shed: chrome (ramp/scale/caption) at ≥2; items at ≥3 (hidden not removed — toggle state survives for crossfilter).
      const shedChrome = this.shed("chrome", 2);
      const shedItems = this.shed("items", 3);
      [".c-legend__ramp", ".c-legend__scale"].forEach((sel) => {
        const n = this.querySelector(sel);
        if (n) n.style.display = shedChrome ? "none" : "";
      });
      this.querySelectorAll(".c-legend__caption").forEach((n) => { n.style.display = shedChrome ? "none" : ""; });
      const legendList = this.querySelector(".c-legend__items");
      if (legendList) legendList.style.display = shedItems ? "none" : "";
    }
    enhance() {
      if (this._wiredLegend) return;
      this._wiredLegend = true;
      this.addEventListener("click", (e) => {
        // U-23: the collapsible toggle owns the `collapsed` attribute.
        const toggleBtn = e.target && e.target.closest ? e.target.closest(".c-legend__toggle") : null;
        if (toggleBtn && this.contains(toggleBtn)) {
          e.preventDefault();
          // U-23: toggle internal state and re-render. Writing the observed
          // `collapsed` attribute here would re-enter the render (wc-contract).
          const now = this._legendCollapsed != null ? this._legendCollapsed : this.hasAttribute("collapsed");
          this._legendCollapsed = !now;
          this.requestRender();
          return;
        }
// Read selectable PER-CLICK (not captured in enhance): handler uses current value if attribute added/removed later (LS-5 behavioral break).
        if (!this.hasAttribute("selectable")) return;
        const btn = e.target && e.target.closest ? e.target.closest(".c-legend__item") : null;
        if (!btn || !this.contains(btn)) return;
        const pressed = btn.getAttribute("aria-selected") !== "true";
        btn.setAttribute("aria-selected", String(pressed));
// Persist pressed state on host so re-render restores it; set tracks UNPRESSED keys (empty = all pressed).
        this._legendUnpressed = this._legendUnpressed || new Set();
        const toggleKey = btn.dataset.key || btn.textContent.trim();
        if (toggleKey) { if (pressed) this._legendUnpressed.delete(toggleKey); else this._legendUnpressed.add(toggleKey); }
        const items = Array.from(this.querySelectorAll(".c-legend__item"));
        const index = items.indexOf(btn);
// Event label is BARE item label (not whole textContent with glyph/break/caption); read from data-label or label span.
        const labelSpan = btn.querySelector(".c-legend__label");
        const bare = btn.dataset.label
          || (labelSpan ? labelSpan.textContent.trim() : btn.textContent.trim());
        this.dispatchEvent(new CustomEvent("contour:legend-toggle", {
          detail: { label: bare, key: btn.dataset.key || bare, pressed, index },
          bubbles: true,
          composed: true,
        }));
        this.dispatchEvent(new CustomEvent("contour:select", {
          detail: { label: bare, key: btn.dataset.key || bare, value: btn.dataset.key || bare },
          bubbles: true,
          composed: true,
        }));
      });
      // emit style-resolved once on enhance
      try {
        let parsed = null;
        try { parsed = JSON.parse(this.getAttribute("items") || "null"); } catch (e) { parsed = this.getAttribute("items"); }
        this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: this.getAttribute("items"), items: parsed }, bubbles: true, composed: true }));
      } catch (e) {}
      // break-change delegated
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList && t.classList.contains("c-legend__break-input")) {
          this.dispatchEvent(new CustomEvent("contour:break-change", { detail: { value: t.value }, bubbles: true, composed: true }));
        }
      });
// Keyboard nav (selectable only): read selectable PER-EVENT like click handler, so attribute changes after enhance() still govern nav.
      this.addEventListener("keydown", (e) => {
        if (!this.hasAttribute("selectable")) return;
        const items = Array.from(this.querySelectorAll(".c-legend__item"));
        if (!items.length) return;
        const active = document.activeElement;
        const idx = items.indexOf(active);
        if (e.key === "Escape") {
          // clear selection
          items.forEach((o) => o.setAttribute("aria-selected", "false"));
          this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true }));
          return;
        }
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          // type-ahead
          if (items.length > 7) {
            const start = idx >= 0 ? idx + 1 : 0;
            for (let i = 0; i < items.length; i++) {
              const ii = (start + i) % items.length;
              const txt = (items[ii].textContent || "").trim().toLowerCase();
              if (txt.startsWith(e.key.toLowerCase())) {
                e.preventDefault();
                items[ii].focus();
                items.forEach((o,j)=>o.setAttribute("tabindex", j===ii?"0":"-1"));
                break;
              }
            }
          }
          return;
        }
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (active && active.classList.contains("c-legend__item")) {
            active.click();
          }
          return;
        }
        navKey(e, items, {
          wrap: true,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => items.forEach((o, j) => o.setAttribute("tabindex", j === i ? "0" : "-1")),
          onKey: () => {}
        });
      });
      // Cross-filter contract (R16-16): clear-all resets legend selection.
      this.addEventListener("contour:clear-all", () => {
        const items = Array.from(this.querySelectorAll(".c-legend__item"));
        let changed = false;
        items.forEach((o) => {
          if (o.getAttribute("role") === "option" && o.getAttribute("aria-selected") === "true") {
            o.setAttribute("aria-selected", "false");
            changed = true;
          }
        });
        if (changed) {
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "legend", filter: { selection: null } } }));
        }
      });
    }
  }
define("contour-legend", ContourLegend);
