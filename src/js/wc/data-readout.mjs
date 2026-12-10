import { ContourBase, define, onDispose, formatValue, contourId, navKey, isRtl, cssLength , safeColor, warnBadJson, labelText } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, parseArrayAttr, stateLabel } from './states.mjs';
import { donutSlices, barRects, smoothPath, polylinePoints, contourPaths } from './svg.mjs';
import { paintDonutGlyph, paintSparklineGlyph, paintPurityRing } from './glyph.mjs';

/**
 * Readout: web component wrapper.
 * Attributes: `rows`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `format`, `locale`.
 */
class ContourReadout extends ContourBase {
    static get observed() { return ["rows", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "format", "locale", "unit", "precision", "cache-key", "no-cache"]; }
    static get properties() { return { rows: { attribute: "rows" }, format: { attribute: "format" }, locale: { attribute: "locale" }, precision: { attribute: "precision" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-readout");
      wireStates(this);
      loadRemote(this, "rows");
      if (renderStates(this, "readout")) return;
      const rows = remoteData(this, "rows");
      Array.from(this.querySelectorAll(".c-readout__row")).forEach((n) => n.remove());
      const authored = Array.from(this.children).filter((n) => !n.classList || !n.classList.contains("c-readout__row"));
      if (rows && !authored.length) {
        try {
          const parsed = JSON.parse(rows);
          parsed.forEach((r) => {
            const row = document.createElement("div");
            row.className = "c-readout__row";
            const key = document.createElement("span");
            key.className = "c-readout__key";
            key.textContent = r.key || r[0];
            const val = document.createElement("span");
             val.className = "c-readout__value" + (r.primary ? " c-readout__value--primary" : "") + (r.accent ? " c-readout__value--accent" : "") + (r.coord ? " c-readout__value--coord" : "");
             val.setAttribute("aria-live", "polite");
            const rawVal = r.value !== undefined ? r.value : r[1];
            const prec = r.precision !== undefined ? r.precision : this.getAttribute("precision");
            if (prec !== null && prec !== "") val.dataset.precision = String(prec);
            const displayVal = (prec !== null && prec !== "" && typeof rawVal === "number" && Number.isFinite(rawVal))
              ? rawVal.toFixed(Math.max(0, Math.min(20, Number(prec) || 0)))
              : rawVal;
            val.textContent = formatValue(displayVal, this.getAttribute("format"), this.getAttribute("locale"), (r.unit !== undefined ? r.unit : this.getAttribute("unit")));
            row.appendChild(key);
            row.appendChild(val);
            if (r.order) {
              const ord = document.createElement("span");
              ord.className = "c-readout__order";
              ord.textContent = r.order;
              row.appendChild(ord);
            }
            this.appendChild(row);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!rows && !authored.length) {
        renderEmpty(this, "readout");
      }
    }
  }
define("contour-readout", ContourReadout);
/**
 * Kpi: web component wrapper.
 * Attributes: `value`, `label`, `delta`, `direction`, `note`, `variant`, `unit`, `format`, `locale`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `thresholds`, `threshold`, `sparkline`, `polarity`.
 */
class ContourKpi extends ContourBase {
    static get observed() { return ["value", "label", "delta", "direction", "note", "variant", "unit", "format", "locale", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "thresholds", "threshold", "sparkline", "polarity", "delta-tone", "cache-key", "no-cache", "count-up"]; }
    static get properties() {
      return { value: { attribute: "value" }, label: { attribute: "label" }, delta: { attribute: "delta" }, direction: { attribute: "direction" }, note: { attribute: "note" }, variant: { attribute: "variant" }, unit: { attribute: "unit" }, format: { attribute: "format" }, locale: { attribute: "locale" }, thresholds: { attribute: "thresholds" }, threshold: { attribute: "threshold" }, sparkline: { attribute: "sparkline" }, polarity: { attribute: "polarity" }, "delta-tone": { attribute: "delta-tone" }, "count-up": { attribute: "count-up", type: Boolean } };
    }
    render() {
      this.classList.add("c-kpi");
      wireStates(this);
      loadRemote(this, ["value", "label"]);
      if (renderStates(this, "kpi")) return;
      const value = remoteData(this, "value");
      const label = remoteData(this, "label");
      const delta = this.getAttribute("delta");
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-kpi--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-kpi--" + variant);
      if (value) {
        const v = this.ensure(".c-kpi__value", () => { const el = document.createElement("div"); el.className = "c-kpi__value"; el.setAttribute("aria-live", "polite"); return el; });
        const text = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"), this.getAttribute("unit"));
        // R33-102: cross-fade the value when it changes (not on first render).
        // The node may be recreated per render, so the last value is tracked on
        // the host; each change restarts the one-shot animation.
        const changed = this._kpiLastValue != null && this._kpiLastValue !== text;
        this._kpiLastValue = text;
        v.textContent = text;
        if (changed) {
          v.classList.remove("is-updating");
          void v.offsetWidth;
          v.classList.add("is-updating");
        }
        // R37-115: opt-in count-up. Final value is authoritative (written to
        // the DOM above, aria-live announces it once); the visual count runs
        // on an aria-hidden layer and never reaches AT. Reduced-motion and
        // offscreen hosts render the final value instantly.
        if (this.hasAttribute("count-up") && !this._kpiCounted) {
          this._kpiCounted = true;
          const target = Number(value);
          const reduced = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
          if (Number.isFinite(target) && !reduced && typeof requestAnimationFrame === "function") {
            const fmt = this.getAttribute("format");
            const loc = this.getAttribute("locale");
            const unt = this.getAttribute("unit");
            const layer = document.createElement("span");
            layer.className = "c-kpi__count";
            layer.setAttribute("aria-hidden", "true");
            v.appendChild(layer);
            const dur = (() => {
              try {
                const raw = getComputedStyle(this).getPropertyValue("--dur-count-up").trim();
                const n = parseFloat(raw);
                return Number.isFinite(n) && n > 0 ? n : 900;
              } catch (e) { return 900; }
            })();
            const t0 = performance.now();
            const step = (now) => {
              if (!layer.isConnected) return;
              const p = Math.min(1, (now - t0) / dur);
              const eased = 1 - Math.pow(1 - p, 4);
              layer.textContent = formatValue(String(target * eased), fmt, loc, unt);
              if (p < 1) requestAnimationFrame(step);
              else layer.remove();
            };
            requestAnimationFrame(step);
          }
        }
      } else {
        const v = this.querySelector(".c-kpi__value");
        if (v) v.remove();
      }
      if (label) {
        const h = this.ensure(".c-kpi__head", () => { const el = document.createElement("div"); el.className = "c-kpi__head"; return el; });
        let l = h.querySelector(".c-kpi__label");
        if (!l) { l = document.createElement("div"); l.className = "c-kpi__label"; h.appendChild(l); }
        l.textContent = label;
        if (h.parentNode !== this) this.insertBefore(h, this.firstChild);
      } else {
        const h = this.querySelector(".c-kpi__head");
        if (h) h.remove();
      }
       if (delta) {
         const f = this.ensure(".c-kpi__foot", () => { const el = document.createElement("div"); el.className = "c-kpi__foot"; return el; });
         const d = f.querySelector(".c-delta") || document.createElement("span");
         if (!d.parentNode) f.insertBefore(d, f.firstChild);
         const dir = this.getAttribute("direction") || "up";
         const polarity = this.getAttribute("polarity") || "neutral";
         // U-28: `delta-tone` is an explicit override (good/bad/neutral); with
         // out it, `polarity` derives the tone from the direction.
         const explicitTone = (this.getAttribute("delta-tone") || "").toLowerCase();
         let tone = "neutral";
         if (explicitTone === "good" || explicitTone === "bad" || explicitTone === "neutral") {
           tone = explicitTone;
         } else if (polarity === "good" || polarity === "up-good" || polarity === "auto") {
           tone = (dir === "up") ? "good" : (dir === "down" ? "bad" : "neutral");
         } else if (polarity === "bad" || polarity === "down-good") {
           tone = (dir === "up") ? "bad" : (dir === "down" ? "good" : "neutral");
         }
         d.className = "c-delta c-delta--" + dir + " c-delta--" + tone;
         // R31-57 (D13): the KPI delta was bare text, so polarity rode on
         // colour alone. Render the same arrow contour-delta uses, then the
         // signed value — shape carries the direction, colour is redundant.
         d.textContent = "";
         const icon = { up: "#i-arrow-up", down: "#i-arrow-down", flat: "#i-minus" }[dir] || "#i-arrow-up";
         const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
         svg.setAttribute("aria-hidden", "true");
         const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
         use.setAttribute("href", icon);
         svg.appendChild(use);
         d.appendChild(svg);
         d.appendChild(document.createTextNode(" " + delta));
       } else {
        const d = this.querySelector(".c-kpi__foot .c-delta");
        if (d) d.remove();
      }
      const note = this.getAttribute("note");
      if (note) {
        const f = this.ensure(".c-kpi__foot", () => { const el = document.createElement("div"); el.className = "c-kpi__foot"; return el; });
        const n = f.querySelector(".c-kpi__note") || (() => { const el = document.createElement("span"); el.className = "c-kpi__note"; f.appendChild(el); return el; })();
        n.textContent = note;
      } else {
        const n = this.querySelector(".c-kpi__note");
        if (n) n.remove();
      }
      const unit = this.getAttribute("unit");
      const v = this.querySelector(".c-kpi__value");
      if (v) {
        if (unit) {
          let u = v.querySelector(".c-kpi__unit");
          if (!u) { u = document.createElement("span"); u.className = "c-kpi__unit"; v.appendChild(u); }
          u.textContent = unit;
        } else {
          const u = v.querySelector(".c-kpi__unit");
          if (u) u.remove();
        }
      }
      const threshold = this.getAttribute("threshold") || this.getAttribute("thresholds");
      if (threshold) {
        const f = this.ensure(".c-kpi__foot", () => { const el = document.createElement("div"); el.className = "c-kpi__foot"; return el; });
        let badge = f.querySelector(".c-kpi__threshold-badge");
        if (!badge) { badge = document.createElement("span"); badge.className = "c-kpi__threshold-badge"; f.appendChild(badge); }
        badge.textContent = threshold;
        badge.setAttribute("part", "threshold-badge");
      } else {
        const b = this.querySelector(".c-kpi__threshold-badge");
        if (b) b.remove();
      }
      // remove orphaned foot container when no children remain
      const foot = this.querySelector(".c-kpi__foot");
      if (foot && !foot.querySelector(".c-delta, .c-kpi__note, .c-kpi__threshold-badge")) foot.remove();
      // Sparkline: draw series via contour-sparkline geometry.
      const spark = this.getAttribute("sparkline");
      const sparkOn = spark !== null && spark !== "" && spark !== "0" && spark.toLowerCase() !== "false";
      const oldCanvas = this.querySelector(".c-kpi__sparkline-canvas");
      if (oldCanvas) oldCanvas.remove();
      if (sparkOn) {
        let series = null;
        try { series = JSON.parse(spark); } catch (e) { series = null; }
        if (!Array.isArray(series)) series = null;
        const nums = (series || []).map((v) => Number(v)).filter((n) => Number.isFinite(n));
        if (nums.length > 1) {
          const canvas = document.createElement("canvas");
          canvas.className = "c-kpi__sparkline-canvas";
          canvas.setAttribute("part", "sparkline-canvas");
          canvas.setAttribute("aria-hidden", "true");
          this.appendChild(canvas);
          this._sparkSeries = nums;
          // Draw after layout: the canvas has no box until it is in the
          // document, and a 0-width canvas silently draws nothing.
          const draw = () => {
            if (!canvas.isConnected) return;
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            if (!w || !h) return;
            const dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            const ctx = canvas.getContext && canvas.getContext("2d");
            if (!ctx) return;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);
            const lo = Math.min.apply(null, nums);
            const hi = Math.max.apply(null, nums);
            const range = (hi - lo) || 1;
            const pad = 2;
            const x = (i) => (i / (nums.length - 1)) * (w - pad * 2) + pad;
            const y = (v) => h - pad - ((v - lo) / range) * (h - pad * 2);
            // Resolve --chart-1 through a probe element so light-dark()/var() resolve against host scheme.
            let stroke = getComputedStyle(this).getPropertyValue("--chart-1").trim();
            if (!stroke || /^(var|light-dark)\(/.test(stroke)) {
              const probe = document.createElement("span");
              probe.style.display = "none";
              probe.style.color = stroke || "var(--chart-1, #666)";
              this.appendChild(probe);
              stroke = getComputedStyle(probe).color || "#666";
              probe.remove();
            }
            ctx.beginPath();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = stroke;
            nums.forEach((v, i) => { const px = x(i), py = y(v); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
            ctx.stroke();
          };
          // First draw on the next frame so the box has been laid out; a
          // ResizeObserver keeps it correct when the host is resized.
          if (typeof requestAnimationFrame === "function") requestAnimationFrame(draw);
          else draw();
          if (typeof ResizeObserver !== "undefined" && !this._sparkRO) {
            this._sparkRO = new ResizeObserver(() => draw());
            onDispose(this, () => { if (this._sparkRO) { this._sparkRO.disconnect(); this._sparkRO = null; } });
          }
          if (this._sparkRO) this._sparkRO.observe(canvas);
        }
      }
      if (!value && !label) {
        renderEmpty(this, "kpi");
      }
    }
  }
define("contour-kpi", ContourKpi);
