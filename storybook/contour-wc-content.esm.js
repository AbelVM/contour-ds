import { CLASS_ONLY, CONTOUR_EVENTS, ContourBase, MERCATOR_MAX_LAT, MODS, OBSERVED, REGISTERED, applyLabel, bearing, clampLat, contourId, cssLength, define, flagOn, flagOnValue, formatValue, haversine, headingTag, iconMarkup, isRtl, labelText, levelFromAttributes, brownoutLevelFrom, shouldShed, brownoutDetailFor, mercatorResolution, navKey, normaliseLng, onDispose, safeColor, safeHref, sanitizeHtml, setHTML, simple, statusIcon, supportsUntilFound, unwrapBounds, warnBadJson, wcEmitOverlay, copyFeedback, syncTabs, wakeLock, setBadge, haptic, saveFile, withBrownout, PROPERTY_FIELDS, normalizeProperty, propertyDescriptor, propertyTypeOf, contourDiagnosticsEnabled, setContourDiagnostics, MARKER_SHAPES, arcPath, assignMarkers, barRects, compassNeedle, contourPaths, donutSlices, isMissing, marchingSquares, markerStyles, niceTicks, polylinePoints, scaleBarTicks, smoothPath, modalContain, wcReset, wireCombobox, wireCopy, wireMenu, wirePagination, wireRemovable, wireSegmented, wireTabs, wireTree, STATE_FALLBACK, loadRemote, parseArrayAttr, remoteData, remoteInvalidate, remoteRefresh, remoteVisible, renderEmpty, renderStates, stateLabel, virtualRange, watchViewport, wireStates, renderJsonError, clearJsonError, readUrlState, writeUrlState, decimateMinMax, setAnalysisState } from "./contour-wc-core.esm.js";

  // ---- Registration: class-only wrappers run last (define() skips claimed names) ----
  // Layout atoms. Each is the element form of a layout primitive and is inert
  // by design: no data attribute, no state, no events — the `c-*` class is the
  // whole contract, and tools/check-layout.mjs pins the closed set. A
  // `contour-cluster` is not a data component missing a payload; reach for a
  // mark component (chart, legend, table) when the region carries data.
  define("contour-box", simple(["c-box"]));
  define("contour-cluster", simple(["c-cluster"]));
  define("contour-container", simple(["c-container"]));
  define("contour-row", simple(["c-row"]));
  define("contour-scrim", simple(["c-scrim"]));
  define("contour-stack", simple(["c-stack"]));




  // R31-19: the text a shadow <label> shows through its <slot>, read from the
  // light-tree assigned nodes (the shadow label's own textContent is empty).
  const assignedText = (label) => {
    const slot = label.querySelector("slot");
    const nodes = slot ? slot.assignedElements({ flatten: true }) : [];
    const text = nodes.map((n) => (n.textContent || "").trim()).join(" ").trim();
    return text || (label.textContent || "").trim();
  };
  // ---- Shadow DOM wrappers (opt-in) ------------------------------------
  let ADOPTED = null;
  let ADOPTED_KEY = "";
  const _isComponentSheet = (href) => !!href && /(?:^|\/)(?:ds|contour(?:\.single)?(?:\.min)?)\.css(?:$|\?)/.test(href);
  export const adoptedSheets = () => {
    // R36-029: key on sheet count + href + rule count without hashing full
    // cssText on every shadow element construction.
    let key = document.styleSheets.length + ":";
    for (const sheet of document.styleSheets) {
      let len = -1;
      try { len = sheet.cssRules.length; } catch (e) { /* cross-origin: unreadable */ }
      key += (sheet.href || "inline") + "~" + len + "|";
    }
    if (ADOPTED && key === ADOPTED_KEY) return ADOPTED;
    ADOPTED_KEY = key;
    ADOPTED = [];
    // Collect every rule a sheet carries, descending into @imported sheets,
    const collect = (sheet, out) => {
      let rules;
      try { rules = sheet.cssRules; } catch (e) { return; }
      if (!rules) return;
      for (const r of rules) {
        if (r instanceof CSSImportRule) {
          if (r.styleSheet) collect(r.styleSheet, out);
        } else {
          try { out.push(r.cssText); } catch (e) { /* unreadable */ }
        }
      }
    };
    // R36-030: enforce component-first, theme-second adoption order (R31-26)
    // regardless of <link> order in the host document.
    const ordered = Array.from(document.styleSheets).sort((a, b) => {
      const ac = _isComponentSheet(a.href) ? 0 : 1;
      const bc = _isComponentSheet(b.href) ? 0 : 1;
      return ac - bc;
    });
    for (const sheet of ordered) {
      try {
        // Include same-origin linked sheets AND same-origin inline <style> sheets (!sheet.href).
        if (!sheet.href || new URL(sheet.href).origin === location.origin) {
          const collected = [];
          collect(sheet, collected);
          const built = new CSSStyleSheet();
          if (collected.length) built.replaceSync(collected.join("\n"));
          ADOPTED.push(built);
        }
      } catch (e) { /* cross-origin or unreadable */ }
    }
    return ADOPTED;
  };

  // One base for every wrapper: adopt the sheets, clone the subclass template,
  const _ShadowParent = (typeof HTMLElement !== "undefined") ? HTMLElement : Object;
  class ContourShadow extends _ShadowParent {
    // R30-33: observe `labels` alongside the modifier attributes so a labels
    // change re-runs _applyLabels(). applyMods() ignores it (it only maps MODS),
    // so adding it here does not create a bogus modifier class.
    static get observedAttributes() { return MODS.concat("labels"); }
    constructor() {
      super();
      // Reuse a Declarative Shadow Root when the platform already attached one
      // (SSR/DSD hydration); otherwise create and populate the shadow root.
      let root = this.shadowRoot;
      if (!root) {
        root = this.attachShadow({ mode: "open" });
        if (this.constructor.contourTemplate) {
          root.appendChild(this.constructor.contourTemplate.content.cloneNode(true));
        }
      }
      const sheets = adoptedSheets();
      if (sheets.length) {
        try { root.adoptedStyleSheets = sheets; } catch (e) { /* unsupported or read-only */ }
      }
      this._shadowBase = root.firstElementChild ? root.firstElementChild.className : "";
    }
    // Subclasses with behaviour beyond the template override this.
    enhance(root) {
      if (!root) root = this.shadowRoot;
      if (!root) return;
      // ARIA setup is idempotent (guards on hasAttribute), so it re-runs on
      root.querySelectorAll("details").forEach((d) => {
        const summary = d.querySelector("summary");
        if (summary && !summary.hasAttribute("aria-expanded")) {
          summary.setAttribute("aria-expanded", String(d.open));
          d.addEventListener("toggle", () => {
            summary.setAttribute("aria-expanded", String(d.open));
          });
        }
      });
      // ARIA: ensure live regions have proper roles
      root.querySelectorAll("[data-live]").forEach((el) => {
        if (!el.hasAttribute("role")) el.setAttribute("role", "status");
        if (!el.hasAttribute("aria-live")) el.setAttribute("aria-live", "polite");
      });
      // ARIA: spinners and toasts get live region roles (opt-in: an author-set role wins)
      root.querySelectorAll(".c-spinner").forEach((el) => {
        if (!el.hasAttribute("role")) el.setAttribute("role", "status");
        if (!el.hasAttribute("aria-live")) el.setAttribute("aria-live", "polite");
      });
      // ARIA: toast elements get live region roles
      root.querySelectorAll(".c-toast, .c-toast-host").forEach((el) => {
        if (!el.hasAttribute("role")) el.setAttribute("role", "status");
        if (!el.hasAttribute("aria-live")) el.setAttribute("aria-live", "polite");
        if (!el.hasAttribute("aria-atomic")) el.setAttribute("aria-atomic", "true");
      });
      // ARIA: link tabs to panels via aria-controls
      root.querySelectorAll("[role='tab']").forEach((tab) => {
        const ctrl = tab.getAttribute("aria-controls");
        if (ctrl) {
          const panel = root.querySelector("#" + CSS.escape(ctrl)) || document.getElementById(ctrl);
          if (panel && !panel.hasAttribute("aria-labelledby")) {
            if (!tab.id) tab.id = contourId("tab");
            panel.setAttribute("aria-labelledby", tab.id);
          }
        }
      });
      // ARIA: link inputs to their labels/hints via aria-describedby
      root.querySelectorAll("input, textarea, select").forEach((input) => {
        if (input.hasAttribute("aria-describedby")) return;
        const field = input.closest(".c-field");
        if (field) {
          const hint = field.querySelector(".c-field__hint");
          if (hint) {
            if (!hint.id) hint.id = contourId("hint");
            input.setAttribute("aria-describedby", hint.id);
          }
          const err = field.querySelector(".c-field__error");
          if (err) {
            if (!err.id) err.id = contourId("err");
            const existing = input.getAttribute("aria-describedby") || "";
            input.setAttribute("aria-describedby", (existing + " " + err.id).trim());
          }
        }
      });
      // ARIA: alert elements are live regions, and the variant sets the volume.
      root.querySelectorAll(".c-alert").forEach((el) => {
        const urgent = el.classList.contains("c-alert--warning") || el.classList.contains("c-alert--danger");
        const role = urgent ? "alert" : "status";
        const live = urgent ? "assertive" : "polite";
        if (!el.hasAttribute("role") || el.dataset.contourAutoRole) {
          el.setAttribute("role", role);
          el.dataset.contourAutoRole = role;
        }
        if (!el.hasAttribute("aria-live") || el.dataset.contourAutoLive) {
          el.setAttribute("aria-live", live);
          el.dataset.contourAutoLive = live;
        }
      });
      // ARIA: required form fields
      root.querySelectorAll("input[required], textarea[required], select[required]").forEach((el) => {
        if (!el.hasAttribute("aria-required")) el.setAttribute("aria-required", "true");
      });
      // Interaction is delegated to the implementation the light-DOM wrappers
      this._wireLabels(root);
      this._wireClose(root);
    }
    // R31-22: the shadow callout/alert/tag/filter-pill close/remove buttons were
    // inert — a control the reader could focus and never use. Wire them to
    // dismiss the host (hide + emit contour:close/dismiss), once per host.
    _wireClose(root) {
      if (!root || this._wiredShadowClose) return;
      const btns = root.querySelectorAll(".c-callout__close, .c-alert__close, .c-tag__remove, .c-filter-pill__remove");
      if (!btns.length) return;
      this._wiredShadowClose = true;
      for (const b of btns) {
        b.addEventListener("click", () => {
          this.hidden = true;
          this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
        });
      }
    }
    // R31-03: a shadow <label> wrapping a <slot> does not label a slotted input.
    // The input is in the light tree, the label in the shadow tree, and HTML's
    // label/for association does not cross the boundary. Give the slotted
    // control an id and point the shadow label's `for` at it, and mirror the
    // field hint/error into aria-describedby. Idempotent.
    _wireLabels(root) {
      if (!root) return;
      root.querySelectorAll("label").forEach((label) => {
        const slot = label.querySelector("slot");
        const field = label.closest(".c-field") || label.parentElement;
        const host = this;
        const controls = [];
        if (slot) {
          for (const n of slot.assignedElements({ flatten: true })) {
            if (n.matches("input, textarea, select")) controls.push(n);
          }
        }
        // A field's input lives in a named "input" slot, not inside the label.
        if (!controls.length && field) {
          const inputSlot = field.querySelector('slot[name="input"]');
          if (inputSlot) {
            for (const n of inputSlot.assignedElements({ flatten: true })) {
              if (n.matches("input, textarea, select")) controls.push(n);
            }
          }
        }
        for (const input of controls) {
          if (!input.id) input.id = contourId("shadow-input");
          if (!label.hasAttribute("for")) label.setAttribute("for", input.id);
          // R31-19: `for` does not cross the shadow boundary — the label is in
          // the shadow tree, the input in the light tree, so `label.control`
          // is null and `input.labels` is empty. Give the input an explicit
          // accessible name from the label's slotted text, and forward a label
          // click to the control, so the visible label actually toggles it.
          if (!input.hasAttribute("aria-label") && !input.hasAttribute("aria-labelledby")) {
            const text = assignedText(label);
            if (text) input.setAttribute("aria-label", text);
          }
          if (!input._contourLabelWired) {
            input._contourLabelWired = true;
            label.addEventListener("click", (e) => {
              if (e.target.closest("a, button, input, textarea, select")) return;
              try { input.click(); } catch (err) { /* control without click */ }
            });
          }
          // Mirror the field hint/error into aria-describedby (once).
          if (field && !input.hasAttribute("aria-describedby")) {
            const hint = field.querySelector(".c-field__hint");
            const err = field.querySelector(".c-field__error");
            const ids = [];
            if (hint) { if (!hint.id) hint.id = contourId("hint"); ids.push(hint.id); }
            if (err) { if (!err.id) err.id = contourId("err"); ids.push(err.id); }
            if (ids.length) input.setAttribute("aria-describedby", ids.join(" "));
          }
        }
      });
    }
    connectedCallback() {
       this.applyMods();
       try { this.enhance(this.shadowRoot); } catch (e) { /* ignore */ }
       this._applyLabels();
       // Wire behaviours now that slotted content is present.
       try {
         wcReset(this);
         wireTabs(this); wireSegmented(this); wireCombobox(this); wireTree(this);
         wireMenu(this); wirePagination(this); wireCopy(this); wireRemovable(this);
       } catch (e) { /* ignore */ }
       // Re-wire behaviour when slotted content changes. Reset the wired set so
       if (this.shadowRoot && !this._wiredSlotchange) {
         this._wiredSlotchange = true;
          this.shadowRoot.addEventListener("slotchange", () => {
            try { this.enhance(this.shadowRoot);
              this._applyLabels();
              wireTabs(this); wireSegmented(this); wireCombobox(this); wireTree(this);
              wireMenu(this); wirePagination(this); wireCopy(this); wireRemovable(this);
            } catch (e) { /* ignore */ }
          });
       }
     }
    attributeChangedCallback() { this.applyMods(); this._applyLabels(); }
    // R30-33: localise the static aria-labels/copy baked into shadow templates.
    // The light-DOM sweep (R30-13) routes literals through labelText(); the
    // shadow layer has no such path because its markup is a static template
    // string. This post-processes the rendered shadowRoot, replacing the
    // English defaults with the host's `labels` overrides where present. It is
    // idempotent and only touches nodes that still carry the default text, so
    // an author's own shadow content (slotted) is never overwritten.
    _applyLabels() {
      const root = this.shadowRoot;
      if (!root) return;
      const set = (selector, key, fallback) => {
        const node = root.querySelector(selector);
        if (node) node.setAttribute("aria-label", labelText(this, key, fallback));
      };
      set(".c-callout__close", "close", "Close");
      set(".c-alert__close", "close", "Close");
      set(".c-tag__remove", "remove", "Remove");
      set(".c-filter-pill__remove", "remove-filter", "Remove filter");
      set(".c-breadcrumb", "breadcrumb", "Breadcrumb");
      set(".c-spinner", "loading", "Loading");
      set(".c-install__copy", "copy-command", "Copy command");
      // The install/code copy buttons carry visible "Copy" text as well as an
      // aria-label; localise both, but only while they still read "Copy" so a
      // consumer who set their own label keeps it.
      const copyBtn = root.querySelector(".c-install__copy, .c-code__copy");
      if (copyBtn && copyBtn.textContent.trim() === "Copy") {
        copyBtn.textContent = labelText(this, "copy", "Copy");
      }
    }
    applyMods() {
      const el = this.shadowRoot.firstElementChild;
      if (!el || !this._shadowBase) return;
      const mods = [];
      for (const attr of MODS) {
        const val = this.getAttribute(attr);
        if (!val) continue;
        for (const cls of this._shadowBase.split(/\s+/)) {
          if (cls) mods.push("c-" + cls.replace(/^c-/, "") + "--" + val);
        }
      }
      el.className = (this._shadowBase + " " + mods.join(" ")).trim();
      // An alert's live region follows its variant, and rewriting the class above
      if (el.classList.contains("c-alert")) {
        const urgent = el.classList.contains("c-alert--warning") || el.classList.contains("c-alert--danger");
        const role = urgent ? "alert" : "status";
        const live = urgent ? "assertive" : "polite";
        if (!el.hasAttribute("role") || el.dataset.contourAutoRole) {
          el.setAttribute("role", role);
          el.dataset.contourAutoRole = role;
        }
        if (!el.hasAttribute("aria-live") || el.dataset.contourAutoLive) {
          el.setAttribute("aria-live", live);
          el.dataset.contourAutoLive = live;
        }
      }
    }
  }

  // Registers a wrapper. The template markup is always recorded so Node/SSR
  const SHADOW_PARTS_PUBLIC = {};
  const SHADOW_MARKUP = {};
  const recordParts = (name, markup) => {
    SHADOW_PARTS_PUBLIC[name] = [...markup.matchAll(/part="([^"]+)"/g)]
      .flatMap((m) => m[1].split(/\s+/))
      .filter(Boolean);
  };
  // R37-023: every wrapper's root carries the uniform `base` part token
  // (alongside its block-named part, e.g. part="card base"), so consumers can
  // style any wrapper's root via ::part(base) without learning 166 names.
  // Injected centrally at registration — templates stay as authored.
  const withBasePart = (markup) => markup.replace(/<([a-z][\w-]*)((?:\s[^>]*)?)>/i, (m, tag, attrs) => {
    if (/\bpart\s*=/.test(attrs)) {
      return `<${tag}${attrs.replace(/part="([^"]*)"/, (mm, v) => (/\bbase\b/.test(v) ? mm : `part="${v} base"`))}>`;
    }
    return `<${tag}${attrs} part="base">`;
  });
  const shadow = (name, markup) => {
    const marked = withBasePart(markup);
    SHADOW_MARKUP[name] = marked;
    recordParts(name, marked);
    if (typeof document === "undefined") return;
    const tpl = document.createElement("template");
    setHTML(tpl, marked);
    const cls = class extends ContourShadow {};
    cls.contourTemplate = tpl;
    define(name, cls);
  };

  // A wrapper that is one default slot needs no markup of its own: the element,
  const slotWrapper = (tag, block, part) =>
    "<" + tag + ' class="c-' + block + '" part="' + (part || block) + '"' + (tag === "button" ? ' type="button"' : "") + "><slot></slot></" + tag + ">";
  const SHADOW_SLOTS = {
    div: [
      "accordion", "activity", "advanced", "affordance", "affordances", "anchor", "app", "app-body", "box", "btn-group", "chart-grid",
      "catchment", "cluster", "command", "compare", "comparison", "compass",
      "contour-plot", "cta", "dash-freshness", "dash-kpi-row", "dash-shell", "dash-toolbar", "datamark", "delta", "draggable", "drag-handle", "drop-indicator", "drop-zone",
      "destructive-hint", "docs-shell", "drawer", "elevation",
      "filter-bar", "flow-map", "heatmap", "hexbin", "icon-badge", "input-group", "instrument", "range-scale", "resizable", "table-wrap", "time-range", "toast-host", "scroll-area",
      "isochrone", "landing-features", "landing-hero", "layer-panel", "layer-switch", "legend", "logos", "map-area",
      "map-footer", "map-panel", "map-slot", "measure", "metrics", "minimap", "pager", "pagination",
      "panel", "plate", "price", "pricing", "progress", "prose", "pullquote", "radio-list",
      "range", "readout", "recipe", "reserved", "resize-handle", "row",
      "row-action", "scale-bar", "scrim", "segmented", "sheet", "shortcut-list", "shortcut-overlay", "shortcut-panel",
      "shortcut-row", "showcase", "sidebar", "skeleton", "sparkline", "stack", "steps", "streaming-chart",
      "survey", "theme-scope", "time-slider", "timeline", "toast",
      "toolbar", "tooltip", "tree", "version", "version-banner"
    ],
    button: [
      "btn", "pressable"
    ],
    span: [
      "avatar", "badge", "chip", "dot", "flag", "live-badge", "mark", "pill"
    ],
    a: [
      "link", "linkish"
    ],
    kbd: [
      "kbd"
    ],
    label: [
      "check", "radio", "switch"
    ],
    nav: [
      "docs-nav"
    ],
  };

  // Two wrappers name their part after the region it holds rather than after
  const SHADOW_PARTS = {
    "version-banner": "banner",
    "contour-plot": "plot",
  };

  // The slot wrappers are recorded wherever this module runs. `shadow()` already
  for (const [tag, blocks] of Object.entries(SHADOW_SLOTS)) {
    for (const block of blocks) {
      const part = SHADOW_PARTS[block] || block;
      shadow("contour-shadow-" + block, slotWrapper(tag, block, part));
    }
  }

  // Structured templates: more than one slot, or a class that is not the block's
  // own, so the markup is the definition and is written out.
  shadow("contour-shadow-callout", `<div class="c-callout" part="callout"><div class="c-callout__title" part="title"><slot name="title"></slot></div><div class="c-callout__body" part="body"><slot></slot></div><button class="c-callout__close" part="close" type="button" aria-label="Close">×</button></div>`);
  shadow("contour-shadow-empty", `<div class="c-empty" part="empty"><div class="c-empty__illustration" part="illustration"><slot name="illustration"></slot></div><div class="c-empty__title" part="title"><slot name="title"></slot></div><div class="c-empty__text" part="body"><slot></slot></div><div><slot name="action"></slot></div></div>`);
  shadow("contour-shadow-feature", `<div class="c-feature" part="feature"><span class="c-feature__index" part="index"><slot name="index"></slot></span><div class="c-feature__title" part="title"><slot name="title"></slot></div><div class="c-feature__body" part="body"><slot></slot></div></div>`);
  shadow("contour-shadow-kpi", `<div class="c-kpi" part="kpi"><div class="c-kpi__value" part="value"><slot name="value"></slot></div><div class="c-kpi__label" part="label"><slot name="label"></slot></div><div class="c-kpi__foot" part="foot"><slot name="delta"></slot><slot name="note"></slot></div></div>`);
  shadow("contour-shadow-stat", `<div class="c-stat" part="stat"><div class="c-stat__value" part="value"><slot name="value"></slot></div><div class="c-stat__label" part="label"><slot name="label"></slot></div><div class="c-stat__delta" part="delta"><slot name="delta"></slot></div></div>`);
  shadow("contour-shadow-meter", `<div class="c-meter" part="meter"><span class="c-meter__core" part="core"><span class="c-meter__value" part="value"><slot name="value"></slot></span><span class="c-meter__label" part="label"><slot name="label"></slot></span></span></div>`);
  shadow("contour-shadow-brownout", `<div class="c-brownout" part="brownout" data-level="0"><slot></slot></div>`);
  shadow("contour-shadow-widget-state", `<div class="c-widget-state" part="widget-state"><slot></slot></div>`);
  shadow("contour-shadow-donut", `<div class="c-donut" part="donut"><svg class="c-donut__ring" part="ring" viewBox="0 0 32 32"></svg><div class="c-donut__center" part="center"><slot name="value"></slot></div><div class="c-donut__list" part="list"><slot></slot></div></div>`);
  shadow("contour-shadow-axis", `<div class="c-axis" part="axis"><slot></slot></div>`);
  shadow("contour-shadow-brush", `<div class="c-brush" part="brush"><div class="c-brush__selection" part="selection"></div></div>`);
  shadow("contour-shadow-stacked-bar", `<div class="c-stacked-bar" part="bar"><slot></slot></div>`);
  shadow("contour-shadow-category", `<div class="c-category" part="category" role="listbox"><slot></slot></div>`);
  shadow("contour-shadow-gauge", `<div class="c-gauge" part="gauge"><svg class="c-gauge__dial" part="dial" aria-hidden="true" viewBox="0 0 100 100"><path class="c-gauge__track" part="track" d="M 10 90 A 40 40 0 0 1 90 90"></path><g class="c-gauge__zones"></g><line class="c-gauge__needle" part="needle" x1="50" y1="50" x2="50" y2="15"></line><circle class="c-gauge__hub" part="hub" cx="50" cy="50" r="4"></circle></svg><div class="c-gauge__value" part="value"><slot name="value"></slot></div><div class="c-gauge__band" part="band"><slot name="band"></slot></div></div>`);
  shadow("contour-shadow-diff", `<div class="c-diff" part="diff"><div class="c-diff__line c-diff__line--del" part="before"><span class="c-diff__sign">−</span><span><slot name="before"></slot></span></div><div class="c-diff__line c-diff__line--add" part="after"><span class="c-diff__sign">+</span><span><slot name="after"></slot></span></div></div>`);
  shadow("contour-shadow-do-dont", `<div class="c-do-dont" part="do-dont"><div class="c-do-dont__item c-do-dont__item--do" part="do"><slot name="do"></slot></div><div class="c-do-dont__item c-do-dont__item--dont" part="dont"><slot name="dont"></slot></div></div>`);
  shadow("contour-shadow-threshold", `<div class="c-threshold" part="threshold"><span class="c-threshold__fill" part="value"></span><span class="c-threshold__target" part="target"></span></div>`);
  shadow("contour-shadow-coordinate", `<div class="c-coordinate" part="coordinate"><span class="c-coordinate__value" part="value"><slot name="value"></slot></span></div>`);
  shadow("contour-shadow-install", `<div class="c-install" part="install" role="group" aria-label="Install command"><span class="c-install__prompt" part="prompt"><slot name="prompt"></slot></span><span class="c-install__command" part="command"><slot name="command"></slot></span><button class="c-btn c-btn--ghost c-btn--sm c-install__copy" part="copy" type="button" aria-label="Copy command">Copy</button></div>`);
  shadow("contour-shadow-toc", `<div class="c-toc" part="toc"><div class="c-toc__title" part="title"><slot name="title"></slot></div><nav class="c-toc__list" part="list"><slot></slot></nav></div>`);
  shadow("contour-shadow-testimonial", `<div class="c-testimonial" part="testimonial"><blockquote class="c-testimonial__quote" part="quote"><slot name="quote"></slot></blockquote><div class="c-testimonial__byline" part="byline"><span class="c-testimonial__name" part="name"><slot name="name"></slot></span><span class="c-testimonial__role" part="role"><slot name="role"></slot></span></div></div>`);
  shadow("contour-shadow-search-trigger", `<button class="c-search-trigger" part="trigger"><span><slot name="label"></slot></span><kbd class="c-search-trigger__kbd"><slot name="shortcut"></slot></kbd></button>`);
  shadow("contour-shadow-brand", `<a class="c-brand" part="brand"><span class="c-mark" part="mark"><slot name="mark"></slot></span><span class="c-brand__name" part="name"><slot name="name"></slot></span></a>`);
  shadow("contour-shadow-section-head", `<div class="c-section-head" part="head"><h2 class="c-section-head__title" part="title"><slot name="title"></slot></h2><p class="c-section-head__desc" part="desc"><slot name="desc"></slot></p></div>`);
  shadow("contour-shadow-loading", `<div class="c-loading" part="loading"><span class="c-spinner" part="spinner"></span><slot></slot></div>`);
   // Shadow tabs are a styling shell: panels are authored by the consumer
   shadow("contour-shadow-tabs", `<div class="c-tabs" part="tabs"><div class="c-tabs__list" part="list" role="tablist"><slot name="tabs"></slot></div><div class="c-tabs__panels" role="presentation"><slot></slot></div></div>`);
  shadow("contour-shadow-breadcrumb", `<nav class="c-breadcrumb" part="breadcrumb" aria-label="Breadcrumb"><ol><slot></slot></ol></nav>`);
  // U-17: contour-shadow-menu is a shadow-styled shell with role="menu"; the
  // consumer slots `role="menuitem"` children. It has no open/focus state of its
  // own — pair it with contour-context-menu (which owns open/Escape/focus
  // return) or drive focus with the standard menu keyboard contract.
  shadow("contour-shadow-menu", `<div class="c-menu" part="menu" role="menu"><slot></slot></div>`);
  shadow("contour-shadow-combobox", `<div class="c-combobox" part="combobox"><input class="c-combobox__input" part="input" type="text" /><ul class="c-combobox__list" part="list" hidden><slot></slot></ul></div>`);
  shadow("contour-shadow-chart", `<div class="c-chart" part="chart"><div class="c-chart__plot" part="plot"><slot></slot></div></div>`);
  shadow("contour-shadow-bivariate", `<div class="c-bivariate" part="bivariate"><div class="c-bivariate__matrix" part="matrix"><slot></slot></div></div>`);
  shadow("contour-shadow-bivariate-legend", `<div class="c-bivariate-legend" part="legend"><div class="c-bivariate-legend__matrix" part="matrix"><slot></slot></div></div>`);
  shadow("contour-shadow-expandable", `<details class="c-expandable" part="expandable"><summary class="c-expandable__summary"><slot name="summary"></slot></summary><div class="c-expandable__body" part="body"><slot></slot></div></details>`);
  shadow("contour-shadow-disclosure", `<details class="c-disclosure" part="disclosure"><summary><slot name="summary"></slot></summary><div class="c-disclosure__body" part="body"><slot></slot></div></details>`);
  shadow("contour-shadow-faq", `<div class="c-faq" part="faq"><div class="c-faq__question" part="question"><slot name="question"></slot></div><div class="c-faq__answer" part="answer"><slot name="answer"></slot></div></div>`);
   shadow("contour-shadow-code-tabs", `<div class="c-code-tabs" part="code-tabs"><div class="c-code-tabs__list" part="list" role="tablist"><slot name="tabs"></slot></div><div class="c-code-tabs__panels"><slot></slot></div></div>`);
  shadow("contour-shadow-header", `<header class="c-header" part="header"><div class="container c-header__inner" part="inner"><a class="c-brand" part="brand"><slot name="brand"></slot></a><nav class="c-header__nav" part="nav"><slot name="nav"></slot></nav><div class="c-header__actions" part="actions"><slot name="actions"></slot></div></div></header>`);
  shadow("contour-shadow-footer", `<footer class="c-footer" part="footer"><div class="container c-footer__grid" part="grid"><div class="c-footer__brand" part="brand"><slot name="brand"></slot></div><div class="c-footer__links" part="links"><slot name="links"></slot></div></div></footer>`);
  shadow("contour-shadow-container", `<div class="container" part="container"><slot></slot></div>`);
  // R31-03: contour-shadow-input / -textarea / -select / -table / -scheme-toggle
  // were removed. Each was a control shell that could not hold the state its
  // light twin holds (no value, no options, no rows, no toggle), so it was a
  // trap rather than a styling seam. Use the light <contour-input>,
  // <contour-select>, <contour-table> and <contour-scheme-toggle>, or style a
  // native control with the `.c-input` / `.c-table` classes directly.
  shadow("contour-shadow-spinner", `<span class="c-spinner" part="spinner" aria-label="Loading"></span>`);
  shadow("contour-shadow-code", `<pre class="c-code" part="code"><code><slot></slot></code><button class="c-code__copy" part="copy" type="button">Copy</button></pre>`);
  // (folded in from the hand-written component that used to carry its own copy of the sheet logic)
  shadow("contour-shadow-card", `<div class="c-card" part="card"> <div class="c-card__title" part="head"><slot name="title">Untitled</slot></div> <div class="c-card__body" part="body"><slot></slot></div> <div class="c-card__foot" part="foot"><slot name="foot"></slot></div> </div>`);
  // (folded in from the hand-written component that used to carry its own copy of the sheet logic)
  // (folded in from the hand-written component that used to carry its own copy of the sheet logic)
  shadow("contour-shadow-field", `<div class="c-field" part="field"> <label class="c-field__label" part="label"><slot name="label">Label</slot></label> <slot name="input"></slot> <span class="c-field__hint" part="hint"><slot name="hint"></slot></span> </div>`);
  // (folded in from the hand-written component that used to carry its own copy of the sheet logic)
  shadow("contour-shadow-alert", `<div class="c-alert" part="alert"> <div class="c-alert__title" part="title"><slot name="title"></slot></div> <div class="c-alert__body" part="body"><slot></slot></div> <div class="c-alert__actions" part="actions"><slot name="action"></slot></div> <button class="c-alert__close" part="close" type="button" aria-label="Close">×</button> </div>`);
shadow("contour-shadow-tag", `<span class="c-tag" part="tag"><slot></slot><button class="c-tag__remove" part="remove" type="button" aria-label="Remove">×</button></span>`);
shadow("contour-shadow-filter-pill", `<span class="c-filter-pill" part="filter-pill"><slot></slot><button class="c-filter-pill__remove" part="remove" type="button" aria-label="Remove filter">×</button></span>`);

  // The dialog is the one wrapper with behaviour, because a close button that
  // does not close is a control the reader cannot use.
  const DIALOG_MARKUP = withBasePart("<dialog class=\"c-dialog\" part=\"dialog\"> <div class=\"c-dialog__head\" part=\"head\"> <slot name=\"title\"></slot> <button class=\"c-btn c-btn--icon c-btn--ghost\" part=\"close\" type=\"button\" aria-label=\"Close\"> <svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m18 6-12 12M6 6l12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"/></svg> </button> </div> <div class=\"c-dialog__body\" part=\"body\"><slot></slot></div> <div class=\"c-dialog__foot\" part=\"foot\"><slot name=\"foot\"></slot></div> </dialog>");
  SHADOW_MARKUP["contour-shadow-dialog"] = DIALOG_MARKUP;
  recordParts("contour-shadow-dialog", DIALOG_MARKUP);
  class ContourShadowDialog extends ContourShadow {
    static contourTemplate = (typeof document !== "undefined") ? (() => {
      const tpl = document.createElement("template");
      setHTML(tpl, DIALOG_MARKUP);
      return tpl;
    })() : null;
    enhance(root) {
      super.enhance(root);
      // The base constructor AND connectedCallback both call enhance; the base's
      if (this._wiredShadowDialog) return;
      this._wiredShadowDialog = true;
      const dlg = root.querySelector("dialog");
      const close = root.querySelector('[part="close"]');
      if (close) close.addEventListener("click", () => dlg?.close());
      if (dlg) {
        let lastFocus = null;
        // `<dialog>` fires no `show` or `close` events in this engine (measured
        dlg.addEventListener("beforetoggle", (e) => {
          if (e.newState === "open") {
            lastFocus = document.activeElement;
            // beforetoggle fires BEFORE dialog.open flips, so the attribute
            // write must not re-enter attributeChangedCallback's show() path.
            this._syncingOpenAttr = true;
            if (!this.hasAttribute("open")) this.setAttribute("open", "");
            this._syncingOpenAttr = false;
            this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
            // Focus the close button or first focusable element
            const focusable = dlg.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
            if (focusable) try { focusable.focus(); } catch (e) {}
          } else if (e.newState === "closed") {
            this._syncingOpenAttr = true;
            if (this.hasAttribute("open")) this.removeAttribute("open");
            this._syncingOpenAttr = false;
            this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
            // Restore focus
            if (lastFocus && typeof lastFocus.focus === "function") {
              try { lastFocus.focus(); } catch (e) {}
            }
          }
        });
        // Focus trap: keep Tab within the dialog. R31-04: the focusables are not
        // only in the shadow tree — slotted light-DOM controls (the dialog body
        // is a <slot>) are real tab stops too, and `document.activeElement` is
        // the shadow host, not the control. Collect both, and read the
        // shadow-aware active element.
        const collectFocusable = () => {
          const sel = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";
          const out = Array.from(dlg.querySelectorAll(sel));
          for (const slot of dlg.querySelectorAll("slot")) {
            for (const n of slot.assignedElements({ flatten: true })) {
              if (n.matches(sel)) out.push(n);
              for (const sub of n.querySelectorAll(sel)) out.push(sub);
            }
          }
          return out;
        };
        const activeEl = () => (this.shadowRoot && this.shadowRoot.activeElement) || document.activeElement;
        dlg.addEventListener("keydown", (e) => {
          if (e.key !== "Tab") return;
          const focusables = collectFocusable();
          if (!focusables.length) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && activeEl() === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && activeEl() === last) {
            e.preventDefault();
            first.focus();
          }
        });
      }
    }
    static get observedAttributes() { return [...super.observedAttributes, "open"]; }
    attributeChangedCallback(name, oldValue, newValue) {
      super.attributeChangedCallback(name, oldValue, newValue);
      // The host's `open` attribute drives the inner native dialog, matching
      // the light family; without this the attribute was inert (R25-12).
      if (name === "open" && this.shadowRoot && !this._syncingOpenAttr) {
        const dlg = this.shadowRoot.querySelector("dialog");
        if (dlg) {
          if (newValue !== null && !dlg.open) this.show();
          else if (newValue === null && dlg.open) this.close();
        }
      }
    }
    connectedCallback() {
      super.connectedCallback();
      // R31-33: an `open` attribute set before the element was connected (or a
      // show() called while disconnected) must engage the dialog once it lands
      // in the document; showModal() on a disconnected dialog throws.
      if (this.hasAttribute("open")) this.show();
    }
    show() {
      // R31-33: showModal() throws on a disconnected element. If not yet
      // connected, leave the `open` attribute set; connectedCallback applies it.
      if (!this.isConnected) { if (!this.hasAttribute("open")) this.setAttribute("open", ""); return; }
      const d = this.shadowRoot?.querySelector("dialog");
      if (d && !d.open) d.showModal();
    }
    close() { const d = this.shadowRoot?.querySelector("dialog"); if (d && d.open) d.close(); }
    // Native-dialog parity with the light family (R20 T-32): showModal() is
    showModal() { this.show(); }
    get open() { return !!this.shadowRoot?.querySelector("dialog")?.open; }
    set open(v) { if (v) this.show(); else this.close(); }
    get returnValue() { return this.shadowRoot?.querySelector("dialog")?.returnValue ?? ""; }
    set returnValue(v) { const d = this.shadowRoot?.querySelector("dialog"); if (d) d.returnValue = String(v); }
  }
  define("contour-shadow-dialog", ContourShadowDialog);

  /**
   * Render a Declarative Shadow DOM string for a registered contour-shadow-* element.
   * Intended for SSR/string emission; returns null for unknown tags.
   */
  const renderShadowDSD = (tag, attrs = "", light = "") => {
    const markup = SHADOW_MARKUP[tag];
    if (typeof markup !== "string") return null;
    const attrStr = attrs ? (attrs.startsWith(" ") ? attrs : " " + attrs) : "";
    return `<${tag}${attrStr}><template shadowrootmode="open">${markup}</template>${light}</${tag}>`;
  };

  // Published once, at the end, so the array holds what the browser was actually
  const FROZEN_SHADOW_MARKUP = Object.freeze({ ...SHADOW_MARKUP });
  if (typeof globalThis !== "undefined") {
    globalThis.ContourShadowTemplates = FROZEN_SHADOW_MARKUP;
  }
  // Only the SHADOW vocabulary publishes here (R25-06). ContourElements and
  if (typeof window !== "undefined") {
    window.ContourShadowParts = Object.freeze(Object.fromEntries(
      Object.entries(SHADOW_PARTS_PUBLIC).map(([name, parts]) => [name, Object.freeze([...new Set(parts)])]),
    ));
    if (!window.Contour) window.Contour = {};
    try { window.Contour.shadowTemplates = FROZEN_SHADOW_MARKUP; } catch {}
  }

  export { SHADOW_MARKUP, renderShadowDSD };




/* Line numbers are real elements, not a CSS counter: a counter cannot be left
   out of a selection or the copied text. wireCopy drops them before copying.
   A highlight token can span several lines (a multi-line string or comment is
   one <span> whose text holds "\n"). Such a span cannot live inside one grid
   row, so the splitter walks the subtree, breaks at every newline and rebuilds
   each line with its own shallow clone of the spans it touches — the markup is
   preserved per line and no span crosses a row boundary (R24-149). */
const splitCodeLines = (code) => {
  // Flatten to per-line runs: { chain: [ancestor elements], text } split at "\n".
  const lines = [[]];
  let cur = lines[0];
  const walk = (node, chain) => {
    if (node.nodeType === 3) {
      String(node.textContent || "").split("\n").forEach((p, i) => {
        if (i) { cur = []; lines.push(cur); }
        if (p) cur.push({ chain, text: p });
      });
      return;
    }
    if (node.nodeType !== 1) return;
    const next = chain.concat(node);
    Array.from(node.childNodes).forEach((c) => walk(c, next));
  };
  Array.from(code.childNodes).forEach((n) => walk(n, []));
  const lastLine = lines[lines.length - 1];
  if (!lastLine.length && lines.length > 1) lines.pop();
  if (!lines.length) return;

  const frag = document.createDocumentFragment();
  lines.forEach((runs, i) => {
    const lineEl = document.createElement("span");
    lineEl.className = "c-code__line";
    lineEl.setAttribute("data-contour-generated", "line");
    // Reuse a clone while consecutive runs share the same ancestor at a depth.
    const clones = [];
    for (const run of runs) {
      for (let d = 0; d < run.chain.length; d++) {
        if (!clones[d] || clones[d]._contourSrc !== run.chain[d]) {
          const clone = run.chain[d].cloneNode(false); // shallow: attrs/class only
          clone._contourSrc = run.chain[d];
          if (d === 0) lineEl.appendChild(clone);
          else clones[d - 1].appendChild(clone);
          clones[d] = clone;
          clones.length = d + 1; // drop deeper clones from a different parent
        }
      }
      const parent = run.chain.length ? clones[run.chain.length - 1] : lineEl;
      parent.appendChild(document.createTextNode(run.text));
    }
    const num = document.createElement("span");
    num.className = "c-code__line-number";
    num.setAttribute("aria-hidden", "true");
    num.textContent = String(i + 1);
    lineEl.prepend(num);
    frag.appendChild(lineEl);
  });
  code.textContent = "";
  code.appendChild(frag);
};

const joinCodeLines = (code) => {
  const frag = document.createDocumentFragment();
  Array.from(code.querySelectorAll(".c-code__line")).forEach((l) => {
    Array.from(l.childNodes).forEach((n) => {
      if (n.classList && n.classList.contains("c-code__line-number")) return;
      frag.appendChild(n);
    });
    frag.appendChild(document.createTextNode("\n"));
  });
  code.textContent = "";
  code.appendChild(frag);
};

class ContourCard extends ContourBase {
    static get observed() { return ["title", "variant", "heading"]; }
    static get properties() { return { title: { attribute: "title" }, variant: { attribute: "variant" } }; }
    render() {
      this.classList.add("c-card");
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-card--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-card--" + variant);
      const title = this.getAttribute("title");
      if (title) {
        const h = this.ensure(".c-card__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-card__title"; return el; });
        if (h.parentNode === this && this.firstChild !== h) this.prepend(h);
        h.textContent = title;
      } else {
        const h = this.querySelector(".c-card__title");
        if (h) h.remove();
      }
    }
  }
  define("contour-card", ContourCard);
class ContourFeature extends ContourBase {
    static get observed() { return ["index", "title", "body", "heading"]; }
    static get properties() { return { index: { attribute: "index" }, title: { attribute: "title" }, body: { attribute: "body" } }; }
    render() {
      this.classList.add("c-feature");
      // `.c-feature` has no icon slot; the index line is its label.
      const index = this.getAttribute("index");
      const title = this.getAttribute("title");
      const body = this.getAttribute("body");
      if (index) {
        const x = this.ensure(".c-feature__index", () => { const el = document.createElement("span"); el.className = "c-feature__index"; return el; });
        x.textContent = index;
      } else {
        const x = this.querySelector(".c-feature__index");
        if (x) x.remove();
      }
      if (title) {
        const t = this.ensure(".c-feature__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-feature__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-feature__title");
        if (t) t.remove();
      }
      if (body) {
        const b = this.ensure(".c-feature__body", () => { const el = document.createElement("p"); el.className = "c-feature__body"; return el; });
        b.textContent = body;
      } else {
        const b = this.querySelector(".c-feature__body");
        if (b) b.remove();
      }
    }
  }
  define("contour-feature", ContourFeature);
class ContourSteps extends ContourBase {
    static get observed() { return ["steps", "current", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "heading", "cache-key", "no-cache"]; }
    static get properties() { return { steps: { attribute: "steps" }, current: { attribute: "current", type: Number }, src: { attribute: "src" } }; }
    render() {
      clearJsonError(this);
      this.classList.add("c-steps");
      // Native list semantics: an <ol> numbers itself and <li> are list items.
      let list = this.querySelector(".c-steps__list");
      if (!list) {
        list = document.createElement("ol");
        list.className = "c-steps__list";
        list.setAttribute("aria-label", this.getAttribute("aria-label") || "Steps");
        this.appendChild(list);
      }
      wireStates(this);
      loadRemote(this, "steps");
      if (renderStates(this, "steps")) return;
      const steps = remoteData(this, "steps");
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-steps__item"));
      // Adopt authored items into the ol so they share its semantics.
      authored.forEach((it) => { if (it.parentNode !== list) list.appendChild(it); });
      if (steps && !authored.length) {
        // Drop previously generated items so a re-render cannot stack a second set.
        Array.from(list.querySelectorAll(".c-steps__item")).forEach((n) => n.remove());
        try {
          const parsed = JSON.parse(steps);
          parsed.forEach((st, i) => {
            const item = document.createElement("li");
            item.className = "c-steps__item";
            item.tabIndex = -1;
            const title = typeof st === "string" ? st : st.title;
            const body = typeof st === "string" ? "" : st.body;
            if (title) {
              const h = document.createElement(headingTag(this, "h3"));
              h.className = "c-steps__title";
              h.textContent = title;
              item.appendChild(h);
            }
            if (body) {
              const p = document.createElement("p");
              p.className = "c-steps__body";
              p.textContent = body;
              item.appendChild(p);
            }
            list.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); renderJsonError(this, "steps", "steps"); }
      } else if (!steps && !authored.length) {
        renderEmpty(this, "steps");
      }
      // Reflect the current step onto the items without clobbering generated nodes.
      const attrCurrent = this.getAttribute("current");
      const current = (this._current != null) ? this._current : (attrCurrent != null ? parseInt(attrCurrent, 10) : NaN);
      const items = Array.from(this.querySelectorAll(".c-steps__item"));
      items.forEach((it, i) => {
        if (Number.isFinite(current) && i === current) it.setAttribute("aria-current", "step");
        else it.removeAttribute("aria-current");
        it.tabIndex = (Number.isFinite(current) && i === current) ? 0 : -1;
      });
      if (items.length && !Number.isFinite(current)) {
        items[0].tabIndex = 0;
      }
    }
    enhance() {
      if (!this._wiredSteps) {
        this._wiredSteps = true;
        this.addEventListener("keydown", (e) => {
          const items = Array.from(this.querySelectorAll(".c-steps__item"));
          if (!items.length) return;
          navKey(e, items, { wrap: false, homeEnd: true, rtl: isRtl(this),           onNavigate: (i) => { this._current = i; items.forEach((it, j) => { if (j === i) it.setAttribute("aria-current", "step"); else it.removeAttribute("aria-current"); it.tabIndex = j === i ? 0 : -1; }); const title = items[i].querySelector(".c-steps__title")?.textContent || ""; this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { index: i, title } })); }, onKey: () => { if (e.key === "Enter" || e.key === " ") { const idx = items.indexOf(document.activeElement); const title = document.activeElement.querySelector(".c-steps__title")?.textContent || ""; this.dispatchEvent(new CustomEvent("contour:step-activate", { bubbles: true, composed: true, detail: { index: idx, title } })); } } });
        });
        this.addEventListener("click", (e) => {
          const item = e.target && e.target.closest ? e.target.closest(".c-steps__item") : null;
          if (!item || !this.contains(item)) return;
          const items = Array.from(this.querySelectorAll(".c-steps__item"));
          const idx = items.indexOf(item);
          if (idx < 0) return;
          this._current = idx;
          items.forEach((it, i) => {
            if (i === idx) it.setAttribute("aria-current", "step");
            else it.removeAttribute("aria-current");
            it.tabIndex = i === idx ? 0 : -1;
          });
          const title = item.querySelector(".c-steps__title")?.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:step-activate", { bubbles: true, composed: true, detail: { index: idx, title } }));
        });
      }
    }
  }
define("contour-steps", ContourSteps);
class ContourLink extends ContourBase {
    static get observed() { return ["href", "label"]; }
    static get properties() { return { href: { attribute: "href" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-link");
      const href = this.getAttribute("href");
      const label = this.getAttribute("label");
      // Remove only generated anchors; an authored-only link renders nothing.
      Array.from(this.querySelectorAll("a[data-contour-generated]")).forEach((n) => n.remove());
      if (href && label) {
        const a = document.createElement("a");
        a.dataset.contourGenerated = "";
        a.href = safeHref(href);
        a.textContent = label;
        const ariaLabel = this.getAttribute("aria-label");
        if (ariaLabel) a.setAttribute("aria-label", ariaLabel);
        this.appendChild(a);
      }
    }
  }
  define("contour-link", ContourLink);
class ContourBrand extends ContourBase {
    static get observed() { return ["name", "tag"]; }
    static get properties() { return { name: { attribute: "name" }, tag: { attribute: "tag" } }; }
    render() {
      this.classList.add("c-brand");
      const name = this.getAttribute("name");
      const tag = this.getAttribute("tag");
      if (name) {
        const n = this.ensure(".c-brand__name", () => { const el = document.createElement("span"); el.className = "c-brand__name"; return el; });
        n.textContent = name;
      } else {
        const n = this.querySelector(".c-brand__name");
        if (n) n.remove();
      }
      if (tag) {
        const t = this.ensure(".c-brand__tag", () => { const el = document.createElement("span"); el.className = "c-brand__tag"; return el; });
        t.textContent = tag;
      } else {
        const t = this.querySelector(".c-brand__tag");
        if (t) t.remove();
      }
    }
  }
  define("contour-brand", ContourBrand);
class ContourSectionHead extends ContourBase {
    static get observed() { return ["title", "desc", "heading"]; }
    static get properties() { return { title: { attribute: "title" }, desc: { attribute: "desc" } }; }
    render() {
      this.classList.add("c-section-head");
      const title = this.getAttribute("title");
      const desc = this.getAttribute("desc");
      // icon badge
      if (!this.querySelector(".c-icon-badge")) {
        const badge = document.createElement("div");
        badge.className = "c-icon-badge";
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#i-crosshair");
        svg.appendChild(use);
        badge.replaceChildren(svg);
        this.prepend(badge);
      }
      // content wrapper
      let content = this.querySelector(":scope > div:not(.c-icon-badge)");
      if (!content) {
        content = document.createElement("div");
        this.appendChild(content);
      }
      if (title) {
        const t = this.ensure(".c-section-head__title", () => { const el = document.createElement(headingTag(this, "h2")); el.className = "c-section-head__title"; return el; });
        t.textContent = title;
        if (t.parentNode !== content) content.appendChild(t);
      } else {
        const t = this.querySelector(".c-section-head__title");
        if (t) t.remove();
      }
      if (desc) {
        const d = this.ensure(".c-section-head__desc", () => { const el = document.createElement("p"); el.className = "c-section-head__desc"; return el; });
        d.textContent = desc;
        if (d.parentNode !== content) content.appendChild(d);
      } else {
        const d = this.querySelector(".c-section-head__desc");
        if (d) d.remove();
      }
    }
  }
  define("contour-section-head", ContourSectionHead);
class ContourDiff extends ContourBase {
    static get observed() { return ["before", "after"]; }
    static get properties() { return { before: { attribute: "before" }, after: { attribute: "after" } }; }
    render() {
      this.classList.add("c-diff");
      // U-15: the lines are role="listitem", so the host must be their list
      // parent (a group is not a valid parent for listitem → axe
      // aria-required-parent). The host IS the list of diff lines.
      this.setAttribute("role", "list");
      this.setAttribute("aria-label", labelText(this, "diff", "Diff"));
      // The block is a list of lines, not two panes: each `.c-diff__line` carries
      // a sign, number and text, with `--add`/`--del` as its only states.
      Array.from(this.querySelectorAll(".c-diff__line")).forEach((n) => n.remove());
      const line = (kind, sign, text, num) => {
        const el = document.createElement("div");
        el.className = kind ? `c-diff__line c-diff__line--${kind}` : "c-diff__line";
        el.setAttribute("role", "listitem");
        el.setAttribute("tabindex", "0");
        // Emit sign+number+text (3 children matching the grid).
        const s = document.createElement("span");
        s.className = "c-diff__sign";
        s.textContent = sign;
        const n = document.createElement("span");
        n.className = "c-diff__num";
        n.setAttribute("aria-hidden", "true");
        n.textContent = String(num || "");
        const code = document.createElement("span");
        code.textContent = text;
        el.append(s, n, code);
        return el;
      };
      const before = this.getAttribute("before");
      const after = this.getAttribute("after");
      // Split before/after on newlines so multi-line values render as separate lines.
      let lineNum = 1;
      if (before) {
        String(before).split("\n").forEach((l) => {
          this.appendChild(line("del", "−", l, lineNum++));
        });
      }
      if (after) {
        String(after).split("\n").forEach((l) => {
          this.appendChild(line("add", "+", l, lineNum++));
        });
      }
    }
    enhance() {
      if (this._wiredDiff) return;
      this._wiredDiff = true;
      this.addEventListener("click", (e) => {
        const line = e.target && e.target.closest ? e.target.closest(".c-diff__line") : null;
        if (line && this.contains(line)) {
          const kind = line.classList.contains("c-diff__line--add") ? "add" : line.classList.contains("c-diff__line--del") ? "del" : "context";
          const text = line.querySelector("span:last-child")?.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:diff-activate", { bubbles: true, composed: true, detail: { kind, text } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const line = e.target && e.target.closest ? e.target.closest(".c-diff__line") : null;
        if (!line || !this.contains(line)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          line.click();
        }
      });
    }
  }
  define("contour-diff", ContourDiff);
class ContourDoDont extends ContourBase {
    static get observed() { return ["do", "dont"]; }
    static get properties() { return { do: { attribute: "do" }, dont: { attribute: "dont" } }; }
    render() {
      this.classList.add("c-do-dont");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "do-and-dont", "Do and don't"));
      // An item is one element with a state modifier (`__item--do`/`--dont`) and
      // a `__label`; there is no `__do`/`__dont` element.
      Array.from(this.querySelectorAll(".c-do-dont__item")).forEach((n) => n.remove());
      // role + tabindex are set in render so they survive re-render (enhance() runs
      // once); items are keyboard-activated, so they are buttons, not listitems.
      const item = (kind, word, text) => {
        const el = document.createElement("div");
        el.className = `c-do-dont__item c-do-dont__item--${kind}`;
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
        const label = document.createElement("p");
        label.className = "c-do-dont__label";
        label.textContent = word;
        const body = document.createElement("p");
        body.className = "u-muted";
        body.textContent = text;
        el.append(label, body);
        return el;
      };
      const doText = this.getAttribute("do");
      const dontText = this.getAttribute("dont");
      if (doText) this.appendChild(item("do", "Do", doText));
      if (dontText) this.appendChild(item("dont", "Don't", dontText));
    }
    enhance() {
      if (this._wiredDoDont) return;
      this._wiredDoDont = true;
      this.addEventListener("click", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-do-dont__item") : null;
        if (item && this.contains(item)) {
          const kind = item.classList.contains("c-do-dont__item--do") ? "do" : "dont";
          const text = item.querySelector(".u-muted")?.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:do-dont-activate", { bubbles: true, composed: true, detail: { kind, text } }));
        }
      });
      // Make items focusable and keyboard-activatable.
      Array.from(this.querySelectorAll(".c-do-dont__item")).forEach((it) => {
        if (!it.hasAttribute("tabindex")) it.setAttribute("tabindex", "0");
        if (!it.hasAttribute("role")) it.setAttribute("role", "button");
      });
      this.addEventListener("keydown", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-do-dont__item") : null;
        if (!item || !this.contains(item)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.click();
        }
      });
    }
  }
  define("contour-do-dont", ContourDoDont);
class ContourFlag extends ContourBase {
    static get observed() { return ["variant", "label"]; }
    static get properties() { return { variant: { attribute: "variant" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-flag");
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-flag--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-flag--" + variant);
      const label = this.getAttribute("label");
      if (label) {
        // Update the text node, not textContent, so authored children survive.
        let text = Array.from(this.childNodes).find((n) => n.nodeType === 3);
        if (!text) { text = document.createTextNode(""); this.appendChild(text); }
        text.nodeValue = label;
      }
    }
  }
  define("contour-flag", ContourFlag);
class ContourInstallFull extends ContourBase {
    static get observed() { return ["command", "prompt", "copyable"]; }
    static get properties() { return { command: { attribute: "command" }, prompt: { attribute: "prompt" }, copyable: { attribute: "copyable" } }; }
    render() {
      this.classList.add("c-install");
      // R36-050: the install block scrolls horizontally when the command is
      // wider than its container, so it is a named group; the copy button
      // inside is a tab stop that scrolls it into view.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "install-command", "Install command"));
      const prompt = this.getAttribute("prompt") || "$";
      const command = this.getAttribute("command") || "";
      if (command) {
        const p = this.ensure(".c-install__prompt", () => { const el = document.createElement("span"); el.className = "c-install__prompt"; return el; });
        p.textContent = prompt;
        const c = this.ensure(".c-install__command", () => { const el = document.createElement("span"); el.className = "c-install__command"; return el; });
        c.textContent = command;
        if (this.hasAttribute("copyable")) {
          this.ensure(".c-install__copy", () => {
            const btn = document.createElement("button");
            btn.className = "c-btn c-btn--ghost c-btn--sm c-install__copy";
            btn.type = "button";
            btn.setAttribute("aria-label", labelText(this, "copy-command", "Copy command"));
            btn.textContent = labelText(this, "copy", "Copy");
            return btn;
          });
        } else {
          const btn = this.querySelector(".c-install__copy");
          if (btn) btn.remove();
        }
      }
    }
    enhance() {
      // Interaction lives in behaviours.mjs so the shadow wrappers share it.
      wireCopy(this);
    }
  }
  define("contour-install", ContourInstallFull);
class ContourTestimonialFull extends ContourBase {
    static get observed() { return ["quote", "name", "role"]; }
    static get properties() { return { quote: { attribute: "quote" }, name: { attribute: "name" }, role: { attribute: "role" } }; }
    render() {
      this.classList.add("c-testimonial");
      const quote = this.getAttribute("quote");
      if (quote) {
        const q = this.ensure(".c-testimonial__quote", () => { const el = document.createElement("blockquote"); el.className = "c-testimonial__quote"; return el; });
        q.textContent = quote;
      } else {
        const q = this.querySelector(".c-testimonial__quote");
        if (q) q.remove();
      }
      const name = this.getAttribute("name");
      const role = this.getAttribute("role");
      if (name) {
        const by = this.ensure(".c-testimonial__byline", () => { const el = document.createElement("figcaption"); el.className = "c-testimonial__byline"; return el; });
        const n = by.querySelector(".c-testimonial__name") || (() => { const el = document.createElement("cite"); el.className = "c-testimonial__name"; by.appendChild(el); return el; })();
        n.className = "c-testimonial__name";
        n.textContent = name;
        if (role) {
          const r = by.querySelector(".c-testimonial__role") || (() => { const el = document.createElement("span"); el.className = "c-testimonial__role"; by.appendChild(el); return el; })();
          r.className = "c-testimonial__role";
          r.textContent = role;
        } else {
          const r = by.querySelector(".c-testimonial__role");
          if (r) r.remove();
        }
      } else {
        const by = this.querySelector(".c-testimonial__byline");
        if (by) by.remove();
      }
    }
  }
  define("contour-testimonial", ContourTestimonialFull);
class ContourShowcaseFull extends ContourBase {
    static get observed() { return ["title", "text", "media", "reverse", "items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "heading", "cache-key", "no-cache"]; }
    static get properties() { return { title: { attribute: "title" }, text: { attribute: "text" }, media: { attribute: "media" }, reverse: { attribute: "reverse" }, items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      clearJsonError(this);
      this.classList.add("c-showcase");
      this.setAttribute("role", "list");
      if (this.hasAttribute("reverse")) this.classList.add("c-showcase--reverse"); else this.classList.remove("c-showcase--reverse");
      const title = this.getAttribute("title");
      if (title) this.setAttribute("aria-label", title);
      else this.removeAttribute("aria-label");
      this.setAttribute("role", "region");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "showcase")) return;
      const items = remoteData(this, "items");
      const text = this.getAttribute("text");
      const media = this.getAttribute("media");
      if (media) {
        // A figure with a figcaption is the native shape for an image + caption.
        const m = this.ensure(".c-showcase__media", () => { const el = document.createElement("figure"); el.className = "c-showcase__media"; return el; });
        if (/^https?:\/\/|^\/|^\.\/|\.(png|jpg|jpeg|svg|webp|gif|avif)$/i.test(media.trim())) {
          let img = m.querySelector("img");
          if (!img) { img = document.createElement("img"); m.appendChild(img); }
          img.src = media.trim();
          img.alt = title || "";
        } else {
          setHTML(m, sanitizeHtml(media));
        }
        if (title) {
          let cap = m.querySelector(".c-showcase__caption");
          if (!cap) { cap = document.createElement("figcaption"); cap.className = "c-showcase__caption"; m.appendChild(cap); }
          cap.textContent = title;
        }
      } else {
        const m = this.querySelector(".c-showcase__media");
        if (m) m.remove();
      }
      if (title) {
        const t = this.ensure(".c-showcase__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-showcase__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-showcase__title");
        if (t) t.remove();
      }
      if (text) {
        const p = this.ensure(".c-showcase__text", () => { const el = document.createElement("p"); el.className = "c-showcase__text"; return el; });
        p.textContent = text;
      } else {
        const p = this.querySelector(".c-showcase__text");
        if (p) p.remove();
      }
      const ul = this.querySelector(".c-showcase__list");
      const authored = ul ? Array.from(ul.children).filter((n) => n.tagName === "LI") : [];
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
          const l = this.ensure(".c-showcase__list", () => { const el = document.createElement("ul"); el.className = "c-showcase__list"; return el; });
          l.replaceChildren();
          parsed.forEach((it) => {
            const li = document.createElement("li");
            li.textContent = typeof it === "string" ? it : (it.label || it.title || "");
            l.appendChild(li);
          });
        } catch (e) { warnBadJson(this, "attribute", e); renderJsonError(this, "showcase", "items"); }
      } else if (!items && !authored.length && !title && !text && !media) {
        renderEmpty(this, "showcase");
      } else if (!items && ul) {
        ul.remove();
      }
    }
    enhance() {
      if (this._wiredShowcase) return;
      this._wiredShowcase = true;
      this.addEventListener("click", (e) => {
        const media = e.target && e.target.closest ? e.target.closest(".c-showcase__media") : null;
        if (media && this.contains(media)) {
          const title = this.getAttribute("title") || "";
          this.dispatchEvent(new CustomEvent("contour:showcase-activate", { bubbles: true, composed: true, detail: { title } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        // Authored interactive children own Enter/Space; only act on other targets.
        const target = e.target && e.target.closest ? e.target.closest("button, a, input, select, textarea, [role='button'], [role='link'], [role='checkbox'], [role='menuitem'], [role='option'], [role='tab']") : null;
        if (target && this.contains(target)) return;
        if (e.key === "Enter" || e.key === " ") {
          const media = this.querySelector(".c-showcase__media");
          if (media) {
            e.preventDefault();
            const title = this.getAttribute("title") || "";
            this.dispatchEvent(new CustomEvent("contour:showcase-activate", { bubbles: true, composed: true, detail: { title } }));
          }
        }
      });
    }
  }
define("contour-showcase", ContourShowcaseFull);
class ContourPricingFull extends ContourBase {
    static get observed() { return []; }
    render() {
      // `.c-pricing` is the grid; its parts live on `.c-price`. It stays a container.
      this.classList.add("c-pricing");
    }
  }
  define("contour-pricing", ContourPricingFull);
class ContourRecipeFull extends ContourBase {
    static get observed() { return ["title", "body", "canvas", "heading", "url", "tags", "head", "index"]; }
    static get properties() { return { title: { attribute: "title" }, body: { attribute: "body" }, canvas: { attribute: "canvas" }, url: { attribute: "url" }, tags: { attribute: "tags" }, head: { attribute: "head" }, index: { attribute: "index" } }; }
    render() {
      this.classList.add("c-recipe");
      // Frame chrome (browser mockup): opt-in via `url` attribute.
      const url = this.getAttribute("url");
      let frame = this.querySelector(".c-recipe__frame");
      if (url) {
        if (!frame) {
          frame = document.createElement("div");
          frame.className = "c-recipe__frame";
          const bar = document.createElement("div");
          bar.className = "c-recipe__frame-bar";
          for (let i = 0; i < 3; i++) { const dot = document.createElement("span"); dot.className = "c-recipe__frame-dot"; bar.appendChild(dot); }
          const urlEl = document.createElement("span");
          urlEl.className = "c-recipe__frame-url";
          bar.appendChild(urlEl);
          frame.appendChild(bar);
          this.prepend(frame);
        }
        const urlEl = frame.querySelector(".c-recipe__frame-url");
        if (urlEl) urlEl.textContent = url;
      } else if (frame) {
        frame.remove();
      }
      // Head (category/eyebrow above title).
      const head = this.getAttribute("head");
      if (head) {
        const h = this.ensure(".c-recipe__head", () => { const el = document.createElement("div"); el.className = "c-recipe__head"; return el; });
        h.textContent = head;
      } else {
        const h = this.querySelector(".c-recipe__head");
        if (h) h.remove();
      }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-recipe__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-recipe__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-recipe__title");
        if (t) t.remove();
      }
      // Index (recipe number, e.g. "01").
      const index = this.getAttribute("index");
      if (index) {
        const idx = this.ensure(".c-recipe__index", () => { const el = document.createElement("span"); el.className = "c-recipe__index"; return el; });
        idx.textContent = index;
      } else {
        const idx = this.querySelector(".c-recipe__index");
        if (idx) idx.remove();
      }
      const body = this.getAttribute("body");
      if (body) {
        const b = this.ensure(".c-recipe__desc", () => { const el = document.createElement("p"); el.className = "c-recipe__desc"; return el; });
        b.textContent = body;
      } else {
        const b = this.querySelector(".c-recipe__desc");
        if (b) b.remove();
      }
      // Tags (comma-separated list).
      const tags = this.getAttribute("tags");
      if (tags) {
        const t = this.ensure(".c-recipe__tags", () => { const el = document.createElement("div"); el.className = "c-recipe__tags"; return el; });
        t.innerHTML = "";
        tags.split(",").map((s) => s.trim()).filter(Boolean).forEach((tag) => {
          const span = document.createElement("span");
          span.textContent = tag;
          t.appendChild(span);
        });
      } else {
        const t = this.querySelector(".c-recipe__tags");
        if (t) t.remove();
      }
      const canvas = this.getAttribute("canvas");
      if (canvas) {
        const c = this.ensure(".c-recipe__canvas", () => { const el = document.createElement("div"); el.className = "c-recipe__canvas"; return el; });
        if (/^https?:\/\/|^\/|^\.\/|\.(png|jpg|jpeg|svg|webp|gif|avif)$/i.test(canvas.trim())) {
          let img = c.querySelector("img");
          if (!img) { img = document.createElement("img"); c.appendChild(img); }
          img.src = canvas.trim();
          img.alt = "";
        } else {
          setHTML(c, sanitizeHtml(canvas));
        }
      } else {
        const c = this.querySelector(".c-recipe__canvas");
        if (c) c.remove();
      }
    }
  }
  define("contour-recipe", ContourRecipeFull);
class ContourLogosFull extends ContourBase {
    static get observed() { return []; }
  render() {
    this.classList.add("c-logos");
    // No invented brands — an empty logo wall renders nothing.
  }
  }
  define("contour-logos", ContourLogosFull);
class ContourLandingFeaturesFull extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      clearJsonError(this);
      this.classList.add("c-landing-features");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "landing-features")) return;
      const items = remoteData(this, "items");
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-landing-features__item"));
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
          this.querySelectorAll(".c-landing-features__item").forEach((el) => el.remove());
          parsed.forEach((it) => {
            const item = document.createElement("div");
            item.className = "c-landing-features__item";
            if (it.icon) {
              const ic = document.createElement("span");
              ic.className = "c-landing-features__icon";
              const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
              svg.setAttribute("aria-hidden", "true");
              const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
              use.setAttribute("href", "#" + String(it.icon).replace(/[^a-zA-Z0-9_-]/g, ""));
              svg.appendChild(use);
              ic.appendChild(svg);
              item.appendChild(ic);
            }
             if (it.title) {
               const t = document.createElement("span");
               t.className = "c-landing-features__title";
               t.textContent = it.title;
               item.appendChild(t);
             }
            if (it.text) {
              const tx = document.createElement("p");
              tx.className = "c-landing-features__text";
              tx.textContent = it.text;
              item.appendChild(tx);
            }
            this.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); renderJsonError(this, "landing-features", "items"); }
      } else if (!items && !authored.length) {
        this.querySelectorAll(".c-landing-features__item").forEach((el) => el.remove());
        renderEmpty(this, "landing-features");
      }
    }
  }
define("contour-landing-features", ContourLandingFeaturesFull);
class ContourLandingHeroFull extends ContourBase {
    static get observed() { return ["actions", "title", "text", "heading", "preview"]; }
    static get properties() { return { actions: { attribute: "actions" }, title: { attribute: "title" }, text: { attribute: "text" }, preview: { attribute: "preview" } }; }
    render() {
      this.classList.add("c-landing-hero");
      // Preview mockup (product screenshot): opt-in via `preview` attribute.
      const preview = this.getAttribute("preview");
      let pv = this.querySelector(".c-landing-hero__preview");
      if (preview) {
        if (!pv) {
          pv = document.createElement("div");
          pv.className = "c-landing-hero__preview";
          const bar = document.createElement("div");
          bar.className = "c-landing-hero__preview-bar";
          for (let i = 0; i < 3; i++) { const dot = document.createElement("span"); dot.className = "c-landing-hero__preview-dot"; bar.appendChild(dot); }
          const body = document.createElement("div");
          body.className = "c-landing-hero__preview-body";
          pv.appendChild(bar);
          pv.appendChild(body);
          this.appendChild(pv);
        }
        const body = pv.querySelector(".c-landing-hero__preview-body");
        if (body) {
          if (/^https?:\/\/|^\/|^\.\/|\.(png|jpg|jpeg|svg|webp|gif|avif)$/i.test(preview.trim())) {
            body.innerHTML = "";
            const img = document.createElement("img");
            img.src = preview.trim();
            img.alt = "";
            body.appendChild(img);
          } else {
            setHTML(body, sanitizeHtml(preview));
          }
        }
      } else if (pv) {
        pv.remove();
      }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-landing-hero__title", () => { const el = document.createElement(headingTag(this, "h2")); el.className = "c-landing-hero__title"; return el; });
        t.textContent = title;
      }
      const text = this.getAttribute("text");
      if (text) {
        const t = this.ensure(".c-landing-hero__text", () => { const el = document.createElement("p"); el.className = "c-landing-hero__text"; return el; });
        t.textContent = text;
      }
      const actions = this.getAttribute("actions");
      const a = this.querySelector(".c-landing-hero__actions");
      const authored = a ? Array.from(a.children) : [];
      if (actions && !authored.length) {
        const el = this.ensure(".c-landing-hero__actions", () => { const e = document.createElement("div"); e.className = "c-landing-hero__actions"; return e; });
        try {
          const parsed = JSON.parse(actions);
          if (Array.isArray(parsed)) {
            el.replaceChildren();
            parsed.forEach((act) => {
              const btn = document.createElement(act.href ? "a" : "button");
              btn.className = "c-btn" + (act.primary ? " c-btn--primary" : "");
              if (act.href) btn.href = safeHref(act.href);
              else btn.type = "button";
              btn.textContent = act.label || act.text || "";
              el.appendChild(btn);
            });
          } else {
            setHTML(el, sanitizeHtml(actions));
          }
        } catch (_) {
          setHTML(el, sanitizeHtml(actions));
        }
      } else if (!actions && a && !authored.length) {
        a.remove();
      }
    }
  }
  define("contour-landing-hero", ContourLandingHeroFull);
class ContourLinkishFull extends ContourBase {
    static get observed() { return []; }
    render() { this.classList.add("c-linkish"); }
  }
  define("contour-linkish", ContourLinkishFull);
class ContourPriceFull extends ContourBase {
    static get observed() { return ["value", "format", "locale"]; }
    static get properties() { return { value: { attribute: "value" }, format: { attribute: "format" }, locale: { attribute: "locale" } }; }
    render() {
      this.classList.add("c-price");
      const value = this.getAttribute("value");
      // Format into a generated .c-price__amount span, preserving authored parts.
      let amount = this.querySelector(".c-price__amount");
      if (value) {
        if (!amount) {
          amount = document.createElement("span");
          amount.className = "c-price__amount";
          this.appendChild(amount);
        }
        amount.textContent = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"));
      } else if (amount) {
        amount.remove();
      }
    }
  }
  define("contour-price", ContourPriceFull);
class ContourProseFull extends ContourBase {
    static get observed() { return []; }
    render() { this.classList.add("c-prose"); }
  }
  define("contour-prose", ContourProseFull);
class ContourPanel extends ContourBase {
    static get observed() { return ["title", "subtitle", "status", "heading", "collapsible", "collapsed", "flush", "density"]; }
    static get properties() { return { title: { attribute: "title" }, subtitle: { attribute: "subtitle" }, status: { attribute: "status" }, collapsible: { attribute: "collapsible", type: Boolean }, collapsed: { attribute: "collapsed", type: Boolean }, flush: { attribute: "flush", type: Boolean }, density: { attribute: "density" } }; }
    render() {
      this.classList.add("c-panel");
      this.classList.toggle("c-panel--label", this.getAttribute("density") === "label");
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Panel");
      const title = this.getAttribute("title");
      const subtitle = this.getAttribute("subtitle");
      const status = this.getAttribute("status");
      if (title) {
        const h = this.ensure(".c-panel__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-panel__title"; return el; });
        if (h.parentNode === this && this.firstChild !== h) this.prepend(h);
        h.textContent = title;
      } else {
        const h = this.querySelector(".c-panel__title");
        if (h) h.remove();
      }
      if (subtitle) {
        const sub = this.ensure(".c-panel__subtitle", () => { const el = document.createElement("p"); el.className = "c-panel__subtitle"; return el; });
        sub.textContent = subtitle;
      } else {
        const sub = this.querySelector(".c-panel__subtitle");
        if (sub) sub.remove();
      }
      if (status) {
        const st = this.ensure(".c-panel__status", () => { const el = document.createElement("span"); el.className = "c-panel__status"; return el; });
        Array.from(st.classList).forEach((c) => { if (c.startsWith("c-panel__status--")) st.classList.remove(c); });
        if (status === "error" || status === "live") st.classList.add("c-panel__status--" + status);
        st.textContent = status;
      } else {
        const st = this.querySelector(".c-panel__status");
        if (st) st.remove();
      }
      // Collapsible widget chrome (CARTO-inspired): opt-in via `collapsible`.
      if (this.hasAttribute("collapsible")) {
        let btn = this.querySelector(".c-panel__collapse");
        if (!btn) {
          btn = document.createElement("button");
          btn.type = "button";
          btn.className = "c-panel__collapse c-btn c-btn--ghost c-btn--sm";
          btn.setAttribute("aria-label", labelText(this, "collapse", "Toggle panel"));
          // R24-134: SVG glyph instead of text arrows.
          setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><use href="#i-chevron-down" /></svg>');
          this.appendChild(btn);
        }
        if (this.hasAttribute("collapsed")) {
          this.classList.add("c-panel--collapsed");
          btn.setAttribute("aria-expanded", "false");
          setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><use href="#i-chevron-right" /></svg>');
        } else {
          this.classList.remove("c-panel--collapsed");
          btn.setAttribute("aria-expanded", "true");
          setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><use href="#i-chevron-down" /></svg>');
        }
      } else {
        const btn = this.querySelector(".c-panel__collapse");
        if (btn) btn.remove();
        this.classList.remove("c-panel--collapsed");
      }
      // Wrap authored content in a body so it picks up the panel's padding.
      const body = this.ensure(".c-panel__body", () => { const el = document.createElement("div"); el.className = "c-panel__body"; return el; });
      // Find-in-page (P7): collapsed body is until-found so browser find can reveal it; CSS hides it when collapsed.
      if (this.hasAttribute("collapsible") && this.hasAttribute("collapsed")) { if (supportsUntilFound()) body.setAttribute("hidden", "until-found"); }
      else if (body.getAttribute("hidden") === "until-found") body.removeAttribute("hidden");
      body.classList.toggle("c-panel__body--flush", this.hasAttribute("flush"));
      const head = this.querySelector(".c-panel__head");
      // Exclude the collapse toggle from the body wrap so it stays visible when collapsed.
      const collapseBtn = this.querySelector(".c-panel__collapse");
      Array.from(this.childNodes).forEach((n) => {
        if (n === body || n === head) return;
        if (n.nodeType === 1 && (n.classList.contains("c-panel__title") || n.classList.contains("c-panel__subtitle") || n.classList.contains("c-panel__status"))) return;
        if (n === collapseBtn) return;
        body.appendChild(n);
      });
      if (!body.parentNode) this.appendChild(body);
      // keep head before body
      if (head && head.parentNode === this && body.parentNode === this && head.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_PRECEDING) {
        this.insertBefore(body, head.nextSibling);
      }
    }
    enhance() {
      if (this._wiredPanel) return;
      this._wiredPanel = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-panel__collapse") : null;
        if (!btn || !this.contains(btn)) return;
        e.preventDefault();
        this.toggleAttribute("collapsed");
        this.dispatchEvent(new CustomEvent("contour:collapse", { bubbles: true, composed: true, detail: { collapsed: this.hasAttribute("collapsed") } }));
      });
    }
  }
  define("contour-panel", ContourPanel);
class ContourCta extends ContourBase {
    static get observed() { return ["title", "text", "actions", "heading"]; }
    static get properties() { return { title: { attribute: "title" }, text: { attribute: "text" }, actions: { attribute: "actions" } }; }
    render() {
      clearJsonError(this);
      this.classList.add("c-cta");
      const title = this.getAttribute("title");
      const text = this.getAttribute("text");
      if (title) {
        const t = this.ensure(".c-cta__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-cta__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-cta__title");
        if (t) t.remove();
      }
      if (text) {
        const p = this.ensure(".c-cta__text", () => { const el = document.createElement("p"); el.className = "c-cta__text"; return el; });
        p.textContent = text;
      } else {
        const p = this.querySelector(".c-cta__text");
        if (p) p.remove();
      }
      const actions = this.getAttribute("actions");
      // Remove only the generated actions wrap, not authored actions.
      const prevWrap = this.querySelector(".c-cta__actions");
      if (prevWrap) prevWrap.remove();
      if (actions) {
        try {
          const parsed = JSON.parse(actions);
          const wrap = document.createElement("div");
          wrap.className = "c-cta__actions";
          // Support {label, href, primary} like landing-hero.
          let hasPrimary = false;
          parsed.forEach((a) => {
            const label = typeof a === "string" ? a : (a.label || a);
            const href = typeof a === "object" && a ? a.href : null;
            const primary = typeof a === "object" && a ? a.primary : false;
            // Single-primary signal: first primary wins, rest are secondary.
            const isPrimary = primary && !hasPrimary;
            if (isPrimary) hasPrimary = true;
            const btn = document.createElement(href ? "a" : "button");
            btn.className = isPrimary ? "c-btn c-btn--primary" : "c-btn c-btn--ghost";
            if (href) { btn.href = safeHref(href); btn.setAttribute("role", "button"); }
            else btn.type = "button";
            btn.textContent = label;
            wrap.appendChild(btn);
          });
          this.appendChild(wrap);
        } catch (e) { warnBadJson(this, "attribute", e); renderJsonError(this, "cta", "actions"); }
      }
    }
  }
  define("contour-cta", ContourCta);
class ContourCode extends ContourBase {
    static get observed() { return ["title", "copyable", "numbered"]; }
    static get properties() { return { title: { attribute: "title" }, copyable: { attribute: "copyable", type: Boolean }, numbered: { attribute: "numbered", type: Boolean } }; }
    render() {
      this.classList.add("c-code");
      const title = this.getAttribute("title");
      if (title) {
        const head = this.ensure(".c-code__head", () => { const el = document.createElement("div"); el.className = "c-code__head"; return el; });
        if (head.parentNode === this && this.firstChild !== head) this.prepend(head);
        const t = head.querySelector(".c-code__title") || (() => { const el = document.createElement("div"); el.className = "c-code__title"; head.appendChild(el); return el; })();
        t.textContent = title;
      } else {
        const head = this.querySelector(".c-code__head");
        if (head) head.remove();
        const t = this.querySelector(".c-code__title");
        if (t) t.remove();
      }
      if (this.hasAttribute("copyable")) {
        const head = this.ensure(".c-code__head", () => { const el = document.createElement("div"); el.className = "c-code__head"; return el; });
        // Copy button into head with c-btn classes + icon + labelText.
        this.ensure(".c-code__copy", () => {
          const btn = document.createElement("button");
          btn.className = "c-btn c-btn--ghost c-btn--sm c-code__copy";
          btn.type = "button";
          setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14"><use href="#i-copy" /></svg>');
          btn.setAttribute("aria-label", labelText(this, "copy", "Copy"));
          head.appendChild(btn);
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-code__copy");
        if (btn) btn.remove();
      }
      // Wrap authored code text in a pre so it picks up padding.
      const pre = this.ensure("pre", () => { const el = document.createElement("pre"); return el; });
      // R36-050: the pre is the code block's horizontal scroller; name it
      // and make it keyboard-focusable (the .c-code pre:focus-visible rule
      // already insets its ring inside the overflow:hidden root).
      if (!pre.hasAttribute("tabindex")) pre.setAttribute("tabindex", "0");
      if (!pre.hasAttribute("role")) pre.setAttribute("role", "region");
      if (!pre.hasAttribute("aria-label")) pre.setAttribute("aria-label", labelText(this, "code-sample", "Code sample"));
      Array.from(this.childNodes).forEach((n) => {
        if (n === pre || (n.nodeType === 1 && (n.classList.contains("c-code__head") || n.classList.contains("c-code__copy")))) return;
        pre.appendChild(n);
      });
      if (!pre.querySelector("code")) {
        const code = document.createElement("code");
        while (pre.firstChild) code.appendChild(pre.firstChild);
        pre.appendChild(code);
      }
      if (pre.parentNode !== this) this.appendChild(pre);
      // keep head before pre
      const head = this.querySelector(".c-code__head");
      if (head && head.parentNode === this && pre.parentNode === this && head.compareDocumentPosition(pre) & Node.DOCUMENT_POSITION_PRECEDING) {
        this.insertBefore(pre, head.nextSibling);
      }
      // Line numbers are applied after wrapping and are idempotent: a flag on the
      // <code> prevents numbering the same source twice.
      const numbered = this.hasAttribute("numbered");
      this.classList.toggle("c-code--numbered", numbered);
      const codeEl = pre.querySelector("code");
      if (codeEl) {
        const split = codeEl.dataset.contourLines === "1";
        if (numbered && !split) {
          splitCodeLines(codeEl);
          codeEl.dataset.contourLines = "1";
        } else if (!numbered && split) {
          joinCodeLines(codeEl);
          delete codeEl.dataset.contourLines;
        }
      }
    }
    enhance() {
      // Interaction lives in behaviours.mjs so the shadow wrappers share it.
      wireCopy(this);
    }
  }
  define("contour-code", ContourCode);
class ContourPlate extends ContourBase {
    static get observed() { return []; }
    render() { this.classList.add("c-plate"); }
  }
  define("contour-plate", ContourPlate);
class ContourPullquote extends ContourBase {
    static get observed() { return ["quote", "name"]; }
    static get properties() { return { quote: { attribute: "quote" }, name: { attribute: "name" } }; }
    render() {
      this.classList.add("c-pullquote");
      const quote = this.getAttribute("quote");
      // `.c-pullquote` styles the paragraph and `cite`; there is no `__quote`/`__byline`.
      if (quote) {
        // Preserve a generated <cite> (attribution) while updating the quote text.
        Array.from(this.childNodes).forEach((n) => { if (n.nodeType === 3) n.remove(); });
        const cite = this.querySelector("cite");
        this.insertBefore(document.createTextNode(quote), cite);
      }
      const name = this.getAttribute("name");
      if (name) {
        const by = this.ensure("cite", () => { const el = document.createElement("cite"); this.appendChild(el); return el; });
        by.textContent = name;
      } else {
        const by = this.querySelector("cite");
        if (by) by.remove();
      }
    }
  }
  define("contour-pullquote", ContourPullquote);
class ContourAnchor extends ContourBase {
    static get observed() { return ["href", "label"]; }
    static get properties() { return { href: { attribute: "href" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-anchor");
      const href = this.getAttribute("href");
      const label = this.getAttribute("label");
      // Remove only generated anchors; an authored-only link renders nothing.
      Array.from(this.querySelectorAll("a[data-contour-generated]")).forEach((n) => n.remove());
      if (href && label) {
        const a = document.createElement("a");
        a.dataset.contourGenerated = "";
        a.href = safeHref(href);
        a.textContent = label;
        const ariaLabel = this.getAttribute("aria-label");
        if (ariaLabel) a.setAttribute("aria-label", ariaLabel);
        this.appendChild(a);
      }
    }
  }
  define("contour-anchor", ContourAnchor);

/**
 * Geocoder (CARTO-inspired): engine-agnostic search input + result list.
 * The consumer runs the geocoding service and passes results via `results`
 * (JSON array of {label, lat, lon}) or `src`. Contour renders the input and
 * list and emits `contour:search` (query) and `contour:select` (result).
 * Attributes: `placeholder`, `value`, `results`, `empty`, `loading`, `error`,
 * `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourGeocoder extends ContourBase {
    static get observed() { return ["placeholder", "value", "results", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { placeholder: { attribute: "placeholder" }, value: { attribute: "value" }, results: { attribute: "results" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-geocoder");
      wireStates(this);
      loadRemote(this, ["results"]);
      if (renderStates(this, "geocoder")) return;
      // The input carries `c-input` so it inherits the system control contract.
      let inp = this.querySelector(".c-geocoder__input");
      if (!inp) {
        inp = document.createElement("input");
        inp.type = "search";
        inp.className = "c-input c-geocoder__input";
        if (!inp.hasAttribute("aria-label")) inp.setAttribute("aria-label", this.getAttribute("placeholder") || "Search location");
        // Combobox contract: the input owns the list and announces the active option.
        inp.setAttribute("role", "combobox");
        inp.setAttribute("aria-autocomplete", "list");
        inp.setAttribute("aria-expanded", "false");
        this.appendChild(inp);
      }
      const ph = this.getAttribute("placeholder");
      if (ph) inp.setAttribute("placeholder", ph);
      const val = this.getAttribute("value");
      if (val !== null && inp.value !== val) inp.value = val;
      // Results
      Array.from(this.querySelectorAll(".c-geocoder__result")).forEach((n) => n.remove());
      Array.from(this.querySelectorAll(".c-geocoder__list")).forEach((n) => n.remove());
      let results = [];
      const rAttr = this.getAttribute("results");
      if (rAttr) { try { results = JSON.parse(rAttr); } catch (e) { results = []; } }
      const remote = remoteData(this, "results");
      // remoteData returns a string; parse it so fetched results render.
      if (typeof remote === "string") {
        try { const parsed = JSON.parse(remote); if (Array.isArray(parsed)) results = parsed; } catch (e) {}
      } else if (Array.isArray(remote)) {
        results = remote;
      }
      if (Array.isArray(results) && results.length) {
        // A rebuilt list has no active option, whatever was active before.
        this._geocoderIndex = -1;
        // One list id per host, so aria-controls survives a re-render.
        if (!this._geocoderListId) this._geocoderListId = contourId("geocoder-list");
        const list = document.createElement("ul");
        list.className = "c-geocoder__list";
        list.id = this._geocoderListId;
        list.setAttribute("role", "listbox");
        results.forEach((r, idx) => {
          const li = document.createElement("li");
          li.className = "c-geocoder__result";
          li.id = this._geocoderListId + "-" + idx;
          li.setAttribute("role", "option");
          li.setAttribute("aria-selected", "false");
          li.setAttribute("tabindex", "-1");
          li.textContent = (typeof r === "object") ? (r.label || r.name || "") : String(r);
          if (typeof r === "object") {
            if (r.lat != null) li.dataset.lat = String(r.lat);
            if (r.lon != null) li.dataset.lon = String(r.lon);
          }
          list.appendChild(li);
        });
        this.appendChild(list);
        inp.setAttribute("aria-controls", this._geocoderListId);
        inp.setAttribute("aria-expanded", "true");
      } else {
        inp.removeAttribute("aria-controls");
        inp.setAttribute("aria-expanded", "false");
        inp.removeAttribute("aria-activedescendant");
        this._geocoderIndex = -1;
        if (!this.hasAttribute("loading") && !this.hasAttribute("error")) {
          // Suppress the empty state before the user has typed anything.
          const inp = this.querySelector(".c-geocoder__input");
          if (inp && inp.value) renderEmpty(this, "geocoder");
        }
      }
    }
    enhance() {
      if (this._wiredGeocoder) return;
      this._wiredGeocoder = true;
      const inp = this.querySelector(".c-geocoder__input");
      // Active option index, re-derived from the DOM per event (rule 12). Must be
      // a number starting at -1: `undefined + 1` is NaN and selects nothing.
      if (typeof this._geocoderIndex !== "number") this._geocoderIndex = -1;
      const options = () => Array.from(this.querySelectorAll(".c-geocoder__result"));
      const active = () => {
        const opts = options();
        const i = this._geocoderIndex;
        return i >= 0 && i < opts.length ? opts[i] : null;
      };
      const setActive = (i) => {
        const opts = options();
        if (!opts.length) return;
        const next = Math.max(0, Math.min(opts.length - 1, Number.isFinite(i) ? i : 0));
        opts.forEach((o, n) => o.setAttribute("aria-selected", n === next ? "true" : "false"));
        this._geocoderIndex = next;
        if (inp) {
          if (next >= 0) inp.setAttribute("aria-activedescendant", opts[next].id);
          else inp.removeAttribute("aria-activedescendant");
        }
      };
      const clearActive = () => {
        this._geocoderIndex = -1;
        options().forEach((o) => o.setAttribute("aria-selected", "false"));
        if (inp) inp.removeAttribute("aria-activedescendant");
      };
      const select = (li) => {
        if (!li) return;
        // R24-132: emit numeric lat/lon, not strings.
        const result = { label: li.textContent.trim(), lat: li.dataset.lat ? Number(li.dataset.lat) : undefined, lon: li.dataset.lon ? Number(li.dataset.lon) : undefined };
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { result } }));
      };
      if (inp) {
        // Delegate input/keydown on host (rule 12): input is rebuilt every render, so listeners on it are lost.
        this.addEventListener("input", (e) => {
          if (e.target !== inp) return;
          clearActive();
          if (this._geocoderTimer) clearTimeout(this._geocoderTimer);
          this._geocoderTimer = setTimeout(() => {
            this._geocoderTimer = null;
            if (!this.isConnected) return;
            this.dispatchEvent(new CustomEvent("contour:search", { bubbles: true, composed: true, detail: { query: inp.value } }));
          }, 200);
        });
        this.addEventListener("keydown", (e) => {
          if (e.target !== inp) return;
          const opts = options();
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            if (!opts.length) return;
            e.preventDefault();
            const cur = this._geocoderIndex < 0 ? (e.key === "ArrowDown" ? -1 : opts.length) : this._geocoderIndex;
            setActive(cur + (e.key === "ArrowDown" ? 1 : -1));
            return;
          }
          if (e.key === "Enter") {
            e.preventDefault();
            // R24-132: Enter commits the label + closes the list.
            const li = active();
            if (li) {
              select(li);
              inp.setAttribute("aria-expanded", "false");
              inp.removeAttribute("aria-controls");
              clearActive();
            } else {
              this.dispatchEvent(new CustomEvent("contour:search", { bubbles: true, composed: true, detail: { query: inp.value } }));
            }
            return;
          }
          if (e.key === "Escape") {
            // R24-132: Escape hides the list (not ARIA-only).
            if (opts.length && inp.getAttribute("aria-expanded") === "true") {
              e.preventDefault();
              clearActive();
              inp.setAttribute("aria-expanded", "false");
              inp.removeAttribute("aria-controls");
              // Actually hide the list from the DOM.
              const list = this.querySelector(".c-geocoder__list");
              if (list) list.remove();
            }
          }
        });
      }
      this.addEventListener("click", (e) => {
        const li = e.target && e.target.closest ? e.target.closest(".c-geocoder__result") : null;
        if (!li || !this.contains(li)) return;
        select(li);
      });
      this.addEventListener("keydown", (e) => {
        const li = e.target && e.target.closest ? e.target.closest(".c-geocoder__result") : null;
        if (!li || !this.contains(li)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select(li);
        }
      });
    }
    disconnectedCallback() {
      // A pending debounce must not outlive its host (F-RO10).
      if (this._geocoderTimer) { clearTimeout(this._geocoderTimer); this._geocoderTimer = null; }
      super.disconnectedCallback();
    }
  }
  define("contour-geocoder", ContourGeocoder);
