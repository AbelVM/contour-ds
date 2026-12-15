import { setHTML, ContourBase, define, navKey, isRtl, safeColor, warnBadJson, labelText, contourId } from './core.mjs';
import { SHAPES } from './map-shared.mjs';

// R31-131: a collapsible map overlay legend. Composes a legend list + a
// toggle head; the engine owns the layers, the legend only shows their names.
// U6: `ramp` (a colour/token, or a JSON array of colour stops) draws a value
// ramp above the list, and `breaks` (a JSON array or comma list) labels its
// axis — the continuous counterpart to the discrete `items`, mirroring
// `contour-legend`'s `ramp`/`breaks` contract.
class ContourMapLegend extends ContourBase {
    static get observed() { return ["items", "label", "collapsed", "selectable", "ramp", "breaks", "placed", "candidate", "dropped"]; }
    static get properties() { return { items: { attribute: "items" }, label: { attribute: "label" }, collapsed: { attribute: "collapsed", type: Boolean }, selectable: { attribute: "selectable", type: Boolean }, ramp: { attribute: "ramp" }, breaks: { attribute: "breaks" }, placed: { attribute: "placed", type: Number }, candidate: { attribute: "candidate", type: Number }, dropped: { attribute: "dropped", type: Number } }; }
    render() {
      this.classList.add("c-map-legend");
      const label = this.getAttribute("label") || labelText(this, "legend", "Legend");
      const head = this.ensure(".c-map-legend__head", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-map-legend__head"; return b; });
      setHTML(head, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-layers" /></svg>');
      head.appendChild(document.createTextNode(" " + label));
      const collapsed = this.hasAttribute("collapsed");
      head.setAttribute("aria-expanded", collapsed ? "false" : "true");
      let items = [];
      try { const p = JSON.parse(this.getAttribute("items") || "[]"); if (Array.isArray(p)) items = p; } catch (e) { /* empty */ }
      const list = this.ensure(".c-map-legend__list", () => { const l = document.createElement("ul"); l.className = "c-map-legend__list"; return l; });
      setHTML(list, "");
      // U6: a value ramp with break labels is the continuous counterpart to the
      // discrete item list, so a layer's quantitative scale reads in place. It
      // mirrors `contour-legend`'s `ramp`/`breaks` contract: `ramp` is a single
      // colour/token or a JSON array of colour stops (a multi-stop ramp), and
      // `breaks` is a JSON array (or comma list) of axis labels. The discrete
      // `items` list and the ramp are independent — use either or both.
      const rampAttr = this.getAttribute("ramp");
      const breaksAttr = this.getAttribute("breaks");
      let rampEl = this.querySelector(".c-map-legend__ramp");
      let breaksEl = this.querySelector(".c-map-legend__breaks");
      if (rampAttr) {
        if (!rampEl) { rampEl = document.createElement("div"); rampEl.className = "c-map-legend__ramp"; this.insertBefore(rampEl, list); }
        let stops = null;
        try { const p = JSON.parse(rampAttr); if (Array.isArray(p)) stops = p; } catch (e) { /* single colour */ }
        if (stops) {
          const colors = stops.map(safeColor).filter(Boolean);
          rampEl.style.background = colors.length >= 2 ? "linear-gradient(90deg, " + colors.join(", ") + ")" : (colors[0] || "");
        } else {
          rampEl.style.background = safeColor(rampAttr);
        }
        if (!breaksEl) { breaksEl = document.createElement("div"); breaksEl.className = "c-map-legend__breaks"; rampEl.after(breaksEl); }
        setHTML(breaksEl, "");
        let breaks = null;
        if (breaksAttr) { try { breaks = JSON.parse(breaksAttr); } catch (e) { breaks = breaksAttr.split(",").map((s) => s.trim()); } }
        if (Array.isArray(breaks)) {
          breaks.forEach((b) => { const s = document.createElement("span"); s.textContent = String(b); breaksEl.appendChild(s); });
        }
      } else {
        if (rampEl) rampEl.remove();
        if (breaksEl) breaksEl.remove();
      }
      // Layer visibility is a selection, not a second data model: `selectable`
      // turns each row into a toggle that emits `contour:select`, so a page can
      // show/hide a layer without reading the legend's DOM.
      const selectable = this.hasAttribute("selectable");
      this.classList.toggle("c-map-legend--interactive", selectable);
      // A <ul> whose children are role=button is not a list; switch the list to
      // a labelled group so the ARIA children stay valid in the toggling form.
      if (selectable) {
        list.setAttribute("role", "group");
        list.setAttribute("aria-label", label);
      } else {
        list.removeAttribute("role");
        list.removeAttribute("aria-label");
      }
      if (!collapsed) {
        items.forEach((it) => {
          const name = typeof it === "string" ? it : (it.label || it.name || "");
          const color = (typeof it === "object" && it) ? it.color : null;
          const li = document.createElement("li");
          li.className = "c-map-legend__item";
          if (selectable) {
            li.setAttribute("role", "button");
            li.setAttribute("tabindex", "-1");
            li.dataset.key = name;
            const off = this._mapLegendHidden && this._mapLegendHidden.has(name);
            li.setAttribute("aria-pressed", off ? "false" : "true");
          }
          const shape = (typeof it === "object" && it && it.shape) ? String(it.shape) : "";
          if (color || SHAPES.has(shape)) {
            const sw = document.createElement("span");
            sw.className = "c-map-legend__swatch";
            if (SHAPES.has(shape)) sw.classList.add("c-swatch--" + shape);
            if (color) { if (SHAPES.has(shape)) sw.style.color = color; else sw.style.setProperty("--c", color); }
            li.appendChild(sw);
          }
          li.appendChild(document.createTextNode(" " + name));
          list.appendChild(li);
        });
        if (selectable) {
          const rows = list.querySelectorAll(".c-map-legend__item");
          rows.forEach((row, i) => row.setAttribute("tabindex", i === 0 ? "0" : "-1"));
        }
      }
      // U-81: label-collision/capacity accounting. A dense map drops labels that
      // would overlap; the legend reports placed/candidate/dropped counts and an
      // accessible sentence so the reader knows the map is not showing every
      // label. Rendered only when the host supplies the counts.
      const placed = Number(this.getAttribute("placed"));
      const candidate = Number(this.getAttribute("candidate"));
      const dropped = Number(this.getAttribute("dropped"));
      const hasCollision = [placed, candidate, dropped].some((n) => Number.isFinite(n) && n > 0);
      let collisionEl = this.querySelector(".c-map-legend__collision");
      if (hasCollision) {
        if (!collisionEl) { collisionEl = document.createElement("div"); collisionEl.className = "c-map-legend__collision"; this.appendChild(collisionEl); }
        collisionEl.setAttribute("role", "status");
        collisionEl.setAttribute("aria-live", "polite");
        const parts = [];
        if (Number.isFinite(placed)) parts.push(labelText(this, "placed", "{n} placed").replace("{n}", String(placed)));
        if (Number.isFinite(candidate)) parts.push(labelText(this, "candidate", "{n} candidates").replace("{n}", String(candidate)));
        if (Number.isFinite(dropped)) parts.push(labelText(this, "dropped", "{n} dropped").replace("{n}", String(dropped)));
        collisionEl.textContent = parts.join(", ");
      } else if (collisionEl) {
        collisionEl.remove();
      }
    }
    enhance() {
      if (this._wiredMapLegend) return;
      this._wiredMapLegend = true;
      const rows = () => Array.from(this.querySelectorAll(".c-map-legend__item"));
      const toggle = (row) => {
        const key = row.dataset.key || row.textContent.trim();
        const hidden = this._mapLegendHidden || (this._mapLegendHidden = new Set());
        const next = !hidden.has(key);
        if (next) hidden.add(key);
        else hidden.delete(key);
        row.setAttribute("aria-pressed", next ? "false" : "true");
        this.dispatchEvent(new CustomEvent("contour:select", {
          bubbles: true,
          composed: true,
          detail: { index: rows().indexOf(row), key, label: key, value: !next },
        }));
      };
      this.listen(this, "click", (e) => {
        const h = e.target && e.target.closest ? e.target.closest(".c-map-legend__head") : null;
        if (h && this.contains(h)) { this.toggleAttribute("collapsed"); return; }
        if (!this.hasAttribute("selectable")) return;
        const row = e.target && e.target.closest ? e.target.closest(".c-map-legend__item") : null;
        if (!row || !this.contains(row)) return;
        toggle(row);
      });
      this.listen(this, "keydown", (e) => {
        if (!this.hasAttribute("selectable")) return;
        const row = e.target && e.target.closest ? e.target.closest(".c-map-legend__item") : null;
        if (!row || !this.contains(row)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle(row);
          return;
        }
        const all = rows();
        navKey(e, all, {
          wrap: false,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => all.forEach((n, j) => n.setAttribute("tabindex", j === i ? "0" : "-1")),
        });
      });
    }
  }
  define("contour-map-legend", ContourMapLegend);

  // R37-027: choropleth breaks legend — the breaks editor ContourMapLegend's
  // ramp lacks. Renders class rows (swatch + label + count) from `classes`, a
  // histogram from `histogram` ([{from, to, count}], skipped when absent), one
  // range handle per interior break (`breaks` is the full edge list, endpoints
  // included, so the handles are breaks.slice(1, -1)), and the classification
  // method switch (`method`: quantile | equal | natural). A handle change
  // emits contour:break-change {breaks, value, index} with the updated full
  // edge list; a method switch emits contour:break-change {method, breaks}
  // and updates pressed state in place (method is controlled, like breaks);
  // toggling a class row emits
  // contour:select {index, key, label, value}. `breaks` is controlled — the
  // consumer owns the array (and recomputes classes on a method switch) and
  // writes it back; this element never writes its own `breaks`.
  const CHOROPLETH_METHODS = [
    { value: "quantile", label: "Quantile" },
    { value: "equal", label: "Equal interval" },
    { value: "natural", label: "Natural breaks" },
  ];
  const choroplethMethod = (host) => {
    const raw = String(host.getAttribute("method") || "quantile").toLowerCase();
    return CHOROPLETH_METHODS.some((m) => m.value === raw) ? raw : "quantile";
  };
  const parseChoroplethBreaks = (host) => {
    const raw = host.getAttribute("breaks");
    if (!raw) return [];
    let nums = [];
    try {
      const p = JSON.parse(raw);
      if (Array.isArray(p)) nums = p.map(Number).filter(Number.isFinite);
      else warnBadJson(host, "breaks", new Error("expected an array"));
    } catch (e) {
      nums = raw.split(",").map((s) => Number(s.trim())).filter(Number.isFinite);
      if (!nums.length) warnBadJson(host, "breaks", e);
    }
    return [...new Set(nums)].sort((a, b) => a - b);
  };
  const parseChoroplethArray = (host, name) => {
    const raw = host.getAttribute(name);
    if (!raw) return [];
    try {
      const p = JSON.parse(raw);
      if (Array.isArray(p)) return p;
      warnBadJson(host, name, new Error("expected an array"));
      return [];
    } catch (e) {
      warnBadJson(host, name, e);
      return [];
    }
  };
  class ContourChoroplethLegend extends ContourBase {
    static get observed() { return ["breaks", "classes", "method", "label", "histogram", "min", "max"]; }
    static get properties() { return { breaks: { attribute: "breaks" }, classes: { attribute: "classes" }, method: { attribute: "method" }, label: { attribute: "label" }, histogram: { attribute: "histogram" }, min: { attribute: "min", type: Number }, max: { attribute: "max", type: Number } }; }
    render() {
      this.classList.add("c-choropleth-legend");
      const label = this.getAttribute("label") || labelText(this, "choropleth-legend", "Choropleth breaks");
      const head = this.ensure(".c-choropleth-legend__head", () => { const h = document.createElement("div"); h.className = "c-choropleth-legend__head"; return h; });
      const title = this.ensure(".c-choropleth-legend__title", () => { const s = document.createElement("span"); s.className = "c-choropleth-legend__title"; return s; });
      title.textContent = label;
      if (!head.contains(title)) head.appendChild(title);
      const breaks = parseChoroplethBreaks(this);
      const classes = parseChoroplethArray(this, "classes").filter((c) => c && typeof c === "object");
      const method = choroplethMethod(this);
      const methods = this.ensure(".c-choropleth-legend__methods", () => { const g = document.createElement("div"); g.className = "c-segmented c-choropleth-legend__methods"; return g; });
      methods.setAttribute("role", "group");
      methods.setAttribute("aria-label", labelText(this, "classification-method", "Classification method"));
      setHTML(methods, "");
      CHOROPLETH_METHODS.forEach((m) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "c-segmented__option c-choropleth-legend__method";
        btn.dataset.method = m.value;
        btn.setAttribute("aria-pressed", m.value === method ? "true" : "false");
        btn.textContent = m.label;
        methods.appendChild(btn);
      });
      const numAttr = (name) => {
        const raw = this.getAttribute(name);
        return raw === null || raw === "" ? NaN : Number(raw);
      };
      const minAttr = numAttr("min");
      const maxAttr = numAttr("max");
      const histogram = parseChoroplethArray(this, "histogram")
        .map((b) => (b && typeof b === "object" ? { from: Number(b.from), to: Number(b.to), count: Number(b.count) } : null))
        .filter((b) => b && Number.isFinite(b.from) && Number.isFinite(b.to) && b.to > b.from && Number.isFinite(b.count) && b.count >= 0);
      let histEl = this.querySelector(".c-choropleth-legend__histogram");
      if (histogram.length) {
        if (!histEl) {
          histEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          histEl.classList.add("c-choropleth-legend__histogram");
          this.appendChild(histEl);
        }
        const dataMin = Number.isFinite(minAttr) ? minAttr : Math.min(...histogram.map((b) => b.from), ...(breaks.length ? [breaks[0]] : []));
        const dataMax = Number.isFinite(maxAttr) ? maxAttr : Math.max(...histogram.map((b) => b.to), ...(breaks.length ? [breaks[breaks.length - 1]] : []));
        if (Number.isFinite(dataMin) && Number.isFinite(dataMax) && dataMax > dataMin) {
          histEl.setAttribute("viewBox", "0 0 100 40");
          histEl.setAttribute("preserveAspectRatio", "none");
          histEl.setAttribute("aria-hidden", "true");
          histEl.setAttribute("focusable", "false");
          setHTML(histEl, "");
          const maxCount = Math.max(...histogram.map((b) => b.count), 1);
          const px = (v) => String(Math.round((((v - dataMin) / (dataMax - dataMin)) * 100) * 100) / 100);
          histogram.forEach((b) => {
            const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            const h = (b.count / maxCount) * 40;
            rect.setAttribute("x", px(b.from));
            rect.setAttribute("y", String(Math.round((40 - h) * 100) / 100));
            rect.setAttribute("width", px(b.to) - px(b.from) > 0 ? String(Math.round((px(b.to) - px(b.from)) * 100) / 100) : "0");
            rect.setAttribute("height", String(Math.round(h * 100) / 100));
            histEl.appendChild(rect);
          });
          breaks.slice(1, -1).forEach((v) => {
            if (v <= dataMin || v >= dataMax) return;
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.classList.add("c-choropleth-legend__histogram-break");
            line.setAttribute("x1", px(v));
            line.setAttribute("x2", px(v));
            line.setAttribute("y1", "0");
            line.setAttribute("y2", "40");
            histEl.appendChild(line);
          });
        } else if (histEl) {
          histEl.remove();
          histEl = null;
        }
      } else if (histEl) {
        histEl.remove();
      }
      const classLabel = (i) => {
        const c = classes[i];
        return c ? String(c.label || c.name || `Class ${i + 1}`) : `Class ${i + 1}`;
      };
      const interior = breaks.slice(1, -1);
      let breaksBox = this.querySelector(".c-choropleth-legend__breaks");
      if (interior.length) {
        if (!breaksBox) { breaksBox = document.createElement("div"); breaksBox.className = "c-choropleth-legend__breaks"; this.appendChild(breaksBox); }
        setHTML(breaksBox, "");
        const rangeMin = Number.isFinite(minAttr) ? minAttr : breaks[0];
        const rangeMax = Number.isFinite(maxAttr) ? maxAttr : breaks[breaks.length - 1];
        if (!this._choroplethId) this._choroplethId = contourId("contour-choropleth-legend");
        interior.forEach((v, i) => {
          const breakIndex = i + 1;
          const id = `${this._choroplethId}-break-${breakIndex}`;
          const row = document.createElement("div");
          row.className = "c-choropleth-legend__break";
          const breakHead = document.createElement("div");
          breakHead.className = "c-choropleth-legend__break-head";
          const lab = document.createElement("label");
          lab.className = "c-choropleth-legend__break-label";
          lab.htmlFor = id;
          lab.textContent = `Break ${breakIndex}`;
          const out = document.createElement("span");
          out.className = "c-choropleth-legend__break-value";
          out.textContent = String(v);
          breakHead.append(lab, out);
          const input = document.createElement("input");
          input.type = "range";
          input.className = "c-choropleth-legend__break-input";
          input.id = id;
          input.dataset.index = String(breakIndex);
          input.min = String(rangeMin);
          input.max = String(rangeMax);
          input.step = "any";
          input.value = String(v);
          input.setAttribute("aria-label", `Break between ${classLabel(breakIndex - 1)} and ${classLabel(breakIndex)}`);
          row.append(breakHead, input);
          breaksBox.appendChild(row);
        });
      } else if (breaksBox) {
        breaksBox.remove();
      }
      let list = this.querySelector(".c-choropleth-legend__classes");
      if (classes.length) {
        if (!list) { list = document.createElement("ul"); list.className = "c-choropleth-legend__classes"; this.appendChild(list); }
        // No role="group" on the <ul>: it would strip list semantics and
        // orphan the <li> children (axe listitem). The title above names the
        // list in reading order.
        setHTML(list, "");
        const hidden = this._choroplethHidden;
        classes.forEach((c, i) => {
          const name = String(c.label || c.name || `Class ${i + 1}`);
          const li = document.createElement("li");
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "c-choropleth-legend__class";
          btn.dataset.index = String(i);
          btn.dataset.key = name;
          btn.setAttribute("aria-pressed", hidden && hidden.has(name) ? "false" : "true");
          const sw = document.createElement("span");
          sw.className = "c-choropleth-legend__swatch";
          sw.setAttribute("aria-hidden", "true");
          sw.style.setProperty("--c", safeColor(c.color) || `var(--chart-seq-${(i % 7) + 1})`);
          const labEl = document.createElement("span");
          labEl.className = "c-choropleth-legend__class-label";
          labEl.textContent = name;
          btn.appendChild(sw);
          btn.appendChild(labEl);
          if (c.count !== undefined && c.count !== null && String(c.count) !== "") {
            const cnt = document.createElement("span");
            cnt.className = "c-choropleth-legend__class-count";
            cnt.textContent = String(c.count);
            btn.appendChild(cnt);
          }
          li.appendChild(btn);
          list.appendChild(li);
        });
      } else if (list) {
        list.remove();
      }
    }
    enhance() {
      if (this._wiredChoroplethLegend) return;
      this._wiredChoroplethLegend = true;
      // Delegated on the host (AGENTS rule 12): re-renders rebuild the
      // buttons/inputs, so every listener lives here and looks nodes up
      // per event.
      this.listen(this, "click", (e) => {
        const methodBtn = e.target && e.target.closest ? e.target.closest(".c-choropleth-legend__method") : null;
        if (methodBtn && this.contains(methodBtn)) {
          const method = String(methodBtn.dataset.method || "");
          if (CHOROPLETH_METHODS.some((m) => m.value === method) && method !== choroplethMethod(this)) {
            this.dispatchEvent(new CustomEvent("contour:break-change", {
              bubbles: true,
              composed: true,
              detail: { method, breaks: parseChoroplethBreaks(this) },
            }));
            // Controlled (like breaks): never write our own observed `method`
            // attribute — that re-enters render via attributeChangedCallback
            // (wc-contract re-entrancy arm). Pressed state updates in place;
            // the consumer owns the attribute and writes it back.
            this.querySelectorAll(".c-choropleth-legend__method").forEach((b) => {
              b.setAttribute("aria-pressed", String(b.dataset.method === method));
            });
          }
          return;
        }
        const row = e.target && e.target.closest ? e.target.closest(".c-choropleth-legend__class") : null;
        if (!row || !this.contains(row)) return;
        const key = row.dataset.key || row.textContent.trim();
        const hidden = this._choroplethHidden || (this._choroplethHidden = new Set());
        const pressed = row.getAttribute("aria-pressed") !== "true";
        if (pressed) hidden.delete(key);
        else hidden.add(key);
        row.setAttribute("aria-pressed", String(pressed));
        this.dispatchEvent(new CustomEvent("contour:select", {
          bubbles: true,
          composed: true,
          detail: { index: Number(row.dataset.index || 0), key, label: key, value: pressed },
        }));
      });
      this.listen(this, "change", (e) => {
        const input = e.target;
        if (!input || !input.classList || !input.classList.contains("c-choropleth-legend__break-input") || !this.contains(input)) return;
        const index = Number(input.dataset.index);
        if (!Number.isFinite(index)) return;
        const breaks = parseChoroplethBreaks(this);
        if (index < 1 || index > breaks.length - 2) return;
        let value = Number(input.value);
        if (!Number.isFinite(value)) return;
        const prev = breaks[index - 1];
        const next = breaks[index + 1];
        if (Number.isFinite(prev)) value = Math.max(value, prev);
        if (Number.isFinite(next)) value = Math.min(value, next);
        if (String(value) !== input.value) input.value = String(value);
        breaks[index] = value;
        const row = input.closest(".c-choropleth-legend__break");
        const out = row ? row.querySelector(".c-choropleth-legend__break-value") : null;
        if (out) out.textContent = String(value);
        this.dispatchEvent(new CustomEvent("contour:break-change", {
          bubbles: true,
          composed: true,
          detail: { breaks, value, index },
        }));
      });
    }
  }
  define("contour-choropleth-legend", ContourChoroplethLegend);

  // R37-026: route panel — itinerary chrome for a computed route. The engine
  // computes legs (Libreship's omt-router adapter); this element renders them
  // from a `legs` JSON array ({mode, label/instruction, distance, duration,
  // steps?: [{instruction, distance}]}) and emits contour:route-select
  // {index, mode, label} when a leg is chosen. Steps expand in place.
  const ROUTE_MODE_ICONS = { walk: "i-footprints", bike: "i-bike", drive: "i-car", transit: "i-bus" };
  class ContourRoutePanel extends ContourBase {
    static get observed() { return ["legs", "label", "summary"]; }
    static get properties() { return { legs: { attribute: "legs" }, label: { attribute: "label" }, summary: { attribute: "summary" } }; }
    render() {
      this.classList.add("c-route-panel");
      const label = this.getAttribute("label") || labelText(this, "route", "Route");
      const head = this.ensure(".c-route-panel__head", () => { const h = document.createElement("div"); h.className = "c-route-panel__head"; return h; });
      const title = this.ensure(".c-route-panel__title", () => { const s = document.createElement("span"); s.className = "c-route-panel__title"; return s; });
      title.textContent = label;
      if (!head.contains(title)) head.appendChild(title);
      let legs = [];
      try { const p = JSON.parse(this.getAttribute("legs") || "[]"); if (Array.isArray(p)) legs = p; } catch (e) { warnBadJson(this, "legs"); }
      const list = this.ensure(".c-route-panel__legs", () => { const l = document.createElement("ul"); l.className = "c-route-panel__legs"; return l; });
      setHTML(list, "");
      const active = typeof this._routeActive === "number" ? this._routeActive : -1;
      legs.forEach((leg, i) => {
        if (!leg || typeof leg !== "object") return;
        const mode = String(leg.mode || "");
        const legLabel = String(leg.label || leg.instruction || mode || `Leg ${i + 1}`);
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "c-route-panel__leg" + (i === active ? " is-active" : "");
        btn.dataset.index = String(i);
        btn.setAttribute("aria-pressed", i === active ? "true" : "false");
        const steps = Array.isArray(leg.steps) ? leg.steps : null;
        if (steps && steps.length) {
          btn.setAttribute("aria-expanded", i === active ? "true" : "false");
          if (!this._routeId) this._routeId = contourId("contour-route-panel");
          btn.setAttribute("aria-controls", `${this._routeId}-steps-${i}`);
        }
        const modeEl = document.createElement("span");
        modeEl.className = "c-route-panel__mode";
        const icon = ROUTE_MODE_ICONS[mode.toLowerCase()];
        if (icon) {
          setHTML(modeEl, `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#${icon}" /></svg>`);
        } else {
          modeEl.textContent = mode || "route";
        }
        const main = document.createElement("span");
        main.className = "c-route-panel__leg-main";
        const lab = document.createElement("span");
        lab.className = "c-route-panel__leg-label";
        lab.textContent = legLabel;
        main.appendChild(lab);
        const metaParts = [leg.distance, leg.duration].filter((v) => v !== undefined && v !== null && String(v) !== "");
        if (metaParts.length) {
          const meta = document.createElement("span");
          meta.className = "c-route-panel__leg-meta";
          meta.textContent = metaParts.map(String).join(" · ");
          main.appendChild(meta);
        }
        btn.append(modeEl, main);
        li.appendChild(btn);
        if (steps && steps.length) {
          const ol = document.createElement("ol");
          ol.className = "c-route-panel__steps";
          ol.id = `${this._routeId}-steps-${i}`;
          if (i !== active) ol.hidden = true;
          steps.forEach((st) => {
            if (!st || typeof st !== "object") return;
            const sli = document.createElement("li");
            sli.className = "c-route-panel__step";
            const ins = document.createElement("span");
            ins.textContent = String(st.instruction || st.label || "");
            sli.appendChild(ins);
            if (st.distance !== undefined && st.distance !== null && String(st.distance) !== "") {
              const d = document.createElement("span");
              d.className = "c-route-panel__step-distance";
              d.textContent = String(st.distance);
              sli.appendChild(d);
            }
            ol.appendChild(sli);
          });
          li.appendChild(ol);
        }
        list.appendChild(li);
      });
      const summaryText = this.getAttribute("summary");
      let summaryEl = this.querySelector(".c-route-panel__summary");
      if (summaryText) {
        if (!summaryEl) { summaryEl = document.createElement("div"); summaryEl.className = "c-route-panel__summary"; this.appendChild(summaryEl); }
        summaryEl.textContent = summaryText;
      } else if (summaryEl) {
        summaryEl.remove();
      }
    }
    enhance() {
      if (this._wiredRoutePanel) return;
      this._wiredRoutePanel = true;
      // Delegated on the host (AGENTS rule 12): re-renders rebuild the leg
      // buttons, so the listener lives here and looks nodes up per click.
      // Selection updates in place — no re-render — so focus stays put.
      this.listen(this, "click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-route-panel__leg") : null;
        if (!btn || !this.contains(btn)) return;
        const index = Number(btn.dataset.index || 0);
        this._routeActive = index;
        this.querySelectorAll(".c-route-panel__leg").forEach((b) => {
          const on = Number(b.dataset.index || 0) === index;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
          if (b.hasAttribute("aria-expanded")) b.setAttribute("aria-expanded", on ? "true" : "false");
        });
        this.querySelectorAll(".c-route-panel__steps").forEach((ol) => {
          ol.hidden = !ol.id.endsWith(`-steps-${index}`);
        });
        let legs = [];
        try { const p = JSON.parse(this.getAttribute("legs") || "[]"); if (Array.isArray(p)) legs = p; } catch (e) { /* empty */ }
        const leg = legs[index] || {};
        this.dispatchEvent(new CustomEvent("contour:route-select", {
          bubbles: true,
          composed: true,
          detail: { index, mode: String(leg.mode || ""), label: String(leg.label || leg.instruction || "") },
        }));
      });
    }
  }
  define("contour-route-panel", ContourRoutePanel);

  // R37-098: synchronized multi-map deck. Hosts 2-4 contour-map-area children;
  // a viewport change on any one propagates to the others (jumpTo, loop-guarded
  // by source+timestamp so followers' own moveend events do not ping-pong).
  // Engines stay consumer-owned (Libreship bridge); this element is layout +
  // wiring chrome. The readout mirrors the leader's centre/zoom visually;
  // screen-reader users get each map's own R37-041 description.
  class ContourSyncMaps extends ContourBase {
    static get observed() { return ["label"]; }
    static get properties() { return { label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-sync-maps");
      const readout = this.ensure(".c-sync-maps__readout", () => {
        const r = document.createElement("div");
        r.className = "c-sync-maps__readout";
        r.setAttribute("aria-hidden", "true");
        return r;
      });
      if (readout.parentElement !== this) this.appendChild(readout);
    }
    enhance() {
      if (this._wiredSyncMaps) return;
      this._wiredSyncMaps = true;
      this.listen(this, "contour:map-viewport", (e) => {
        const source = e.target && e.target.closest ? e.target.closest("contour-map-area") : null;
        if (!source || !this.contains(source)) return;
        // Loop guard: ignore events from maps we are currently propagating to.
        if (this._syncSources && this._syncSources.has(source) && Date.now() < (this._syncUntil || 0)) return;
        const d = e.detail || {};
        let center = d.center || null;
        let zoom = typeof d.zoom === "number" ? d.zoom : null;
        if (!center && typeof d.west === "number" && typeof d.east === "number") {
          center = { lng: (d.west + d.east) / 2, lat: (d.south + d.north) / 2 };
        }
        if (!center) return;
        const lng = Array.isArray(center) ? center[0] : center.lng;
        const lat = Array.isArray(center) ? center[1] : center.lat;
        if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;
        const targets = [...this.querySelectorAll("contour-map-area")].filter((m) => m !== source);
        if (!targets.length) return;
        this._syncSources = new Set(targets);
        this._syncUntil = Date.now() + 400;
        for (const t of targets) {
          if (typeof t.jumpTo === "function") t.jumpTo({ center: { lng, lat }, ...(zoom !== null ? { zoom } : {}) });
        }
        const readout = this.querySelector(".c-sync-maps__readout");
        if (readout) readout.textContent = `${lat.toFixed(3)}, ${lng.toFixed(3)}${zoom !== null ? ` · z${Math.round(zoom * 10) / 10}` : ""}`;
      });
    }
  }
  define("contour-sync-maps", ContourSyncMaps);

  // R37-025: isoline field — the signature contour texture as a shipped
  // component. A seeded periodic field is sampled on a grid and its level
  // sets are traced with marching squares (the same construction as
  // tools/contour-gen.py, so lines of one field never cross). Decorative:
  // aria-hidden SVG, deterministic per seed (screenshot-stable), capped
  // resolution. Consumers size the host (e.g. position:absolute; inset:0
  // inside a plate); the SVG slices to fill.
  const isolineField = (seed, levels, w = 400, h = 300, nx = 48, ny = 36) => {
    let s = (seed >>> 0) || 1;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const p1 = rnd() * 6.283, p2 = rnd() * 6.283, p3 = rnd() * 6.283, p4 = rnd() * 6.283;
    const a = 1.6 + rnd() * 0.8, b = 1.4 + rnd() * 0.8, c = 0.9 + rnd() * 0.6, d = 1.1 + rnd() * 0.7;
    const field = (x, y) => Math.sin(x * a + p1) * Math.cos(y * b + p2) + 0.6 * Math.sin((x + y) * c + p3) + 0.4 * Math.cos(x * d - y * c + p4);
    const dx = (Math.PI * 4) / nx, dy = (Math.PI * 3) / ny;
    const grid = [];
    let mn = Infinity, mx = -Infinity;
    for (let j = 0; j <= ny; j++) {
      const row = [];
      for (let i = 0; i <= nx; i++) {
        const v = field(i * dx, j * dy);
        row.push(v);
        if (v < mn) mn = v;
        if (v > mx) mx = v;
      }
      grid.push(row);
    }
    const sx = w / nx, sy = h / ny;
    const paths = [];
    for (let L = 1; L <= levels; L++) {
      const t = mn + ((mx - mn) * L) / (levels + 1);
      let d = "";
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const tl = grid[j][i], tr = grid[j][i + 1], br = grid[j + 1][i + 1], bl = grid[j + 1][i];
          let idx = 0;
          if (tl > t) idx |= 8;
          if (tr > t) idx |= 4;
          if (br > t) idx |= 2;
          if (bl > t) idx |= 1;
          if (idx === 0 || idx === 15) continue;
          const x0 = i * sx, y0 = j * sy;
          const top = () => { const f = (t - tl) / (tr - tl || 1e-9); return [x0 + sx * f, y0]; };
          const right = () => { const f = (t - tr) / (br - tr || 1e-9); return [x0 + sx, y0 + sy * f]; };
          const bottom = () => { const f = (t - bl) / (br - bl || 1e-9); return [x0 + sx * f, y0 + sy]; };
          const left = () => { const f = (t - tl) / (bl - tl || 1e-9); return [x0, y0 + sy * f]; };
          const seg = (p, q) => { d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
          switch (idx) {
            case 1: case 14: seg(left(), bottom()); break;
            case 2: case 13: seg(bottom(), right()); break;
            case 3: case 12: seg(left(), right()); break;
            case 4: case 11: seg(top(), right()); break;
            case 5: seg(left(), top()); seg(bottom(), right()); break;
            case 6: case 9: seg(top(), bottom()); break;
            case 7: case 8: seg(left(), top()); break;
            case 10: seg(top(), right()); seg(left(), bottom()); break;
          }
        }
      }
      if (d) paths.push(d);
    }
    return paths;
  };
  class ContourIsolineField extends ContourBase {
    static get observed() { return ["seed", "levels"]; }
    static get properties() { return { seed: { attribute: "seed", type: Number }, levels: { attribute: "levels", type: Number } }; }
    render() {
      this.classList.add("c-isoline-field");
      const seed = Number.parseInt(this.getAttribute("seed") || "7", 10) || 7;
      const levels = Math.min(12, Math.max(1, Number.parseInt(this.getAttribute("levels") || "7", 10) || 7));
      const paths = isolineField(seed, levels);
      const body = paths.map((d) => `<path d="${d}"/>`).join("");
      setHTML(this, `<svg class="c-isoline-field__svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${body}</svg>`);
    }
  }
  define("contour-isoline-field", ContourIsolineField);
