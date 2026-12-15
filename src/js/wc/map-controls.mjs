import { setHTML, ContourBase, define, onDispose, formatValue, warnBadJson, labelText, contourId, copyFeedback } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';

class ContourMinimap extends ContourBase {
    static get observed() { return ["label", "viewport", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, viewport: { attribute: "viewport" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-minimap");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Minimap");
      wireStates(this);
      loadRemote(this, ["label", "viewport"]);
      if (renderStates(this, "minimap")) return;
      const label = remoteData(this, "label") || (this._remoteData && this._remoteData.label);
      const viewport = remoteData(this, "viewport") || (this._remoteData && (this._remoteData.viewport || this._remoteData.value));
      if (!label && !viewport) {
        renderEmpty(this, "minimap");
        return;
      }
      if (label) {
        const l = this.ensure(".c-minimap__label", () => { const el = document.createElement("span"); el.className = "c-minimap__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-minimap__label");
        if (l) l.remove();
      }
      if (viewport) {
        const v = this.ensure(".c-minimap__viewport", () => { const el = document.createElement("div"); el.className = "c-minimap__viewport"; return el; });
        v.textContent = viewport;
      } else {
        const v = this.querySelector(".c-minimap__viewport");
        if (v) v.remove();
      }
    }
    enhance() {
      if (this._wiredMinimap) return;
      this._wiredMinimap = true;
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      let dragging = false;
      let dragStartX = 0, dragStartY = 0;
      this.addEventListener("pointerdown", (e) => {
        const vp = this.querySelector(".c-minimap__viewport");
        if (!vp || !vp.contains(e.target)) return;
        dragging = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        try { vp.setPointerCapture(e.pointerId); } catch (err) {}
      });
      this.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        // R24-19: emit pan-delta so consumers can track the drag distance.
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        this.dispatchEvent(new CustomEvent("contour:move", { detail: { direction: "drag", dx, dy }, bubbles: true, composed: true }));
      });
      this.addEventListener("pointerup", () => { dragging = false; });
      this.addEventListener("keydown", (e) => {
        let dir = null;
        if (e.key === "ArrowUp") dir = "up";
        else if (e.key === "ArrowDown") dir = "down";
        else if (e.key === "ArrowLeft") dir = "left";
        else if (e.key === "ArrowRight") dir = "right";
        else if (e.key === "Home") dir = "home";
        else if (e.key === "End") dir = "end";
        if (!dir) return;
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("contour:move", { detail: { direction: dir }, bubbles: true, composed: true }));
      });
    }
  }
define("contour-minimap", ContourMinimap);
class ContourCoordinate extends ContourBase {
    static get observed() { return ["value", "format", "locale", "precision", "live", "label", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, format: { attribute: "format" }, locale: { attribute: "locale" }, precision: { attribute: "precision" }, live: { attribute: "live" }, label: { attribute: "label" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-coordinate");
      // Label door (gap 5): `label` names the readout when no explicit aria-label is authored.
      if (!this.hasAttribute("aria-label") && this.getAttribute("label")) this.setAttribute("aria-label", this.getAttribute("label"));
      wireStates(this);
      loadRemote(this, "value");
      if (renderStates(this, "coordinate")) return;
      const value = remoteData(this, "value") || (this._remoteData && (this._remoteData.value || this._remoteData.coordinate));
      if (!value) {
        renderEmpty(this, "coordinate");
        return;
      }
      const format = this.getAttribute("format") || "decimal";
      let text = String(value);
      if (format === "dms") {
        // simple DMS conversion assuming decimal degrees "lat,lon"
        const parts = String(value).split(/[,\s]+/).map(Number);
        if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          const prec = parseInt(this.getAttribute("precision") || "1", 10);
          const secDigits = Number.isFinite(prec) && prec >= 0 ? prec : 1;
          const toDMS = (d, axis) => {
            const deg = Math.floor(Math.abs(d));
            const min = Math.floor((Math.abs(d) - deg) * 60);
            const sec = (((Math.abs(d) - deg) * 60) - min) * 60;
            const hemi = axis === "lat" ? (d < 0 ? "S" : "N") : (d < 0 ? "W" : "E");
            return deg + "°" + min + "'" + sec.toFixed(secDigits) + '"' + hemi;
          };
          text = toDMS(parts[0], "lat") + " " + toDMS(parts[1], "lon");
        }
      } else if (format === "web-mercator") {
        const parts = String(value).split(/[,\s]+/).map(Number);
        if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          const x = parts[1] * 20037508.34 / 180;
          const y = Math.log(Math.tan((90 + parts[0]) * Math.PI / 360)) / (Math.PI / 180) * 20037508.34 / 180;
          text = x.toFixed(2) + ", " + y.toFixed(2);
        }
      } else if (format === "decimal") {
        // R24-77: honour DD precision. `precision` was only read in the DMS
        const parts = String(value).split(/[,\s]+/).map(Number);
        const prec = parseInt(this.getAttribute("precision") || "", 10);
        if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1]) && Number.isFinite(prec) && prec >= 0) {
          text = parts[0].toFixed(prec) + ", " + parts[1].toFixed(prec);
        } else {
          text = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"));
        }
      } else {
        text = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"));
      }
      const span = this.ensure(".c-coordinate__value", () => { const el = document.createElement("span"); el.className = "c-coordinate__value"; return el; });
      // R24-77: the readout updates on every pointer move, so a live region
      if (this.hasAttribute("live")) {
        span.setAttribute("role", "status");
        span.setAttribute("aria-live", "polite");
      } else {
        span.removeAttribute("role");
        span.removeAttribute("aria-live");
      }
      span.textContent = text;
      // copy button
      let btn = this.querySelector(".c-coordinate__copy");
      if (!btn) { btn = document.createElement("button"); btn.type = "button"; btn.className = "c-btn c-btn--sm c-btn--icon c-coordinate__copy"; setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-copy" /></svg>'); btn.setAttribute("aria-label", labelText(this, "copy-coordinate", "Copy coordinate")); btn.setAttribute("data-contour-label", "true"); this.appendChild(btn); }
       btn.onclick = () => {
         const doCopy = async () => {
           try {
             if (navigator.clipboard && navigator.clipboard.writeText) {
               await navigator.clipboard.writeText(text);
               return true;
             }
           } catch (e) { /* fall through */ }
           try {
             const ta = document.createElement("textarea");
             ta.value = text;
             ta.setAttribute("readonly", "");
             ta.style.position = "fixed";
             ta.style.top = "-9999px";
             ta.style.opacity = "0";
             document.body.append(ta);
             ta.select();
             const ok = document.execCommand("copy");
             ta.remove();
             return ok;
           } catch (e) {
             return false;
           }
         };
         doCopy().then((ok) => copyFeedback(btn, ok));
         this.dispatchEvent(new CustomEvent("contour:copy", { detail: { text }, bubbles: true, composed: true }));
       };
    }
  }
define("contour-coordinate", ContourCoordinate);
class ContourLayerPanel extends ContourBase {
    static get observed() { return ["label", "items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "allow-rename", "allow-remove", "allow-duplicate", "allow-zoom", "allow-opacity", "allow-reorder", "allow-projection", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-layer-panel");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "layer-panel", "Layer panel"));
      // Reset the id minter each render: ids are a function of the item set, not
      this._layerIdSeen = new Set();
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "layer-panel")) return;
      const items = remoteData(this, "items");
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-layer-panel__label", () => { const el = document.createElement("span"); el.className = "c-layer-panel__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-layer-panel__label");
        if (l) l.remove();
      }
      // Slotted content support: authored .c-layer-panel__item children take
      // precedence over the JSON `items` attribute.
      const authoredLayerItems = Array.from(this.querySelectorAll(":scope > .c-layer-panel__item"));
      // Preserve user-toggled visibility across re-renders (B3-09): a src
      // reload must not re-check a layer the user un-checked.
        const savedVisibility = new Map();
        // R31-87: preserve the opacity the user dragged across a re-render, keyed
        // by layer name, the same way visibility is preserved.
        const savedOpacity = new Map();
        this.querySelectorAll(".c-layer-panel__item").forEach((el) => {
          const nm = el.querySelector(".c-layer-panel__name");
          const tg = el.querySelector(".c-layer-panel__toggle");
          if (nm && tg) {
            const v = tg.hasAttribute("aria-pressed") ? tg.getAttribute("aria-pressed") === "true" : !!tg.checked;
            savedVisibility.set(nm.textContent, v);
          }
          const op = el.querySelector(".c-layer-panel__opacity");
          if (nm && op) savedOpacity.set(nm.textContent, op.value);
        });
      let parsed = null;
      if (authoredLayerItems.length) {
         parsed = authoredLayerItems.map((el) => {
           const nm = el.querySelector(".c-layer-panel__name");
           const tg = el.querySelector(".c-layer-panel__toggle");
           const visible = tg ? (tg.hasAttribute("aria-pressed") ? tg.getAttribute("aria-pressed") === "true" : !!tg.checked) : true;
           const cap = el.querySelector(".c-layer-panel__caption");
           return { name: nm ? nm.textContent : "", visible, caption: cap ? cap.textContent : (el.dataset.caption || undefined), timeFrom: el.dataset.timeFrom, timeTo: el.dataset.timeTo };
         });
        authoredLayerItems.forEach((el) => el.remove());
      } else if (items) {
        try {
          parsed = JSON.parse(items);
          Array.from(this.querySelectorAll(".c-layer-panel__item")).forEach((el) => el.remove());
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
      if (parsed) { parsed.forEach((it) => {
           const name = typeof it === "string" ? it : (it.name || it.label || "");
           const caption = (typeof it === "object" && it) ? (it.caption || it.subtitle || "") : "";
           // Mint a stable per-item id (MAP-3): the reorder detail and every
            // R31-86: prefer an explicit id; otherwise reuse a previously minted
            // id for this name (so a rename + re-render does not change the
            // layer's identity), else slug the name. The map persists across
            // renders; the per-render Set only de-duplicates within one render.
            if (this._layerIdByName == null) this._layerIdByName = new Map();
            const explicitId = (typeof it === "object" && it && it.id) ? String(it.id) : "";
            let layerId;
            if (explicitId) {
              layerId = explicitId;
            } else if (this._layerIdByName.has(name)) {
              layerId = this._layerIdByName.get(name);
            } else {
              const slug = name ? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : "";
              layerId = slug || "layer";
              this._layerIdByName.set(name, layerId);
            }
            if (this._layerIdSeen == null) this._layerIdSeen = new Set();
            if (this._layerIdSeen.has(layerId)) {
              let n = 2;
              while (this._layerIdSeen.has(layerId + "-" + n)) n++;
              layerId = layerId + "-" + n;
            }
            this._layerIdSeen.add(layerId);
           const item = document.createElement("div");
           item.className = "c-layer-panel__item" + (it.dragging ? " c-layer-panel__item--dragging" : "");
           item.dataset.layerId = layerId;
           if (typeof it === "object" && it && it.timeFrom != null) item.dataset.timeFrom = String(it.timeFrom);
           if (typeof it === "object" && it && it.timeTo != null) item.dataset.timeTo = String(it.timeTo);
           // support JSON keys time-from/time-to too
           if (typeof it === "object" && it && it["time-from"] != null) item.dataset.timeFrom = String(it["time-from"]);
           if (typeof it === "object" && it && it["time-to"] != null) item.dataset.timeTo = String(it["time-to"]);
             // Drag handle: focusable grip for keyboard reorder (CDS-049).
             // R31-89: gated by allow-reorder (default on), like the other
             // per-layer controls, so a consumer can drop it.
             if (this.getAttribute("allow-reorder") !== "false") {
               const drag = document.createElement("button");
               drag.type = "button";
               drag.className = "c-drag-handle--dots";
               drag.setAttribute("aria-label", labelText(this, "reorder", "Reorder") + " " + (name || labelText(this, "layer", "layer")));
               drag.setAttribute("tabindex", "0");
               item.appendChild(drag);
             }
             const toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "c-layer-panel__toggle";
            toggle.setAttribute("part", "visibility-toggle");
            toggle.setAttribute("aria-label", labelText(this, "toggle", "Toggle") + " " + (name || labelText(this, "layer", "layer")));
            const isVisible = savedVisibility.has(name) ? savedVisibility.get(name) : (typeof it === "object" && it.visible !== false);
            toggle.setAttribute("aria-pressed", String(!!isVisible));
            toggle.checked = !!isVisible;
            setHTML(toggle, isVisible ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-minus" /></svg>');
            item.appendChild(toggle);
            const nm = document.createElement("span");
            nm.className = "c-layer-panel__name";
            nm.textContent = name;
            nm.title = name;
            item.appendChild(nm);
            if (caption) {
              const cap = document.createElement("span");
              cap.className = "c-layer-panel__caption";
              cap.textContent = caption;
              item.appendChild(cap);
            }
             // R31-89: opacity is gated by allow-opacity (default on).
             if (this.getAttribute("allow-opacity") !== "false") {
               const opacity = document.createElement("input");
               opacity.type = "range";
               opacity.className = "c-layer-panel__opacity";
               opacity.min = "0";
               opacity.max = "100";
               opacity.setAttribute("aria-label", labelText(this, "opacity-of", "Opacity of") + " " + (name || "layer"));
               // R31-87: a re-render restores the value the user dragged, not the
               // authored default.
               opacity.value = savedOpacity.has(name) ? savedOpacity.get(name) : ((typeof it === "object" && it.opacity != null) ? it.opacity : "100");
               item.appendChild(opacity);
             }
            // rename input (hidden by default, toggled via button)
            if (this.getAttribute("allow-rename") !== "false") {
            const renameBtn = document.createElement("button");
            renameBtn.type = "button";
            renameBtn.className = "c-btn c-btn--icon c-btn--ghost c-btn--sm c-layer-panel__rename";
            // R31-144: icon-only rename; the name stays on aria-label.
            setHTML(renameBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pen" /></svg>');
            renameBtn.setAttribute("aria-label", labelText(this, "rename", "Rename") + " " + (name || "layer"));
            item.appendChild(renameBtn);
            }
            if (this.getAttribute("allow-duplicate") !== "false") {
            const dupBtn = document.createElement("button");
            dupBtn.type = "button";
            dupBtn.className = "c-btn c-btn--icon c-btn--ghost c-btn--sm c-layer-panel__duplicate";
            // R31-144: icon-only duplicate.
            setHTML(dupBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-copy" /></svg>');
            dupBtn.setAttribute("aria-label", labelText(this, "duplicate", "Duplicate") + " " + (name || "layer"));
            item.appendChild(dupBtn);
            }
            if (this.getAttribute("allow-zoom") !== "false") {
            const zoomBtn = document.createElement("button");
            zoomBtn.type = "button";
            zoomBtn.className = "c-layer-panel__zoom";
            zoomBtn.textContent = labelText(this, "zoom", "Zoom");
            zoomBtn.setAttribute("aria-label", labelText(this, "zoom-to", "Zoom to") + " " + (name || "layer"));
            item.appendChild(zoomBtn);
            }
            if (this.getAttribute("allow-remove") !== "false") {
            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "c-layer-panel__remove";
            setHTML(removeBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-minus" /></svg>');
            removeBtn.setAttribute("aria-label", labelText(this, "remove", "Remove") + " " + (name || "layer"));
            item.appendChild(removeBtn);
            }
             // R31-89: the projection selector is opt-in (allow-projection),
             // because most maps do not reproject a single layer. Render it only
             // when the author asks for it.
             if (this.hasAttribute("allow-projection") && this.getAttribute("allow-projection") !== "false") {
               const projSel = document.createElement("select");
               projSel.className = "c-select c-layer-panel__projection";
               projSel.setAttribute("aria-label", labelText(this, "projection-of", "Projection of") + " " + (name || labelText(this, "layer", "layer")));
               ["EPSG:4326","EPSG:3857"].forEach((p) => { const o = document.createElement("option"); o.value = p; o.textContent = p; projSel.appendChild(o); });
               item.appendChild(projSel);
             }
            this.appendChild(item);
          });
      }
      if (!parsed && !authoredLayerItems.length && !items) {
        Array.from(this.querySelectorAll(".c-layer-panel__item")).forEach((el) => el.remove());
        renderEmpty(this, "layer-panel");
      }
    }
    enhance() {
      if (this._wiredLayerPanel) return;
      this._wiredLayerPanel = true;
      // The panel's two controls (visibility toggle, opacity range) are rebuilt
      const idOf = (item) => (item && item.dataset && item.dataset.layerId) || "";
       this.addEventListener("change", (e) => {
         const item = e.target && e.target.closest ? e.target.closest(".c-layer-panel__item") : null;
         if (!item || !this.contains(item)) return;
         const name = item.querySelector(".c-layer-panel__name")?.textContent || "";
         const layerId = idOf(item);
         if (e.target.classList.contains("c-layer-panel__toggle")) {
           const now = (typeof e.target.checked === "boolean") ? e.target.checked : (e.target.getAttribute("aria-pressed") !== "true");
           e.target.checked = now;
           e.target.setAttribute("aria-pressed", String(now));
           setHTML(e.target, now ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-minus" /></svg>');
           this.dispatchEvent(new CustomEvent("contour:layer-visibility", { bubbles: true, composed: true, detail: { layerId, name, visible: now } }));
         } else if (e.target.classList.contains("c-layer-panel__opacity")) {
           this.dispatchEvent(new CustomEvent("contour:layer-opacity", { bubbles: true, composed: true, detail: { layerId, name, opacity: Number(e.target.value) } }));
         } else if (e.target.classList.contains("c-layer-panel__projection")) {
           this.dispatchEvent(new CustomEvent("contour:layer-projection", { bubbles: true, composed: true, detail: { layerId, name, projection: e.target.value } }));
         }
        });
        // R31-87: opacity is live — `input` fires as the slider drags, so the
        // engine follows the thumb, not only the released value (`change`).
        this.addEventListener("input", (e) => {
          const op = e.target;
          if (!op || !op.classList || !op.classList.contains("c-layer-panel__opacity")) return;
          const item = op.closest(".c-layer-panel__item");
          if (!item || !this.contains(item)) return;
          const name = item.querySelector(".c-layer-panel__name")?.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:layer-opacity", { bubbles: true, composed: true, detail: { layerId: idOf(item), name, opacity: Number(op.value) } }));
        });
         this.addEventListener("click", (e) => {
          const btn = e.target && e.target.closest ? e.target.closest("button") : null;
          if (!btn || !this.contains(btn)) return;
          const item = btn.closest(".c-layer-panel__item");
          if (btn.classList.contains("c-layer-panel__toggle")) {
            if (!item) return;
            const name = item.querySelector(".c-layer-panel__name")?.textContent || "";
            const layerId = idOf(item);
            const now = btn.getAttribute("aria-pressed") !== "true";
            btn.setAttribute("aria-pressed", String(now));
            btn.checked = now;
            setHTML(btn, now ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-minus" /></svg>');
            this.dispatchEvent(new CustomEvent("contour:layer-visibility", { bubbles: true, composed: true, detail: { layerId, name, visible: now } }));
            return;
          }
          if (!item) return;
          const name = item.querySelector(".c-layer-panel__name")?.textContent || "";
          const layerId = idOf(item);
          if (btn.classList.contains("c-layer-panel__rename")) {
            const nm = item.querySelector(".c-layer-panel__name");
            if (nm) {
              const input = document.createElement("input");
              input.type = "text";
              input.className = "c-input c-layer-panel__rename-input";
              input.value = name;
              input.setAttribute("aria-label", labelText(this, "rename-layer", "Rename layer"));
              nm.replaceWith(input);
              input.focus();
              input.select();
              let committed = false;
              const commit = () => {
                // R24-09: a committed flag set BEFORE replaceWith. The blur
                if (committed) return;
                if (!input.isConnected) return;
                committed = true;
                const trimmed = (input.value || "").trim();
               const span = document.createElement("span");
               span.className = "c-layer-panel__name";
               span.textContent = trimmed || name;
               input.replaceWith(span);
                if (trimmed && trimmed !== name) {
                  // R31-86: keep the layer's id across the rename so a re-render
                  // does not mint a new one from the new name.
                  if (this._layerIdByName == null) this._layerIdByName = new Map();
                  this._layerIdByName.set(trimmed, layerId);
                  this.dispatchEvent(new CustomEvent("contour:layer-rename", { bubbles: true, composed: true, detail: { layerId, name, newName: trimmed } }));
                }
              };
              input.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); commit(); } else if (ev.key === "Escape") { ev.preventDefault(); input.value = name; commit(); } });
              input.addEventListener("blur", commit, { once: true });
            }
          } else if (btn.classList.contains("c-layer-panel__duplicate")) {
            this.dispatchEvent(new CustomEvent("contour:layer-duplicate", { bubbles: true, composed: true, detail: { layerId, name } }));
          } else if (btn.classList.contains("c-layer-panel__zoom")) {
            this.dispatchEvent(new CustomEvent("contour:layer-zoom", { bubbles: true, composed: true, detail: { layerId, name } }));
          } else if (btn.classList.contains("c-layer-panel__remove")) {
            this.dispatchEvent(new CustomEvent("contour:layer-remove", { bubbles: true, composed: true, detail: { layerId, name } }));
          }
        });
         this.addEventListener("keydown", (e) => {
           if (e.target && e.target.classList && e.target.classList.contains("c-layer-panel__toggle") && (e.key === "Enter" || e.key === " ")) {
             e.preventDefault();
             e.target.click();
             return;
           }
           const item = e.target && e.target.closest ? e.target.closest(".c-layer-panel__item") : null;
           if (!item || !this.contains(item)) return;
           const isDrag = e.target && e.target.classList && e.target.classList.contains("c-drag-handle--dots");
           // Drag handle: ArrowUp/ArrowDown reorder without Alt modifier (CDS-049).
           // Item-level: Alt+ArrowUp/ArrowDown as an alternative.
           if ((isDrag && (e.key === "ArrowUp" || e.key === "ArrowDown")) || (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown"))) {
             e.preventDefault();
             const items = Array.from(this.querySelectorAll(".c-layer-panel__item"));
             const idx = items.indexOf(item);
             if (idx < 0) return;
             const dir = e.key === "ArrowUp" ? -1 : 1;
             const newIdx = idx + dir;
             if (newIdx < 0 || newIdx >= items.length) return;
             item.classList.add("c-layer-panel__item--dragging");
             if (dir < 0) this.insertBefore(item, items[newIdx]);
             else this.insertBefore(items[newIdx], item);
             (isDrag ? e.target : item).focus();
             setTimeout(() => item.classList.remove("c-layer-panel__item--dragging"), 200);
             // A stable per-layer id, not the display name: two layers can share
            const layerIds = Array.from(this.querySelectorAll(".c-layer-panel__item")).map((el, i) => el.dataset.layerId || el.getAttribute("data-layer-id") || String(i));
             this.dispatchEvent(new CustomEvent("contour:layer-reorder", { bubbles: true, composed: true, detail: { layerIds } }));
           }
         });
      // R37-029: time-aware layer panel
      const hasSlider = () => !!document.querySelector("contour-time-slider");
      const parseTime = (v) => { if (v == null) return NaN; const n = Number(v); if (!Number.isNaN(n) && String(v).trim() !== "") return n; const d = Date.parse(v); return Number.isNaN(d) ? NaN : d; };
      const applyTime = (raw) => {
        if (!hasSlider()) return;
        const cur = parseTime(raw);
        this.querySelectorAll(".c-layer-panel__item").forEach((item) => {
          const from = item.dataset.timeFrom;
          const to = item.dataset.timeTo;
          if (from == null && to == null) return;
          const f = from != null ? parseTime(from) : -Infinity;
          const t = to != null ? parseTime(to) : Infinity;
          const inRange = Number.isNaN(cur) ? true : (cur >= f && cur <= t);
          if (item._timeInRange === inRange) return;
          item._timeInRange = inRange;
          item.classList.toggle("is-out-of-range", !inRange);
          const tg = item.querySelector(".c-layer-panel__toggle");
          if (tg) tg.setAttribute("aria-disabled", String(!inRange));
          const layerId = item.dataset.layerId || "";
          const name = item.querySelector(".c-layer-panel__name")?.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:layer-time", { bubbles: true, composed: true, detail: { key: layerId || name, inRange } }));
        });
      };
      this._timeHandler = (e) => { if (!hasSlider()) return; applyTime(e?.detail?.value); };
      // R37-019 pattern: AbortController-backed — disconnect aborts, so the
      // document listener never outlives the panel (leak-gate clean).
      this.listen(document, "contour:time-change", this._timeHandler);
     }
  }

define("contour-layer-panel", ContourLayerPanel);
class ContourTimeSlider extends ContourBase {
    static get observed() { return ["label", "value", "min", "max", "loop", "speed", "speeds", "show-loop", "loop-label", "current-time", "time-format", "is-playing", "play-label", "pause-label", "time-label", "speed-label"]; }
    static get properties() { return { label: { attribute: "label" }, value: { attribute: "value" }, min: { attribute: "min" }, max: { attribute: "max" }, distance: { attribute: "distance" }, resolution: { attribute: "resolution" }, latitude: { attribute: "latitude" }, src: { attribute: "src" }, loop: { attribute: "loop", type: Boolean }, speed: { attribute: "speed" }, speeds: { attribute: "speeds" }, showLoop: { attribute: "show-loop", type: Boolean }, loopLabel: { attribute: "loop-label" }, currentTime: { attribute: "current-time" }, timeFormat: { attribute: "time-format" }, isPlaying: { attribute: "is-playing", type: Boolean }, playLabel: { attribute: "play-label" }, pauseLabel: { attribute: "pause-label" }, timeLabel: { attribute: "time-label" }, speedLabel: { attribute: "speed-label" } }; }
    render() {
      this.classList.add("c-time-slider");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Time slider");
      const play = this.ensure(".c-time-slider__play", () => {
        const el = document.createElement("button");
        el.className = "c-time-slider__play";
        el.type = "button";
        el.setAttribute("aria-label", this.getAttribute("play-label") || "Play");
        el.setAttribute("data-state", "play");
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#i-play");
        svg.appendChild(use);
        el.appendChild(svg);
        return el;
      });
      const track = this.ensure(".c-time-slider__track", () => { const el = document.createElement("input"); el.className = "c-time-slider__track"; el.type = "range"; el.min = "0"; el.max = "100"; el.setAttribute("part", "input"); el.setAttribute("aria-label", this.getAttribute("time-label") || "Time"); return el; });
      // min/max are attributes, not factory constants (R20 T-30): the guide's
      // own 17d snippet passes them and they used to be ignored.
      track.min = this.getAttribute("min") || "0";
      track.max = this.getAttribute("max") || "100";
      const _attrVal = this.getAttribute("value") || "0";
      if (this._timeSliderAttrLast !== _attrVal) {
        track.value = _attrVal;
        this._timeSliderAttrLast = _attrVal;
      }
      track.setAttribute("aria-label", this.getAttribute("label") || this.getAttribute("time-label") || "Time");
      const time = this.ensure(".c-time-slider__time", () => { const el = document.createElement("span"); el.className = "c-time-slider__time"; return el; });
      const ct = this.getAttribute("current-time");
      const timeFormat = this.getAttribute("time-format");
      // R24-77: honour `time-format` through the shared Intl formatter instead
      if (ct) { time.textContent = ct; track.setAttribute("aria-valuetext", ct); }
      else if (timeFormat) { time.textContent = formatValue(String(track.value), timeFormat); track.removeAttribute("aria-valuetext"); }
      else { time.textContent = String(track.value); track.removeAttribute("aria-valuetext"); }
      // R24-77: a <datalist> gives the range real tick marks (the platform
      const ticks = this.ensure("datalist", () => document.createElement("datalist"));
      if (!ticks.id) ticks.id = contourId("time-slider-ticks");
      setHTML(ticks, "");
      const tMin = Number(track.min) || 0;
      const tMax = Number(track.max) || 100;
      for (let i = 0; i < 5; i++) {
        const opt = document.createElement("option");
        opt.value = String(Math.round(tMin + (tMax - tMin) * (i / 4)));
        ticks.appendChild(opt);
      }
      track.setAttribute("list", ticks.id);
      if (ticks.parentNode !== this) this.appendChild(ticks);
      // speed selector
      let speeds = null;
      const speedsAttr = this.getAttribute("speeds");
      if (speedsAttr) { try { speeds = JSON.parse(speedsAttr); } catch (e) { speeds = null; } }
      const speedSel = this.ensure(".c-time-slider__speed", () => { const el = document.createElement("select"); el.className = "c-select c-time-slider__speed"; el.setAttribute("aria-label", this.getAttribute("speed-label") || "Speed"); return el; });
      setHTML(speedSel, "");
      const speedList = Array.isArray(speeds) ? speeds : [0.5, 1, 2, 5, 10];
      speedList.forEach((sp) => {
        const opt = document.createElement("option");
        opt.value = String(sp);
        opt.textContent = String(sp);
        if (String(sp) === (this.getAttribute("speed") || "")) opt.selected = true;
        speedSel.appendChild(opt);
      });
      const speedAttr = this.getAttribute("speed");
      if (speedAttr) speedSel.value = speedAttr;
      // loop toggle
      const showLoop = this.hasAttribute("show-loop");
      if (showLoop) {
        const loopBtn = this.ensure(".c-time-slider__loop", () => { const el = document.createElement("button"); el.className = "c-time-slider__loop"; el.type = "button"; el.setAttribute("aria-label", this.getAttribute("loop-label") || "Loop"); return el; });
        loopBtn.setAttribute("aria-pressed", this.hasAttribute("loop") ? "true" : "false");
        loopBtn.title = loopBtn.getAttribute("aria-label") || "";
        // R31-137: icon-only loop toggle; the name stays on aria-label.
        setHTML(loopBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-refresh" /></svg>');
      } else {
        const lb = this.querySelector(".c-time-slider__loop");
        if (lb) lb.remove();
      }
      // is-playing reflects on play button, both directions (R20 T-30).
      const playing = this.hasAttribute("is-playing");
      play.setAttribute("data-state", playing ? "pause" : "play");
      play.setAttribute("aria-label", playing ? (this.getAttribute("pause-label") || "Pause") : (this.getAttribute("play-label") || "Play"));
      const use = play.querySelector("use");
      if (use) use.setAttribute("href", playing ? "#i-pause" : "#i-play");
    }
    enhance() {
      // Playback reconciles with the is-playing attribute on EVERY render
      if (this._timeSliderReconcile) this._timeSliderReconcile();
      if (this._wiredTimeSlider) return;
      this._wiredTimeSlider = true;
      // Play advances the track one step per cadence and announces each move
      let timer = undefined;
      const stop = () => { if (timer !== undefined) { clearInterval(timer); timer = undefined; } };
      const syncReadout = () => {
        const track = this.querySelector(".c-time-slider__track");
        if (!track) return;
        const time = this.querySelector(".c-time-slider__time");
        const ct = this.getAttribute("current-time");
        const tf = this.getAttribute("time-format");
        if (time) time.textContent = ct ? ct : (tf ? formatValue(String(track.value), tf) : String(track.value));
        if (ct) track.setAttribute("aria-valuetext", ct);
        else track.removeAttribute("aria-valuetext");
      };
      const step = () => {
        const track = this.querySelector(".c-time-slider__track");
        if (!track) { stop(); return; }
        const max = Number(track.max) || 100;
        const min = Number(track.min) || 0;
        const loop = this.hasAttribute("loop");
        let next = (Number(track.value) || 0) + 1;
        if (next > max) next = loop ? min : max;
        track.value = String(next);
        // The playhead writes back so a consumer reading `value` sees it —
        const speedSel = this.querySelector(".c-time-slider__speed");
        const interacting = this._timeSliderScrubbing || (speedSel && document.activeElement === speedSel);
        if (!interacting) this.setAttribute("value", String(next));
        syncReadout();
        this.dispatchEvent(new CustomEvent("contour:time-change", { detail: { value: String(next) }, bubbles: true, composed: true }));
        if (!loop && next >= max) {
          stop();
          this.removeAttribute("is-playing");
          this.dispatchEvent(new CustomEvent("contour:pause", { bubbles: true, composed: true }));
        }
      };
      const start = () => {
        stop();
        const speed = parseFloat(this.getAttribute("speed") || "1") || 1;
        timer = setInterval(step, Math.max(100, 1000 / speed));
      };
      this._timeSliderReconcile = () => {
        const want = this.hasAttribute("is-playing");
        if (want && timer === undefined) {
          start();
          this.dispatchEvent(new CustomEvent("contour:play", { bubbles: true, composed: true }));
        } else if (!want && timer !== undefined) {
          stop();
          this.dispatchEvent(new CustomEvent("contour:pause", { bubbles: true, composed: true }));
        }
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-time-slider__play") : null;
        if (btn) {
          // The attribute is the source of truth: toggling it re-renders the
          // icon and the reconciler starts/stops the timer and emits.
          this.toggleAttribute("is-playing", !this.hasAttribute("is-playing"));
          return;
        }
        const loopBtn = e.target && e.target.closest ? e.target.closest(".c-time-slider__loop") : null;
        if (loopBtn) {
          const next = loopBtn.getAttribute("aria-pressed") !== "true";
          loopBtn.setAttribute("aria-pressed", String(next));
          this.toggleAttribute("loop", next);
          this.dispatchEvent(new CustomEvent("contour:loop-change", { detail: { loop: next }, bubbles: true, composed: true }));
        }
      });
      // Manual scrubbing is a first-class input (R20 T-30): it emits the same
      this.addEventListener("pointerdown", (e) => {
        if (e.target && e.target.closest && e.target.closest(".c-time-slider__track")) this._timeSliderScrubbing = true;
      }, { passive: true });
      const endScrub = () => { this._timeSliderScrubbing = false; };
      this.addEventListener("pointerup", endScrub, { passive: true });
      this.addEventListener("pointercancel", endScrub, { passive: true });
      this.addEventListener("input", (e) => {
        const track = e.target && e.target.closest ? e.target.closest(".c-time-slider__track") : null;
        if (!track) return;
        if (!this._timeSliderScrubbing) this.setAttribute("value", track.value);
        syncReadout();
        this.dispatchEvent(new CustomEvent("contour:time-change", { detail: { value: track.value }, bubbles: true, composed: true }));
      });
      this.addEventListener("change", (e) => {
        const sel = e.target && e.target.closest ? e.target.closest(".c-time-slider__speed") : null;
        if (sel) {
          const speed = Number(sel.value);
          this.setAttribute("speed", String(speed));
          // A speed change mid-play restarts the interval at the new cadence.
          if (timer !== undefined) start();
          this.dispatchEvent(new CustomEvent("contour:speed-change", { detail: { speed }, bubbles: true, composed: true }));
          return;
        }
        const track = e.target && e.target.closest ? e.target.closest(".c-time-slider__track") : null;
        if (track) {
          this.setAttribute("value", track.value);
          syncReadout();
        }
      });
      onDispose(this, stop);
      this._timeSliderReconcile();
    }
    disconnectedCallback() {
      super.disconnectedCallback();
      this._wiredTimeSlider = false;
      // Drop the stale closure too: a reconnect re-wires, and the old
      // reconciler would start a second timer over the new one.
      this._timeSliderReconcile = null;
    }
  }
  define("contour-time-slider", ContourTimeSlider);

  // R37-100: temporal deck — playback chrome composed around a time slider:
  // transport (prev/play-pause/next), a tabular readout, and a status slot
  // (e.g. layer-time state from contour:layer-time). The deck owns an inner
  // contour-time-slider and drives it by attributes (value/is-playing), so
  // contour:time-change flows exactly as the slider emits it. Distinct from
  // contour-time-range (selection): this is playback.
  class ContourTemporalDeck extends ContourBase {
    static get observed() { return ["label", "value", "min", "max", "step", "loop", "speed", "time-format"]; }
    static get properties() { return { label: { attribute: "label" }, value: { attribute: "value" }, min: { attribute: "min" }, max: { attribute: "max" }, step: { attribute: "step" }, loop: { attribute: "loop", type: Boolean }, speed: { attribute: "speed" }, timeFormat: { attribute: "time-format" } }; }
    _slider() {
      // The slider is consumer-authored (composition pattern): the base
      // snapshot/restore cycle recreates deck-generated hosts per render
      // (ensure() refuses nested-host nodes), which would orphan references.
      // An authored slider is restored by identity like all light DOM.
      const s = this.querySelector("contour-time-slider");
      if (!s) return null;
      for (const a of ["label", "value", "min", "max", "loop", "speed", "time-format"]) {
        if (this.hasAttribute(a)) s.setAttribute(a, this.getAttribute(a));
      }
      return s;
    }
    _stepValue() {
      const own = Number(this.getAttribute("step"));
      if (Number.isFinite(own) && own > 0) return own;
      const min = Number(this.getAttribute("min") || 0);
      const max = Number(this.getAttribute("max") || 100);
      return (max - min) / 50 || 1;
    }
    _seek(delta) {
      const s = this._slider();
      if (!s) return;
      const min = Number(this.getAttribute("min") || 0);
      const max = Number(this.getAttribute("max") || 100);
      let next = Number(s.getAttribute("value") || this.getAttribute("value") || min) + delta;
      if (next > max) next = this.hasAttribute("loop") ? min : max;
      if (next < min) next = this.hasAttribute("loop") ? max : min;
      s.setAttribute("value", String(next));
      this.setAttribute("value", String(next));
    }
    render() {
      this.classList.add("c-temporal-deck");
      this._slider();
      const bar = this.ensure(".c-temporal-deck__bar", () => { const b = document.createElement("div"); b.className = "c-temporal-deck__bar"; return b; });
      const mkBtn = (cls, label, icon) => {
        let b = bar.querySelector(`.${cls}`);
        if (!b) {
          b = document.createElement("button");
          b.type = "button";
          b.className = `c-btn c-btn--icon c-btn--ghost ${cls}`;
          setHTML(b, `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#${icon}" /></svg>`);
          bar.appendChild(b);
        }
        b.setAttribute("aria-label", label);
        return b;
      };
      mkBtn("c-temporal-deck__prev", labelText(this, "previous-step", "Previous step"), "i-chevron-left");
      const play = mkBtn("c-temporal-deck__play", labelText(this, "play-pause", "Play or pause"), "i-play");
      const playing = this.querySelector("contour-time-slider")?.hasAttribute("is-playing");
      const use = play.querySelector("use");
      if (use) use.setAttribute("href", playing ? "#i-pause" : "#i-play");
      mkBtn("c-temporal-deck__next", labelText(this, "next-step", "Next step"), "i-chevron-right");
      const readout = this.ensure(".c-temporal-deck__readout", () => { const r = document.createElement("span"); r.className = "c-temporal-deck__readout"; r.setAttribute("aria-hidden", "true"); return r; });
      if (readout.parentElement !== bar) bar.appendChild(readout);
      const slot = this.ensure(".c-temporal-deck__status", () => { const s = document.createElement("slot"); s.className = "c-temporal-deck__status"; s.setAttribute("name", "status"); return s; });
      if (slot.parentElement !== bar) bar.appendChild(slot);
      readout.textContent = String(this.getAttribute("value") || this.querySelector("contour-time-slider")?.getAttribute("value") || "");
    }
    enhance() {
      if (this._wiredTemporalDeck) return;
      this._wiredTemporalDeck = true;
      this.listen(this, "click", (e) => {
        const t = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!t || !this.contains(t)) return;
        if (t.classList.contains("c-temporal-deck__prev")) this._seek(-this._stepValue());
        else if (t.classList.contains("c-temporal-deck__next")) this._seek(this._stepValue());
        else if (t.classList.contains("c-temporal-deck__play")) {
          const s = this._slider();
          if (!s) return;
          s.toggleAttribute("is-playing", !s.hasAttribute("is-playing"));
          const use = t.querySelector("use");
          if (use) use.setAttribute("href", s.hasAttribute("is-playing") ? "#i-pause" : "#i-play");
        }
      });
      this.listen(this, "contour:time-change", (e) => {
        const readout = this.querySelector(".c-temporal-deck__readout");
        if (readout && e.detail && e.detail.value !== undefined) readout.textContent = String(e.detail.value);
      });
    }
  }
  define("contour-temporal-deck", ContourTemporalDeck);
