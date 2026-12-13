import { setHTML, ContourBase, define, contourId, onDispose, navKey, safeColor, safeHref, cssLength , warnBadJson, labelText, flagOn, formatValue, wcEmitOverlay } from './core.mjs';
import { wakeLock, setBadge } from './device.mjs';
import { wireRemovable, modalContain } from './behaviours.mjs';
import { parseArrayAttr, renderEmpty } from './states.mjs';

/**
 * Avatar: a circular avatar with initials (from `name`) or an image (`src`),
 * optional size/variant modifiers and a status dot. Attributes: `name`, `size`,
 * `variant`, `src`, `status`.
 */
class ContourAvatar extends ContourBase {
    static get observed() { return ["name", "size", "variant", "src", "status"]; }
    static get properties() { return { name: { attribute: "name" }, size: { attribute: "size" }, variant: { attribute: "variant" }, src: { attribute: "src" }, status: { attribute: "status" } }; }
    render() {
      this.classList.add("c-avatar");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-avatar--")) this.classList.remove(c); });
      const name = this.getAttribute("name");
      const size = this.getAttribute("size");
      if (size) this.classList.add("c-avatar--" + size);
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-avatar--" + variant);
      const oldImg = this.querySelector("img.c-avatar__img");
      if (oldImg) oldImg.remove();
      const oldDot = this.querySelector(".c-avatar__status");
      if (oldDot) oldDot.remove();
      const src = this.getAttribute("src");
      if (src) {
        this.textContent = "";
        const img = document.createElement("img");
        img.className = "c-avatar__img";
        img.src = src;
        img.alt = name || "";
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", () => {
          img.remove();
          if (name) {
            const initials = name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
            this.textContent = initials;
          }
        });
        this.appendChild(img);
      } else if (name) {
        const initials = name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
        if (!this.querySelector("img.c-avatar__img")) {
        }
        this.textContent = initials;
      }
      const status = this.getAttribute("status");
      if (status) {
        const dot = document.createElement("span");
        dot.className = "c-avatar__status c-avatar__status--" + status;
        dot.setAttribute("aria-hidden", "true");
        this.appendChild(dot);
      }
    }
  }
  define("contour-avatar", ContourAvatar);
/**
 * Badge: a small status label with variant/size modifiers and an optional
 * removable (×) button. Attributes: `variant`, `label`, `size`, `removable`.
 */
class ContourBadgeFull extends ContourBase {
    static get observed() { return ["variant", "label", "size", "removable"]; }
    static get properties() { return { variant: { attribute: "variant" }, label: { attribute: "label" }, size: { attribute: "size" }, removable: { attribute: "removable", type: Boolean } }; }
    render() {
      this.classList.add("c-badge");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-badge--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-badge--" + variant);
      const size = this.getAttribute("size");
      if (size) this.classList.add("c-badge--" + size);
      const label = this.getAttribute("label");
      if (label) {
        let textNode = null;
        for (const n of this.childNodes) { if (n.nodeType === 3) { textNode = n; break; } }
        if (textNode) textNode.nodeValue = label;
        else this.insertBefore(document.createTextNode(label), this.firstChild);
      }
      if (flagOn(this, "removable")) {
        this.ensure(".c-badge__remove", () => {
          const btn = document.createElement("button");
          btn.className = "c-badge__remove";
          btn.type = "button";
          btn.setAttribute("aria-label", labelText(this, "remove", "Remove"));
          btn.textContent = "×";
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-badge__remove");
        if (btn) btn.remove();
      }
    }
    enhance() {
      wireRemovable(this);
    }
  }
  define("contour-badge", ContourBadgeFull);
/**
 * Chip: a compact status pill with `key`/`value` text and a variant modifier.
 * Attributes: `variant`, `key`, `value`.
 */
class ContourChipFull extends ContourBase {
    static get observed() { return ["variant", "key", "value", "live"]; }
    static get properties() { return { variant: { attribute: "variant" }, key: { attribute: "key" }, value: { attribute: "value" }, live: { attribute: "live", type: Boolean } }; }
    render() {
      this.classList.add("c-chip");
      if (flagOn(this, "live") && !this.hasAttribute("role")) this.setAttribute("role", "status");
      else if (!flagOn(this, "live") && this.getAttribute("role") === "status" && this._autoChipRole) this.removeAttribute("role");
      this._autoChipRole = flagOn(this, "live");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-chip--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-chip--" + variant);
      const key = this.getAttribute("key");
      const value = this.getAttribute("value");
      if (key) {
        const k = this.ensure(".c-chip__key", () => { const el = document.createElement("span"); el.className = "c-chip__key"; return el; });
        k.textContent = key;
      } else {
        const k = this.querySelector(".c-chip__key");
        if (k) k.remove();
      }
      if (value) {
        const v = this.ensure(".c-chip__value", () => { const el = document.createElement("span"); el.className = "c-chip__value"; return el; });
        v.textContent = value;
      } else {
        const v = this.querySelector(".c-chip__value");
        if (v) v.remove();
      }
    }
  }
  define("contour-chip", ContourChipFull);
/**
 * Tag: a removable status label with a variant modifier. Attributes: `label`,
 * `removable`, `variant`.
 */
class ContourTag extends ContourBase {
    static get observed() { return ["label", "removable", "variant", "live"]; }
    static get properties() { return { label: { attribute: "label" }, removable: { attribute: "removable", type: Boolean }, variant: { attribute: "variant" }, live: { attribute: "live", type: Boolean } }; }
    render() {
      this.classList.add("c-tag");
      if (flagOn(this, "live") && !this.hasAttribute("role")) this.setAttribute("role", "status");
      else if (!flagOn(this, "live") && this.getAttribute("role") === "status" && this._autoTagRole) this.removeAttribute("role");
      this._autoTagRole = flagOn(this, "live");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-tag--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-tag--" + variant);
      const label = this.getAttribute("label");
      if (label) {
        let textNode = null;
        for (const n of this.childNodes) {
          if (n.nodeType === 3) { textNode = n; break; }
        }
        if (textNode) textNode.nodeValue = label + " ";
        else this.insertBefore(document.createTextNode(label + " "), this.firstChild);
      }
      if (flagOn(this, "removable")) {
        this.ensure(".c-tag__remove", () => {
          const btn = document.createElement("button");
          btn.className = "c-tag__remove";
          btn.type = "button";
          btn.setAttribute("aria-label", labelText(this, "remove", "Remove"));
          btn.textContent = "×";
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-tag__remove");
        if (btn) btn.remove();
      }
    }
    enhance() {
      wireRemovable(this);
    }
  }
  define("contour-tag", ContourTag);
/**
 * Dot: a small status indicator with variant and live states. Attributes:
 * `variant`, `live`.
 */
class ContourDot extends ContourBase {
    static get observed() { return ["variant", "live"]; }
    static get properties() { return { variant: { attribute: "variant" }, live: { attribute: "live", type: Boolean } }; }
    render() {
      this.classList.add("c-dot");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "status indicator");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-dot--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-dot--" + variant);
      if (flagOn(this, "live")) this.classList.add("c-dot--live"); else this.classList.remove("c-dot--live");
    }
  }
  define("contour-dot", ContourDot);
/**
 * Pill: a rounded status label with live state and variant modifier.
 * Attributes: `label`, `live`, `variant`.
 */
class ContourPill extends ContourBase {
    static get observed() { return ["label", "live", "variant"]; }
    static get properties() { return { label: { attribute: "label" }, live: { attribute: "live", type: Boolean }, variant: { attribute: "variant" } }; }
    render() {
      this.classList.add("c-pill");
      if (flagOn(this, "live") && !this.hasAttribute("role")) this.setAttribute("role", "status");
      else if (!flagOn(this, "live") && this.getAttribute("role") === "status" && this._autoPillRole) this.removeAttribute("role");
      this._autoPillRole = flagOn(this, "live");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-pill--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-pill--" + variant);
      const label = this.getAttribute("label");
      if (label) {
        this.textContent = label;
      }
      if (flagOn(this, "live")) this.classList.add("c-pill--live"); else this.classList.remove("c-pill--live");
    }
  }
  define("contour-pill", ContourPill);
/**
 * Kbd: a keyboard key display. Attribute: `key`.
 */
class ContourKbd extends ContourBase {
    static get observed() { return ["key"]; }
    static get properties() { return { key: { attribute: "key" } }; }
    render() {
      this.classList.add("c-kbd");
      const key = this.getAttribute("key");
      if (key) {
        this.textContent = key;
      }
    }
  }
  define("contour-kbd", ContourKbd);
/**
 * Spinner: a loading indicator with size modifier. Attribute: `size`.
 */
class ContourSpinner extends ContourBase {
    static get observed() { return ["size"]; }
    static get properties() { return { size: { attribute: "size" } }; }
    render() {
      this.classList.add("c-spinner");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-spinner--")) this.classList.remove(c); });
      const size = this.getAttribute("size");
      if (size) this.classList.add("c-spinner--" + size);
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "loading", "Loading"));
    }
  }
  define("contour-spinner", ContourSpinner);
/**
 * Skeleton: a loading placeholder with size and shimmer options. Attributes:
 * `variant` (`text`, `title`, `text-short`, `circle`, `rect`), `lines` (a
 * multi-line text placeholder) and `shimmer`. `size` is the older alias for
 * `variant`.
 *
 * `lines="3"` renders three stacked bars instead of one; the children are
 * themselves `.c-skeleton`, so they reuse the bar paint and shimmer and the
 * host becomes a transparent stack. A skeleton is decorative: the host carries
 * `aria-hidden`, so a screen reader hears the loading state from its live
 * region, never a row of empty boxes.
 */
class ContourSkeleton extends ContourBase {
    static get observed() { return ["size", "variant", "lines", "shimmer"]; }
    static get properties() { return { size: { attribute: "size" }, variant: { attribute: "variant" }, lines: { attribute: "lines", type: Number }, shimmer: { attribute: "shimmer", type: Boolean } }; }
    render() {
      this.classList.add("c-skeleton");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-skeleton--")) this.classList.remove(c); });
      // `variant` is the semantic name; `size` is the older alias for the same
      // modifier class, kept so existing markup (size="title") keeps working.
      const variant = this.getAttribute("variant") || this.getAttribute("size");
      if (variant) this.classList.add("c-skeleton--" + variant);
      if (!this.hasAttribute("aria-hidden")) this.setAttribute("aria-hidden", "true");
      const shimmer = this.getAttribute("shimmer");
      const isStatic = !flagOn(this, "shimmer") || shimmer === "off";
      if (isStatic) this.classList.add("c-skeleton--static");
      const lines = parseInt(this.getAttribute("lines") || "0", 10) || 0;
      Array.from(this.querySelectorAll(":scope > .c-skeleton")).forEach((n) => n.remove());
      if (lines > 1) {
        this.classList.add("c-skeleton--lines");
        for (let i = 0; i < lines; i++) {
          const line = document.createElement("div");
          line.className = "c-skeleton" + (isStatic ? " c-skeleton--static" : "");
          line.setAttribute("aria-hidden", "true");
          this.appendChild(line);
        }
      }
    }
  }
  define("contour-skeleton", ContourSkeleton);
/**
 * Mark: a highlighted text marker. No attributes.
 */
class ContourMark extends ContourBase {
    static get observed() { return ["src", "icon", "label"]; }
    static get properties() { return { src: { attribute: "src" }, icon: { attribute: "icon" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-mark");
      // Span-vs-SVG boundary: inline when wrapping SVG, block when standalone; inline-grid keeps it inline-level.
      const src = this.getAttribute("src") || this.getAttribute("icon");
      if (src) {
        // SVG namespace required; createElement("svg") makes HTMLUnknownElement whose <use> never resolves.
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        setHTML(svg, '<use href="' + safeHref(src) + '" />');
        this.appendChild(svg);
      }
      const label = this.getAttribute("label");
      if (label && !this.querySelector("[data-mark-label]")) {
        const span = document.createElement("span");
        span.className = "c-mark__label";
        span.setAttribute("data-mark-label", "");
        span.textContent = label;
        this.appendChild(span);
      }
    }
  }
  define("contour-mark", ContourMark);
/**
 * Loading: a spinner wrapped in a container. No attributes.
 */
class ContourLoading extends ContourBase {
    static get observed() { return ["label"]; }
    static get properties() { return { label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-loading");
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      if (!this.hasAttribute("aria-live")) this.setAttribute("aria-live", "polite");
      this.ensure(".c-spinner", () => { const el = document.createElement("span"); el.className = "c-spinner"; el.setAttribute("aria-hidden", "true"); return el; });
      // Status region needs a label to announce; visually hidden keeps spinner visual.
      const label = this.getAttribute("label") || "Loading";
      let text = this.querySelector("[data-loading-label]");
      if (!text) { text = document.createElement("span"); text.className = "visually-hidden"; text.setAttribute("data-loading-label", ""); this.appendChild(text); }
      text.textContent = label;
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
    }
  }
  define("contour-loading", ContourLoading);
/**
 * Elevation profile: a filled area + line of elevation over distance, with an
 * accessible data table and a selection event.
 *
 * Contract (U-16) — all inputs are JSON attribute strings:
 * - `points`: the primary profile — an array of samples. A sample is a number
 *   (elevation at an even distance index), a `[distance, elevation]` pair, or an
 *   object `{ d|distance|x, e|elevation|y }`.
 * - `series`: an array of profiles `{ label?, unit?, points }` for comparison;
 *   when present it overrides `points`.
 * - `unit`: elevation unit label (`m`, `ft`, …), default `m`.
 * - `distance-unit`: distance unit label (`km`, `mi`, …), default `km`.
 * - `color`: CSS colour for the primary line/area (safeColor-guarded).
 * Selecting a point (pointer move / click) emits `contour:elevation-select` with
 * `{ index, distance, elevation, series, unit }` so a host geometry adapter can
 * read the profile without owning the rendering.
 */
class ContourElevation extends ContourBase {
    static get observed() { return ["points", "series", "unit", "distance-unit", "label", "title", "color", "empty", "path"]; }
    static get properties() { return { points: { attribute: "points" }, series: { attribute: "series" }, unit: { attribute: "unit" }, "distance-unit": { attribute: "distance-unit" }, label: { attribute: "label" }, title: { attribute: "title" }, color: { attribute: "color" }, path: { attribute: "path" } }; }
    static normalizePoints(raw) {
      const out = [];
      (Array.isArray(raw) ? raw : []).forEach((p, i) => {
        let d, e;
        if (typeof p === "number") { d = i; e = p; }
        else if (Array.isArray(p)) { d = Number(p[0]); e = Number(p[1]); }
        else if (p && typeof p === "object") { d = Number(p.d ?? p.distance ?? p.x ?? i); e = Number(p.e ?? p.elevation ?? p.y); }
        if (Number.isFinite(d) && Number.isFinite(e)) out.push({ d, e });
      });
      return out;
    }
    // R37-028: the optional `path` attribute carries the geographic samples the
    // elevation profile was sampled from, one shape only:
    //   [{ distance, lat, lng }, ...]   (distance in the same units as `points`)
    // It lets a host geometry adapter lift a profile selection to a map
    // coordinate. `d`/`lat`/`lng` aliases are not accepted — one documented
    // shape keeps the consumer contract explicit.
    static parsePath(raw) {
      if (!raw) return null;
      let arr = null;
      try { arr = JSON.parse(raw); } catch (e) { warnBadJson(this, "path", e); return null; }
      if (!Array.isArray(arr)) return null;
      const out = arr.map((p) => ({ distance: Number(p.distance), lat: Number(p.lat), lng: Number(p.lng) })).filter((p) => Number.isFinite(p.distance) && Number.isFinite(p.lat) && Number.isFinite(p.lng));
      return out.length ? out : null;
    }
    // Linear-interpolate lat/lng along the path at a given distance; clamps to
    // the nearest endpoint outside the path's distance range.
    static interpPath(path, d) {
      if (!path || !path.length) return null;
      if (d <= path[0].distance) return { lat: path[0].lat, lng: path[0].lng };
      const last = path[path.length - 1];
      if (d >= last.distance) return { lat: last.lat, lng: last.lng };
      for (let i = 0; i < path.length - 1; i++) {
        const a = path[i], b = path[i + 1];
        if (d >= a.distance && d <= b.distance) {
          const span = b.distance - a.distance;
          const t = span > 0 ? (d - a.distance) / span : 0;
          return { lat: a.lat + t * (b.lat - a.lat), lng: a.lng + t * (b.lng - a.lng) };
        }
      }
      return null;
    }
    render() {
      // .c-elevation carries --shadow-md (one ramp step); this raises the surface.
      this.classList.add("c-elevation");
      const unit = this.getAttribute("unit") || "m";
      const dUnit = this.getAttribute("distance-unit") || "km";
      // Build the profile list: `series` (array) overrides a single `points`.
      let profiles = [];
      const rawSeries = this.getAttribute("series");
      if (rawSeries) { try { const s = JSON.parse(rawSeries); if (Array.isArray(s)) profiles = s; } catch (e) { warnBadJson(this, "series", e); } }
      if (!profiles.length) {
        const rawPoints = this.getAttribute("points");
        let pts = [];
        if (rawPoints) { try { const p = JSON.parse(rawPoints); pts = ContourElevation.normalizePoints(p); } catch (e) { warnBadJson(this, "points", e); } }
        if (pts.length) profiles = [{ points: pts }];
      }
      profiles = profiles.map((s, i) => ({ label: (s && s.label) || labelText(this, "profile", "Profile") + " " + (i + 1), unit: (s && s.unit) || unit, points: ContourElevation.normalizePoints(s && s.points) })).filter((s) => s.points.length);
      if (!profiles.length) { renderEmpty(this, "elevation"); return; }
      // Shared domains across every profile so overlays align.
      let dMin = Infinity, dMax = -Infinity, eMin = Infinity, eMax = -Infinity;
      profiles.forEach((s) => s.points.forEach((p) => { if (p.d < dMin) dMin = p.d; if (p.d > dMax) dMax = p.d; if (p.e < eMin) eMin = p.e; if (p.e > eMax) eMax = p.e; }));
      if (dMax === dMin) dMax = dMin + 1;
      if (eMax === eMin) { eMax = eMin + 1; eMin = eMin - 1; }
      const W = 300, H = 120;
      const x = (d) => ((d - dMin) / (dMax - dMin)) * W;
      const y = (e) => H - ((e - eMin) / (eMax - eMin)) * H;
      const primary = this.getAttribute("color") ? safeColor(this.getAttribute("color")) : null;
      const frag = document.createDocumentFragment();
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      svg.classList.add("c-elevation__svg");
      profiles.forEach((s, si) => {
        const color = si === 0 && primary ? primary : `var(--chart-${(si % 12) + 1})`;
        const line = s.points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.d).toFixed(2)} ${y(p.e).toFixed(2)}`).join(" ");
        if (si === 0) {
          const area = document.createElementNS("http://www.w3.org/2000/svg", "path");
          area.setAttribute("class", "c-elevation__area");
          area.style.setProperty("--c", color);
          area.setAttribute("d", `${line} L${x(s.points[s.points.length - 1].d).toFixed(2)} ${H} L${x(s.points[0].d).toFixed(2)} ${H} Z`);
          svg.appendChild(area);
        }
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("class", "c-elevation__line");
        path.style.setProperty("--c", color);
        path.setAttribute("d", line);
        svg.appendChild(path);
      });
      frag.appendChild(svg);
      const plot = this.ensure(".c-elevation__plot", () => { const el = document.createElement("div"); el.className = "c-elevation__plot"; return el; });
      this.keepNode(plot);
      plot.replaceChildren(frag);
      // Axis readout: distance ends + elevation min/max, with units.
      const axis = this.ensure(".c-elevation__axis", () => { const el = document.createElement("div"); el.className = "c-elevation__axis"; return el; });
      axis.innerHTML = "";
      const mk = (t) => { const s = document.createElement("span"); s.textContent = t; return s; };
      axis.append(mk(formatValue(dMin) + " " + dUnit), mk(formatValue((dMin + dMax) / 2) + " " + dUnit), mk(formatValue(dMax) + " " + dUnit));
      // Selection marker (primary profile), positioned by fraction.
      const marker = this.ensure(".c-elevation__marker", () => { const el = document.createElement("div"); el.className = "c-elevation__marker"; el.setAttribute("aria-hidden", "true"); return el; });
      marker.hidden = true;
      // Accessible data table (visually hidden): distance + elevation per profile.
      let table = this.querySelector(".c-elevation__data-table");
      if (!table) { table = document.createElement("table"); table.className = "c-elevation__data-table visually-hidden"; this.appendChild(table); }
      table.innerHTML = "";
      const cap = document.createElement("caption");
      cap.textContent = this.getAttribute("title") || this.getAttribute("aria-label") || labelText(this, "elevation-profile", "Elevation profile");
      table.appendChild(cap);
      const thead = document.createElement("thead");
      const hr = document.createElement("tr");
      const h0 = document.createElement("th"); h0.setAttribute("scope", "col"); h0.textContent = labelText(this, "distance", "Distance") + " (" + dUnit + ")"; hr.appendChild(h0);
      profiles.forEach((s) => { const h = document.createElement("th"); h.setAttribute("scope", "col"); h.textContent = s.label + " (" + s.unit + ")"; hr.appendChild(h); });
      thead.appendChild(hr); table.appendChild(thead);
      const tbody = document.createElement("tbody");
      const n = Math.max(...profiles.map((s) => s.points.length));
      for (let i = 0; i < n; i++) {
        const tr = document.createElement("tr");
        const td0 = document.createElement("th"); td0.setAttribute("scope", "row");
        const dp = profiles[0].points[i];
        td0.textContent = dp ? formatValue(dp.d) : ""; tr.appendChild(td0);
        profiles.forEach((s) => { const td = document.createElement("td"); const p = s.points[i]; td.textContent = p ? formatValue(p.e) : ""; tr.appendChild(td); });
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      // Store the primary profile for the selection handler.
      this._elevationPrimary = profiles[0];
      this._elevationDomain = { dMin, dMax };
      this._elevationPath = ContourElevation.parsePath(this.getAttribute("path"));
    }
    enhance() {
      if (this._wiredElevation) return;
      this._wiredElevation = true;
      const select = (clientX) => {
        const plot = this.querySelector(".c-elevation__plot");
        const prof = this._elevationPrimary;
        const dom = this._elevationDomain;
        if (!plot || !prof || !dom || !prof.points.length) return;
        const rect = plot.getBoundingClientRect();
        if (!rect.width) return;
        const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const targetD = dom.dMin + frac * (dom.dMax - dom.dMin);
        let best = 0, bestDiff = Infinity;
        prof.points.forEach((p, i) => { const diff = Math.abs(p.d - targetD); if (diff < bestDiff) { bestDiff = diff; best = i; } });
        const p = prof.points[best];
        const marker = this.querySelector(".c-elevation__marker");
        if (marker) { marker.hidden = false; marker.style.left = (frac * 100).toFixed(3) + "%"; }
        // R37-028: lift the profile selection to a map coordinate when a `path`
        // is authored. `lat`/`lng` are additive detail keys — consumers that
        // only read index/distance/elevation are unaffected.
        const latLng = this._elevationPath ? ContourElevation.interpPath(this._elevationPath, p.d) : null;
        this.dispatchEvent(new CustomEvent("contour:elevation-select", { bubbles: true, composed: true, detail: { index: best, distance: p.d, elevation: p.e, series: prof.label, unit: prof.unit, ...(latLng ? { lat: latLng.lat, lng: latLng.lng } : {}) } }));
      };
      this.addEventListener("pointermove", (e) => select(e.clientX));
      this.addEventListener("click", (e) => select(e.clientX));
    }
  }
  define("contour-elevation", ContourElevation);
/**
 * FilterPill: a key/value filter chip with an optional remove button.
 * Attributes: `key`, `value`, `removable`.
 */
class ContourFilterPill extends ContourBase {
    static get observed() { return ["key", "value", "removable"]; }
    static get properties() { return { key: { attribute: "key" }, value: { attribute: "value" }, removable: { attribute: "removable", type: Boolean } }; }
    render() {
      this.classList.add("c-filter-pill");
      const key = this.getAttribute("key");
      const value = this.getAttribute("value");
      if (key) {
        const k = this.ensure(".c-filter-pill__key", () => { const el = document.createElement("span"); el.className = "c-filter-pill__key"; return el; });
        k.textContent = key;
      } else {
        const k = this.querySelector(".c-filter-pill__key");
        if (k) k.remove();
      }
      if (value) {
        const v = this.ensure(".c-filter-pill__value", () => { const el = document.createElement("span"); el.className = "c-filter-pill__value"; return el; });
        v.textContent = value;
      } else {
        const v = this.querySelector(".c-filter-pill__value");
        if (v) v.remove();
      }
      if (flagOn(this, "removable")) {
        this.ensure(".c-filter-pill__remove", () => {
          const btn = document.createElement("button");
          btn.className = "c-filter-pill__remove";
          btn.type = "button";
          btn.setAttribute("aria-label", labelText(this, "remove-filter", "Remove filter"));
          btn.textContent = "×";
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-filter-pill__remove");
        if (btn) btn.remove();
      }
    }
    enhance() {
      // Interaction in behaviours.mjs (shared with shadow wrappers) so layers can't drift.
      wireRemovable(this);
    }
  }
  define("contour-filter-pill", ContourFilterPill);
/**
 * Datamark: a data value display with optional unit and label. Attributes:
 * `value`, `unit`, `label`, `format`, `locale`.
 */
class ContourDatamark extends ContourBase {
    static get observed() { return ["value", "unit", "label", "format", "locale"]; }
    static get properties() { return { value: { attribute: "value" }, unit: { attribute: "unit" }, label: { attribute: "label" }, format: { attribute: "format" }, locale: { attribute: "locale" } }; }
    render() {
      this.classList.add("c-datamark");
      // Guide sets value on this element; read value, not only label.
      const value = this.getAttribute("value");
      const unit = this.getAttribute("unit");
      const label = this.getAttribute("label");
      const format = this.getAttribute("format");
      const locale = this.getAttribute("locale");
      const text = value || label;
      if (text) {
        const formatted = value ? formatValue(value, format, locale, unit) : text;
        this.textContent = formatted;
        if (unit && value) {
          const u = document.createElement("span");
          u.className = "u-subtle";
          u.textContent = " " + unit;
          this.appendChild(u);
        }
      }
    }
  }
  define("contour-datamark", ContourDatamark);
/**
 * DestructiveHint: a text hint for destructive actions. Attribute: `text`.
 */
class ContourDestructiveHint extends ContourBase {
    static get observed() { return ["text"]; }
    static get properties() { return { text: { attribute: "text" } }; }
    render() {
      this.classList.add("c-destructive-hint");
      const text = this.getAttribute("text");
      if (text) this.textContent = text;
    }
  }
  define("contour-destructive-hint", ContourDestructiveHint);
/**
 * IconBadge: an icon from the sprite (i-* convention) with a warning if the
 * name doesn't match. Attribute: `icon`.
 */
class ContourIconBadge extends ContourBase {
    static get observed() { return ["icon"]; }
    static get properties() { return { icon: { attribute: "icon" } }; }
    render() {
      this.classList.add("c-icon-badge");
      const icon = this.getAttribute("icon");
      if (icon) {
        const sanitized = String(icon).replace(/[^a-zA-Z0-9_-]/g, "");
        if (sanitized && !sanitized.startsWith("i-")) {
          // Warn if icon name doesn't follow i-* convention.
          if (typeof console !== "undefined" && console.warn) {
            console.warn("ContourIconBadge: icon '" + icon + "' may not exist in the sprite (expected i-* name).");
          }
        }
        const existing = this.querySelector("svg");
        const svg = existing || document.createElementNS("http://www.w3.org/2000/svg", "svg");
        if (!existing) {
          svg.setAttribute("aria-hidden", "true");
          const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
          use.setAttribute("href", "#" + sanitized);
          svg.appendChild(use);
          this.appendChild(svg);
        } else {
          const use = svg.querySelector("use");
          if (use) use.setAttribute("href", "#" + sanitized);
        }
      } else {
        const svg = this.querySelector("svg");
        if (svg) svg.remove();
      }
    }
  }
  define("contour-icon-badge", ContourIconBadge);
/**
 * LiveBadge: a connection status badge with state/live modifiers and label.
 * Attributes: `label`, `state`, `live`.
 */
class ContourLiveBadge extends ContourBase {
    static get observed() { return ["label", "state", "live", "wake-lock", "unread", "data-no-badge"]; }
    static get properties() { return { label: { attribute: "label" }, state: { attribute: "state" }, live: { attribute: "live", type: Boolean }, "wake-lock": { attribute: "wake-lock", type: Boolean }, unread: { attribute: "unread", type: Number } }; }
    enhance() {
      // R37-077/078: opt-in device bindings. wake-lock keeps the screen on
      // while live (auto-releases on hide); unread drives the app badge.
      if (this.hasAttribute("wake-lock") && !this._wakeRelease) {
        this._wakeRelease = wakeLock(this);
        onDispose(this, () => { if (this._wakeRelease) { this._wakeRelease(); this._wakeRelease = null; } });
      }
      const unread = Number(this.getAttribute("unread"));
      if (Number.isFinite(unread)) setBadge(unread, this);
    }
    render() {
      this.classList.add("c-live-badge");
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      // Remove previous state modifiers.
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-live-badge--")) this.classList.remove(c); });
      const state = this.getAttribute("state");
      if (state) {
        this.classList.add("c-live-badge--" + state);
      } else if (flagOn(this, "live")) {
        this.classList.add("c-live-badge--connected");
      }
      const label = this.getAttribute("label");
      if (label && !this.hasChildNodes()) this.textContent = label;
    }
  }
  define("contour-live-badge", ContourLiveBadge);

/**
 * SkeletonGroup: a group of N skeleton placeholders. Attributes: `count`, `size`, `shimmer`.
 */
class ContourSkeletonGroup extends ContourBase {
    static get observed() { return ["count", "size", "shimmer", "variant", "variants"]; }
    static get properties() { return { count: { attribute: "count", type: Number }, size: { attribute: "size" }, variant: { attribute: "variant" }, variants: { attribute: "variants" }, shimmer: { attribute: "shimmer", type: Boolean } }; }
    render() {
      this.classList.add("c-skeleton-group");
      const count = Math.max(0, parseInt(this.getAttribute("count") || "3", 10) || 3);
      const size = this.getAttribute("size");
      const shimmer = this.getAttribute("shimmer");
      Array.from(this.querySelectorAll(".c-skeleton")).forEach((n) => n.remove());
      // Proportions (P18): `variants` (JSON/comma per-item) or single `variant` picks title/text/text-short/circle/rect per item.
      let variants = null;
      const vRaw = this.getAttribute("variants");
      if (vRaw) { try { const v = JSON.parse(vRaw); if (Array.isArray(v)) variants = v.map(String); } catch (e) { variants = vRaw.split(",").map((x) => x.trim()); } }
      const singleVariant = this.getAttribute("variant");
      for (let i = 0; i < count; i++) {
        const sk = document.createElement("div");
        sk.className = "c-skeleton";
        const variant = (variants && variants[i]) || singleVariant;
        if (variant) sk.classList.add("c-skeleton--" + variant);
        if (size) sk.classList.add("c-skeleton--" + size);
        // Same rule as contour-skeleton: placeholder is decorative, aria-hidden avoids noise.
        sk.setAttribute("aria-hidden", "true");
        if (!flagOn(this, "shimmer") || shimmer === "off") sk.classList.add("c-skeleton--static");
        else sk.classList.remove("c-skeleton--static");
        this.appendChild(sk);
      }
    }
  }
  define("contour-skeleton-group", ContourSkeletonGroup);
/**
 * Avatar Group: web component wrapper.
 * Attributes: `items`, `max`.
 */
class ContourAvatarGroup extends ContourBase {
    static get observed() { return ["items", "max"]; }
    static get properties() { return { items: { attribute: "items" }, max: { attribute: "max", type: Number } }; }
    render() {
      this.classList.add("c-avatar-group");
      const items = this.getAttribute("items");
      const max = parseInt(this.getAttribute("max") || "4", 10) || 4;
      Array.from(this.querySelectorAll(".c-avatar, .c-avatar-group__overflow")).forEach((n) => n.remove());
      if (items) {
        try {
          const parsed = JSON.parse(items);
          const shown = parsed.slice(0, max);
          shown.forEach((it) => {
            const av = document.createElement("span");
            av.className = "c-avatar";
            const name = typeof it === "string" ? it : (it.name || it.label || "");
            // Match ContourAvatar: initials = first letter of each word ("David Ross" → "DR", not "DA").
            av.textContent = name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
            if (typeof it === "object" && it.color) {
              const safe = safeColor(it.color);
              if (safe) { av.style.background = safe; av.dataset.color = safe; }
            }
            this.appendChild(av);
          });
          if (parsed.length > max) {
            const overflow = document.createElement("span");
            overflow.className = "c-avatar c-avatar-group__overflow";
            const overCount = parsed.length - max;
            overflow.textContent = "+" + overCount;
            overflow.setAttribute("aria-label", "+" + overCount + " more");
            this.appendChild(overflow);
          }
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
    }
  }
  define("contour-avatar-group", ContourAvatarGroup);

/**
 * Divider: web component wrapper.
 * Attributes: `label`, `orientation`.
 */
class ContourDivider extends ContourBase {
    static get observed() { return ["label", "orientation"]; }
    static get properties() { return { label: { attribute: "label" }, orientation: { attribute: "orientation" } }; }
    render() {
      this.classList.add("c-divider");
      if (!this.hasAttribute("role")) this.setAttribute("role", "separator");
      const orientation = this.getAttribute("orientation") || "horizontal";
      this.classList.add("c-divider--" + orientation);
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-divider__label", () => { const el = document.createElement("span"); el.className = "c-divider__label"; return el; });
        l.textContent = label;
      }
    }
  }
  define("contour-divider", ContourDivider);

/**
 * Status Light: web component wrapper.
 * Attributes: `status`, `label`.
 */
class ContourStatusLight extends ContourBase {
    static get observed() { return ["status", "label"]; }
    static get properties() { return { status: { attribute: "status" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-status-light");
      const status = this.getAttribute("status") || "neutral";
      this.classList.add("c-status-light--" + status);
      // Status light is a labelled graphic: role + name so colour isn't only state carrier.
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      const label = this.getAttribute("label");
      if (label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
      else if (!label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", status);
      if (label) {
        const l = this.ensure(".c-status-light__label", () => { const el = document.createElement("span"); el.className = "c-status-light__label"; return el; });
        l.textContent = label;
      }
    }
  }
  define("contour-status-light", ContourStatusLight);
/**
 * Badge Overflow: web component wrapper.
 * Attributes: `count`, `max`.
 */
class ContourBadgeOverflow extends ContourBase {
    static get observed() { return ["count", "max"]; }
    static get properties() { return { count: { attribute: "count" }, max: { attribute: "max" } }; }
    render() {
      this.classList.add("c-badge-overflow");
      const count = Number(this.getAttribute("count") || 0);
      const max = Number(this.getAttribute("max") || 3);
      const extra = Math.max(0, count - max);
      // Keep authored children: the component adds the "+N" overflow badge, it
      // does not replace whatever the author put inside.
      const existing = this.querySelector(".c-badge-overflow__more");
      if (existing) existing.remove();
      if (extra > 0) {
        const b = document.createElement("span");
        b.className = "c-badge c-badge-overflow__more";
        b.textContent = "+" + extra;
        this.appendChild(b);
      }
    }
  }
  define("contour-badge-overflow", ContourBadgeOverflow);
