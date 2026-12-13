import { setHTML, ContourBase, define, contourId, onDispose, navKey, safeColor, safeHref, cssLength , warnBadJson, labelText, flagOn, formatValue, wcEmitOverlay } from './core.mjs';
import { wireRemovable, modalContain } from './behaviours.mjs';
import { parseArrayAttr, renderEmpty } from './states.mjs';

// U-34: image sources may be data:image/* (inline thumbnails) in addition to the
// schemes safeHref allows for links — safeHref rewrites a data: URI to "#".
function safeImageSrc(u) {
  const v = String(u == null ? "" : u).trim();
  if (/^data:image\/(png|jpe?g|gif|webp|avif|bmp|svg\+xml)[;,]/i.test(v)) return v;
  return safeHref(v);
}

/**
 * MapPopup: a map popup dialog with title, content, optional media, and optional
 * cluster badge (cluster-count / cluster-expanded). Attributes: `title`,
 * `content`, `image`, `image-alt`, `cluster-count`, `cluster-expanded`.
 *
 * Default content area (the light-DOM equivalent of a default `<slot>`): the
 * author's own child nodes are moved into `.c-map-popup__body`, so a map
 * infowindow can host an image, a table or a nested component rather than a
 * single `content` string. The `content` attribute still fills the body when the
 * author supplies no children; authored children win when both exist. For the
 * common case, `image` (a URL, safeHref-guarded) and `image-alt` render an
 * `<img class="c-map-popup__image">` above the body without authoring markup — a
 * documented content adapter beside the authored slot. The base class unwraps
 * `.c-map-popup__body` before dropping generated nodes on re-render (see
 * core.mjs), so authored children survive an attribute change.
 */
class ContourMapPopup extends ContourBase {
  static get observed() { return ["title", "content", "image", "image-alt", "cluster-count", "cluster-expanded", "cluster-items", "cluster-selected", "anchor", "closable", "anchor-x", "anchor-y"]; }
  static get properties() { return { title: { attribute: "title" }, content: { attribute: "content" }, image: { attribute: "image" }, "image-alt": { attribute: "image-alt" }, "cluster-count": { attribute: "cluster-count", type: Number }, "cluster-expanded": { attribute: "cluster-expanded", type: Boolean }, "cluster-items": { attribute: "cluster-items" }, "cluster-selected": { attribute: "cluster-selected" }, closable: { attribute: "closable", type: Boolean } }; }
    render() {
      this.classList.add("c-map-popup");
      this.setAttribute("role", "dialog");
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("map-popup");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-map-popup__title", () => { const el = document.createElement("div"); el.className = "c-map-popup__title"; return el; });
        t.textContent = title;
      }
      // Default content area: authored children moved to .c-map-popup__body; content attr fills when no children.
      const authored = Array.from(this.childNodes).filter((n) => {
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-map-popup__title") || n.classList.contains("c-map-popup__body") || n.classList.contains("c-map-popup__media") || n.classList.contains("c-map-popup__image") || n.classList.contains("c-map-popup__close"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        return true;
      });
      const content = this.getAttribute("content");
      if (authored.length) {
        const c = this.ensure(".c-map-popup__body", () => { const el = document.createElement("div"); el.className = "c-map-popup__body"; return el; });
        for (const n of authored) c.appendChild(n);
      } else if (content) {
        const c = this.ensure(".c-map-popup__body", () => { const el = document.createElement("div"); el.className = "c-map-popup__body"; return el; });
        c.textContent = content;
      }
      // U-20: media content adapter. `image` renders a safeHref-guarded <img>
      // above the body; authored children still own the body slot, so an
      // infowindow can mix a photo with a table or a nested component.
      const image = this.getAttribute("image");
      if (image) {
        const media = this.ensure(".c-map-popup__media", () => { const el = document.createElement("div"); el.className = "c-map-popup__media"; return el; });
        let img = media.querySelector("img.c-map-popup__image");
        if (!img) { img = document.createElement("img"); img.className = "c-map-popup__image"; media.appendChild(img); }
        img.setAttribute("src", safeImageSrc(image));
        img.setAttribute("alt", this.getAttribute("image-alt") || title || "");
        // Keep the media directly above the body (or after the title when no body).
        const nextBody = this.querySelector(".c-map-popup__body");
        if (media.parentNode !== this || media.nextSibling !== nextBody) this.insertBefore(media, nextBody);
      } else {
        const media = this.querySelector(".c-map-popup__media");
        if (media) media.remove();
      }
      const clusterCount = Number(this.getAttribute("cluster-count"));
      if (Number.isFinite(clusterCount) && clusterCount > 1) {
        const badge = this.ensure(".c-map-popup__cluster", () => { const el = document.createElement("button"); el.className = "c-map-popup__cluster c-btn c-btn--sm"; el.type = "button"; return el; });
        const expanded = this.hasAttribute("cluster-expanded");
        badge.textContent = expanded ? "Hide locations" : `${clusterCount} locations`;
        badge.setAttribute("aria-expanded", String(expanded));
        badge.setAttribute("aria-label", expanded ? "Hide locations" : `Show ${clusterCount} locations`);
      } else {
        const badge = this.querySelector(".c-map-popup__cluster");
        if (badge) badge.remove();
      }
      // Spatial clustering (R14-28): render clustered locations when expanded.
      // U-77: the list is a first-class selection surface — each item is an
      // option with a stable id, the host tracks a controlled `cluster-selected`
      // id, and picking one emits contour:cluster-select. Keyboard roves the
      // options; the popup keeps only the cluster navigation residual.
      const expanded = this.hasAttribute("cluster-expanded");
      let items = parseArrayAttr(this, "cluster-items", warnBadJson);
      const list = this.querySelector(".c-map-popup__cluster-list");
      if (expanded && Array.isArray(items) && items.length) {
        const ul = list || document.createElement("ul");
        ul.className = "c-map-popup__cluster-list";
        ul.setAttribute("role", "listbox");
        if (!ul.hasAttribute("aria-label")) ul.setAttribute("aria-label", labelText(this, "cluster-list", "Clustered locations"));
        const selectedId = this.getAttribute("cluster-selected");
        setHTML(ul, "");
        items.forEach((it, i) => {
          const id = it && it.id != null ? String(it.id) : String(i);
          const li = document.createElement("li");
          li.className = "c-map-popup__cluster-item";
          li.setAttribute("role", "option");
          li.dataset.clusterId = id;
          li.dataset.index = String(i);
          li.id = ul.id ? ul.id + "-" + id : "c-cluster-opt-" + id;
          li.setAttribute("aria-selected", String(selectedId != null && selectedId === id));
          li.tabIndex = (selectedId != null ? selectedId === id : i === 0) ? 0 : -1;
          li.textContent = typeof it === "string" ? it : (it.label || it.name || JSON.stringify(it));
          ul.appendChild(li);
        });
        if (ul.parentNode !== this) this.appendChild(ul);
      } else if (list) {
        list.remove();
      }
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", title || "Map popup");
      // U-7: opt-in close button. The click/escape handler already exists; this
      // renders the control it looks for. Excluded from authored children above so
      // it is never folded into the body.
      if (flagOn(this, "closable")) {
        const closeBtn = this.ensure(".c-map-popup__close", () => {
          const b = document.createElement("button");
          b.className = "c-btn c-btn--icon c-btn--ghost c-map-popup__close";
          b.type = "button";
          b.setAttribute("aria-label", labelText(this, "close", "Close"));
          setHTML(b, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-x" /></svg>');
          return b;
        });
        if (this.firstChild !== closeBtn) this.prepend(closeBtn);
      } else {
        const closeBtn = this.querySelector(".c-map-popup__close");
        if (closeBtn) closeBtn.remove();
      }
      // U-7: two anchor modes. A CSS-anchor (`anchor` → a target element) is the
      // default; a pixel/XY mode (`anchor-x`/`anchor-y`) pins the popup with
      // `position: fixed` at viewport coordinates, for a map click that has a
      // screen point but no anchor element. XY wins when both are supplied.
      const anchorSel = this.getAttribute("anchor");
      const axRaw = this.getAttribute("anchor-x");
      const ayRaw = this.getAttribute("anchor-y");
      const ax = axRaw != null && axRaw !== "" ? Number(axRaw) : NaN;
      const ay = ayRaw != null && ayRaw !== "" ? Number(ayRaw) : NaN;
      const xyMode = Number.isFinite(ax) && Number.isFinite(ay);
      let anchorEl = null;
      if (!xyMode && anchorSel) {
        anchorEl = anchorSel.startsWith("#") ? document.getElementById(anchorSel.slice(1)) : document.querySelector(anchorSel);
      }
      this._mapPopupAnchorEl = anchorEl;
      this._mapPopupXY = xyMode ? { x: ax, y: ay } : null;
      const anchorName = "--map-popup-" + this.id;
      if (xyMode) {
        // Pixel anchor: fixed positioning at the viewport point, no CSS anchor.
        this.style.removeProperty("position-anchor");
        this.style.setProperty("position", "fixed");
        this.style.setProperty("left", ax + "px");
        this.style.setProperty("top", ay + "px");
      } else {
        this.style.removeProperty("left");
        this.style.removeProperty("top");
        if (anchorEl) {
          anchorEl.style.setProperty("anchor-name", anchorName);
          this.style.setProperty("position-anchor", anchorName);
        } else {
          // Standalone mode (no map anchor): place at a visible fixed position instead of collapsing at the static origin.
          this.style.removeProperty("position-anchor");
          this.style.setProperty("inset-inline-start", "var(--space-md)");
          this.style.setProperty("inset-block-start", "var(--space-md)");
        }
      }
    }
    // U-77: controlled cluster selection. Reflects the id onto
    // `cluster-selected`, marks the option, and emits contour:cluster-select.
    _selectCluster(opt) {
      const id = opt.dataset.clusterId;
      const list = opt.closest(".c-map-popup__cluster-list");
      if (list) Array.from(list.querySelectorAll(".c-map-popup__cluster-item")).forEach((o) => {
        const on = o === opt;
        o.setAttribute("aria-selected", String(on));
        o.tabIndex = on ? 0 : -1;
      });
      this.setAttribute("cluster-selected", id);
      this.dispatchEvent(new CustomEvent("contour:cluster-select", { bubbles: true, composed: true, detail: { id, index: Number(opt.dataset.index), label: opt.textContent } }));
    }
    enhance() {
      if (this._wiredMapPopup) return;
      this._wiredMapPopup = true;
      const close = () => {
        try { this.hidePopover(); } catch (e) {}
        this.classList.remove("is-open");
        this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
        // U-7: restore focus to whatever opened the popup (the map, a marker).
        const last = this._mapPopupLastFocus;
        if (last && typeof last.focus === "function") { try { last.focus(); } catch (e) {} }
      };
      const keyHandler = (e) => { if (e.key === "Escape" && (this.classList.contains("is-open") || this.matches(":popover-open"))) { e.preventDefault(); close(); } };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-map-popup__close") : null;
        if (btn && this.contains(btn)) close();
        const cluster = e.target && e.target.closest ? e.target.closest(".c-map-popup__cluster") : null;
        if (cluster && this.contains(cluster)) {
          const expanded = !this.hasAttribute("cluster-expanded");
          this.toggleAttribute("cluster-expanded", expanded);
          this.dispatchEvent(new CustomEvent("contour:cluster-toggle", { bubbles: true, composed: true, detail: { count: Number(this.getAttribute("cluster-count")), expanded } }));
        }
        // U-77: pick a clustered location.
        const opt = e.target && e.target.closest ? e.target.closest(".c-map-popup__cluster-item") : null;
        if (opt && this.contains(opt)) this._selectCluster(opt);
      });
      // U-77: roving keyboard over the cluster options.
      this.addEventListener("keydown", (e) => {
        const list = this.querySelector(".c-map-popup__cluster-list");
        if (!list) return;
        const opts = Array.from(list.querySelectorAll(".c-map-popup__cluster-item"));
        if (!opts.length) return;
        navKey(e, opts, {
          wrap: false,
          homeEnd: true,
          onNavigate: (i) => opts.forEach((o, j) => o.tabIndex = j === i ? 0 : -1),
          onKey: (k) => {
            if (k === "Enter" || k === " ") {
              const o = document.activeElement;
              if (o && o.classList.contains("c-map-popup__cluster-item")) { e.preventDefault(); this._selectCluster(o); }
            }
          },
        });
      });
      // Anchor + collision handling.
      const anchorName = "--map-popup-" + this.id;
      const applyAnchor = () => {
        if (this._mapPopupXY) return; // U-7: pixel anchor mode, no CSS anchor.
        const anchorEl = this._mapPopupAnchorEl;
        if (anchorEl) {
          anchorEl.style.setProperty("anchor-name", anchorName);
          this.style.setProperty("position-anchor", anchorName);
        }
      };
      const flipIfNeeded = () => {
        try {
          // U-39: pixel anchoring must clamp into the viewport; flip classes
          // alone cannot stop a near-edge popup from overhanging.
          if (this._mapPopupXY) {
            const p = this._mapPopupXY;
            const r = this.getBoundingClientRect();
            let x = p.x;
            let y = p.y;
            if (r.width && x + r.width > window.innerWidth) x = Math.max(0, window.innerWidth - r.width);
            if (r.height && y + r.height > window.innerHeight) y = Math.max(0, window.innerHeight - r.height);
            x = Math.max(0, x);
            y = Math.max(0, y);
            const clampedX = x !== p.x;
            const clampedY = y !== p.y;
            if (clampedX) this.style.setProperty("left", x + "px");
            if (clampedY) this.style.setProperty("top", y + "px");
            this.classList.toggle("c-map-popup--flip-x", clampedX);
            this.classList.toggle("c-map-popup--flip-y", clampedY);
            this.classList.toggle("c-map-popup--flip-both", clampedX && clampedY);
            if (clampedX || clampedY) {
              this.dispatchEvent(new CustomEvent("contour:map-popup-reposition", {
                bubbles: true, composed: true,
                detail: { anchor: this.getAttribute("anchor") || "", flippedX: clampedX, flippedY: clampedY, left: Math.round(x), top: Math.round(y) }
              }));
            }
            return;
          }
          const r = this.getBoundingClientRect();
          const flipX = r.right > window.innerWidth || r.left < 0;
          const flipY = r.bottom > window.innerHeight || r.top < 0;
          const flipped = flipX || flipY;
          this.classList.toggle("c-map-popup--flip-x", flipX && !flipY);
          this.classList.toggle("c-map-popup--flip-y", flipY && !flipX);
          this.classList.toggle("c-map-popup--flip-both", flipX && flipY);
          if (flipped) {
            this.dispatchEvent(new CustomEvent("contour:map-popup-reposition", {
              bubbles: true, composed: true,
              detail: { anchor: this.getAttribute("anchor") || "", flippedX: flipX, flippedY: flipY, left: Math.round(r.left), top: Math.round(r.top) }
            }));
          }
        } catch (e) {}
      };
      this.addEventListener("toggle", (e) => {
        if (e.newState === "open") {
          this._mapPopupLastFocus = document.activeElement; // U-7: remember opener.
          // Focus-in parity: move focus into the popup (close button or host) so keyboard/AT users land on it; close restores to the opener.
          const target = this.querySelector(".c-map-popup__close") || this;
          try { target.focus({ preventScroll: true }); } catch (err) { try { target.focus(); } catch (e2) {} }
          requestAnimationFrame(() => { applyAnchor(); flipIfNeeded(); });
        }
      });
      // Re-check on resize/scroll to keep popup in view.
      const onResize = () => flipIfNeeded();
      window.addEventListener("resize", onResize);
      onDispose(this, () => { window.removeEventListener("resize", onResize); if (this._mapPopupAnchorEl) this._mapPopupAnchorEl.style.removeProperty("anchor-name"); });
    }
  }
  define("contour-map-popup", ContourMapPopup);

/**
 * AnimationControls: a media control toolbar with play/pause, speed, scrubber
 * and caption. Attributes: `playing`, `speed`, `progress`, `min`, `max`,
 * `caption`, `show-thumb`, `show-thumb-caption`.
 */
class ContourAnimationControls extends ContourBase {
    static get observed() { return ["playing", "speed", "progress", "min", "max", "caption", "show-thumb", "show-thumb-caption", "loop", "step", "markers"]; }
    static get properties() { return { playing: { attribute: "playing", type: Boolean }, speed: { attribute: "speed" }, progress: { attribute: "progress" }, min: { attribute: "min" }, max: { attribute: "max" }, loop: { attribute: "loop", type: Boolean }, step: { attribute: "step" }, markers: { attribute: "markers" } }; }
    render() {
      this.classList.add("c-animation-controls");
      this.setAttribute("role", "toolbar");
      this.setAttribute("aria-label", labelText(this, "animation-controls", "Animation controls"));
      const playBtn = this.ensure(".c-animation-controls__play", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-animation-controls__play"; el.type = "button"; return el; });
      // R31-137: transport CTAs are icon-only; the accessible name carries the
      // action, so the glyph can change without the label drifting.
      setHTML(playBtn, this.hasAttribute("playing") ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pause" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-play" /></svg>');
      playBtn.setAttribute("aria-label", this.hasAttribute("playing") ? labelText(this, "pause", "Pause") : labelText(this, "play", "Play"));
      const speed = this.getAttribute("speed") || "1x";
      const speedBtn = this.ensure(".c-animation-controls__speed", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-animation-controls__speed"; el.type = "button"; return el; });
      speedBtn.textContent = speed;
      speedBtn.setAttribute("aria-label", labelText(this, "playback-speed", "Playback speed") + " " + speed);
      // Loop is a control, not just an aria-label suffix. R31-137: icon-only.
      const loopBtn = this.ensure(".c-animation-controls__loop", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-animation-controls__loop"; el.type = "button"; setHTML(el, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-refresh" /></svg>'); return el; });
      loopBtn.setAttribute("aria-label", labelText(this, "loop", "Loop"));
      loopBtn.setAttribute("aria-pressed", String(this.hasAttribute("loop")));
      // Toolbar: one tab stop, arrows rove (scrubber keeps native keys).
      playBtn.tabIndex = 0;
      speedBtn.tabIndex = -1;
      loopBtn.tabIndex = -1;
      // scrubber
      const scrubber = this.ensure(".c-animation-controls__scrubber", () => { const el = document.createElement("input"); el.className = "c-range c-animation-controls__scrubber"; el.type = "range"; return el; });
      if (this.getAttribute("show-thumb") === "false") scrubber.classList.remove("c-animation-controls__scrubber--thumb");
      else scrubber.classList.add("c-animation-controls__scrubber--thumb");
      scrubber.min = this.getAttribute("min") || "0";
      scrubber.max = this.getAttribute("max") || "100";
      scrubber.step = this.getAttribute("step") || "1";
      scrubber.value = this.getAttribute("progress") || "0";
      // Paint the filled portion: the scrubber is created after ds.js's
      // one-shot range pass, so it never receives --fill otherwise and the
      // track reads as an empty (inverted) bar.
      {
        const sMin = Number(scrubber.min) || 0;
        const sMax = Number(scrubber.max) || 100;
        const sVal = Number(scrubber.value) || 0;
        const pct = sMax === sMin ? 0 : ((sVal - sMin) / (sMax - sMin)) * 100;
        scrubber.style.setProperty("--fill", pct + "%");
      }
      // Accessible time values: expose position as aria-valuenow, human-readable as aria-valuetext.
      const min = Number(scrubber.min) || 0;
      const max = Number(scrubber.max) || 100;
      const v = Number(scrubber.value) || min;
      scrubber.setAttribute("aria-valuenow", String(v));
      scrubber.setAttribute("aria-valuetext", String(Math.round(v)));
      scrubber.setAttribute("aria-valuemin", String(min));
      scrubber.setAttribute("aria-valuemax", String(max));
      const caption = this.getAttribute("caption");
      if (caption) scrubber.setAttribute("aria-label", caption);
      else if (!scrubber.getAttribute("aria-label")) scrubber.setAttribute("aria-label", labelText(this, "playhead", "Playhead"));
      // Markers: attribute observed but never read; native range draws datalist ticks.
      const markersRaw = this.getAttribute("markers");
      let markers = [];
      if (markersRaw) { try { const p = JSON.parse(markersRaw); markers = Array.isArray(p) ? p : []; } catch (e) { warnBadJson(this, "markers", e); } }
      const oldList = this.querySelector("datalist.c-animation-controls__markers");
      if (markers.length) {
        const dl = this.ensure("datalist.c-animation-controls__markers", () => { const el = document.createElement("datalist"); el.className = "c-animation-controls__markers"; return el; });
        if (!dl.id) dl.id = this._animMarkersId || (this._animMarkersId = contourId("anim-markers"));
        setHTML(dl, "");
        markers.forEach((m) => {
          const opt = document.createElement("option");
          const val = typeof m === "object" && m !== null ? m.value : m;
          opt.value = String(val);
          if (typeof m === "object" && m !== null && m.label) opt.label = String(m.label);
          dl.appendChild(opt);
        });
        scrubber.setAttribute("list", dl.id);
      } else {
        if (oldList) oldList.remove();
        scrubber.removeAttribute("list");
      }
      // caption display
      const showCaption = this.hasAttribute("show-thumb-caption") || this.hasAttribute("show-thumb");
      if (caption && showCaption) {
        const cap = this.ensure(".c-animation-controls__caption", () => { const el = document.createElement("span"); el.className = "c-animation-controls__caption"; return el; });
        cap.textContent = caption;
      } else {
        const cap = this.querySelector(".c-animation-controls__caption");
        if (cap) cap.remove();
      }
      // Loop indicator
      if (this.hasAttribute("loop")) {
        this.setAttribute("aria-label", labelText(this, "animation-controls-loop", "Animation controls, loop"));
      }
      // showThumb: hide thumb via attribute? keep default
    }
    enhance() {
      if (this._wiredAnimControls) return;
      this._wiredAnimControls = true;
      const SPEEDS = [0.5, 1, 2, 4];
      // Playhead writes back to `progress` but not mid-drag (write re-renders, breaks gesture).
      const writeProgress = (v) => { if (!this._animScrubbing) this.setAttribute("progress", String(v)); };
      this.addEventListener("pointerdown", (e) => {
        if (e.target && e.target.closest && e.target.closest(".c-animation-controls__scrubber")) this._animScrubbing = true;
      }, { passive: true });
      const endScrub = () => { this._animScrubbing = false; };
      this.addEventListener("pointerup", endScrub, { passive: true });
      this.addEventListener("pointercancel", endScrub, { passive: true });
      this.addEventListener("click", (e) => {
        const play = e.target && e.target.closest ? e.target.closest(".c-animation-controls__play") : null;
        if (play && this.contains(play)) {
          // Attribute is source of truth: observer starts/stops timer, re-render flips label.
          const next = !this.hasAttribute("playing");
          this.toggleAttribute("playing", next);
          this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { playing: next } }));
          return;
        }
        const speed = e.target && e.target.closest ? e.target.closest(".c-animation-controls__speed") : null;
        if (speed && this.contains(speed)) {
          const cur = parseFloat(this.getAttribute("speed") || "1x");
          const idx = SPEEDS.indexOf(Number.isFinite(cur) ? cur : 1);
          const next = SPEEDS[(idx + 1) % SPEEDS.length];
          this.setAttribute("speed", next + "x");
          this.dispatchEvent(new CustomEvent("contour:speed-change", { bubbles: true, composed: true, detail: { speed: next } }));
          return;
        }
        const loop = e.target && e.target.closest ? e.target.closest(".c-animation-controls__loop") : null;
        if (loop && this.contains(loop)) {
          const next = !this.hasAttribute("loop");
          this.toggleAttribute("loop", next);
          this.dispatchEvent(new CustomEvent("contour:loop-change", { bubbles: true, composed: true, detail: { loop: next } }));
        }
      });
      this.addEventListener("input", (e) => {
        const scrubber = e.target && e.target.closest ? e.target.closest(".c-animation-controls__scrubber") : null;
        if (scrubber && this.contains(scrubber)) {
          const v = Number(scrubber.value);
          // Paint the fill live: the attribute write is suppressed mid-drag,
          // so the re-render that normally repaints --fill does not run.
          const sMin = Number(scrubber.min) || 0;
          const sMax = Number(scrubber.max) || 100;
          const pct = sMax === sMin ? 0 : ((v - sMin) / (sMax - sMin)) * 100;
          scrubber.style.setProperty("--fill", pct + "%");
          writeProgress(v);
          this.dispatchEvent(new CustomEvent("contour:seek", { bubbles: true, composed: true, detail: { progress: v, value: v } }));
        }
      });
      this.addEventListener("change", (e) => {
        const scrubber = e.target && e.target.closest ? e.target.closest(".c-animation-controls__scrubber") : null;
        if (scrubber && this.contains(scrubber)) this.setAttribute("progress", scrubber.value);
      });
      // Toolbar keyboard: arrows rove buttons; scrubber keeps native range keys when focused.
      this.addEventListener("keydown", (e) => {
        if (e.target && e.target.closest && e.target.closest(".c-animation-controls__scrubber")) return;
        const buttons = Array.from(this.querySelectorAll(".c-animation-controls__play, .c-animation-controls__speed, .c-animation-controls__loop"));
        if (!buttons.includes(e.target)) return;
        navKey(e, buttons, { wrap: true, homeEnd: true, onNavigate: (i) => { buttons.forEach((b, j) => { b.tabIndex = j === i ? 0 : -1; }); }, onKey: (k, idx, item) => { if (k === "Enter" || k === " ") item.click(); } });
      });
      // Playback ownership: when `playing` set, advance playhead on timer, emit contour:time-change for sync.
      let timer = null;
      const speedFactor = () => {
        const s = this.getAttribute("speed") || "1x";
        const n = parseFloat(s);
        return Number.isFinite(n) && n > 0 ? n : 1;
      };
      const tick = () => {
        const scrubber = this.querySelector(".c-animation-controls__scrubber");
        if (!scrubber) return;
        const min = Number(scrubber.min || 0);
        const max = Number(scrubber.max || 100);
        let v = Number(scrubber.value || 0) + speedFactor();
        let ended = false;
        if (v > max) {
          if (this.hasAttribute("loop")) v = min;
          else { v = max; stop(); ended = true; }
        }
        scrubber.value = String(v);
        writeProgress(v);
        this.dispatchEvent(new CustomEvent("contour:time-change", { bubbles: true, composed: true, detail: { progress: v, value: v } }));
        if (ended) {
          this.removeAttribute("playing");
          this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { playing: false } }));
        }
      };
      const start = () => { if (timer) return; timer = setInterval(tick, 100); };
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      if (this.hasAttribute("playing")) start();
      const obs = new MutationObserver(() => { if (this.hasAttribute("playing")) start(); else stop(); });
      obs.observe(this, { attributes: true, attributeFilter: ["playing"] });
      onDispose(this, () => { stop(); obs.disconnect(); });
    }
  }
  define("contour-animation-controls", ContourAnimationControls);
/**
 * Annotation: a positioned, movable note. Attributes: `label`, `x`, `y`
 * (percentages of the offset parent, e.g. "40%"). The note is focusable:
 * dragging it or nudging with the arrow keys (Shift for 10% steps) writes
 * `x`/`y` back — the attributes ARE the serialization — and emits
 * `contour:drag` per move and `contour:dragend` on release (R20 T-11).
 */
class ContourAnnotation extends ContourBase {
    static get observed() { return ["label", "x", "y", "kind", "locked"]; }
    static get properties() { return { label: { attribute: "label" }, x: { attribute: "x" }, y: { attribute: "y" }, kind: { attribute: "kind" }, locked: { attribute: "locked", type: Boolean } }; }
    render() {
      this.classList.add("c-annotation");
      this.setAttribute("role", "note");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      const label = this.getAttribute("label");
      if (label) this.setAttribute("aria-label", label);
      // R34-168: annotation kind (pin/text/arrow/box) is a shape+word, and a
      // locked annotation is not draggable.
      const kind = (this.getAttribute("kind") || "pin").toLowerCase();
      this.dataset.kind = kind;
      if (this.hasAttribute("locked")) this.setAttribute("aria-disabled", "true");
      else this.removeAttribute("aria-disabled");
      if (label) {
        const l = this.ensure(".c-annotation__label", () => { const el = document.createElement("span"); el.className = "c-annotation__label"; return el; });
        l.textContent = label;
      }
      // R34-168: edit/delete actions (icon+text small buttons).
      const edit = this.ensure("button.c-annotation__edit", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--ghost c-annotation__edit"; b.setAttribute("data-annotation-edit", ""); b.textContent = labelText(this, "edit", "Edit"); return b; });
      const del = this.ensure("button.c-annotation__delete", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--ghost c-annotation__delete"; b.setAttribute("data-annotation-delete", ""); b.textContent = labelText(this, "delete", "Delete"); return b; });
      if (edit.parentNode !== this) this.appendChild(edit);
      if (del.parentNode !== this) this.appendChild(del);
      const x = this.getAttribute("x");
      const y = this.getAttribute("y");
      if (x !== null) this.style.setProperty("--annotation-x", x);
      if (y !== null) this.style.setProperty("--annotation-y", y);
    }
    enhance() {
      if (this._wiredAnnotation) return;
      this._wiredAnnotation = true;
      // Percent of offset parent, clamped [0,100]. Host survives re-render; pointer capture holds across writeback.
      const pct = (v, fallback) => {
        const n = parseFloat(v);
        return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : fallback;
      };
      const write = (x, y, key) => {
        // One render per move: batch coalesces x and y writes.
        this.batch(() => {
          this.setAttribute("x", x + "%");
          this.setAttribute("y", y + "%");
        });
        this.dispatchEvent(new CustomEvent("contour:drag", { bubbles: true, composed: true, detail: { delta: key ? 1 : 0, key: key || "pointer", value: x + "," + y } }));
      };
      // R34-168: edit/delete emit a single annotation-action event.
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!t || !this.contains(t)) return;
        const action = t.hasAttribute("data-annotation-edit") ? "edit" : t.hasAttribute("data-annotation-delete") ? "delete" : null;
        if (!action) return;
        e.stopPropagation();
        this.dispatchEvent(new CustomEvent("contour:annotation-action", { bubbles: true, composed: true, detail: { action, kind: this.dataset.kind || "pin", label: this.getAttribute("label") || "" } }));
      });
      let drag = null;
      this.addEventListener("pointerdown", (e) => {
        if (this.hasAttribute("locked")) return; // R34-168: locked annotations do not drag.
        if (e.button !== undefined && e.button !== 0) return;
        const parent = this.offsetParent || this.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        drag = { px: e.clientX, py: e.clientY, x: pct(this.getAttribute("x"), 50), y: pct(this.getAttribute("y"), 50), w: rect.width || 1, h: rect.height || 1 };
        try { this.setPointerCapture(e.pointerId); } catch (err) {}
        try { this.focus(); } catch (err) {}
        e.preventDefault();
      });
      this.addEventListener("pointermove", (e) => {
        if (!drag) return;
        const x = Math.round((drag.x + ((e.clientX - drag.px) / drag.w) * 100) * 10) / 10;
        const y = Math.round((drag.y + ((e.clientY - drag.py) / drag.h) * 100) * 10) / 10;
        write(Math.min(100, Math.max(0, x)), Math.min(100, Math.max(0, y)));
      });
      const endDrag = () => {
        if (!drag) return;
        drag = null;
        this.dispatchEvent(new CustomEvent("contour:dragend", { bubbles: true, composed: true, detail: { value: (this.getAttribute("x") || "") + "," + (this.getAttribute("y") || "") } }));
      };
      this.addEventListener("pointerup", endDrag);
      this.addEventListener("pointercancel", endDrag);
      this.addEventListener("keydown", (e) => {
        const step = e.shiftKey ? 10 : 1;
        let dx = 0, dy = 0;
        if (e.key === "ArrowLeft") dx = -step;
        else if (e.key === "ArrowRight") dx = step;
        else if (e.key === "ArrowUp") dy = -step;
        else if (e.key === "ArrowDown") dy = step;
        else return;
        e.preventDefault();
        const x = Math.min(100, Math.max(0, pct(this.getAttribute("x"), 50) + dx));
        const y = Math.min(100, Math.max(0, pct(this.getAttribute("y"), 50) + dy));
        write(x, y, e.key);
        this.dispatchEvent(new CustomEvent("contour:dragend", { bubbles: true, composed: true, detail: { value: x + "," + y } }));
      });
    }
  }
  define("contour-annotation", ContourAnnotation);
  // Annotation list surface (P18): manages a set of pins (add/remove/select) so hosts need not hand-roll list management. Items JSON: [{label,x,y,kind,locked}]; emits contour:annotation-action {action:add|remove|select,...} and contour:select.
  class ContourAnnotationList extends ContourBase {
    static get observed() { return ["items", "label", "selected"]; }
    static get properties() { return { items: { attribute: "items" }, label: { attribute: "label" }, selected: { attribute: "selected" } }; }
    render() {
      this.classList.add("c-annotation-list");
      if (!this.hasAttribute("role")) this.setAttribute("role", "list");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "annotations", "Annotations"));
      const authored = Array.from(this.querySelectorAll(":scope > contour-annotation"));
      let items = [];
      if (authored.length) {
        items = authored.map((el) => ({ label: el.getAttribute("label") || "", x: el.getAttribute("x") || "", y: el.getAttribute("y") || "", kind: el.getAttribute("kind") || "pin", locked: el.hasAttribute("locked") }));
      } else {
        const raw = this._annotationItemsOverride !== undefined ? JSON.stringify(this._annotationItemsOverride) : this.getAttribute("items");
        if (raw) { try { const v = JSON.parse(raw); if (Array.isArray(v)) items = v; } catch (e) { warnBadJson(this, "items", e); } }
        Array.from(this.querySelectorAll(":scope > .c-annotation-list__item")).forEach((n) => n.remove());
        const sel = this._annotationSelected !== undefined ? this._annotationSelected : this.getAttribute("selected");
        items.forEach((it, i) => {
          const row = document.createElement("div");
          row.className = "c-annotation-list__item";
          row.setAttribute("role", "listitem");
          row.dataset.index = String(i);
          row.dataset.label = String(it.label || "");
          if (sel !== null && String(it.label || i) === sel) row.classList.add("is-selected");
          const lbl = document.createElement("span"); lbl.className = "c-annotation-list__label"; lbl.textContent = String(it.label || "");
          const selBtn = document.createElement("button"); selBtn.type = "button"; selBtn.className = "c-btn c-btn--sm c-btn--ghost"; selBtn.textContent = labelText(this, "select", "Select"); selBtn.dataset.action = "select";
          const delBtn = document.createElement("button"); delBtn.type = "button"; delBtn.className = "c-btn c-btn--sm c-btn--ghost"; delBtn.textContent = labelText(this, "delete", "Delete"); delBtn.dataset.action = "remove";
          row.appendChild(lbl); row.appendChild(selBtn); row.appendChild(delBtn);
          this.appendChild(row);
        });
      }
      this._annotationItems = items;
    }
    add(item) {
      const items = [...(this._annotationItems || []), item];
      this._annotationItemsOverride = items; this.requestRender();
      this.dispatchEvent(new CustomEvent("contour:annotation-action", { bubbles: true, composed: true, detail: { action: "add", label: String(item.label || ""), kind: String(item.kind || "pin") } }));
    }
    removeAt(index) {
      const items = [...(this._annotationItems || [])];
      const gone = items.splice(index, 1)[0];
      this._annotationItemsOverride = items; this.requestRender();
      this.dispatchEvent(new CustomEvent("contour:annotation-action", { bubbles: true, composed: true, detail: { action: "remove", label: String(gone && gone.label || ""), kind: String(gone && gone.kind || "pin") } }));
    }
    enhance() {
      if (this._wiredAnnotationList) return;
      this._wiredAnnotationList = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("button[data-action]") : null;
        if (!btn || !this.contains(btn)) return;
        const row = btn.closest(".c-annotation-list__item");
        const index = row ? Number(row.dataset.index) : -1;
        const label = row ? (row.dataset.label || "") : "";
        if (btn.dataset.action === "remove") { this.removeAt(index); return; }
        if (btn.dataset.action === "select") {
          this._annotationSelected = label || String(index); this.requestRender();
          this.dispatchEvent(new CustomEvent("contour:annotation-action", { bubbles: true, composed: true, detail: { action: "select", label, kind: "pin" } }));
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index, label, key: label } }));
        }
      });
    }
  }
  define("contour-annotation-list", ContourAnnotationList);

/**
 * Style Switcher: a toggle-button group over map/styles. Attributes: `items`
 * (JSON) or authored `.c-style-switcher__option` buttons, and `value`.
 * Selecting an option writes `value` back — the pressed/active state is the
 * attribute's projection, not a one-shot render — and emits `contour:change`
 * (R20 T-12). Arrow keys rove one tab stop; Enter/Space select.
 */
class ContourStyleSwitcher extends ContourBase {
    static get observed() { return ["items", "value"]; }
    static get properties() { return { items: { attribute: "items" }, value: { attribute: "value" } }; }
    render() {
      this.classList.add("c-style-switcher");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "style-switcher", "Style switcher"));
      const items = this.getAttribute("items");
      const value = this.getAttribute("value");
      // Authored options win over JSON attribute (dropdown contract); they used to be destroyed on every render.
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-style-switcher__option"));
      if (items && !authored.length) {
        Array.from(this.querySelectorAll(".c-style-switcher__option")).forEach((n) => n.remove());
        try {
          const parsed = JSON.parse(items);
          parsed.forEach((it) => {
            const name = typeof it === "string" ? it : (it.name || it.label || "");
            const btn = document.createElement("button");
            btn.className = "c-style-switcher__option c-btn c-btn--sm";
            btn.type = "button";
            btn.textContent = name;
            btn.dataset.value = name;
            this.appendChild(btn);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
      // Project the value onto every option, authored or generated, and keep
      // one tab stop: the active option (or the first).
      const opts = Array.from(this.querySelectorAll(".c-style-switcher__option"));
      let active = null;
      opts.forEach((btn) => {
        const v = btn.dataset.value != null ? btn.dataset.value : btn.textContent.trim();
        const on = v === value;
        btn.classList.toggle("c-style-switcher__option--active", on);
        btn.setAttribute("aria-pressed", String(on));
        btn.tabIndex = -1;
        if (on && !active) active = btn;
      });
      (active || opts[0])?.setAttribute("tabindex", "0");
    }
    enhance() {
      if (this._wiredStyleSwitcher) return;
      this._wiredStyleSwitcher = true;
      const select = (btn) => {
        const v = btn.dataset.value != null ? btn.dataset.value : btn.textContent.trim();
        // Writeback re-renders pressed state; event carries same value attribute now holds.
        this.setAttribute("value", v);
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: v } }));
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-style-switcher__option") : null;
        if (btn && this.contains(btn)) select(btn);
      });
      this.addEventListener("keydown", (e) => {
        const opts = Array.from(this.querySelectorAll(".c-style-switcher__option"));
        navKey(e, opts, { onKey: (k) => { if (k === "Enter" || k === " ") { const btn = document.activeElement; if (btn && btn.classList.contains("c-style-switcher__option")) select(btn); } } });
      });
    }
  }
  define("contour-style-switcher", ContourStyleSwitcher);

/**
 * Style Panel: web component wrapper.
 * Attributes: `title`, `layers`, `layer`, `single`, `classification`, `palette`, `breaks`, `opacity`, `n`, `colors`, `property`.
 */
class ContourStylePanel extends ContourBase {
    static get observed() { return ["title", "layers", "layer", "single", "classification", "palette", "breaks", "opacity", "n", "colors", "property", "pitch", "terrain"]; }
    static get properties() { return { title: { attribute: "title" }, layers: { attribute: "layers" }, classification: { attribute: "classification" }, palette: { attribute: "palette" }, breaks: { attribute: "breaks" }, opacity: { attribute: "opacity" }, pitch: { attribute: "pitch" }, terrain: { attribute: "terrain", type: Boolean } }; }
    render() {
      this.classList.add("c-style-panel");
      // Authored defaults captured once; Revert restores these, not last rendered state.
      if (!this._stylePanelDefault) {
        this._stylePanelDefault = {};
        for (const a of ["property", "classification", "palette", "breaks", "opacity", "n", "colors"]) this._stylePanelDefault[a] = this.getAttribute(a);
      }
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "style-panel", "Style panel"));
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-style-panel__title", () => { const el = document.createElement("div"); el.className = "c-style-panel__title"; return el; });
        t.textContent = title;
      }
       const singleMode = this.hasAttribute("single") || !!this.getAttribute("layer");
       if (singleMode) {
         const body = this.ensure(".c-style-panel__body", () => { const el = document.createElement("div"); el.className = "c-style-panel__body"; return el; });
         setHTML(body, "");
         // Unique ids: old code used global "property"/"policy"/"palette"/"n" — duplicate ids broke label[for].
         const uid = contourId("style-panel");
         const propId = uid + "-property";
         const policyId = uid + "-policy";
         const paletteId = uid + "-palette";
         const nId = uid + "-n";
         // property field
         const propLabel = document.createElement("label"); propLabel.textContent = labelText(this, "colour-field", "Colour field"); propLabel.setAttribute("for", propId); body.appendChild(propLabel);
         const propIn = document.createElement("input"); propIn.type = "text"; propIn.id = propId; propIn.className = "c-style-panel__property c-input"; propIn.setAttribute("aria-label", labelText(this, "colour-field", "Colour field"));
         const pv = this.getAttribute("property"); if (pv) propIn.value = pv;
         body.appendChild(propIn);
         // classification method selector (policy)
         const clsLabel = document.createElement("label"); clsLabel.textContent = labelText(this, "classification", "Classification"); clsLabel.setAttribute("for", policyId); body.appendChild(clsLabel);
         const clsSel = document.createElement("select"); clsSel.id = policyId; clsSel.className = "c-style-panel__classification c-input"; clsSel.setAttribute("aria-label", labelText(this, "classification-method", "Classification method"));
         ["equal","quantile","jenks","ckmeans","head-tail","logarithmic","bins","standard-deviation","symmetrical","categorical","manual"].forEach((m) => { const o = document.createElement("option"); o.value = m; o.textContent = m; clsSel.appendChild(o); });
         const cls = this.getAttribute("classification"); if (cls) clsSel.value = cls;
         clsSel.title = (clsSel.options[clsSel.selectedIndex] && clsSel.options[clsSel.selectedIndex].textContent) || "";
         body.appendChild(clsSel);
         // palette picker
         const palLabel = document.createElement("label"); palLabel.textContent = labelText(this, "palette", "Palette"); palLabel.setAttribute("for", paletteId); body.appendChild(palLabel);
         const pal = document.createElement("input"); pal.type = "text"; pal.id = paletteId; pal.className = "c-style-panel__palette c-input"; pal.placeholder = labelText(this, "palette", "Palette"); pal.setAttribute("aria-label", labelText(this, "palette", "Palette"));
         const palv = this.getAttribute("palette"); if (palv) pal.value = palv;
         // Palette picker: datalist of known ids (matplotlib/colorbrewer/crameri/carto/nicopal families); free text still allowed for host-registered ids, validated on Apply.
         const palListId = paletteId + "-list";
         pal.setAttribute("list", palListId);
         const palList = document.createElement("datalist"); palList.id = palListId;
         ["matplotlib.viridis","matplotlib.plasma","matplotlib.inferno","matplotlib.magma","matplotlib.cividis","matplotlib.turbo","colorbrewer.YlGn","colorbrewer.YlGnBu","colorbrewer.GnBu","colorbrewer.BuGn","colorbrewer.PuBuGn","colorbrewer.PuBu","colorbrewer.BuPu","colorbrewer.RdPu","colorbrewer.PuRd","colorbrewer.OrRd","colorbrewer.YlOrRd","colorbrewer.YlOrBr","colorbrewer.Purples","colorbrewer.Blues","colorbrewer.Greens","colorbrewer.Oranges","colorbrewer.Reds","colorbrewer.Greys","colorbrewer.PuOr","colorbrewer.BrBG","colorbrewer.PRGn","colorbrewer.PiYG","colorbrewer.RdBu","colorbrewer.RdGy","colorbrewer.RdYlBu","colorbrewer.Spectral","colorbrewer.RdYlGn","crameri.batlow","crameri.batlowK","crameri.batlowW","crameri.berlin","crameri.bilbao","crameri.acton","crameri.bam","crameri.bamako","carto.Burg","carto.BurgYl","carto.RedOr","carto.OrYel","carto.Peach","carto.PinkYl","carto.Mint","carto.BluGrn","carto.Teal","carto.Sunset","nicopal.Lithium","nicopal.Sodium","nicopal.Oxygen","nicopal.Carbon","nicopal.Iron","nicopal.Sulfur"].forEach((id) => { const o = document.createElement("option"); o.value = id; palList.appendChild(o); });
         body.appendChild(pal); body.appendChild(palList);
         // n (class count)
         const nLabel = document.createElement("label"); nLabel.textContent = labelText(this, "classes", "Classes"); nLabel.setAttribute("for", nId); body.appendChild(nLabel);
         const nIn = document.createElement("input"); nIn.type = "number"; nIn.id = nId; nIn.className = "c-style-panel__n c-input"; nIn.min = "2"; nIn.max = "12"; nIn.setAttribute("aria-label", labelText(this, "class-count", "Class count"));
         const nv = this.getAttribute("n"); if (nv) nIn.value = nv; else nIn.value = "5";
         body.appendChild(nIn);
         // opacity slider
          const op = document.createElement("input"); op.type = "range"; op.className = "c-style-panel__opacity"; op.setAttribute("aria-label", labelText(this, "opacity", "Opacity")); op.min = "0"; op.max = "100";
          const ov = this.getAttribute("opacity"); op.value = ov != null ? ov : "100";
          body.appendChild(op);
          // R37-030: pitch + terrain camera controls. Gated by the nearest
          // contour-map-area's negotiated capabilities (R37-089): hidden when
          // there is no host map-area, no engine attached, or the capability is
          // false. Values drive the engine (setPitch/setTerrain) and report
          // contour:map-control {control, value}.
          const hostMap = this.closest("contour-map-area");
          const caps = hostMap ? hostMap.getCapabilities() : {};
          const mapEngine = hostMap ? hostMap.map : null;
          const hasPitch = Boolean(mapEngine && caps.pitch);
          const hasTerrain = Boolean(mapEngine && caps.terrain);
          if (hasPitch) {
            const pl = document.createElement("label"); pl.textContent = labelText(this, "pitch", "Pitch"); body.appendChild(pl);
            const pi = document.createElement("input"); pi.type = "range"; pi.className = "c-style-panel__pitch"; pi.min = "0"; pi.max = "60"; pi.value = this.getAttribute("pitch") || "0"; pi.setAttribute("aria-label", labelText(this, "pitch", "Pitch")); body.appendChild(pi);
          }
          if (hasTerrain) {
            const tl = document.createElement("label"); tl.textContent = labelText(this, "terrain", "Terrain"); body.appendChild(tl);
            const tb = document.createElement("button"); tb.type = "button"; tb.className = "c-style-panel__terrain"; tb.setAttribute("aria-pressed", this.hasAttribute("terrain") ? "true" : "false"); tb.setAttribute("aria-label", labelText(this, "terrain", "Terrain")); tb.textContent = "Terrain"; body.appendChild(tb);
          }
          // breaks as .break elements per class
         const breaksAttr = this.getAttribute("breaks");
         let breaksArr = null;
         if (breaksAttr) { try { breaksArr = JSON.parse(breaksAttr); } catch (e) { breaksArr = breaksAttr.split(",").map((s) => s.trim()); } }
         if (Array.isArray(breaksArr) && breaksArr.length) {
           const breaksWrap = document.createElement("div"); breaksWrap.className = "c-style-panel__breaks";
           breaksArr.forEach((b, i) => {
             const br = document.createElement("div"); br.className = "break";
             const span = document.createElement("span"); span.textContent = String(b); br.appendChild(span);
             const inp = document.createElement("input"); inp.type = "number"; inp.className = "c-style-panel__breaks c-input"; inp.setAttribute("aria-label", labelText(this, "class-lower-bound", "Class lower bound")); inp.value = String(b);
             br.appendChild(inp);
             breaksWrap.appendChild(br);
           });
           body.appendChild(breaksWrap);
         }
         // color swatches
         const colorsAttr = this.getAttribute("colors");
         let colors = null;
         if (colorsAttr) { try { colors = JSON.parse(colorsAttr); } catch (e) { colors = colorsAttr.split(",").map((s) => s.trim()); } }
         if (Array.isArray(colors)) {
           const list = document.createElement("div"); list.className = "c-style-panel__colors";
           colors.forEach((c, i) => {
             const sw = document.createElement("input"); sw.type = "color"; sw.className = "c-style-panel__color c-input"; sw.setAttribute("aria-label", labelText(this, "colour-for-class", "Colour for class") + " " + (i + 1));
             sw.value = c;
             // data-edited marked by delegated input handler in enhance() — per-node listener dies with render.
             list.appendChild(sw);
           });
           body.appendChild(list);
         }
         // Apply/Revert buttons
         const actions = document.createElement("div"); actions.className = "c-style-panel__actions c-btn-group";
         const applyBtn = document.createElement("button"); applyBtn.type = "button"; applyBtn.className = "c-btn c-btn--primary"; applyBtn.textContent = labelText(this, "apply", "Apply"); applyBtn.dataset.action = "apply";
         const revertBtn = document.createElement("button"); revertBtn.type = "button"; revertBtn.className = "c-btn"; revertBtn.textContent = labelText(this, "revert", "Revert"); revertBtn.dataset.action = "revert";
         actions.appendChild(applyBtn); actions.appendChild(revertBtn);
         body.appendChild(actions);
         return;
       }
       const layers = this.getAttribute("layers");
      const body = this.ensure(".c-style-panel__body", () => { const el = document.createElement("div"); el.className = "c-style-panel__body"; return el; });
      // Slotted content: authored .c-style-panel__row children take precedence over JSON `layers`.
      const authoredRows = Array.from(this.querySelectorAll(":scope > .c-style-panel__row"));
      let parsed = null;
      if (authoredRows.length) {
        parsed = authoredRows.map((row) => ({
          name: row.querySelector(".c-style-panel__name")?.textContent || "",
          color: row.querySelector(".c-style-panel__color")?.value,
          classification: row.querySelector(".c-style-panel__classification")?.value,
          palette: row.querySelector(".c-style-panel__palette")?.value,
          breaks: row.querySelector(".c-style-panel__breaks")?.value,
          opacity: row.querySelector(".c-style-panel__opacity")?.value,
        }));
        authoredRows.forEach((row) => row.remove());
      } else if (layers) {
        try {
          parsed = JSON.parse(layers);
        } catch (e) { warnBadJson(this, "layers", e); parsed = null; }
      }
      if (parsed) {
        setHTML(body, "");
        parsed.forEach((l) => {
            const row = document.createElement("div");
            row.className = "c-style-panel__row";
            const name = document.createElement("span");
            name.className = "c-style-panel__name";
            name.textContent = typeof l === "string" ? l : (l.name || l.label || "");
            row.appendChild(name);
            const input = document.createElement("input");
            input.type = "color";
            input.className = "c-style-panel__color";
            input.setAttribute("aria-label", labelText(this, "colour-for", "Colour for") + " " + (typeof l === "string" ? l : (l.name || l.label || labelText(this, "layer", "layer"))));
            if (typeof l === "object" && l.color) input.value = l.color;
            row.appendChild(input);
            // classification method selector
            const clsSel = document.createElement("select");
            clsSel.className = "c-style-panel__classification";
            clsSel.setAttribute("aria-label", labelText(this, "classification-method", "Classification method"));
            ["equal","quantile","jenks","ckmeans","head-tail","logarithmic","bins","standard-deviation","symmetrical","categorical","manual"].forEach((m) => { const o = document.createElement("option"); o.value = m; o.textContent = m; clsSel.appendChild(o); });
            if (typeof l === "object" && l.classification) clsSel.value = l.classification;
            row.appendChild(clsSel);
            // palette picker
            const pal = document.createElement("input");
            pal.type = "text";
            pal.className = "c-style-panel__palette";
            pal.setAttribute("aria-label", labelText(this, "palette", "Palette"));
            pal.placeholder = "palette";
            if (typeof l === "object" && l.palette) pal.value = l.palette;
            row.appendChild(pal);
            // breaks editor
            const breaks = document.createElement("input");
            breaks.type = "text";
            breaks.className = "c-style-panel__breaks";
            breaks.placeholder = "breaks";
            breaks.setAttribute("aria-label", labelText(this, "class-breaks", "Class breaks"));
            if (typeof l === "object" && l.breaks) breaks.value = (Array.isArray(l.breaks) ? l.breaks.join(",") : l.breaks);
            row.appendChild(breaks);
            // opacity control
            const op = document.createElement("input");
            op.type = "range";
            op.className = "c-style-panel__opacity";
            op.setAttribute("aria-label", labelText(this, "opacity", "Opacity"));
            op.min = "0"; op.max = "100";
            op.value = (typeof l === "object" && l.opacity != null) ? l.opacity : "100";
            row.appendChild(op);
            body.appendChild(row);
          });
      }
    }
    enhance() {
      if (this._wiredStylePanel) return;
      this._wiredStylePanel = true;
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (!t || !this.contains(t)) return;
        const row = t.closest(".c-style-panel__row");
        const name = row ? (row.querySelector(".c-style-panel__name")?.textContent || "") : "";
        if (t.classList.contains("c-style-panel__color")) {
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: t.value, layer: name, property: "color" }, bubbles: true, composed: true }));
        } else if (t.classList.contains("c-style-panel__classification")) {
          this.dispatchEvent(new CustomEvent("contour:break-change", { detail: { value: t.value, layer: name }, bubbles: true, composed: true }));
        } else if (t.classList.contains("c-style-panel__opacity")) {
          const layerId = name ? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : "";
          this.dispatchEvent(new CustomEvent("contour:layer-opacity", { detail: { layerId, name, opacity: Number(t.value) }, bubbles: true, composed: true }));
        } else if (t.classList.contains("c-style-panel__property")) {
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: t.value, layer: name, property: "property" }, bubbles: true, composed: true }));
        } else if (t.classList.contains("c-style-panel__n")) {
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: Number(t.value), layer: name, property: "n" }, bubbles: true, composed: true }));
        }
      });
      this.addEventListener("input", (e) => {
        const t = e.target;
        if (!t || !this.contains(t)) return;
        if (t.classList.contains("c-style-panel__color")) t.setAttribute("data-edited", "true");
        if (t.classList.contains("c-style-panel__palette") || t.classList.contains("c-style-panel__breaks")) {
          const row = t.closest(".c-style-panel__row");
          const name = row ? (row.querySelector(".c-style-panel__name")?.textContent || "") : "";
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: t.value, layer: name, property: t.classList.contains("c-style-panel__palette") ? "palette" : "breaks" }, bubbles: true, composed: true }));
        }
      });
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!t || !this.contains(t)) return;
        // Match action, not English label: localized panel went inert comparing textContent to "Apply".
        if (t.dataset.action === "apply") {
          // Carry current control values, not just { applied: true }: consumer needs to know what was applied.
          const body = this.querySelector(".c-style-panel__body");
          const payload = { applied: true };
          if (body) {
            const prop = body.querySelector(".c-style-panel__property");
            const cls = body.querySelector(".c-style-panel__classification");
            const pal = body.querySelector(".c-style-panel__palette");
            const n = body.querySelector(".c-style-panel__n");
            const colorEls = Array.from(body.querySelectorAll(".c-style-panel__color"));
            const colors = colorEls.map((c) => c.value);
            const colorsEdited = colorEls.some((c) => c.hasAttribute("data-edited"));
            if (prop) payload.property = prop.value;
            if (cls) payload.classification = cls.value;
            if (pal) payload.palette = pal.value;
            if (n) payload.n = Number(n.value);
            // Untouched ramp is omitted (palette authority owns it); `edited` names which fields changed.
            payload.edited = { colors: colorsEdited };
            if (colors.length && colorsEdited) payload.colors = colors;
          }
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: payload, bubbles: true, composed: true }));
        } else if (t.dataset.action === "revert") {
          // Revert restores authored defaults; skip the base class value-restore (_contourResetting) and force __rerender__ since editing live controls leaves attributes unchanged.
          const def = this._stylePanelDefault || {};
          this._contourResetting = true;
          try {
            for (const a of ["property", "classification", "palette", "breaks", "opacity", "n", "colors"]) {
              if (def[a] === null || def[a] === undefined) this.removeAttribute(a);
              else this.setAttribute(a, def[a]);
            }
            this.attributeChangedCallback("__rerender__", null, "");
          } finally {
            this._contourResetting = false;
          }
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { applied: false }, bubbles: true, composed: true }));
        }
      });
      // R37-030: pitch slider drives the engine live and reports the control;
      // terrain toggle flips aria-pressed, drives setTerrain, and reports it.
      // Controls only exist in the DOM when the host map-area has the
      // capability (render()), so these handlers fire only when supported.
      this.listen(this, "input", (e) => {
        const t = e.target;
        if (!t || !t.classList || !t.classList.contains("c-style-panel__pitch")) return;
        const value = Number(t.value);
        const map = this.closest("contour-map-area")?.map;
        if (map && typeof map.setPitch === "function") map.setPitch(value);
        this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "pitch", value } }));
      });
      this.listen(this, "click", (e) => {
        const t = e.target && e.target.closest ? e.target.closest(".c-style-panel__terrain") : null;
        if (!t || !this.contains(t)) return;
        const pressed = t.getAttribute("aria-pressed") !== "true";
        t.setAttribute("aria-pressed", String(pressed));
        const map = this.closest("contour-map-area")?.map;
        if (map && typeof map.setTerrain === "function") map.setTerrain(pressed);
        this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "terrain", value: pressed } }));
      });
    }
  }
  define("contour-style-panel", ContourStylePanel);
/**
 * Popover: web component wrapper.
 * Attributes: `title`, `content`.
 *
 * Default content area (the light-DOM equivalent of a default `<slot>`): any
 * authored child nodes are moved into `.c-popover__body`, so a consumer can host
 * arbitrary markup — an infowindow's image, a form, a nested component — rather
 * than a single `content` string. The `content` attribute still fills the body
 * when the author supplies no children, and authored children win when both are
 * present. The base class unwraps `.c-popover__body` before dropping generated
 * nodes on re-render (see core.mjs), so authored children survive an attribute
 * change.
 */
class ContourPopover extends ContourBase {
    static get observed() { return ["title", "content", "anchor"]; }
    static get properties() { return { title: { attribute: "title" }, content: { attribute: "content" } }; }
    render() {
      this.classList.add("c-popover");
      if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "popover", "Popover"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("popover");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-popover__title", () => { const el = document.createElement("div"); el.className = "c-popover__title"; return el; });
        t.textContent = title;
      }
      // Collect author's child nodes (base class dropped generated title/body; this is authored light DOM). Whitespace-only text ignored.
      const authored = Array.from(this.childNodes).filter((n) => {
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-popover__title") || n.classList.contains("c-popover__body"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        return true;
      });
      const content = this.getAttribute("content");
      if (authored.length) {
        const body = this.ensure(".c-popover__body", () => { const el = document.createElement("div"); el.className = "c-popover__body"; return el; });
        for (const n of authored) body.appendChild(n);
      } else if (content) {
        const body = this.ensure(".c-popover__body", () => { const el = document.createElement("div"); el.className = "c-popover__body"; return el; });
        body.textContent = content;
      }
      this._applyPopoverAnchor();
    }
    // Wire anchor like map-popup from render() so anchor attr changes after upgrade re-anchor. Idempotent: re-render re-applies names; new target releases old.
    _applyPopoverAnchor() {
      const anchorSel = this.getAttribute("anchor");
      const anchorEl = anchorSel ? (anchorSel.startsWith("#") ? document.getElementById(anchorSel.slice(1)) : document.querySelector(anchorSel)) : null;
      if (this._popoverAnchorEl && this._popoverAnchorEl !== anchorEl) {
        this._popoverAnchorEl.style.removeProperty("anchor-name");
        this._popoverAnchorEl.removeAttribute("aria-controls");
        this._popoverAnchorEl.removeAttribute("aria-expanded");
      }
      this._popoverAnchorEl = anchorEl || null;
      if (anchorEl) {
        const anchorName = "--popover-" + this.id;
        anchorEl.style.setProperty("anchor-name", anchorName);
        this.style.setProperty("position-anchor", anchorName);
        anchorEl.setAttribute("aria-controls", this.id);
        if (!this._popoverAnchorDispose) {
          this._popoverAnchorDispose = true;
          onDispose(this, () => {
            if (this._popoverAnchorEl) this._popoverAnchorEl.style.removeProperty("anchor-name");
            this._popoverAnchorDispose = false;
          });
        }
      } else {
        this.style.removeProperty("position-anchor");
      }
    }
    // Reflect popover open state on anchor trigger: announces control (aria-controls) and expansion (aria-expanded). No-op without anchor.
    _setPopoverTriggerExpanded(open) {
      const trg = this._popoverAnchorEl;
      if (!trg) return;
      trg.setAttribute("aria-controls", this.id);
      trg.setAttribute("aria-expanded", String(!!open));
    }
    enhance() {
      if (this._wiredPopover) return;
      this._wiredPopover = true;
      // R34-01: one canonical open/close mirror. Native light-dismiss, Escape,
      // a `popovertarget` trigger and an explicit `hidePopover()` all flip the
      // top layer without running the close button's handler, so the close
      // transition is owned here (beforetoggle, both states) and every path
      // funnels through the idempotent finalize* pair — exactly one
      // `contour:close`, one trigger-state release, one focus restore.
      let openState = false;
      const focusables = () => Array.from(this.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      const finalizeOpen = () => {
        if (openState) return;
        openState = true;
        this.classList.add("is-open");
        wcEmitOverlay(this, "contour:open", {});
        const f = focusables();
        if (f.length) { try { f[0].focus(); } catch (e) {} }
        else { try { this.focus(); } catch (e) {} }
        this._setPopoverTriggerExpanded(true);
      };
      const finalizeClose = () => {
        if (!openState) return;
        openState = false;
        // If focus is still inside the popover it is about to be hidden with the
        // top layer; return it to the anchor trigger (WCAG 2.4.3). Native
        // light-dismiss usually moved focus already, in which case this is a
        // no-op and never steals focus from elsewhere.
        const restore = this.contains(document.activeElement) ? this._popoverAnchorEl : null;
        this.classList.remove("is-open");
        wcEmitOverlay(this, "contour:close", {});
        this._setPopoverTriggerExpanded(false);
        if (restore && typeof restore.focus === "function") { try { restore.focus(); } catch (e) {} }
      };
      const close = () => {
        if (typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (e) {} }
        finalizeClose();
      };
      const keyHandler = (e) => {
        const open = openState || this.classList.contains("is-open") || this.matches(":popover-open");
        if (!open) return;
        if (e.key === "Escape") { e.preventDefault(); close(); return; }
        // Focus trap: keep Tab within the popover.
        if (e.key === "Tab") {
          const focusable = focusables();
          if (!focusable.length) { e.preventDefault(); return; }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
      // Canonical open AND close both come from the native toggle transition, so
      // a close the component never initiated (Escape, light-dismiss, external
      // hidePopover) still releases is-open, the trigger and focus exactly once.
      this.addEventListener("beforetoggle", (e) => {
        if (e.newState === "open") finalizeOpen();
        else if (e.newState === "closed") finalizeClose();
      });
      // Anchor wiring in render() (_applyPopoverAnchor) so post-upgrade anchor change re-anchors — enhance() is one-shot.
      // Nested popover support: mark parent on nested open. Listen to contour:open and deprecated contour:show.
      const markParent = (e) => { if (e.target && e.target !== this && this.contains(e.target)) this.classList.add("is-parent"); };
      const unmarkParent = (e) => { if (e.target && e.target !== this) this.classList.remove("is-parent"); };
      this.addEventListener("contour:open", markParent);
      this.addEventListener("contour:show", markParent);
      this.addEventListener("contour:close", unmarkParent);
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-popover__close") : null;
        if (btn && this.contains(btn)) close();
      });
    }
  }
  define("contour-popover", ContourPopover);
/**
 * Hover Card: web component wrapper.
 * Attributes: `title`, `content`, `anchor`.
 *
 * Default content area (the light-DOM equivalent of a default `<slot>`): the
 * author's own child nodes are moved into `.c-hover-card__body`, so a hover card
 * can host an image, a table or a nested component rather than a single
 * `content` string. The `content` attribute still fills the body when the author
 * supplies no children; authored children win when both exist. The base class
 * unwraps `.c-hover-card__body` before dropping generated nodes on re-render (see
 * core.mjs), so authored children survive an attribute change.
 */
/**
 * Hover card: a popover card shown while its anchor is hovered or focused.
 *
 * Contract (U-17): `title` is the heading, `content` the body (authored children
 * win over `content`), `anchor` a selector for the trigger element. Open state:
 * the host gains `is-open` / `:popover-open` on pointer-enter or focus and
 * closes on pointer-leave, blur, or Escape. Focus moves into the card only when
 * it holds focusable content, and returns to the anchor on close.
 */
class ContourHoverCard extends ContourBase {
    static get observed() { return ["title", "content", "anchor"]; }
    static get properties() { return { title: { attribute: "title" }, content: { attribute: "content" }, anchor: { attribute: "anchor" } }; }
    render() {
      this.classList.add("c-hover-card");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "hover-card", "Hover card"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("hover-card");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-hover-card__title", () => { const el = document.createElement("div"); el.className = "c-hover-card__title"; return el; });
        t.textContent = title;
      }
      const authored = Array.from(this.childNodes).filter((n) => {
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-hover-card__title") || n.classList.contains("c-hover-card__body"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        return true;
      });
      const content = this.getAttribute("content");
      if (authored.length) {
        const c = this.ensure(".c-hover-card__body", () => { const el = document.createElement("div"); el.className = "c-hover-card__body"; return el; });
        for (const n of authored) c.appendChild(n);
      } else if (content) {
        const c = this.ensure(".c-hover-card__body", () => { const el = document.createElement("div"); el.className = "c-hover-card__body"; return el; });
        c.textContent = content;
      }
      // Role fit: interactive content inside a tooltip is unreachable for some
      // screen readers; use dialog when the card contains focusable controls.
      if (!this.hasAttribute("role")) {
        const hasInteractive = !!this.querySelector("a[href], button, input, select, textarea");
        this.setAttribute("role", hasInteractive ? "dialog" : "tooltip");
      }
      if (typeof this._wireHoverAnchor === "function") this._wireHoverAnchor();
    }
    enhance() {
      if (this._wiredHoverCard) return;
      this._wiredHoverCard = true;
      let showTimer = null;
      let hideTimer = null;
      const hasPopover = typeof this.showPopover === "function";
      const cancelTimers = () => {
        if (showTimer) { clearTimeout(showTimer); showTimer = null; }
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      };
      const show = (trigger) => {
        cancelTimers();
        if (hasPopover) {
          try { this.showPopover(trigger ? { source: trigger } : undefined); }
          catch (e) { try { this.showPopover(); } catch (e2) {} }
        } else this.classList.add("is-open");
        this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
      };
      const hide = () => {
        cancelTimers();
        if (hasPopover) { try { this.hidePopover(); } catch (e) {} }
        else this.classList.remove("is-open");
        this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
      };
      const scheduleHide = () => {
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(hide, 300);
      };
      // R34-15: open state is readable for the explicit touch/pen tap toggle.
      const isOpen = () => (hasPopover ? this.matches(":popover-open") : this.classList.contains("is-open"));
      // WCAG 1.4.13: hoverable — moving the pointer onto the card keeps it open.
      this.addEventListener("mouseenter", cancelTimers);
      this.addEventListener("mouseleave", scheduleHide);
      this.addEventListener("focusin", cancelTimers);
      this.addEventListener("focusout", (e) => {
        if (!this.contains(e.relatedTarget)) scheduleHide();
      });
      this._wireHoverAnchor = () => {
        const anchorSel = this.getAttribute("anchor") || "";
        if (this._hoverAnchorSel === anchorSel && this._hoverAnchorCleanup) return;
        if (this._hoverAnchorCleanup) { this._hoverAnchorCleanup(); this._hoverAnchorCleanup = null; }
        this._hoverAnchorSel = anchorSel;
        if (!anchorSel) return;
        const trigger = anchorSel.startsWith("#") ? document.getElementById(anchorSel.slice(1)) : document.querySelector(anchorSel);
        if (!trigger) return;
        trigger.setAttribute("popovertarget", this.id);
        trigger.setAttribute("aria-describedby", this.id);
        const anchorName = "--hover-card-" + this.id;
        trigger.style.setProperty("anchor-name", anchorName);
        this.style.setProperty("position-anchor", anchorName);
        const onEnter = () => { cancelTimers(); showTimer = setTimeout(() => show(trigger), 300); };
        const onLeave = () => { scheduleHide(); };
        const onFocus = () => show(trigger);
        const onBlur = () => { scheduleHide(); };
        // R34-15: mouse hover and keyboard focus are the hover/focus paths above;
        // a touch or pen tap is its own path — it toggles the card explicitly
        // (there is no hover on a coarse pointer). A mouse click is swallowed so
        // it does not immediately close a card the hover already opened.
        let lastPointerType = "mouse";
        const onPointerDown = (e) => { lastPointerType = e.pointerType || "mouse"; };
        const onClick = (e) => {
          if (e && e.preventDefault) e.preventDefault();
          if (lastPointerType === "touch" || lastPointerType === "pen") {
            if (isOpen()) hide(); else show(trigger);
          }
        };
        trigger.addEventListener("pointerdown", onPointerDown);
        trigger.addEventListener("mouseenter", onEnter);
        trigger.addEventListener("mouseleave", onLeave);
        trigger.addEventListener("focus", onFocus);
        trigger.addEventListener("blur", onBlur);
        trigger.addEventListener("click", onClick);
        this._hoverAnchorCleanup = () => {
          trigger.removeEventListener("pointerdown", onPointerDown);
          trigger.removeEventListener("mouseenter", onEnter);
          trigger.removeEventListener("mouseleave", onLeave);
          trigger.removeEventListener("focus", onFocus);
          trigger.removeEventListener("blur", onBlur);
          trigger.removeEventListener("click", onClick);
          trigger.style.removeProperty("anchor-name");
          if (trigger.getAttribute("aria-describedby") === this.id) trigger.removeAttribute("aria-describedby");
        };
      };
      this._wireHoverAnchor();
      const keyHandler = (e) => { if (e.key === "Escape" && (this.classList.contains("is-open") || this.matches(":popover-open"))) { e.preventDefault(); hide(); } };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => {
        cancelTimers();
        if (this._hoverAnchorCleanup) { this._hoverAnchorCleanup(); this._hoverAnchorCleanup = null; }
        this._hoverAnchorSel = null;
        document.removeEventListener("keydown", keyHandler);
      });
    }
  }
  define("contour-hover-card", ContourHoverCard);

/**
 * Context Menu: web component wrapper.
 * Attributes: `items`.
 */
/**
 * Context menu: a native popover menu opened at a pointer position.
 *
 * Contract (U-17): `items` is a JSON array of labels or `{ label }` objects;
 * `trigger` is a selector for the element whose right-click (the `contextmenu`
 * event) opens the menu — a right-click anywhere else is left to the platform.
 * Open state: the host gains `is-open` / `:popover-open`, is positioned
 * `fixed` at the pointer (clamped to the viewport), and focuses the first
 * enabled item. `contour:select` fires with `{ label }` on item activation;
 * Escape closes and returns focus to the opener (`document.activeElement` at
 * open time). Without `trigger`, right-click the host element itself to open.
 */
class ContourContextMenu extends ContourBase {
    static get observed() { return ["items", "trigger", "label"]; }
    static get properties() { return { items: { attribute: "items" }, trigger: { attribute: "trigger" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-context-menu");
      if (!this.hasAttribute("role")) this.setAttribute("role", "menu");
      // Label door (gap 5): `label` is the aria-label source when no explicit aria-label is authored.
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "context-menu", "Context menu"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("context-menu");
      const items = this.getAttribute("items");
      if (items) {
        try {
          const parsed = JSON.parse(items);
          Array.from(this.querySelectorAll("[data-contour-generated='1']")).forEach((n) => n.remove());
          parsed.forEach((it) => {
            const btn = document.createElement("button");
            btn.className = "c-menu__item";
            btn.type = "button";
            btn.setAttribute("role", "menuitem");
            btn.dataset.contourGenerated = "1";
            btn.textContent = typeof it === "string" ? it : (it.label || it.title || "");
            this.appendChild(btn);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
    }
    enhance() {
      if (this._wiredContextMenu) return;
      this._wiredContextMenu = true;
      const closeMenu = (restoreFocus) => {
        if (typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (err) {} }
        this.classList.remove("is-open");
        if (restoreFocus && this._ctxOpener && this._ctxOpener.isConnected && typeof this._ctxOpener.focus === "function") {
          try { this._ctxOpener.focus(); } catch (err) {}
        }
        this._ctxOpener = null;
      };
      const openAt = (x, y) => {
        this._ctxOpener = document.activeElement;
        if (typeof this.showPopover === "function") { try { this.showPopover(); } catch (err) {} }
        else this.classList.add("is-open");
        if (Number.isFinite(x) && Number.isFinite(y)) {
          this.style.position = "fixed";
          this.style.left = x + "px";
          this.style.top = y + "px";
          const rect = this.getBoundingClientRect();
          const vw = window.innerWidth || document.documentElement.clientWidth;
          const vh = window.innerHeight || document.documentElement.clientHeight;
          const cx = Math.max(8, Math.min(x, Math.max(8, vw - rect.width - 8)));
          const cy = Math.max(8, Math.min(y, Math.max(8, vh - rect.height - 8)));
          this.style.left = cx + "px";
          this.style.top = cy + "px";
        }
        const first = this.querySelector(".c-menu__item:not([disabled])");
        if (first && typeof first.focus === "function") {
          try { first.focus(); } catch (err) {}
        }
      };
      // A context menu is opened by its trigger, not by a right-click on the
      // menu itself (which is empty until opened). `trigger` names the element.
      const triggerSel = this.getAttribute("trigger");
      if (triggerSel) {
        const trigger = document.querySelector(triggerSel);
        if (trigger) {
          if (!trigger.hasAttribute("aria-haspopup")) trigger.setAttribute("aria-haspopup", "menu");
          const onCtx = (e) => { e.preventDefault(); openAt(e.clientX, e.clientY); };
          trigger.addEventListener("contextmenu", onCtx);
          onDispose(this, () => trigger.removeEventListener("contextmenu", onCtx));
        }
      }
      this.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        openAt(e.clientX, e.clientY);
      });
      this.addEventListener("click", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-menu__item") : null;
        if (item && this.contains(item)) {
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { label: item.textContent.trim() } }));
          closeMenu(false);
        }
      });
      this.addEventListener("keydown", (e) => {
        const items = Array.from(this.querySelectorAll(".c-menu__item"));
        navKey(e, items, { wrap: true, onKey: () => { if (e.key === "Enter" || e.key === " ") document.activeElement.click(); } });
        if (e.key === "Escape") { e.preventDefault(); closeMenu(true); }
      });
    }
  }
  define("contour-context-menu", ContourContextMenu);

/**
 * Fab: web component wrapper.
 * Attributes: `label`, `icon`.
 */
class ContourFab extends ContourBase {
    static get observed() { return ["label", "icon"]; }
    static get properties() { return { label: { attribute: "label" }, icon: { attribute: "icon" } }; }
    render() {
      this.classList.add("c-fab");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      const label = this.getAttribute("label");
      if (label) this.setAttribute("aria-label", label);
      const icon = this.getAttribute("icon");
      if (icon && !this.querySelector("svg")) {
        // Render the icon through the sprite, not as text: an <svg><use> paints
        // the glyph; the old code wrote the icon name into the button.
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("viewBox", "0 0 24 24");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", icon.startsWith("#") ? icon : "#" + icon);
        svg.appendChild(use);
        this.appendChild(svg);
      }
    }
    enhance() {
      if (this._wiredFab) return;
      this._wiredFab = true;
      this.addEventListener("click", () => {
        this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true }));
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); }
      });
    }
  }
  define("contour-fab", ContourFab);
/**
 * Command Palette: web component wrapper.
 * Attributes: `open`, `items`.
 */
class ContourCommandPalette extends ContourBase {
    static get observed() { return ["open", "items", "query", "presentation"]; }
    static get properties() { return { open: { attribute: "open", type: Boolean }, items: { attribute: "items" }, query: { attribute: "query" }, presentation: { attribute: "presentation" } }; }
    // U-22: a controlled query (attribute) plus an optional custom filter
    // predicate for hosts that match by synonyms rather than label substring.
    // Keyboard ownership lives on the search field: ArrowUp/Down/Home/End move
    // the cursor, Enter executes the active option, Escape closes.
    get filter() { return this._cmdCustomFilter || null; }
    set filter(fn) {
      this._cmdCustomFilter = typeof fn === "function" ? fn : null;
      if (this._cmdFilter) this._cmdFilter(this._cmdQuery || "");
    }
    /** Programmatically execute the visible option at `index` (number) or `label`. */
    execute(index) {
      const vis = Array.from(this.querySelectorAll(".c-command-palette__item")).filter((it) => !it.hidden);
      const it = typeof index === "number" ? vis[index] : vis.find((n) => (n.dataset.label || n.textContent) === index);
      if (!it) return false;
      const detail = { index: Number(it.dataset.index), label: it.dataset.label || it.textContent };
      this.value = detail;
      this._remember(detail.label);
      this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail }));
      this.hide();
      return true;
    }
    attributeChangedCallback(name, oldValue, newValue) {
      super.attributeChangedCallback(name, oldValue, newValue);
      // The open attribute is a first-class input (R20 T-18): setting it opens
      // the palette, removing it closes. It used to be observed but ignored.
      if (name === "open" && this.isConnected && oldValue !== newValue) {
        if (newValue !== null) this.show(); else this.hide();
      }
    }
    _recentsKey() { return "contour-command-palette:" + (this.id || "default") + ":recents"; }
    _recents() {
      try { const r = JSON.parse(localStorage.getItem(this._recentsKey()) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { warnBadJson(this, "recents", e); return []; }
    }
    _remember(label) {
      try {
        const r = this._recents().filter((l) => l !== label);
        r.unshift(label);
        localStorage.setItem(this._recentsKey(), JSON.stringify(r.slice(0, 5)));
      } catch (e) { /* storage is best-effort */ }
    }
    _cmdRow(label, index, recent, meta) {
      const row = document.createElement("div");
      row.className = "c-command-palette__item";
      row.setAttribute("role", "option");
      row.id = this.id + "-opt-" + (recent ? "r" : "") + index;
      row.dataset.index = String(index);
      row.dataset.label = label;
      // U-40: render the item's metadata — description and shortcut — beside
      // the label; group headers are emitted separately by render().
      const name = document.createElement("span");
      name.className = "c-command-palette__label";
      name.textContent = label;
      row.appendChild(name);
      if (meta && typeof meta === "object") {
        if (meta.description) {
          const desc = document.createElement("span");
          desc.className = "c-command-palette__desc";
          desc.textContent = String(meta.description);
          row.appendChild(desc);
        }
        if (meta.shortcut) {
          const kbd = document.createElement("kbd");
          kbd.className = "c-command-palette__shortcut";
          kbd.textContent = String(meta.shortcut);
          row.appendChild(kbd);
        }
      }
      if (recent) row.dataset.recent = "true";
      return row;
    }
    render() {
      this.classList.add("c-command-palette");
      // U-43: inline presentation embeds the palette (no dialog role, no top
      // layer, no modal containment); popover remains the default.
      const cmdInline = (this.getAttribute("presentation") || "").toLowerCase() === "inline";
      this._cmdInline = cmdInline;
      if (cmdInline) {
        if (!this.hasAttribute("role") || this.getAttribute("role") === "dialog") this.setAttribute("role", "region");
        this.removeAttribute("aria-modal");
        this.removeAttribute("popover");
      } else {
        if (!this.hasAttribute("role") || this.getAttribute("role") === "region") this.setAttribute("role", "dialog");
        if (!this.hasAttribute("aria-modal")) this.setAttribute("aria-modal", "true");
        if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      }
      if (!this.hasAttribute("aria-label") && !this.hasAttribute("aria-labelledby")) {
        this.setAttribute("aria-label", labelText(this, "command-palette", "Command palette"));
      }
      if (!this.id) this.id = contourId("cmd-palette");
      // R24-38: use div.c-command__input > input.c-command__field structure
      // so the CSS border/bg/focus-ring applies.
      const inputWrap = this.ensure(".c-command__input", () => { const el = document.createElement("div"); el.className = "c-command__input"; return el; });
      const search = this.ensure(".c-command__field", () => { const el = document.createElement("input"); el.className = "c-command__field"; el.type = "search"; el.placeholder = labelText(this, "search", "Search…"); el.setAttribute("aria-label", labelText(this, "search-commands", "Search commands")); el.setAttribute("role", "combobox"); el.setAttribute("aria-autocomplete", "list"); el.setAttribute("aria-expanded", "false"); return el; });
      const isOpen = this.hasAttribute("open") || this.classList.contains("is-open") || (typeof this.matches === "function" && this.matches(":popover-open"));
      search.setAttribute("aria-expanded", String(isOpen));
      if (!inputWrap.contains(search)) inputWrap.appendChild(search);
      const list = this.ensure(".c-command-palette__list", () => { const el = document.createElement("div"); el.className = "c-command-palette__list"; el.setAttribute("role", "listbox"); return el; });
      if (!list.hasAttribute("aria-label") && !list.hasAttribute("aria-labelledby")) {
        list.setAttribute("aria-label", labelText(this, "commands", "Commands"));
      }
      if (!list.id) list.id = this.id + "-list";
      search.setAttribute("aria-controls", list.id);
      let parsed = [];
      const items = this.getAttribute("items");
      if (items) { try { parsed = JSON.parse(items); } catch (e) { warnBadJson(this, "items", e); } }
      if (!Array.isArray(parsed)) parsed = [];
      const labelOf = (it) => typeof it === "string" ? it : (it.label || it.title || "");
      setHTML(list, "");
      // Recents: the last committed labels, shown while the query is empty.
      const queryAttr = this.getAttribute("query");
      if (queryAttr != null) this._cmdQuery = queryAttr;
      const q = (this._cmdQuery || "").toLowerCase().trim();
      const recents = q ? [] : this._recents().filter((l) => parsed.some((it) => labelOf(it) === l));
      if (recents.length) {
        const g = document.createElement("div");
        g.className = "c-command-palette__group";
        g.setAttribute("role", "presentation");
        g.textContent = labelText(this, "recent", "Recent");
        list.appendChild(g);
        recents.forEach((label) => {
          const idx = parsed.findIndex((it) => labelOf(it) === label);
          list.appendChild(this._cmdRow(label, idx, true, parsed[idx]));
        });
      }
      // Group headers for items that carry {group}; presentation rows, not
      // options, so the cursor and the filter skip them.
      let lastGroup = null;
      parsed.forEach((it, i) => {
        const g = typeof it === "object" && it !== null ? (it.group || null) : null;
        if (g && g !== lastGroup) {
          const h = document.createElement("div");
          h.className = "c-command-palette__group";
          h.setAttribute("role", "presentation");
          h.textContent = g;
          list.appendChild(h);
          lastGroup = g;
        }
        list.appendChild(this._cmdRow(labelOf(it), i, false, it));
      });
      // The query survives re-render: the search node is rebuilt, the host
      // remembers what was typed and re-applies the filter.
      if (this._cmdQuery) search.value = this._cmdQuery;
      if (this._cmdFilter) this._cmdFilter(this._cmdQuery || "");
      else if (this._cmdSetActive) this._cmdSetActive(this._cmdCursor || 0);
    }
    show() {
      const inline = this._cmdInline === true || (this.getAttribute("presentation") || "").toLowerCase() === "inline";
      if (this.classList.contains("is-open") || this.matches(":popover-open")) {
        if (!this.hasAttribute("open")) this.setAttribute("open", "");
        return;
      }
      if (!inline && typeof this.showPopover === "function") { try { this.showPopover(); } catch (e) {} }
      this.classList.add("is-open");
      if (!inline) modalContain(this, true);
      const s = this.querySelector(".c-command__field");
      if (s) { s.setAttribute("aria-expanded", "true"); try { s.focus(); } catch (e) {} }
      if (!this.hasAttribute("open")) this.setAttribute("open", "");
    }
    hide() {
      const inline = this._cmdInline === true || (this.getAttribute("presentation") || "").toLowerCase() === "inline";
      const isOpen = this.classList.contains("is-open") || this.matches(":popover-open");
      if (!isOpen) { if (this.hasAttribute("open")) this.removeAttribute("open"); return; }
      if (!inline && typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (e) {} }
      this.classList.remove("is-open");
      if (!inline) modalContain(this, false);
      const s = this.querySelector(".c-command__field");
      if (s) s.setAttribute("aria-expanded", "false");
      if (this.hasAttribute("open")) this.removeAttribute("open");
    }
    toggle() { if (this.classList.contains("is-open") || this.matches(":popover-open")) this.hide(); else this.show(); }
    enhance() {
      // Rows are rebuilt on every render: re-apply the cursor before the
      // one-shot wiring guard.
      if (this._cmdSetActive) this._cmdSetActive(this._cmdCursor || 0);
      if (this._wiredCmdPalette) return;
      this._wiredCmdPalette = true;
      const search = () => this.querySelector(".c-command__field");
      const list = () => this.querySelector(".c-command-palette__list");
      const items = () => Array.from(this.querySelectorAll(".c-command-palette__item"));
      const visibleItems = () => items().filter((it) => !it.hidden);
      // A cursor, not the focus position: items are not focusable, so the cursor is the single source of truth for the active option.
      const setActive = (idx) => {
        const vis = visibleItems();
        if (!vis.length) { this._cmdCursor = 0; return; }
        this._cmdCursor = Math.max(0, Math.min(idx, vis.length - 1));
        vis.forEach((it, i) => it.classList.toggle("is-active", i === this._cmdCursor));
        const active = vis[this._cmdCursor];
        const s = search();
        if (s && active) s.setAttribute("aria-activedescendant", active.id);
        else if (s) s.removeAttribute("aria-activedescendant");
      };
      const filter = (q) => {
        const needle = (q || "").toLowerCase().trim();
        const custom = this._cmdCustomFilter;
        items().forEach((it) => {
          const raw = it.dataset.label || it.textContent || "";
          const label = raw.toLowerCase();
          const match = custom ? !!custom(raw, needle, it) : label.includes(needle);
          it.hidden = needle !== "" && !match;
        });
        // A group header stays only while it has a visible item before the
        // next header.
        Array.from(list().querySelectorAll(".c-command-palette__group")).forEach((g) => {
          let n = g.nextElementSibling, any = false;
          while (n && !n.classList.contains("c-command-palette__group")) {
            if (!n.hidden && n.classList.contains("c-command-palette__item")) any = true;
            n = n.nextElementSibling;
          }
          g.hidden = !any;
        });
        // No-results is a state, not an empty box.
        let empty = list().querySelector(".c-command-palette__empty");
        const anyVisible = items().some((it) => !it.hidden);
        if (!anyVisible) {
          if (!empty) { empty = document.createElement("div"); empty.className = "c-command-palette__empty"; empty.setAttribute("role", "status"); list().appendChild(empty); }
          empty.textContent = labelText(this, "no-matches", "No matches");
          empty.hidden = false;
        } else if (empty) empty.hidden = true;
        setActive(0);
      };
      const select = (it) => {
        if (!it) return;
        const detail = { index: Number(it.dataset.index), label: it.dataset.label || it.textContent };
        // The return value: the last committed command, readable without
        // listening for the event (R20 T-18).
        this.value = detail;
        this._remember(detail.label);
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail }));
        this.hide();
      };
      this._cmdSetActive = setActive;
      this._cmdFilter = filter;
      // Delegated on the host: the search node is rebuilt every render, so node-bound listeners would die.
      this.addEventListener("input", (e) => {
        const s = search();
        if (!s || e.target !== s) return;
        this._cmdQuery = s.value;
        filter(s.value);
        // U-22: the query is a controlled input — announce it so a host can
        // own the filter (and optionally set the `query` attribute back).
        this.dispatchEvent(new CustomEvent("contour:filter", { bubbles: true, composed: true, detail: { query: s.value } }));
      });
      this.addEventListener("keydown", (e) => {
        const s = search();
        if (!s || e.target !== s) return;
        const vis = visibleItems();
        if (e.key === "Escape") { e.preventDefault(); this.hide(); return; }
        if (!vis.length) return;
        if (e.key === "ArrowDown") { e.preventDefault(); setActive(this._cmdCursor + 1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setActive(this._cmdCursor - 1); }
        else if (e.key === "Home") { e.preventDefault(); setActive(0); }
        else if (e.key === "End") { e.preventDefault(); setActive(vis.length - 1); }
        else if (e.key === "Enter") { e.preventDefault(); select(vis[this._cmdCursor]); }
      });
      this.addEventListener("click", (e) => {
        const it = e.target && e.target.closest ? e.target.closest(".c-command-palette__item") : null;
        if (it && this.contains(it) && !it.hidden) select(it);
      });
      // focus return on close
      let lastFocus = null;
      this.addEventListener("beforetoggle", (e) => {
        if (e.newState === "open") {
          lastFocus = document.activeElement;
          this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
        } else {
          // Release containment when the popover closes via the platform (Escape, light-dismiss), not only via hide().
          modalContain(this, false);
          if (lastFocus && typeof lastFocus.focus === "function") {
            this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
            try { lastFocus.focus(); } catch (err) {}
          }
        }
      });
      // R24-112: release containment if the palette is removed while open.
      onDispose(this, () => { if (this.classList.contains("is-open") || this.matches(":popover-open")) modalContain(this, false); });
      // U-22: apply a controlled query on first render (before any input event).
      if (this._cmdQuery) filter(this._cmdQuery);
      setActive(0);
    }
  }
  define("contour-command-palette", ContourCommandPalette);
/**
 * Side Sheet: web component wrapper.
 * Attributes: `open`, `side`, `title`.
 */
class ContourSideSheet extends ContourBase {
    static get observed() { return ["open", "side", "title", "mode", "size"]; }
    static get properties() { return { open: { attribute: "open", type: Boolean }, side: { attribute: "side" }, title: { attribute: "title" }, mode: { attribute: "mode" }, size: { attribute: "size" } }; }
    // Dialog-family parity: the open attribute is the state; these methods route through it so the observer owns events, containment and focus.
    show() { this.setAttribute("open", ""); }
    // showModal is an action, not a state write (native dialog semantics):
    // it forces the modal path for this opening without touching `mode`.
    showModal() { this._sheetForceModal = true; this.show(); }
    close() { this.removeAttribute("open"); }
    get open() { return this.hasAttribute("open"); }
    set open(v) { if (v) this.show(); else this.close(); }
    _modal() { return this._sheetForceModal || (this.getAttribute("mode") || "modal") !== "non-modal"; }
    render() {
      this.classList.add("c-side-sheet");
      this.setAttribute("role", "dialog");
      // Non-modal mode keeps the background live: no aria-modal, no
      // containment, no focus trap (R20 T-19).
      if (this._modal()) this.setAttribute("aria-modal", "true");
      else this.removeAttribute("aria-modal");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Side sheet");
      // Strip stale modifiers before projecting the current ones: changing
      // `side` or `size` used to accumulate classes.
      for (const c of Array.from(this.classList)) {
        if (/^c-side-sheet--(start|end|sm|md|lg)$/.test(c)) this.classList.remove(c);
      }
      const side = this.getAttribute("side") === "start" ? "start" : "end";
      this.classList.add("c-side-sheet--" + side);
      const size = this.getAttribute("size");
      if (size === "sm" || size === "md" || size === "lg") this.classList.add("c-side-sheet--" + size);
      if (this.getAttribute("mode") === "docked") this.classList.add("c-side-sheet--docked");
      if (this.hasAttribute("open")) { this.classList.add("is-open"); this.removeAttribute("inert"); }
      else { this.classList.remove("is-open"); // R24-119: inert when closed so content is not focusable offscreen.
        this.setAttribute("inert", ""); }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-side-sheet__title", () => { const el = document.createElement("div"); el.className = "c-side-sheet__title"; return el; });
        t.textContent = title;
      }
    }
    enhance() {
      if (this._wiredSideSheet) return;
      this._wiredSideSheet = true;
      let lastFocus = null;
      const keyHandler = (e) => {
        if (e.key === "Escape" && this.hasAttribute("open")) { e.preventDefault(); this.close(); return; }
        // The focus trap is modal-only; a non-modal sheet shares the page.
        if (e.key === "Tab" && this.hasAttribute("open") && this._modal()) {
          const focusables = Array.from(this.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")).filter((el) => !el.hasAttribute("disabled"));
          if (!focusables.length) { e.preventDefault(); return; }
          const first = focusables[0], last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
      this.addEventListener("click", (e) => {
        if (e.target === this) this.close();
      });
      // R33-110 / R34-96: swipe-to-close, scoped to a dedicated edge zone.
      // Touch/pen only; a drag that starts within EDGE_ZONE px of the anchored
      // edge and is not on an interactive/scrollable control moves the sheet;
      // past 80 px toward the edge it closes, a shorter drag snaps back. The
      // old handler started on any pointerdown, so a horizontal drag on a
      // nested input, table or range slider closed the sheet from inside it.
      const EDGE_ZONE = 24; // px; the WCAG 2.5.8 target floor, kept physical
      const SWIPE_CLOSE = 80; // px past which the sheet commits to closing
      // A control that owns its own horizontal gesture must never yield to the
      // sheet's swipe (nested input/table/range/select/editable/canvas).
      const SWIPE_BLOCK = "input, select, textarea, button, a[href], [role=slider], [role=spinbutton], [contenteditable], table, .c-table-wrap, canvas, [data-no-swipe]";
      const onBlocked = (t) => t instanceof Element && !!t.closest(SWIPE_BLOCK);
      // The anchored edge is physical: side=end is the inline-end edge, which
      // is the right in LTR and the left under RTL.
      const nearEdge = (clientX) => {
        const r = this.getBoundingClientRect();
        const rtl = getComputedStyle(this).direction === "rtl";
        const atInlineStart = this.getAttribute("side") === "start";
        const nearLeft = rtl ? !atInlineStart : atInlineStart;
        return nearLeft ? (clientX - r.left) <= EDGE_ZONE : (r.right - clientX) <= EDGE_ZONE;
      };
      let sheetSwipe = null;
      const onSheetMove = (e) => {
        if (!sheetSwipe) return;
        const dx = e.clientX - sheetSwipe.x;
        sheetSwipe.dx = dx;
        if (!sheetSwipe.active && Math.abs(dx) > 8) { sheetSwipe.active = true; this.classList.add("is-swiping"); }
        if (sheetSwipe.active) this.style.setProperty("--sheet-swipe-x", dx + "px");
      };
      const endSheetSwipe = () => {
        window.removeEventListener("pointermove", onSheetMove);
        window.removeEventListener("pointerup", endSheetSwipe);
        window.removeEventListener("pointercancel", endSheetSwipe);
        if (!sheetSwipe) return;
        const { dx, active } = sheetSwipe;
        sheetSwipe = null;
        this.classList.remove("is-swiping");
        this.style.removeProperty("--sheet-swipe-x");
        const closing = this.getAttribute("side") === "start" ? dx < -SWIPE_CLOSE : dx > SWIPE_CLOSE;
        if (active && closing) this.close();
      };
      this.addEventListener("pointerdown", (e) => {
        if (!this.hasAttribute("open")) return;
        if (e.pointerType === "mouse") return; // mouse keeps text/scroll selection
        // R34-96: only a drag that begins in the dedicated edge zone, off any
        // interactive/scrollable control, may swipe the sheet closed.
        if (onBlocked(e.target) || !nearEdge(e.clientX)) return;
        sheetSwipe = { x: e.clientX, dx: 0, active: false };
        window.addEventListener("pointermove", onSheetMove);
        window.addEventListener("pointerup", endSheetSwipe);
        window.addEventListener("pointercancel", endSheetSwipe);
      });
      onDispose(this, () => {
        window.removeEventListener("pointermove", onSheetMove);
        window.removeEventListener("pointerup", endSheetSwipe);
        window.removeEventListener("pointercancel", endSheetSwipe);
      });
      // Focus management: capture focus on open, restore on close; the transition guard decides whether a close happened.
      let wasOpen = false;
      const transition = () => {
        const isOpen = this.hasAttribute("open");
        if (isOpen && !wasOpen) {
          wasOpen = true;
          lastFocus = document.activeElement;
          if (this._modal()) modalContain(this, true);
          const first = this.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
          if (first) try { first.focus(); } catch (err) {}
          this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
        } else if (!isOpen && wasOpen) {
          wasOpen = false;
          if (this._modal()) modalContain(this, false);
          this._sheetForceModal = false;
          if (lastFocus && typeof lastFocus.focus === "function") try { lastFocus.focus(); } catch (err) {}
          lastFocus = null;
          this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
        }
      };
      const obs = new MutationObserver(transition);
      obs.observe(this, { attributes: true, attributeFilter: ["open"] });
      if (this.hasAttribute("open")) transition();
      onDispose(this, () => { obs.disconnect(); if (this.hasAttribute("open") && this._modal()) modalContain(this, false); });
    }
  }
  define("contour-side-sheet", ContourSideSheet);

/**
 * Tour: a coach-mark walkthrough. Attributes: `steps` (JSON of strings or
 * {text, target}), `current`, `open`, and `persist` (with an `id`) to remember
 * completion in localStorage. The tour advances `current` itself (R20 T-20) —
 * clicks used to emit events only, so without a consumer round-trip the tour
 * never moved. ArrowLeft/Right step, Escape closes (only while open), the tip
 * positions near its step's target, and a step counter names the place.
 * Non-modal by design: the page behind stays live. The tip is a polite live
 * region; each step scrolls its target into view and focuses it when it is
 * focusable, otherwise the Next/Done button (UG-12).
 */
class ContourTour extends ContourBase {
    static get observed() { return ["steps", "current", "open", "persist", "id", "label"]; }
    static get properties() { return { steps: { attribute: "steps" }, current: { attribute: "current" }, open: { attribute: "open", type: Boolean }, persist: { attribute: "persist", type: Boolean }, label: { attribute: "label" } }; }
    _steps() {
      let parsed = [];
      try { const s = this.getAttribute("steps"); parsed = s ? JSON.parse(s) : []; } catch (e) { warnBadJson(this, "steps", e); parsed = []; }
      return Array.isArray(parsed) ? parsed : [];
    }
    _current(n) {
      const c = Number(this.getAttribute("current") || 0);
      return Number.isFinite(c) ? Math.min(Math.max(0, c), Math.max(0, n - 1)) : 0;
    }
    _storageKey() {
      if (!this.id) {
        if (this.hasAttribute("persist") && !this._tourWarnedNoId) {
          this._tourWarnedNoId = true;
          console.warn("[contour-tour] persist requires an id attribute");
        }
        return null;
      }
      return "contour-tour:" + this.id;
    }
    _completed() {
      if (!this.hasAttribute("persist")) return false;
      const key = this._storageKey();
      try { return key ? localStorage.getItem(key) === "done" : false; } catch (e) { return false; }
    }
    _markCompleted() {
      if (!this.hasAttribute("persist")) return;
      const key = this._storageKey();
      try { if (key) localStorage.setItem(key, "done"); } catch (e) { /* storage is best-effort */ }
    }
    show() { this.setAttribute("open", ""); }
    close() {
      if (!this.hasAttribute("open")) return;
      this.removeAttribute("open");
      this._markCompleted();
      this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
    }
    render() {
      this.classList.add("c-tour");
      this.setAttribute("role", "dialog");
      // No aria-modal: a tour is a coach mark pointing at a page target, so the page behind stays live.
      // Label door (gap 5): `label` names the dialog when authored; explicit aria-label wins.
      this.setAttribute("aria-label", this.getAttribute("aria-label") || this.getAttribute("label") || labelText(this, "tour", "Tour"));
      const parsed = this._steps();
      // First render normalizes open state: a tour with steps starts open unless persistence says it completed; after that `open` is the source of truth.
      if (!this._tourInitialized) {
        this._tourInitialized = true;
        if (parsed.length && !this.hasAttribute("open") && !this._completed()) this.setAttribute("open", "");
      }
      const isOpen = this.hasAttribute("open") && parsed.length > 0;
      if (isOpen) this.removeAttribute("hidden"); else this.setAttribute("hidden", "");
      const current = this._current(parsed.length);
      const step = parsed[current] || {};
      const counter = this.ensure(".c-tour__step", () => { const el = document.createElement("div"); el.className = "c-tour__step"; return el; });
      counter.textContent = labelText(this, "step", "Step") + " " + (current + 1) + " / " + parsed.length;
      const tip = this.ensure(".c-tour__tip", () => { const el = document.createElement("div"); el.className = "c-tour__tip"; return el; });
      // UG-12: step changes must reach assistive tech — the tip is a polite
      // live region, so each new step text is announced without interrupting.
      tip.setAttribute("aria-live", "polite");
      tip.textContent = typeof step === "string" ? step : (step.text || step.title || "");
      if (counter.nextSibling !== tip) this.insertBefore(counter, tip);
      const nav = this.ensure(".c-tour__nav", () => { const el = document.createElement("div"); el.className = "c-tour__nav c-btn-group"; return el; });
      const back = this.ensure(".c-tour__back", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-tour__back"; el.type = "button"; return el; }, nav);
      back.textContent = labelText(this, "back", "Back");
      back.disabled = current === 0;
      const next = this.ensure(".c-tour__next", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-tour__next"; el.type = "button"; return el; }, nav);
      next.textContent = current >= parsed.length - 1 ? labelText(this, "done", "Done") : labelText(this, "next", "Next");
      const close = this.ensure(".c-tour__close", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-tour__close"; el.type = "button"; return el; }, nav);
      close.textContent = labelText(this, "close", "Close");
      // Keep the controls in order regardless of which were just created.
      if (nav.firstChild !== back) nav.insertBefore(back, nav.firstChild);
      if (back.nextSibling !== next) nav.insertBefore(next, back.nextSibling);
      if (next.nextSibling !== close) nav.insertBefore(close, next.nextSibling);
      // Target highlight: a step may name the element it points at, so the
      // reader sees what the tip is about instead of a floating box.
      if (this._tourTarget && this._tourTarget.classList) this._tourTarget.classList.remove("c-tour__target");
      this._tourTarget = null;
      const targetSel = isOpen && typeof step === "object" && step ? step.target : null;
      if (targetSel) {
        const target = document.querySelector(targetSel);
        if (target && target.classList) {
          target.classList.add("c-tour__target");
          this._tourTarget = target;
          // Scroll an offscreen target into view before positioning the tip, so both land on what the reader can see.
          if (typeof target.scrollIntoView === "function") {
            try { target.scrollIntoView({ block: "nearest" }); } catch (e) { /* best-effort */ }
          }
        }
      }
      if (isOpen) this._positionTour();
      // Focus rule: on open and step change, focus the spotlighted target when focusable, else Next; applied in a microtask after the base class's focus restoration.
      if (isOpen) {
        if (this._tourFocusStep !== current || !this._tourOpen) {
          this._tourFocusStep = current;
          queueMicrotask(() => {
            if (!this.isConnected || !this.hasAttribute("open")) return;
            // Re-resolve both nodes here (rule 12): a later render in the same
            // task may have superseded this step's target or rebuilt Next.
            const target = this._tourTarget;
            const focusable = target && target.isConnected && typeof target.focus === "function" && !target.disabled &&
              target.matches("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])");
            const el = focusable ? target : this.querySelector(".c-tour__next");
            if (el) { try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) { /* best-effort */ } } }
          });
        }
      } else {
        this._tourFocusStep = null;
      }
      this._tourOpen = isOpen;
    }
    _positionTour() {
      // Position near the target (below, or above when there is no room), clamped to the viewport; otherwise bottom-center.
      const vw = window.innerWidth, vh = window.innerHeight;
      const w = this.offsetWidth || 280, h = this.offsetHeight || 120;
      const target = this._tourTarget;
      if (target && target.getBoundingClientRect) {
        const r = target.getBoundingClientRect();
        let top = r.bottom + 8;
        if (top + h > vh - 8) top = Math.max(8, r.top - h - 8);
        const left = Math.min(Math.max(8, r.left), Math.max(8, vw - w - 8));
        this.style.insetBlockStart = top + "px";
        this.style.insetInlineStart = left + "px";
        this.style.insetBlockEnd = "auto";
        this.style.transform = "";
      } else {
        this.style.insetBlockStart = "auto";
        this.style.insetBlockEnd = "1rem";
        this.style.insetInlineStart = "50%";
        this.style.transform = "translateX(-50%)";
      }
    }
    enhance() {
      if (this._wiredTour) return;
      this._wiredTour = true;
      // A tour is a coach mark, not a modal: no modalContain, and focus follows the render() rule, never a page-wide trap.
      const step = (dir) => {
        const parsed = this._steps();
        if (!parsed.length || !this.hasAttribute("open")) return;
        const cur = this._current(parsed.length);
        if (dir === "next") {
          if (cur >= parsed.length - 1) { this.close(); return; }
          this.setAttribute("current", String(cur + 1));
          this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { direction: "next", index: cur + 1 } }));
        } else {
          if (cur === 0) return;
          this.setAttribute("current", String(cur - 1));
          this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { direction: "prev", index: cur - 1 } }));
        }
      };
      this._tourStep = step;
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        if (t.closest(".c-tour__next")) { step("next"); return; }
        if (t.closest(".c-tour__back")) { step("prev"); return; }
        if (t.closest(".c-tour__close")) this.close();
      });
      const keyHandler = (e) => {
        if (!this.hasAttribute("open")) return;
        const tag = e.target && e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (e.key === "Escape") { this.close(); return; }
        const inTour = this.contains(e.target) || (this._tourTarget && (e.target === this._tourTarget || this._tourTarget.contains(e.target)));
        if (!inTour) return;
        if (e.key === "ArrowRight") { e.preventDefault(); step("next"); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); step("prev"); }
      };
      document.addEventListener("keydown", keyHandler);
      const reposition = () => { if (this.hasAttribute("open")) this._positionTour(); };
      window.addEventListener("scroll", reposition, { passive: true, capture: true });
      window.addEventListener("resize", reposition, { passive: true });
      onDispose(this, () => {
        document.removeEventListener("keydown", keyHandler);
        window.removeEventListener("scroll", reposition, { capture: true });
        window.removeEventListener("resize", reposition);
        if (this._tourTarget && this._tourTarget.classList) this._tourTarget.classList.remove("c-tour__target");
      });
    }
  }
  define("contour-tour", ContourTour);
