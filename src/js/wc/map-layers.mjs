import { setHTML, ContourBase, define, safeColor, warnBadJson, labelText } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';
import { compassNeedle } from './svg.mjs';
import { SHAPES, wireMapItems } from './map-shared.mjs';

/**
 * Hexbin: a grid of hexagonal value bins for density. Each cell is a square
 * clipped to a hexagon by `.c-hexbin__cell`; this is a compact density table,
 * NOT a geographic hex layer — engine-side hex binning reaches the page through
 * `contour-map-area`. A cell is focusable and a click/Enter emits
 * `contour:select` (via `wireMapItems`).
 */
class ContourHexbin extends ContourBase {
    static get observed() { return ["label", "cells", "width", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, cells: { attribute: "cells" }, width: { attribute: "width" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-hexbin");
      // Cells are focusable marks; role=img makes them presentational.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Hexbin");
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      if (label) {
        const l = this.ensure(".c-hexbin__label", () => { const el = document.createElement("span"); el.className = "c-hexbin__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-hexbin__label");
        if (l) l.remove();
      }
      wireStates(this);
      loadRemote(this, "cells");
      if (renderStates(this, "hexbin")) return;
      const cells = remoteData(this, "cells");
      const effectiveCells = cells || (this._remoteData && this._remoteData.cells ? JSON.stringify(this._remoteData.cells) : null);
      // Slotted content support: authored .c-hexbin__cell children take
      // precedence over the JSON `cells` attribute.
      const authoredCells = Array.from(this.querySelectorAll(":scope > .c-hexbin__cell"));
      const tip = this.ensure(".c-hexbin__tooltip", () => { const el = document.createElement("div"); el.className = "c-hexbin__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); return el; });
      tip.setAttribute("hidden", "");
      // Container width: author-supplied `width` attribute wins, otherwise the
      // component sizes itself to its grid (no hardcoded 16rem).
      const width = this.getAttribute("width");
      if (width) this.style.inlineSize = width;
      else this.style.removeProperty("inline-size");
      if (authoredCells.length) {
        // R28-33 (CONS-08): authored cells keep the styles the author painted
        const cols = Math.ceil(Math.sqrt(authoredCells.length || 1));
        // minmax(0, 1fr), not 1fr: a bare 1fr is minmax(auto, 1fr), so a cell's
        // text min-content floors the track and the grid overflows its host on
        // a narrow viewport. Cells clip their own text (clip-path), so the track
        // is free to shrink to the container.
        this.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
        authoredCells.forEach((el, i) => el.setAttribute("tabindex", i === 0 ? "0" : "-1"));
      } else {
        let parsed = null;
        if (effectiveCells) { try { parsed = JSON.parse(effectiveCells); } catch (e) { parsed = null; } }
        if (Array.isArray(parsed)) {
         try {
            Array.from(this.querySelectorAll(".c-hexbin__cell")).forEach((n) => n.remove());
            const cols = Math.ceil(Math.sqrt(parsed.length || 1));
            this.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
            // R28-33 (CONS-08): restore the value→color ramp. Normalise each
            const nums = parsed.map((c) => Number(typeof c === "object" && c !== null ? c.value : c)).filter((n) => Number.isFinite(n));
            const min = nums.length ? Math.min(...nums) : 0;
            const max = nums.length ? Math.max(...nums) : 0;
            const span = max - min;
            parsed.forEach((c, i) => {
              const cell = document.createElement("div");
              cell.className = "c-hexbin__cell";
              cell.setAttribute("tabindex", i === 0 ? "0" : "-1");
              const val = (typeof c === "object" && c !== null && c.value != null) ? c.value : c;
              if (val != null && val !== "") { cell.textContent = val; cell.setAttribute("data-title", String(val)); }
              const n = Number(val);
              if (Number.isFinite(n)) {
                const t = span > 0 ? (n - min) / span : 1;
                const pct = Math.round(20 + t * 35);
                cell.style.background = "color-mix(in oklab, var(--color-primary) " + pct + "%, var(--color-surface-2))";
              }
              this.appendChild(cell);
            });
            // Legend: a value→color ramp so the hexbin encodes value, not just
            // hue. Low = surface-2 tinted, high = primary tinted.
            if (span > 0 && nums.length) {
              const legend = this.ensure(".c-hexbin__legend", () => { const el = document.createElement("div"); el.className = "c-hexbin__legend"; return el; });
              legend.textContent = "";
              const lo = document.createElement("div"); lo.className = "c-hexbin__legend-swatch"; lo.style.background = "color-mix(in oklab, var(--color-primary) 20%, var(--color-surface-2))"; lo.setAttribute("title", String(min));
              const hi = document.createElement("div"); hi.className = "c-hexbin__legend-swatch"; hi.style.background = "color-mix(in oklab, var(--color-primary) 55%, var(--color-surface-2))"; hi.setAttribute("title", String(max));
              const loLab = document.createElement("span"); loLab.className = "c-hexbin__legend-label"; loLab.textContent = String(min);
              const hiLab = document.createElement("span"); hiLab.className = "c-hexbin__legend-label"; hiLab.textContent = String(max);
              legend.appendChild(lo); legend.appendChild(loLab); legend.appendChild(hi); legend.appendChild(hiLab);
            }
          } catch (e) { warnBadJson(this, "attribute", e); }
        } else {
          Array.from(this.querySelectorAll(".c-hexbin__cell")).forEach((n) => n.remove());
          renderEmpty(this, "hexbin");
        }
      }
     }
     enhance() {
       if (this._wiredHexbin) return;
       this._wiredHexbin = true;
       wireMapItems(this, ".c-hexbin__cell", ".c-hexbin__tooltip");
     }
   }
   define("contour-hexbin", ContourHexbin);
class ContourFlowMap extends ContourBase {
    static get observed() { return ["label", "nodes", "flows", "edges", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, nodes: { attribute: "nodes" }, flows: { attribute: "flows" }, edges: { attribute: "edges" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-flow-map");
      // Nodes are focusable marks; role=img makes them presentational.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Flow map");
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      if (label) {
        const l = this.ensure(".c-flow-map__label", () => { const el = document.createElement("span"); el.className = "c-flow-map__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-flow-map__label");
        if (l) l.remove();
      }
      wireStates(this);
      loadRemote(this, "nodes");
      if (renderStates(this, "flow-map")) return;
      const nodes = remoteData(this, "nodes");
      const effectiveNodes = nodes || (this._remoteData && this._remoteData.nodes ? JSON.stringify(this._remoteData.nodes) : null);
      // Slotted content support: authored .c-flow-map__node children take
      // precedence over the JSON `nodes` attribute.
      const authoredNodes = Array.from(this.querySelectorAll(":scope > .c-flow-map__node"));
      let parsed = null;
      if (authoredNodes.length) {
        parsed = authoredNodes.map((el) => el.textContent || el.getAttribute("data-title") || el.getAttribute("title") || "");
        authoredNodes.forEach((el) => el.remove());
      } else if (effectiveNodes) {
        try { parsed = JSON.parse(effectiveNodes); } catch (e) { parsed = null; }
      }
      if (parsed) {
       try {
         Array.from(this.querySelectorAll(".c-flow-map__node")).forEach((n) => n.remove());
           parsed.forEach((n, i) => {
            const node = document.createElement("span");
            node.className = "c-flow-map__node" + (n.source ? " c-flow-map__node--source" : "") + (n.target ? " c-flow-map__node--target" : "");
            node.setAttribute("tabindex", i === 0 ? "0" : "-1");
            node.textContent = typeof n === "string" ? n : (n.label || n.name || "");
            if (typeof n === "object" && (n.label || n.name)) node.setAttribute("data-title", n.label || n.name);
            this.appendChild(node);
          });
          const tip = this.ensure(".c-flow-map__tooltip", () => { const el = document.createElement("div"); el.className = "c-flow-map__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); return el; });
          tip.setAttribute("hidden", "");
       } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!parsed) {
        Array.from(this.querySelectorAll(".c-flow-map__node")).forEach((n) => n.remove());
        renderEmpty(this, "flow-map");
      }
      // UG-11 (D1): a `flows` (alias `edges`) JSON array renders a visible,
      const flowsRaw = (this.flows != null && this.flows !== "") ? this.flows
        : ((this.edges != null && this.edges !== "") ? this.edges
        : (this._remoteData && this._remoteData.flows != null ? JSON.stringify(this._remoteData.flows) : null));
      let flows = null;
      if (flowsRaw != null) {
        try {
          const parsedFlows = JSON.parse(flowsRaw);
          if (Array.isArray(parsedFlows)) flows = parsedFlows;
          else warnBadJson(this, "flows", new Error("expected an array"));
        } catch (e) { warnBadJson(this, "flows", e); }
      }
      const oldSummary = this.querySelector(".c-flow-map__summary");
      if (flows) {
        const wrap = this.ensure(".c-flow-map__summary", () => { const el = document.createElement("div"); el.className = "c-flow-map__summary c-table-wrap"; el.setAttribute("tabindex", "0"); el.setAttribute("role", "region"); el.setAttribute("aria-label", labelText(this, "flow-summary", "Flow summary")); return el; });
        let table = wrap.querySelector("table");
        if (!table) { table = document.createElement("table"); table.className = "c-table c-flow-map__table"; wrap.appendChild(table); }
        setHTML(table, "");
        // A caption names the table before the first cell, the same contract
        // the chart's data-table fallback follows.
        const cap = document.createElement("caption");
        cap.textContent = labelText(this, "flow-summary", "Flow summary");
        table.appendChild(cap);
        const thead = document.createElement("thead");
        const hr = document.createElement("tr");
        [["source", "Source"], ["target", "Target"], ["magnitude", "Magnitude"]].forEach(([key, fallback]) => {
          const th = document.createElement("th");
          th.setAttribute("scope", "col");
          th.textContent = labelText(this, key, fallback);
          hr.appendChild(th);
        });
        thead.appendChild(hr);
        table.appendChild(thead);
        const tbody = document.createElement("tbody");
        const endName = (v) => typeof v === "string" ? v : ((v && typeof v === "object") ? String(v.label || v.name || v.id || "") : "");
        flows.forEach((f) => {
          const edge = (f && typeof f === "object") ? f : {};
          const tr = document.createElement("tr");
          const th = document.createElement("th");
          th.setAttribute("scope", "row");
          th.textContent = endName(edge.source);
          tr.appendChild(th);
          const tdTarget = document.createElement("td");
          tdTarget.textContent = endName(edge.target);
          tr.appendChild(tdTarget);
          const tdMag = document.createElement("td");
          const raw = edge.value != null ? edge.value : edge.magnitude;
          const n = Number(raw);
          tdMag.textContent = (raw == null || raw === "") ? "" : (Number.isFinite(n) ? (n > 0 ? "+" : "") + n : String(raw));
          tr.appendChild(tdMag);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
      } else if (oldSummary) {
        oldSummary.remove();
      }
     }
     enhance() {
       if (this._wiredFlowMap) return;
       this._wiredFlowMap = true;
       wireMapItems(this, ".c-flow-map__node", ".c-flow-map__tooltip");
     }
   }
define("contour-flow-map", ContourFlowMap);
class ContourIsochrone extends ContourBase {
    static get observed() { return ["label", "center", "rings", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, center: { attribute: "center" }, rings: { attribute: "rings" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-isochrone");
      // Rings are focusable marks; role=img makes them presentational.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Isochrone");
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      if (label) {
        const l = this.ensure(".c-isochrone__label", () => { const el = document.createElement("span"); el.className = "c-isochrone__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-isochrone__label");
        if (l) l.remove();
      }
      const center = this.getAttribute("center") || (this._remoteData && this._remoteData.center);
      if (center) {
        const c = this.ensure(".c-isochrone__center", () => { const el = document.createElement("span"); el.className = "c-isochrone__center"; return el; });
        c.textContent = center;
      } else {
        const c = this.querySelector(".c-isochrone__center");
        if (c) c.remove();
      }
      wireStates(this);
      loadRemote(this, "rings");
      if (renderStates(this, "isochrone")) return;
      const rings = remoteData(this, "rings");
      const effectiveRings = rings || (this._remoteData && this._remoteData.rings ? JSON.stringify(this._remoteData.rings) : null);
      // Slotted content support: authored .c-isochrone__ring children take
      // precedence over the JSON `rings` attribute.
      const authoredRings = Array.from(this.querySelectorAll(":scope > .c-isochrone__ring"));
      let parsed = null;
      if (authoredRings.length) {
        parsed = authoredRings.map((el) => el.textContent || el.getAttribute("data-title") || el.getAttribute("title") || "");
        authoredRings.forEach((el) => el.remove());
      } else if (effectiveRings) {
        try { parsed = JSON.parse(effectiveRings); } catch (e) { parsed = null; }
      }
      if (parsed) {
         try {
           Array.from(this.querySelectorAll(".c-isochrone__ring")).forEach((n) => n.remove());
           parsed.forEach((r, i) => {
             const ring = document.createElement("span");
             // A ring may be a string or an object. Concatenating the object put
             const raw = typeof r === "string" ? r : (r && (r.label || r.name || r.value || r.min));
             const ringLabel = raw === undefined || raw === null ? "" : String(raw);
             const slug = ringLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
             ring.className = "c-isochrone__ring" + (slug ? " c-isochrone__ring--" + slug : "");
ring.setAttribute("tabindex", i === 0 ? "0" : "-1");
              // A focusable ring is a graphic: role=img permits the aria-label
              // (a bare span with aria-label is aria-prohibited-attr).
              ring.setAttribute("role", "img");
              ring.setAttribute("aria-label", ringLabel || "Isochrone ring " + (i + 1));
             if (ringLabel) ring.setAttribute("data-title", ringLabel);
             this.appendChild(ring);
           });
           const tip = this.ensure(".c-isochrone__tooltip", () => { const el = document.createElement("div"); el.className = "c-isochrone__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); return el; });
           tip.setAttribute("hidden", "");
         } catch (e) { warnBadJson(this, "attribute", e); }
       } else if (!parsed) {
         Array.from(this.querySelectorAll(".c-isochrone__ring")).forEach((n) => n.remove());
         renderEmpty(this, "isochrone");
       }
     }
     enhance() {
       if (this._wiredIsochrone) return;
       this._wiredIsochrone = true;
       wireMapItems(this, ".c-isochrone__ring", ".c-isochrone__tooltip");
     }
   }
define("contour-isochrone", ContourIsochrone);
class ContourCatchment extends ContourBase {
    static get observed() { return ["label", "area", "center", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, area: { attribute: "area" }, center: { attribute: "center" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-catchment");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Catchment");
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      if (label) {
        const l = this.ensure(".c-catchment__label", () => { const el = document.createElement("span"); el.className = "c-catchment__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-catchment__label");
        if (l) l.remove();
      }
      const area = this.getAttribute("area") || (this._remoteData && this._remoteData.area);
      if (area) {
        const a = this.ensure(".c-catchment__area", () => { const el = document.createElement("span"); el.className = "c-catchment__area"; return el; });
        a.textContent = area;
      } else {
        const a = this.querySelector(".c-catchment__area");
        if (a) a.remove();
      }
      const center = this.getAttribute("center") || (this._remoteData && this._remoteData.center);
       if (center) {
         const c = this.ensure(".c-catchment__center", () => { const el = document.createElement("span"); el.className = "c-catchment__center"; return el; });
         c.textContent = center;
       } else {
         const c = this.querySelector(".c-catchment__center");
         if (c) c.remove();
       }
      wireStates(this);
      loadRemote(this, ["label", "area", "center"]);
      if (renderStates(this, "catchment")) return;
      const rLabel = remoteData(this, "label") || (this._remoteData && this._remoteData.label);
      const rArea = remoteData(this, "area") || (this._remoteData && this._remoteData.area);
      const rCenter = remoteData(this, "center") || (this._remoteData && this._remoteData.center);
      if (!rLabel && !rArea && !rCenter) {
        renderEmpty(this, "catchment");
        return;
      }
       const tip = this.ensure(".c-catchment__tooltip", () => { const el = document.createElement("div"); el.className = "c-catchment__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); return el; });
       tip.setAttribute("hidden", "");
       if (rArea) tip.textContent = rArea;
     }
    enhance() {
      if (this._wiredCatchment) return;
      this._wiredCatchment = true;
      // Per-event re-query (rule 12): the tip is rebuilt on every render, so a
      // capture at wiring time is a detached node after the first change.
      const showTip = () => {
        const tip = this.querySelector(".c-catchment__tooltip");
        if (tip) tip.removeAttribute("hidden");
      };
      const hideTip = () => {
        const tip = this.querySelector(".c-catchment__tooltip");
        if (tip) tip.setAttribute("hidden", "");
      };
      this.addEventListener("mouseenter", showTip);
      this.addEventListener("mouseleave", hideTip);
      // Keyboard path (BY-39): catchment has no per-cell marks to rove, so the
      // host itself is the focusable surface, exactly like the sparkline.
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      this.addEventListener("focusin", showTip);
      this.addEventListener("focusout", hideTip);
      this.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { area: this.getAttribute("area") } }));
        }
      });
    }
  }
define("contour-catchment", ContourCatchment);
class ContourCompassFull extends ContourBase {
    static get observed() { return ["label", "needle", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "empty", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, needle: { attribute: "needle" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-compass");
      // R24-47: role=img so screen readers announce the compass as a single
      // image with a label, not a collection of unlabeled text nodes.
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Compass");
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      wireStates(this);
      loadRemote(this, "needle");
      if (renderStates(this, "compass")) return;
      const needle = remoteData(this, "needle") || (this._remoteData && (this._remoteData.needle || this._remoteData.value));
      // R24-78: an empty compass shows only its empty state. The four cardinal
      if (!needle && !label) {
        renderEmpty(this, "compass");
        return;
      }
      // Cardinal directions.
      for (const dir of ["n", "s", "e", "w"]) {
        const cls = ".c-compass__label--" + dir;
        let l = this.querySelector(cls);
        if (!l) {
          l = document.createElement("span");
          l.className = "c-compass__label " + cls.slice(1);
          l.textContent = dir.toUpperCase();
          // The cardinals are the compass's input: each one is a button-like
          // target that sets the bearing (BY-22 `contour:bearing`).
          l.setAttribute("role", "button");
          l.setAttribute("tabindex", "0");
          this.appendChild(l);
        }
      }
      if (label && label.toLowerCase() !== "compass") {
        const l = this.ensure(".c-compass__label:not([class*='--'])", () => { const el = document.createElement("span"); el.className = "c-compass__label"; return el; });
        l.textContent = label;
      }
      if (needle) {
        const deg = Number(needle) || 0;
        const n = this.ensure("svg.c-compass__needle", () => {
          const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          el.setAttribute("class", "c-compass__needle");
          el.setAttribute("viewBox", "0 0 40 40");
          el.setAttribute("aria-hidden", "true");
          const pathN = document.createElementNS("http://www.w3.org/2000/svg", "path");
          pathN.setAttribute("class", "c-compass__needle--n");
          pathN.setAttribute("d", compassNeedle(20, 20, 16, deg));
          el.appendChild(pathN);
          const pathS = document.createElementNS("http://www.w3.org/2000/svg", "path");
          pathS.setAttribute("class", "c-compass__needle--s");
          pathS.setAttribute("d", compassNeedle(20, 20, 16, deg + 180));
          el.appendChild(pathS);
          return el;
        });
        const pathN = n.querySelector(".c-compass__needle--n");
        if (pathN) pathN.setAttribute("d", compassNeedle(20, 20, 16, deg));
        const pathS = n.querySelector(".c-compass__needle--s");
        if (pathS) pathS.setAttribute("d", compassNeedle(20, 20, 16, deg + 180));
      } else {
        const n = this.querySelector("svg.c-compass__needle, .c-compass__needle");
        if (n) n.remove();
      }
    }
    enhance() {
      if (this._wiredCompass) return;
      this._wiredCompass = true;
      // A cardinal is the compass's input: activate one to set the bearing and
      const DEGREES = { n: 0, e: 90, s: 180, w: 270 };
      const setBearing = (dir) => {
        const deg = DEGREES[dir];
        if (deg === undefined) return;
        const n = this.querySelector(".c-compass__needle");
        if (n) {
          const pathN = n.querySelector(".c-compass__needle--n");
          if (pathN) pathN.setAttribute("d", compassNeedle(20, 20, 16, deg));
          const pathS = n.querySelector(".c-compass__needle--s");
          if (pathS) pathS.setAttribute("d", compassNeedle(20, 20, 16, deg + 180));
        }
        this.dispatchEvent(new CustomEvent("contour:bearing", { bubbles: true, composed: true, detail: { direction: dir, degrees: deg } }));
      };
      this.addEventListener("click", (e) => {
        const label = e.target && e.target.closest ? e.target.closest(".c-compass__label--n, .c-compass__label--e, .c-compass__label--s, .c-compass__label--w") : null;
        if (!label || !this.contains(label)) return;
        const m = label.className.match(/c-compass__label--([nsew])/);
        if (m) setBearing(m[1]);
      });
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const label = e.target && e.target.closest ? e.target.closest(".c-compass__label--n, .c-compass__label--e, .c-compass__label--s, .c-compass__label--w") : null;
        if (!label || !this.contains(label)) return;
        e.preventDefault();
        const m = label.className.match(/c-compass__label--([nsew])/);
        if (m) setBearing(m[1]);
      });
    }
  }
define("contour-compass", ContourCompassFull);
class ContourLayerSwitch extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-layer-switch");
      // R31-90: a labelled list of layers, so AT announces the group and each
      // item's position rather than a bare run of buttons.
      if (!this.hasAttribute("role")) this.setAttribute("role", "list");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "layer-switch", "Layer switch"));
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "layer-switch")) return;
      const items = remoteData(this, "items");
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-layer-switch__item"));
      if (items && !authored.length) {
        Array.from(this.querySelectorAll(".c-layer-switch__item")).forEach((n) => n.remove());
        try {
          const parsed = JSON.parse(items);
          const capped = Array.isArray(parsed) ? parsed.slice(0, 50) : parsed;
          capped.forEach((it) => {
            const item = document.createElement("div");
            item.className = "c-layer-switch__item";
            item.setAttribute("role", "listitem");
            // R31-90: mint a stable layerId (id, else a name slug, else a
            // sequence) so the toggle event identifies the layer. The switch
            // previously emitted layerId:"" on every toggle.
            const itemName = typeof it === "string" ? it : (it.name || it.label || "");
            const baseId = (typeof it === "object" && it && it.id) ? String(it.id) : (itemName ? itemName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : "");
            this._layerSwitchSeq = (this._layerSwitchSeq || 0) + 1;
            item.dataset.layerId = baseId || ("layer-" + this._layerSwitchSeq);
            const sw = document.createElement("span");
            sw.className = "c-layer-switch__swatch";
            // R31-154: shape is the primary channel, colour the secondary. A
            // known shape draws with currentColor; the colour sets that color.
            const shape = (typeof it === "object" && it && it.shape) ? String(it.shape) : "";
            if (SHAPES.has(shape)) sw.classList.add("c-swatch--" + shape);
            if (it.color) { const safe = safeColor(it.color); if (safe) { if (SHAPES.has(shape)) sw.style.color = safe; else sw.style.background = safe; } }
            sw.setAttribute("aria-hidden", "true");
            item.appendChild(sw);
            const name = document.createElement("span");
            name.className = "c-layer-switch__name";
            name.textContent = typeof it === "string" ? it : (it.name || it.label || "");
            name.title = name.textContent;
            item.appendChild(name);
            if (it.count != null) {
              const c = document.createElement("span");
              c.className = "c-layer-switch__count";
              c.textContent = it.count;
              item.appendChild(c);
            }
             const toggle = document.createElement("button");
             toggle.className = "c-layer-switch__toggle";
             toggle.type = "button";
              toggle.setAttribute("aria-label", labelText(this, "toggle", "Toggle") + " " + (typeof it === "string" ? it : (it.name || it.label || labelText(this, "layer", "layer"))));
              // R24-45: honor items[].visible (default true).
              const visible = typeof it === "object" && it.visible === false ? false : true;
              toggle.setAttribute("aria-pressed", String(visible));
             setHTML(toggle, visible ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-minus" /></svg>');
            item.appendChild(toggle);
            this.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!items && !authored.length) {
        Array.from(this.querySelectorAll(".c-layer-switch__item")).forEach((n) => n.remove());
        renderEmpty(this, "layer-switch");
      }
    }
    enhance() {
      if (this._wiredLayerSwitch) return;
      this._wiredLayerSwitch = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-layer-switch__toggle") : null;
        if (!btn || !this.contains(btn)) return;
        const item = btn.closest(".c-layer-switch__item");
        const name = item ? (item.querySelector(".c-layer-switch__name")?.textContent || "") : "";
        const layerId = item && item.dataset ? (item.dataset.layerId || "") : "";
        const now = btn.getAttribute("aria-pressed") !== "true";
        btn.setAttribute("aria-pressed", String(now));
        // R31-90: the toggle now carries a real layerId (minted in render). The
        // switch keeps its own contour:layer-toggle event; the layer panel emits
        // the equivalent contour:layer-visibility. Both are in the vocabulary.
        this.dispatchEvent(new CustomEvent("contour:layer-toggle", { bubbles: true, composed: true, detail: { layerId, name, visible: now } }));
      });
      this.addEventListener("keydown", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-layer-switch__toggle") : null;
        if (!btn || !this.contains(btn)) return;
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); btn.click(); }
      });
    }
  }
define("contour-layer-switch", ContourLayerSwitch);
// R31-128: basemap switcher. A row of style buttons; clicking one sets `value`
// and emits contour:map-style {style,name} (the contract the map-area drives).
class ContourBasemapSwitcher extends ContourBase {
    static get observed() { return ["items", "value", "label"]; }
    static get properties() { return { items: { attribute: "items" }, value: { attribute: "value" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-basemap-switcher");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "basemap", "Basemap"));
      let items = [];
      try { const p = JSON.parse(this.getAttribute("items") || "[]"); if (Array.isArray(p)) items = p; } catch (e) { /* empty */ }
      const value = this.getAttribute("value");
      Array.from(this.querySelectorAll(".c-basemap-switcher__item")).forEach((n) => n.remove());
      items.forEach((it) => {
        const name = typeof it === "string" ? it : (it.label || it.value || it);
        const val = typeof it === "string" ? it : (it.value || it.label || it);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "c-basemap-switcher__item c-btn c-btn--sm" + (value === val ? " is-active" : "");
        b.textContent = name;
        b.dataset.value = val;
        if (value === val) b.setAttribute("aria-pressed", "true");
        this.appendChild(b);
      });
    }
    enhance() {
      if (this._wiredBasemap) return;
      this._wiredBasemap = true;
      this.addEventListener("click", (e) => {
        const b = e.target && e.target.closest ? e.target.closest(".c-basemap-switcher__item") : null;
        if (!b || !this.contains(b)) return;
        const val = b.dataset.value;
        const name = (b.textContent || "").trim();
        this.setAttribute("value", val);
        this.dispatchEvent(new CustomEvent("contour:map-style", { bubbles: true, composed: true, detail: { style: val, name } }));
      });
    }
  }
  define("contour-basemap-switcher", ContourBasemapSwitcher);
