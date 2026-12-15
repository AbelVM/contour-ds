import { setHTML, ContourBase, define, onDispose, warnBadJson, labelText, unwrapBounds, contourId, readUrlState, writeUrlState } from './core.mjs';

class ContourMapSlot extends ContourBase {
    static get observed() { return ["attribution", "scale", "chrome"]; }
    static get properties() { return { attribution: { attribute: "attribution" }, scale: { attribute: "scale" }, chrome: { attribute: "chrome" } }; }
    render() {
      this.classList.add("c-map-slot");
      const chrome = this.getAttribute("chrome");
      if (chrome) {
        const c = this.ensure(".c-map-slot__chrome", () => { const el = document.createElement("div"); el.className = "c-map-slot__chrome"; return el; });
        c.textContent = chrome;
      } else {
        const c = this.querySelector(".c-map-slot__chrome");
        if (c) c.remove();
      }
      const attribution = this.getAttribute("attribution");
      if (attribution) {
        const a = this.ensure(".c-map-slot__attribution", () => { const el = document.createElement("div"); el.className = "c-map-slot__attribution"; return el; });
        a.textContent = attribution;
      } else {
        const a = this.querySelector(".c-map-slot__attribution");
        if (a) a.remove();
      }
      const scale = this.getAttribute("scale");
      if (scale) {
        const sc = this.ensure(".c-map-slot__scale", () => { const el = document.createElement("div"); el.className = "c-map-slot__scale"; return el; });
        sc.textContent = scale;
      } else {
        const sc = this.querySelector(".c-map-slot__scale");
        if (sc) sc.remove();
      }
    }
  }
  define("contour-map-slot", ContourMapSlot);
class ContourMapArea extends ContourBase {
    static get observed() { return ["attribution", "attribution-mark", "scale", "controls", "style", "style-name", "src", "fallback", "data-url-state"]; }
    static get properties() { return { attribution: { attribute: "attribution" }, "attribution-mark": { attribute: "attribution-mark" }, scale: { attribute: "scale" }, controls: { attribute: "controls" }, "style-name": { attribute: "style-name" }, fallback: { attribute: "fallback" }, "data-url-state": { attribute: "data-url-state" } }; }
    render() {
      this.classList.add("c-map-area");
      // R31-92: the engine container is styled through `.c-map-slot` (the seam
      // `.c-map-slot > [data-map]` fills). The map-area carries both classes so a
      // consumer's engine div gets the slot's sizing and chrome tokens.
      this.classList.add("c-map-slot");
      // R31-85: the style-switch contract. When a `style` is set (by a basemap
      // switcher or the author) and it changed, emit contour:map-style so the
      // engine swaps styles, then re-emit contour:map-ready once the new style
      // is applied. Without this path a switcher had no event to drive.
      const style = this.getAttribute("style");
      if (style && style !== this._lastMapStyle) {
        this._lastMapStyle = style;
        const name = this.getAttribute("style-name") || style;
        this.dispatchEvent(new CustomEvent("contour:map-style", { bubbles: true, composed: true, detail: { style, name } }));
        if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => this.dispatchEvent(new CustomEvent("contour:map-ready", { bubbles: true, composed: true })));
      }
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "map-area", "Map area"));
      // R37-042: the keyboard contract needs a focusable host (sibling pattern
      // at lines 95/1192). Consumers may override with their own tabindex.
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      const desc = this.ensure(".c-map-area__description", () => {
        const el = document.createElement("div");
        el.className = "c-map-area__description visually-hidden";
        el.id = contourId("map-area-desc");
        return el;
      });
      this.setAttribute("aria-describedby", desc.id);
      const attribution = this.getAttribute("attribution");
      // `attribution="engine"` means the engine draws its own credit (an
      // AttributionControl): the seam renders nothing, so the two never double.
      if (attribution && attribution !== "engine") {
        const a = this.ensure(".c-map-slot__attribution", () => { const el = document.createElement("div"); el.className = "c-map-slot__attribution"; return el; });
        a.textContent = attribution;
      } else {
        const a = this.querySelector(".c-map-slot__attribution");
        if (a) a.remove();
      }
      const mark = this.getAttribute("attribution-mark");
      if (mark) {
        const m = this.ensure(".c-map-slot__attribution-mark", () => { const el = document.createElement("span"); el.className = "c-map-slot__attribution-mark"; return el; });
        m.textContent = mark;
      } else {
        const m = this.querySelector(".c-map-slot__attribution-mark");
        if (m) m.remove();
      }
      const scale = this.getAttribute("scale");
      // `scale="engine"` defers to the engine's own ScaleControl (no doubling).
      if (scale && scale !== "engine") {
        const sc = this.ensure(".c-map-slot__scale", () => { const el = document.createElement("div"); el.className = "c-map-slot__scale"; return el; });
        sc.textContent = scale;
      } else {
        const sc = this.querySelector(".c-map-slot__scale");
        if (sc) sc.remove();
      }
      const controls = this.getAttribute("controls");
      if (controls) {
        try {
          const parsed = JSON.parse(controls);
          const wrap = this.ensure(".c-map-slot__controls", () => { const el = document.createElement("div"); el.className = "c-map-slot__controls"; return el; });
          setHTML(wrap, "");
          parsed.forEach((c) => {
            const btn = document.createElement("button");
            btn.className = "c-map-slot__control";
            btn.type = "button";
            // R31-83: a control is a string or `{label, action}`. `action` names
            // the engine method (zoomIn/zoomOut/…), so the click handler never
            // guesses from the visible text; `label` is the accessible name.
            const isObj = typeof c === "object" && c;
            const label = isObj ? (c.label || c.action || "") : String(c);
            // R31-146: a known action carries a glyph (icon+text); an unknown
            // action stays text-only so the control is never blank.
            const GLYPH = { zoomIn: "i-plus", zoomOut: "i-minus", zoomReset: "i-crosshair", zoom: "i-zoom", reset: "i-refresh", locate: "i-crosshair", recenter: "i-crosshair", fullscreen: "i-maximize" };
            const glyph = isObj && c.action ? GLYPH[String(c.action)] : null;
            if (glyph) setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + glyph + '" /></svg>');
            btn.appendChild(document.createTextNode((glyph ? " " : "") + label));
            if (isObj && c.action) btn.dataset.mapAction = String(c.action);
            if (isObj && c.label) btn.setAttribute("aria-label", String(c.label));
            wrap.appendChild(btn);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        const w = this.querySelector(".c-map-slot__controls");
        if (w) w.remove();
      }
      // R33-76: graceful degradation when no engine is available. The host sets
      // `fallback` (e.g. on the engine's `error` event or a failed dynamic
      // import) and clears it on `load`; the seam shows the note over the stage
      // so a missing MapLibre/Mapbox never leaves a silent blank panel.
      const fallback = this.getAttribute("fallback");
      if (fallback) {
        const f = this.ensure(".c-map-slot__fallback", () => { const el = document.createElement("div"); el.className = "c-map-slot__fallback"; el.setAttribute("role", "note"); return el; });
        f.textContent = fallback;
      } else {
        const f = this.querySelector(".c-map-slot__fallback");
        if (f) f.remove();
      }
    }
    enhance() {
      if (this._wiredMapArea) return;
      this._wiredMapArea = true;
      // Map-engine seam (BY3-I3): Contour never imports a map library. A
      // consumer creates the engine (MapLibre, Mapbox, deck.gl …) and hands it
      // over; the seam stores it, reports the viewport and drives the authored
      // chrome, and stays engine-agnostic throughout.
      this._map = null;
      this.getViewport = () => {
        const m = this._map;
        if (!m) return null;
        try {
          if (typeof m.getBounds === "function") {
            const b = m.getBounds();
            // A box that crosses the antimeridian arrives as west > east; the
            // unwrapped form keeps the span positive and names the case.
            return unwrapBounds({ west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() });
          }
          if (m.transform && typeof m.transform === "object") {
            return { zoom: m.transform.zoom, center: m.transform.center };
          }
        } catch (e) { /* engine API mismatch */ }
        return null;
      };
      // The viewport is announced on every moveend so a table, a filter or a
      // minimap can follow the engine without polling getViewport().
      this._emitViewport = () => {
        const vp = this.getViewport();
        this.dispatchEvent(new CustomEvent("contour:map-viewport", { bubbles: true, composed: true, detail: vp }));
        // R37-058: shareable state URL. Opt-in via data-url-state (param name,
        // default "map"): viewport as lng,lat,zoom plus the active style.
        // URL wins on load (restore in attachMap); writes use replaceState.
        const param = this.getAttribute("data-url-state");
        if (param !== null && vp) {
          try {
            const key = String(param).trim() || "map";
            const c = vp.center || {};
            // Bounds-form viewports (getBounds) carry no center/zoom: derive
            // the center from the box; zoom stays absent rather than invented.
            const lng = Number(c.lng !== undefined ? c.lng : (c[0] !== undefined ? c[0] : (vp.west + vp.east) / 2));
            const lat = Number(c.lat !== undefined ? c.lat : (c[1] !== undefined ? c[1] : (vp.south + vp.north) / 2));
            const zoom = Number(vp.zoom);
            if (Number.isFinite(lng) && Number.isFinite(lat)) {
              const patch = { [key]: `${lng.toFixed(5)},${lat.toFixed(5)}${Number.isFinite(zoom) ? "," + zoom.toFixed(2) : ""}` };
              const style = this.getAttribute("style");
              if (style) patch[key + "-style"] = style;
              writeUrlState(patch);
            }
          } catch (e) { /* no history API */ }
        }
      };
      // R31-78: detach the previous engine's listeners and observer before a new
      // engine overwrites `this._map`, so a swapped engine does not leave the old
      // one's moveend/idle handlers firing against a stale map.
      this._detachEngine = () => {
        const m = this._map;
        if (m && typeof m.off === "function") {
          try { m.off("moveend", this._emitViewport); } catch (e) { /* engine without events */ }
          try { m.off("idle", this._onMapIdle); } catch (e) { /* engine without events */ }
          try { m.off("load", this._onMapIdle); } catch (e) { /* engine without events */ }
        }
        if (this._mapRO) { try { this._mapRO.disconnect(); } catch (e) { /* ignore */ } this._mapRO = null; }
        // R34-05/R34-19: the chrome's own engine listeners (move/rotate) must be
        // removed too, and `_chromeMap` cleared, so a detach or engine swap does
        // not leave the old engine's handlers firing against a stale map.
        if (this._detachChrome) this._detachChrome();
        // R34-160: remove the WebGL context-loss listeners before the engine is
        // swapped, so a lost context on the old canvas cannot fire against a
        // detached host.
        if (this._detachContext) this._detachContext();
      };
      // R34-05/R34-19: every chrome attach listener has a matching detach here.
      this._detachChrome = () => {
        if (this._chromeOff) {
          for (const off of this._chromeOff) { try { off(); } catch (e) { /* engine without off */ } }
          this._chromeOff = [];
        }
        this._chromeMap = null;
      };
      // R31-77: readiness is announced once, after the first idle/load — not at
      // attach, when the engine may still be loading its style/tiles.
      this._onMapIdle = () => {
        if (this._mapReadySent) return;
        this._mapReadySent = true;
        this.dispatchEvent(new CustomEvent("contour:map-ready", { bubbles: true, composed: true }));
      };
      this.attachMap = (map) => {
        this._detachEngine();
        this._map = map || null;
        this._mapReadySent = false;
        // R37-089: capability negotiation. The engine declares booleans over
        // the contract keys (pitch/terrain/keyboardNav/featureState/threeD/
        // bearing) on the instance; undeclared means unsupported. Merged over
        // all-false defaults, exposed via getCapabilities() and the
        // data-capabilities attribute (space-separated true keys) for CSS.
        {
          const declared = (map && (map.__contourCapabilities || map.contourCapabilities)) || {};
          const caps = { pitch: false, terrain: false, keyboardNav: false, featureState: false, threeD: false, bearing: false };
          for (const k of Object.keys(caps)) if (typeof declared[k] === "boolean") caps[k] = declared[k];
          this._capabilities = caps;
          const on = Object.keys(caps).filter((k) => caps[k]);
          if (on.length) this.setAttribute("data-capabilities", on.join(" "));
          else this.removeAttribute("data-capabilities");
          // R37-042: advertise keyboard map-navigation contract when capability is declared.
          if (caps.keyboardNav) this.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown ArrowLeft ArrowRight + - 0");
          else this.removeAttribute("aria-keyshortcuts");
        }
        // R31-84: the `data-map` hook is the engine container the seam fills
        // (`.c-map-slot > [data-map]`). If it has zero size at attach time the
        // engine cannot render — usually a hidden tab or a display:none
        // ancestor — so say so once instead of failing silently.
        if (this._map) {
          const zeroSizeCheck = () => {
            if (!this.isConnected || this._map !== map) return;
            if (!this.clientWidth || !this.clientHeight) {
              this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: { src: this.getAttribute("src") || "", message: "Map container has zero size; the engine cannot render.", name: "map-zero-size", status: 0 } }));
            }
          };
          if (typeof requestAnimationFrame === "function") requestAnimationFrame(zeroSizeCheck);
          else zeroSizeCheck();
        }
        if (this._map && typeof this._map.on === "function") {
          try { this._map.on("moveend", this._emitViewport); } catch (e) { /* engine without events */ }
          try { this._map.on("idle", this._onMapIdle); } catch (e) { /* engine without events */ }
          try { this._map.on("load", this._onMapIdle); } catch (e) { /* engine without events */ }
        }
        // R31-80: drive the engine's own resize/invalidateSize when the host box
        // changes, so the canvas matches its container after a layout change.
        if (typeof ResizeObserver !== "undefined" && this._map) {
          try {
            // R31-82: coalesce to one resize per frame — a split/sidebar toggle
            // fires several observations in a row and each engine.resize() is a
            // full relayout.
            let resizeRaf = 0;
            this._mapRO = new ResizeObserver(() => {
              if (resizeRaf) return;
              resizeRaf = requestAnimationFrame(() => {
                resizeRaf = 0;
                const mm = this._map;
                if (!mm) return;
                try {
                  if (typeof mm.resize === "function") mm.resize();
                  else if (typeof mm.invalidateSize === "function") mm.invalidateSize();
                } catch (e) { /* engine without resize */ }
              });
            });
            this._mapRO.observe(this);
          } catch (e) { this._mapRO = null; }
        }
        this.dispatchEvent(new CustomEvent("contour:map-attach", { bubbles: true, composed: true, detail: { capabilities: { ...(this._capabilities || {}) } } }));
        // R37-058: restore shared viewport from the URL hash (URL wins over
        // the engine's initial view). jumpTo is instant — a shared link must
        // land on the view, not fly there.
        {
          const param = this.getAttribute("data-url-state");
          if (param !== null && this._map) {
            try {
              const key = String(param).trim() || "map";
              const st = readUrlState();
              const raw = st && st[key];
              if (raw) {
                const parts = String(raw).split(",").map(Number);
                if (parts.length >= 2 && parts.every(Number.isFinite)) {
                  const opts = { center: { lng: parts[0], lat: parts[1] } };
                  if (parts.length >= 3) opts.zoom = parts[2];
                  if (typeof this.jumpTo === "function") this.jumpTo(opts);
                  const style = st[key + "-style"];
                  if (style && style !== this.getAttribute("style")) {
                    // Drive the style swap through the same path render() uses
                    // (record + emit) without writing the observed attribute —
                    // writing `style` would re-enter render via the callback.
                    this._lastMapStyle = style;
                    const name = this.getAttribute("style-name") || style;
                    this.dispatchEvent(new CustomEvent("contour:map-style", { bubbles: true, composed: true, detail: { style, name } }));
                    if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => this.dispatchEvent(new CustomEvent("contour:map-ready", { bubbles: true, composed: true })));
                  }
                }
              }
            } catch (e) { /* no location */ }
          }
        }
        this._emitViewport();
        // R34-160: WebGL context-loss recovery. A lost context is recoverable —
        // the engine restores itself and keeps its viewport/data — so the seam
        // announces contour:error (map's own retry surface) on loss and
        // contour:map-ready on restore, rather than tearing the engine down.
        this._detachContext = () => {
          if (this._ctxOff) { for (const off of this._ctxOff) { try { off(); } catch (e) { /* ignore */ } } this._ctxOff = []; }
        };
        if (this._map) {
          let canvas = null;
          try { if (typeof this._map.getCanvas === "function") canvas = this._map.getCanvas(); } catch (e) { /* engine without getCanvas */ }
          if (!canvas && typeof this.querySelector === "function") canvas = this.querySelector("canvas");
          if (canvas && typeof canvas.addEventListener === "function") {
            this._ctxOff = [];
            const onLost = (ev) => {
              if (ev && typeof ev.preventDefault === "function") ev.preventDefault(); // allow the engine to restore
              this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: { src: this.getAttribute("src") || "", message: "WebGL context lost; the map cannot render.", name: "webgl-context-lost", status: 0 } }));
            };
            const onRestored = () => {
              this.dispatchEvent(new CustomEvent("contour:map-ready", { bubbles: true, composed: true }));
              this._emitViewport();
            };
            canvas.addEventListener("webglcontextlost", onLost);
            canvas.addEventListener("webglcontextrestored", onRestored);
            this._ctxOff.push(() => { try { canvas.removeEventListener("webglcontextlost", onLost); } catch (e) {} });
            this._ctxOff.push(() => { try { canvas.removeEventListener("webglcontextrestored", onRestored); } catch (e) {} });
          }
        }
        // An engine that is already loaded fires no idle/load; send ready now.
        if (this._map && typeof this._map.loaded === "function") {
          try { if (this._map.loaded()) this._onMapIdle(); } catch (e) { /* engine without loaded() */ }
        }
      };
      this.detachMap = () => {
        this._detachEngine();
        this._map = null;
        this._capabilities = null;
        this.removeAttribute("data-capabilities");
        this.removeAttribute("aria-keyshortcuts");
        if (this._descTimer) { clearTimeout(this._descTimer); this._descTimer = null; }
        this.dispatchEvent(new CustomEvent("contour:map-detach", { bubbles: true, composed: true }));
      };
      if (!this.hasOwnProperty("map")) {
        Object.defineProperty(this, "map", { get: () => this._map, set: (m) => this.attachMap(m) });
      } // R24-76: avoid redefine on reconnect.
      // Camera passthroughs. Both are no-ops when no engine is attached or the
      // engine lacks the method, so a consumer can call them unconditionally.
      this.fitBounds = (bounds, options) => {
        const m = this._map;
        if (!m || typeof m.fitBounds !== "function") return;
        // MapLibre/Mapbox accept both [w, s, e, n] and [[w, s], [e, n]], so the
        // GeoJSON bbox form a consumer already has passes straight through.
        try { m.fitBounds(bounds, options); } catch (e) { /* engine API mismatch */ }
      };
      this.flyTo = (options) => {
        const m = this._map;
        if (!m || typeof m.flyTo !== "function") return;
        try { m.flyTo(options); } catch (e) { /* engine API mismatch */ }
      };
      // R37-098: instant viewport set for synchronized decks (flyTo animates;
      // sync propagation must not lag or fight the leader's gesture).
      this.jumpTo = (options) => {
        const m = this._map;
        if (!m) return;
        try {
          if (typeof m.jumpTo === "function") m.jumpTo(options);
          else if (typeof m.flyTo === "function") m.flyTo({ ...options, duration: 0 });
        } catch (e) { /* engine API mismatch */ }
      };
      // R37-089: negotiated capabilities (all-false before attach / after detach).
      this.getCapabilities = () => ({ pitch: false, terrain: false, keyboardNav: false, featureState: false, threeD: false, bearing: false, ...(this._capabilities || {}) });
      // R37-105: fullscreen toggle (DOM API, not engine — no capability key).
      // Enter focuses the map; exit restores focus to the trigger control.
      this.toggleFullscreen = () => {
        try {
          if (document.fullscreenElement === this) {
            const p = document.exitFullscreen?.();
            if (p && p.catch) p.catch(() => {});
          } else if (typeof this.requestFullscreen === "function") {
            const p = this.requestFullscreen();
            if (p && p.catch) p.catch(() => {});
          }
        } catch (e) { /* fullscreen unsupported/blocked — chrome stays put */ }
      };
      if (this._fsWired) return;
      this._fsWired = true;
      this.listen(document, "fullscreenchange", () => {
        const active = document.fullscreenElement === this;
        // Another element entering/exiting fullscreen is not this map's event.
        if (!active && !this._fsActive) return;
        this._fsActive = active;
        try { this._map?.resize?.(); } catch (e) { /* engine without resize */ }
        this.dispatchEvent(new CustomEvent("contour:map-fullscreen", { bubbles: true, composed: true, detail: { fullscreen: active } }));
        if (active) { try { this.focus(); } catch (e) { /* ignore */ } }
        else if (this._fsTrigger && this.contains(this._fsTrigger)) { try { this._fsTrigger.focus(); } catch (e) { /* ignore */ } }
      });
      // R37-105: the fullscreen control is host chrome (DOM API), so it is
      // delegated here in enhance() — it works before/without an engine and
      // never falls through to the attachChrome zoom handler below.
      this.listen(this, "click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-map-slot__control") : null;
        if (!btn || !this.contains(btn) || btn.dataset.mapAction !== "fullscreen") return;
        this._fsTrigger = btn;
        this.toggleFullscreen();
      });
       // R37-042: keyboard map-navigation contract. Delegated on the host so it
       // works regardless of whether attachChrome is called. When the map container
       // (or host) is focused and capabilities.keyboardNav is not explicitly false,
       // Arrow keys pan, +/- zoom, 0 resets bearing/pitch. Ignore when typing in
       // inputs. Pan/zoom/reset emit contour:map-control for the consumer/engine
       // to apply (engine panBy/panTo/resetNorth not in the seam's surface;
       // zoomIn/zoomOut are used directly by chrome controls).
       this.addEventListener("keydown", (e) => {
         const caps = this.getCapabilities ? this.getCapabilities() : {};
         if (!caps.keyboardNav) return;
         // Ignore when the focused element is an input, textarea, select, or contentEditable.
         const active = document.activeElement;
         const isEditing = active && (active.closest("input, textarea, select") || active.isContentEditable || active.getAttribute("contenteditable") === "true");
         if (isEditing) return;
         // Only handle when the host or its map container is focused.
         if (!(this === document.activeElement || this.contains(document.activeElement))) return;
         const mm = this._map;
         let handled = false;
         if (e.key === "ArrowUp") {
           handled = true;
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "pan", value: { dx: 0, dy: -1 } } }));
         } else if (e.key === "ArrowDown") {
           handled = true;
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "pan", value: { dx: 0, dy: 1 } } }));
         } else if (e.key === "ArrowLeft") {
           handled = true;
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "pan", value: { dx: -1, dy: 0 } } }));
         } else if (e.key === "ArrowRight") {
           handled = true;
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "pan", value: { dx: 1, dy: 0 } } }));
         } else if (e.key === "+" || e.key === "=") {
           handled = true;
           if (mm && typeof mm.zoomIn === "function") { try { mm.zoomIn(); } catch (err) { /* engine without zoom */ } }
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "zoom", value: 1 } }));
         } else if (e.key === "-" || e.key === "_") {
           handled = true;
           if (mm && typeof mm.zoomOut === "function") { try { mm.zoomOut(); } catch (err) { /* engine without zoom */ } }
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "zoom", value: -1 } }));
         } else if (e.key === "0") {
           handled = true;
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "reset" } }));
         }
         if (handled) e.preventDefault();
       });
      // Chrome wiring (the documented recipe): attachMap(map) then
      // attachChrome(map) and the authored zoom buttons, readout and compass
      // drive the live engine. Engine-agnostic — it only uses the map-like
      // surface (zoomIn/zoomOut/getCenter/getZoom/getBearing/on). Layer
      // toggles stay event-driven (contour:layer-*), so the consumer applies
      // them; this does not reach into engine layers.
      this.attachChrome = (map) => {
        const m = map || this._map;
        if (!m || this._chromeMap === m) return;
        this._chromeMap = m;
        this._chromeOff = [];
        // Zoom controls are delegated on the host so a render() that rebuilds
        // the buttons (the `controls` attribute) cannot leave them unwired.
        if (!this._chromeDelegated) {
          this._chromeDelegated = true;
          // R31-88: the grip is a real control. A `cursor: grab` that cannot grab
          // is a lie; ArrowUp/ArrowDown on the focused grip reorders the layer and
          // emits contour:layer-reorder with the new position.
          this.addEventListener("keydown", (e) => {
            const handle = e.target && e.target.closest ? e.target.closest(".c-drag-handle--dots, .c-layer-panel__grip") : null;
            if (!handle || !this.contains(handle)) return;
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            const item = handle.closest(".c-layer-panel__item");
            if (!item) return;
            const parent = item.parentNode;
            const sib = e.key === "ArrowUp" ? item.previousElementSibling : item.nextElementSibling;
            if (!sib || !sib.classList || !sib.classList.contains("c-layer-panel__item")) return;
            e.preventDefault();
            if (e.key === "ArrowUp") parent.insertBefore(item, sib);
            else parent.insertBefore(sib, item);
            try { handle.focus(); } catch (err) { /* ignore */ }
            // R31-88: one detail shape for both pointer and keyboard reorder — the
            // full ordered id list, same as the drag path.
            const layerIds = Array.from(parent.querySelectorAll(":scope > .c-layer-panel__item")).map((el, i) => el.dataset.layerId || el.getAttribute("data-layer-id") || String(i));
            this.dispatchEvent(new CustomEvent("contour:layer-reorder", { bubbles: true, composed: true, detail: { layerIds } }));
          });
           this.addEventListener("click", (e) => {
            const btn = e.target && e.target.closest ? e.target.closest(".c-map-slot__control") : null;
            if (!btn || !this.contains(btn)) return;
            // R37-105: fullscreen is handled by the enhance()-level host
            // delegation (DOM API, no engine needed) — never fall through
            // to zoom here.
            if (btn.dataset.mapAction === "fullscreen") return;
            // R31-79: read the live engine, not the one captured at attach time,
            // so a swapped engine (attachMap) is driven by the chrome.
            const mm = this._map;
            if (!mm) return;
            // R31-83: an explicit `data-map-action` wins; fall back to the text
            // heuristic only for a plain string control.
            const action = btn.dataset.mapAction;
            const label = (btn.getAttribute("aria-label") || btn.textContent || "").toLowerCase();
            const out = action ? /out|minus|zoomout/i.test(action) : (/out|minus|−|-/.test(label) && !/in\b/.test(label));
            try { out ? mm.zoomOut() : mm.zoomIn(); } catch (err) { /* engine without zoom */ }
          });
        }
        const readout = this.querySelector(".c-readout");
        if (readout && typeof m.getCenter === "function") {
          const coord = readout.querySelector(".c-readout__value--coord");
          const zoom = readout.querySelector(".c-readout__row:nth-child(2) .c-readout__value");
          const write = () => {
            const mm = this._map || m; // R31-79: live engine.
            if (typeof mm.getCenter !== "function") return;
            const c = mm.getCenter();
            if (coord && c) coord.textContent = `${c.lng.toFixed(6)}, ${c.lat.toFixed(6)}`;
            if (zoom && typeof mm.getZoom === "function") zoom.textContent = mm.getZoom().toFixed(1);
          };
          try { m.on("move", write); this._chromeOff.push(() => { try { m.off("move", write); } catch (e) {} }); } catch (e) { /* engine without events */ }
          write();
        }
        const needle = this.querySelector(".c-compass__needle");
        if (needle && typeof m.getBearing === "function") {
          const n = needle.querySelector(".c-compass__needle--n");
          const s = needle.querySelector(".c-compass__needle--s");
          const compass = needle.closest("contour-compass");
          const pt = (deg) => { const r = (deg * Math.PI) / 180; return [20 + 16 * Math.sin(r), 20 - 16 * Math.cos(r)]; };
          const draw = () => {
            const mm = this._map || m; // R31-79: live engine.
            if (typeof mm.getBearing !== "function") return;
            const deg = -mm.getBearing();
            const [nx, ny] = pt(deg), [sx, sy] = pt(deg + 180);
            if (n) n.setAttribute("d", `M ${nx} ${ny} L 20 20 Z`);
            if (s) s.setAttribute("d", `M ${sx} ${sy} L 20 20 Z`);
            // R31-81: the needle is decorative (aria-hidden); the compass's own
            // accessible name carries the bearing so a rotation is announced.
            if (compass) {
              const cur = compass.getAttribute("aria-label") || "";
              if (!cur || /^compass\b/i.test(cur)) {
                const bearing = Math.round(((deg % 360) + 360) % 360);
                compass.setAttribute("aria-label", `Compass, bearing ${bearing} degrees`);
              }
            }
          };
          try { m.on("rotate", draw); this._chromeOff.push(() => { try { m.off("rotate", draw); } catch (e) {} }); } catch (e) { /* engine without events */ }
          draw();
        }
      };
        this.addEventListener("click", (e) => {
          const btn = e.target && e.target.closest ? e.target.closest(".c-map-slot__control") : null;
          if (!btn || !this.contains(btn)) return;
          this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: btn.textContent } }));
        });
        // R37-028: elevation-to-map crosshair. A contour-elevation sharing the
        // page dispatches contour:elevation-select {distance, elevation, lat,
        // lng} while its profile is scrubbed. The seam has no marker API pattern
        // (grep: none in map.mjs), so it reports the interpolated coordinate as
        // contour:elevation-marker for the consumer/engine to render; an engine
        // that does expose setMarker/marker can handle the event instead.
        // Listen on the document, not the host: the profile is typically a
        // sibling (docked beside the map), so the event never passes through
        // this element. AbortController-backed via listen() — disconnect
        // removes it. The lat/lng guard below ignores unrelated selects.
        this.listen(this.ownerDocument || document, "contour:elevation-select", (e) => {
          const d = e && e.detail ? e.detail : {};
          if (d.lat == null || d.lng == null) return;
          this.dispatchEvent(new CustomEvent("contour:elevation-marker", { bubbles: true, composed: true, detail: { lat: d.lat, lng: d.lng } }));
        });
        // R37-041: auto screen-reader map description. A throttled (300 ms)
        // live-region description of the viewport, plus visible layers authored
        // in this host, is announced through the description node referenced by
        // aria-describedby on the map container.
        this._descTimer = null;
        this._scheduleDescription = () => {
          if (this._descTimer) { clearTimeout(this._descTimer); }
          this._descTimer = setTimeout(() => {
            this._descTimer = null;
            this._updateDescription();
          }, 300);
        };
        this.listen(this, "contour:map-viewport", this._scheduleDescription);
        this._updateDescription = () => {
          const desc = this.querySelector(".c-map-area__description");
          if (!desc) return;
          const vp = this.getViewport();
          let text = "";
          if (vp) {
            const c = vp.center;
            const lat = c != null ? (c.lat != null ? c.lat : c.latitude) : null;
            const lng = c != null ? (c.lng != null ? c.lng : c.longitude) : null;
            const zoom = vp.zoom != null ? vp.zoom : (vp.z != null ? vp.z : null);
            if (lat != null && lng != null && zoom != null) {
              text = labelText(this, "map-description", "Map centred {lat}, {lng} at zoom {zoom}.")
                .replace("{lat}", String(lat)).replace("{lng}", String(lng)).replace("{zoom}", String(zoom));
            }
          }
          const names = [];
          this.querySelectorAll(".c-layer-panel__item").forEach((item) => {
            const tg = item.querySelector(".c-layer-panel__toggle");
            if (tg && tg.getAttribute("aria-disabled") === "true") return;
            if (item.classList.contains("is-out-of-range")) return;
            const nm = item.querySelector(".c-layer-panel__name");
            if (nm) { const n = (nm.textContent || "").trim(); if (n) names.push(n); }
          });
          if (names.length) {
            text = text ? text + " " : "";
            text += labelText(this, "map-layers", "Visible layers: {names}.").replace("{names}", names.join(", "));
          }
          desc.textContent = text;
        };
        this._updateDescription();
        onDispose(this, () => { if (this._descTimer) { clearTimeout(this._descTimer); this._descTimer = null; } });
      }
    }
  define("contour-map-area", ContourMapArea);
