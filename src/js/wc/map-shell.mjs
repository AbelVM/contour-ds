import { ContourBase, define, labelText, mercatorResolution } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates } from './states.mjs';
import { scaleBarTicks } from './svg.mjs';

class ContourMapPanel extends ContourBase {
    static get observed() { return ["title", "data-snap"]; }
    static get properties() { return { title: { attribute: "title" } }; }
     render() {
      this.classList.add("c-map-panel");
      // Snap handle (narrow-viewport bottom-sheet): rendered only when data-snap is present or viewport is narrow via CSS; JS owns cycling peek<->full.
      if (this.hasAttribute("data-snap")) {
        const handle = this.ensure(".c-map-panel__handle", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-map-panel__handle"; b.setAttribute("aria-label", "Toggle panel size"); return b; });
        if (handle.parentNode !== this) this.prepend(handle);
      }
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      const title = this.getAttribute("title");
      // The accessible name follows the title only while it is the one we
      if (title) {
        const prev = this._mapPanelTitle;
        if (!this.hasAttribute("aria-label") || (prev && this.getAttribute("aria-label") === prev)) {
          this.setAttribute("aria-label", title);
        }
        this._mapPanelTitle = title;
      } else if (this._mapPanelTitle && this.getAttribute("aria-label") === this._mapPanelTitle) {
        this.removeAttribute("aria-label");
        this._mapPanelTitle = null;
      }
    }
    _cycleSnap() {
      const cur = this.getAttribute("data-snap");
      const next = cur === "full" ? "peek" : "full";
      this.setAttribute("data-snap", next);
      this.dispatchEvent(new CustomEvent("contour:map-snap", { bubbles: true, composed: true, detail: { snap: next } }));
    }
    enhance() {
      if (this._wiredMapPanel) return;
      this._wiredMapPanel = true;
      this.addEventListener("click", (e) => {
        const h = e.target && e.target.closest ? e.target.closest(".c-map-panel__handle") : null;
        if (h && this.contains(h)) this._cycleSnap();
      });
      this.addEventListener("keydown", (e) => {
        const h = e.target && e.target.closest ? e.target.closest(".c-map-panel__handle") : null;
        if (!h || !this.contains(h)) return;
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); this._cycleSnap(); }
      });
      let dragY = null;
      this.addEventListener("pointerdown", (e) => {
        const h = e.target && e.target.closest ? e.target.closest(".c-map-panel__handle") : null;
        if (!h || !this.contains(h)) return;
        dragY = e.clientY;
      });
      this.addEventListener("pointerup", (e) => {
        if (dragY === null) return;
        const dy = e.clientY - dragY; dragY = null;
        if (Math.abs(dy) > 24) this._cycleSnap();
      });
    }
  }
  define("contour-map-panel", ContourMapPanel);
class ContourMapFooter extends ContourBase {
    static get observed() { return ["brand", "dropped"]; }
    static get properties() { return { brand: { attribute: "brand" }, dropped: { attribute: "dropped", type: Number } }; }
     render() {
       this.classList.add("c-map-footer");
       if (!this.hasAttribute("role")) this.setAttribute("role", "contentinfo");
       // R36-050: the footer is a horizontal scroller (overflow-x: auto) whose
       // cells may contain no focusable descendants, so the scroller itself
       // must be named and keyboard-focusable or its facts are unreachable
       // by keyboard at narrow widths.
       if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "map-footer", "Map footer"));
       if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
       const brand = this.getAttribute("brand");
       // The footer's own rule is `.c-map-footer > *`, which reaches any direct
       // child, so the brand is a plain span: visible, and inventing no name.
       if (brand) {
         const b = this.ensure(".c-map-footer__brand", () => { const el = document.createElement("span"); el.className = "c-map-footer__brand"; return el; });
         b.textContent = brand;
       } else {
         const b = this.querySelector(".c-map-footer__brand");
         if (b) b.remove();
       }
       // R37-043: dropped-label transparency chip. Shows when labels are hidden
       // due to collision at the current zoom. Suppressed under prefers-reduced-data.
       const dropped = Number(this.getAttribute("dropped"));
       const showChip = Number.isFinite(dropped) && dropped > 0;
       const prefersReducedData = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-data: reduce)").matches;
       const chipEl = this.querySelector(".c-map-footer__chip");
       if (showChip && !prefersReducedData) {
         if (!chipEl) {
           const chip = document.createElement("span");
           chip.className = "c-map-footer__chip";
           chip.setAttribute("aria-live", "off");
           this.appendChild(chip);
         }
         const chip = this.querySelector(".c-map-footer__chip");
         chip.textContent = `${dropped} label${dropped === 1 ? "" : "s"} hidden at this zoom — zoom in or toggle density`;
       } else if (chipEl) {
         chipEl.remove();
       }
     }
   }
  define("contour-map-footer", ContourMapFooter);
class ContourScaleBar extends ContourBase {
    static get observed() { return ["label", "value", "distance", "resolution", "latitude", "zoom", "units", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, value: { attribute: "value" }, distance: { attribute: "distance" }, resolution: { attribute: "resolution" }, latitude: { attribute: "latitude" }, zoom: { attribute: "zoom" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-scale-bar");
      // R24-49: role=group + aria-label so screen readers announce the scale;
      // a group (not img) because the units toggle is an interactive child.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "map-scale", "Map scale"));
      wireStates(this);
      loadRemote(this, ["label", "value"]);
      if (renderStates(this, "scale-bar")) return;
      let value = remoteData(this, "value") || (this._remoteData && this._remoteData.value);
      // BY-23: derive the bar width from map resolution + latitude when the
      const resolution = parseFloat(this.getAttribute("resolution"));
      // R24-49: use mercatorResolution when latitude + zoom are provided.
      const lat = parseFloat(this.getAttribute("latitude"));
      const zoom = parseFloat(this.getAttribute("zoom"));
      let effectiveResolution = resolution;
      if (!Number.isFinite(effectiveResolution) && Number.isFinite(lat) && Number.isFinite(zoom)) {
        effectiveResolution = mercatorResolution(lat, zoom);
      }
      let derivedLabel = null;
      if (Number.isFinite(effectiveResolution) && effectiveResolution > 0) {
        const distance = parseFloat(this.getAttribute("distance")) || 1000;
        value = String(Math.round(distance / effectiveResolution));
        if (!this.getAttribute("label") && !remoteData(this, "label")) {
          const units = this.getAttribute("units") || "metric";
          if (units === "imperial") {
            derivedLabel = distance >= 1609.34 ? (distance / 1609.34).toFixed(1) + " mi" : Math.round(distance * 3.28084) + " ft";
          } else {
            derivedLabel = distance >= 1000 ? (distance / 1000) + " km" : distance + " m";
          }
        }
      }
      const label = derivedLabel || remoteData(this, "label") || (this._remoteData && this._remoteData.label);
      if (label) {
        const l = this.ensure(".c-scale-bar__label", () => { const el = document.createElement("span"); el.className = "c-scale-bar__label"; return el; });
        l.textContent = label;
        l.title = label;
      } else {
        const l = this.querySelector(".c-scale-bar__label");
        if (l) l.remove();
      }
      // R24-49: metric/imperial unit toggle.
      const unitBtn = this.ensure(".c-scale-bar__units", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-scale-bar__units"; return b; });
      const units = this.getAttribute("units") || "metric";
      unitBtn.textContent = units === "imperial" ? "mi" : "km";
      unitBtn.onclick = () => { this.setAttribute("units", (this.getAttribute("units") || "metric") === "imperial" ? "metric" : "imperial"); };
      if (!value) {
        renderEmpty(this, "scale-bar");
        return;
      }
      const line = this.ensure(".c-scale-bar__line", () => { const el = document.createElement("span"); el.className = "c-scale-bar__line"; return el; });
        // CSS lengths need a unit; a bare number would be dropped as an invalid
        // property value and the bar would render at zero width.
        line.style.inlineSize = /^\d+(\.\d+)?$/.test(String(value)) ? value + "px" : value;
        const ticks = scaleBarTicks(parseFloat(value) || 0, 4);
        const max = ticks[ticks.length - 1] || 1;
        Array.from(line.querySelectorAll(".c-scale-bar__tick")).forEach((t) => t.remove());
        ticks.forEach((tv) => {
          const tick = document.createElement("span");
          tick.className = "c-scale-bar__tick";
          // Logical (BY-48): insetInlineStart mirrors the bar in RTL instead of
          // pinning the tick to the physical left edge.
          tick.style.insetInlineStart = ((tv / max) * 100) + "%";
          line.appendChild(tick);
        });
    }
  }
define("contour-scale-bar", ContourScaleBar);

class ContourSplitMap extends ContourBase {
    // R24-77: split-map is a static two-pane layout primitive, not an interactive
    static get observed() { return []; }
    render() {
      this.classList.add("c-split-map");
      const left = this.ensure(".c-split-map__pane--left", () => {
        const e = document.createElement("div");
        e.className = "c-split-map__pane c-split-map__pane--left";
        e.setAttribute("part", "pane-left");
        return e;
      });
      const right = this.ensure(".c-split-map__pane--right", () => {
        const e = document.createElement("div");
        e.className = "c-split-map__pane c-split-map__pane--right";
        e.setAttribute("part", "pane-right");
        return e;
      });
      // Authored slot="left"/"right" children project into panes (real element, not placeholder).
      Array.from(this.querySelectorAll(':scope > [slot="left"]')).forEach((n) => { if (n.parentNode !== left) left.appendChild(n); });
      Array.from(this.querySelectorAll(':scope > [slot="right"]')).forEach((n) => { if (n.parentNode !== right) right.appendChild(n); });
      if (left.parentNode !== this) this.appendChild(left);
      if (right.parentNode !== this) this.appendChild(right);
    }
  }
  define("contour-split-map", ContourSplitMap);
