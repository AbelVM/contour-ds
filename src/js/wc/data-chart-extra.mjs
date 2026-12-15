import { setHTML, ContourBase, define, onDispose, warnBadJson, labelText } from './core.mjs';
import { loadRemote, remoteData, renderStates, renderEmpty, wireStates, remoteInvalidate, watchViewport, renderJsonError, clearJsonError } from './states.mjs';
import { smoothPath, polylinePoints } from './svg.mjs';
import { capBuffer } from './data-buffer.mjs';

/**
 * Comparison: web component wrapper.
 * Attributes: `divider`, `value`, `before`, `after`.
 */
class ContourComparison extends ContourBase {
    static get observed() { return ["divider", "value", "before", "after", "before-src", "after-src"]; }
    static get properties() { return { divider: { attribute: "divider" }, value: { attribute: "value" }, before: { attribute: "before" }, after: { attribute: "after" }, beforeSrc: { attribute: "before-src" }, afterSrc: { attribute: "after-src" } }; }
    render() {
      this.classList.add("c-comparison");
      this.setAttribute("role", "group");
      // R24-36: avoid clobbering author-provided aria-label; track auto-set value
      const name = "Comparison";
      const currentAria = this.getAttribute("aria-label");
      if (currentAria === null || currentAria === this._lastAutoAria) {
        this.setAttribute("aria-label", name);
        this._lastAutoAria = name;
      }
      if (!this.style.blockSize) this.style.blockSize = "12rem";
// R24-34: sync the divider's aria-valuenow from the value attribute at creation. The old code hardcoded "50", so a `value="70"` host rendered a divider that announced 50 — the aria value was frozen at the markup and only `setPos` (drag/keyboard) ever moved it.
      const v0 = this.getAttribute("value");
      this.style.setProperty("--comparison-pos", (v0 ?? "50") + "%");
      // Ensure two panes exist.
      const beforeLabel = this.getAttribute("before") ?? "Before";
      const afterLabel = this.getAttribute("after") ?? "After";
      if (!this.querySelector(".c-comparison__pane--before")) {
        const p = document.createElement("div");
        p.className = "c-comparison__pane c-comparison__pane--before";
        this.appendChild(p);
      }
      if (!this.querySelector(".c-comparison__pane:not(.c-comparison__pane--before)")) {
        const p = document.createElement("div");
        p.className = "c-comparison__pane";
        this.appendChild(p);
      }
      // R31-09: labels are overlays, never the pane's text content. An authored
      // image or map surface must survive every render.
      const media = (pane, src, side) => {
        if (!pane) return;
        let img = pane.querySelector(".c-comparison__media--" + side);
        if (src) {
          if (!img) { img = document.createElement("img"); img.className = "c-comparison__media c-comparison__media--" + side; img.alt = ""; pane.prepend(img); }
          if (img.getAttribute("src") !== src) img.setAttribute("src", src);
        } else if (img) {
          img.remove();
        }
      };
      media(this.querySelector(".c-comparison__pane--before"), this.getAttribute("before-src"), "before");
      media(this.querySelector(".c-comparison__pane:not(.c-comparison__pane--before)"), this.getAttribute("after-src"), "after");
      // Labels (CARTO-inspired): overlay the before/after text on each pane.
      const beforePane = this.querySelector(".c-comparison__pane--before");
      if (beforePane) {
        let lbl = beforePane.querySelector(".c-comparison__label--before");
        if (!lbl) { lbl = document.createElement("span"); lbl.className = "c-comparison__label c-comparison__label--before"; beforePane.appendChild(lbl); }
        lbl.textContent = beforeLabel;
      }
      const afterPane = this.querySelector(".c-comparison__pane:not(.c-comparison__pane--before)");
      if (afterPane) {
        let lbl = afterPane.querySelector(".c-comparison__label--after");
        if (!lbl) { lbl = document.createElement("span"); lbl.className = "c-comparison__label c-comparison__label--after"; afterPane.appendChild(lbl); }
        lbl.textContent = afterLabel;
      }
      const divider = this.getAttribute("divider");
      if (divider !== null) {
        const d = this.ensure(".c-comparison__divider", () => { const el = document.createElement("div"); el.className = "c-comparison__divider"; el.setAttribute("role", "slider"); el.setAttribute("aria-orientation", "vertical"); el.setAttribute("aria-valuemin", "0"); el.setAttribute("aria-valuemax", "100"); el.setAttribute("aria-valuenow", String(Math.round(parseFloat(v0 ?? "50")))); el.setAttribute("aria-label", labelText(this, "comparison-divider", "Comparison divider")); el.setAttribute("tabindex", "0"); return el; });
        if (divider) d.textContent = divider;
      } else {
        const d = this.querySelector(".c-comparison__divider");
        if (d) d.remove();
      }
    }
    enhance() {
      if (this._wiredComparison) return;
      this._wiredComparison = true;
      const divider = () => this.querySelector(".c-comparison__divider");
      const setPos = (pct) => {
        const clamped = Math.max(0, Math.min(100, pct));
        this.style.setProperty("--comparison-pos", clamped + "%");
        this.setAttribute("value", String(Math.round(clamped)));
        const divider = this.querySelector(".c-comparison__divider");
        if (divider) divider.setAttribute("aria-valuenow", String(Math.round(clamped)));
        this.dispatchEvent(new CustomEvent("contour:drag", { bubbles: true, composed: true, detail: { value: clamped } }));
      };
      let dragging = false;
      const onMove = (e) => {
        if (!dragging) return;
        const rect = this.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setPos(pct);
      };
      const onUp = () => { dragging = false; window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
      onDispose(this, () => { dragging = false; window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); });
// R24-34: touch support. The old `mousedown`+`mousemove` on `window` never fires on touch — the sheet's `touch-action: none` cancelled scroll and the divider was dead on touch. Pointer events cover mouse and touch in one API, and `setPointerCapture` keeps move/up following the finger when it leaves the divider (same pattern the brush uses).
      this.addEventListener("pointerdown", (e) => {
        const d = divider();
        if (!d || !d.contains(e.target)) return;
        dragging = true;
        try { this.setPointerCapture(e.pointerId); } catch (err) {}
        const rect = this.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setPos(pct);
        e.preventDefault();
      });
      this.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const rect = this.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setPos(pct);
      });
      const onPointerUp = () => { dragging = false; try { this.releasePointerCapture && this.releasePointerCapture(this._comparisonPointer); } catch (err) {} this._comparisonPointer = null; };
      this.addEventListener("pointerup", onPointerUp);
      this.addEventListener("pointercancel", onPointerUp);
      onDispose(this, () => { this.removeEventListener("pointerup", onPointerUp); this.removeEventListener("pointercancel", onPointerUp); });
      this.addEventListener("keydown", (e) => {
        const d = divider();
        if (!d || document.activeElement !== d) return;
        const cur = parseFloat(this.style.getPropertyValue("--comparison-pos")) || 50;
        // R24-34: Home/End were absent — a slider without them is an incomplete
        // keyboard contract. ArrowLeft/Right step, Home jumps to 0, End to 100.
        if (e.key === "ArrowLeft") { e.preventDefault(); setPos(cur - 5); }
        else if (e.key === "ArrowRight") { e.preventDefault(); setPos(cur + 5); }
        else if (e.key === "Home") { e.preventDefault(); setPos(0); }
        else if (e.key === "End") { e.preventDefault(); setPos(100); }
      });
    }
  }
  define("contour-comparison", ContourComparison);
/**
 * Streaming Chart: web component wrapper.
 * Attributes: `line`, `dot`, `values`, `interval`, `pause`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 *
 * Two data doors (R25-09, decision D7):
 *   `line`   — the low-level door: a precomputed SVG path `d` in the
 *              element's own viewBox `0 0 300 192` (x 0–300 left→right,
 *              y 0–192 top→bottom). `dot` is "x,y" in the same space.
 *   `values` — a JSON numeric array (attribute, `src` payload field, or the
 *              `values` JS property) the element turns into its own path via
 *              svg.mjs `smoothPath`/`polylinePoints` with {width:300,
 *              height:192}: x spread across the box, y normalised to the
 *              series' own min/max. The live dot defaults to the last point.
 * Precedence: `line` (authored or remote) wins when both are set; within the
 * values door, a pushed property > authored attribute > remote payload. An
 * explicit `dot` always wins over the computed last point. Pause/a11y is
 * R24-31; buffer/decimation is R24-88 — neither is touched here.
 */
class ContourStreamingChart extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["line", "dot", "values", "interval", "pause", "brownout", "brownout-level", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { line: { attribute: "line" }, dot: { attribute: "dot" }, interval: { attribute: "interval", type: Number }, pause: { attribute: "pause", type: Boolean }, src: { attribute: "src" } }; }
    // R25-09: the property door. A push re-renders; a read returns the numbers
    // actually drawn (empty when the `line` door is winning).
    get values() { return (this._valuesNums || []).slice(); }
    set values(v) {
      this._pushedValues = capBuffer(Array.isArray(v) ? v.map(Number).filter(Number.isFinite) : []);
      this.requestRender();
    }
    render() {
      clearJsonError(this);
      this.classList.add("c-streaming-chart");
      // R24-31: role=group (not img) since the chart has an interactive
      // pause/play button.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "streaming-chart", "Streaming chart"));
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
// R24-31: visible pause/play button with aria-pressed. The button is a generated node rebuilt every render, so re-apply the paused state from the host on every render instead of baking it into creation.
      let btn = this.querySelector(".c-streaming-chart__pause");
      if (!btn) {
        btn = document.createElement("button");
        btn.className = "c-btn c-btn--icon c-btn--ghost c-btn--sm c-streaming-chart__pause";
        btn.type = "button";
        this.appendChild(btn);
      }
      const paused = !!this._streamPausedByUser;
      btn.setAttribute("aria-pressed", String(paused));
      btn.setAttribute("aria-label", paused ? labelText(this, "play-stream", "Play stream") : labelText(this, "pause-stream", "Pause stream"));
      setHTML(btn, paused
        ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-play" /></svg>'
        : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pause" /></svg>');
      wireStates(this);
      loadRemote(this, ["line", "values"]);
      if (renderStates(this, "streaming-chart")) return;
      let line = remoteData(this, "line");
      let dot = remoteData(this, "dot");
// R25-09: values door — `line` wins; pushed property > attribute/remote; geometry via svg.mjs helpers in 300×192 viewBox.
      let nums = this._pushedValues;
      if (nums === undefined) {
        nums = null;
        const raw = remoteData(this, "values");
        if (raw) {
          try {
            const p = JSON.parse(raw);
            if (Array.isArray(p)) nums = p;
            else { warnBadJson(this, "values", new Error("not an array")); renderJsonError(this, "streaming-chart", "values"); }
          } catch (e) { warnBadJson(this, "values", e); renderJsonError(this, "streaming-chart", "values"); }
        }
      }
      nums = capBuffer((nums || []).map(Number).filter(Number.isFinite));
      this._valuesNums = [];
      if (!line && nums.length > 1) {
        line = smoothPath(nums, { width: 300, height: 192 });
        this._valuesNums = nums;
        if (!dot) {
          const pts = polylinePoints(nums, { width: 300, height: 192 }).split(" ");
          dot = pts[pts.length - 1];
        }
      }
      if (!line) {
        // R31-43: remove only the chart's own plot SVG, never the pause button's
        // icon (`this.querySelector("svg")` matched the button's 24×24 glyph).
        const svg = this.querySelector(":scope > .c-streaming-chart__plot");
        if (svg) svg.remove();
        renderEmpty(this, "streaming-chart");
        return;
      }
      if (line) {
        // R31-43: the plot is its own direct-child SVG. The pause button carries
        // its own icon SVG; painting the line into that (the old `querySelector
        // ("svg")`) drew the series inside the 24×24 control.
        let svg = this.querySelector(":scope > .c-streaming-chart__plot");
        if (!svg) {
          svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("class", "c-streaming-chart__plot");
          svg.setAttribute("viewBox", "0 0 300 192");
          svg.setAttribute("aria-hidden", "true");
          this.appendChild(svg);
        }
        let path = svg.querySelector(".c-streaming-chart__line");
        if (!path) {
          path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("class", "c-streaming-chart__line");
          svg.appendChild(path);
        }
        path.setAttribute("d", line);
// Live dot is decorative motion (shed ≥2); line is mark (survives all levels); pause control never shed (WCAG 2.2.2).
        if (dot && !this.shed("dot", 2)) {
          let circle = svg.querySelector(".c-streaming-chart__live-dot");
          if (!circle) {
            circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("class", "c-streaming-chart__live-dot");
            circle.setAttribute("r", "4");
            svg.appendChild(circle);
          }
          const parts = dot.split(/[ ,]+/);
          if (parts.length >= 2) {
            circle.setAttribute("cx", parts[0]);
            circle.setAttribute("cy", parts[1]);
          }
        } else {
          const circle = svg.querySelector(".c-streaming-chart__live-dot");
          if (circle) circle.remove();
        }
      }
    }
    enhance() {
// Stream cadence (BY-40). The layer had no timer at all — the literal gap the row names — so the chart gets its own `interval` loop rather than a second clock inside the loader. Each tick emits contour:tick and, when a src is present, re-validates through the loader's own cache path (remoteInvalidate + requestRender — the two steps the loader's refresh tick performs), so the shared cache and abort semantics stay the loader's. The loader's `refresh` attribute is NOT written here: an attribute a component writes to itself must never be observed, or the write re-enters render (measured by the gate). `pause` stops the loop; `interval` growth is clamped to the loader's own 1 s floor so the two cannot disagree.
      const sync = () => {
        const seconds = parseFloat(this.getAttribute("interval") || "");
        const want = Number.isFinite(seconds) && seconds > 0 && !this.hasAttribute("pause") && !this._streamPausedByUser && this._viewVisible !== false && this._tabVisible !== false;
        if (want === this._streamRunning) return;
        this._streamRunning = want;
        if (this._streamTimer !== undefined) { clearInterval(this._streamTimer); this._streamTimer = undefined; }
        this.dispatchEvent(new CustomEvent("contour:stream-state", { detail: { running: want }, bubbles: true, composed: true }));
        if (!want) return;
        this._streamTimer = setInterval(() => {
          if (!this.isConnected || this.hasAttribute("pause")) return;
          this._streamFrame += 1;
          // R34-54: each tick carries its sequence (frame), emit timestamp and
          // the expected interval, so a consumer can detect a gap (a missing
          // tick beyond `interval`) and a stall (no tick for N intervals)
          // without a second clock.
          this.dispatchEvent(new CustomEvent("contour:tick", { detail: { frame: this._streamFrame, timestamp: Date.now(), interval: Math.max(1000, seconds * 1000) }, bubbles: true, composed: true }));
          const src = this.getAttribute("src");
          if (src) { remoteInvalidate(src); this.requestRender(); }
        }, Math.max(1000, seconds * 1000));
      };
      sync();
// Pause the stream while the chart is off-screen (B3-22): watchViewport is the loader's own visibility seam, so the stream reuses it instead of a second observer. A user-set `pause` still wins; this only adds an off-screen pause on top.
      if (!this._wiredStreamView) {
        this._wiredStreamView = true;
        this._viewVisible = true;
        watchViewport(this);
        this.addEventListener("contour:view-enter", () => { this._viewVisible = true; sync(); });
        this.addEventListener("contour:view-leave", () => { this._viewVisible = false; sync(); });
      }
      // The base re-runs enhance after every render, so interval/pause changes
      // are picked up by sync() above; the timer itself is owned exactly once.
      if (this._wiredStream) return;
      this._wiredStream = true;
      this._streamFrame = 0;
      // R33-72: pause the stream while the tab is hidden (visibilitychange), and
      // resume when it returns. The document listener is removed on dispose.
      this._tabVisible = !document.hidden;
      const onVis = () => { this._tabVisible = !document.hidden; sync(); };
      this.listen(document, "visibilitychange", onVis);
      onDispose(this, () => { if (this._streamTimer !== undefined) { clearInterval(this._streamTimer); this._streamTimer = undefined; } });
// Keyboard: Space/Enter toggles pause (BY-08); internal flag prevents re-render re-entry.
      this._streamPausedByUser = false;
// Delegate pause/play click on host: generated button dies on re-render; host listener survives (rule 12).
      this.addEventListener("click", (e) => {
        const target = e.target;
        const b = this.querySelector(".c-streaming-chart__pause");
        if (!b || (target !== b && !b.contains(target))) return;
        e.preventDefault();
        this._streamPausedByUser = !this._streamPausedByUser;
        b.setAttribute("aria-pressed", String(this._streamPausedByUser));
        b.setAttribute("aria-label", this._streamPausedByUser ? "Play stream" : "Pause stream");
        setHTML(b, this._streamPausedByUser
          ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-play" /></svg>'
          : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pause" /></svg>');
        if (this._streamPausedByUser) {
          this.setAttribute("data-user-paused", "");
          this.setAttribute("data-motion", "paused");
        } else {
          this.removeAttribute("data-user-paused");
          this.removeAttribute("data-motion");
        }
        sync();
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          this._streamPausedByUser = !this._streamPausedByUser;
          if (this._streamPausedByUser) {
            this.setAttribute("data-user-paused", "");
            this.setAttribute("data-motion", "paused");
          } else {
            this.removeAttribute("data-user-paused");
            this.removeAttribute("data-motion");
          }
          const btn = this.querySelector(".c-streaming-chart__pause");
          if (btn) {
            btn.setAttribute("aria-pressed", String(this._streamPausedByUser));
            btn.setAttribute("aria-label", this._streamPausedByUser ? "Play stream" : "Pause stream");
          }
          sync();
        }
      });
    }
  }
define("contour-streaming-chart", ContourStreamingChart);
// R31-129: a static reference rule (line or band) with a label, overlaid on a
// chart. The consumer positions it (absolute) and sets value/direction/label;
// the rule draws the mark and the label, never the data.
class ContourReferenceRule extends ContourBase {
    static get observed() { return ["value", "direction", "label", "band"]; }
    static get properties() { return { value: { attribute: "value" }, direction: { attribute: "direction" }, label: { attribute: "label" }, band: { attribute: "band" } }; }
    render() {
      this.classList.add("c-reference-rule");
      const dir = this.getAttribute("direction") || "horizontal";
      this.setAttribute("data-direction", dir);
      let line = this.querySelector(".c-reference-rule__line");
      if (!line) { line = document.createElement("div"); line.className = "c-reference-rule__line"; this.appendChild(line); }
      const band = this.getAttribute("band");
      if (band) this.setAttribute("data-band", band); else this.removeAttribute("data-band");
      const label = this.getAttribute("label");
      let lab = this.querySelector(".c-reference-rule__label");
      if (label) {
        if (!lab) { lab = document.createElement("span"); lab.className = "c-reference-rule__label"; this.appendChild(lab); }
        lab.textContent = label;
      } else if (lab) lab.remove();
    }
  }
  define("contour-reference-rule", ContourReferenceRule);

/**
 * Small Multiples (R33-45): a grid of charts that share axes. Attributes:
 * `columns` (grid column count), `label` and `multiples`. Slotted charts are
 * laid out in a responsive grid; the group is the shared-axis frame, the
 * children are the individual multiples.
 *
 * Data contract (U4): `multiples` is a JSON array of
 * `{ label, points, key?, value? }`. When it is present the frame renders one
 * cell per entry — a caption and an inline sparkline — so a consumer can drive
 * the grid from data without hand-authoring a child per multiple. Each cell is
 * a focusable `role="button"` that emits `contour:select` with
 * `{ index, key, label, value }`, where `value` defaults to the entry's last
 * finite point. When `multiples` is absent the frame is layout-only and slotted
 * children supply the marks, so the two forms are alternatives: a child that
 * selects bubbles its own `contour:select` through the frame, and a page still
 * listens once.
 */
class ContourSmallMultiples extends ContourBase {
    static get observed() { return ["columns", "label", "multiples"]; }
    static get properties() { return { columns: { attribute: "columns", type: Number }, label: { attribute: "label" }, multiples: { attribute: "multiples" } }; }
    render() {
      this.classList.add("c-small-multiples");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      const label = this.getAttribute("label");
      if (label) this.setAttribute("aria-label", label); else this.removeAttribute("aria-label");
      const cols = this.getAttribute("columns");
      if (cols) this.style.setProperty("--sm-cols", cols); else this.style.removeProperty("--sm-cols");
      this._smEntries = null;
      const raw = this.getAttribute("multiples");
      if (!raw) return;
      let parsed;
      try { parsed = JSON.parse(raw); } catch (e) { return; } // malformed JSON leaves the frame layout-only
      if (!Array.isArray(parsed)) return;
      this._smEntries = parsed;
      // Authored cells win (P18): host-authored contour-sparkline cells are kept; generated cells only fill when none authored.
      const authoredCells = Array.from(this.querySelectorAll(":scope > .c-small-multiples__cell, :scope > contour-sparkline"));
      if (!authoredCells.length) parsed.forEach((entry, i) => this._renderCell(entry, i));
    }
    _renderCell(entry, index) {
      const item = entry && typeof entry === "object" ? entry : {};
      const points = Array.isArray(item.points) ? item.points.filter(Number.isFinite) : [];
      const name = item.label != null ? String(item.label) : `Multiple ${index + 1}`;
      const cell = document.createElement("figure");
      cell.className = "c-small-multiples__cell";
      cell.setAttribute("data-sm-index", String(index));
      cell.setAttribute("role", "button");
      cell.setAttribute("tabindex", "0");
      cell.setAttribute("aria-label", name);
      const cap = document.createElement("figcaption");
      cap.className = "c-small-multiples__label";
      cap.textContent = name;
      cell.appendChild(cap);
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "c-small-multiples__mark");
      svg.setAttribute("viewBox", "0 0 100 30");
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      if (points.length >= 2) {
        const min = Math.min(...points);
        const range = (Math.max(...points) - min) || 1;
        const n = points.length;
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", points.map((p, i) => (i === 0 ? "M" : "L") + " " + (i * 100 / (n - 1)) + " " + (30 - ((p - min) / range) * 30)).join(" "));
        svg.appendChild(path);
      }
      cell.appendChild(svg);
      this.appendChild(cell);
    }
    enhance() {
      if (this._wiredSmallMultiples) return;
      this._wiredSmallMultiples = true;
      // Delegated on the host (rule 12): render() rebuilds the cells on every
      // attribute change, so a listener bound to a cell would be lost.
      const select = (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-small-multiples__cell[data-sm-index]") : null;
        if (!cell || !this.contains(cell)) return;
        const index = Number(cell.getAttribute("data-sm-index"));
        const entry = (this._smEntries || [])[index] || {};
        const points = Array.isArray(entry.points) ? entry.points.filter(Number.isFinite) : [];
        const value = entry.value != null ? entry.value : (points.length ? points[points.length - 1] : null);
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: {
          index,
          key: entry.key != null ? entry.key : null,
          label: entry.label != null ? String(entry.label) : "",
          value,
        } }));
      };
      this.addEventListener("click", select);
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const cell = e.target && e.target.closest ? e.target.closest(".c-small-multiples__cell[data-sm-index]") : null;
        if (!cell || !this.contains(cell)) return;
        e.preventDefault();
        select(e);
      });
    }
  }
  define("contour-small-multiples", ContourSmallMultiples);
