import { ContourBase, define, navKey, isRtl , safeHref, warnBadJson, headingTag, labelText } from './core.mjs';
  class ContourApp extends ContourBase {
    static get observed() { return ["title"]; }
    static get properties() { return { title: { attribute: "title" } }; }
    render() {
      this.classList.add("c-app");
      const header = this.ensure(".c-app__header", () => { const el = document.createElement("header"); el.className = "c-app__header"; return el; });
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-app__title", () => { const el = document.createElement("div"); el.className = "c-app__title"; return el; });
        t.textContent = title;
        if (t.parentNode !== header) header.appendChild(t);
      }
      const main = this.ensure(".c-app__main", () => { const el = document.createElement("main"); el.className = "c-app__main"; return el; });
      if (main.parentNode !== this) this.appendChild(main);
      if (header.parentNode !== this) this.insertBefore(header, main);
// Authored children move into <main>; siblings took flex share and sat outside the only main landmark.
      Array.from(this.children).forEach((child) => {
        if (child === header || child === main) return;
        main.appendChild(child);
      });
    }
  }
  define("contour-app", ContourApp);
  class ContourAppBody extends ContourBase {
    static get observed() { return ["title"]; }
    static get properties() { return { title: { attribute: "title" } }; }
    render() {
      this.classList.add("c-app-body");
// One visible <main> per document; nested → plain div, standalone → main.
      const nested = !!(this.parentElement && this.parentElement.closest && this.parentElement.closest("contour-app"));
      const tag = nested ? "div" : "main";
      let main = this.querySelector(":scope > .c-app-body__main");
      if (main && main.tagName.toLowerCase() !== tag) { main.remove(); main = null; }
      if (!main) {
        main = document.createElement(tag);
        main.className = "c-app-body__main";
        this.appendChild(main);
      }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-app-body__title", () => { const el = document.createElement("div"); el.className = "c-app-body__title"; return el; });
        t.textContent = title;
        if (t.parentNode !== main) main.appendChild(t);
      }
      if (main.parentNode !== this) this.appendChild(main);
    }
  }
  define("contour-app-body", ContourAppBody);
class ContourBtnGroup extends ContourBase {
    static get observed() { return ["title"]; }
    static get properties() { return { title: { attribute: "title" } }; }
    render() {
      this.classList.add("c-btn-group");
      this.setAttribute("role", "group");
      if (this.getAttribute("title")) this.setAttribute("aria-label", this.getAttribute("title"));
// Author supplies <button> children; component doesn't invent them.
    }
    enhance() {
      if (this._wiredBtnGroup) return;
      this._wiredBtnGroup = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-btn") : null;
        if (btn && this.contains(btn)) {
          const buttons = Array.from(this.querySelectorAll(".c-btn"));
          const index = buttons.indexOf(btn);
          this.dispatchEvent(new CustomEvent("contour:btn-group-change", { bubbles: true, composed: true, detail: { index, label: btn.textContent } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const buttons = Array.from(this.querySelectorAll(".c-btn"));
        if (!buttons.length) return;
        navKey(e, buttons, { wrap: false, homeEnd: true, rtl: isRtl(this) });
      });
    }
  }
  define("contour-btn-group", ContourBtnGroup);
  class ContourRangeScale extends ContourBase {
    static get observed() { return ["label", "ticks"]; }
    static get properties() { return { label: { attribute: "label" }, ticks: { attribute: "ticks" } }; }
    render() {
      this.classList.add("c-range-scale");
      this.setAttribute("role", "group");
      if (this.getAttribute("label")) this.setAttribute("aria-label", this.getAttribute("label"));
      const label = this.getAttribute("label");
      if (label) {
        const t = this.ensure(".c-range-scale__label", () => { const el = document.createElement("span"); el.className = "c-range-scale__label"; return el; });
        t.textContent = label;
      }
      // Tick marks (G-10): render a tick for each comma-separated value.
      const ticksAttr = this.getAttribute("ticks");
      Array.from(this.querySelectorAll(".c-range-scale__tick")).forEach((n) => n.remove());
      if (ticksAttr) {
        ticksAttr.split(",").map((s) => s.trim()).filter(Boolean).forEach((tk) => {
          const t = document.createElement("span");
          t.className = "c-range-scale__tick";
          t.textContent = tk;
          this.appendChild(t);
        });
      }
    }
    enhance() {
      if (this._wiredRangeScale) return;
      this._wiredRangeScale = true;
      this.addEventListener("input", (e) => {
        const t = e.target;
        if (t && t.matches && t.matches("input")) {
          this.dispatchEvent(new CustomEvent("contour:range-change", { bubbles: true, composed: true, detail: { value: t.value } }));
        }
      });
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.matches && t.matches("input")) {
          this.dispatchEvent(new CustomEvent("contour:range-change", { bubbles: true, composed: true, detail: { value: t.value } }));
        }
      });
    }
  }
  define("contour-range-scale", ContourRangeScale);
  class ContourTimeRange extends ContourBase {
    static get observed() { return ["label", "value", "ticks", "required", "disabled", "high", "timezone", "presets", "gaps", "live"]; }
    static get properties() { return { label: { attribute: "label" }, value: { attribute: "value" }, ticks: { attribute: "ticks" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, high: { attribute: "high" }, timezone: { attribute: "timezone" }, presets: { attribute: "presets" }, gaps: { attribute: "gaps" }, live: { attribute: "live", type: Boolean } }; }
    render() {
      this.classList.add("c-time-range");
      this.setAttribute("role", "group");
      const tz = this.getAttribute("timezone");
      const label = this.getAttribute("label");
      if (label || tz) this.setAttribute("aria-label", [label, tz].filter(Boolean).join(" "));
      if (label) {
        const t = this.ensure(".c-time-range__label", () => { const el = document.createElement("span"); el.className = "c-time-range__label"; return el; });
        t.textContent = label;
      }
// Slotted input gets host's label when unnamed.
      const inp = this.querySelector("input");
      if (inp && label && !inp.hasAttribute("aria-label") && !(inp.labels && inp.labels.length)) inp.setAttribute("aria-label", label);
// sync observed `value` onto slotted input.
      const value = this.getAttribute("value");
      if (value !== null && inp && inp.value !== value) inp.value = value;
      // R34-170: dual range. A `high` attribute adds a second bound input.
      const high = this.getAttribute("high");
      let highInp = this.querySelector(".c-time-range__input--high");
      if (high !== null) {
        if (!highInp) {
          highInp = document.createElement("input");
          highInp.type = inp && inp.type ? inp.type : "range";
          highInp.className = "c-time-range__input c-time-range__input--high";
          highInp.setAttribute("aria-label", (label || "End") + (tz ? " " + tz : ""));
          this.appendChild(highInp);
        }
        if (highInp.value !== high) highInp.value = high;
      } else if (highInp) { highInp.remove(); }
      // R34-170: live edge badge (the range follows now).
      if (this.hasAttribute("live")) {
        const live = this.ensure(".c-time-range__live", () => { const el = document.createElement("span"); el.className = "c-time-range__live"; return el; });
        live.textContent = labelText(this, "live", "Live");
      } else {
        const live = this.querySelector(".c-time-range__live"); if (live) live.remove();
      }
      // R34-170: presets (quick ranges) as small buttons.
      const presets = this.getAttribute("presets");
      Array.from(this.querySelectorAll(".c-time-range__preset")).forEach((n) => n.remove());
      if (presets) {
        try {
          const list = JSON.parse(presets);
          if (Array.isArray(list)) list.forEach((p) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "c-btn c-btn--sm c-btn--ghost c-time-range__preset";
            b.setAttribute("data-preset", typeof p === "string" ? p : (p.value ?? ""));
            b.textContent = typeof p === "string" ? p : (p.label ?? p.value ?? "");
            this.appendChild(b);
          });
        } catch (e) { /* ignore malformed presets */ }
      }
      // R34-170: missing-data gaps rendered as markers over the track.
      const gaps = this.getAttribute("gaps");
      Array.from(this.querySelectorAll(".c-time-range__gap")).forEach((n) => n.remove());
      if (gaps) {
        try {
          const list = JSON.parse(gaps);
          if (Array.isArray(list)) list.forEach((g) => {
            const m = document.createElement("span");
            m.className = "c-time-range__gap";
            m.setAttribute("aria-hidden", "true");
            m.dataset.gap = Array.isArray(g) ? g.join(",") : String(g);
            this.appendChild(m);
          });
        } catch (e) { /* ignore malformed gaps */ }
      }
      const ticksAttr = this.getAttribute("ticks");
      Array.from(this.querySelectorAll(".c-time-range__tick")).forEach((n) => n.remove());
      if (ticksAttr) {
        ticksAttr.split(",").map((s) => s.trim()).filter(Boolean).forEach((tk) => {
          const t = document.createElement("span");
          t.className = "c-time-range__tick";
          t.textContent = tk;
          this.appendChild(t);
        });
      }
    }
    enhance() {
      if (this._wiredTimeRange) return;
      this._wiredTimeRange = true;
      const emit = (t) => {
        const high = this.querySelector(".c-time-range__input--high");
        const detail = { value: t.value, timezone: this.getAttribute("timezone") || "" };
        if (high) { detail.start = t.classList.contains("c-time-range__input--high") ? this.getAttribute("value") || "" : t.value; detail.end = high.value; }
        this.dispatchEvent(new CustomEvent("contour:time-range-change", { bubbles: true, composed: true, detail }));
      };
      this.addEventListener("input", (e) => {
        const t = e.target;
        if (t && t.matches && t.matches("input")) emit(t);
      });
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.matches && t.matches("input")) emit(t);
      });
      // R34-170: preset click sets the value and announces it.
      this.addEventListener("click", (e) => {
        const b = e.target && e.target.closest ? e.target.closest(".c-time-range__preset") : null;
        if (!b) return;
        const v = b.getAttribute("data-preset") || "";
        this.setAttribute("value", v);
        this.dispatchEvent(new CustomEvent("contour:time-range-change", { bubbles: true, composed: true, detail: { value: v, preset: b.textContent || "", timezone: this.getAttribute("timezone") || "" } }));
      });
    }
  }
  define("contour-time-range", ContourTimeRange);

// Skip link: visually hidden until focused; class does the work.
class ContourSkipLink extends ContourBase {
  static get observed() { return ["href", "label"]; }
  static get properties() { return { href: { attribute: "href" }, label: { attribute: "label" } }; }
  render() {
    // drop authored text nodes so the authored label isn't rendered a
    // second time beside the generated <a> (which carries the `label` attribute).
    Array.from(this.childNodes).forEach((n) => { if (n.nodeType === Node.TEXT_NODE) n.remove(); });
    const a = this.ensure("a", () => { const el = document.createElement("a"); el.className = "c-skip-link"; return el; });
    a.setAttribute("href", safeHref(this.getAttribute("href") || "#main"));
    a.textContent = this.getAttribute("label") || "Skip to content";
  }
}
define("contour-skip-link", ContourSkipLink);

// Icon: renders sprite <use> by name; consumer points name at an id.
class ContourIcon extends ContourBase {
  static get observed() { return ["name", "size", "label"]; }
  static get properties() { return { name: { attribute: "name" }, size: { attribute: "size" }, label: { attribute: "label" } }; }
  render() {
    const name = this.getAttribute("name") || "";
// accept `name="check"` or `name="i-check"` (prevents "#i-i-check").
    const iconName = name.startsWith("i-") ? name.slice(2) : name;
    const size = this.getAttribute("size");
    const label = this.getAttribute("label");
    this.innerHTML = "";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "c-icon");
    svg.setAttribute("aria-hidden", "true");
    if (size) svg.style.width = size, svg.style.height = size;
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#i-" + iconName);
    svg.appendChild(use);
    this.appendChild(svg);
    if (label) { this.setAttribute("role", "img"); this.setAttribute("aria-label", label); }
    else { this.removeAttribute("role"); this.removeAttribute("aria-label"); }
  }
}
define("contour-icon", ContourIcon);

// Dashboard grid: layout primitive for responsive grid of widget cells.
class ContourDashboardGrid extends ContourBase {
  // R37-104: `data-spatial-nav` opts the grid into spatial keyboard
  // navigation (applySpatialNav in dashboard.mjs, driven by a
  // MutationObserver) — observed here so toggling it after upgrade
  // re-renders the host through the shared contract.
  static get observed() { return ["cols", "gap", "data-spatial-nav"]; }
  static get properties() { return { cols: { attribute: "cols" }, gap: { attribute: "gap" }, "data-spatial-nav": { attribute: "data-spatial-nav", type: Boolean } }; }
  render() {
    this.classList.add("c-dashboard-grid");
    const cols = this.getAttribute("cols");
    if (cols) this.style.setProperty("--dashboard-grid-cols", cols);
    const gap = this.getAttribute("gap");
    if (gap) this.style.setProperty("--dashboard-grid-gap", gap);
  }
}
define("contour-dashboard-grid", ContourDashboardGrid);

// Analysis stack: vertical stack of panels with shared header.
class ContourAnalysisStack extends ContourBase {
  static get observed() { return ["title", "heading"]; }
  static get properties() { return { title: { attribute: "title" }, heading: { attribute: "heading" } }; }
  render() {
    this.classList.add("c-analysis-stack");
    const title = this.getAttribute("title");
    let header = this.querySelector(".c-analysis-stack__header");
    if (title) {
      if (!header) { header = document.createElement("div"); header.className = "c-analysis-stack__header"; this.prepend(header); }
      let h = header.querySelector(".c-analysis-stack__title");
      if (!h) { h = document.createElement(headingTag(this, "h3")); h.className = "c-analysis-stack__title"; header.appendChild(h); }
      h.textContent = title;
    } else if (header) header.remove();
  }
}
define("contour-analysis-stack", ContourAnalysisStack);
