import { setHTML, ContourBase, define, contourId, onDispose, navKey, safeHref, warnBadJson, labelText, flagOn } from './core.mjs';
import { parseArrayAttr } from './states.mjs';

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
