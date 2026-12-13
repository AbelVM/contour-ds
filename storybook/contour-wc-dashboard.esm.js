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

/**
 * Data family barrel — the data-surface web components, split into semantic
 * fragments. Importing this module registers every data component (the
 * fragments are side-effectful: each defines its own custom elements). The
 * build concatenates the fragments for the IIFE/ESM bundles; this barrel keeps
 * `contour-ds/wc/data.mjs` working for consumers who import the family by name.
 */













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





/**
 * Table: web component wrapper.
 * Composition contract (P16, stable): authored content wins over the `rows`/`columns` JSON attributes — when authored children exist the JSON path is skipped entirely. Generated regions carry part="header"/part="body".
 * Attributes: `columns`, `rows`, `page`, `page-size`, `sort`, `sort-dir`, `virtual`, `title`, `selected`, `empty`, `loading`, `error`, `retry`, `skeleton`, `persist`.
 *
 * Controlled selection (R25-04, the write-half of the crossfilter contract;
 * the identity half is R24-161). `selected` is a JSON array of ROW KEYS and
 * drives the checkboxes from an external store; the `selected` JS property
 * (array) is the same door and wins over the attribute while pushed.
 *
 * Keying — shared with R24-161's "key by row datum not view position":
 *   1. an object row's `id` (or `key`) field;
 *   2. the cell of a column declared `{key: true}` (stringified);
 *   3. fallback: the row datum's canonical JSON (content identity — stable
 *      across sort/filter/virtual windowing; duplicate rows share a key, so
 *      declare a key column when the data repeats).
 * Every rendered row carries its key as `data-row-key`.
 *
 * Events keep the legacy positional fields and add identity alongside:
 * `contour:select` gains `key`/`index` on a checkbox change (`rows` stays the
 * positional array), and `contour:filter-change`'s filter gains
 * `selectedKeys` next to `selectedRows`. A consumer round-trips by writing
 * `filter.selectedKeys` back to `selected`. The attribute is read only when
 * it CHANGES — the component never reflects it back (an observed attribute
 * a component writes to itself would re-enter render). Without a `selected`
 * write the table keeps its legacy positional behaviour untouched.
 */
class ContourTable extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["columns", "rows", "page", "page-size", "sort", "sort-dir", "virtual", "title", "selected", "empty", "loading", "error", "retry", "skeleton", "persist", "density", "visible-columns", "cache-key", "lazy", "no-cache", "refresh", "src", "timeout"]; }
    static get properties() { return { columns: { attribute: "columns" }, rows: { attribute: "rows" }, page: { attribute: "page", type: Number }, pageSize: { attribute: "page-size", type: Number } }; }
    // R25-04: the property door. A push re-renders; a read returns the keys
    // actually selected (identity), whichever mode the table is in.
    get selected() { return this._selectionKeys(); }
    set selected(value) {
      this._pushedSelection = Array.isArray(value) ? value.map(String) : [];
      this.requestRender();
    }
    _rowKey(row) {
      if (row && typeof row === "object" && !Array.isArray(row)) {
        if (row.id !== undefined && row.id !== null) return String(row.id);
        if (row.key !== undefined && row.key !== null) return String(row.key);
      }
      const ki = this._keyCol;
      if (ki !== null && ki !== undefined && ki >= 0 && row && row[ki] !== undefined && row[ki] !== null) {
        const v = this._cellValue(row[ki]);
        if (v !== "") return String(v);
      }
      return JSON.stringify(row === undefined ? null : row);
    }
    _selectionKeys() {
      if (this._selectionControlled) return Array.from(this._selectedKeys || []);
      const data = this._rowData || [];
      return Array.from(this._selectedRows || []).map((i) => this._rowKey(data[i]));
    }
    // Controlled mode: the positional legacy field is DERIVED from the
    // identity state, so `rows` and `selectedKeys` can never disagree.
    _syncSelectionRows() {
      const data = this._rowData || [];
      const set = new Set();
      data.forEach((r, i) => { if (this._selectedKeys.has(this._rowKey(r))) set.add(i); });
      this._selectedRows = set;
    }
    _cellValue(cell) {
      if (cell === null || cell === undefined) return "";
      if (typeof cell === "object") return cell.value !== undefined ? cell.value : (cell.label !== undefined ? cell.label : JSON.stringify(cell));
      return cell;
    }
    // Resolve a row's cell for a column: array rows positional, object rows keyed (matches contour-data-grid).
    _cellFor(row, c, ci) {
      if (row && typeof row === "object" && !Array.isArray(row)) {
        const key = typeof c === "string" ? c : ((c && (c.key || c.label || c.title)) || "");
        if (key && row[key] !== undefined) return row[key];
        return row[ci];
      }
      return row ? row[ci] : undefined;
    }
    _compare(a, b, type) {
      const av = this._cellValue(a);
      const bv = this._cellValue(b);
      if (type === "number" || type === "numeric") {
        return (parseFloat(av) || 0) - (parseFloat(bv) || 0);
      }
      return String(av).localeCompare(String(bv), undefined, { numeric: true });
    }
    // R31-29: hide columns not listed in `visible-columns` (JSON index array).
    _applyVisibleColumns(table) {
      const raw = this.getAttribute("visible-columns");
      if (!raw) return;
      let vis = null;
      try { const p = JSON.parse(raw); if (Array.isArray(p)) vis = new Set(p.map(Number)); } catch (e) { /* ignore */ }
      if (!vis || !vis.size) return;
      const show = (i) => vis.has(i);
      table.querySelectorAll("thead tr th").forEach((th, i) => { th.hidden = !show(i); });
      table.querySelectorAll("tbody tr").forEach((tr) => {
        if (tr.children.length === 1 && tr.children[0].hasAttribute("colspan")) return; // spacer row
        Array.from(tr.children).forEach((td, i) => { td.hidden = !show(i); });
      });
    }
    render() {
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      // An authored label names the table; "Table" is the fallback.
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Table");
      // R34-123: a stable, announced selected-count. The region is visually
      // hidden and polite, so the count is read without shifting the layout;
      // clearing the selection (select-all off) resets it to empty.
      let selStatus = this.querySelector(".c-table__selection-status");
      if (!selStatus) {
        selStatus = document.createElement("span");
        selStatus.className = "c-table__selection-status visually-hidden";
        selStatus.setAttribute("aria-live", "polite");
        this.appendChild(selStatus);
      }
      const selCount = this._selectionControlled
        ? (this._selectedKeys ? this._selectedKeys.size : 0)
        : (this._selectedRows ? this._selectedRows.size : 0);
      selStatus.textContent = selCount ? `${selCount} selected` : "";
      wireStates(this);
      loadRemote(this, "rows");
      if (renderStates(this, "table")) return;
      // The host is not a <table>, so it carries no table rule. The scroller the
      // reflow contract requires is a real block element inside it.
      const columns = this.getAttribute("columns");
      const rows = remoteData(this, "rows");
      // Slot composition: an authored table wins over the JSON attributes.
      const authored = Array.from(this.children).filter((n) => !n.classList || (!n.classList.contains("c-table-wrap") && !n.classList.contains("c-table__selection-status")));
      if (columns && rows && !authored.length) {
        try {
          const cols = JSON.parse(columns);
          const data = JSON.parse(rows);
          // Sync sort state from attributes on first render or external change.
          const sortAttr = this.getAttribute("sort");
          const dirAttr = this.getAttribute("sort-dir");
          if (this._sortCol === undefined || sortAttr !== this._sortAttrLast || dirAttr !== this._sortDirAttrLast) {
            this._sortAttrLast = sortAttr;
            this._sortDirAttrLast = dirAttr;
            if (sortAttr !== null) {
              const idx = Number(sortAttr);
              this._sortCol = Number.isFinite(idx) ? idx : cols.findIndex((c) => (typeof c === "object" && c && (c.label || c.title || c) === sortAttr));
              if (this._sortCol < 0) this._sortCol = null;
            } else {
              this._sortCol = null;
            }
            this._sortDir = dirAttr === "descending" || dirAttr === "desc" ? -1 : 1;
          }
          // Apply sort.
          let working = Array.isArray(data) ? data.slice() : [];
          if (this._sortCol !== null && this._sortCol !== undefined && this._sortCol >= 0 && this._sortCol < cols.length) {
            const col = this._sortCol;
            const dir = this._sortDir || 1;
            const colSpec = cols[col];
            const type = (typeof colSpec === "object" && colSpec && colSpec.sortType) ? colSpec.sortType : "text";
            // Resolve the sort cell by column key for object rows (matches _cellFor); positional read was a no-op.
            working.sort((a, b) => this._compare(this._cellFor(a, colSpec, col), this._cellFor(b, colSpec, col), type) * dir);
          }
          // Column filters: narrow `working` by each active filter.
          if (!this._filters) this._filters = {};
          const activeFilters = Object.keys(this._filters).filter((k) => this._filters[k]);
          if (activeFilters.length) {
            working = working.filter((row) => activeFilters.every((k) => {
              const ci = Number(k);
              const q = String(this._filters[ci] || "").toLowerCase();
              if (!q) return true;
              // R28-37: key-resolved cell for object rows (positional row[ci] read undefined, filtering out all object rows).
              return String(this._cellValue(this._cellFor(row, cols[ci], ci))).toLowerCase().includes(q);
            }));
          }
          // Pagination.
          const pageSizeRaw = this.getAttribute("page-size");
          const pageSize = pageSizeRaw !== null ? parseInt(pageSizeRaw, 10) : NaN;
          const usePaging = Number.isFinite(pageSize) && pageSize > 0;
          // Sync internal page state with external attribute changes.
          let pageAttr = this.getAttribute("page");
          if (this.getAttribute("persist") && this.id) {
            const mode = this.getAttribute("persist");
            let stored = null;
            if (mode === "storage") { try { stored = localStorage.getItem("contour-table:" + this.id); } catch (e) {} }
            else if (mode === "url") { try { stored = new URLSearchParams(window.location.search).get("c-table-" + this.id); } catch (e) {} }
            if (stored !== null) pageAttr = stored;
          }
          if (this._pageInternal) {
            this._pageInternal = false;
            this._pageAttrLast = pageAttr;
          } else if (pageAttr !== this._pageAttrLast) {
            this._page = null;
            this._pageAttrLast = pageAttr;
          }
          let page = this._page !== null ? this._page : (parseInt(pageAttr || "1", 10));
          if (!Number.isFinite(page) || page < 1) page = 1;
          let totalPages = 1;
          let pageData = working;
          if (usePaging) {
            totalPages = Math.max(1, Math.ceil(working.length / pageSize));
            if (page > totalPages) page = totalPages;
            const start = (page - 1) * pageSize;
            pageData = working.slice(start, start + pageSize);
          }
          this._page = page;
          this._totalPages = totalPages;
          this._pageSize = pageSize;
          // Keep row objects in memory instead of serializing each into a data-row attribute: JSON duplicated data and bloated every row.
          this._rowData = pageData;
// R25-04: controlled selection input. The key column is resolved from column specs; `selected` attribute is parsed only when it changes (internal changes emit events for the store to write back — reflecting the attribute would re-enter render).
          this._keyCol = cols.findIndex((c) => typeof c === "object" && c !== null && c.key === true);
          this._selectedRows = this._selectedRows || new Set();
          this._selectedKeys = this._selectedKeys || new Set();
          const selAttr = this.getAttribute("selected");
          if (selAttr !== this._selectedAttrLast) {
            this._selectedAttrLast = selAttr;
            if (selAttr !== null) {
              try {
                const p = JSON.parse(selAttr);
                if (Array.isArray(p)) { this._selectedKeys = new Set(p.map(String)); this._selectionControlled = true; }
                else warnBadJson(this, "selected", new Error("not an array"));
              } catch (e) { warnBadJson(this, "selected", e); }
            } else if (this._pushedSelection === undefined) {
              this._selectionControlled = false;
            }
          }
          if (this._pushedSelection !== undefined) {
            this._selectedKeys = new Set(this._pushedSelection);
            this._selectionControlled = true;
          }
          if (this._selectionControlled) this._syncSelectionRows();

// The scroller must survive a re-render. Created through ensure() it was an ordinary generated node, so the base class dropped and rebuilt it on every render — including the render a scroll frame triggers. The replacement then had scrollTop 0, so the virtual window recomputed from the top and the table snapped back to row 0 on the first wheel tick (DW-5). keepNode() leaves it alive; its scroll offset is carried by the element instead of by a snapshot.
          const wrap = this._virtualWrap || this.keepNode(
            this.ensure(".c-table-wrap", () => {
              const el = document.createElement("div");
              el.className = "c-table-wrap";
              // R24-04: scroller wrapper needs to be focusable and labelled
              // so keyboard users can scroll it and screen readers announce it.
              el.setAttribute("tabindex", "0");
              el.setAttribute("role", "region");
              el.setAttribute("aria-label", labelText(this, "table-data", "Table data"));
              return el;
            })
          );
          this._virtualWrap = wrap;
// Reuse the existing table when columns are unchanged, rebuilding only the body. This avoids O(n) DOM churn on row-only updates.
          const colsKey = JSON.stringify(cols);
          const table = (wrap.querySelector("table.c-table") && this._tableCols === colsKey)
            ? wrap.querySelector("table.c-table")
            : (() => {
                const t = document.createElement("table");
                t.className = "c-table";
                // A table needs a caption: the host's region label is outside the table, so a reader who enters it hears column headers with no statement of what the table is. Visually hidden keeps the block layout unchanged.
                const captionEl = document.createElement("caption");
                captionEl.className = "visually-hidden";
                captionEl.textContent = this.getAttribute("title") || this.getAttribute("aria-label") || "Table";
                t.appendChild(captionEl);
                const thead = document.createElement("thead");
                thead.setAttribute("part", "header");
                const tr = document.createElement("tr");
                cols.forEach((c, i) => {
                  const colLabel = typeof c === "string" ? c : (c.label || c.title || c);
                  const th = document.createElement("th");
                  const sortable = (typeof c === "object" && c !== null && c.sort);
                  const isSelect = (typeof c === "object" && c !== null && c.select);
                  const isFilter = (typeof c === "object" && c !== null && c.filter);
                  const numeric = (typeof c === "object" && c !== null && (c.type === "number" || c.type === "numeric"));
                  if (numeric) th.classList.add("c-table__number");
if (isFilter) {
                      th.className = th.className.trim();
                      const inp = document.createElement("input");
                      inp.type = "search";
                      inp.className = "c-table__filter-input";
                      inp.placeholder = colLabel;
                      // A placeholder is not a label: a reader who tabs into the filter hears "edit text" with no column name. Name it.
                      inp.setAttribute("aria-label", labelText(this, "filter", "Filter") + " " + colLabel);
                      inp.dataset.filterIndex = String(i);
                      if (this._filters && this._filters[i]) inp.value = this._filters[i];
                      th.appendChild(inp);
                    } else if (isSelect) {
                      th.className = (th.className + " c-table__select").trim();
                      const cb = document.createElement("input");
                      cb.type = "checkbox";
                      cb.className = "c-table__select-all";
                      cb.setAttribute("aria-label", labelText(this, "select-all-rows", "Select all rows"));
                      // Stable identity for the base class's control-state restoration, so it never index-matches onto a row box.
                      cb.dataset.contourPreserveKey = "select-all";
                      th.appendChild(cb);
                    } else if (sortable) {
                    th.setAttribute("aria-sort", (this._sortCol === i)
                      ? (this._sortDir === -1 ? "descending" : "ascending")
                      : "none");
                    const wrapEl = document.createElement("span");
                    wrapEl.className = "c-table__sort";
                    wrapEl.textContent = colLabel;
                    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                    svg.setAttribute("aria-hidden", "true");
                    setHTML(svg, '<use href="#i-chevron-down" />');
                    wrapEl.appendChild(svg);
                    th.appendChild(wrapEl);
                  } else if (typeof c === "object" && c !== null && c.pinned) {
                    th.className = "c-table__pinned";
                    th.textContent = colLabel;
                  } else {
                    th.textContent = colLabel;
                  }
                  if (sortable) {
                    th.setAttribute("tabindex", "0");
                    th.setAttribute("role", "columnheader");
                    th.dataset.sortIndex = String(i);
                  }
                  tr.appendChild(th);
                });
                thead.appendChild(tr);
                t.appendChild(thead);
                const tbodyEl = document.createElement("tbody");
                tbodyEl.setAttribute("part", "body");
                t.appendChild(tbodyEl);
                return t;
              })();
          this._tableCols = colsKey;
          // R31-29: visible-columns (JSON array of column indices) hides the
          // others. Applied as a post-render hide so the sort indices and the
          // data model stay on the full column set.
          this._applyVisibleColumns(table);
          // Keep sort indicators in sync even when the table element is reused.
          cols.forEach((c, i) => {
            if (typeof c === "object" && c !== null && c.sort) {
              const th = table.querySelector("thead tr th:nth-child(" + (i + 1) + ")");
              if (th) th.setAttribute("aria-sort", (this._sortCol === i) ? (this._sortDir === -1 ? "descending" : "ascending") : "none");
            }
          });
          const tbody = table.querySelector("tbody");
          // Clearing the body clamps the scroller's scrollTop to 0 (the content is momentarily gone), so the virtual window would recompute from the top on the next scroll frame and the table would snap back to row 0 (DW-5). Carry the offset across the rebuild and restore it once the new rows are in. The scroll handler records what the reader asked for, because by the time render() runs the element may already have been clamped by the previous rebuild.
          const wrapScrollTop = this._tablePendingScrollTop != null ? this._tablePendingScrollTop : wrap.scrollTop;
          this._tablePendingScrollTop = null;
          tbody.innerHTML = "";
          const useVirtual = this.hasAttribute("virtual") && !usePaging && pageData.length > 100;
          // One fallback matching ui.mjs: the two used to disagree (36 vs 32), so a table and a data grid on the same page computed different windows from the same token.
          const rowHeight = this._measuredRowHeight || cssLength("--data-grid-row-height", 32);
          const windowSize = 30;
          const overscan = 10;
          let windowStart = 0;
          let visibleData = pageData;
          if (useVirtual) {
            // R34-58: the start clamp is the shared virtualRange geometry (the
            // grid uses the same helper), so the table and grid agree on where a
            // scroll offset lands; the table keeps its count-based window size.
            windowStart = virtualRange(wrapScrollTop, rowHeight, (windowSize - overscan) * rowHeight, pageData.length, overscan).start;
            visibleData = pageData.slice(windowStart, windowStart + windowSize + overscan * 2);
            table.setAttribute("aria-rowcount", String(pageData.length + 1));
            // Record which window is on screen so the scroll handler can tell a scroll that moves the window from one that does not.
            this._tableWindowStart = windowStart;
          } else {
            table.removeAttribute("aria-rowcount");
          }
          const addSpacer = (height) => {
            const tr = document.createElement("tr");
            tr.setAttribute("aria-hidden", "true");
            const td = document.createElement("td");
            td.colSpan = cols.length;
            td.style.blockSize = `${height}px`;
            td.style.padding = "0";
            tr.appendChild(td);
            tbody.appendChild(tr);
          };
          if (useVirtual) addSpacer(windowStart * rowHeight);
          if (visibleData.length === 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = cols.length;
            td.textContent = this.getAttribute("empty") || "No data";
            td.style.textAlign = "center";
            td.style.color = "var(--color-text-muted)";
            tr.appendChild(td);
            tbody.appendChild(tr);
          } else {
            visibleData.forEach((row, ri) => {
              const tr = document.createElement("tr");
              tr.dataset.rowIndex = String(windowStart + ri);
              // R25-04: the datum key rides the row so handlers and consumers can address identity, not view position.
              const rowKey = this._rowKey(row);
              tr.dataset.rowKey = rowKey;
              // One tab stop per grid, not one per row: every row is -1 and the arrow keys move a roving tabindex. A 1,000-row table was 1,000 tab stops before this.
              tr.setAttribute("tabindex", "-1");
              cols.forEach((c, ci) => {
                const isSelect = (typeof c === "object" && c !== null && c.select);
                const numeric = (typeof c === "object" && c !== null && (c.type === "number" || c.type === "numeric"));
                const td = document.createElement("td");
                if (numeric) td.classList.add("c-table__number");
if (isSelect) {
                    const cb = document.createElement("input");
                    cb.type = "checkbox";
                    cb.className = "c-table__row-select";
                    cb.dataset.rowIndex = String(windowStart + ri);
                    cb.setAttribute("aria-label", labelText(this, "select-row", "Select row") + " " + (rowKey ?? (windowStart + ri + 1)));
                    // The base class preserves form-control state across a re-render; UNKEYED checkboxes restore by position, which would paint the pre-sort checked positions onto the new row order (and a virtual window's onto different rows). The preserve key makes that restoration identity-based: a row's checked state follows its datum, and a row newly scrolled into the window keeps the state render gave it.
                    cb.dataset.contourPreserveKey = rowKey;
                    // Controlled mode checks by KEY (survives sort/filter/window moves); legacy mode keeps the positional contract. The checkbox's checked state is the ARIA reflection — a plain <table> row must not carry aria-selected (grid-only state).
                    if (this._selectionControlled) {
                      if (this._selectedKeys.has(rowKey)) cb.checked = true;
                    } else if (this._selectedRows && this._selectedRows.has(windowStart + ri)) {
                      cb.checked = true;
                    }
                    td.appendChild(cb);
                  } else {
                  td.textContent = this._cellValue(this._cellFor(row, c, ci));
                }
                tr.appendChild(td);
              });
              tbody.appendChild(tr);
            });
          }
          if (useVirtual) addSpacer(Math.max(0, pageData.length - windowStart - visibleData.length) * rowHeight);
          // Keep exactly one row in the tab order: the first rendered row when none is active yet, so the grid is a single tab stop.
          if (!tbody.querySelector('tr[tabindex="0"]')) {
            const first = tbody.querySelector("tr[data-row-index]");
            if (first) first.setAttribute("tabindex", "0");
          }
// Measure a real row so the virtual window uses the rendered height, not a guess: the old fixed 36px disagreed with the measured 64.1px, so the spacers and the scroll math were both wrong.
          if (!this._measuredRowHeight && !this._measuringRow) {
            const firstRow = tbody.querySelector("tr[data-row-index]");
            const h = firstRow ? firstRow.getBoundingClientRect().height : 0;
            if (h > 0) {
              this._measuredRowHeight = h;
              if (Math.abs(h - rowHeight) > 1) {
                this._measuringRow = true;
                requestAnimationFrame(() => { this._measuringRow = false; this.render(); });
              }
            }
          }
          if (table.parentNode !== wrap) {
            // Clear the contents, not the scroller: innerHTML = "" on the wrap would also reset its scrollTop, which is the offset the virtual window is computed from.
            while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
            wrap.appendChild(table);
          }
          if (wrap.parentNode !== this) this.appendChild(wrap);
          // Restore the scroll offset the body rebuild clamped away. Doing it here, before the browser has painted the empty body, is what keeps the virtual window anchored to the row the reader is looking at.
          if (useVirtual && wrapScrollTop > 0 && wrap.scrollTop !== wrapScrollTop) {
            // The scroll event this assignment emits is asynchronous — it fires after this task, by which time a try/finally flag has already been cleared. A timestamp is what survives the gap: the handler below ignores any scroll that arrives within a frame of a restore, because that scroll is the restore, not the reader.
            this._tableScrollRestoredAt = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
            wrap.scrollTop = wrapScrollTop;
          }
          // Optional fixed-row DOM windowing for large datasets. Opt-in via `virtual`.
          if (this.hasAttribute("virtual")) {
            wrap.style.maxHeight = wrap.style.maxHeight || "24rem";
            wrap.style.overflow = "auto";
            // content-visibility: auto on the wrap collapses its scrollHeight to the contain-intrinsic-size placeholder (300px), so a virtual scroller has nothing to scroll through and the window never advances (DW-5). The wrap is the scroll target here, so it must render its contents; the windowing already keeps the DOM small.
            wrap.style.contentVisibility = "visible";
            table.classList.add("c-table--virtual");
          } else {
            wrap.style.maxHeight = "";
            wrap.style.overflow = "";
            wrap.style.contentVisibility = "";
            table.classList.remove("c-table--virtual");
          }
          // Pagination footer.
          if (usePaging) {
            const footer = this.ensure(".c-table__pagination", () => { const el = document.createElement("div"); el.className = "c-table__pagination"; return el; });
            footer.innerHTML = "";
            const prev = document.createElement("button");
            prev.className = "c-btn c-btn--ghost c-btn--sm";
            prev.type = "button";
            prev.textContent = labelText(this, "prev", "Previous");
            prev.disabled = page <= 1;
            prev.dataset.action = "prev";
            const info = document.createElement("span");
            info.textContent = `${labelText(this, "page", "Page")} ${page} ${labelText(this, "of", "of")} ${totalPages}`;
            const next = document.createElement("button");
            next.className = "c-btn c-btn--ghost c-btn--sm";
            next.type = "button";
            next.textContent = labelText(this, "next", "Next");
            next.disabled = page >= totalPages;
            next.dataset.action = "next";
            footer.appendChild(prev);
            footer.appendChild(info);
            footer.appendChild(next);
          } else {
            const footer = this.querySelector(".c-table__pagination");
            if (footer) footer.remove();
          }
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!rows && !authored.length) {
        renderEmpty(this, "table");
      }
    }
// R25-04: re-assert the selection AFTER the base's form-control restore. That restore preserves user-typed state across a re-render and runs after render(); for a CONTROLLED selection the store-driven state is the truth, so the rendered checks are re-applied here — enhance() runs last on both the connect and the re-render path. Idempotent and window-sized; the select-all box keeps the base's own restoration.
    // R34-123: refresh the announced selected-count without a full re-render.
    _updateSelectionStatus() {
      const st = this.querySelector(".c-table__selection-status");
      if (!st) return;
      const n = this._selectionControlled ? (this._selectedKeys ? this._selectedKeys.size : 0) : (this._selectedRows ? this._selectedRows.size : 0);
      st.textContent = n ? `${n} selected` : "";
    }
    _applySelectionToDom() {
      this.querySelectorAll(".c-table__row-select").forEach((cb) => {
        const idx = Number(cb.dataset.rowIndex);
        if (!Number.isFinite(idx)) return;
        const row = this._rowData ? this._rowData[idx] : undefined;
        const checked = this._selectionControlled
          ? this._selectedKeys.has(this._rowKey(row))
          : !!(this._selectedRows && this._selectedRows.has(idx));
        if (cb.checked !== checked) cb.checked = checked;
      });
      // R31-32: the select-all box is tri-state when only part of the rendered
      // window is selected; without this it read as "nothing selected".
      const all = this.querySelector(".c-table__select-all");
      if (all) {
        const boxes = Array.from(this.querySelectorAll(".c-table__row-select"));
        const n = boxes.filter((cb) => cb.checked).length;
        all.checked = boxes.length > 0 && n === boxes.length;
        all.indeterminate = n > 0 && n < boxes.length;
        // A windowed table selects the rendered page, not the dataset, so its
        // control must say so — "Select all rows" would overstate the scope.
        all.setAttribute("aria-label", flagOn(this, "virtual")
          ? labelText(this, "select-visible-rows", "Select visible rows")
          : labelText(this, "select-all-rows", "Select all rows"));
      }
    }
    enhance() {
      this._applySelectionToDom();
      if (this._wiredTable) return;
      this._wiredTable = true;
      const handleSort = (th) => {
        const idx = Number(th.dataset.sortIndex);
        if (!Number.isFinite(idx)) return;
        // R34-122: three-state cycle — ascending → descending → none (reset), so
        // a reader can clear the sort from the header without a separate control.
        if (this._sortCol === idx) {
          if (this._sortDir === 1) this._sortDir = -1;
          else { this._sortCol = null; this._sortDir = 1; }
        } else {
          this._sortCol = idx;
          this._sortDir = 1;
        }
        const dir = this._sortCol === idx ? (this._sortDir === 1 ? "ascending" : "descending") : "none";
        this.dispatchEvent(new CustomEvent("contour:sort", { bubbles: true, composed: true, detail: { column: idx, direction: dir } }));
        this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { sort: this._sortCol === idx ? idx : null, sortDir: dir } } }));
        this.requestRender();
      };
      this.addEventListener("click", (e) => {
        const retryBtn = e.target && e.target.closest ? e.target.closest('button[data-action="retry"]') : null;
        if (retryBtn && this.contains(retryBtn)) {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:retry", { detail: { src: this.getAttribute("src") }, bubbles: true, composed: true }));
          return;
        }
        const th = e.target && e.target.closest ? e.target.closest("th[aria-sort]") : null;
        if (th && this.contains(th)) {
          e.preventDefault();
          handleSort(th);
          return;
        }
          const btn = e.target && e.target.closest ? e.target.closest(".c-table__pagination button") : null;
        if (btn && this.contains(btn)) {
          e.preventDefault();
          const action = btn.dataset.action;
          let page = this._page !== null ? this._page : (parseInt(this.getAttribute("page") || "1", 10));
          if (!Number.isFinite(page) || page < 1) page = 1;
          if (action === "prev" && page > 1) page -= 1;
          if (action === "next") page += 1;
            this._page = page;
            this._pageAttrLast = String(page);
// Reflect page on host for consumers (D-04); marked internal so render preserves _page (B3-01).
            this._pageInternal = true;
            this.setAttribute("page", String(page));
            this.dispatchEvent(new CustomEvent("contour:page", { bubbles: true, composed: true, detail: { page } }));
            this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { page } } }));
          const persist = this.getAttribute("persist");
          if (persist === "storage" && this.id) { try { localStorage.setItem("contour-table:" + this.id, String(page)); } catch (e) {} }
          else if (persist === "url" && this.id) { try { const url = new URL(window.location.href); url.searchParams.set("c-table-" + this.id, String(page)); window.history.replaceState(null, "", url.toString()); } catch (e) {} }
       }
       });
       this.addEventListener("keydown", (e) => {
         if (e.key !== "Enter" && e.key !== " ") return;
        const th = e.target && e.target.closest ? e.target.closest("th[aria-sort]") : null;
        if (th && this.contains(th)) {
          e.preventDefault();
          handleSort(th);
        }
      });
      // Column filter (F-09): re-render on filter input change.
      this.addEventListener("input", (e) => {
        const inp = e.target && e.target.closest ? e.target.closest(".c-table__filter-input") : null;
        if (!inp || !this.contains(inp)) return;
        const idx = Number(inp.dataset.filterIndex);
        if (!Number.isFinite(idx)) return;
        if (!this._filters) this._filters = {};
        this._filters[idx] = inp.value;
        this.requestRender();
        this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { column: idx, value: inp.value } } }));
      });
      this.addEventListener("scroll", (e) => {
        if (!this.hasAttribute("virtual") || !e.target || !e.target.classList || !e.target.classList.contains("c-table-wrap")) return;
// Only re-render when computed window moves. Scroller emits per-pixel scroll; rebuilding 50 rows per event is wasteful and creates feedback loop (rebuild emits scroll). Window = scrollTop/rowHeight; compare that index.
        const wrap = e.target;
        const rowHeight = this._measuredRowHeight || cssLength("--data-grid-row-height", 32);
        const maxStart = Math.max(0, (this._rowData ? this._rowData.length : 0) - 30);
        const start = Math.min(maxStart, Math.max(0, Math.floor(wrap.scrollTop / rowHeight) - 10));
        if (this._tableWindowStart === start) return;
        if (this._tableVirtualRaf) return;
// Remember offset reader asked for; render clears body clamping scrollTop to 0 before render reads it — carry value here.
        this._tablePendingScrollTop = wrap.scrollTop;
        const run = () => { this._tableVirtualRaf = 0; this.requestRender(); };
        this._tableVirtualRaf = typeof requestAnimationFrame === "function" ? requestAnimationFrame(run) : setTimeout(run, 16);
      }, true);
// A pending virtual-scroll frame must not outlive its host: the callback calls requestRender() on a detached element. Cancel whichever handle the environment produced (rAF id or setTimeout id).
      onDispose(this, () => {
        if (this._tableVirtualRaf) {
          if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(this._tableVirtualRaf);
          else clearTimeout(this._tableVirtualRaf);
          this._tableVirtualRaf = 0;
        }
      });
// Row selection (F-09): track checked rows and emit contour:select.
      // R25-04: in controlled mode the KEY set is the source of truth and the positional set is derived; in legacy mode the positional set stays the source of truth and keys are derived for the additive event fields.
      this._selectedRows = this._selectedRows || new Set();
      this.addEventListener("change", (e) => {
        const cb = e.target && e.target.closest ? e.target.closest(".c-table__row-select") : null;
        if (cb && this.contains(cb)) {
          const idx = Number(cb.dataset.rowIndex);
          if (!Number.isFinite(idx)) return;
          const key = this._rowKey(this._rowData ? this._rowData[idx] : undefined);
          if (this._selectionControlled) {
            if (cb.checked) this._selectedKeys.add(key); else this._selectedKeys.delete(key);
            this._syncSelectionRows();
          } else {
            if (cb.checked) this._selectedRows.add(idx); else this._selectedRows.delete(idx);
          }
          this._applySelectionToDom();
          this._updateSelectionStatus();
          const rows = Array.from(this._selectedRows);
          const keys = this._selectionKeys();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { rows, key, index: idx } }));
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { selectedRows: rows, selectedKeys: keys } } }));
          return;
        }
        const all = e.target && e.target.closest ? e.target.closest(".c-table__select-all") : null;
        if (all && this.contains(all)) {
          const cbs = Array.from(this.querySelectorAll(".c-table__row-select"));
          cbs.forEach((c) => { c.checked = all.checked; });
          if (this._selectionControlled) {
// Select-all scope = rendered rows (R24-161); controlled mode adds/removes keys, keeps selections outside window.
            cbs.forEach((c) => {
              const i = Number(c.dataset.rowIndex);
              const k = this._rowKey(this._rowData ? this._rowData[i] : undefined);
              if (all.checked) this._selectedKeys.add(k); else this._selectedKeys.delete(k);
            });
            this._syncSelectionRows();
          } else {
            this._selectedRows = new Set(all.checked ? cbs.map((c) => Number(c.dataset.rowIndex)) : []);
          }
          all.indeterminate = false;
          this._updateSelectionStatus();
          const rows = Array.from(this._selectedRows);
          const keys = this._selectionKeys();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { rows } }));
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { selectedRows: rows, selectedKeys: keys } } }));
        }
      });
// Map-linked table (CARTO-inspired): emit contour:hover on row hover so a consumer can highlight/zoom the corresponding feature on the map. Contour stays engine-agnostic: it only announces the row.
      this.addEventListener("mouseover", (e) => {
        const tr = e.target && e.target.closest ? e.target.closest("tbody tr") : null;
        if (!tr || !this.contains(tr)) return;
        const idx = Number(tr.dataset.rowIndex);
        if (!Number.isFinite(idx)) return;
        if (this._hoveredRow === idx) return;
        this._hoveredRow = idx;
        this.dispatchEvent(new CustomEvent("contour:hover", { bubbles: true, composed: true, detail: { row: idx } }));
      });
      this.addEventListener("mouseout", (e) => {
        const tr = e.target && e.target.closest ? e.target.closest("tbody tr") : null;
        if (!tr || !this.contains(tr)) return;
        const related = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest("tbody tr") : null;
        if (related === tr) return;
        this._hoveredRow = null;
        this.dispatchEvent(new CustomEvent("contour:leave", { bubbles: true, composed: true, detail: {} }));
      });
// Map-linked table (R16-17): click-to-zoom emits contour:zoom for engine-agnostic row highlighting.
      this.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest("input, button, select, textarea, a[href], label")) return;
        const tr = e.target && e.target.closest ? e.target.closest("tbody tr") : null;
        if (!tr || !this.contains(tr)) return;
        const rawIdx = tr.dataset.rowIndex !== undefined ? tr.dataset.rowIndex : tr.dataset.row;
        const idx = Number(rawIdx);
        if (!Number.isFinite(idx)) return;
        const rowData = (this._rowData && this._rowData[idx]) || null;
        this.dispatchEvent(new CustomEvent("contour:zoom", { bubbles: true, composed: true, detail: { row: idx, index: idx, data: rowData } }));
      });
      this.addEventListener("keydown", (e) => {
        const tr = e.target && e.target.closest ? e.target.closest("tbody tr") : null;
        if (!tr || !this.contains(tr)) return;
        const idx = Number(tr.dataset.rowIndex);
        if (!Number.isFinite(idx)) return;
        // Roving tabindex: arrows move the single tab stop, Home/End jump.
        if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
          const rows = Array.from(this.querySelectorAll("tbody tr[data-row-index]"));
          const at = rows.indexOf(tr);
          let next = at;
          if (e.key === "ArrowDown") next = Math.min(rows.length - 1, at + 1);
          else if (e.key === "ArrowUp") next = Math.max(0, at - 1);
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = rows.length - 1;
          if (next !== at && rows[next]) {
            e.preventDefault();
            rows.forEach((r) => r.setAttribute("tabindex", "-1"));
            rows[next].setAttribute("tabindex", "0");
            try { rows[next].focus(); } catch (err) {}
          }
          return;
        }
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true, detail: { row: idx } }));
      });
      // Cross-filter contract (R16-16): clear-all resets table sort/page/filter/selection state.
      this.addEventListener("contour:clear-all", () => {
        let changed = false;
        if (this.hasAttribute("sort")) { this.removeAttribute("sort"); changed = true; }
        if (this.hasAttribute("sort-dir")) { this.removeAttribute("sort-dir"); changed = true; }
        if (this._sortCol !== null && this._sortCol !== undefined) { this._sortCol = null; this._sortDir = 1; changed = true; }
        if (this.hasAttribute("page")) { this.removeAttribute("page"); changed = true; }
        if (this._filters && Object.keys(this._filters).length) {
          this._filters = {};
          this.querySelectorAll(".c-table__filter-input").forEach((inp) => { inp.value = ""; });
          changed = true;
        }
        if (this._selectedRows && this._selectedRows.size) { this._selectedRows.clear(); changed = true; }
        if (!this._selectionControlled && this._selectedKeys && this._selectedKeys.size) { this._selectedKeys.clear(); changed = true; }
        if (changed) {
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "table", filter: { sort: null, sortDir: null, page: null, filters: null } } }));
          this.requestRender();
        }
      });
    }
  }
  define("contour-table", ContourTable);
class ContourDataTable extends ContourTable {
    render() {
      super.render();
      this.classList.add("c-data-table");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "data-table", "Data table"));
    }
  }
  define("contour-data-table", ContourDataTable);
// R31-130: column picker over the table `columns` contract. A list of
// checkboxes (one per column); toggling one emits contour:column-toggle
// {column,visible} so the table can show/hide that column. No table fork.
class ContourColumnPicker extends ContourBase {
    static get observed() { return ["columns", "label"]; }
    static get properties() { return { columns: { attribute: "columns" }, label: { attribute: "label" } }; }
    // Contract (U-13): `columns` is a JSON array. Each item is either a string
    // (the column key) or an object `{ key?, value?, name?, label?, checked? }`.
    // The checkbox `data-column` (and the `contour:column-toggle` detail) always
    // carries a STRING key — `key ?? value ?? name ?? label` — never the object
    // stringified to "[object Object]". `checked`/`visible` default to true.
    render() {
      this.classList.add("c-column-picker");
      const btn = this.ensure(".c-column-picker__trigger", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-column-picker__trigger"; return b; });
      setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-sliders" /></svg>');
      btn.appendChild(document.createTextNode(" " + (this.getAttribute("label") || labelText(this, "columns", "Columns"))));
      const panel = this.ensure(".c-column-picker__panel", () => { const p = document.createElement("div"); p.className = "c-column-picker__panel"; return p; });
      let cols = [];
      try { const p = JSON.parse(this.getAttribute("columns") || "[]"); if (Array.isArray(p)) cols = p; } catch (e) { /* empty */ }
      panel.innerHTML = "";
      cols.forEach((c) => {
        const isStr = typeof c === "string";
        const name = isStr ? c : (c.label || c.name || c.key || c.value || "");
        // U-13: a string key, never "[object Object]".
        let key = isStr ? c : (c.key != null ? c.key : (c.value != null ? c.value : (c.name != null ? c.name : name)));
        key = String(key);
        const item = document.createElement("label");
        item.className = "c-column-picker__item";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = isStr ? true : (c.checked != null ? !!c.checked : (c.visible != null ? !!c.visible : true));
        cb.dataset.column = key;
        item.appendChild(cb);
        item.appendChild(document.createTextNode(" " + (name || key)));
        panel.appendChild(item);
      });
    }
    enhance() {
      if (this._wiredColPicker) return;
      this._wiredColPicker = true;
      this.addEventListener("change", (e) => {
        const cb = e.target && e.target.closest ? e.target.closest(".c-column-picker__item input") : null;
        if (!cb || !this.contains(cb)) return;
        this.dispatchEvent(new CustomEvent("contour:column-toggle", { bubbles: true, composed: true, detail: { column: cb.dataset.column, visible: cb.checked } }));
      });
    }
  }
  define("contour-column-picker", ContourColumnPicker);





const STREAM_BUFFER_MAX = 600;
const capBuffer = (arr, max = STREAM_BUFFER_MAX) => {
  if (!Array.isArray(arr) || arr.length <= max) return arr;
  // R32-12: a numeric series is reduced with extrema-preserving buckets, so a
  // short spike survives the 600-point cap instead of being stepped over by a
  // fixed stride. Non-numeric payloads (histogram bins) keep the stride.
  if (arr.every((v) => typeof v === "number" && Number.isFinite(v))) return decimateMinMax(arr, max);
  const step = Math.ceil(arr.length / max);
  const out = [];
  for (let i = 0; i < arr.length; i += step) out.push(arr[i]);
  const last = arr[arr.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
};

// R37-031: canvas renderer for large chart series. SVG DOM marks cap out
// around 10–50k nodes, so line/scatter/area marks switch to a single
// <canvas> overlay when the total rendered points across those series
// exceeds this threshold under renderer="auto" (the default). Bar, band
// and donut series stay SVG: they are few-mark encodings. Axes, grid,
// legend, tooltip and the data table are untouched.
export const CANVAS_RENDERER_THRESHOLD = 5000;

/** True for series whose marks the canvas overlay can draw. */
export function isCanvasMarkSeries(s) {
  if (!s || typeof s !== "object" || !Array.isArray(s.values)) return false;
  if (s.type === "donut" || s.type === "bar" || s.type === "histogram" || s.type === "band" || s.type === "stacked") return false;
  if (s.type === "scatter" || s.type === "line" || s.type === "area" || s.style === "area") return true;
  return !s.type; // untyped structured series take the line branch
}

/** Total rendered points across the canvas-eligible series in `parsed`. */
export function canvasMarkPointTotal(parsed) {
  if (!Array.isArray(parsed)) return 0;
  return parsed.reduce((sum, s) => sum + (isCanvasMarkSeries(s) ? s.values.length : 0), 0);
}

/**
 * Resolve the `renderer` attribute to the paint route actually used.
 * "canvas"/"svg" are honoured verbatim; "auto" (and any malformed or
 * empty value) falls back to the threshold rule.
 */
export function resolveChartRenderer(rawRenderer, totalPoints) {
  const v = rawRenderer == null ? "" : String(rawRenderer).trim().toLowerCase();
  if (v === "canvas") return "canvas";
  if (v === "svg") return "svg";
  return (Number(totalPoints) || 0) > CANVAS_RENDERER_THRESHOLD ? "canvas" : "svg";
}

// Precompute one canvas-eligible series in the SVG viewBox space
// (300×120) so a resize or cursor move can repaint without re-deriving
// domains. `seq` keeps the per-datum slot (null = gap) for line/area;
// `cursorPoints` is the valid-point ordinal list the keyboard cursor
// walks — the data-index model, with no DOM marks to query.
function buildCanvasSeriesModel(s, seriesIndex, colorCss) {
  if (s.type === "scatter") {
    const pts = [];
    (Array.isArray(s.values) ? s.values : []).forEach((v, dataIndex) => {
      if (isMissing(v)) return;
      const p = Array.isArray(v) ? { x: Number(v[0]) || 0, y: Number(v[1]) || 0 } : { x: Number(v && v.x) || 0, y: Number(v && v.y) || 0 };
      pts.push({ ...p, dataIndex });
    });
    // Loop, not Math.min.apply: the canvas route exists for series too
    // large for argument-spread domain maths.
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    if (!pts.length) { minX = 0; maxX = 1; minY = 0; maxY = 1; }
    const xRange = (maxX - minX) || 1;
    const yRange = (maxY - minY) || 1;
    const cursorPoints = pts.map((p) => ({
      x: ((p.x - minX) / xRange) * 300,
      y: 120 - ((p.y - minY) / yRange) * 120,
      dataIndex: p.dataIndex,
      title: p.x + ", " + p.y,
    }));
    return { kind: "scatter", seriesIndex, colorCss, seq: cursorPoints, cursorPoints };
  }
  const isArea = s.type === "area" || s.style === "area";
  const vals = Array.isArray(s.values) ? s.values : [];
  const finiteVals = vals.filter((v) => !isMissing(v)).map(Number).filter((v) => Number.isFinite(v));
  const mx = finiteVals.reduce((a, b) => (b > a ? b : a), finiteVals.length ? finiteVals[0] : 1);
  const mn = finiteVals.reduce((a, b) => (b < a ? b : a), finiteVals.length ? finiteVals[0] : 0);
  const rng = (mx - mn) || 1;
  const vlen = vals.length || 1;
  const seq = vals.map((v, pi) => {
    if (isMissing(v)) return null;
    const num = Number(v);
    if (!Number.isFinite(num)) return null;
    return { x: (pi / Math.max(1, vlen - 1)) * 300, y: 120 - ((num - mn) / rng) * 120, dataIndex: pi, title: String(v) };
  });
  return { kind: isArea ? "area" : "line", seriesIndex, colorCss, seq, cursorPoints: seq.filter(Boolean) };
}

// R37-074: worker-based chart data aggregation
// Threshold: total points across series > 20000 triggers worker aggregation
const WORKER_AGGREGATION_THRESHOLD = 20000;
// Target bucket count for worker aggregation (peak-preserving min/max per bucket)
const WORKER_BUCKET_COUNT = 1000;

/**
 * Peak-preserving binning for a numeric series.
 * Partitions the series into `bucketCount` buckets and preserves the min and max
 * value from each bucket (by index order), plus the endpoints.
 * Returns the decimated values array.
 *
 * @param {number[]} values - Finite numbers in plot order
 * @param {number} bucketCount - Target number of buckets (>= 2)
 * @returns {number[]} Decimated values preserving peaks/troughs
 */
export function binPeakPreserving(values, bucketCount) {
  if (!Array.isArray(values)) return [];
  const n = values.length;
  if (n <= bucketCount) return values.slice();
  if (bucketCount < 2) {
    const step = Math.ceil(n / Math.max(1, bucketCount));
    const out = [];
    for (let i = 0; i < n; i += step) out.push(values[i]);
    if (out[out.length - 1] !== values[n - 1]) out.push(values[n - 1]);
    return out;
  }
  // Reserve two endpoints; remaining budget split across buckets (2 points each: min + max)
  const buckets = Math.max(1, Math.floor((bucketCount - 2) / 2));
  const picked = new Set([0, n - 1]);
  for (let b = 0; b < buckets; b++) {
    const start = Math.floor((b * (n - 2)) / buckets) + 1;
    const end = Math.floor(((b + 1) * (n - 2)) / buckets) + 1; // exclusive
    if (end <= start) continue;
    let lo = start, hi = start;
    for (let i = start + 1; i < end; i++) {
      if (values[i] < values[lo]) lo = i;
      if (values[i] > values[hi]) hi = i;
    }
    picked.add(lo);
    picked.add(hi);
  }
  return [...picked].sort((a, b) => a - b).map((i) => values[i]);
}

/**
 * Compute a fingerprint for a dataset to detect material changes.
 * Hashes series attribute hashes and lengths.
 *
 * @param {Array} parsedSeries - Parsed series array
 * @returns {string} Fingerprint string
 */
function datasetFingerprint(parsedSeries) {
  if (!Array.isArray(parsedSeries)) return "";
  return parsedSeries.map(s => {
    const vals = Array.isArray(s.values) ? s.values : [];
    const len = vals.length;
    // Simple hash of first, middle, last values + length
    let h = len;
    if (len > 0) {
      h += vals[0] * 31;
      h += vals[Math.floor(len / 2)] * 31 * 31;
      h += vals[len - 1] * 31 * 31 * 31;
    }
    return String(h);
  }).join("|");
}

// Inline worker source as template string (created lazily via Blob URL)
const WORKER_SOURCE = `
self.onmessage = function(e) {
  const { series, bucketCount } = e.data;
  if (!Array.isArray(series)) return;
  const result = series.map(s => {
    const vals = Array.isArray(s.values) ? s.values : [];
    const finite = vals.filter(v => typeof v === 'number' && isFinite(v));
    if (finite.length <= bucketCount) return { values: finite, decimated: false };
    const decimated = binPeakPreserving(finite, bucketCount);
    return { values: decimated, decimated: true, originalLength: finite.length };
  });
  self.postMessage({ series: result });
};

function binPeakPreserving(values, bucketCount) {
  const n = values.length;
  if (n <= bucketCount) return values.slice();
  if (bucketCount < 2) {
    const step = Math.ceil(n / Math.max(1, bucketCount));
    const out = [];
    for (let i = 0; i < n; i += step) out.push(values[i]);
    if (out[out.length - 1] !== values[n - 1]) out.push(values[n - 1]);
    return out;
  }
  const buckets = Math.max(1, Math.floor((bucketCount - 2) / 2));
  const picked = new Set([0, n - 1]);
  for (let b = 0; b < buckets; b++) {
    const start = Math.floor((b * (n - 2)) / buckets) + 1;
    const end = Math.floor(((b + 1) * (n - 2)) / buckets) + 1;
    if (end <= start) continue;
    let lo = start, hi = start;
    for (let i = start + 1; i < end; i++) {
      if (values[i] < values[lo]) lo = i;
      if (values[i] > values[hi]) hi = i;
    }
    picked.add(lo);
    picked.add(hi);
  }
  return [...picked].sort((a, b) => a - b).map(i => values[i]);
}
`;

/* R24-88: keyed mark diffing. Reuses DOM nodes by position+tag instead of wiping with innerHTML, preserving focus and avoiding subtree re-allocation on minor edits. */
const patchChildren = (parent, src) => {
  const newNodes = Array.from(src.childNodes);
  const oldNodes = Array.from(parent.childNodes);
  const n = Math.max(newNodes.length, oldNodes.length);
  for (let i = 0; i < n; i++) {
    const oldN = oldNodes[i];
    const newN = newNodes[i];
    if (!oldN) { if (newN) parent.appendChild(newN); continue; }
    if (!newN) { parent.removeChild(oldN); continue; }
    if (oldN.nodeType === 1 && newN.nodeType === 1 && oldN.tagName === newN.tagName) {
      for (const a of Array.from(oldN.attributes)) {
        if (!newN.hasAttribute(a.name)) oldN.removeAttribute(a.name);
      }
      for (const a of Array.from(newN.attributes)) {
        const v = newN.getAttribute(a.name);
        if (oldN.getAttribute(a.name) !== v) oldN.setAttribute(a.name, v);
      }
      patchChildren(oldN, newN);
    } else if (oldN.nodeType === 3 && newN.nodeType === 3) {
      if (oldN.textContent !== newN.textContent) oldN.textContent = newN.textContent;
    } else {
      parent.replaceChild(newN, oldN);
    }
  }
};
/**
 * Coerce a histogram bin into the published shape.
 *
 * A bin may arrive from the author (`series[].bins`) or be pushed by a binder
 * (`chart.bins = …`). Both go through here so `bins` reads back the same way
 * whichever door it came through, and a malformed entry is dropped rather than
 * rendered as NaN geometry.
 */
const normalizeChartBin = (bin) => {
  if (!bin || typeof bin !== "object") return null;
  const x0 = Number(bin.x0);
  const x1 = Number(bin.x1);
  const count = Number(bin.count);
  if (!Number.isFinite(x0) || !Number.isFinite(x1) || !Number.isFinite(count)) return null;
  const out = { x0, x1, count };
  const normalized = Number(bin.normalized);
  if (Number.isFinite(normalized)) out.normalized = normalized;
  // U-1: a bin may carry its own colour (a value-range ramp). safeColor guards
  // injection; an invalid colour is dropped rather than rendered as a raw string.
  const color = safeColor(bin.color);
  if (color) out.color = color;
  return out;
};

/**
 * Chart: web component wrapper.
 * Attributes: `series`, `spec`, `axis`, `color`, `label`, `legend`, `renderer`, `brownout`, `brownout-level`, `empty`, `loading`, `error`, `retry`, `skeleton`, `zoomable`, `data-table`, `brush`, `brush-min`, `brush-max`, `brush-start`, `brush-end`.
 * Renderer (R37-031): `renderer="auto"` (default) paints line/scatter/area
 * marks on a canvas overlay once their total points exceed
 * CANVAS_RENDERER_THRESHOLD (5000); `"canvas"` forces it, `"svg"` forces
 * SVG marks; a malformed value falls back to auto. Bar/band/donut stay SVG.
 *
 * Colour precedence (R25-02): `series[].color` (safeColor-validated) >
 * chart-wide `color` attribute > the `--chart-N` categorical ramp.
 * Naming (R25-13): `label` > the axis JSON's label (top-level `label`/
 * `title`/`name`, or `x.label`) > author `aria-label` is never overwritten.
 * Legend (R25-14): auto-renders from `series[].label`; `legend="off"`
 * (also "false"/"none"/"0") suppresses it for consumers with their own chrome.
 * Brownout (R25-03): level ≥2 sheds legend, tooltip and the decorative
 * gridlines; level ≥3 is marks-only (axis, note and brush shed too). The
 * visually-hidden data table is NOT shed — it is the accessible alternative,
 * not chrome.
 */
class ContourChart extends ContourBase {
    static get updateMode() { return "keyed"; }
  static get observed() { return ["series", "spec", "axis", "color", "colors", "label", "legend", "renderer", "brownout", "brownout-level", "empty", "loading", "error", "retry", "skeleton", "zoomable", "data-table", "brush", "brush-min", "brush-max", "brush-start", "brush-end", "note", "annotations", "mean-marker", "median-marker", "bin-labels", "bucket-count", "limit-values", "title", "cache-key", "dir", "src", "data-animate"]; }
  static get properties() { return { series: { attribute: "series" }, spec: { attribute: "spec" }, axis: { attribute: "axis" }, color: { attribute: "color" }, colors: { attribute: "colors" }, label: { attribute: "label" }, legend: { attribute: "legend" }, renderer: { attribute: "renderer" }, zoomable: { attribute: "zoomable", type: Boolean }, brush: { attribute: "brush", type: Boolean }, note: { attribute: "note" }, annotations: { attribute: "annotations" }, "mean-marker": { attribute: "mean-marker", type: Boolean }, "median-marker": { attribute: "median-marker", type: Boolean }, "bucket-count": { attribute: "bucket-count" }, "limit-values": { attribute: "limit-values" } }; }
  // U-4: JS formatters. The `axis` attribute is JSON, so a consumer cannot pass a
  // function through it. These properties accept a function directly: `format`
  // formats a value-axis tick, `tooltipFormat` builds a mark's tooltip text.
  set format(fn) { this._jsFormat = typeof fn === "function" ? fn : null; this.requestRender(); }
  get format() { return this._jsFormat || null; }
  set tooltipFormat(fn) { this._jsTooltipFormat = typeof fn === "function" ? fn : null; this.requestRender(); }
  get tooltipFormat() { return this._jsTooltipFormat || null; }
// Bindable histogram contract (R18-68): consumer drives via bins/backgroundData/range (JS props, not attrs); push re-renders, read returns drawn bins.
  get bins() {
    const pushed = this._pushedBins;
    return (pushed && pushed.length ? pushed : this._renderedBins || []).map((b) => ({ ...b }));
  }
  set bins(value) {
    this._pushedBins = capBuffer(Array.isArray(value) ? value.map(normalizeChartBin).filter(Boolean) : []);
    this.requestRender();
  }
  get backgroundData() {
    const pushed = this._pushedBackground;
    return (pushed && pushed.length ? pushed : this._renderedBackground || []).map((b) => ({ ...b }));
  }
  set backgroundData(value) {
    this._pushedBackground = Array.isArray(value) ? value.map(normalizeChartBin).filter(Boolean) : [];
    this.requestRender();
  }
// `range` is JS property, not attr write: chart observes brush/start/end; setter calling setAttribute would re-enter render (wc-contract). Override consumed by render, never reflected back.
  _showsBrush() {
    return this.hasAttribute("brush") || this._rangeOverride !== undefined;
  }
  // R34-53: nearest-mark hit tolerance. Given a pointer position, return the
  // closest visible mark within `tol` px — a mark whose box contains the
  // pointer wins outright (a tall bar's centre is far from a click near its
  // top), otherwise the nearest mark centre. Unlaid-out boxes (jsdom, a hidden
  // plot) are skipped so a zero-size rect never captures a tap.
  _nearestMark(clientX, clientY, tol = 22) {
    const plot = this.querySelector(".c-chart__plot");
    if (!plot) return null;
    const marks = plot.querySelectorAll(".c-chart__bar, .c-chart__point, .c-donut__slice");
    let best = null;
    let bestScore = tol;
    for (const m of marks) {
      if (m.getAttribute("aria-hidden") === "true") continue;
      const r = m.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      const inside = clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
      const centre = Math.hypot(clientX - (r.left + r.width / 2), clientY - (r.top + r.height / 2));
      const score = inside ? 0 : centre;
      if (score < bestScore) { bestScore = score; best = m; }
    }
    return best;
  }
  get range() {
    const override = this._rangeOverride;
    if (override !== undefined) return override ? override.slice() : null;
    if (!this.hasAttribute("brush")) return null;
    const start = parseFloat(this.getAttribute("brush-start"));
    const end = parseFloat(this.getAttribute("brush-end"));
    return Number.isFinite(start) && Number.isFinite(end) ? [start, end] : null;
  }
  set range(value) {
    if (value == null) {
      this._rangeOverride = null;
      this.requestRender();
      return;
    }
    const pair = Array.isArray(value) ? value : [value, value];
    const start = Number(pair[0]);
    const end = Number(pair[1]);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return;
    this._rangeOverride = [start, end];
    this.requestRender();
  }
    _axisLabel() {
      const raw = this.getAttribute("axis");
      if (!raw) return "";
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
// R25-13: top-level label/title/name names chart; x.label = category axis title (next fallback); y.label = value axis title (rendered by _renderValueAxis).
          const x = parsed.x;
          return parsed.label || parsed.title || parsed.name
            || (x && typeof x === "object" && (x.label || x.title || x.name)) || "";
        }
        return String(parsed);
      } catch (e) { return raw; }
    }
// R25-02: one colour decision for marks AND legend swatches (never disagree). Precedence: series.color > chart color attr > categorical ramp (wrapped at 8). safeColor guards injection.
    _seriesColor(s, i) {
      const own = safeColor(s && typeof s === "object" ? s.color : "");
      if (own) return own;
      const wide = safeColor(this.getAttribute("color"));
      if (wide) return wide;
      return "var(--chart-" + ((i % 8) + 1) + ")";
    }
    // R25-14: legend opt-out. Presence-with-value flags follow the sparkline
    // convention (F-FC11): "off"/"false"/"none"/"0" all mean off.
    _legendOff() {
      const v = (this.getAttribute("legend") || "").trim().toLowerCase();
      return v === "off" || v === "false" || v === "none" || v === "0";
    }
    // R37-059: compile a declarative chart spec into the internal series array.
    // Spec grammar (minimal): {mark, encoding: {x?, y, color?}, data, transform?}.
    // mark: "line"|"bar"|"area"|"donut"|"scatter"|"band"
    // encoding.color="series" splits rows by distinct "series" field value into separate series.
    // transform: [{type:"stack"}] cumulative-sums y per x-category for bar/area.
    // Returns compiled series array or null on error (warning already emitted).
    _compileSpec(spec) {
      if (!spec || typeof spec !== "object") {
        warnBadJson(this, "spec", new Error("spec must be an object"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      const { mark, encoding, data, transform } = spec;
      const validMarks = ["line", "bar", "area", "donut", "scatter", "band"];
      if (!validMarks.includes(mark)) {
        warnBadJson(this, "spec", new Error(`unknown mark: ${mark}`));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      if (!Array.isArray(data) || data.length === 0) {
        warnBadJson(this, "spec", new Error("data must be a non-empty array"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      if (!encoding || typeof encoding !== "object") {
        warnBadJson(this, "spec", new Error("encoding is required"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      const yField = encoding.y;
      if (!yField) {
        warnBadJson(this, "spec", new Error("encoding.y is required"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      const xField = encoding.x || "x";
      const colorField = encoding.color;
      let rows = data;
      // Transform: stack (cumulative sum y per x-category) for bar/area only
      if (Array.isArray(transform)) {
        const hasStack = transform.some((t) => t && t.type === "stack");
        if (hasStack) {
          if (mark === "bar" || mark === "area") {
            const groups = new Map();
            for (const row of rows) {
              const cat = row[xField];
              if (!groups.has(cat)) groups.set(cat, []);
              groups.get(cat).push(row);
            }
            const stacked = [];
            for (const [cat, groupRows] of groups) {
              let cum = 0;
              for (const row of groupRows) {
                const yVal = Number(row[yField]) || 0;
                cum += yVal;
                stacked.push({ ...row, [yField]: cum });
              }
            }
            rows = stacked;
          } else {
            console.warn(`[contour] contour-chart: transform "stack" ignored for mark "${mark}" (only bar/area supported)`);
          }
        }
      }
      // If color encoding is "series", split rows by distinct "series" field value
      if (colorField === "series") {
        const seriesMap = new Map();
        for (const row of rows) {
          const seriesKey = row.series;
          if (seriesKey == null) continue;
          if (!seriesMap.has(seriesKey)) seriesMap.set(seriesKey, { label: String(seriesKey), values: [], type: mark });
          const s = seriesMap.get(seriesKey);
          const yVal = row[yField];
          if (!isMissing(yVal)) s.values.push(Number(yVal));
        }
        const series = Array.from(seriesMap.values());
        if (series.length === 0) {
          warnBadJson(this, "spec", new Error("no series generated from data (rows missing 'series' field)"));
          renderJsonError(this, "chart", "spec");
          return null;
        }
        // For donut: single series with all values (slices), legend comes from data order
        if (mark === "donut") {
          const allValues = rows.map(row => row[yField]).filter(v => !isMissing(v)).map(Number);
          return [{ label: encoding.y || "Series", values: allValues, type: "donut" }];
        }
        const typeMap = { line: "line", bar: "bar", area: "line", scatter: "scatter", band: "band" };
        series.forEach(s => { s.type = typeMap[mark]; });
        if (mark === "area") series.forEach(s => { s.style = "area"; });
        return series;
      }
      // No color encoding: single series
      const values = rows.map(row => row[yField]).filter(v => !isMissing(v)).map(Number);
      if (values.length === 0) {
        warnBadJson(this, "spec", new Error("no valid y values in data"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      const typeMap = { line: "line", bar: "bar", area: "line", donut: "donut", scatter: "scatter", band: "band" };
      const series = [{ label: encoding.y || "Series", values, type: typeMap[mark] }];
      if (mark === "area") series[0].style = "area";
      if (mark === "band") {
        warnBadJson(this, "spec", new Error("band mark requires lower/upper in data rows (not yet supported in spec)"));
        renderJsonError(this, "chart", "spec");
        return null;
      }
      return series;
    }
// Chart brownout shed: chrome (gridlines) at level ≥2; marks-only at ≥3 (axis, note, brush). Legend/tooltip shed at build sites.
    _applyBrownout() {
      const chrome = this.shed("chrome", 2);
      const marksOnly = this.shed("marks", 3);
      const plot = this.querySelector(".c-chart__plot");
      if (plot) plot.style.backgroundImage = chrome ? "none" : "";
      const axis = this.querySelector(".c-chart__axis");
      if (axis) axis.style.display = marksOnly ? "none" : "";
      const note = this.querySelector(".c-chart__note");
      if (note) note.style.display = marksOnly ? "none" : "";
      const brush = this.querySelector("contour-brush");
      if (brush) brush.style.display = marksOnly ? "none" : "";
    }
    _axisConfig() {
      const raw = this.getAttribute("axis");
      if (!raw) return null;
      try {
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === "object") ? parsed : null;
      } catch (e) { return null; }
    }
    // R37-059: compiled spec series lives on the instance, never written
    // back to the observed `series` attribute (that re-enters render).
    _seriesJson() { return this._compiledSeriesAttr || this.getAttribute("series"); }
    _valueDomain() {
      const series = this._seriesJson();
      if (!series) return null;
      try {
        const parsed = JSON.parse(series);
        let min = Infinity, max = -Infinity;
        let zeroBaseline = false;
        (Array.isArray(parsed) ? parsed : []).forEach((s) => {
          if (s && (s.type === "bar" || s.type === "histogram" || s.type === "stacked")) zeroBaseline = true;
          if (s && Array.isArray(s.values)) s.values.forEach((v) => {
            const n = Number(v);
            if (Number.isFinite(n)) { if (n < min) min = n; if (n > max) max = n; }
          });
          if (s && s.type === "band") {
            const lower = Array.isArray(s.lower) ? s.lower : [];
            const upper = Array.isArray(s.upper) ? s.upper : [];
            lower.forEach((v) => { const n = Number(v); if (Number.isFinite(n)) { if (n < min) min = n; if (n > max) max = n; } });
            upper.forEach((v) => { const n = Number(v); if (Number.isFinite(n)) { if (n < min) min = n; if (n > max) max = n; } });
          }
        });
        if (zeroBaseline && Number.isFinite(min) && Number.isFinite(max)) {
          min = Math.min(0, min);
          max = Math.max(0, max);
        }
        return Number.isFinite(min) && Number.isFinite(max) ? [min, max] : null;
      } catch (e) { return null; }
    }
    // U-2/U-3: paint mean/median reference markers and value annotations as
    // absolutely-positioned overlays on the plot. `frac` is the 0..1 position
    // across the plot's x-domain. The marks are decorative (aria-hidden): the
    // authoritative values live in the chart's data table.
    _renderChartMarkers(markers) {
      const plot = this._plot || this.querySelector(".c-chart__plot");
      if (!plot) return;
      Array.from(plot.querySelectorAll(".c-chart__marker, .c-chart__annotation")).forEach((n) => n.remove());
      if (!Array.isArray(markers) || !markers.length) return;
      markers.forEach((m) => {
        if (!m || !Number.isFinite(m.frac)) return;
        const el = document.createElement("div");
        el.className = m.kind === "annotation" ? "c-chart__annotation" : "c-chart__marker";
        el.style.left = (Math.max(0, Math.min(1, m.frac)) * 100).toFixed(3) + "%";
        if (m.kind && m.kind !== "annotation") el.dataset.kind = m.kind;
        if (m.label) {
          const lab = document.createElement("span");
          lab.className = "c-chart__marker-label";
          lab.textContent = m.label;
          el.appendChild(lab);
        }
        el.setAttribute("aria-hidden", "true");
        plot.appendChild(el);
      });
    }
    // U-19: direct per-bin labels. Positioned like the reference markers (a
    // fraction of the plot's width/height), decorative for AT because the data
    // table carries the authoritative values.
    _renderBinLabels(labels) {
      const plot = this._plot || this.querySelector(".c-chart__plot");
      if (!plot) return;
      Array.from(plot.querySelectorAll(".c-chart__bin-label")).forEach((n) => n.remove());
      if (!Array.isArray(labels) || !labels.length) return;
      labels.forEach((l) => {
        if (!l || !Number.isFinite(l.x) || !Number.isFinite(l.y)) return;
        const el = document.createElement("span");
        el.className = "c-chart__bin-label";
        el.style.left = (Math.max(0, Math.min(1, l.x)) * 100).toFixed(3) + "%";
        el.style.top = (Math.max(0, Math.min(1, l.y)) * 100).toFixed(3) + "%";
        el.textContent = l.text;
        el.setAttribute("aria-hidden", "true");
        plot.appendChild(el);
      });
    }
    // U-38: resolve `axis.x.values` (explicit labels) or `axis.x.ticks`
    // (count or label array) into a label list for the x axis.
    _xAxisValues(x) {
      if (!x || typeof x !== "object") return null;
      if (Array.isArray(x.values) && x.values.length) return x.values;
      if (Array.isArray(x.ticks) && x.ticks.length) return x.ticks;
      if (typeof x.ticks === "number" && x.ticks > 1) {
        const n = Math.max(2, Math.min(20, Math.floor(x.ticks)));
        let min = 0, max = n - 1;
        try {
          const parsed = JSON.parse(this._seriesJson() || "[]");
          const hist = Array.isArray(parsed) ? parsed.find((s) => s && s.type === "histogram" && Array.isArray(s.bins) && s.bins.length) : null;
          if (hist) { min = Number(hist.bins[0].x0); max = Number(hist.bins[hist.bins.length - 1].x1); }
          else if (Array.isArray(parsed) && parsed[0] && Array.isArray(parsed[0].values)) max = Math.max(1, parsed[0].values.length - 1);
        } catch (e) {}
        return Array.from({ length: n }, (_, i) => min + ((max - min) * i) / (n - 1));
      }
      return null;
    }
    _renderValueAxis() {
      const ax = this.querySelector(".c-chart__axis");
      if (!ax) return;
      const cfg = this._axisConfig();
      const y = cfg && cfg.y;
      const domain = (y && y.domain) || this._valueDomain();
      const oldX = this.querySelector(".c-chart__axis-x");
      if (!domain) {
        this.classList.remove("c-chart--value-axis");
        ax.className = "c-chart__axis";
        ax.textContent = this._axisLabel();
        if (oldX) oldX.remove();
        return;
      }
      this.classList.add("c-chart--value-axis");
      ax.className = "c-chart__axis c-chart__axis--y";
      const ticks = (y && y.ticks) || niceTicks(domain[0], domain[1], 5);
        const format = this._jsFormat || (y && y.format) || ((v) => String(v));
      ax.textContent = "";
      // Per-axis titles: y.label titles value axis; category label (top-level
      // or x.label) rides its own row under the plot.
      const title = (text, which) => {
        const span = document.createElement("span");
        span.className = "c-chart__tick";
        span.dataset.axisTitle = which;
        span.textContent = text;
        return span;
      };
      // Ascending ticks + column-reverse: 0 sits on the baseline, max at the top.
      ticks.forEach((t) => {
        const span = document.createElement("span");
        span.className = "c-chart__tick";
        span.textContent = typeof format === "function" ? format(t) : String(t);
        ax.appendChild(span);
      });
      if (y && typeof y === "object" && (y.label || y.title || y.name)) ax.appendChild(title(y.label || y.title || y.name, "y"));
      const catLabel = this._axisLabel();
      const xCfg = cfg && cfg.x;
      const xValues = this._xAxisValues(xCfg);
      let xax = oldX;
      if (catLabel || xValues) {
        if (!xax) { xax = document.createElement("div"); xax.className = "c-chart__axis-x"; this.appendChild(xax); }
        xax.textContent = "";
        if (catLabel) {
          const xTitle = document.createElement("span");
          xTitle.className = "c-chart__axis-x-title";
          xTitle.textContent = catLabel;
          xax.appendChild(xTitle);
        }
        // U-38: explicit x tick/values labels, with optional padding inset.
        if (xValues) {
          const row = document.createElement("div");
          row.className = "c-chart__x-ticks";
          const pad = xCfg.padding;
          let padL = 0, padR = 0;
          if (typeof pad === "number") { padL = padR = pad; }
          else if (Array.isArray(pad)) { padL = Number(pad[0]) || 0; padR = Number(pad[1]) || 0; }
          row.style.setProperty("--chart-x-pad-left", (Math.max(0, Math.min(0.45, padL)) * 100) + "%");
          row.style.setProperty("--chart-x-pad-right", (Math.max(0, Math.min(0.45, padR)) * 100) + "%");
          xValues.forEach((v) => {
            const s = document.createElement("span");
            s.className = "c-chart__x-tick";
            s.textContent = String(v);
            row.appendChild(s);
          });
          xax.appendChild(row);
        }
      } else if (xax) {
        xax.remove();
      }
      this.style.setProperty("--chart-ticks", String(ticks.length));
    }
    _renderLegend() {
      const series = this._seriesJson();
      let legend = this.querySelector(".c-chart__legend");
      // R25-14 opt-out and R25-03 shed both remove the legend outright, so a level change or attribute write re-renders it back in.
      if (!series || this._legendOff() || this.shed("legend", 2)) { if (legend) legend.remove(); return; }
      try {
        const parsed = JSON.parse(series);
        // Keep the ORIGINAL series index: the swatch must wear the same ramp stop as the mark; filtering used to shift every legend item's colour after an unlabelled series.
        const labelled = (Array.isArray(parsed) ? parsed : []).map((s, i) => ({ s, i })).filter((p) => p.s && p.s.label);
        if (!labelled.length) { if (legend) legend.remove(); return; }
        if (!legend) { legend = document.createElement("div"); legend.className = "c-chart__legend"; this.appendChild(legend); }
        legend.textContent = "";
        labelled.forEach(({ s, i }) => {
          const item = document.createElement("span");
          item.className = "c-chart__legend-item";
          const swatch = document.createElement("span");
          swatch.className = "c-chart__legend-swatch";
          swatch.style.setProperty("--c", this._seriesColor(s, i));
          // R31-53: carry the series index and style so the swatch draws the
          // same dash the line carries (a solid square beside a dashed line is
          // a mismatch). CSS renders a dashed sample for data-style="line".
          swatch.dataset.series = String((i % 12) + 1);
          swatch.dataset.style = s.style || "line";
          item.appendChild(swatch);
          item.appendChild(document.createTextNode(s.label));
          legend.appendChild(item);
        });
      } catch (e) { /* ignore */ }
    }
    render() {
      clearJsonError(this);
      this.classList.add("c-chart");
      // A chart with brush handles has focusable descendants, which role="img" forbids (an img is a leaf). A named group exposes the marks and keeps the controls reachable; the data table remains the alternative.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-roledescription")) this.setAttribute("aria-roledescription", "chart");
      // R25-13: `label` names the chart, with the axis label as the fallback. An author's own aria-label is never overwritten; an aria-label WE wrote is refreshed when the name changes (tracked by its last value, so a later author edit is detected and left alone). An empty name writes nothing — the old code set aria-label="" for an axis JSON with only per-axis labels.
      const name = this.getAttribute("label") || this._axisLabel();
      const currentAria = this.getAttribute("aria-label");
      if (name && (currentAria === null || currentAria === this._lastAutoAria)) {
        this.setAttribute("aria-label", name);
        this._lastAutoAria = name;
      }
      if (this.hasAttribute("loading")) {
        this.setAttribute("aria-busy", "true");
        const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
        plot.innerHTML = "";
        const loading = document.createElement("div");
        loading.className = "c-chart__loading";
        loading.textContent = this.getAttribute("loading") || "Loading…";
        loading.style.display = "grid";
        loading.style.placeItems = "center";
        loading.style.height = "100%";
        loading.style.color = "var(--color-text-muted)";
        plot.appendChild(loading);
        const axis = this.getAttribute("axis");
        if (axis) {
          const ax = this.ensure(".c-chart__axis", () => { const el = document.createElement("div"); el.className = "c-chart__axis"; return el; });
          ax.textContent = this._axisLabel();
        }
        return;
      } else {
        this.removeAttribute("aria-busy");
      }
      if (this.hasAttribute("error")) {
        const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
        plot.innerHTML = "";
        const err = document.createElement("div");
        err.className = "c-chart__error";
        err.textContent = this.getAttribute("error") || "Error";
        err.style.display = "grid";
        err.style.placeItems = "center";
        err.style.height = "100%";
        err.style.color = "var(--color-danger-text, var(--color-text))";
        if (this.hasAttribute("retry")) {
          const btn = document.createElement("button");
          btn.className = "c-btn c-btn--ghost c-btn--sm";
          btn.type = "button";
          btn.textContent = this.getAttribute("retry") || "Retry";
          btn.dataset.action = "retry";
          btn.classList.add("u-mbs-sm");
          err.appendChild(btn);
        }
        plot.appendChild(err);
        const axis = this.getAttribute("axis");
        if (axis) {
          const ax = this.ensure(".c-chart__axis", () => { const el = document.createElement("div"); el.className = "c-chart__axis"; return el; });
          ax.textContent = this._axisLabel();
        }
        return;
      }
      if (this.hasAttribute("skeleton")) {
        const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
        plot.innerHTML = "";
        const count = Math.min(5, Math.max(1, parseInt(this.getAttribute("skeleton") || "3", 10) || 3));
        for (let i = 0; i < count; i++) {
          const sk = document.createElement("div");
          sk.className = "c-skeleton";
          sk.style.display = "block";
          sk.style.inlineSize = "100%";
          sk.style.blockSize = "0.6rem";
          sk.classList.add("u-mbe-2xs");
          plot.appendChild(sk);
        }
        const axis = this.getAttribute("axis");
        if (axis) {
          const ax = this.ensure(".c-chart__axis", () => { const el = document.createElement("div"); el.className = "c-chart__axis"; return el; });
          ax.textContent = this._axisLabel();
        }
        return;
      }
      const axis = this.getAttribute("axis");
      if (axis) {
        const ax = this.ensure(".c-chart__axis", () => { const el = document.createElement("div"); el.className = "c-chart__axis"; return el; });
        ax.textContent = this._axisLabel();
} else {
        const ax = this.querySelector(".c-chart__axis");
        if (ax) ax.remove();
      }
      // Value axis: when `axis` is {y:{domain,ticks,format}} (or the series carries values), print the ticks and publish --chart-ticks.
      // R37-059: declarative spec attribute takes precedence over series when both present.
      // Compile spec -> series array early so _renderValueAxis and _renderLegend see it.
      this._compiledSeriesAttr = null;
      let seriesAttr = this.getAttribute("series");
      if (this.hasAttribute("spec")) {
        try {
          const specRaw = this.getAttribute("spec");
          const spec = JSON.parse(specRaw);
          const compiled = this._compileSpec(spec);
          if (compiled === null) return; // error already rendered by _compileSpec
          seriesAttr = JSON.stringify(compiled);
          this._compiledSeriesAttr = seriesAttr;
        } catch (e) {
          warnBadJson(this, "spec", e);
          renderJsonError(this, "chart", "spec");
          return;
        }
      }
      this._renderValueAxis();
      // Legend from series[].label, so a chart with named series is readable without the consumer hand-building a legend.
      this._renderLegend();
      // A bindable histogram may be driven by `bins` alone: a binder pushes the engine's distribution rather than serialising a `series` attribute, so with no series declared the pushed bins become the series this render reads.
      let series = seriesAttr;
      if (!series && this._pushedBins && this._pushedBins.length) {
        series = JSON.stringify([{ type: "histogram", bins: this._pushedBins }]);
      }
         if (series) {
            // U-6: parse the LOCAL `series` (attribute or the bins-alone fallback
            // built above), not the attribute again — re-reading the attribute made
            // a pushed-bins histogram inert because there is no `series` attribute.
            let parsed;
            try { parsed = JSON.parse(series); } catch (e) { warnBadJson(this, "series", e); renderJsonError(this, "chart", "series"); parsed = []; }
            if (!Array.isArray(parsed)) parsed = [];
            // R37-061: snapshot the previous series before it is replaced, so
            // mark morphing can compare old vs new geometry (same series count +
            // same mark type required). First mount has no previous series.
            const previousSeries = this._chartSeries;
            if (parsed.length === 0) { if (!this.querySelector("[data-json-error]")) renderEmpty(this, "chart"); return; }
            // U-4: keep the drawn series so a JS tooltipFormat can read a mark's datum.
            this._chartSeries = parsed;
            // R37-074: trigger worker aggregation for large datasets (async, non-blocking)
            this._maybeTriggerWorkerAggregation(parsed);
           const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
           // R24-88: keep the plot alive across renders so patchChildren can reuse its marks instead of the base dropping and rebuilding them.
           this.keepNode(plot);
            const frag = document.createDocumentFragment();
            // U-2/U-3: mean/median reference markers and value annotations are
            // collected while the histogram renders, then painted over the plot
            // after patchChildren (which only manages the SVG marks in `frag`).
            const pendingMarkers = [];
            // U-19: direct per-bin labels for a histogram, rendered as positioned
            // overlays after the plot is patched (like the reference markers).
            const pendingBinLabels = [];
            // R37-031: renderer route for the mark series. One canvas
            // overlay replaces the per-point SVG marks of every
            // canvas-eligible series; bar/band/donut/histogram series
            // and all chrome (axis, legend, tooltip, data table) keep
            // their existing DOM paths below.
            const canvasTotal = canvasMarkPointTotal(parsed);
            // Probe for a real 2d context: where the platform cannot
            // provide one (e.g. jsdom without a canvas implementation),
            // canvas marks would paint nothing, so keep the SVG marks.
            const useCanvas = resolveChartRenderer(this.getAttribute("renderer"), canvasTotal) === "canvas"
              && parsed.some((s) => isCanvasMarkSeries(s) && s.values.length > 0)
              && this._canvasContextAvailable();
            this._canvasActive = useCanvas;
            this._canvasModel = useCanvas ? [] : null;
            // R37-061: opt-in mark morphing (bars + scatter points) when the
            // re-render keeps series count and mark type under data-animate.
            this._morphPending = this._shouldMorph(parsed, previousSeries, useCanvas);
            let chartCanvas = null;
            // Structured series: an item may carry `values` plus a `type` ("donut" | "histogram" | "line") instead of a pre-computed `d` path, or carry pre-binned `bins` instead of raw `values`. The helpers in svg.mjs turn those into geometry so a consumer does not have to hand-compute arc or bar math.
            const hasStructured = parsed.some((s) => s && (Array.isArray(s.values) || Array.isArray(s.bins)));
            if (hasStructured) {
              // Each structured render rebuilds the published bins from the series it draws; without this a chart switched from a histogram to a line keeps reporting the old distribution.
              this._renderedBins = [];
              this._renderedBackground = [];
              parsed.forEach((s, i) => {
                // R25-02: series[].color > chart `color` > --chart-N ramp.
                const color = this._seriesColor(s, i);
                if (useCanvas && isCanvasMarkSeries(s)) {
                  // Collect into the shared overlay instead of minting
                  // per-point SVG nodes. The canvas element is created
                  // once, at the first canvas series' slot in the frag.
                  this._canvasModel.push(buildCanvasSeriesModel(s, i, color));
                  if (!chartCanvas) {
                    chartCanvas = document.createElement("canvas");
                    chartCanvas.className = "c-chart__canvas";
                    chartCanvas.setAttribute("aria-hidden", "true");
                    chartCanvas.setAttribute("data-renderer", "canvas");
                    chartCanvas.width = 300;
                    chartCanvas.height = 120;
                    chartCanvas.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                    frag.appendChild(chartCanvas);
                  }
                  return;
                }
               if (s.type === "donut") {
                 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                 svg.setAttribute("viewBox", "0 0 200 200");
                 svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
// Donut slices are focusable marks (roving tabindex + arrows), so ring must not be aria-hidden (nested-interactive violation); ring is a group permitting focusable slices.
svg.setAttribute("role", "group");
                  svg.setAttribute("aria-label", s.label || "Donut chart");
                   donutSlices(s.values).forEach((sl, si) => {
                     const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                     // R28-11 (CD-02): a donut slice is a FILLED annular sector, not a stroked line. The old c-chart__line class gave fill:none and one colour per slice (monochrome outlines). c-donut__slice carries fill:var(--c); each slice takes its own ramp colour, like contour-donut.
                     path.setAttribute("class", "c-donut__slice");
                     path.setAttribute("data-series", String(i + 1));
                     path.dataset.index = String(si);
                     path.style.setProperty("--c", safeColor("var(--chart-" + ((si % 12) + 1) + ")") || "var(--chart-1)");
                     path.setAttribute("d", sl.path);
                     path.setAttribute("data-title", String(s.values[si]));
                     path.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + String(s.values[si]));
                     // R28-36: a clickable, focusable mark is a button, and the ring is ONE tab stop — the same contract the bar and point marks carry (and contour-donut after R28-35).
                     path.setAttribute("role", "button");
                     path.setAttribute("tabindex", si === 0 ? "0" : "-1");
                     svg.appendChild(path);
                   });
                 frag.appendChild(svg);
                } else if (s.type === "bar") {
                  // A bar series is the histogram's geometry without bucketing: one rect per value in value order. The histogram branch bins into equal-width buckets and plots counts (a different question), so `bar` cannot be folded into it. `barRects()` already normalises values against the plot box; the only difference is that `plotVals` is the series itself.
                  const vals = Array.isArray(s.values) ? s.values : [];
                  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                  svg.setAttribute("viewBox", "0 0 300 120");
                  svg.setAttribute("preserveAspectRatio", "none");
                  svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                  barRects(vals).forEach((r, ri) => {
                    // R31-50: a missing value is not a zero bar — skip it.
                    if (r.missing) return;
                    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
                    rect.setAttribute("class", "c-chart__bar");
                    rect.setAttribute("data-series", String(i + 1));
                    rect.style.setProperty("--c", color);
                    rect.setAttribute("x", r.x);
                    rect.setAttribute("y", r.y);
                    rect.setAttribute("width", r.width);
                    rect.setAttribute("height", r.height);
                    rect.setAttribute("data-title", String(vals[ri]));
                    rect.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + String(vals[ri]));
                    rect.setAttribute("tabindex", "0");
                    rect.setAttribute("role", "button");
                    rect.dataset.index = String(ri);
                    svg.appendChild(rect);
                  });
                  frag.appendChild(svg);
                } else if (s.type === "histogram") {
                  // R16-23: bucket-count / limit-values controls. `limit-values` truncates the input array; `bucket-count` bins values into equal-width buckets and renders per-bucket counts as bars. R18-68: a series may arrive pre-binned (`bins`) or be pushed whole by a binder; either way boundaries are published as `chart.bins` so a consumer can read them back.
                  let vals = Array.isArray(s.values) ? s.values.slice() : [];
                  const limitValues = parseInt(this.getAttribute("limit-values") || "0", 10);
                  if (limitValues > 0) vals = vals.slice(0, limitValues);
                  const bucketCount = parseInt(this.getAttribute("bucket-count") || "0", 10);
                  const pushedBins = this._pushedBins && this._pushedBins.length ? this._pushedBins : null;
                  const declaredBins = Array.isArray(s.bins) ? s.bins.map(normalizeChartBin).filter(Boolean) : null;
                  let bins = pushedBins || (declaredBins && declaredBins.length ? declaredBins : null);
                  let plotVals = vals;
                  if (!bins && bucketCount > 0 && vals.length) {
                    const nums = vals.map((v) => Number(v) || 0);
                    const min = Math.min.apply(null, nums);
                    const max = Math.max.apply(null, nums);
                    const range = max - min || 1;
                    const width = range / bucketCount;
                    const buckets = new Array(bucketCount).fill(0);
                    nums.forEach((v) => {
                      const bi = Math.min(bucketCount - 1, Math.floor((v - min) / width));
                      buckets[bi] += 1;
                    });
                    plotVals = buckets;
                    bins = buckets.map((count, bi) => ({ x0: min + bi * width, x1: min + (bi + 1) * width, count }));
                  }
                  if (bins) plotVals = bins.map((b) => b.count);
                  // U-1: a histogram may colour by value range. A `colors` array
                  // (chart-level, or per-series `s.colors`) aligns to bins; a bin's
                  // own `color` wins over the array. Each entry is safeColor-guarded.
                  let binColorList = null;
                  const colorsAttr = this.getAttribute("colors");
                  const rawColors = colorsAttr ? (() => { try { return JSON.parse(colorsAttr); } catch (e) { return null; } })()
                    : (Array.isArray(s.colors) ? s.colors : null);
                  if (Array.isArray(rawColors)) binColorList = rawColors.map((c) => safeColor(c)).filter(Boolean);
                  // Raw values with no bucket count have no boundaries to publish: those bars are counts at index positions, not a distribution over a domain, so `bins` stays empty and the consumer is told there is nothing to map a range onto.
                  this._renderedBins = bins ? bins.slice() : [];
                  const pushedBackground = this._pushedBackground && this._pushedBackground.length ? this._pushedBackground : null;
                  const declaredBackground = Array.isArray(s.background) ? s.background.map(normalizeChartBin).filter(Boolean) : null;
                  const background = pushedBackground || (declaredBackground && declaredBackground.length ? declaredBackground : []);
                  this._renderedBackground = background.slice();
                  const backgroundVals = background.map((b) => Number(b.count) || 0);
                  let sharedMax = 1;
                  if (backgroundVals.length) {
                    plotVals.concat(backgroundVals).forEach((v) => { const n = Number(v) || 0; if (n > sharedMax) sharedMax = n; });
                  }
                  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                  svg.setAttribute("viewBox", "0 0 300 120");
                  svg.setAttribute("preserveAspectRatio", "none");
                  svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                  if (backgroundVals.length) {
// Context bars: unfiltered distribution backdrop, not focusable/announced — avoids doubling tab sequence.
                    barRects(backgroundVals, { max: sharedMax }).forEach((r) => {
                      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
                      rect.setAttribute("class", "c-chart__bar");
                      rect.setAttribute("data-context", "");
                      rect.setAttribute("aria-hidden", "true");
                      rect.style.setProperty("--c", color);
                      rect.setAttribute("x", r.x);
                      rect.setAttribute("y", r.y);
                      rect.setAttribute("width", r.width);
                      rect.setAttribute("height", r.height);
                      svg.appendChild(rect);
                    });
                  }
                  const foregroundRects = barRects(plotVals, backgroundVals.length ? { max: sharedMax } : undefined);
                  foregroundRects.forEach((r, ri) => {
                    if (r.missing) return; // R31-50: missing is not a zero bar
                    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
                    rect.setAttribute("class", "c-chart__bar");
                    rect.setAttribute("data-series", String(i + 1));
                    // U-1: per-bin colour — bin.color, then the aligned colors
                    // array, then the series colour.
                    const binColor = (bins && bins[ri] && bins[ri].color) || (binColorList && binColorList[ri]) || color;
                    rect.style.setProperty("--c", binColor);
                    rect.setAttribute("x", r.x);
                    rect.setAttribute("y", r.y);
                    rect.setAttribute("width", r.width);
                    rect.setAttribute("height", r.height);
                    const markValue = bins ? bins[ri].count : (Array.isArray(s.values) ? s.values[ri] : ri);
                    rect.setAttribute("data-title", String(markValue));
                    rect.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + String(markValue));
                    rect.setAttribute("tabindex", "0");
                    rect.setAttribute("role", "button");
                    rect.dataset.index = String(ri);
                    svg.appendChild(rect);
                  });
                  // U-19: direct per-bin labels — the count rides above each bar.
                  if (flagOn(this, "bin-labels")) {
                    foregroundRects.forEach((r, ri) => {
                      if (r.missing) return;
                      const val = bins ? bins[ri].count : (Array.isArray(s.values) ? s.values[ri] : ri);
                      if (isMissing(val)) return;
                      pendingBinLabels.push({ x: (r.x + r.width / 2) / 300, y: r.y / 120, text: formatValue(val) });
                    });
                  }
                  frag.appendChild(svg);
                  // U-2/U-3: position mean/median markers and annotations on the
                  // histogram's own x-domain (bins[0].x0 .. bins[last].x1), which
                  // is the same domain the bars are laid out over.
                  if (bins && bins.length) {
                    const dMin = Number(bins[0].x0);
                    const dMax = Number(bins[bins.length - 1].x1);
                    const dSpan = (dMax - dMin) || 1;
                    const toFrac = (v) => (v - dMin) / dSpan;
                    const totalCount = bins.reduce((a, b) => a + (Number(b.count) || 0), 0);
                    if (flagOn(this, "mean-marker") && totalCount > 0) {
                      let sum = 0;
                      bins.forEach((b) => { const mid = (Number(b.x0) + Number(b.x1)) / 2; sum += mid * (Number(b.count) || 0); });
                      const mean = sum / totalCount;
                      pendingMarkers.push({ frac: toFrac(mean), label: labelText(this, "mean", "mean") + " " + formatValue(mean), kind: "mean" });
                    }
                    if (flagOn(this, "median-marker") && totalCount > 0) {
                      let acc = 0, median = dMin;
                      const half = totalCount / 2;
                      for (const b of bins) { acc += (Number(b.count) || 0); if (acc >= half) { median = (Number(b.x0) + Number(b.x1)) / 2; break; } }
                      pendingMarkers.push({ frac: toFrac(median), label: labelText(this, "median", "median") + " " + formatValue(median), kind: "median" });
                    }
                    let anns = Array.isArray(s.annotations) ? s.annotations : null;
                    const annAttr = this.getAttribute("annotations");
                    if (!anns && annAttr) { try { const p = JSON.parse(annAttr); if (Array.isArray(p)) anns = p; } catch (e) {} }
                    if (Array.isArray(anns)) {
                      anns.forEach((a) => {
                        const v = Number(a && a.value != null ? a.value : a);
                        if (!Number.isFinite(v)) return;
                        const label = a && typeof a === "object" ? (a.label != null ? String(a.label) : formatValue(v)) : formatValue(v);
                        pendingMarkers.push({ frac: toFrac(v), label, kind: "annotation" });
                      });
                    }
                  }
                } else if (s.type === "band") {
                  const lower = Array.isArray(s.lower) ? s.lower : [];
                  const upper = Array.isArray(s.upper) ? s.upper : [];
                  const len = Math.max(lower.length, upper.length);
                  if (len === 0) return;
                  const finiteLower = lower.filter((v) => !isMissing(v)).map(Number).filter((v) => Number.isFinite(v));
                  const finiteUpper = upper.filter((v) => !isMissing(v)).map(Number).filter((v) => Number.isFinite(v));
                  const allFinite = finiteLower.concat(finiteUpper);
                  const max = allFinite.length ? Math.max.apply(null, allFinite) : 1;
                  const min = allFinite.length ? Math.min.apply(null, allFinite) : 0;
                  const range = (max - min) || 1;
                  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                  svg.setAttribute("viewBox", "0 0 300 120");
                  svg.setAttribute("preserveAspectRatio", "none");
                  svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                  path.setAttribute("class", "c-chart__band");
                  path.setAttribute("data-series", String(i + 1));
                  path.style.setProperty("--c", color);
                  let d = "";
                  for (let pi = 0; pi < len; pi++) {
                    const x = (pi / Math.max(1, len - 1)) * 300;
                    const lowVal = lower[pi];
                    const upVal = upper[pi];
                    const hasLow = !isMissing(lowVal) && Number.isFinite(Number(lowVal));
                    const hasUp = !isMissing(upVal) && Number.isFinite(Number(upVal));
                    if (pi === 0) {
                      if (hasLow) {
                        const y = 120 - ((Number(lowVal) - min) / range) * 120;
                        d += `M ${x.toFixed(2)} ${y.toFixed(2)}`;
                      } else if (hasUp) {
                        const y = 120 - ((Number(upVal) - min) / range) * 120;
                        d += `M ${x.toFixed(2)} ${y.toFixed(2)}`;
                      }
                    } else {
                      if (hasLow) {
                        const y = 120 - ((Number(lowVal) - min) / range) * 120;
                        d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
                      }
                    }
                  }
                  for (let pi = len - 1; pi >= 0; pi--) {
                    const x = (pi / Math.max(1, len - 1)) * 300;
                    const upVal = upper[pi];
                    const hasUp = !isMissing(upVal) && Number.isFinite(Number(upVal));
                    if (hasUp) {
                      const y = 120 - ((Number(upVal) - min) / range) * 120;
                      d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
                    }
                  }
                  d += " Z";
                  path.setAttribute("d", d);
                  svg.appendChild(path);
                  const centreVals = [];
                  for (let pi = 0; pi < len; pi++) {
                    const lowVal = lower[pi];
                    const upVal = upper[pi];
                    const hasLow = !isMissing(lowVal) && Number.isFinite(Number(lowVal));
                    const hasUp = !isMissing(upVal) && Number.isFinite(Number(upVal));
                    if (hasLow && hasUp) {
                      centreVals.push((Number(lowVal) + Number(upVal)) / 2);
                    } else if (hasLow) {
                      centreVals.push(Number(lowVal));
                    } else if (hasUp) {
                      centreVals.push(Number(upVal));
                    } else {
                      centreVals.push(null);
                    }
                  }
                  let firstMark = true;
                  centreVals.forEach((v, pi) => {
                    if (v == null || !Number.isFinite(v)) return;
                    const cx = (pi / Math.max(1, len - 1)) * 300;
                    const cy = 120 - ((v - min) / range) * 120;
                    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                    circle.setAttribute("class", "c-chart__point c-chart__band-centre");
                    circle.setAttribute("data-series", String(i + 1));
                    circle.setAttribute("data-index", String(pi));
                    circle.style.setProperty("--c", color);
                    circle.setAttribute("cx", String(cx.toFixed(2)));
                    circle.setAttribute("cy", String(cy.toFixed(2)));
                    circle.setAttribute("r", "3");
                    circle.setAttribute("tabindex", firstMark ? "0" : "-1");
                    firstMark = false;
                    circle.setAttribute("role", "button");
                    const lowVal = lower[pi];
                    const upVal = upper[pi];
                    const hasLow = !isMissing(lowVal) && Number.isFinite(Number(lowVal));
                    const hasUp = !isMissing(upVal) && Number.isFinite(Number(upVal));
                    let title = String(v);
                    if (hasLow && hasUp) title += ` (${lowVal}–${upVal})`;
                    else if (hasLow) title += ` (lower: ${lowVal})`;
                    else if (hasUp) title += ` (upper: ${upVal})`;
                    circle.setAttribute("data-title", title);
                    circle.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + title);
                    svg.appendChild(circle);
                  });
                  frag.appendChild(svg);
                } else if (s.type === "scatter") {
                 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                 svg.setAttribute("viewBox", "0 0 300 120");
                 svg.setAttribute("preserveAspectRatio", "none");
                 svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                  // R31-50: a missing point (null/undefined entry) is skipped,
                  // not plotted at the origin.
                  const pts = (Array.isArray(s.values) ? s.values : []).filter((v) => !isMissing(v)).map((v) => {
                    if (Array.isArray(v)) return { x: Number(v[0]) || 0, y: Number(v[1]) || 0 };
                    return { x: Number(v && v.x) || 0, y: Number(v && v.y) || 0 };
                  });
                 const xs = pts.map((p) => p.x);
                 const ys = pts.map((p) => p.y);
                 const minX = xs.length ? Math.min.apply(null, xs) : 0;
                 const maxX = xs.length ? Math.max.apply(null, xs) : 1;
                 const minY = ys.length ? Math.min.apply(null, ys) : 0;
                 const maxY = ys.length ? Math.max.apply(null, ys) : 1;
                  const xRange = (maxX - minX) || 1;
                  const yRange = (maxY - minY) || 1;
                  // R31-56: a scatter of 10k points minted 10k focusable
                  // circles (212 ms). Beyond the cap, decimate evenly and emit
                  // contour:cap so a consumer knows the render is sampled.
                  const SCATTER_CAP = 2000;
                  let drawPts = pts;
                  if (pts.length > SCATTER_CAP) {
                    const stride = Math.ceil(pts.length / SCATTER_CAP);
                    drawPts = pts.filter((_, idx) => idx % stride === 0);
                    this.dispatchEvent(new CustomEvent("contour:cap", { bubbles: true, composed: true, detail: { series: i + 1, total: pts.length, shown: drawPts.length } }));
                  }
                  drawPts.forEach((p, pi) => {
                    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                    circle.setAttribute("class", "c-chart__point");
                    circle.setAttribute("data-series", String(i + 1));
                    circle.setAttribute("data-index", String(pi));
                    circle.style.setProperty("--c", color);
                    const cx = ((p.x - minX) / xRange) * 300;
                    const cy = 120 - ((p.y - minY) / yRange) * 120;
                    circle.setAttribute("cx", cx.toFixed(2));
                    circle.setAttribute("cy", cy.toFixed(2));
                    circle.setAttribute("r", "3");
                    circle.setAttribute("tabindex", pi === 0 ? "0" : "-1");
                    circle.setAttribute("role", "button");
                    circle.setAttribute("data-title", p.x + ", " + p.y);
                    circle.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + p.x + ", " + p.y);
                    svg.appendChild(circle);
                  });
                  if (drawPts.length !== pts.length) {
                    svg.setAttribute("data-decimated", String(pts.length));
                    svg.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + " (" + drawPts.length + " " + labelText(this, "of", "of") + " " + pts.length + ")");
                  }
                  frag.appendChild(svg);
               } else {
                 const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                 svg.setAttribute("viewBox", "0 0 300 120");
                 svg.setAttribute("preserveAspectRatio", "none");
                 svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
                 const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                 path.setAttribute("class", "c-chart__line");
                 path.setAttribute("data-series", String(i + 1));
                 path.style.setProperty("--c", color);
                 path.setAttribute("d", smoothPath(s.values));
                 svg.appendChild(path);
                  // Point markers for keyboard/click access. R31-50: skip
                  // missing values and use the same finite domain as the path,
                  // so a marker never sits at an implied zero.
                  const finiteVals = s.values.filter((v) => !isMissing(v)).map(Number).filter((v) => Number.isFinite(v));
                  const mx = finiteVals.reduce((a, b) => (b > a ? b : a), finiteVals.length ? finiteVals[0] : 1);
                  const mn = finiteVals.reduce((a, b) => (b < a ? b : a), finiteVals.length ? finiteVals[0] : 0);
                  const rng = (mx - mn) || 1;
                  const vlen = s.values.length || 1;
                  let firstMark = true;
                  s.values.forEach((v, pi) => {
                    if (isMissing(v)) return;
                    const num = Number(v);
                    if (!Number.isFinite(num)) return;
                    const cx = (pi / Math.max(1, vlen - 1)) * 300;
                    const cy = 120 - ((num - mn) / rng) * 120;
                    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                    circle.setAttribute("class", "c-chart__point");
                    circle.setAttribute("data-series", String(i + 1));
                    circle.setAttribute("data-index", String(pi));
                    circle.style.setProperty("--c", color);
                    circle.setAttribute("cx", String(cx));
                    circle.setAttribute("cy", String(cy));
                    circle.setAttribute("r", "3");
                    circle.setAttribute("tabindex", firstMark ? "0" : "-1");
                    firstMark = false;
                    circle.setAttribute("role", "button");
                    circle.setAttribute("data-title", String(v));
                    circle.setAttribute("aria-label", labelText(this, "series", "Series") + " " + (i + 1) + ": " + String(v));
                    svg.appendChild(circle);
                  });
                  frag.appendChild(svg);
               }
             });
           } else {
             const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
             svg.setAttribute("viewBox", "0 0 300 120");
             svg.setAttribute("preserveAspectRatio", "none");
             svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
             svg.setAttribute("aria-hidden", "true");
             parsed.forEach((s, i) => {
               const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
               path.setAttribute("class", "c-chart__line");
               path.setAttribute("data-series", String(i + 1));
// R25-02: the legacy precomputed-`d` branch used to ignore colour entirely — even the chart-wide attribute. It now shares the structured branch's precedence.
               path.style.setProperty("--c", this._seriesColor(s, i));
               path.setAttribute("d", (typeof s.d === "string" && s.d.trim()) ? s.d : (Array.isArray(s.values) ? smoothPath(s.values) : ""));
               svg.appendChild(path);
             });
              frag.appendChild(svg);
            }
            if (this._morphPending) {
              // Capture old mark geometry before patchChildren rewrites attributes in place.
              this._morphOld = this._captureMarkGeometry(plot);
            }
            patchChildren(plot, frag);
            if (this._morphPending) {
              this._playMorph(plot);
            }
          // R37-031: paint the canvas overlay now that it is in the plot
          // (patchChildren may have just inserted it), and keep it
          // repainted on resize. The data table below is built from
          // `parsed`, not from marks, so it renders unchanged.
          if (useCanvas) {
            this._ensureChartCanvasObserver();
            this._paintChartCanvas();
            if (typeof requestAnimationFrame === "function") {
              try { requestAnimationFrame(() => { if (this.isConnected) this._paintChartCanvas(); }); } catch (e) { /* next resize repaints */ }
            }
          }
          // U-2/U-3: paint mean/median markers and annotations over the plot.
          this._renderChartMarkers(pendingMarkers);
          // U-19: paint the histogram's direct per-bin labels over the bars.
          this._renderBinLabels(pendingBinLabels);
// Styled tooltip element (positioned via --chart-tip-*). R25-03: shed at level ≥2. The hover/focus handlers re-query the tip per event and no-op when absent, so removing it is safe.
          if (this.shed("tooltip", 2)) {
            const oldTip = this.querySelector(".c-chart__tooltip");
            if (oldTip) oldTip.remove();
          } else {
            const tip = this.ensure(".c-chart__tooltip", () => { const el = document.createElement("div"); el.className = "c-chart__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); el.id = contourId("chart-tip"); return el; });
            tip.setAttribute("hidden", "");
          }
// Accessible data-table fallback (R12-18, R31-167): rendered BY DEFAULT when
// the series carries values, so the no-JS/AT path exists without the author
// opting in. `data-table="none"` (also off/false/0) is the explicit opt-out.
// The graphic remains the primary presentation; the table is visually hidden.
          const dataTableRaw = (this.getAttribute("data-table") || "").trim().toLowerCase();
          const dataTableOff = dataTableRaw === "none" || dataTableRaw === "off" || dataTableRaw === "false" || dataTableRaw === "0";
          const hasTabularValues = parsed.some((s) => Array.isArray(s && s.values) && s.values.length);
          const hasBandSeries = parsed.some((s) => s && s.type === "band" && (Array.isArray(s.lower) || Array.isArray(s.upper)));
          // U-5: a bins-driven histogram has no series `values`, but its drawn
          // distribution is still tabular data — render it as a range/count table
          // so the accessible fallback exists for a pushed-bins chart too.
          const drawnBins = this._renderedBins || [];
          const hasBinsTable = !hasTabularValues && !hasBandSeries && drawnBins.length > 0;
          if (!dataTableOff && (hasTabularValues || hasBinsTable || hasBandSeries)) {
            let table = this.querySelector(".c-chart__data-table");
            if (!table) {
              table = document.createElement("table");
              table.className = "c-chart__data-table visually-hidden";
              this.appendChild(table);
            }
            table.innerHTML = "";
// A caption names the table: a reader who lands on it hears what it holds before the first cell, not "table, 5 rows, 3 columns".
            const title = this.getAttribute("title") || this.getAttribute("aria-label") || labelText(this, "chart-data", "Chart data");
            const cap = document.createElement("caption");
            // Cap the per-point projection (gap 3): beyond 50 points per series the table samples evenly and the caption says so — a 990-point table is neither usable nor holdable at 1px. Hosts needing every point use data-table="none" + their own table.
            const DATA_TABLE_CAP = 50;
            const totalPoints = parsed.reduce((n, s) => n + (Array.isArray(s && s.values) ? s.values.length : (Array.isArray(s) ? s.length : 0)), 0);
            const tableStride = totalPoints > DATA_TABLE_CAP ? Math.ceil(totalPoints / DATA_TABLE_CAP) : 1;
            cap.textContent = tableStride > 1
              ? title + " — " + labelText(this, "showing-sample", "Showing a sample") + ": " + Math.ceil(totalPoints / tableStride) + " of " + totalPoints + " " + labelText(this, "points", "points")
              : title;
            table.appendChild(cap);
            if (hasBinsTable) {
              const bThead = document.createElement("thead");
              const bhr = document.createElement("tr");
              const bh1 = document.createElement("th");
              bh1.setAttribute("scope", "col");
              bh1.textContent = labelText(this, "range", "Range");
              bhr.appendChild(bh1);
              const bh2 = document.createElement("th");
              bh2.setAttribute("scope", "col");
              bh2.textContent = labelText(this, "count", "Count");
              bhr.appendChild(bh2);
              bThead.appendChild(bhr);
              table.appendChild(bThead);
              const bBody = document.createElement("tbody");
              drawnBins.forEach((b) => {
                const tr = document.createElement("tr");
                const td0 = document.createElement("th");
                td0.setAttribute("scope", "row");
                td0.textContent = formatValue(b.x0) + "–" + formatValue(b.x1);
                tr.appendChild(td0);
                const td1 = document.createElement("td");
                td1.textContent = isMissing(b.count) ? "" : String(b.count);
                tr.appendChild(td1);
                bBody.appendChild(tr);
              });
              table.appendChild(bBody);
            } else if (hasBandSeries) {
              const thead = document.createElement("thead");
              const hr = document.createElement("tr");
              const h = document.createElement("th");
              h.setAttribute("scope", "col");
              h.textContent = labelText(this, "series", "Series");
              hr.appendChild(h);
              const maxLen = parsed.reduce((m, s) => Math.max(m, Array.isArray(s.values) ? s.values.length : (Array.isArray(s.lower) ? s.lower.length : Array.isArray(s.upper) ? s.upper.length : 0)), 0);
              for (let i = 0; i < maxLen; i += tableStride) {
                const thLower = document.createElement("th");
                thLower.setAttribute("scope", "col");
                thLower.textContent = labelText(this, "lower", "Lower") + " " + (i + 1);
                hr.appendChild(thLower);
                const thUpper = document.createElement("th");
                thUpper.setAttribute("scope", "col");
                thUpper.textContent = labelText(this, "upper", "Upper") + " " + (i + 1);
                hr.appendChild(thUpper);
              }
              thead.appendChild(hr);
              table.appendChild(thead);
              const tbody = document.createElement("tbody");
              parsed.forEach((s, si) => {
                if (s.type === "band") {
                  const lower = Array.isArray(s.lower) ? s.lower : [];
                  const upper = Array.isArray(s.upper) ? s.upper : [];
                  const len = Math.max(lower.length, upper.length);
                  const tr = document.createElement("tr");
                  const td0 = document.createElement("th");
                  td0.setAttribute("scope", "row");
                  td0.textContent = s.label || ("Series " + (si + 1));
                  tr.appendChild(td0);
                  for (let i = 0; i < maxLen; i += tableStride) {
                    const tdLower = document.createElement("td");
                    tdLower.textContent = isMissing(lower[i]) ? "" : String(lower[i]);
                    tr.appendChild(tdLower);
                    const tdUpper = document.createElement("td");
                    tdUpper.textContent = isMissing(upper[i]) ? "" : String(upper[i]);
                    tr.appendChild(tdUpper);
                  }
                  tbody.appendChild(tr);
                } else {
                  const vals = Array.isArray(s.values) ? s.values : (Array.isArray(s) ? s : []);
                  const tr = document.createElement("tr");
                  const td0 = document.createElement("th");
                  td0.setAttribute("scope", "row");
                  td0.textContent = s.label || ("Series " + (si + 1));
                  tr.appendChild(td0);
                  for (let i = 0; i < maxLen; i += tableStride) {
                    const td = document.createElement("td");
                    td.textContent = isMissing(vals[i]) ? "" : String(vals[i]);
                    tr.appendChild(td);
                  }
                  tbody.appendChild(tr);
                }
              });
              table.appendChild(tbody);
            } else {
              const thead = document.createElement("thead");
              const hr = document.createElement("tr");
              const h = document.createElement("th");
              h.setAttribute("scope", "col");
              h.textContent = labelText(this, "series", "Series");
              hr.appendChild(h);
              const maxLen = parsed.reduce((m, s) => Math.max(m, Array.isArray(s.values) ? s.values.length : (Array.isArray(s) ? s.length : 0)), 0);
              for (let i = 0; i < maxLen; i += tableStride) {
                const th = document.createElement("th");
                th.setAttribute("scope", "col");
                th.textContent = labelText(this, "value", "Value") + " " + (i + 1);
                hr.appendChild(th);
              }
              thead.appendChild(hr);
              table.appendChild(thead);
              const tbody = document.createElement("tbody");
              parsed.forEach((s, si) => {
                const vals = Array.isArray(s.values) ? s.values : (Array.isArray(s) ? s : []);
                const tr = document.createElement("tr");
                const td0 = document.createElement("th");
                td0.setAttribute("scope", "row");
                td0.textContent = s.label || ("Series " + (si + 1));
                tr.appendChild(td0);
                for (let i = 0; i < maxLen; i += tableStride) {
                  const td = document.createElement("td");
                  // R31-50: a missing value is an empty cell, not "0"/"NaN".
                  td.textContent = isMissing(vals[i]) ? "" : String(vals[i]);
                  tr.appendChild(td);
                }
                tbody.appendChild(tr);
              });
              table.appendChild(tbody);
            }
          } else {
            const old = this.querySelector(".c-chart__data-table");
            if (old) old.remove();
          }
            if (this._showsBrush()) {
              const brush = this.ensure("contour-brush", () => document.createElement("contour-brush"));
              // A binned histogram's brush is in data units, so the track defaults to the bins' own extent; a consumer that supplies brush-min/brush-max still wins. Without this a binder's `range` would be positioned against a 0–100 track it never set.
              const drawnBins = this._renderedBins || [];
              const trackMin = this.getAttribute("brush-min") || (drawnBins.length ? String(drawnBins[0].x0) : "0");
              const trackMax = this.getAttribute("brush-max") || (drawnBins.length ? String(drawnBins[drawnBins.length - 1].x1) : "100");
              const override = Array.isArray(this._rangeOverride) ? this._rangeOverride : null;
              // `range = null` means "no constraint": the brush keeps its affordance and shows the full track, rather than vanishing.
              const cleared = this._rangeOverride === null;
              brush.setAttribute("min", trackMin);
              brush.setAttribute("max", trackMax);
              brush.setAttribute("start", override ? String(override[0]) : cleared ? trackMin : (this.getAttribute("brush-start") || trackMin));
              brush.setAttribute("end", override ? String(override[1]) : cleared ? trackMax : (this.getAttribute("brush-end") || trackMax));
              const plotEl = this.querySelector(".c-chart__plot");
              if (brush.previousElementSibling !== plotEl) this.insertBefore(brush, plotEl ? plotEl.nextSibling : null);
            } else {
              const brush = this.querySelector("contour-brush");
              if (brush) brush.remove();
            }
            const note = this.getAttribute("note");
            let noteEl = this.querySelector(".c-chart__note");
            if (note) {
              if (!noteEl) { noteEl = document.createElement("div"); noteEl.className = "c-chart__note"; this.appendChild(noteEl); }
              noteEl.textContent = note;
            } else if (noteEl) {
              noteEl.remove();
            }
} else {
          // No series: nothing is drawn, so nothing is published either. A consumer reading `bins` must see the empty state, not the last one.
          this._canvasModel = null;
          this._canvasActive = false;
          this._renderedBins = [];
         this._renderedBackground = [];
         const plot = this.ensure(".c-chart__plot", () => { const el = document.createElement("div"); el.className = "c-chart__plot"; return el; });
         plot.innerHTML = "";
         const empty = document.createElement("div");
         empty.className = "c-chart__empty";
         empty.textContent = this.getAttribute("empty") || "No data";
         empty.style.display = "grid";
         empty.style.placeItems = "center";
         empty.style.height = "100%";
         empty.style.color = "var(--color-text-muted)";
         plot.appendChild(empty);
         const note = this.getAttribute("note");
         let noteEl2 = this.querySelector(".c-chart__note");
         if (note) {
           if (!noteEl2) { noteEl2 = document.createElement("div"); noteEl2.className = "c-chart__note"; this.appendChild(noteEl2); }
           noteEl2.textContent = note;
         } else if (noteEl2) {
           noteEl2.remove();
         }
       }
// R25-03: gridlines/axis/note/brush shed last, over whatever the branches above built. The loading/error/skeleton returns are state chrome, not data chrome, and deliberately skip the shed table.
      // R33-103: first-mount staggered reveal. The plot persists across renders
      // (patchChildren reuses its marks), so the class is added once and cleared
      // after the stagger — a streaming update that patches new marks in later
      // never replays it. Reduced-motion collapses the animation (global reset).
      if (!this._chartRevealed) {
        const plot = this.querySelector(".c-chart__plot");
        if (plot && plot.querySelector(".c-chart__bar, .c-chart__line, .c-chart__point, .c-donut__slice")) {
          this._chartRevealed = true;
          // Per-mark stagger delay is set inline (not in CSS): family-gate
          // forbids raw ms in an animation-* declaration.
          plot.querySelectorAll(".c-chart__bar, .c-chart__line, .c-chart__point, .c-donut__slice").forEach((mark, i) => {
            mark.style.animationDelay = (Math.min(i, 11) * 30) + "ms";
          });
          plot.classList.add("is-revealing");
          setTimeout(() => {
            plot.classList.remove("is-revealing");
            plot.querySelectorAll(".c-chart__bar, .c-chart__line, .c-chart__point, .c-donut__slice").forEach((mark) => mark.style.removeProperty("animation-delay"));
          }, 600);
        }
      }
      this._applyBrownout();
     }
    enhance() {
      if (this._wiredChart) return;
      this._wiredChart = true;
      // R24-25: wire retry button so clicking it re-fetches.
      wireStates(this);
// Series toggle responding to legend (F-10): hide/show series when a legend item is toggled. The legend may be a sibling of the chart, so listen on the shared parent (which catches both a child and a sibling legend) and match by key, data-key, or the item's index.
      const legendHost = this.parentElement || document;
      const onLegendToggle = (e) => {
        const key = e && e.detail && (e.detail.key != null ? e.detail.key : e.detail.label);
        const index = e && e.detail && e.detail.index;
        const pressed = e && e.detail && e.detail.pressed;
        if (key == null && index == null) return;
        const nodes = this.querySelectorAll("[data-series]");
        nodes.forEach((n) => {
          const s = n.getAttribute("data-series");
          const match = String(s) === String(key)
            || n.getAttribute("data-key") === String(key)
            || (index != null && String(s) === String(index + 1));
          if (match) n.style.display = pressed === false ? "none" : "";
        });
      };
      legendHost.addEventListener("contour:legend-toggle", onLegendToggle);
      onDispose(this, () => legendHost.removeEventListener("contour:legend-toggle", onLegendToggle));
      this.addEventListener("contour:brush-end", (e) => {
        if (!this._showsBrush() || !e.target || !e.target.matches("contour-brush")) return;
        // The brush moves its own attributes, so a chart already driven through the `range` property records the new pair here; an author-driven chart stays attribute-only and reads the brush itself. `undefined` is the switch: once the property has been written, drags keep it current.
        if (this._rangeOverride !== undefined && e.detail && Array.isArray(e.detail.range)) {
          this._rangeOverride = e.detail.range.slice();
        }
        this.dispatchEvent(new CustomEvent("contour:select", {
          bubbles: true,
          composed: true,
          detail: e.detail,
        }));
      });
      // Zoom/pan (F-10; R34-52 keyboard/touch/announced contract): wheel or
      // `+`/`-`/`0` to zoom, drag or arrow keys to pan, double-click or `0` to
      // reset. Pointer events with capture cover mouse, touch and pen; a
      // two-pointer pinch zooms around its midpoint and `pointercancel` settles
      // back without emitting a phantom change. Every committed change is
      // announced through a polite live region and a `contour:chart-zoom`
      // event, so a table, a minimap or an AT user follows the same viewport.
      // `touch-action: pan-y` (CSS) keeps native vertical page scroll while the
      // plot owns horizontal pan and pinch — the chart never traps the page.
      if (this.hasAttribute("zoomable")) {
        let zoom = 1, panX = 0, panY = 0;
        const plot = this.querySelector(".c-chart__plot");
        // A zoomable plot is a focusable control with its own instructions; the
        // marks keep their roving tabindex inside it.
        if (plot) {
          plot.classList.add("c-chart__plot--zoomable");
          if (!plot.hasAttribute("tabindex")) plot.setAttribute("tabindex", "0");
          if (!plot.hasAttribute("aria-label")) {
            plot.setAttribute("aria-label", labelText(this, "chart", "Chart") + ", zoomable. Use plus and minus to zoom, arrow keys to pan, 0 to reset.");
          }
        }
        const status = this.ensure("[data-chart-zoom-status]", () => {
          const el = document.createElement("span");
          el.className = "visually-hidden";
          el.setAttribute("data-chart-zoom-status", "");
          el.setAttribute("role", "status");
          el.setAttribute("aria-live", "polite");
          return el;
        });
        const apply = (announce = true) => {
          if (!plot) return;
          plot.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
          plot.style.transformOrigin = "center center";
          plot.classList.toggle("is-zoomed", zoom !== 1 || panX !== 0 || panY !== 0);
          if (!announce) return;
          status.textContent = `Zoom ${Math.round(zoom * 100)} percent`;
          this.dispatchEvent(new CustomEvent("contour:chart-zoom", { bubbles: true, composed: true, detail: { zoom, panX, panY } }));
        };
        const zoomBy = (factor) => { zoom = Math.min(5, Math.max(0.5, zoom * factor)); apply(); };
        const reset = () => { zoom = 1; panX = 0; panY = 0; apply(); };
        this.addEventListener("wheel", (e) => {
          e.preventDefault();
          zoomBy(e.deltaY < 0 ? 1.1 : 0.9);
        }, { passive: false });
        // Pointer pan/pinch with capture; a single pointer pans, a second turns
        // the gesture into a pinch-zoom around the two-pointer midpoint.
        const pointers = new Map();
        let dragging = false, startX = 0, startY = 0, startPanX = 0, startPanY = 0, pinchDist = 0, pinchZoom = 1;
        const spread = () => { const p = [...pointers.values()]; return p.length >= 2 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0; };
        this.addEventListener("pointerdown", (e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
          try { this.setPointerCapture(e.pointerId); } catch (err) { /* capture unsupported */ }
          if (pointers.size === 1) {
            dragging = true; startX = e.clientX; startY = e.clientY; startPanX = panX; startPanY = panY;
            this.style.cursor = "grabbing";
          } else if (pointers.size === 2) {
            dragging = false; pinchDist = spread(); pinchZoom = zoom;
          }
        });
        this.addEventListener("pointermove", (e) => {
          if (!pointers.has(e.pointerId)) return;
          pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointers.size >= 2 && pinchDist) {
            zoom = Math.min(5, Math.max(0.5, pinchZoom * (spread() / pinchDist)));
            apply();
            return;
          }
          if (!dragging) return;
          panX = startPanX + (e.clientX - startX);
          panY = startPanY + (e.clientY - startY);
          apply(false); // pan is not announced per-pixel; pointerup settles it
        });
        const endPointer = (e) => {
          pointers.delete(e.pointerId);
          try { this.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          if (pointers.size < 2) pinchDist = 0;
          if (pointers.size === 0) { dragging = false; this.style.cursor = ""; apply(); }
        };
        this.addEventListener("pointerup", endPointer);
        this.addEventListener("pointercancel", endPointer);
        this.addEventListener("dblclick", reset);
        // Keyboard (plot-focused only): +/= zoom in, -/_ zoom out, 0 reset,
        // arrows pan. Marks keep their own Enter/Space/arrow contract.
        this.addEventListener("keydown", (e) => {
          if (e.target !== plot) return;
          if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomBy(1.1); }
          else if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomBy(0.9); }
          else if (e.key === "0") { e.preventDefault(); reset(); }
          else if (e.key === "ArrowLeft") { e.preventDefault(); panX += 20; apply(); }
          else if (e.key === "ArrowRight") { e.preventDefault(); panX -= 20; apply(); }
          else if (e.key === "ArrowUp") { e.preventDefault(); panY += 20; apply(); }
          else if (e.key === "ArrowDown") { e.preventDefault(); panY -= 20; apply(); }
        });
      }
      // Point cursor live region for keyboard navigation announcements (always available).
      this._pointStatus = this.ensure("[data-chart-point-status]", () => {
        const el = document.createElement("span");
        el.className = "visually-hidden";
        el.setAttribute("data-chart-point-status", "");
        el.setAttribute("role", "status");
        el.setAttribute("aria-live", "polite");
        return el;
      });
// Tooltip: show on hover of a mark. Cache the plot rect across mousemove events: it only changes on resize/scroll, so re-measuring on every pixel is wasted layout work (B3-22). A ResizeObserver invalidates the cache; scroll invalidates via the same observer-less fallback (recompute).
      let plotRectCache = null;
      let plotRectObserver = null;
      const invalidatePlotRect = () => { plotRectCache = null; };
      const showTip = (e) => {
        const plot = this.querySelector(".c-chart__plot");
        const tip = this.querySelector(".c-chart__tooltip");
        if (!plot || !tip) return;
        const mark = e.target && e.target.closest ? e.target.closest(".c-chart__bar, .c-chart__point, .c-chart__line, .c-donut__slice") : null;
        if (!mark || !plot.contains(mark)) { tip.setAttribute("hidden", ""); this._lastHoverKey = null; return; }
        const title = mark.getAttribute("data-title") || mark.getAttribute("title");
        // U-19: emit a bin-hover detail event when the hovered bar changes, so a
        // consumer can mirror a histogram highlight/tooltip without scraping the
        // light DOM on every pointer move. Bars only (points/lines/donut skip it).
        if (mark.classList.contains("c-chart__bar")) {
          const idxAttr = mark.getAttribute("data-index");
          const idx = idxAttr != null ? Number(idxAttr) : null;
          const si = Number(mark.getAttribute("data-series")) || 1;
          const hkey = si + ":" + (idxAttr != null ? idxAttr : "");
          if (this._lastHoverKey !== hkey) {
            this._lastHoverKey = hkey;
            const bin = idx != null && this._renderedBins ? (this._renderedBins[idx] || null) : null;
            const val = bin ? bin.count : (title != null ? title : null);
            this.dispatchEvent(new CustomEvent("contour:bin-hover", { bubbles: true, composed: true, detail: { index: idx, series: si, value: val, bin } }));
          }
        }
        // U-4: a JS `tooltipFormat` builds the tip text from the mark's datum.
        if (this._jsTooltipFormat) {
          try {
            const idx = mark.getAttribute("data-index");
            const seriesObj = this._chartSeries ? this._chartSeries[(Number(mark.getAttribute("data-series")) || 1) - 1] : null;
            const value = seriesObj && Array.isArray(seriesObj.values) && idx !== null && idx !== undefined ? seriesObj.values[Number(idx)] : title;
            const out = this._jsTooltipFormat({ series: mark.getAttribute("data-series"), index: idx != null ? Number(idx) : null, value, title });
            if (title || out != null) tip.textContent = out == null ? title : String(out);
          } catch (e) { if (title) tip.textContent = title; }
        } else if (title) tip.textContent = title;
        if (!plotRectCache) {
          plotRectCache = plot.getBoundingClientRect();
          if (!plotRectObserver && typeof ResizeObserver === "function") {
            plotRectObserver = new ResizeObserver(invalidatePlotRect);
            plotRectObserver.observe(plot);
          }
        }
        const rect = plotRectCache;
        const mr = mark.getBoundingClientRect();
        const x = mr.left - rect.left + mr.width / 2;
        const y = mr.top - rect.top;
        plot.style.setProperty("--chart-tip-inline-start", x + "px");
        plot.style.setProperty("--chart-tip-block-start", y + "px");
        tip.removeAttribute("hidden");
      };
      const hideTip = () => {
        const tip = this.querySelector(".c-chart__tooltip");
        if (tip) tip.setAttribute("hidden", "");
        if (this._lastHoverKey != null) {
          this._lastHoverKey = null;
          this.dispatchEvent(new CustomEvent("contour:bin-hover", { bubbles: true, composed: true, detail: { index: null, series: null, value: null, bin: null } }));
        }
      };
      // Host-delegated so the handlers survive re-renders (rule 12).
      this.addEventListener("mousemove", showTip);
      this.addEventListener("mouseleave", hideTip);
      onDispose(this, () => { if (plotRectObserver) { plotRectObserver.disconnect(); plotRectObserver = null; } });
// Keyboard path (BY-39): the marks already carry roving tabindex, so a focused mark shows the same tooltip as a hovered one.
      this.addEventListener("focusin", (e) => {
        const mark = e.target && e.target.closest ? e.target.closest(".c-chart__bar, .c-chart__point, .c-chart__line, .c-donut__slice") : null;
        if (mark && this.contains(mark)) {
          showTip({ target: mark });
          const tip = this.querySelector(".c-chart__tooltip");
          if (tip && tip.id) mark.setAttribute("aria-describedby", tip.id);
        }
      });
      this.addEventListener("focusout", (e) => {
        const mark = e.target && e.target.closest ? e.target.closest(".c-chart__bar, .c-chart__point, .c-chart__line, .c-donut__slice") : null;
        if (mark && this.contains(mark)) mark.removeAttribute("aria-describedby");
        if (!this.contains(e.relatedTarget)) hideTip();
      });
      // Per-bar keyboard/click handling for histogram bars (host-delegated).
      this.addEventListener("click", (e) => {
        const plot2 = this.querySelector(".c-chart__plot");
        if (!plot2) return;
        const bar = e.target && e.target.closest ? e.target.closest(".c-chart__bar") : null;
        if (bar && plot2.contains(bar)) {
            const series = parseInt(bar.getAttribute("data-series") || "1", 10);
            const index = parseInt(bar.dataset.index || "0", 10);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index } }));
            return;
          }
          const point = e.target && e.target.closest ? e.target.closest(".c-chart__point") : null;
          if (point && plot2.contains(point)) {
            const series = parseInt(point.getAttribute("data-series") || "1", 10);
            const index = parseInt(point.dataset.index || "0", 10);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index } }));
            return;
          }
          // R28-36: a structured donut slice is a mark like a bar or a point.
          const slice = e.target && e.target.closest ? e.target.closest(".c-donut__slice") : null;
          if (slice && plot2.contains(slice)) {
            const series = parseInt(slice.getAttribute("data-series") || "1", 10);
            const index = parseInt(slice.dataset.index || "0", 10);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index, value: slice.getAttribute("data-title") || slice.getAttribute("title") } }));
            return;
          }
          // R34-53: nearest-mark selection with pointer tolerance. A tap that
          // lands on the plot between marks — or on a thin bar/point too small
          // for a 44px coarse target — still selects the closest datum, so
          // pointer and keyboard share one selection path and one datum.
          const nearest = this._nearestMark(e.clientX, e.clientY);
          if (nearest) {
            const series = parseInt(nearest.getAttribute("data-series") || "1", 10);
            const index = parseInt(nearest.dataset.index || "0", 10);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index } }));
          }
        });
        this.addEventListener("keydown", (e) => {
          const plot2 = this.querySelector(".c-chart__plot");
          if (!plot2) return;
          const bar = e.target && e.target.closest ? e.target.closest(".c-chart__bar") : null;
          if (bar && plot2.contains(bar)) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              const series = parseInt(bar.getAttribute("data-series") || "1", 10);
              const index = parseInt(bar.dataset.index || "0", 10);
              this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index } }));
            }
            // R24-87: roving arrow traversal for bars (parity with points/slices).
            const seriesAttr = bar.getAttribute("data-series");
            if (seriesAttr) {
              const series = parseInt(seriesAttr, 10);
              const bars = Array.from(plot2.querySelectorAll('.c-chart__bar[data-series="' + series + '"]'));
              const idx = bars.indexOf(bar);
              if (idx >= 0) {
                navKey(e, bars, {
                  wrap: false,
                  rtl: isRtl(this),
                  onNavigate: (i) => bars.forEach((b, j) => b.setAttribute("tabindex", j === i ? "0" : "-1")),
                  onKey: () => {}
                });
              }
            }
            return;
          }
          // R28-36: roving arrow traversal across a donut series' slices,
          // Enter/Space activation — the point-mark contract, slice-shaped.
          const slice = e.target && e.target.closest ? e.target.closest(".c-donut__slice") : null;
          if (slice && plot2.contains(slice)) {
            const series = parseInt(slice.getAttribute("data-series") || "1", 10);
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              const index = parseInt(slice.dataset.index || "0", 10);
              this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index, value: slice.getAttribute("data-title") || slice.getAttribute("title") } }));
              return;
            }
            const slices = Array.from(plot2.querySelectorAll('.c-donut__slice[data-series="' + series + '"]'));
            navKey(e, slices, {
              wrap: false,
              rtl: isRtl(this),
              onNavigate: (i) => slices.forEach((p, j) => p.setAttribute("tabindex", j === i ? "0" : "-1")),
              onKey: () => {}
            });
            return;
          }
          const point = e.target && e.target.closest ? e.target.closest(".c-chart__point") : null;
          if (!point || !plot2.contains(point)) return;
          const series = parseInt(point.getAttribute("data-series") || "1", 10);
          const points = Array.from(plot2.querySelectorAll('.c-chart__point[data-series="' + series + '"]'));
          const idx = points.indexOf(point);
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const index = parseInt(point.dataset.index || "0", 10);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series, index } }));
            return;
          }
          navKey(e, points, {
            wrap: false,
            rtl: isRtl(this),
            onNavigate: (i) => points.forEach((p, j) => p.setAttribute("tabindex", j === i ? "0" : "-1")),
            onKey: () => {}
          });
        });
      this.addEventListener("keydown", (e) => {
        // Only the host itself drives series switching; marks handle their own
        // keys (B3-03). Without this gate one Enter fires contour:select twice.
        // R37-032 exception: the focused cursor point also drives (the cursor
        // focuses its point on move, so host-only gating would swallow every
        // key after the first).
        const fromCursorPoint = e.target && e.target.closest && e.target.closest(".c-chart__point--cursor");
        if (e.target !== this && !fromCursorPoint) return;
        let seriesCount = 0;
        try { seriesCount = JSON.parse(this._seriesJson() || "[]").length; } catch (e) { seriesCount = 0; }
        if (seriesCount === 0) return;
        if (this._activeSeries === undefined) this._activeSeries = 0;
        const rtl = (this.getAttribute("dir") || document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl";
        // Point-level cursor: when a series is active, ArrowUp/Down/Home/End move
        // within the series; ArrowLeft/Right switch series.
        const activeSeries = this._activeSeries;
        const plot = this.querySelector(".c-chart__plot");
        const points = plot ? Array.from(plot.querySelectorAll(`.c-chart__point[data-series="${activeSeries + 1}"]`)) : [];
        // R37-031: canvas marks have no DOM nodes, so when the active
        // series has none the cursor walks the data-index model instead.
        const canvasPoints = points.length === 0 ? this._canvasCursorPoints(activeSeries) : null;
        const pointCount = points.length || (canvasPoints ? canvasPoints.length : 0);
        const hasPointCursor = pointCount > 0;
        if (hasPointCursor && (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Home" || e.key === "End")) {
          e.preventDefault();
          if (this._activePoint === undefined) {
            // First arrow key press: ArrowDown/Home -> first point, ArrowUp/End -> last point
            if (e.key === "ArrowDown" || e.key === "Home") {
              this._activePoint = 0;
            } else {
              this._activePoint = pointCount - 1;
            }
          } else {
            let nextPoint = this._activePoint;
            if (e.key === "ArrowDown") nextPoint = Math.min(this._activePoint + 1, pointCount - 1);
            else if (e.key === "ArrowUp") nextPoint = Math.max(this._activePoint - 1, 0);
            else if (e.key === "Home") nextPoint = 0;
            else if (e.key === "End") nextPoint = pointCount - 1;
            this._activePoint = nextPoint;
          }
          this._updatePointCursor(activeSeries, this._activePoint, pointCount);
          const targetPoint = points[this._activePoint];
          const canvasPoint = !targetPoint && canvasPoints ? canvasPoints[this._activePoint] : null;
          const dataIndex = targetPoint ? parseInt(targetPoint.getAttribute("data-index") || "0", 10) : canvasPoint ? canvasPoint.dataIndex : this._activePoint;
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: activeSeries + 1, index: dataIndex } }));
          return;
        }
        let next = this._activeSeries;
        if (e.key === "ArrowRight") next = rtl ? Math.max(this._activeSeries - 1, 0) : Math.min(this._activeSeries + 1, seriesCount - 1);
        else if (e.key === "ArrowLeft") next = rtl ? Math.min(this._activeSeries + 1, seriesCount - 1) : Math.max(this._activeSeries - 1, 0);
        else if (e.key === "ArrowDown") next = Math.min(this._activeSeries + 1, seriesCount - 1);
        else if (e.key === "ArrowUp") next = Math.max(this._activeSeries - 1, 0);
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = seriesCount - 1;
        else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: this._activeSeries } }));
          return;
        } else return;
        if (next !== this._activeSeries) {
          e.preventDefault();
          this._activeSeries = next;
          this._activePoint = undefined;
          this._clearPointCursor();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: next } }));
        }
      });
      // Cross-filter contract (R16-16): clear-all resets chart brush state.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("brush")) {
          this.removeAttribute("brush");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "chart", filter: { brush: null } } }));
          this.requestRender();
        }
      });
    }
    // R37-031: whether this platform can hand out a 2d context at all
    // (cached per instance). No context → the SVG mark path stays, so
    // an environment without canvas (jsdom without @napi-rs/canvas)
    // still renders marks instead of a blank overlay.
    _canvasContextAvailable() {
      if (typeof this._canvas2dAvailable === "boolean") return this._canvas2dAvailable;
      let ok = false;
      try {
        const probe = document.createElement("canvas");
        ok = !!(probe.getContext && probe.getContext("2d"));
      } catch (e) { ok = false; }
      this._canvas2dAvailable = ok;
      return ok;
    }
    // R37-031: valid-point ordinal list for a canvas series, or null
    // when the series is not on the canvas (SVG series keep DOM marks).
    _canvasCursorPoints(seriesIndex) {
      const model = this._canvasModel;
      if (!model || !model.length) return null;
      const entry = model.find((e) => e.seriesIndex === seriesIndex);
      return entry ? entry.cursorPoints : null;
    }
    // Canvas fillStyle/strokeStyle cannot resolve var(), so resolve the
    // series colour (the same `--c` value _seriesColor decided) through
    // a probe element's computed colour — the readout sparkline's seam.
    // A concrete colour (series[].color / chart color) passes through.
    _resolveCanvasColor(cssColor) {
      const raw = cssColor == null ? "" : String(cssColor).trim();
      if (!raw) return "var(--chart-1)";
      if (!/^(var|light-dark)\(/.test(raw)) return raw;
      try {
        const token = raw.match(/var\(\s*(--[\w-]+)/);
        if (token) {
          const v = getComputedStyle(this).getPropertyValue(token[1]).trim();
          if (v && !/^(var|light-dark)\(/.test(v)) return v;
        }
      } catch (e) { /* probe below is the fallback */ }
      try {
        const probe = document.createElement("span");
        probe.setAttribute("aria-hidden", "true");
        probe.style.display = "none";
        probe.style.color = raw;
        this.appendChild(probe);
        const resolved = getComputedStyle(probe).color;
        probe.remove();
        if (resolved) return resolved;
      } catch (e) { /* unresolved value is the last resort */ }
      return raw;
    }
    // Per-series dash (the SVG redundancy cue) from --chart-dash-N.
    _canvasDash(seriesIndex) {
      try {
        const v = getComputedStyle(this).getPropertyValue("--chart-dash-" + ((seriesIndex % 12) + 1)).trim();
        const nums = v.split(/[\s,]+/).filter(Boolean).map(Number).filter((n) => Number.isFinite(n));
        return nums.length ? nums : [];
      } catch (e) { return []; }
    }
    _ensureChartCanvasObserver() {
      if (this._canvasRO || typeof ResizeObserver === "undefined") return;
      const plot = this.querySelector(".c-chart__plot");
      if (!plot) return;
      try {
        this._canvasRO = new ResizeObserver(() => { this._paintChartCanvas(); });
        this._canvasRO.observe(plot);
        onDispose(this, () => { try { this._canvasRO.disconnect(); } catch (e) {} this._canvasRO = null; });
      } catch (e) { this._canvasRO = null; }
    }
    // Paint the canvas overlay in device pixels from the precomputed
    // 300×120 model: backing store sized to the plot × devicePixelRatio,
    // coordinates scaled from the viewBox space. Also draws the keyboard
    // cursor ring when a point is active on a canvas series.
    _paintChartCanvas() {
      const canvas = this.querySelector(".c-chart__canvas");
      const model = this._canvasModel;
      if (!canvas || !model || !model.length) return;
      let ctx = null;
      try { ctx = canvas.getContext && canvas.getContext("2d"); } catch (e) { return; }
      if (!ctx) return;
      const plot = canvas.parentElement || this.querySelector(".c-chart__plot");
      const cssW = canvas.clientWidth || (plot && plot.clientWidth) || 300;
      const cssH = canvas.clientHeight || (plot && plot.clientHeight) || 120;
      const dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
      const targetW = Math.max(1, Math.round(cssW * dpr));
      const targetH = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== targetW) canvas.width = targetW;
      if (canvas.height !== targetH) canvas.height = targetH;
      const scaleX = targetW / 300;
      const scaleY = targetH / 120;
      const px = (x) => x * scaleX;
      const py = (y) => y * scaleY;
      const circle = (x, y, r) => {
        if (typeof ctx.ellipse === "function") ctx.ellipse(px(x), py(y), r * scaleX, r * scaleY, 0, 0, Math.PI * 2);
        else ctx.arc(px(x), py(y), r * ((scaleX + scaleY) / 2), 0, Math.PI * 2);
      };
      if (typeof ctx.setTransform === "function") ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, targetW, targetH);
      for (const entry of model) {
        const resolved = this._resolveCanvasColor(entry.colorCss);
        ctx.strokeStyle = resolved;
        ctx.fillStyle = resolved;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 1.75 * dpr;
        if (typeof ctx.setLineDash === "function") ctx.setLineDash(this._canvasDash(entry.seriesIndex));
        if (entry.kind === "scatter") {
          ctx.beginPath();
          for (const p of entry.cursorPoints) circle(p.x, p.y, 3);
          ctx.fill();
        } else {
          ctx.beginPath();
          let started = false;
          for (const p of entry.seq) {
            if (!p) { started = false; continue; }
            if (!started) { ctx.moveTo(px(p.x), py(p.y)); started = true; }
            else ctx.lineTo(px(p.x), py(p.y));
          }
          if (entry.kind === "area") {
            // Stroke the open line first, then fill a separately closed
            // path to the baseline, so no stroke rides the bottom edge.
            ctx.stroke();
            const valid = entry.seq.filter(Boolean);
            if (valid.length) {
              ctx.beginPath();
              valid.forEach((p, pi) => { if (pi === 0) ctx.moveTo(px(p.x), py(p.y)); else ctx.lineTo(px(p.x), py(p.y)); });
              ctx.lineTo(px(valid[valid.length - 1].x), py(120));
              ctx.lineTo(px(valid[0].x), py(120));
              ctx.closePath();
              const prevAlpha = ctx.globalAlpha;
              ctx.globalAlpha = 0.18;
              ctx.fill();
              ctx.globalAlpha = prevAlpha == null ? 1 : prevAlpha;
            }
          } else {
            ctx.stroke();
          }
        }
        if (typeof ctx.setLineDash === "function") ctx.setLineDash([]);
      }
      // Keyboard point cursor (R37-032) on canvas: ring the active
      // point. The live-region announcement is _updatePointCursor's.
      if (typeof this._activePoint === "number") {
        const activeSeries = typeof this._activeSeries === "number" ? this._activeSeries : 0;
        const entry = model.find((e) => e.seriesIndex === activeSeries);
        const pt = entry ? entry.cursorPoints[this._activePoint] : null;
        if (pt) {
          ctx.strokeStyle = this._resolveCanvasColor(entry.colorCss);
          ctx.lineWidth = 2 * dpr;
          if (typeof ctx.setLineDash === "function") ctx.setLineDash([]);
          ctx.beginPath();
          circle(pt.x, pt.y, 6);
          ctx.stroke();
        }
      }
    }
    // R37-061: decide whether this render morphs SVG marks instead of swapping
    // them discretely. Requires data-animate, same series count, same mark type
    // per series, SVG (not canvas) output, and no reduced-motion preference.
    _shouldMorph(parsed, previous, useCanvas) {
      if (!flagOn(this, "data-animate")) return false;
      if (useCanvas) return false;
      if (this._reducedMotion()) return false;
      if (!previous || !Array.isArray(previous) || parsed.length !== previous.length) return false;
      for (let i = 0; i < parsed.length; i++) {
        const a = parsed[i] && parsed[i].type;
        const b = previous[i] && previous[i].type;
        if (a !== b) return false;
      }
      return true;
    }
    // R37-061: prefers-reduced-motion gate.
    _reducedMotion() {
      if (typeof matchMedia === "function") {
        try { return matchMedia("(prefers-reduced-motion: reduce)").matches === true; }
        catch (e) { return false; }
      }
      return false;
    }
    // R37-061: capture old bar/point geometry before patchChildren rewrites attributes in place.
    _captureMarkGeometry(plot) {
      const bars = Array.from(plot.querySelectorAll(".c-chart__bar[data-series]")).map((rect) => ({
        series: rect.getAttribute("data-series"),
        index: rect.dataset.index,
        x: Number(rect.getAttribute("x")) || 0,
        y: Number(rect.getAttribute("y")) || 0,
        width: Number(rect.getAttribute("width")) || 0,
        height: Number(rect.getAttribute("height")) || 0,
      }));
      const points = Array.from(plot.querySelectorAll(".c-chart__point[data-series]")).map((circ) => ({
        series: circ.getAttribute("data-series"),
        index: circ.dataset.index,
        cx: Number(circ.getAttribute("cx")) || 0,
        cy: Number(circ.getAttribute("cy")) || 0,
        r: Number(circ.getAttribute("r")) || 3,
      }));
      return { bars, points };
    }
    // R37-061: play FLIP-lite morphs on the new marks from captured old geometry.
    // Bars: rect height/y via scaleY around the bottom edge (the zero baseline
    // sits at the bottom edge for both positive and negative bars). Points:
    // centre translated from old position to new position. Lines/areas/bands/
    // donuts are not animated — they swap discretely (WAAPI cannot animate `d`).
    _playMorph(plot) {
      const prev = this._morphOld;
      this._morphPending = false;
      this._morphOld = null;
      if (!prev) return;
      const dur = this._morphDuration();
      const easing = this._morphEasing();
      const nowBars = Array.from(plot.querySelectorAll(".c-chart__bar[data-series]"));
      const nowPoints = Array.from(plot.querySelectorAll(".c-chart__point[data-series]"));
      if (nowBars.length === prev.bars.length) {
        nowBars.forEach((rect, i) => {
          const o = prev.bars[i];
          if (!o || o.series !== rect.getAttribute("data-series") || o.index !== rect.dataset.index) return;
          const nY = Number(rect.getAttribute("y")) || 0;
          const nH = Number(rect.getAttribute("height")) || 0;
          if (nH <= 0 || (nH === o.height && nY === o.y)) return;
          rect.style.transformOrigin = "bottom";
          const k = o.height / nH;
          const d = (o.y + o.height) - (nY + nH);
          rect.animate([{ transform: `translateY(${d}px) scaleY(${k})` }, { transform: "none" }], { duration: dur, easing, fill: "auto" });
        });
      }
      if (nowPoints.length === prev.points.length) {
        nowPoints.forEach((circ, i) => {
          const o = prev.points[i];
          if (!o || o.series !== circ.getAttribute("data-series") || o.index !== circ.dataset.index) return;
          const nCx = Number(circ.getAttribute("cx")) || 0;
          const nCy = Number(circ.getAttribute("cy")) || 0;
          const dx = o.cx - nCx;
          const dy = o.cy - nCy;
          if (dx === 0 && dy === 0) return;
          circ.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: dur, easing, fill: "auto" });
        });
      }
    }
    // R37-061: duration mirrors --dur-base (260ms in src/css/tokens.css), read
    // from computed style with a hardcoded fallback.
    _morphDuration() {
      if (typeof getComputedStyle === "function") {
        const v = getComputedStyle(this).getPropertyValue("--dur-base");
        const n = v ? parseFloat(v) : NaN;
        if (Number.isFinite(n)) return n;
      }
      return 260;
    }
    // R37-061: easing mirrors --ease-standard.
    _morphEasing() {
      if (typeof getComputedStyle === "function") {
        const v = getComputedStyle(this).getPropertyValue("--ease-standard");
        if (v) return v;
      }
      return "cubic-bezier(0.22, 1, 0.36, 1)";
    }
    _updatePointCursor(seriesIndex, pointIndex, pointCount) {
      const plot = this.querySelector(".c-chart__plot");
      if (!plot) return;
      const points = Array.from(plot.querySelectorAll(`.c-chart__point[data-series="${seriesIndex + 1}"]`));
      if (points.length === 0) {
        // R37-031: canvas series — cursor state lives in the data
        // model; announce from it and ring the point on the canvas.
        const canvasPoints = this._canvasCursorPoints(seriesIndex);
        if (!canvasPoints || !canvasPoints.length) return;
        const pt = canvasPoints[pointIndex];
        if (!pt) return;
        const seriesData = this._chartSeries?.[seriesIndex];
        const label = seriesData?.label || `Series ${seriesIndex + 1}`;
        if (this._pointStatus) this._pointStatus.textContent = `${label}, point ${pointIndex + 1} of ${pointCount}: ${pt.title}`;
        this._paintChartCanvas();
        return;
      }
      const targetPoint = points[pointIndex];
      if (!targetPoint) return;
      points.forEach((p) => {
        const isCursor = p === targetPoint;
        p.classList.toggle("c-chart__point--cursor", isCursor);
        p.setAttribute("aria-current", isCursor ? "true" : "false");
        if (isCursor) p.focus();
      });
      const seriesData = this._chartSeries?.[seriesIndex];
      const label = seriesData?.label || `Series ${seriesIndex + 1}`;
      const value = targetPoint.getAttribute("data-title") || targetPoint.getAttribute("title") || "unknown";
      this._pointStatus.textContent = `${label}, point ${pointIndex + 1} of ${pointCount}: ${value}`;
    }
    _clearPointCursor() {
      const plot = this.querySelector(".c-chart__plot");
      if (!plot) return;
      plot.querySelectorAll(".c-chart__point--cursor").forEach((p) => {
        p.classList.remove("c-chart__point--cursor");
        p.removeAttribute("aria-current");
      });
      if (this._pointStatus) this._pointStatus.textContent = "";
      // R37-031: callers clear _activePoint before this runs, so a
      // repaint erases the canvas cursor ring.
      this._paintChartCanvas();
    }
    // R37-074: Worker-based aggregation for large datasets
    // Lazily creates an inline Blob-URL worker; terminates on disconnect.
    _initChartWorker() {
      if (this._chartWorker) return this._chartWorker;
      try {
        const blob = new Blob([WORKER_SOURCE], { type: "application/javascript" });
        const url = URL.createObjectURL(blob);
        const worker = new Worker(url);
        worker.onmessage = (e) => this._onChartWorkerMessage(e);
        worker.onerror = () => this._teardownChartWorker();
        this._chartWorker = worker;
        this._chartWorkerUrl = url;
        onDispose(this, () => this._teardownChartWorker());
        return worker;
      } catch (err) {
        // Worker unavailable / CSP blocks / Blob URL fails → sync path silently
        return null;
      }
    }
    _teardownChartWorker() {
      if (this._chartWorker) {
        try { this._chartWorker.terminate(); } catch (e) {}
        this._chartWorker = null;
      }
      if (this._chartWorkerUrl) {
        try { URL.revokeObjectURL(this._chartWorkerUrl); } catch (e) {}
        this._chartWorkerUrl = null;
      }
    }
    // Trigger worker aggregation if dataset exceeds threshold
    _maybeTriggerWorkerAggregation(parsed) {
      // Only for structured series with numeric values (line, scatter, area)
      const numericSeries = parsed.filter(s =>
        s && Array.isArray(s.values) &&
        (s.type === "line" || s.type === "scatter" || s.type === "area" || s.style === "area")
      );
      if (!numericSeries.length) return;
      const totalPoints = numericSeries.reduce((sum, s) => sum + s.values.length, 0);
      if (totalPoints <= WORKER_AGGREGATION_THRESHOLD) return;
      // Guard against render loops: only aggregate once per dataset fingerprint
      const fingerprint = datasetFingerprint(numericSeries);
      if (this._workerAggregatedFor === fingerprint) return;
      // Lazily init worker
      const worker = this._initChartWorker();
      if (!worker) return; // fallback to sync path
      // Store fingerprint so re-renders with same data don't re-trigger
      this._workerAggregatedFor = fingerprint;
      // Send data to worker
      worker.postMessage({
        series: numericSeries.map(s => ({ values: s.values })),
        bucketCount: WORKER_BUCKET_COUNT
      });
    }
    // Handle worker response: re-render with aggregated data if materially different
    _onChartWorkerMessage(e) {
      const { series: aggregatedSeries } = e.data || {};
      if (!Array.isArray(aggregatedSeries)) return;
      // Check if worker result is materially different (fewer points than sync decimation)
      let materiallyDifferent = false;
      const numericSeries = this._chartSeries?.filter(s =>
        s && Array.isArray(s.values) &&
        (s.type === "line" || s.type === "scatter" || s.type === "area" || s.style === "area")
      ) || [];
      for (let i = 0; i < aggregatedSeries.length && i < numericSeries.length; i++) {
        const workerResult = aggregatedSeries[i];
        const original = numericSeries[i];
        if (!workerResult || !original || !Array.isArray(original.values)) continue;
        const syncDecimated = decimateMinMax(original.values.filter(v => typeof v === "number" && Number.isFinite(v)), WORKER_BUCKET_COUNT);
        if (workerResult.decimated && workerResult.values.length < syncDecimated.length) {
          materiallyDifferent = true;
          break;
        }
      }
      if (!materiallyDifferent) return;
      // Apply worker results to chart series
      let idx = 0;
      const updatedSeries = this._chartSeries?.map(s => {
        if (s && Array.isArray(s.values) &&
            (s.type === "line" || s.type === "scatter" || s.type === "area" || s.style === "area")) {
          const workerResult = aggregatedSeries[idx++];
          if (workerResult && workerResult.decimated && Array.isArray(workerResult.values)) {
            return { ...s, values: workerResult.values, _workerAggregated: true };
          }
        }
        return s;
      }) || [];
      this._chartSeries = updatedSeries;
      // Re-render with aggregated data (fingerprint already stored in _maybeTriggerWorkerAggregation)
      this.requestRender();
    }
  }
  define("contour-chart", ContourChart);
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





/**
 * Meter: web component wrapper.
 * Attributes: `value`, `label`, `variant`, `min`, `max`, `low`, `high`, `optimum`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourMeter extends ContourBase {
    static get observed() { return ["value", "label", "variant", "min", "max", "low", "high", "optimum", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, variant: { attribute: "variant" }, min: { attribute: "min" }, max: { attribute: "max" }, low: { attribute: "low" }, high: { attribute: "high" }, optimum: { attribute: "optimum" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-meter");
      wireStates(this);
      loadRemote(this, ["value", "label"]);
      if (renderStates(this, "meter")) return;
      const rValue = remoteData(this, "value") || (this._remoteData && this._remoteData.value);
      const label = remoteData(this, "label") || (this._remoteData && this._remoteData.label) || "";
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-meter--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-meter--" + variant);
      if (!rValue && !label) {
        renderEmpty(this, "meter");
        return;
      }
       if (rValue === null) {
         this.style.removeProperty("--meter-value");
       } else {
         const num = parseFloat(rValue);
         const min = parseFloat(this.getAttribute("min")) || 0;
         const max = parseFloat(this.getAttribute("max")) || 100;
         // R24-27: normalize to (num-min)/(max-min) and write the parsed
         // number, not the raw string. Clamp to [0, 1].
         if (Number.isFinite(num)) {
           const norm = max > min ? Math.min(1, Math.max(0, (num - min) / (max - min))) : 0;
           this.style.setProperty("--meter-value", String(norm));
         } else this.style.removeProperty("--meter-value");
       }
       const core = this.ensure(".c-meter__core", () => { const el = document.createElement("span"); el.className = "c-meter__core"; return el; });
       let val = core.querySelector(".c-meter__value");
       if (!val) { val = document.createElement("span"); val.className = "c-meter__value"; core.appendChild(val); }
       // R24-27: show the normalized percentage, not num*100.
       const num2 = parseFloat(rValue);
       const min2 = parseFloat(this.getAttribute("min")) || 0;
       const max2 = parseFloat(this.getAttribute("max")) || 100;
       const norm2 = Number.isFinite(num2) && max2 > min2 ? Math.min(1, Math.max(0, (num2 - min2) / (max2 - min2))) : 0;
       val.textContent = Math.round(norm2 * 100) + "%";
      if (label) {
        const lbl = core.querySelector(".c-meter__label") || (() => { const el = document.createElement("span"); el.className = "c-meter__label"; core.appendChild(el); return el; })();
        lbl.textContent = label;
      }
       if (!this.hasAttribute("role")) this.setAttribute("role", "meter");
       if (label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
// ARIA requires `aria-valuenow` to be a number. The raw attribute string would put `aria-valuenow="abc"` on the host while the text showed 0% (F-RO14), so mirror the same finite-number guard the label uses.
      const ariaValue = Number.isFinite(num2) ? String(num2) : "0";
      const prevVal = this._meterAriaValue;
      if (!this.hasAttribute("aria-valuenow") || this.getAttribute("aria-valuenow") === prevVal) {
        this.setAttribute("aria-valuenow", ariaValue);
        this._meterAriaValue = ariaValue;
      }
       const min = this.getAttribute("min");
       const max = this.getAttribute("max");
       // R31-57: aria-valuemax/min must match the value the bar is normalised
       // against. The old default was "1", so a value of 35 announced
       // "aria-valuemax=1" while the bar showed 35 %. Use the resolved bounds.
       if (min !== null) this.setAttribute("aria-valuemin", min);
       else this.setAttribute("aria-valuemin", String(min2));
       if (max !== null) this.setAttribute("aria-valuemax", max);
       else this.setAttribute("aria-valuemax", String(max2));
      for (const a of ["low", "high", "optimum"]) {
        const v = this.getAttribute(a);
        if (v !== null) this.setAttribute("data-" + a, v);
        else this.removeAttribute("data-" + a);
      }
    }
  }
define("contour-meter", ContourMeter);
/**
 * Delta: web component wrapper.
 * Attributes: `value`, `direction`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourDelta extends ContourBase {
    static get observed() { return ["value", "direction", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, direction: { attribute: "direction" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-delta");
      wireStates(this);
      loadRemote(this, "value");
      if (renderStates(this, "delta")) return;
      const value = remoteData(this, "value") || "";
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-delta--")) this.classList.remove(c); });
      const direction = this.getAttribute("direction") || (this._remoteData && this._remoteData.direction) || "up";
      if (!value) {
        renderEmpty(this, "delta");
        return;
      }
      this.classList.add("c-delta--" + direction);
      const icon = { up: "#i-arrow-up", down: "#i-arrow-down", flat: "#i-minus" }[direction] || "#i-arrow-up";
      this.querySelectorAll("svg").forEach((s) => s.remove());
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", icon);
      svg.appendChild(use);
      this.appendChild(svg);
      this.appendChild(document.createTextNode(" " + value));
    }
  }
define("contour-delta", ContourDelta);
/**
 * Stat: web component wrapper.
 * Attributes: `value`, `label`, `delta`, `unit`, `format`, `locale`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourStat extends ContourBase {
    static get observed() { return ["value", "label", "delta", "unit", "format", "locale", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, delta: { attribute: "delta" }, unit: { attribute: "unit" }, format: { attribute: "format" }, locale: { attribute: "locale" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-stat");
      wireStates(this);
      loadRemote(this, ["value", "label"]);
      if (renderStates(this, "stat")) return;
      const value = remoteData(this, "value");
      const label = remoteData(this, "label");
      const delta = this.getAttribute("delta");
      if (value) {
        const v = this.ensure(".c-stat__value", () => { const el = document.createElement("div"); el.className = "c-stat__value"; el.setAttribute("aria-live", "polite"); return el; });
        v.textContent = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"), this.getAttribute("unit"));
      } else {
        const v = this.querySelector(".c-stat__value");
        if (v) v.remove();
      }
      if (label) {
        const l = this.ensure(".c-stat__label", () => { const el = document.createElement("div"); el.className = "c-stat__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-stat__label");
        if (l) l.remove();
      }
      if (delta) {
        const d = this.ensure(".c-stat__delta", () => { const el = document.createElement("div"); el.className = "c-stat__delta"; return el; });
        d.textContent = delta;
      } else {
        const d = this.querySelector(".c-stat__delta");
        if (d) d.remove();
      }
      const unit = this.getAttribute("unit");
      const v = this.querySelector(".c-stat__value");
      if (v) {
        if (unit) {
          let u = v.querySelector(".c-stat__unit");
          if (!u) { u = document.createElement("span"); u.className = "c-stat__unit"; v.appendChild(u); }
          u.textContent = unit;
        } else {
          const u = v.querySelector(".c-stat__unit");
          if (u) u.remove();
        }
      }
      if (!value && !label) {
        renderEmpty(this, "stat");
      }
    }
  }
define("contour-stat", ContourStat);
/**
 * Gauge: web component wrapper.
 * Attributes: `value`, `min`, `max`, `heading`, `thresholds`, `format`, `locale`, `unit`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `brownout`, `brownout-level`, `no-data-message`, `show-header`, `description`.
 */
class ContourGauge extends ContourBase {
    static get observed() { return ["value", "min", "max", "heading", "thresholds", "format", "locale", "unit", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "brownout", "brownout-level", "no-data-message", "show-header", "description", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, min: { attribute: "min" }, max: { attribute: "max" }, heading: { attribute: "heading" }, thresholds: { attribute: "thresholds" }, format: { attribute: "format" }, locale: { attribute: "locale" }, unit: { attribute: "unit" }, src: { attribute: "src" }, brownout: { attribute: "brownout" } }; }
    render() {
      this.classList.add("c-gauge");
      wireStates(this);
      loadRemote(this, ["value"]);
      if (renderStates(this, "gauge")) return;
      const rawValue = this.getAttribute("value");
      const num = parseFloat(rawValue);
      const hasValue = rawValue !== null && rawValue !== "" && Number.isFinite(num);
      // R24-28: finite-guard min/max so a NaN doesn't propagate to the needle.
      const min = Number.isFinite(parseFloat(this.getAttribute("min"))) ? parseFloat(this.getAttribute("min")) : 0;
      const max = Number.isFinite(parseFloat(this.getAttribute("max"))) ? parseFloat(this.getAttribute("max")) : 100;
      const heading = this.getAttribute("heading");
      const showHeader = this.getAttribute("show-header") !== "false";
      const description = this.getAttribute("description");
      const noDataMessage = this.getAttribute("no-data-message") || "No readings in view";
      const brownoutLevel = this.brownoutLevel();
      // empty state
      if (!hasValue) {
        if (heading && showHeader) {
          const t = this.ensure(".c-gauge__title", () => { const el = document.createElement("div"); el.className = "c-gauge__title"; return el; });
          t.textContent = heading;
        }
        const empty = this.ensure(".c-gauge__empty", () => { const el = document.createElement("div"); el.className = "c-gauge__empty"; el.setAttribute("part", "empty"); return el; });
        empty.textContent = noDataMessage;
        // remove dial/value/band if present
        [".c-gauge__dial", ".c-gauge__value", ".c-gauge__band"].forEach((sel) => { const n = this.querySelector(sel); if (n) n.remove(); });
        return;
      }
      // heading
      if (heading && showHeader) {
        const t = this.ensure(".c-gauge__title", () => { const el = document.createElement("div"); el.className = "c-gauge__title"; el.setAttribute("part", "title"); return el; });
        t.textContent = heading;
      } else {
        const t = this.querySelector(".c-gauge__title"); if (t) t.remove();
      }
      // thresholds
      let thresholds = [];
      const tAttr = this.getAttribute("thresholds");
      // R24-28: Array.isArray guard so a malformed thresholds attr doesn't crash.
      if (tAttr) { try { const p = JSON.parse(tAttr); if (Array.isArray(p)) thresholds = p; else warnBadJson(this, "thresholds", new Error("not an array")); } catch (e) { thresholds = []; } }
      // band determination
      let band = null;
      if (thresholds && thresholds.length) {
        // thresholds sorted ascending by value
        const sorted = [...thresholds].sort((a, b) => (a.value || 0) - (b.value || 0));
        for (let i = sorted.length - 1; i >= 0; i--) {
          if (num >= (sorted[i].value || 0)) { band = sorted[i]; break; }
        }
      }
      // dial (unless brownout >= 3)
      const shedDial = this.shed("dial", 3);
      let dial = this.querySelector(".c-gauge__dial");
      if (shedDial) {
        if (dial) dial.remove();
      } else {
        if (!dial) {
          dial = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          dial.setAttribute("class", "c-gauge__dial");
          dial.setAttribute("part", "dial");
          dial.setAttribute("aria-hidden", "true");
          dial.setAttribute("viewBox", "0 0 100 100");
          this.appendChild(dial);
        }
        // rebuild dial content
        dial.innerHTML = "";
        // track arc (semicircle)
        const track = document.createElementNS("http://www.w3.org/2000/svg", "path");
        track.setAttribute("class", "c-gauge__track");
        track.setAttribute("d", "M 10 90 A 40 40 0 0 1 90 90");
        dial.appendChild(track);
// zones: each threshold defines a band from its value to the next threshold's value (or max), drawn as an arc along the track so the bands no longer stack on top of one another.
        if (thresholds && thresholds.length) {
          const sorted = [...thresholds].sort((a, b) => (a.value || 0) - (b.value || 0));
          const toPoint = (v) => {
            const pos = (1 - (v - min) / (max - min || 1)) * Math.PI;
            return { x: 50 + 40 * Math.cos(pos), y: 90 - 40 * Math.sin(pos) };
          };
          for (let i = 0; i < sorted.length; i++) {
            const v1 = sorted[i].value || 0;
            const v2 = (i + 1 < sorted.length) ? (sorted[i + 1].value || max) : max;
            const p1 = toPoint(v1);
            const p2 = toPoint(v2);
            const z = document.createElementNS("http://www.w3.org/2000/svg", "path");
            z.setAttribute("class", "c-gauge__zone");
            z.setAttribute("stroke", sorted[i].color || "var(--color-primary)");
            z.setAttribute("d", "M " + p1.x.toFixed(2) + " " + p1.y.toFixed(2) + " A 40 40 0 0 1 " + p2.x.toFixed(2) + " " + p2.y.toFixed(2));
            dial.appendChild(z);
          }
        }
// Needle pivot at dial centre (50,90); 0→left, 100→right. R24-28: clamp ratio to [0,1] so value outside min/max doesn't exceed dial.
        const ratio = Math.max(0, Math.min(1, (num - min) / (max - min || 1)));
        const angle = Math.PI * (1 - ratio);
        const needle = document.createElementNS("http://www.w3.org/2000/svg", "line");
        needle.setAttribute("class", "c-gauge__needle needle");
        needle.setAttribute("x1", "50"); needle.setAttribute("y1", "90");
        needle.setAttribute("x2", String(50 + 35 * Math.cos(angle)));
        needle.setAttribute("y2", String(90 - 35 * Math.sin(angle)));
        dial.appendChild(needle);
        const hub = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        hub.setAttribute("class", "c-gauge__hub hub");
        hub.setAttribute("cx", "50"); hub.setAttribute("cy", "90"); hub.setAttribute("r", "4");
        dial.appendChild(hub);
      }
      // value element (meter)
      const valueEl = this.ensure(".c-gauge__value", () => { const el = document.createElement("div"); el.className = "c-gauge__value"; el.setAttribute("part", "value"); return el; });
      valueEl.textContent = formatValue(String(num), this.getAttribute("format"), this.getAttribute("locale")) + (this.getAttribute("unit") ? " " + this.getAttribute("unit") : "");
      valueEl.setAttribute("role", "meter");
// Clamp aria-valuenow to [min,max] so value>max doesn't announce above valuemax — needle already clamped, ARIA wasn't.
      const ariaNow = Math.max(min, Math.min(max, num));
      valueEl.setAttribute("aria-valuenow", String(ariaNow));
      valueEl.setAttribute("aria-valuemin", String(min));
      valueEl.setAttribute("aria-valuemax", String(max));
      if (heading) {
        // labelledby
        if (!valueEl.id) valueEl.id = contourId("gauge-value");
      }
      if (band) {
        valueEl.setAttribute("aria-valuetext", num + ", " + (band.label || (">= " + band.value)));
      } else {
        valueEl.setAttribute("aria-valuetext", String(num));
      }
      // aria-labelledby / aria-label
      const titleEl = this.querySelector(".c-gauge__title");
      if (titleEl) {
        if (!titleEl.id) titleEl.id = contourId("gauge-title");
        valueEl.setAttribute("aria-labelledby", titleEl.id);
        valueEl.removeAttribute("aria-label");
      } else {
        valueEl.removeAttribute("aria-labelledby");
        if (heading) valueEl.setAttribute("aria-label", heading);
        else valueEl.setAttribute("aria-label", valueEl.textContent || "Gauge");
      }
      // band word
      const bandEl = this.querySelector(".c-gauge__band");
      if (band) {
        const b = this.ensure(".c-gauge__band", () => { const el = document.createElement("div"); el.className = "c-gauge__band"; el.setAttribute("part", "band"); return el; });
        b.textContent = band.label || (">= " + band.value);
      } else {
        if (bandEl) bandEl.remove();
      }
      // description
      if (description) {
        let d = this.querySelector(".c-gauge__desc");
        if (!d) { d = document.createElement("div"); d.className = "c-gauge__desc"; this.appendChild(d); }
        d.textContent = description;
      }
    }
    enhance() {}
  }
define("contour-gauge", ContourGauge);
/**
 * Axis: web component wrapper.
 * Attributes: `orientation`, `values`, `ticks`, `format`, `locale`, `padding`, `min`, `max`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourAxis extends ContourBase {
    static get observed() { return ["orientation", "values", "ticks", "format", "locale", "min", "max", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { orientation: { attribute: "orientation" }, values: { attribute: "values" }, ticks: { attribute: "ticks" }, format: { attribute: "format" }, locale: { attribute: "locale" }, min: { attribute: "min" }, max: { attribute: "max" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-axis");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "axis", "Axis"));
      const orientation = this.getAttribute("orientation") || "horizontal";
      this.classList.toggle("c-axis--horizontal", orientation === "horizontal");
      this.classList.toggle("c-axis--vertical", orientation === "vertical");
      if (orientation === "horizontal") this.setAttribute("part", "axis-x");
      else this.setAttribute("part", "axis-y");
      wireStates(this);
      loadRemote(this, ["values"]);
      if (renderStates(this, "axis")) return;
      // parse values
      let values = [];
      const vAttr = this.getAttribute("values");
      if (vAttr) { try { values = JSON.parse(vAttr); } catch (e) { values = vAttr.split(",").map((x) => x.trim()); } }
      const ticks = parseInt(this.getAttribute("ticks") || "0", 10) || values.length;
      // Slotted content support: authored .c-axis__tick children take
      // precedence over the JSON `values` attribute.
      const authoredTicks = Array.from(this.querySelectorAll(":scope > .c-axis__tick"));
// R24-34: the generated-ticks branch pins each tick to its value's position. Toggle the host class so the sheet can switch the tick layout from flex (authored children) to absolute (value-positioned).
      this.classList.toggle("c-axis--value-ticks", !authoredTicks.length);
      if (authoredTicks.length) {
        // keep authored ticks, just ensure labels are formatted
        authoredTicks.forEach((tick) => {
          const label = tick.querySelector(".c-axis__label");
          if (label && !label.textContent) label.textContent = tick.textContent;
        });
      } else {
        // clear
        Array.from(this.querySelectorAll(".c-axis__tick")).forEach((n) => n.remove());
        const list = values.length ? values : Array.from({ length: ticks }, (_, i) => i);
// Position ticks by VALUE, not flex spacing: old justify-content:space-between lied about tick positions; compute range from min/max and pin each tick to its value's position.
        const nums = list.map((v) => Number(v)).filter(Number.isFinite);
        let lo = nums.length ? Math.min(...nums) : 0;
        let hi = nums.length ? Math.max(...nums) : 0;
        const minAttr = parseFloat(this.getAttribute("min"));
        const maxAttr = parseFloat(this.getAttribute("max"));
        if (Number.isFinite(minAttr)) lo = minAttr;
        if (Number.isFinite(maxAttr)) hi = maxAttr;
        const range = (hi - lo) || 1;
        list.forEach((v) => {
          const tick = document.createElement("span");
          tick.className = "c-axis__tick";
          const label = document.createElement("span");
          label.className = "c-axis__label";
          label.textContent = formatValue(String(v), this.getAttribute("format"), this.getAttribute("locale"));
          label.title = label.textContent;
          tick.appendChild(label);
          // R24-34: `--tick-pos` is the value's share of the range, in percent.
          // The sheet's `.c-axis__tick` rule reads it to place the tick.
          const n = Number(v);
          tick.style.setProperty("--tick-pos", Number.isFinite(n) ? (((n - lo) / range) * 100) + "%" : "0%");
          this.appendChild(tick);
        });
      }
    }
    enhance() {}
  }
define("contour-axis", ContourAxis);
/**
 * Brush: web component wrapper.
 * Attributes: `start`, `end`, `min`, `max`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourBrush extends ContourBase {
    static get observed() { return ["start", "end", "min", "max", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { start: { attribute: "start" }, end: { attribute: "end" }, min: { attribute: "min" }, max: { attribute: "max" }, src: { attribute: "src" } }; }
// The selection as a numeric pair in the track's own units. `start`/`end` stay the attribute strings; `range` is the shape a cross-filter consumer wants, and libreship's histogram binder reads it.
    _rangeValue() {
      const start = parseFloat(this.getAttribute("start"));
      const end = parseFloat(this.getAttribute("end"));
      return Number.isFinite(start) && Number.isFinite(end) ? [start, end] : null;
    }
// R24-153: one numeric detail shape for every brush event. `start`/`end`/`value` are numbers (the track's own units), never the raw attribute strings, so a consumer reading `detail.start` gets a number on the pointer path and the keyboard path alike.
    _brushDetail() {
      const r = this._rangeValue();
      return { start: r ? r[0] : null, end: r ? r[1] : null, value: r ? r[1] : null, range: r };
    }
    render() {
      this.classList.add("c-brush");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "brush-selection", "Brush selection"));
      wireStates(this);
      loadRemote(this, []);
      if (renderStates(this, "brush")) return;
      let sel = this.querySelector(".c-brush__selection");
      if (!sel) { sel = document.createElement("div"); sel.className = "c-brush__selection"; this.appendChild(sel); }
      const start = parseFloat(this.getAttribute("start") || "0");
      const end = parseFloat(this.getAttribute("end") || "100");
      const min = parseFloat(this.getAttribute("min") || "0");
      const max = parseFloat(this.getAttribute("max") || "100");
      const range = max - min || 1;
      const left = ((start - min) / range) * 100;
      const width = ((end - start) / range) * 100;
      sel.style.insetInlineStart = left + "%";
      sel.style.inlineSize = width + "%";
      // handles
      ["start","end"].forEach((h) => {
        let handle = this.querySelector(".c-brush__handle--" + h);
        if (!handle) { handle = document.createElement("div"); handle.className = "c-brush__handle c-brush__handle--" + h; this.appendChild(handle); }
        const val = h === "start" ? start : end;
        handle.style.insetInlineStart = (((val - min) / range) * 100) + "%";
// Brush handles are focusable sliders (APG dual-slider); keyboard users adjust range in track units, aria-valuenow synced on render.
        handle.setAttribute("role", "slider");
        handle.setAttribute("tabindex", "0");
        handle.setAttribute("aria-valuemin", String(min));
        handle.setAttribute("aria-valuemax", String(max));
        handle.setAttribute("aria-valuenow", String(val));
        handle.setAttribute("aria-label", h === "start" ? "Start" : "End");
      });
    }
    enhance() {
      if (this._wiredBrush) return;
      this._wiredBrush = true;
      let dragging = null;
      const min = () => parseFloat(this.getAttribute("min") || "0");
      const max = () => parseFloat(this.getAttribute("max") || "100");
      const toValue = (clientX) => {
        const r = this.getBoundingClientRect();
        // R34-09: in RTL the logical start is at the right, so the physical
        // ratio is mirrored — the pointer maps to the same track unit either way.
        const rtl = (this.ownerDocument.defaultView ? this.ownerDocument.defaultView.getComputedStyle(this).direction : "ltr") === "rtl";
        const ratio = rtl ? (r.right - clientX) / (r.width || 1) : (clientX - r.left) / (r.width || 1);
        return min() + Math.max(0, Math.min(1, ratio)) * (max() - min());
      };
      this.addEventListener("pointerdown", (e) => {
        const handle = e.target && e.target.classList && e.target.classList.contains("c-brush__handle") ? e.target : null;
        dragging = handle ? (handle.classList.contains("c-brush__handle--start") ? "start" : "end") : "move";
        try { this.setPointerCapture(e.pointerId); } catch (err) {}
        this.dispatchEvent(new CustomEvent("contour:brush-start", { bubbles: true, composed: true, detail: this._brushDetail() }));
      });
      this.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const v = toValue(e.clientX);
        const mn = min(), mx = max(), range = mx - mn || 1;
        const sel = this.querySelector(".c-brush__selection");
        let ns = parseFloat(this.getAttribute("start") || "0");
        let ne = parseFloat(this.getAttribute("end") || "100");
        if (dragging === "start") {
          ns = Math.min(v, ne);
        } else if (dragging === "end") {
          ne = Math.max(v, ns);
        } else {
          const width = ne - ns;
          ns = v - width / 2;
          ne = v + width / 2;
          if (ns < mn) { ne += mn - ns; ns = mn; }
          if (ne > mx) { ns -= ne - mx; ne = mx; }
        }
        ns = Math.max(mn, Math.min(mx, ns));
        ne = Math.max(mn, Math.min(mx, ne));
        // update DOM directly to avoid re-render during drag
        if (sel) {
          sel.style.insetInlineStart = (((ns - mn) / range) * 100) + "%";
          sel.style.inlineSize = (((ne - ns) / range) * 100) + "%";
        }
        const sh = this.querySelector(".c-brush__handle--start");
        const eh = this.querySelector(".c-brush__handle--end");
        if (sh) sh.style.insetInlineStart = (((ns - mn) / range) * 100) + "%";
        if (eh) eh.style.insetInlineStart = (((ne - mn) / range) * 100) + "%";
        // stash pending values
        this._brushPending = { start: ns, end: ne };
        this.dispatchEvent(new CustomEvent("contour:brush", { bubbles: true, composed: true, detail: { start: ns, end: ne, value: ns, range: [ns, ne] } }));
      });
      this.addEventListener("pointerup", (e) => {
        if (!dragging) return;
        dragging = null;
        const p = this._brushPending;
        if (p) {
          this.setAttribute("start", String(p.start));
          this.setAttribute("end", String(p.end));
          this._brushPending = null;
        }
        this.dispatchEvent(new CustomEvent("contour:brush-end", { bubbles: true, composed: true, detail: this._brushDetail() }));
        this.dispatchEvent(new CustomEvent("contour:brush", { bubbles: true, composed: true, detail: this._brushDetail() }));
      });
// Cancelled pointer never fires pointerup; without re-render, handles stay mid-drag (F-RO13). Re-render snaps handles to committed range.
      this.addEventListener("pointercancel", () => {
        if (!dragging) return;
        dragging = null;
        this._brushPending = null;
        this.requestRender();
      });
// Keyboard: focused handle is a slider; arrows/UpDown step, Home/End jump bounds, Enter/Space commits — each adjustment is a full transaction (start→brush→end) with numeric detail matching pointer path.
      this.addEventListener("keydown", (e) => {
        const handle = e.target && e.target.classList && e.target.classList.contains("c-brush__handle") ? e.target : null;
        const which = handle ? (handle.classList.contains("c-brush__handle--start") ? "start" : "end") : null;
        const mn = min(), mx = max();
        const step = (mx - mn) / 100 || 1;
        let ns = parseFloat(this.getAttribute("start") || "0");
        let ne = parseFloat(this.getAttribute("end") || "100");
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:brush-start", { bubbles: true, composed: true, detail: this._brushDetail() }));
          this.dispatchEvent(new CustomEvent("contour:brush-end", { bubbles: true, composed: true, detail: this._brushDetail() }));
          return;
        }
        let handled = true;
        // R34-09: in RTL the arrow keys follow the logical direction.
        const rtl = (this.ownerDocument.defaultView ? this.ownerDocument.defaultView.getComputedStyle(this).direction : "ltr") === "rtl";
        const leftKey = rtl ? "ArrowRight" : "ArrowLeft";
        const rightKey = rtl ? "ArrowLeft" : "ArrowRight";
        if (e.key === leftKey || e.key === "ArrowDown") {
          if (which === "start") ns -= step;
          else if (which === "end") ne -= step;
          else { const w = ne - ns; ns -= step; ne = ns + w; }
        } else if (e.key === rightKey || e.key === "ArrowUp") {
          if (which === "start") ns += step;
          else if (which === "end") ne += step;
          else { const w = ne - ns; ne += step; ns = ne - w; }
        } else if (e.key === "Home") {
          if (which === "end") ne = ns; else ns = mn;
        } else if (e.key === "End") {
          if (which === "start") ns = ne; else ne = mx;
        } else handled = false;
        if (!handled) return;
        e.preventDefault();
        ns = Math.max(mn, Math.min(mx, ns));
        ne = Math.max(mn, Math.min(mx, ne));
        if (ns > ne) { const t = ns; ns = ne; ne = t; }
        this.dispatchEvent(new CustomEvent("contour:brush-start", { bubbles: true, composed: true, detail: this._brushDetail() }));
        this.setAttribute("start", String(ns));
        this.setAttribute("end", String(ne));
        this.dispatchEvent(new CustomEvent("contour:brush", { bubbles: true, composed: true, detail: this._brushDetail() }));
        this.dispatchEvent(new CustomEvent("contour:brush-end", { bubbles: true, composed: true, detail: this._brushDetail() }));
      });
      // Cross-filter contract (R16-16): clear-all resets brush range.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("start") || this.hasAttribute("end")) {
          this.removeAttribute("start");
          this.removeAttribute("end");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "brush", filter: { start: null, end: null } } }));
          this.requestRender();
        }
      });
    }
  }
define("contour-brush", ContourBrush);
/**
 * Stacked Bar: web component wrapper.
 * Attributes: `segments`, `values`, `colors`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `normalize`.
 */
class ContourStackedBar extends ContourBase {
    static get observed() { return ["segments", "values", "colors", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "max", "no-cache", "selected"]; }
    static get properties() { return { segments: { attribute: "segments" }, values: { attribute: "values" }, colors: { attribute: "colors" }, selected: { attribute: "selected" }, src: { attribute: "src" }, max: { attribute: "max" } }; }
    render() {
      this.classList.add("c-stacked-bar");
      // The segments are selectable marks, not decoration: role=img would make
      // them presentational, so a named group holds focusable buttons and
      // `enhance()` emits `contour:select` (same contract as time-series).
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "stacked-bar", "Stacked bar"));
      wireStates(this);
      loadRemote(this, ["segments", "values"]);
      if (renderStates(this, "stacked-bar")) return;
      Array.from(this.querySelectorAll(".c-stacked-bar__segment")).forEach((n) => n.remove());
      // Slotted content support: authored .c-stacked-bar__segment children take
      // precedence over the JSON `segments` attribute.
      const authoredSegments = Array.from(this.querySelectorAll(":scope > .c-stacked-bar__segment"));
      let segments = [];
      if (authoredSegments.length) {
        segments = authoredSegments.map((el) => ({
          label: el.getAttribute("data-title") || el.getAttribute("title") || el.textContent || "",
          value: parseFloat(el.style.inlineSize) || 0,
          color: (el.dataset && el.dataset.color) || el.style.background || undefined,
        }));
        authoredSegments.forEach((el) => el.remove());
      } else {
        const sAttr = this.getAttribute("segments");
        if (sAttr) { segments = parseArrayAttr(this, "segments", warnBadJson); }
      }
      const values = segments.map((seg) => (typeof seg === "object" ? (seg.value || 0) : Number(seg) || 0));
      const hasNegative = values.some((v) => v < 0);
      const posSum = values.filter((v) => v > 0).reduce((a, b) => a + b, 0);
      const negSum = Math.abs(values.filter((v) => v < 0).reduce((a, b) => a + b, 0));
      const totalAbs = posSum + negSum;
      const sideMax = Math.max(posSum, negSum, 1);
      const scale = Math.max(1, parseFloat(this.getAttribute("max")) || (hasNegative ? sideMax : totalAbs));
      this.querySelectorAll(".c-stacked-bar__track").forEach((n) => n.remove());
      const makeSegment = (seg, i, widthPct) => {
        const v = values[i];
        const el = document.createElement("div");
        el.className = "c-stacked-bar__segment" + (v === 0 ? " c-stacked-bar__segment--zero" : "");
        el.style.inlineSize = widthPct + "%";
        el.style.background = safeColor((typeof seg === "object" && seg.color) ? seg.color : "var(--chart-" + ((i % 8) + 1) + ")");
        el.dataset.color = (typeof seg === "object" && seg.color) ? seg.color : el.style.background;
        const label = typeof seg === "object" ? (seg.label || "") : "";
        el.setAttribute("data-title", label + " " + v);
        el.dataset.index = String(i);
        el.dataset.value = String(v);
        el.dataset.label = label;
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "-1");
        el.setAttribute("aria-label", (label ? label + ": " : "") + v);
        // Selected-segment contract (P18): controlled `selected` (index or label) marks the segment; click updates it.
        const selRaw = this._stackedSelected !== undefined ? this._stackedSelected : this.getAttribute("selected");
        const isSel = selRaw !== null && (String(i) === selRaw || label === selRaw);
        el.classList.toggle("is-selected", isSel);
        if (isSel) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current");
        return el;
      };
      if (hasNegative) {
        this.classList.add("c-stacked-bar--diverging");
        const negTrack = document.createElement("div");
        negTrack.className = "c-stacked-bar__track c-stacked-bar__track--neg";
        const posTrack = document.createElement("div");
        posTrack.className = "c-stacked-bar__track";
        segments.forEach((seg, i) => {
          const v = values[i];
          if (v === 0) return;
          const width = (Math.abs(v) / scale) * 100;
          (v < 0 ? negTrack : posTrack).appendChild(makeSegment(seg, i, width));
        });
        this.appendChild(negTrack);
        this.appendChild(posTrack);
      } else {
        this.classList.remove("c-stacked-bar--diverging");
        const track = document.createElement("div");
        track.className = "c-stacked-bar__track";
        segments.forEach((seg, i) => track.appendChild(makeSegment(seg, i, (values[i] / scale) * 100)));
        this.appendChild(track);
      }
      if (!segments.length) renderEmpty(this, "stacked-bar");
      // Roving entry point: one tab stop for the stack, arrows move within it.
      const marks = this.querySelectorAll(".c-stacked-bar__segment");
      marks.forEach((el, i) => el.setAttribute("tabindex", i === 0 ? "0" : "-1"));
    }
    enhance() {
      if (this._wiredStackedBar) return;
      this._wiredStackedBar = true;
      const marks = () => Array.from(this.querySelectorAll(".c-stacked-bar__segment"));
      const emit = (mark) => {
        const idx = Number(mark.dataset.index || "0");
        this._stackedSelected = String(idx);
        marks().forEach((m) => { const on = m === mark; m.classList.toggle("is-selected", on); if (on) m.setAttribute("aria-current", "true"); else m.removeAttribute("aria-current"); });
        this.dispatchEvent(new CustomEvent("contour:select", {
          bubbles: true,
          composed: true,
          detail: {
            index: Number(mark.dataset.index || "0"),
            key: mark.dataset.label || String(mark.dataset.index || "0"),
            label: mark.dataset.label || "",
            value: Number(mark.dataset.value || "0"),
          },
        }));
      };
      this.addEventListener("click", (e) => {
        const mark = e.target && e.target.closest ? e.target.closest(".c-stacked-bar__segment") : null;
        if (!mark || !this.contains(mark)) return;
        emit(mark);
      });
      this.addEventListener("keydown", (e) => {
        const mark = e.target && e.target.closest ? e.target.closest(".c-stacked-bar__segment") : null;
        if (!mark || !this.contains(mark)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          emit(mark);
          return;
        }
        const all = marks();
        navKey(e, all, {
          wrap: false,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => all.forEach((m, j) => m.setAttribute("tabindex", j === i ? "0" : "-1")),
        });
      });
    }
  }
define("contour-stacked-bar", ContourStackedBar);
/**
 * Category: web component wrapper.
 * Attributes: `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 * R24-35: `search` is a clear-all signal (read in the clear-all handler, not
 * render()), so it stays in `observed` to satisfy the reads-but-observes arm;
 * it is not a reflected property.
 */
class ContourCategory extends ContourBase {
    static get observed() { return ["items", "search", "selected", "label", "list-label", "aria-label", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "note", "limit", "sort", "format", "locale", "unit", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, selected: { attribute: "selected" }, label: { attribute: "label" }, "list-label": { attribute: "list-label" }, src: { attribute: "src" }, note: { attribute: "note" }, limit: { attribute: "limit" }, sort: { attribute: "sort" }, format: { attribute: "format" }, locale: { attribute: "locale" }, unit: { attribute: "unit" } }; }
    render() {
      this.classList.add("c-category");
      const searchAttr = this.getAttribute("search");
      // U-35: a search field may not be a child of role="listbox" (only options
      // are allowed), so with `search` the host becomes a group and the options
      // move into a named inner listbox beside the field.
      this.setAttribute("role", searchAttr !== null ? "group" : "listbox");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("list-label") || this.getAttribute("label") || labelText(this, "category", "Category"));
      this._categoryListEl = null;
      if (searchAttr !== null) {
        const s = this.ensure(".c-category__search", () => { const el = document.createElement("input"); el.type = "search"; el.className = "c-input c-category__search"; return el; });
        s.setAttribute("aria-label", labelText(this, "search-categories", "Search categories"));
        s.placeholder = (searchAttr && !/^(true|on|1)$/i.test(searchAttr)) ? searchAttr : labelText(this, "search", "Search…");
        if (this._categoryQuery && document.activeElement !== s) s.value = this._categoryQuery;
        const listEl = this.ensure(".c-category__list", () => { const el = document.createElement("div"); el.className = "c-category__list"; el.setAttribute("role", "listbox"); return el; });
        listEl.setAttribute("role", "listbox");
        listEl.setAttribute("aria-label", this.getAttribute("list-label") || this.getAttribute("label") || this.getAttribute("aria-label") || labelText(this, "category", "Category"));
        this._categoryListEl = listEl;
      } else {
        const s = this.querySelector(".c-category__search");
        if (s) s.remove();
        const listEl = this.querySelector(".c-category__list");
        if (listEl) listEl.remove();
      }
      wireStates(this);
      loadRemote(this, ["items"]);
      if (renderStates(this, "category")) return;
      // U-24: remove only generated items; authored .c-category__item children are
      // adopted in place (they used to be deleted before they were read, so the
      // authored path never worked).
      Array.from(this.querySelectorAll('.c-category__item[data-generated="true"]')).forEach((n) => n.remove());
      const authoredItems = Array.from(this.querySelectorAll(".c-category__item"));
      const usingAuthored = authoredItems.length > 0;
      let items = [];
      if (usingAuthored) {
        items = authoredItems.map((el) => {
          const lbl = el.querySelector(".c-category__label");
          const valEl = el.querySelector(".c-category__value");
          const numeric = valEl ? Number(String(valEl.textContent).replace(/[^\d.-]/g, "")) : 0;
          return { label: (lbl ? lbl.textContent : el.textContent).trim(), value: Number.isFinite(numeric) ? numeric : 0, color: el.dataset.color || undefined, shape: el.dataset.shape || undefined };
        });
      } else {
        const iAttr = this.getAttribute("items");
        if (iAttr) { items = parseArrayAttr(this, "items", warnBadJson); }
        // Top-N + sort (CARTO-inspired) for JSON items only; authored order is the author's.
        const sort = this.getAttribute("sort") || "value-desc";
        items.sort((a, b) => {
          const va = (typeof a === "object") ? (a.value || 0) : (Number(a) || 0);
          const vb = (typeof b === "object") ? (b.value || 0) : (Number(b) || 0);
          const la = (typeof a === "object") ? (a.label || a.name || "") : String(a);
          const lb = (typeof b === "object") ? (b.label || b.name || "") : String(b);
          if (sort === "value-asc") return va - vb;
          if (sort === "alpha-asc") return String(la).localeCompare(String(lb));
          if (sort === "alpha-desc") return String(lb).localeCompare(String(la));
          return vb - va; // value-desc (default)
        });
        const limit = parseInt(this.getAttribute("limit") || "0", 10);
        if (limit > 0) items = items.slice(0, limit);
      }
      // R31-60: scale bars against the largest MAGNITUDE, so a negative value
      // produces a positive-width bar (a negative inline-size is invalid CSS
      // and rendered nothing) and the sign is carried by the formatted value.
      const max = items.reduce((m, it) => Math.max(m, Math.abs(typeof it === "object" ? (it.value || 0) : Number(it) || 0)), 0) || 1;
      // U-24: controlled selected values (JSON array or comma list), matched by
      // label, key or value. The host owns selection; a click still emits contour:select.
      const selectedRaw = this.getAttribute("selected");
      let selectedSet = new Set();
      if (selectedRaw) {
        try { const p = JSON.parse(selectedRaw); selectedSet = new Set((Array.isArray(p) ? p : [selectedRaw]).map(String)); }
        catch (e) { selectedSet = new Set(selectedRaw.split(",").map((s) => s.trim()).filter(Boolean)); }
      }
      const entryValue = (it) => (typeof it === "object") ? (it.value || 0) : (Number(it) || 0);
      const entryLabel = (it) => (typeof it === "object") ? (it.label || it.name || "") : String(it);
      const entryKey = (it) => typeof it === "object" ? String(it.key != null ? it.key : (it.label || it.name || "")) : String(it);
      const isSelectedEntry = (it) => selectedSet.has(entryKey(it)) || selectedSet.has(String(entryValue(it))) || selectedSet.has(String(entryLabel(it)));
      const decorate = (el, it, idx, keepAuthorLabel) => {
        const value = entryValue(it);
        const label = entryLabel(it);
        // Per-item colour/shape slots (P3): item.color tints the bar; item.shape adds a marker class + data-shape.
        const itemColor = (typeof it === "object" && it) ? (it.color || it.colour) : null;
        const itemShape = (typeof it === "object" && it) ? (it.shape || it.marker || it.glyph) : null;
        if (itemColor) { const safe = safeColor(itemColor); if (safe) el.style.setProperty("--category-color", safe); }
        if (itemShape) { el.dataset.shape = String(itemShape); el.classList.add("c-category__item--shape-" + String(itemShape).replace(/[^a-z0-9-]/gi, "")); }
        el.setAttribute("role", "option");
        const sel = isSelectedEntry(it);
        el.setAttribute("aria-selected", sel ? "true" : "false");
        el.classList.toggle("is-selected", sel);
        // U-24: the option's accessible name carries label + value unless the
        // author already named the authored element.
        if (!keepAuthorLabel || !el.hasAttribute("aria-label")) {
          el.setAttribute("aria-label", String(label) + ": " + formatValue(value, this.getAttribute("format"), this.getAttribute("locale"), this.getAttribute("unit")));
        }
        el.setAttribute("tabindex", idx === 0 ? "0" : "-1");
      };
      if (usingAuthored) {
        const mount = this._categoryListEl || this;
        authoredItems.forEach((el, idx) => {
          decorate(el, items[idx], idx, true);
          if (el.parentNode !== mount) mount.appendChild(el);
        });
      } else {
        items.forEach((it, idx) => {
          const value = entryValue(it);
          const label = entryLabel(it);
          const item = document.createElement("div");
          item.className = "c-category__item";
          item.dataset.generated = "true";
          decorate(item, it, idx, false);
          const lbl = document.createElement("span");
          lbl.className = "c-category__label";
          lbl.textContent = label;
          const barWrap = document.createElement("div");
          barWrap.style.flex = "1";
          const bar = document.createElement("div");
          bar.className = "c-category__bar";
          bar.style.inlineSize = ((Math.abs(value) / max) * 100) + "%";
          barWrap.appendChild(bar);
          const val = document.createElement("span");
          val.className = "c-category__value";
          val.textContent = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"), this.getAttribute("unit"));
          item.appendChild(lbl);
          item.appendChild(barWrap);
          item.appendChild(val);
          (this._categoryListEl || this).appendChild(item);
        });
      }
      if (!items.length) renderEmpty(this, "category");
      // U-35: re-apply the search filter after a re-render.
      if (this._categoryQuery) {
        const q = this._categoryQuery.toLowerCase().trim();
        this.querySelectorAll(".c-category__item").forEach((it) => {
          const lbl = (it.querySelector(".c-category__label") ? it.querySelector(".c-category__label").textContent : it.textContent) || "";
          it.hidden = q !== "" && !lbl.toLowerCase().includes(q);
        });
      }
      const note = this.getAttribute("note");
      let noteEl = this.querySelector(".c-category__note");
      if (note) {
        if (!noteEl) { noteEl = document.createElement("div"); noteEl.className = "c-category__note"; this.appendChild(noteEl); }
        noteEl.textContent = note;
      } else if (noteEl) {
        noteEl.remove();
      }
    }
    enhance() {
      if (this._wiredCategory) return;
      this._wiredCategory = true;
      const items = () => Array.from(this.querySelectorAll(".c-category__item"));
      const showTip = (e) => {};
      // U-35: filter the list as the search field is typed.
      this.addEventListener("input", (e) => {
        const s = e.target && e.target.closest ? e.target.closest(".c-category__search") : null;
        if (!s || !this.contains(s)) return;
        this._categoryQuery = s.value;
        const q = s.value.toLowerCase().trim();
        items().forEach((it) => {
          const lbl = (it.querySelector(".c-category__label") ? it.querySelector(".c-category__label").textContent : it.textContent) || "";
          it.hidden = q !== "" && !lbl.toLowerCase().includes(q);
        });
        this.dispatchEvent(new CustomEvent("contour:filter", { bubbles: true, composed: true, detail: { query: s.value } }));
      });
      this.addEventListener("click", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-category__item") : null;
        if (!item || !this.contains(item)) return;
        const all = items();
        const idx = all.indexOf(item);
        all.forEach((o, i) => { o.setAttribute("aria-selected", i === idx ? "true" : "false"); o.classList.toggle("is-selected", i === idx); });
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx, label: item.querySelector(".c-category__label") ? item.querySelector(".c-category__label").textContent : item.textContent.trim() } }));
      });
      this.addEventListener("keydown", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-category__item") : null;
        if (!item || !this.contains(item)) return;
        const all = items();
        const idx = all.indexOf(item);
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          all.forEach((o, i) => { o.setAttribute("aria-selected", i === idx ? "true" : "false"); o.classList.toggle("is-selected", i === idx); });
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx, label: item.querySelector(".c-category__label") ? item.querySelector(".c-category__label").textContent : item.textContent.trim() } }));
          return;
        }
        navKey(e, all, {
          wrap: false,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => all.forEach((it, j) => it.setAttribute("tabindex", j === i ? "0" : "-1")),
          onKey: () => {
            if (e.key === "Enter" || e.key === " ") {
              const idx2 = all.indexOf(document.activeElement);
              all.forEach((o, j) => { o.setAttribute("aria-selected", j === idx2 ? "true" : "false"); o.classList.toggle("is-selected", j === idx2); });
              this.dispatchEvent(new CustomEvent("contour:select", {
                bubbles: true,
                composed: true,
                detail: {
                  index: idx2,
                  label: document.activeElement.querySelector(".c-category__label")
                    ? document.activeElement.querySelector(".c-category__label").textContent
                    : document.activeElement.textContent.trim()
                }
              }));
            }
          }
        });
      });
      // Cross-filter contract (R16-16): clear-all resets search filter.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("search")) {
          this.removeAttribute("search");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "category", filter: { search: null } } }));
        }
      });
    }
  }
define("contour-category", ContourCategory);





/**
 * Donut: web component wrapper.
 * Attributes: `value`, `values`, `items`, `label`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `brownout`, `brownout-level`.
 */
class ContourDonut extends ContourBase {
    static get observed() { return ["value", "values", "items", "label", "color", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "brownout", "brownout-level", "note", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, values: { attribute: "values" }, items: { attribute: "items" }, label: { attribute: "label" }, color: { attribute: "color" }, src: { attribute: "src" }, note: { attribute: "note" } }; }
    render() {
      this.classList.add("c-donut");
      // The donut renders a list of segments beside the ring; an image role
      // would flatten that list out of the accessibility tree.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "donut-chart", "Donut chart"));
      wireStates(this);
      loadRemote(this, ["items", "values"]);
      if (renderStates(this, "donut")) return;
      Array.from(this.querySelectorAll(".c-donut__ring, .c-donut__center, .c-donut__list, .c-donut__empty")).forEach((n) => n.remove());
// Slotted content support: authored .c-donut__item children take precedence over the JSON `items` attribute, so consumers can compose legend rows by hand instead of serialising them into an attribute.
      const authoredItems = Array.from(this.querySelectorAll(":scope > .c-donut__item"));
      let items = [];
      if (authoredItems.length) {
        authoredItems.forEach((el) => {
          const sw = el.querySelector(".c-donut__swatch");
          const lbl = el.querySelector("span:last-child");
          const text = lbl ? lbl.textContent : el.textContent;
          const match = text.match(/—\s*(\d+(?:\.\d+)?)$/);
          items.push({ label: text.replace(/—\s*\d+(?:\.\d+)?$/, "").trim(), value: match ? Number(match[1]) : 0, color: sw ? (sw.dataset && sw.dataset.color) || sw.style.background : undefined });
        });
        // remove authored items from DOM (they will be regenerated below)
        authoredItems.forEach((el) => el.remove());
      } else {
        const iAttr = this.getAttribute("items");
        if (iAttr) { items = parseArrayAttr(this, "items", warnBadJson); }
      }
      const values = items.map((it) => (typeof it === "object" ? (it.value || 0) : Number(it) || 0));
      // R31-51: the centre total is the sum of the positive slices, matching
      // donutSlices(); a negative value is not a slice and must not shrink it.
      const total = values.reduce((a, b) => a + (b > 0 ? b : 0), 0) || 1;
      const brownoutLevel = this.brownoutLevel();
      const layerColor = this.getAttribute("color");
      const shedRing = this.shed("ring", 3);
      if (!shedRing) {
// Filled annular slices (not stroked circles): old ring drew outline circles (monochrome, no per-slice colour); arcPath() produces real annulus sectors with own --c.
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "c-donut__ring");
        svg.setAttribute("viewBox", "0 0 32 32");
        // The ring holds focusable slice buttons, so it is a group, not an img
        // (role=img would flatten the buttons out of the tree and nest
        // interactive controls — axe nested-interactive).
        svg.setAttribute("role", "group");
        const ringLabel = this.getAttribute("label") || "Donut chart";
        svg.setAttribute("aria-label", ringLabel);
        const slices = donutSlices(values, { cx: 16, cy: 16, r: 15, inner: 9, gap: 0.03 });
        slices.forEach((sl, si) => {
          const it = items[sl.index];
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("class", "c-donut__slice");
          path.setAttribute("d", sl.path);
          path.setAttribute("fill", "var(--c, var(--chart-1))");
          path.style.setProperty("--c", safeColor(layerColor || (typeof it === "object" && it.color ? it.color : "var(--chart-" + ((sl.index % 8) + 1) + ")")) || "var(--chart-1)");
          path.dataset.index = String(sl.index);
          const lbl = (typeof it === "object" ? (it.label || "") : String(it)) + " — " + sl.value;
          path.setAttribute("data-title", lbl);
          path.setAttribute("aria-label", lbl);
// Roving tabindex from first render: one tab stop for ring (not per slice); arrow handler roves it, avoiding 12 tab stops for 12-slice donut.
          path.setAttribute("tabindex", si === 0 ? "0" : "-1");
          path.setAttribute("role", "button");
          svg.appendChild(path);
        });
        this.appendChild(svg);
      }
      const center = document.createElement("div");
      center.className = "c-donut__center";
      // R24-36: use ?? so value="0" is not treated as missing
      center.textContent = this.getAttribute("value") ?? String(total);
      this.appendChild(center);
      // text list
      const list = document.createElement("div");
      list.className = "c-donut__list";
      list.setAttribute("role", "list");
      items.forEach((it, i) => {
        const row = document.createElement("div");
        row.className = "c-donut__item";
        row.setAttribute("role", "listitem");
        const sw = document.createElement("span");
        sw.className = "c-donut__swatch";
        sw.style.background = safeColor(layerColor || (typeof it === "object" && it.color ? it.color : "var(--chart-" + ((i % 8) + 1) + ")"));
            if (sw.style.background) sw.dataset.color = layerColor || (typeof it === "object" && it.color ? it.color : sw.style.background);
        row.appendChild(sw);
        const lbl = document.createElement("span");
        lbl.textContent = (typeof it === "object" ? (it.label || "") : String(it)) + " — " + values[i];
        row.appendChild(lbl);
        list.appendChild(row);
      });
      this.appendChild(list);
      if (!items.length) renderEmpty(this, "donut");
      const note = this.getAttribute("note");
      let noteEl = this.querySelector(".c-donut__note");
      if (note) {
        if (!noteEl) { noteEl = document.createElement("div"); noteEl.className = "c-donut__note"; this.appendChild(noteEl); }
        noteEl.textContent = note;
      } else if (noteEl) {
        noteEl.remove();
      }
    }
    enhance() {
      if (this._wiredDonut) return;
      this._wiredDonut = true;
// Slices are focusable marks needing keyboard contract (roving tabindex, arrows, Enter/Space) like bar/point marks.
      const slices = () => Array.from(this.querySelectorAll(".c-donut__slice"));
      const activate = (s) => {
        const idx = Number(s.dataset.index);
        if (!Number.isFinite(idx)) return;
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: 1, index: idx, value: s.getAttribute("data-title") || s.getAttribute("title") } }));
      };
      this.addEventListener("keydown", (e) => {
        const s = e.target && e.target.closest ? e.target.closest(".c-donut__slice") : null;
        if (!s || !this.contains(s)) return;
        const list = slices();
        const idx = list.indexOf(s);
        let next = -1;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(idx + 1, list.length - 1);
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = Math.max(idx - 1, 0);
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = list.length - 1;
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(s); return; }
        if (next >= 0 && next !== idx) {
          e.preventDefault();
          list.forEach((c, i) => c.setAttribute("tabindex", i === next ? "0" : "-1"));
          try { list[next].focus(); } catch (err) {}
        }
      });
      this.addEventListener("click", (e) => {
        const s = e.target && e.target.closest ? e.target.closest(".c-donut__slice") : null;
        if (s && this.contains(s)) activate(s);
      });
    }
  }
define("contour-donut", ContourDonut);
/**
 * Time Series: web component wrapper.
 * Attributes: `values`, `points`, `series-style`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 * R24-35: `annotations` was declared in observed/properties but never read in render(), so it was
 * dropped from both.
 */
class ContourTimeSeries extends ContourBase {
    static get observed() { return ["values", "points", "series", "series-style", "title", "brownout", "brownout-level", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "note", "cache-key", "no-cache"]; }
    static get properties() { return { values: { attribute: "values" }, points: { attribute: "points" }, series: { attribute: "series" }, src: { attribute: "src" }, note: { attribute: "note" } }; }
    render() {
      this.classList.add("c-time-series");
      // Points and bars are focusable marks (roving tabindex below); role=img
      // hides them. A named group keeps the name and exposes the marks.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Time series");
      wireStates(this);
      loadRemote(this, ["values", "points", "series"]);
      if (renderStates(this, "time-series")) return;
      // R24-87: ensure tooltip exists for focus/hover; id for aria-describedby
      this.ensure(".c-time-series__tooltip", () => { const el = document.createElement("div"); el.className = "c-time-series__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); el.id = contourId("timeseries-tip"); return el; });
      Array.from(this.querySelectorAll(".c-time-series__plot, .c-time-series__axis")).forEach((n) => n.remove());
// Series management (R16-21): multiple series via series JSON with per-series style/color/interval; falls back to single values attribute.
      let series = [];
      const sAttr = this.getAttribute("series");
      if (sAttr) { series = parseArrayAttr(this, "series", warnBadJson); }
      const remote = remoteData(this, "series");
      if (Array.isArray(remote)) series = remote;
      // Backward compat: single `values` attribute becomes one series.
      if (!series.length) {
        let values = [];
        const vAttr = this.getAttribute("values");
        if (vAttr) { values = parseArrayAttr(this, "values", warnBadJson); }
        if (values.length) {
// `style` is global inline-CSS attr; reading it as chart style clobbered CSS. Namespaced `series-style` is the door now; legacy `style` honoured only when value is exactly a style keyword.
          const legacy = (this.getAttribute("style") || "").trim().toLowerCase();
          const seriesStyle = this.getAttribute("series-style") || ((legacy === "line" || legacy === "bar") ? legacy : "bar");
          series = [{ label: "Series 1", values, style: seriesStyle, color: "var(--chart-1)" }];
        }
      }
      // Scale over numeric values AND band bounds, unwrapping {x, y} points to
      // their y (round-3 gap 11): Math.max over objects is NaN, which collapsed
      // the range and made every band/line Y() NaN. Non-finite entries are
      // skipped; the 1/0 seeds keep an all-empty series finite.
      const num = (v) => { const n = Number(v && typeof v === "object" ? v.y : v); return Number.isFinite(n) ? n : null; };
      let max = 1, min = 0;
      for (const s of series) {
        const band = s.band && typeof s.band === "object" ? s.band : (s.style === "band" ? s : null);
        const pools = [s.values, band && band.upper, band && band.lower];
        for (const pool of pools) {
          if (!Array.isArray(pool)) continue;
          for (const v of pool) { const n = num(v); if (n === null) continue; if (n > max) max = n; if (n < min) min = n; }
        }
      }
      const plot = document.createElement("div");
      plot.className = "c-time-series__plot";
      plot.setAttribute("part", "plot");
      // R31-55: grouped bars are interleaved by index, not concatenated per
      // series. The old loop appended every series-1 bar, then every series-2
      // bar (order 1:0,1:1,1:2,2:0…), so a reader saw one series' full run
      // before the next. Bars are queued per index and appended index-major.
      const barQueue = [];
      series.forEach((s, si) => {
        const values = Array.isArray(s.values) ? s.values : [];
        const style = s.style || "bar";
        // Band series (P18): {style:"band", upper:[], lower:[]} (or band:{upper,lower}) renders an area between bounds instead of two line series.
        if (style === "band" || s.band) {
          const band = s.band && typeof s.band === "object" ? s.band : s;
          const upper = Array.isArray(band.upper) ? band.upper : values;
          const lower = Array.isArray(band.lower) ? band.lower : [];
          const color = s.color || `var(--chart-${((si % 8) + 1)})`;
          const label = s.label || `Series ${si + 1}`;
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 300 120"); svg.setAttribute("preserveAspectRatio", "none");
          svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
          const range = (max - min) || 1; const n = Math.max(upper.length, lower.length, 1);
          const X = (i) => (i / Math.max(1, n - 1)) * 300; const Y = (v) => 120 - ((v - min) / range) * 120;
          const up = upper.map((v, i) => (i === 0 ? "M" : "L") + " " + X(i).toFixed(2) + "," + Y(Number(v) || 0).toFixed(2)).join(" ");
          const dn = lower.map((v, i) => "L" + X(lower.length - 1 - i).toFixed(2) + "," + Y(Number(v) || 0).toFixed(2)).join(" ");
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("class", "c-time-series__band"); path.setAttribute("data-series", String(si + 1));
          path.setAttribute("d", up + " " + dn + " Z");
          path.style.fill = color; path.style.opacity = "0.25"; path.style.stroke = "none";
          path.setAttribute("role", "img"); path.setAttribute("aria-label", label + " band");
          svg.appendChild(path); plot.appendChild(svg); return;
        }
        const color = s.color || `var(--chart-${((si % 8) + 1)})`;
        const label = s.label || `Series ${si + 1}`;
        if (style === "line") {
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 300 120");
          svg.setAttribute("preserveAspectRatio", "none");
          svg.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%";
          const range = (max - min) || 1;
          const n = values.length || 1;
          const pts = values.map((v, i) => {
            const x = (i / Math.max(1, n - 1)) * 300;
            const y = 120 - (((Number(v && typeof v === "object" ? v.y : v) || 0) - min) / range) * 120;
            return x.toFixed(2) + "," + y.toFixed(2);
          }).join(" ");
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("class", "c-time-series__line");
// R24-30: 1-based series index, matching the chart family and the [data-series="1..8"] dash rules. The old 0-based value left series 0 with no rule (solid) and shifted every other series by one.
          path.setAttribute("data-series", String(si + 1));
          path.setAttribute("d", "M " + pts.replace(/ /g, " L "));
          path.style.stroke = color;
          path.style.fill = "none";
          path.style.strokeWidth = "2";
          svg.appendChild(path);
          // point markers
          values.forEach((v, i) => {
            const x = (i / Math.max(1, n - 1)) * 300;
            const y = 120 - (((Number(v && typeof v === "object" ? v.y : v) || 0) - min) / range) * 120;
            const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            c.setAttribute("class", "c-time-series__point");
            c.setAttribute("data-series", String(si + 1));
            c.setAttribute("data-index", String(i));
            c.setAttribute("cx", x.toFixed(2));
            c.setAttribute("cy", y.toFixed(2));
            c.setAttribute("r", "3");
            c.setAttribute("tabindex", i === 0 && si === 0 ? "0" : "-1");
            c.setAttribute("role", "button");
            c.setAttribute("data-title", String(v));
            c.setAttribute("aria-label", label + ": " + String(v));
            svg.appendChild(c);
          });
          plot.appendChild(svg);
        } else {
          values.forEach((v, i) => {
            const bar = document.createElement("div");
            bar.className = "c-time-series__bar";
            bar.setAttribute("data-series", String(si + 1));
            bar.setAttribute("data-index", String(i));
            bar.style.blockSize = (((Number(v && typeof v === "object" ? v.y : v) || 0) / max) * 100) + "%";
            bar.style.background = safeColor(color);
            bar.setAttribute("data-title", String(v));
// Clickable focusable mark is a button (not image); point marks carry same role.
            bar.setAttribute("role", "button");
            bar.setAttribute("aria-label", label + ": " + String(v));
            bar.setAttribute("tabindex", i === 0 && si === 0 ? "0" : "-1");
            (barQueue[i] || (barQueue[i] = [])).push(bar);
          });
        }
      });
      // R31-55: append bars index-major (i outer, series inner) so grouped
      // series read 1:0,2:0,1:1,2:1… instead of 1:0,1:1,2:0,2:1.
      barQueue.forEach((group) => { if (group) group.forEach((bar) => plot.appendChild(bar)); });
      this.appendChild(plot);
      // R31-55: an index/time x-axis so a reader can map a bar to its x. Uses
      // the first series' x values when present, else the index.
      const firstSeries = series.find((s) => Array.isArray(s.values) && s.values.length);
      const axisLen = firstSeries ? firstSeries.values.length : 0;
      if (axisLen > 1) {
        const axis = document.createElement("div");
        axis.className = "c-time-series__axis";
        const xs = firstSeries.x;
        [0, Math.floor((axisLen - 1) / 2), axisLen - 1]
          .filter((v, i, a) => v >= 0 && a.indexOf(v) === i)
          .forEach((idx) => {
            const tick = document.createElement("span");
            tick.className = "c-time-series__tick";
            tick.textContent = (Array.isArray(xs) && xs[idx] != null) ? String(xs[idx]) : String(idx);
            axis.appendChild(tick);
          });
        this.appendChild(axis);
      }
      if (!series.length || !series.some((s) => Array.isArray(s.values) && s.values.length)) renderEmpty(this, "time-series");
// R25-03: the note is chrome (shed ≥2); an authored axis row is chrome too and sheds at marks-only (≥3). The bars/points are the marks and survive every level.
      const note = this.getAttribute("note");
      let noteEl = this.querySelector(".c-time-series__note");
      if (note && !this.shed("note", 2)) {
        if (!noteEl) { noteEl = document.createElement("div"); noteEl.className = "c-time-series__note"; this.appendChild(noteEl); }
        noteEl.textContent = note;
      } else if (noteEl) {
        noteEl.remove();
      }
      const tsAxis = this.querySelector(".c-time-series__axis");
      if (tsAxis) tsAxis.style.display = this.shed("axis", 3) ? "none" : "";
    }
    enhance() {
      if (this._wiredTimeSeries) return;
      this._wiredTimeSeries = true;
      const bars = () => Array.from(this.querySelectorAll(".c-time-series__bar"));
      const points = () => Array.from(this.querySelectorAll(".c-time-series__point"));
      this.addEventListener("click", (e) => {
        const bar = e.target && e.target.closest ? e.target.closest(".c-time-series__bar") : null;
        if (!bar || !this.contains(bar)) return;
        const seriesIdx = Number(bar.dataset.series || "0");
        const idx = Number(bar.dataset.index || "0");
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: seriesIdx, index: idx, value: bar.getAttribute("data-title") || bar.getAttribute("title") } }));
        return;
      });
      const pointClick = (e) => {
        const point = e.target && e.target.closest ? e.target.closest(".c-time-series__point") : null;
        if (!point || !this.contains(point)) return;
        const seriesIdx = Number(point.dataset.series || "0");
        const idx = Number(point.dataset.index || "0");
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: seriesIdx, index: idx, value: point.getAttribute("data-title") || point.getAttribute("title") } }));
      };
      this.addEventListener("click", pointClick);
      this.addEventListener("keydown", (e) => {
        const bar = e.target && e.target.closest ? e.target.closest(".c-time-series__bar") : null;
        const point = e.target && e.target.closest ? e.target.closest(".c-time-series__point") : null;
        const mark = bar || point;
        if (!mark || !this.contains(mark)) return;
        const all = bar ? bars() : points();
        const idx = all.indexOf(mark);
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const seriesIdx = Number(mark.dataset.series || "0");
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: seriesIdx, index: idx, value: mark.getAttribute("data-title") || mark.getAttribute("title") } }));
          return;
        }
        navKey(e, all, {
          wrap: false,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => all.forEach((b, j) => b.setAttribute("tabindex", j === i ? "0" : "-1")),
          onKey: () => {}
        });
      });
      // focus tooltip
      this.addEventListener("focusin", (e) => {
        const bar = e.target && e.target.closest ? e.target.closest(".c-time-series__bar") : null;
        if (bar && this.contains(bar)) {
          const tip = this.querySelector(".c-time-series__tooltip");
          if (tip) { tip.textContent = bar.getAttribute("data-title") || bar.getAttribute("title"); tip.removeAttribute("hidden"); if (tip.id) bar.setAttribute("aria-describedby", tip.id); }
        }
        const point = e.target && e.target.closest ? e.target.closest(".c-time-series__point") : null;
        if (point && this.contains(point)) {
          const tip = this.querySelector(".c-time-series__tooltip");
          if (tip) { tip.textContent = point.getAttribute("data-title") || point.getAttribute("title"); tip.removeAttribute("hidden"); if (tip.id) point.setAttribute("aria-describedby", tip.id); }
        }
      });
      this.addEventListener("focusout", (e) => {
        const mark = (e.target && e.target.closest ? e.target.closest(".c-time-series__bar") : null) || (e.target && e.target.closest ? e.target.closest(".c-time-series__point") : null);
        if (mark && this.contains(mark)) mark.removeAttribute("aria-describedby");
        const tip = this.querySelector(".c-time-series__tooltip");
        if (tip && !this.contains(e.relatedTarget)) tip.setAttribute("hidden", "");
      });
    }
  }
define("contour-time-series", ContourTimeSeries);
/**
 * Pivot: web component wrapper.
 * Attributes: `rows`, `columns`, `values`, `data`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourPivot extends ContourBase {
    static get observed() { return ["rows", "columns", "values", "data", "label", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "filter", "aggregate", "cache-key", "no-cache"]; }
    static get properties() { return { rows: { attribute: "rows" }, columns: { attribute: "columns" }, values: { attribute: "values" }, data: { attribute: "data" }, label: { attribute: "label" }, src: { attribute: "src" }, filter: { attribute: "filter" }, aggregate: { attribute: "aggregate" } }; }
    _aggregateFn(name) {
      const n = (name || "sum").toLowerCase();
      if (n === "avg" || n === "average" || n === "mean") return (vals) => vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : 0;
      if (n === "count") return (vals) => vals.length;
      if (n === "min") return (vals) => vals.length ? Math.min(...vals) : 0;
      if (n === "max") return (vals) => vals.length ? Math.max(...vals) : 0;
      return (vals) => vals.reduce((a,b)=>a+b,0);
    }
    // U-10: focus snapshot/restore. The pivot rebuilds its whole table (and
    // toolbar) on every render, which drops focus to <body>; capture the focused
    // cell (or the filter input) and restore it to the same place afterwards.
    _pivotCaptureFocus() {
      // The base drops the focused node before render() runs; use the last cell
      // (or the filter input) the user focused, recorded by focusin in enhance().
      if (this._pivotFocus) return this._pivotFocus;
      const el = document.activeElement;
      if (!el || !this.contains(el)) return null;
      if (el.classList && el.classList.contains("c-pivot__filter")) return { kind: "filter" };
      const cell = el.closest ? el.closest("th, td") : null;
      if (!cell || !this.contains(cell)) return null;
      const tr = cell.parentElement;
      if (!tr) return null;
      const rowHeader = tr.querySelector ? tr.querySelector("th[role='rowheader']") : null;
      return {
        kind: "cell",
        row: rowHeader ? rowHeader.textContent : (tr.dataset ? tr.dataset.row : undefined),
        col: Array.from(tr.children).indexOf(cell),
        isHeader: !!(cell.closest && cell.closest("thead")),
      };
    }
    _pivotRestoreFocus(snap) {
      if (!snap) return;
      // Deferred so it runs after the base class's generic focus preservation
      // (U-10): the pivot rebuilds its whole table, so the base would otherwise
      // land focus on whatever focusable sits at the old index.
      queueMicrotask(() => {
        if (!this.isConnected) return;
        const active = document.activeElement;
        if (active && active !== this && active !== document.body && !this.contains(active)) return;
        if (snap.kind === "filter") {
          const f = this.querySelector(".c-pivot__filter");
          if (f) { try { f.focus(); } catch (e) {} }
          return;
        }
        const table = this.querySelector("table");
        if (!table) return;
        let cell = null;
        if (snap.isHeader) {
          const hr = table.querySelector("thead tr");
          if (hr) cell = hr.children[snap.col] || null;
        } else {
          const rowHeader = snap.row != null ? Array.from(table.querySelectorAll("th[role='rowheader']")).find((th) => th.textContent === snap.row) : null;
          const tr = rowHeader ? rowHeader.parentElement : null;
          if (tr && tr.children[snap.col]) cell = tr.children[snap.col];
        }
        if (cell) {
          table.querySelectorAll('[tabindex="0"]').forEach((c) => c.setAttribute("tabindex", "-1"));
          cell.setAttribute("tabindex", "0");
          try { cell.focus(); } catch (e) {}
        }
      });
    }
    render() {
      this.classList.add("c-pivot");
      const focusSnap = this._pivotCaptureFocus();
      wireStates(this);
      loadRemote(this, ["data"]);
      if (renderStates(this, "pivot")) return;
      Array.from(this.querySelectorAll("table, .c-pivot__wrap, .c-pivot__toolbar, .c-pivot__empty")).forEach((n) => n.remove());
      let data = [];
      const dAttr = this.getAttribute("data");
      if (dAttr) { try { data = JSON.parse(dAttr); } catch (e) { warnBadJson(this, "data", e); data = []; } }
      const rows = this.getAttribute("rows") ? this.getAttribute("rows").split(",").map((s)=>s.trim()).filter(Boolean) : [];
      const cols = this.getAttribute("columns") ? this.getAttribute("columns").split(",").map((s)=>s.trim()).filter(Boolean) : [];
      const aggName = this.getAttribute("aggregate") || "sum";
      const aggFn = this._aggregateFn(aggName);
      const filterQ = (this.getAttribute("filter") || "").toLowerCase().trim();
      // Toolbar: filter input + aggregate selector.
      const toolbar = document.createElement("div");
      toolbar.className = "c-pivot__toolbar";
      toolbar.style.display = "flex";
      const filterInput = document.createElement("input");
      filterInput.type = "search";
      filterInput.className = "c-input c-pivot__filter";
      filterInput.placeholder = labelText(this, "filter", "Filter…");
      filterInput.value = this.getAttribute("filter") || "";
      filterInput.setAttribute("aria-label", labelText(this, "filter-pivot", "Filter pivot"));
      const aggSelect = document.createElement("select");
      aggSelect.className = "c-select c-pivot__aggregate";
      aggSelect.setAttribute("aria-label", labelText(this, "aggregation", "Aggregation"));
      ["sum","avg","count","min","max"].forEach((a) => {
        const opt = document.createElement("option");
        opt.value = a; opt.textContent = a;
        if (a === aggName) opt.selected = true;
        aggSelect.appendChild(opt);
      });
      toolbar.appendChild(filterInput);
      toolbar.appendChild(aggSelect);
      this.appendChild(toolbar);
      // Filter rows/cols.
      let visibleRows = rows;
      let visibleCols = cols;
      if (filterQ) {
        visibleRows = rows.filter((r) => r.toLowerCase().includes(filterQ) || data.some((d) => d.row === r && String(d.value).toLowerCase().includes(filterQ)));
        visibleCols = cols.filter((c) => c.toLowerCase().includes(filterQ) || data.some((d) => d.col === c && String(d.value).toLowerCase().includes(filterQ)));
      }
      if (!data.length && !rows.length && !cols.length) {
        renderEmpty(this, "pivot");
        return;
      }
      if (filterQ && (!visibleRows.length || !visibleCols.length)) {
        const empty = document.createElement("div");
        empty.className = "c-pivot__empty";
        empty.setAttribute("role", "status");
        empty.textContent = this.getAttribute("empty") || labelText(this, "empty", "No matching data");
        this.appendChild(empty);
        return;
      }
      // R31-59: a column-header click actually sorts the rows by that column's
      // aggregate (toggling desc/asc). The element only emitted contour:sort
      // before, so the header looked interactive and did nothing.
      if (this._pivotSort && this._pivotSort.col) {
        const sortCol = this._pivotSort.col;
        const sortDir = this._pivotSort.dir === "asc" ? 1 : -1;
        const cellAgg = (row) => aggFn(data.filter((d) => d.row === row && d.col === sortCol).map((d) => Number(d.value)).filter((n) => Number.isFinite(n)));
        visibleRows = visibleRows.slice().sort((ra, rb) => (cellAgg(ra) - cellAgg(rb)) * sortDir);
      }
      const wrap = document.createElement("div");
      wrap.className = "c-table-wrap c-pivot__wrap";
      // R36-050: the pivot wrap is a horizontal scroller; name it and make
      // it keyboard-focusable (same treatment as the data-table wrap).
      wrap.setAttribute("tabindex", "0");
      wrap.setAttribute("role", "region");
      wrap.setAttribute("aria-label", labelText(this, "pivot-table", "Pivot table data"));
      const table = document.createElement("table");
      table.className = "c-table c-pivot__table";
      table.setAttribute("role", "grid");
      // U-27: the generated table region carries an accessible name.
      table.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "pivot", "Pivot table"));
      table.setAttribute("aria-rowcount", String(visibleRows.length + 1));
      table.setAttribute("aria-colcount", String(visibleCols.length + 1));
      const thead = document.createElement("thead");
      const hr = document.createElement("tr");
      const corner = document.createElement("th");
      corner.textContent = "";
      corner.setAttribute("role", "columnheader");
      corner.setAttribute("aria-label", labelText(this, "row", "Row"));
      hr.appendChild(corner);
      let firstCellSeeded = false;
      visibleCols.forEach((c) => {
        const th = document.createElement("th");
        th.textContent = c;
        th.setAttribute("role", "columnheader");
        th.setAttribute("tabindex", firstCellSeeded ? "-1" : "0");
        firstCellSeeded = true;
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      const tbody = document.createElement("tbody");
      visibleRows.forEach((r) => {
        const tr = document.createElement("tr");
        tr.setAttribute("role", "row");
        const th = document.createElement("th");
        th.textContent = r;
        th.setAttribute("role", "rowheader");
        th.setAttribute("tabindex", firstCellSeeded ? "-1" : "0");
        firstCellSeeded = true;
        tr.appendChild(th);
        visibleCols.forEach((c) => {
          const td = document.createElement("td");
          td.setAttribute("role", "gridcell");
          td.setAttribute("tabindex", "-1");
          td.dataset.row = r;
          td.dataset.col = c;
          const cellData = data.filter((d) => d.row === r && d.col === c);
          const vals = cellData.map((d) => Number(d.value)).filter((n) => Number.isFinite(n));
          if (cellData.length && vals.length === cellData.length && vals.length) {
            const v = aggFn(vals);
            td.textContent = Number.isInteger(v) ? String(v) : v.toFixed(2);
          } else if (cellData.length) {
            td.textContent = cellData.map((d) => d.value).join(", ");
          } else {
            td.textContent = "";
          }
          if (!td.textContent.trim()) td.setAttribute("aria-label", labelText(this, "empty", "Empty"));
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      this.appendChild(wrap);
      // U-10: restore focus to the same cell (or the filter input) after rebuild.
      this._pivotRestoreFocus(focusSnap);
    }
    enhance() {
      if (this._wiredPivot) return;
      this._wiredPivot = true;
      // U-10: remember the last focused cell / filter input across a re-render.
      this.addEventListener("focusin", (e) => {
        const t = e.target;
        if (!t || !this.contains(t)) return;
        if (t.classList && t.classList.contains("c-pivot__filter")) { this._pivotFocus = { kind: "filter" }; return; }
        const cell = t.closest ? t.closest("th, td") : null;
        if (!cell || !this.contains(cell)) return;
        const tr = cell.parentElement;
        if (!tr) return;
        const rowHeader = tr.querySelector ? tr.querySelector("th[role='rowheader']") : null;
        this._pivotFocus = {
          kind: "cell",
          row: rowHeader ? rowHeader.textContent : (tr.dataset ? tr.dataset.row : undefined),
          col: Array.from(tr.children).indexOf(cell),
          isHeader: !!(cell.closest && cell.closest("thead")),
        };
      });
      this.addEventListener("click", (e) => {
        const th = e.target && e.target.closest ? e.target.closest("th") : null;
        const td = e.target && e.target.closest ? e.target.closest("td") : null;
        const filterInput = e.target && e.target.closest ? e.target.closest(".c-pivot__filter") : null;
        const aggSelect = e.target && e.target.closest ? e.target.closest(".c-pivot__aggregate") : null;
        if (filterInput) return;
        if (aggSelect) return;
        if (th && this.contains(th) && th.parentElement && th.parentElement.parentElement && th.parentElement.parentElement.tagName === "THEAD") {
          const col = th.textContent.trim();
          if (col) {
            // R31-59: sort rows by this column, toggling direction on repeat.
            const cur = this._pivotSort;
            this._pivotSort = { col, dir: cur && cur.col === col && cur.dir === "desc" ? "asc" : "desc" };
            this.requestRender();
          }
          this.dispatchEvent(new CustomEvent("contour:sort", { bubbles: true, composed: true, detail: { column: col } }));
          return;
        }
        if (td && this.contains(td)) {
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { row: td.dataset.row || "", col: td.dataset.col || "", value: td.textContent } }));
        }
      });
      this.addEventListener("input", (e) => {
        const fi = e.target && e.target.closest ? e.target.closest(".c-pivot__filter") : null;
        if (fi && this.contains(fi)) {
// setAttribute re-renders (filter in observed); extra this.render() caused double render and focus loss to body (DW-3).
          this.setAttribute("filter", fi.value);
          this.dispatchEvent(new CustomEvent("contour:filter", { bubbles: true, composed: true, detail: { query: fi.value } }));
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "pivot", filter: { filter: fi.value } } }));
        }
      });
      this.addEventListener("change", (e) => {
        const as = e.target && e.target.closest ? e.target.closest(".c-pivot__aggregate") : null;
        if (as && this.contains(as)) {
          // Same reason as the filter input: the attribute write re-renders.
          this.setAttribute("aggregate", as.value);
          this.dispatchEvent(new CustomEvent("contour:aggregate", { bubbles: true, composed: true, detail: { aggregate: as.value } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest("th, td") : null;
        if (!cell || !this.contains(cell)) return;
        const table = this.querySelector("table");
        if (!table) return;
        const rows = Array.from(table.querySelectorAll("tr"));
        const ri = rows.indexOf(cell.parentElement);
        const ci = Array.from(cell.parentElement.children).indexOf(cell);
        let target = null;
        if (e.key === "ArrowRight") target = cell.parentElement.children[ci + 1];
        else if (e.key === "ArrowLeft") target = cell.parentElement.children[ci - 1];
        else if (e.key === "ArrowDown") target = rows[ri + 1] && rows[ri + 1].children[ci];
        else if (e.key === "ArrowUp") target = rows[ri - 1] && rows[ri - 1].children[ci];
        else if (e.key === "Home") target = cell.parentElement.children[0];
        else if (e.key === "End") target = cell.parentElement.children[cell.parentElement.children.length - 1];
        if (target) { e.preventDefault(); try { target.focus(); } catch (err) {} }
      });
      // Cross-filter contract (R16-16): clear-all resets pivot filter.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("filter")) {
          this.removeAttribute("filter");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "pivot", filter: { filter: null } } }));
        }
      });
    }
  }
define("contour-pivot", ContourPivot);
/**
 * Widget State: web component wrapper.
 * Attributes: `loading`, `error`, `empty`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourWidgetState extends ContourBase {
    static get observed() { return ["loading", "error", "empty", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache", "analysis-state", "state"]; }
    static get properties() { return { loading: { attribute: "loading" }, error: { attribute: "error" }, empty: { attribute: "empty" }, retry: { attribute: "retry" }, src: { attribute: "src" }, "analysis-state": { attribute: "analysis-state" }, state: { attribute: "state" } }; }
    // U-75: a stable controlled state machine. The host sets `state` to one
    // canonical value (ready/loading/error/empty/offline/partial); when absent
    // it is derived from the load flags so a widget that only sets
    // loading/error/empty still reports one vocabulary. Reflected as
    // data-state and announced via contour:state-change on change.
    _effectiveState() {
      const explicit = (this.getAttribute("state") || "").trim();
      if (explicit) return explicit;
      if (this.hasAttribute("error")) return "error";
      if (this.hasAttribute("loading")) return "loading";
      if (this.hasAttribute("empty")) return "empty";
      const as = (this.getAttribute("analysis-state") || "").trim();
      if (as === "partial" || as === "stale") return "partial";
      return "ready";
    }
    render() {
      this.classList.add("c-widget-state");
      wireStates(this);
      loadRemote(this, []);
      const state = this._effectiveState();
      if (state) this.setAttribute("data-state", state); else this.removeAttribute("data-state");
      if (this._widgetStateKey !== state) {
        this._widgetStateKey = state;
        this.dispatchEvent(new CustomEvent("contour:state-change", { bubbles: true, composed: true, detail: { state, src: this.getAttribute("src") || "" } }));
      }
      if (renderStates(this, "widget-state")) return;
      // R34-162: reflect the shared analysis state (loading/stale/partial/
      // filtered/selected/locked/pinned) as data-analysis-state + a label so a
      // dashboard shell and assistive tech read one vocabulary, not per-widget
      // words. Rendered only in the ready branch — the load lifecycle owns the
      // loading/error/empty chrome above.
      const as = this.getAttribute("analysis-state");
      if (as) {
        const label = setAnalysisState(this, as);
        let badge = this.querySelector(".c-widget-state__analysis");
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "c-widget-state__analysis visually-hidden";
          badge.dataset.contourGenerated = "1";
          this.appendChild(badge);
        }
        badge.textContent = label;
      } else {
        // No input analysis-state: clear any reflected badge unconditionally.
        // (Reading `data-analysis-state` here made the class read an attribute
        // it does not observe, so a post-upgrade change could not re-render.)
        setAnalysisState(this, null);
        const badge = this.querySelector(".c-widget-state__analysis");
        if (badge) badge.remove();
      }
    }
    enhance() {}
  }
define("contour-widget-state", ContourWidgetState);
/**
 * Brownout: web component wrapper.
 * Attributes: `level`.
 *
 * A level indicator AND a shed surface for its light-DOM children (R25-03,
 * owner decision D2). A child hides when the level reaches its shed
 * threshold: `data-shed="N"` sets the threshold, the default is 2 (the
 * chart-family chrome threshold), and `data-essential` marks a child that
 * survives every level. The element's own indicator chrome (decorative bar,
 * "Level N" label) is never shed by this rule — the CSS hides the bar at
 * level 3. Shedding is display-only and reversible: the child's prior inline
 * display is restored when the level drops.
 */
class ContourBrownout extends ContourBase {
    static get observed() { return ["level"]; }
    static get properties() { return { level: { attribute: "level" } }; }
    render() {
      this.classList.add("c-brownout");
      const level = this.getAttribute("level") || "0";
      this.dataset.level = level;
      this.setAttribute("data-level", level);
      // Decorative bar (visual indicator of the brownout level).
      let deco = this.querySelector(".c-brownout__decorative");
      if (!deco) { deco = document.createElement("span"); deco.className = "c-brownout__decorative"; deco.setAttribute("aria-hidden", "true"); this.appendChild(deco); }
      // Label (text description of the level).
      let lbl = this.querySelector(".c-brownout__label");
      if (!lbl) { lbl = document.createElement("span"); lbl.className = "c-brownout__label"; this.appendChild(lbl); }
      lbl.textContent = labelText(this, "level", "Level") + " " + level;
      // Child shed surface. The prior inline display is remembered per node
      // so restoring never clobbers an author's own inline display value.
      const lvl = parseInt(level, 10) || 0;
      if (!this._shedDisplay) this._shedDisplay = new WeakMap();
      Array.from(this.children).forEach((child) => {
        if (child.classList.contains("c-brownout__decorative") || child.classList.contains("c-brownout__label")) return;
        const threshold = parseInt(child.getAttribute("data-shed") || "2", 10);
        const hide = !child.hasAttribute("data-essential") && Number.isFinite(threshold) && lvl >= threshold;
        if (hide) {
          if (!this._shedDisplay.has(child)) this._shedDisplay.set(child, child.style.display);
          child.style.display = "none";
        } else if (this._shedDisplay.has(child)) {
          child.style.display = this._shedDisplay.get(child);
          this._shedDisplay.delete(child);
        }
      });
    }
    enhance() {}
  }
define("contour-brownout", ContourBrownout);
/**
 * Instrument: web component wrapper.
 * Attributes: `rows`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourInstrument extends ContourBase {
    static get observed() { return ["rows", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { rows: { attribute: "rows" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-instrument");
      wireStates(this);
      loadRemote(this, "rows");
      if (renderStates(this, "instrument")) return;
      const rows = remoteData(this, "rows");
// The block's two parts are `__item` and `__value`: the label is the text the item opens with, and the value is the span inside it. There is no `__row` and no `__key` — the separators between items are CSS `::before`.
      Array.from(this.querySelectorAll(".c-instrument__item")).forEach((n) => n.remove());
      if (rows) {
        try {
          const parsed = JSON.parse(rows);
          parsed.forEach((r) => {
            const item = document.createElement("span");
            item.className = "c-instrument__item";
            item.appendChild(document.createTextNode(String(r.key || r[0] || "")));
            const val = document.createElement("span");
            val.className = "c-instrument__value";
            val.textContent = r.value || r[1] || "";
            item.appendChild(val);
            this.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        renderEmpty(this, "instrument");
      }
    }
  }
define("contour-instrument", ContourInstrument);
/**
 * Bivariate: web component wrapper.
 * Attributes: `size`, `axis-x`, `axis-y`, `colors`, `selected`.
 */
class ContourBivariate extends ContourBase {
    static get observed() { return ["size", "axis-x", "axis-y", "colors", "selected"]; }
    static get properties() { return { size: { attribute: "size" }, axisX: { attribute: "axis-x" }, axisY: { attribute: "axis-y" }, colors: { attribute: "colors" }, selected: { attribute: "selected" } }; }

    // Hooks overridden by contour-bivariate-legend:
    get _bvBlock() { return "c-bivariate"; }
    get _bvDefaultAxisX() { return "Income"; }
    get _bvDefaultAxisY() { return "Density"; }
    get _bvLiveClassName() { return `${this._bvBlock}__live`; }
    get _bvLiveInlineStyles() { return true; }
    get _bvAnnounce() { return false; }

    render() {
      this.classList.add(this._bvBlock);
      this.setAttribute("role", "group");
      // R24-36: avoid clobbering author-provided aria-label; track auto-set value
      const name = "Bivariate legend";
      const currentAria = this.getAttribute("aria-label");
      if (currentAria === null || currentAria === this._lastAutoAria) {
        this.setAttribute("aria-label", name);
        this._lastAutoAria = name;
      }
      const size = Math.min(12, Math.max(1, parseInt(this.getAttribute("size") ?? "3", 10) ?? 3));
      // R24-33: name the axes the reader actually gets.
      const axisYName = this.getAttribute("axis-y") ?? this._bvDefaultAxisY;
      const axisXName = this.getAttribute("axis-x") ?? this._bvDefaultAxisX;
      const matrix = this.ensure(`.${this._bvBlock}__matrix`, () => { const el = document.createElement("div"); el.className = `${this._bvBlock}__matrix`; return el; });
      matrix.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
      matrix.style.gridTemplateRows = `repeat(${size}, 1fr)`;
      // Slot composition: authored cells win over the generated grid.
      const authored = Array.from(matrix.children).filter((n) => n.classList && n.classList.contains(`${this._bvBlock}__cell`));
      if (!authored.length) {
        matrix.innerHTML = "";
        let colors = parseArrayAttr(this, "colors", warnBadJson);
// Default two-hue ramp (blue×red) when no colors attribute is provided, so a no-colors instance still encodes a bivariate relationship rather than rendering a uniform surface-2 matrix.
        if (!colors.length) {
          const defaultRamp = ["#e8e8e8","#b5c0da","#2a5a99","#e4acac","#b07f99","#2d3a6b","#c85a5a","#994d6e","#2a1a30"];
          colors = defaultRamp.slice(0, size * size);
        }
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const cell = document.createElement("div");
            cell.className = `${this._bvBlock}__cell`;
            cell.setAttribute("role", "button");
// R24-33: roving tabindex — one tab stop for the whole matrix, not one per cell. A 12×12 grid was 144 tab stops; ArrowRight moves focus to the next cell and rewrites the single "0" onto it.
            cell.setAttribute("tabindex", (r === 0 && c === 0) ? "0" : "-1");
// Name axes reader gets: "Density 2 of 3, Income 2 of 3". Rows count from bottom matching palette order.
            const rowFromBottom = size - r;
            cell.setAttribute("aria-label", `${axisYName} ${rowFromBottom} of ${size}, ${axisXName} ${c + 1} of ${size}`);
            // Palette runs from bottom-left (low/low) to top-right (high/high):
            // reverse the row order so the first palette row sits at the bottom.
            const srcIndex = (size - 1 - r) * size + c;
            if (colors[srcIndex]) { const cellColor = safeColor(colors[srcIndex]); if (cellColor) { cell.style.background = cellColor; cell.dataset.color = cellColor; } }
            matrix.appendChild(cell);
          }
        }
        // selected highlight
        const sel = this.getAttribute("selected");
        if (sel) {
          const parts = sel.split(",");
          const sr = parseInt(parts[0], 10);
          const sc = parseInt(parts[1], 10);
          const cells = Array.from(matrix.querySelectorAll(`.${this._bvBlock}__cell`));
          cells.forEach((cell, i) => {
            const rr = Math.floor(i / size);
            const cc = i % size;
            // matrix is row-major in DOM? cells appended row by row r then c, so index = r*size+c
            if (rr === sr && cc === sc) cell.setAttribute("data-selected", "");
            else cell.removeAttribute("data-selected");
          });
        }
        // aria-live region
        let live = this.querySelector(`.${this._bvBlock}__live`);
        if (!live) {
          live = document.createElement("div");
          live.className = this._bvLiveClassName;
          live.setAttribute("aria-live", "polite");
          if (this._bvLiveInlineStyles) {
            live.style.position = "absolute";
            live.style.width = "1px";
            live.style.height = "1px";
            live.style.overflow = "hidden";
            live.style.clip = "rect(0,0,0,0)";
          }
          this.appendChild(live);
        }
      }
      const axisX = this.getAttribute("axis-x");
      if (axisX) {
        const ax = this.ensure(`.${this._bvBlock}__axis--x`, () => { const el = document.createElement("div"); el.className = `${this._bvBlock}__axis ${this._bvBlock}__axis--x`; return el; });
        ax.textContent = axisX;
      } else {
        const ax = this.querySelector(`.${this._bvBlock}__axis--x`);
        if (ax) ax.remove();
      }
      const axisY = this.getAttribute("axis-y");
      if (axisY) {
        const ay = this.ensure(`.${this._bvBlock}__axis--y`, () => { const el = document.createElement("div"); el.className = `${this._bvBlock}__axis ${this._bvBlock}__axis--y`; return el; });
        ay.textContent = axisY;
      } else {
        const ay = this.querySelector(`.${this._bvBlock}__axis--y`);
        if (ay) ay.remove();
      }
    }
    enhance() {
      if (this._wiredBivariate) return;
      this._wiredBivariate = true;
      const selectCell = (cell) => {
        const matrix = this.querySelector(`.${this._bvBlock}__matrix`);
        const cells = Array.from(matrix ? matrix.querySelectorAll(`.${this._bvBlock}__cell`) : []);
        const idx = cells.indexOf(cell);
        if (idx < 0) return;
        const size = Math.min(12, Math.max(1, parseInt(this.getAttribute("size") || "3", 10) || 3));
        const row = Math.floor(idx / size);
        const col = idx % size;
        cells.forEach((cell, i) => {
          const rr = Math.floor(i / size);
          const cc = i % size;
          if (rr === row && cc === col) cell.setAttribute("data-selected", "");
          else cell.removeAttribute("data-selected");
        });
        if (this._bvAnnounce) {
          const live = this.querySelector(`.${this._bvBlock}__live`);
          if (live) live.textContent = cell.getAttribute("aria-label") || "";
        }
        this.dispatchEvent(new CustomEvent("contour:select", { detail: { row, col }, bubbles: true, composed: true }));
      };
      this.addEventListener("click", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(`.${this._bvBlock}__cell`) : null;
        if (cell && this.contains(cell)) selectCell(cell);
      });
// R24-33: roving arrow-key nav. Matrix renders one tabindex=0 (top-left), rest -1; ArrowRight/Down advance, ArrowLeft/Up retreat, Home/End jump corners. Without: nine cells = nine tab stops, no way between.
      this.addEventListener("keydown", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(`.${this._bvBlock}__cell`) : null;
        if (!cell || !this.contains(cell)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectCell(cell);
          return;
        }
        const matrix = this.querySelector(`.${this._bvBlock}__matrix`);
        if (!matrix) return;
        const cells = Array.from(matrix.querySelectorAll(`.${this._bvBlock}__cell`));
        const idx = cells.indexOf(cell);
        if (idx < 0) return;
        const size = Math.min(12, Math.max(1, parseInt(this.getAttribute("size") || "3", 10) || 3));
        const row = Math.floor(idx / size);
        const col = idx % size;
        let nr = row, nc = col;
        if (e.key === "ArrowRight") nc = Math.min(size - 1, col + 1);
        else if (e.key === "ArrowLeft") nc = Math.max(0, col - 1);
        else if (e.key === "ArrowDown") nr = Math.min(size - 1, row + 1);
        else if (e.key === "ArrowUp") nr = Math.max(0, row - 1);
        else if (e.key === "Home") { nr = 0; nc = 0; }
        else if (e.key === "End") { nr = size - 1; nc = size - 1; }
        else return;
        e.preventDefault();
        const next = cells[nr * size + nc];
        if (!next) return;
        cells.forEach((c, i) => c.setAttribute("tabindex", i === nr * size + nc ? "0" : "-1"));
        try { next.focus(); } catch (err) {}
      });
    }
    clear() {
      this.removeAttribute("selected");
      this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true }));
    }
  }
  define("contour-bivariate", ContourBivariate);
class ContourBivariateLegend extends ContourBivariate {
    static get observed() { return ["size", "axis-x", "axis-y", "colors", "selected"]; }
    static get properties() { return { size: { attribute: "size" }, axisX: { attribute: "axis-x" }, axisY: { attribute: "axis-y" }, colors: { attribute: "colors" }, selected: { attribute: "selected" } }; }
    get _bvBlock() { return "c-bivariate-legend"; }
    get _bvDefaultAxisX() { return "X"; }
    get _bvDefaultAxisY() { return "Y"; }
    get _bvLiveClassName() { return "visually-hidden c-bivariate-legend__live"; }
    get _bvLiveInlineStyles() { return false; }
    get _bvAnnounce() { return true; }
    clear() {
      this.removeAttribute("selected");
      const cells = Array.from(this.querySelectorAll(".c-bivariate-legend__cell"));
      cells.forEach((c) => c.removeAttribute("data-selected"));
      this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true }));
    }
  }
  define("contour-bivariate-legend", ContourBivariateLegend);
/**
 * Survey: web component wrapper.
 * Attributes: `date`, `instrument`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourSurvey extends ContourBase {
    static get observed() { return ["date", "instrument", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { date: { attribute: "date" }, instrument: { attribute: "instrument" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-survey");
      wireStates(this);
      loadRemote(this, "date");
      if (renderStates(this, "survey")) return;
      const date = remoteData(this, "date");
      Array.from(this.childNodes).forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE) { if (n.textContent.trim() === "Surveyed" || n.textContent.trim() === "·") n.remove(); }
        else if (n.classList && (n.classList.contains("c-survey__value") || n.classList.contains("c-survey__sep"))) n.remove();
      });
      const rDate = date || (this._remoteData && this._remoteData.date);
      const instrument = this.getAttribute("instrument") || (this._remoteData && this._remoteData.instrument);
      if (!rDate) {
        renderEmpty(this, "survey");
        return;
      }
      const v = document.createElement("span");
      v.className = "c-survey__value";
      v.textContent = rDate;
      this.appendChild(document.createTextNode("Surveyed "));
      this.appendChild(v);
      if (instrument) {
        const sep = document.createElement("span");
        sep.className = "c-survey__sep";
        sep.textContent = "·";
        this.appendChild(sep);
        const v2 = document.createElement("span");
        v2.className = "c-survey__value";
        v2.textContent = instrument;
        this.appendChild(v2);
      }
    }
  }
define("contour-survey", ContourSurvey);
/**
 * Threshold: web component wrapper.
 * Attributes: `label`, `norm`, `state`, `value`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourThreshold extends ContourBase {
    static get observed() { return ["label", "norm", "state", "value", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, norm: { attribute: "norm" }, state: { attribute: "state" }, value: { attribute: "value" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-threshold");
      // R24-34: the bar is a meter, not a generic bar — it exposes its value
      // against its target so a screen reader can announce "70% of target".
      if (!this.hasAttribute("role")) this.setAttribute("role", "meter");
      wireStates(this);
      loadRemote(this, "value");
      if (renderStates(this, "threshold")) return;
      const pct = (v) => { const n = Number(v); if (!Number.isFinite(n)) return String(v); return (n <= 1 ? n * 100 : n) + "%"; };
      const rValue = remoteData(this, "value") || (this._remoteData && this._remoteData.value);
      const target = this.getAttribute("norm") || (this._remoteData && this._remoteData.norm);
      const state = this.getAttribute("state") || (this._remoteData && this._remoteData.state);
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      if (!rValue && !target && !label) {
        // A meter with no value is invalid ARIA (aria-valuenow required); the
        // empty state is a status, not a meter.
        this.setAttribute("role", "status");
        renderEmpty(this, "threshold");
        return;
      }
      if (this.getAttribute("role") === "status") this.setAttribute("role", "meter");
// R24-34: publish meter value range. fill=value, target=goal (both numbers) → announces real percentage, not bare string.
// R31-57: clamp aria-valuenow into [0,100] (a value of 150 with max 100 is
// invalid ARIA and the fill was invisible), and fold the target into the
// announced value text so "150 of goal 100" is spoken, not just "150".
      const numValue = Number(rValue);
      if (Number.isFinite(numValue)) {
        const clamped = Math.min(100, Math.max(0, numValue));
        this.setAttribute("aria-valuenow", String(clamped));
        this.setAttribute("aria-valuemin", "0");
        this.setAttribute("aria-valuemax", "100");
      } else {
        this.removeAttribute("aria-valuenow");
        this.removeAttribute("aria-valuemin");
        this.removeAttribute("aria-valuemax");
      }
      const spoken = [label, Number.isFinite(numValue) ? String(numValue) : null, target ? (labelText(this, "target", "target") + " " + target) : null].filter(Boolean).join(", ");
      if (spoken) this.setAttribute("aria-valuetext", spoken);
      else this.removeAttribute("aria-valuetext");
      if (rValue) {
        const v = this.ensure(".c-threshold__fill", () => { const el = document.createElement("span"); el.className = "c-threshold__fill"; return el; });
        v.style.setProperty("--value", pct(rValue));
      } else {
        const v = this.querySelector(".c-threshold__fill");
        if (v) v.remove();
      }
      if (target) {
        const t = this.ensure(".c-threshold__target", () => { const el = document.createElement("span"); el.className = "c-threshold__target"; return el; });
        t.style.setProperty("--target", pct(target));
      } else {
        const t = this.querySelector(".c-threshold__target");
        if (t) t.remove();
      }
      if (state) this.setAttribute("data-state", state);
      else this.removeAttribute("data-state");
      if (label) this.setAttribute("aria-label", label);
    }
    enhance() {
      if (this._wiredThreshold) return;
      this._wiredThreshold = true;
      // Cross-filter contract (R16-16): clear-all resets threshold norm/target.
      this.addEventListener("contour:clear-all", () => {
        if (this.hasAttribute("norm") || this.hasAttribute("value")) {
          this.removeAttribute("norm");
          this.removeAttribute("value");
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "threshold", filter: { norm: null, value: null } } }));
          this.requestRender();
        }
      });
    }
  }
define("contour-threshold", ContourThreshold);
/**
 * Metrics Full: web component wrapper.
 * Attributes: `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourMetricsFull extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-metrics");
      this.setAttribute("role", "list");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "metrics")) return;
      const items = remoteData(this, "items");
      // Drop previously generated items so re-render doesn't stack.
      Array.from(this.querySelectorAll(".c-metrics__item")).forEach((n) => n.remove());
      let parsed = null;
      if (items) { try { parsed = JSON.parse(items); } catch (e) { parsed = null; } }
      if (Array.isArray(parsed) && parsed.length) {
        parsed.forEach((it) => {
          const item = document.createElement("div");
          item.className = "c-metrics__item";
          item.setAttribute("role", "listitem");
          const v = document.createElement("div");
          v.className = "c-metrics__value";
          v.textContent = (typeof it === "object" && it !== null) ? (it.value ?? it.v ?? "") : String(it);
          const l = document.createElement("div");
          l.className = "c-metrics__label";
          l.textContent = (typeof it === "object" && it !== null) ? (it.label ?? it.l ?? "") : "";
          item.appendChild(v);
          item.appendChild(l);
          this.appendChild(item);
        });
      } else if (!items) {
        renderEmpty(this, "metrics");
      }
    }
    enhance() { wireStates(this); }
  }
  define("contour-metrics", ContourMetricsFull);

/**
 * Selection Group (R33-43): a cross-component selection coordinator. Holds the
 * current selection (`selected`, a comma-separated id list) and broadcasts it to
 * slotted `[data-selection]` children (as `data-selected`) and to the page (as
 * `contour:selection`). A child's `contour:select` is adopted and rebroadcast,
 * so a map, table, chart and KPI stay linked without a global store.
 */
class ContourSelectionGroup extends ContourBase {
    static get observed() { return ["selected", "mode"]; }
    static get properties() { return { selected: { attribute: "selected", controlled: true }, mode: { attribute: "mode" } }; }
    render() {
      this.classList.add("c-selection-group");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      const selected = (this.getAttribute("selected") || "").split(",").map((s) => s.trim()).filter(Boolean);
      for (const child of this.querySelectorAll("[data-selection]")) {
        child.setAttribute("data-selected", selected.includes(child.getAttribute("data-selection")) ? "true" : "false");
      }
    }
    enhance() {
      if (this._wiredSelGroup) return;
      this._wiredSelGroup = true;
      this.addEventListener("contour:select", (e) => {
        const detail = e.detail || {};
        const value = detail.value != null ? String(detail.value) : (detail.key != null ? String(detail.key) : "");
        // Reflect the adopted selection onto the children in place. Do NOT write
        // `selected` back to ourselves: it is an observed attribute, so the write
        // re-enters render (wc-contract). The page owns `selected`; we emit
        // `contour:selection` for it to round-trip.
        const selected = value ? [value] : [];
        for (const child of this.querySelectorAll("[data-selection]")) {
          child.setAttribute("data-selected", selected.includes(child.getAttribute("data-selection")) ? "true" : "false");
        }
        this.dispatchEvent(new CustomEvent("contour:selection", { bubbles: true, composed: true, detail: { value, mode: this.getAttribute("mode") || "single" } }));
      });
    }
  }
  define("contour-selection-group", ContourSelectionGroup);





/**
 * Legend: web component wrapper.
 * Attributes: `title`, `ramp`, `scale`, `items`, `method`, `norm`, `selectable`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `glyphs`, `thresholds`, `breaks`, `no-data-color`, `size`, `table`, `classification`, `audit`, `continuous`, `ends`, `caption`.
 */
class ContourLegend extends ContourBase {
    static get observed() { return ["title", "ramp", "scale", "items", "method", "norm", "selectable", "selected", "collapsible", "collapsed", "brownout", "brownout-level", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "glyphs", "thresholds", "breaks", "no-data-color", "no-data-label", "size", "table", "classification", "audit", "continuous", "ends", "caption", "graduated", "cache-key", "no-cache", "domain", "reverse"]; }
    static get properties() { return { title: { attribute: "title" }, ramp: { attribute: "ramp" }, scale: { attribute: "scale" }, items: { attribute: "items" }, method: { attribute: "method" }, norm: { attribute: "norm" }, selectable: { attribute: "selectable", type: Boolean }, selected: { attribute: "selected" }, collapsible: { attribute: "collapsible", type: Boolean }, collapsed: { attribute: "collapsed", type: Boolean }, src: { attribute: "src" }, graduated: { attribute: "graduated", type: Boolean }, domain: { attribute: "domain" }, reverse: { attribute: "reverse", type: Boolean } }; }
    render() {
      this.classList.add("c-legend");
      const graduated = this.hasAttribute("graduated");
      if (graduated) this.classList.add("c-legend--graduated");
      const continuous = this.hasAttribute("continuous");
      if (this.hasAttribute("selectable")) {
        // Host stays a named group; the inner .c-legend__items is the listbox (options must be its direct children for axe aria-required-children).
        this.setAttribute("role", "group");
        if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || labelText(this, "legend-items", "Legend items"));
      } else if (continuous) {
        this.setAttribute("role", "group");
      } else {
        this.setAttribute("role", "list");
      }
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "legend")) return;
// Selectable legends (BY-41): items become toggle buttons with aria-pressed; .c-legend--interactive rules apply.
      const selectable = this.hasAttribute("selectable");
      // R24-32: the sheet's `.c-legend--interactive` rules (hover, dim when
      // pressed=false) never applied because the host never carried the class.
      if (selectable) this.classList.add("c-legend--interactive");
      else this.classList.remove("c-legend--interactive");
      // Slotted content support: authored .c-legend__item children take
      // precedence over the JSON `items` attribute.
      const authoredLegendItems = Array.from(this.querySelectorAll(":scope > .c-legend__item"));
      let items = remoteData(this, "items");
      if (authoredLegendItems.length) {
        items = JSON.stringify(authoredLegendItems.map((el) => {
          const sw = el.querySelector(".c-legend__swatch");
          const lbl = el.querySelector(".c-legend__label") || el;
          return { label: lbl ? lbl.textContent.trim() : el.textContent.trim(), color: sw ? (sw.dataset && sw.dataset.color) || sw.style.background || undefined : undefined };
        }));
        authoredLegendItems.forEach((el) => el.remove());
      }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-legend__title", () => { const el = document.createElement("div"); el.className = "c-legend__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-legend__title");
        if (t) t.remove();
      }
      if (items) {
        try {
          const parsed = JSON.parse(items);
          const list = this.ensure(".c-legend__items", () => { const el = document.createElement("div"); el.className = "c-legend__items"; return el; });
          list.setAttribute("part", "items");
          if (this.hasAttribute("selectable")) {
            list.setAttribute("role", "listbox");
            list.setAttribute("aria-label", this.getAttribute("aria-label") || title || labelText(this, "legend-items", "Legend items"));
          } else {
            // Host already has role="list"; the inner container must stay generic.
            // Naming it would make it an accessible child that is not a listitem
            // (axe aria-required-children), so the name belongs on the host list.
            list.removeAttribute("role");
            list.removeAttribute("aria-label");
            if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", title || labelText(this, "legend-items", "Legend items"));
          }
          list.innerHTML = "";
          // U-23: controlled selected keys (JSON array or comma list) highlight
          // matching items via `is-selected` + aria-current.
          const selectedRaw = this.getAttribute("selected");
          let selectedSet = new Set();
          if (selectedRaw) {
            try { const p = JSON.parse(selectedRaw); selectedSet = new Set((Array.isArray(p) ? p : [selectedRaw]).map(String)); }
            catch (e) { selectedSet = new Set(selectedRaw.split(",").map((s) => s.trim()).filter(Boolean)); }
          }
          parsed.forEach((it) => {
            const label = typeof it === "string" ? it : (it.label || String(it));
            const key = typeof it === "string" ? it : (it.key || it.label || String(it));
            const item = document.createElement("div");
            item.className = "c-legend__item";
            item.setAttribute("tabindex", "-1");
            if (selectedSet.has(String(key))) { item.classList.add("is-selected"); item.setAttribute("aria-current", "true"); }
            item.setAttribute("part", "item");
            if (selectable) {
              item.setAttribute("role", "option");
// Restore pressed state from host's set so re-render doesn't reset items to pressed=true; set tracks UNPRESSED keys.
              const unpressed = this._legendUnpressed && this._legendUnpressed.has(key);
              item.setAttribute("aria-selected", unpressed ? "false" : "true");
              item.dataset.key = key;
            } else {
              item.setAttribute("role", "listitem");
              // aria-selected is not valid on role="listitem"; omit for non-selectable legends
            }
            const sw = document.createElement("span");
            sw.setAttribute("part", "swatch");
            // U-23: the swatch is decorative; the item's label is its name.
            sw.setAttribute("aria-hidden", "true");
            if (graduated) {
              sw.className = "c-legend__swatch c-legend__swatch--graduated";
              const gSize = it && it.size != null ? it.size : (it && it.value != null ? it.value : 1);
              const sizePx = Math.max(6, Math.min(24, parseFloat(gSize) * 4));
              sw.style.inlineSize = sizePx + "px";
              sw.style.blockSize = sizePx + "px";
            } else {
              sw.className = "c-legend__swatch";
            }
            if (it && it.color) { const safe = safeColor(it.color); if (safe) { sw.style.background = safe; sw.dataset.color = safe; } }
            item.appendChild(sw);
            // graduated break label
            if (graduated && (it && it.break != null)) {
              const bl = document.createElement("span");
              bl.className = "c-legend__break-label";
              bl.textContent = String(it.break);
              item.appendChild(bl);
            }
            // geometry glyph
             const glyphShape = (it && (it.shape || it.marker || it.glyph)) || this.getAttribute("glyphs");
             if (glyphShape) {
               // Glyph write-back (P11): contour applies the shape to the swatch itself (class + data-shape), no host rewrite needed.
               const shapeName = String(glyphShape).replace(/[^a-z0-9-]/gi, "");
               if (shapeName) { sw.classList.add("c-legend__swatch--" + shapeName); sw.dataset.shape = shapeName; }
               const g = document.createElement("span");
               g.className = "c-legend__glyph";
               g.setAttribute("part", "glyph");
               g.setAttribute("aria-hidden", "true");
               g.textContent = glyphShape === "circle" ? "●" : glyphShape === "square" ? "■" : glyphShape === "triangle" ? "▲" : glyphShape === "diamond" ? "◆" : glyphShape === "star" ? "★" : String(glyphShape);
               if (it && it.size != null) g.style.fontSize = (typeof it.size === "number" ? it.size + "px" : String(it.size));
               item.appendChild(g);
             }
            // threshold break marker
            if (it && it.break != null) {
              const b = document.createElement("span");
              b.className = "c-legend__break";
              b.textContent = String(it.break);
              item.appendChild(b);
            }
             const lbl = document.createElement("span");
// Bare item label addressable two ways: class for parser, data-label for toggle handler (glyph/break/caption never pollute identity).
             lbl.className = "c-legend__label";
             lbl.setAttribute("part", "label");
             lbl.textContent = label;
             lbl.title = label;
             item.dataset.label = label;
             item.appendChild(lbl);
             // caption (source-and-method line)
             const caption = (typeof it === "object" && it) ? (it.caption || it.note || "") : "";
             if (caption) {
               const cap = document.createElement("span");
               cap.className = "c-legend__caption";
               cap.textContent = caption;
               item.appendChild(cap);
             }
             // threshold mark: outline on swatches that begin at a threshold
             if (it && (it.threshold || it.break != null)) {
               sw.style.outline = "2px solid var(--color-border-strong)";
             }
            list.appendChild(item);
          });
          // U-23: collapsible contract — a toggle button controls the list; the
          // `collapsed` attribute is the controlled state, so the host owns it.
          if (this.hasAttribute("collapsible")) {
            if (!list.id) list.id = contourId("legend-items");
            const toggle = this.ensure(".c-legend__toggle", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-legend__toggle"; el.type = "button"; return el; });
            const collapsed = this._legendCollapsed != null ? this._legendCollapsed : this.hasAttribute("collapsed");
            toggle.textContent = collapsed ? labelText(this, "show-legend", "Show legend") : labelText(this, "hide-legend", "Hide legend");
            toggle.setAttribute("aria-expanded", String(!collapsed));
            toggle.setAttribute("aria-controls", list.id);
            list.hidden = collapsed;
            if (toggle.parentNode !== this) this.insertBefore(toggle, list);
          } else {
            const toggle = this.querySelector(".c-legend__toggle");
            if (toggle) toggle.remove();
            list.hidden = false;
          }
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        const list = this.querySelector(".c-legend__items");
        if (list) list.remove();
        const hasOther = this.getAttribute("title") || this.getAttribute("ramp") || this.getAttribute("scale") || this.getAttribute("method") || this.getAttribute("norm");
        if (!hasOther) {
          renderEmpty(this, "legend");
        }
      }
       // caption as option description (aria-describedby), not part of name
       const caption = this.getAttribute("caption");
       let captionEl = this.querySelector(".c-legend__caption");
       if (caption) {
         if (!captionEl) { captionEl = document.createElement("span"); captionEl.className = "c-legend__caption"; this.appendChild(captionEl); }
         captionEl.id = captionEl.id || contourId("legend-caption");
         captionEl.textContent = caption;
         captionEl.style.position = "absolute"; captionEl.style.width = "1px"; captionEl.style.height = "1px"; captionEl.style.overflow = "hidden"; captionEl.style.clip = "rect(0,0,0,0)";
       } else if (captionEl) {
         // The caption is going away, so an option that described itself with
         // it would point at nothing. Drop the id from every option first.
         const gone = captionEl.id;
         captionEl.remove();
         if (gone) this.querySelectorAll(".c-legend__item").forEach((o) => {
           const db = (o.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== gone);
           if (db.length) o.setAttribute("aria-describedby", db.join(" "));
           else o.removeAttribute("aria-describedby");
         });
       }
        // single tab stop: first option (selectable legends only). Non-selectable
        // legend items are not tab stops (R24-87).
        const _items = this.querySelector(".c-legend__items");
        if (_items) {
          const opts = Array.from(_items.querySelectorAll(".c-legend__item"));
          if (selectable) opts.forEach((o, i) => o.setAttribute("tabindex", i === 0 ? "0" : "-1"));
          else opts.forEach((o) => o.setAttribute("tabindex", "-1"));
          if (captionEl) opts.forEach((o) => o.setAttribute("aria-describedby", captionEl.id));
        }
       // no-data entry from palette / no-data-color
       const ndColor = this.getAttribute("no-data-color");
       const ndLabel = this.getAttribute("no-data-label") || "No data";
       if (ndColor) {
         let nd = this.querySelector(".c-legend__no-data");
         if (!nd) { nd = document.createElement("div"); nd.className = "c-legend__no-data"; this.appendChild(nd); }
         nd.setAttribute("part", "no-data");
         nd.setAttribute("aria-label", ndLabel);
         nd.textContent = ndLabel;
         const glyph = document.createElement("span");
         glyph.className = "glyph";
         glyph.style.background = safeColor(ndColor);
         glyph.dataset.color = ndColor;
         nd.prepend(glyph);
       } else {
         const nd = this.querySelector(".c-legend__no-data");
         if (nd) nd.remove();
       }
       // audit notice
       const audit = this.getAttribute("audit");
       if (audit) {
         const a = this.ensure(".c-legend__audit", () => { const el = document.createElement("div"); el.className = "c-legend__audit"; return el; });
         a.textContent = audit;
       } else {
         const a = this.querySelector(".c-legend__audit");
         if (a) a.remove();
       }
       // continuous variant: ramp with two ends labelled
       if (this.hasAttribute("continuous")) {
         const ends = this.getAttribute("ends");
         let parsedEnds = null;
         if (ends) { try { parsedEnds = JSON.parse(ends); } catch (e) { parsedEnds = ends.split(","); } }
         if (Array.isArray(parsedEnds) && parsedEnds.length >= 2) {
           const r = this.ensure(".c-legend__ramp", () => { const el = document.createElement("div"); el.className = "c-legend__ramp"; return el; });
           // labels
           let left = this.querySelector(".c-legend__ramp-label--start");
           if (!left) { left = document.createElement("span"); left.className = "c-legend__ramp-label c-legend__ramp-label--start"; r.appendChild(left); }
           left.textContent = parsedEnds[0];
           let right = this.querySelector(".c-legend__ramp-label--end");
           if (!right) { right = document.createElement("span"); right.className = "c-legend__ramp-label c-legend__ramp-label--end"; r.appendChild(right); }
           right.textContent = parsedEnds[parsedEnds.length - 1];
         }
       }
       // size variant: differently-sized glyphs
       const sizeAttr = this.getAttribute("size");
       if (sizeAttr) {
         const sc = this.ensure(".c-legend__size", () => { const el = document.createElement("div"); el.className = "c-legend__size"; return el; });
         sc.textContent = sizeAttr;
       } else {
         const sc = this.querySelector(".c-legend__size");
         if (sc) sc.remove();
       }
       // classification line
       const classification = this.getAttribute("classification");
       if (classification) {
         const c = this.ensure(".c-legend__classification", () => { const el = document.createElement("div"); el.className = "c-legend__classification"; return el; });
         c.textContent = classification;
       } else {
         const c = this.querySelector(".c-legend__classification");
         if (c) c.remove();
       }
       // R34-169: value domain + ramp direction. The domain names the mapped
       // range; `reverse` flips the ramp so a high-is-low scale reads correctly.
       const domain = this.getAttribute("domain");
       if (domain) {
         const d = this.ensure(".c-legend__domain", () => { const el = document.createElement("div"); el.className = "c-legend__domain"; return el; });
         const parts = domain.split(",");
         d.textContent = (labelText(this, "domain", "Domain") || "Domain") + ": " + parts.join(" – ");
       } else {
         const d = this.querySelector(".c-legend__domain");
         if (d) d.remove();
       }
       if (this.hasAttribute("reverse")) this.classList.add("c-legend--reverse");
       else this.classList.remove("c-legend--reverse");
       // data table (collapsible)
       const tableAttr = this.getAttribute("table");
       if (tableAttr) {
         let parsed = null;
         try { parsed = JSON.parse(tableAttr); } catch (e) { parsed = null; }
         if (Array.isArray(parsed)) {
           let det = this.querySelector(".c-legend__table-wrap");
           if (!det) { det = document.createElement("details"); det.className = "c-legend__table-wrap"; this.appendChild(det); }
           det.innerHTML = "";
           const sum = document.createElement("summary"); sum.textContent = labelText(this, "data-table", "Data table"); det.appendChild(sum);
           const tbl = document.createElement("table"); tbl.className = "c-legend__table";
           const tbody = document.createElement("tbody");
           parsed.forEach((row) => {
             const tr = document.createElement("tr");
             const cells = Array.isArray(row) ? row : [row.label ?? row.key ?? "", row.value ?? ""];
             cells.forEach((cell) => { const td = document.createElement("td"); td.textContent = cell; tr.appendChild(td); });
             tbody.appendChild(tr);
           });
           tbl.appendChild(tbody);
           det.appendChild(tbl);
         }
       } else {
         const det = this.querySelector(".c-legend__table-wrap");
         if (det) det.remove();
       }
       // size variant on glyphs
       if (items) {
         // apply size to glyphs already rendered? handled below via re-render not needed
       }
       const method = this.getAttribute("method");
      if (method) {
        const m = this.ensure(".c-legend__method", () => { const el = document.createElement("div"); el.className = "c-legend__method"; return el; });
        m.textContent = method;
      } else {
        const m = this.querySelector(".c-legend__method");
        if (m) m.remove();
      }
      const norm = this.getAttribute("norm");
      if (norm) {
        const n = this.ensure(".c-legend__norm", () => { const el = document.createElement("span"); el.className = "c-legend__norm"; return el; });
        n.textContent = norm;
      } else {
        const n = this.querySelector(".c-legend__norm");
        if (n) n.remove();
      }
       const ramp = this.getAttribute("ramp");
       if (ramp) {
         const r = this.ensure(".c-legend__ramp", () => { const el = document.createElement("div"); el.className = "c-legend__ramp"; return el; });
         // U-23: the ramp is a named scale, not an unlabelled div.
         r.setAttribute("role", "group");
         r.setAttribute("aria-label", this.getAttribute("aria-label") || this.getAttribute("title") || labelText(this, "legend-ramp", "Legend scale"));
         r.style.background = safeColor(ramp);
         // ramp routing: equal-width segments with break labels
         const breaksAttr = this.getAttribute("breaks");
         if (breaksAttr) {
           let breaks = null;
           try { breaks = JSON.parse(breaksAttr); } catch (e) { breaks = breaksAttr.split(",").map((s) => s.trim()); }
           if (Array.isArray(breaks)) {
             // remove old segments
             Array.from(r.querySelectorAll(".c-legend__ramp-segment")).forEach((n) => n.remove());
             breaks.forEach((b, i) => {
               const seg = document.createElement("span");
               seg.className = "c-legend__ramp-segment";
               seg.style.flex = "1";
               const lbl = document.createElement("span");
               lbl.className = "c-legend__ramp-break";
               lbl.textContent = String(b);
               seg.appendChild(lbl);
               r.appendChild(seg);
             });
           }
         }
       } else {
         const r = this.querySelector(".c-legend__ramp");
         if (r) r.remove();
       }
      const scale = this.getAttribute("scale");
      if (scale) {
        const sc = this.ensure(".c-legend__scale", () => { const el = document.createElement("div"); el.className = "c-legend__scale"; return el; });
        sc.textContent = scale;
      } else {
        const sc = this.querySelector(".c-legend__scale");
        if (sc) sc.remove();
      }
// Legend shed: chrome (ramp/scale/caption) at ≥2; items at ≥3 (hidden not removed — toggle state survives for crossfilter).
      const shedChrome = this.shed("chrome", 2);
      const shedItems = this.shed("items", 3);
      [".c-legend__ramp", ".c-legend__scale"].forEach((sel) => {
        const n = this.querySelector(sel);
        if (n) n.style.display = shedChrome ? "none" : "";
      });
      this.querySelectorAll(".c-legend__caption").forEach((n) => { n.style.display = shedChrome ? "none" : ""; });
      const legendList = this.querySelector(".c-legend__items");
      if (legendList) legendList.style.display = shedItems ? "none" : "";
    }
    enhance() {
      if (this._wiredLegend) return;
      this._wiredLegend = true;
      this.addEventListener("click", (e) => {
        // U-23: the collapsible toggle owns the `collapsed` attribute.
        const toggleBtn = e.target && e.target.closest ? e.target.closest(".c-legend__toggle") : null;
        if (toggleBtn && this.contains(toggleBtn)) {
          e.preventDefault();
          // U-23: toggle internal state and re-render. Writing the observed
          // `collapsed` attribute here would re-enter the render (wc-contract).
          const now = this._legendCollapsed != null ? this._legendCollapsed : this.hasAttribute("collapsed");
          this._legendCollapsed = !now;
          this.requestRender();
          return;
        }
// Read selectable PER-CLICK (not captured in enhance): handler uses current value if attribute added/removed later (LS-5 behavioral break).
        if (!this.hasAttribute("selectable")) return;
        const btn = e.target && e.target.closest ? e.target.closest(".c-legend__item") : null;
        if (!btn || !this.contains(btn)) return;
        const pressed = btn.getAttribute("aria-selected") !== "true";
        btn.setAttribute("aria-selected", String(pressed));
// Persist pressed state on host so re-render restores it; set tracks UNPRESSED keys (empty = all pressed).
        this._legendUnpressed = this._legendUnpressed || new Set();
        const toggleKey = btn.dataset.key || btn.textContent.trim();
        if (toggleKey) { if (pressed) this._legendUnpressed.delete(toggleKey); else this._legendUnpressed.add(toggleKey); }
        const items = Array.from(this.querySelectorAll(".c-legend__item"));
        const index = items.indexOf(btn);
// Event label is BARE item label (not whole textContent with glyph/break/caption); read from data-label or label span.
        const labelSpan = btn.querySelector(".c-legend__label");
        const bare = btn.dataset.label
          || (labelSpan ? labelSpan.textContent.trim() : btn.textContent.trim());
        this.dispatchEvent(new CustomEvent("contour:legend-toggle", {
          detail: { label: bare, key: btn.dataset.key || bare, pressed, index },
          bubbles: true,
          composed: true,
        }));
        this.dispatchEvent(new CustomEvent("contour:select", {
          detail: { label: bare, key: btn.dataset.key || bare, value: btn.dataset.key || bare },
          bubbles: true,
          composed: true,
        }));
      });
      // emit style-resolved once on enhance
      try {
        let parsed = null;
        try { parsed = JSON.parse(this.getAttribute("items") || "null"); } catch (e) { parsed = this.getAttribute("items"); }
        this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: this.getAttribute("items"), items: parsed }, bubbles: true, composed: true }));
      } catch (e) {}
      // break-change delegated
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList && t.classList.contains("c-legend__break-input")) {
          this.dispatchEvent(new CustomEvent("contour:break-change", { detail: { value: t.value }, bubbles: true, composed: true }));
        }
      });
// Keyboard nav (selectable only): read selectable PER-EVENT like click handler, so attribute changes after enhance() still govern nav.
      this.addEventListener("keydown", (e) => {
        if (!this.hasAttribute("selectable")) return;
        const items = Array.from(this.querySelectorAll(".c-legend__item"));
        if (!items.length) return;
        const active = document.activeElement;
        const idx = items.indexOf(active);
        if (e.key === "Escape") {
          // clear selection
          items.forEach((o) => o.setAttribute("aria-selected", "false"));
          this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true }));
          return;
        }
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          // type-ahead
          if (items.length > 7) {
            const start = idx >= 0 ? idx + 1 : 0;
            for (let i = 0; i < items.length; i++) {
              const ii = (start + i) % items.length;
              const txt = (items[ii].textContent || "").trim().toLowerCase();
              if (txt.startsWith(e.key.toLowerCase())) {
                e.preventDefault();
                items[ii].focus();
                items.forEach((o,j)=>o.setAttribute("tabindex", j===ii?"0":"-1"));
                break;
              }
            }
          }
          return;
        }
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (active && active.classList.contains("c-legend__item")) {
            active.click();
          }
          return;
        }
        navKey(e, items, {
          wrap: true,
          homeEnd: true,
          rtl: isRtl(this),
          onNavigate: (i) => items.forEach((o, j) => o.setAttribute("tabindex", j === i ? "0" : "-1")),
          onKey: () => {}
        });
      });
      // Cross-filter contract (R16-16): clear-all resets legend selection.
      this.addEventListener("contour:clear-all", () => {
        const items = Array.from(this.querySelectorAll(".c-legend__item"));
        let changed = false;
        items.forEach((o) => {
          if (o.getAttribute("role") === "option" && o.getAttribute("aria-selected") === "true") {
            o.setAttribute("aria-selected", "false");
            changed = true;
          }
        });
        if (changed) {
          this.dispatchEvent(new CustomEvent("contour:filter-change", { bubbles: true, composed: true, detail: { source: "legend", filter: { selection: null } } }));
        }
      });
    }
  }
define("contour-legend", ContourLegend);





/**
 * Measure: web component wrapper.
 * Attributes: `label`, `value`, `point`, `line`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourMeasure extends ContourBase {
    static get observed() { return ["label", "unit-label", "value", "point", "line", "unit", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, "unit-label": { attribute: "unit-label" }, value: { attribute: "value" }, point: { attribute: "point" }, line: { attribute: "line" }, unit: { attribute: "unit" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-measure");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "measure", "Measure"));
      wireStates(this);
      loadRemote(this, ["label", "value", "point", "line"]);
      if (renderStates(this, "measure")) return;
      const rLabel = remoteData(this, "label");
      const rValue = remoteData(this, "value");
      const rPoint = remoteData(this, "point");
      const rLine = remoteData(this, "line");
      if (!rLabel && !rValue && !rPoint && !rLine) {
        renderEmpty(this, "measure");
        return;
      }
      if (rLabel) {
        const l = this.ensure(".c-measure__label", () => { const el = document.createElement("span"); el.className = "c-measure__label"; return el; });
        l.textContent = rLabel;
        l.title = rLabel;
      } else {
        const l = this.querySelector(".c-measure__label");
        if (l) l.remove();
      }
      if (rValue) {
        const r = this.ensure(".c-measure__readout", () => { const el = document.createElement("span"); el.className = "c-measure__readout"; return el; });
        r.textContent = rValue;
      } else {
        const r = this.querySelector(".c-measure__readout");
        if (r) r.remove();
      }
      // unit selector
      let sel = this.querySelector(".c-measure__unit-select");
      if (!sel) { sel = document.createElement("select"); sel.className = "c-select c-measure__unit-select"; sel.setAttribute("data-contour-label", "true"); this.appendChild(sel); }
      // U-29: the unit select accepts an explicit accessible name.
      sel.setAttribute("aria-label", this.getAttribute("unit-label") || labelText(this, "unit", "Unit"));
      ["m","km","mi","ft"].forEach((u) => {
        if (!sel.querySelector('option[value="' + u + '"]')) { const o = document.createElement("option"); o.value = u; o.textContent = u; sel.appendChild(o); }
      });
      const curUnit = this._measureUnit !== undefined ? this._measureUnit : this.getAttribute("unit");
      if (curUnit && sel.querySelector('option[value="' + curUnit + '"]')) sel.value = curUnit;
      if (rPoint) {
        const p = this.ensure(".c-measure__point", () => { const el = document.createElement("span"); el.className = "c-measure__point"; return el; });
        p.textContent = rPoint;
      } else {
        const p = this.querySelector(".c-measure__point");
        if (p) p.remove();
      }
      if (!rLine) {
        const svg = this.querySelector("svg");
        if (svg) svg.remove();
        return;
      }
      if (rLine) {
        const ln = this.ensure(".c-measure__line", () => { const el = document.createElement("span"); el.className = "c-measure__line"; return el; });
        ln.style.inlineSize = rLine;
      } else {
        const ln = this.querySelector(".c-measure__line");
        if (ln) ln.remove();
      }
    }
    enhance() {
      if (this._wiredMeasure) return;
      this._wiredMeasure = true;
      this.addEventListener("change", (e) => {
        const sel = e.target && e.target.closest ? e.target.closest(".c-measure__unit-select") : null;
        if (sel && this.contains(sel)) {
// Hold choice in private field (not observed `unit` attr): writing observed attr re-enters render; select already shows value, render reads field.
          this._measureUnit = sel.value;
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { unit: sel.value } }));
        }
      });
    }
  }
define("contour-measure", ContourMeasure);
/**
 * Timeline: web component wrapper.
 * Attributes: `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourTimeline extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-timeline");
      // Native list semantics: an <ol> with <li> items, not a role="list" on a
      // <div> recreating the platform's list numbering and association.
      let list = this.querySelector(".c-timeline__list");
      if (!list) { list = document.createElement("ol"); list.className = "c-timeline__list"; list.setAttribute("aria-label", this.getAttribute("aria-label") || "Timeline"); this.appendChild(list); }
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "timeline")) return;
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-timeline__item"));
      const items = remoteData(this, "items");
      if (items && !authored.length) {
        Array.from(list.querySelectorAll(".c-timeline__item")).forEach((n) => n.remove());
        try {
          const parsed = JSON.parse(items);
          parsed.forEach((it, idx) => {
            const item = document.createElement("li");
            item.className = "c-timeline__item";
            item.setAttribute("tabindex", idx === 0 ? "0" : "-1");
            if (it.time) {
              const t = document.createElement("time");
              t.className = "c-timeline__time";
              t.setAttribute("datetime", String(it.time));
              t.textContent = it.time;
              item.appendChild(t);
            }
            if (it.title) {
              const ti = document.createElement("div");
              ti.className = "c-timeline__title";
              ti.textContent = it.title;
              item.appendChild(ti);
            }
            if (it.text) {
              const tx = document.createElement("div");
              tx.className = "c-timeline__text";
              tx.textContent = it.text;
              item.appendChild(tx);
            }
            list.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!authored.length) {
        renderEmpty(this, "timeline");
      }
     }
     enhance() {
       if (this._wiredTimeline) return;
       this._wiredTimeline = true;
       const items = Array.from(this.querySelectorAll(".c-timeline__item"));
       items.forEach((it, i) => it.setAttribute("tabindex", i === 0 ? "0" : "-1"));
       this.addEventListener("click", (e) => {
         const item = e.target && e.target.closest ? e.target.closest(".c-timeline__item") : null;
         if (!item || !this.contains(item)) return;
         const items = Array.from(this.querySelectorAll(".c-timeline__item"));
         const idx = items.indexOf(item);
         this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx } }));
       });
        this.addEventListener("keydown", (e) => {
          const items = Array.from(this.querySelectorAll(".c-timeline__item"));
          if (!items.length) return;
          navKey(e, items, { wrap: false, homeEnd: true, onNavigate: (i) => items.forEach((it, j) => it.setAttribute("tabindex", j === i ? "0" : "-1")), onKey: () => { if (e.key === "Enter" || e.key === " ") this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: items.indexOf(document.activeElement) } })); } });
        });
     }
  }
define("contour-timeline", ContourTimeline);
/**
 * Heatmap: web component wrapper.
 * Attributes: `cells`, `count`, `columns`, `values`, `legend`, `empty`,
 * `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 *
 * Cell geometry is arbitrary: `columns` sets the row width (rows = ceil(cells /
 * columns)); without it the grid is as square as possible. `cells`/`count`
 * defaults to the length of `values`, so a flat value list defines the shape.
 * Large data is bounded by a documented **cell budget of 200**: beyond it the
 * render is sampled to the first 200 cells and `contour:cap` reports
 * `{ series: 1, total, shown }` so a consumer knows the grid was truncated.
 */
class ContourHeatmap extends ContourBase {
    static get observed() { return ["cells", "count", "columns", "legend", "brownout", "brownout-level", "empty", "loading", "values", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "dir", "no-cache", "headers", "row-headers"]; }
    static get properties() { return { cells: { attribute: "cells" }, count: { attribute: "count" }, columns: { attribute: "columns" }, legend: { attribute: "legend" }, headers: { attribute: "headers" }, "row-headers": { attribute: "row-headers" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-heatmap");
      if (!this.hasAttribute("role")) this.setAttribute("role", "grid");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "heatmap", "Heatmap"));
      wireStates(this);
      loadRemote(this, "cells");
      if (renderStates(this, "heatmap")) return;
      // Slotted content support: authored .c-heatmap__cell children take
      // precedence over the generated grid.
      const authoredCells = Array.from(this.querySelectorAll(":scope > .c-heatmap__cell"));
      if (authoredCells.length) {
        const cols = Math.max(1, parseInt(this.getAttribute("columns") || "0", 10) || Math.ceil(Math.sqrt(authoredCells.length)));
        this.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
        this.style.inlineSize = "16rem";
        // Wrap authored cells in rows so gridcells have a required row parent
        let row = null;
        let col = 0;
        let rowIndex = 0;
        // U-36: generated rows and cells carry accessible names (row/column/
        // value); bare role="row"/"gridcell" with only data-title left every
        // one of them unnamed to the a11y_names gate.
        const newRow = () => { rowIndex++; row = document.createElement("div"); row.setAttribute("role", "row"); row.setAttribute("aria-label", "Row " + rowIndex); this.appendChild(row); col = 0; };
        newRow();
        authoredCells.forEach((cell) => {
          cell.setAttribute("role", "gridcell");
          if (!cell.hasAttribute("aria-label")) cell.setAttribute("aria-label", cell.getAttribute("data-title") || cell.textContent.trim() || ("Row " + rowIndex + ", column " + (col + 1)));
          row.appendChild(cell);
          col++;
          if (col === cols) newRow();
        });
      } else {
        Array.from(this.querySelectorAll(".c-heatmap__cell")).forEach((n) => n.remove());
        let values = [];
        try { values = JSON.parse(this.getAttribute("values") || "[]"); } catch (e) { values = []; }
        if (!Array.isArray(values)) values = [];
        const HEATMAP_CELL_CAP = 200;
        const declaredCount = parseInt(this.getAttribute("cells") || this.getAttribute("count") || "0", 10) || 0;
        const requested = declaredCount > 0 ? declaredCount : values.length;
        const count = Math.min(HEATMAP_CELL_CAP, Math.max(0, requested));
        const cols = count > 0 ? Math.max(1, parseInt(this.getAttribute("columns") || "0", 10) || Math.ceil(Math.sqrt(count))) : 1;
        this.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
        this.style.inlineSize = "16rem";
        if (requested > HEATMAP_CELL_CAP) this.dispatchEvent(new CustomEvent("contour:cap", { bubbles: true, composed: true, detail: { series: 1, total: requested, shown: HEATMAP_CELL_CAP } }));
        if (count > 0) {
// Value→colour (DC-2): cells were all `--color-surface-1` (white boxes); now normalised to --chart-seq-1..7 ramp via --c; non-numeric falls back to empty surface.
         const nums = values.map((v) => {
           const n = Number(v);
           return Number.isFinite(n) ? n : null;
         });
         const present = nums.filter((n) => n !== null);
         const dMin = present.length ? Math.min.apply(null, present) : 0;
         const dMax = present.length ? Math.max.apply(null, present) : 0;
         const dRange = dMax - dMin;
         const bandFor = (n) => {
           if (n === null) return 0;
           if (dRange <= 0) return 4; // every value equal: one mid band
           return Math.min(7, 1 + Math.floor(((n - dMin) / dRange) * 7));
         };
         // Header labels (P18): `headers` (JSON/comma column labels) renders a header row; `row-headers` labels each row.
         const parseLabels = (attr) => { if (!attr) return null; try { const v = JSON.parse(attr); return Array.isArray(v) ? v.map(String) : null; } catch (e) { return attr.split(",").map((x) => x.trim()); } };
         const colHeaders = parseLabels(this.getAttribute("headers"));
         const rowHeaders = parseLabels(this.getAttribute("row-headers"));
         if (colHeaders && colHeaders.length) {
           const hr = document.createElement("div"); hr.setAttribute("role", "row"); hr.className = "c-heatmap__header-row";
           if (rowHeaders) { const corner = document.createElement("div"); corner.setAttribute("role", "columnheader"); corner.className = "c-heatmap__header"; hr.appendChild(corner); }
           colHeaders.slice(0, cols).forEach((h) => { const c = document.createElement("div"); c.setAttribute("role", "columnheader"); c.className = "c-heatmap__header"; c.textContent = h; hr.appendChild(c); });
           this.appendChild(hr);
         }
         let row = null;
         let col = 0;
         let rowIndex = 0;
         const newRow = () => { rowIndex++; row = document.createElement("div"); row.setAttribute("role", "row"); row.setAttribute("aria-label", (rowHeaders && rowHeaders[rowIndex - 1]) || ("Row " + rowIndex)); this.appendChild(row); col = 0; if (rowHeaders && rowHeaders[rowIndex - 1]) { const rh = document.createElement("div"); rh.setAttribute("role", "rowheader"); rh.className = "c-heatmap__header"; rh.textContent = rowHeaders[rowIndex - 1]; row.appendChild(rh); } };
         newRow();
           for (let i = 0; i < count; i++) {
            const cell = document.createElement("div");
            cell.className = "c-heatmap__cell";
            cell.setAttribute("role", "gridcell");
            cell.setAttribute("aria-label", "Row " + rowIndex + ", column " + (col + 1) + (values[i] !== undefined ? ": " + values[i] : ""));
            cell.setAttribute("tabindex", i === 0 ? "0" : "-1");
            cell.dataset.index = String(i);
            const band = bandFor(nums[i]);
            if (band) {
              cell.style.setProperty("--c", "var(--chart-seq-" + band + ")");
              cell.dataset.band = String(band);
            }
            if (values[i] !== undefined) cell.setAttribute("data-title", String(values[i]));
            row.appendChild(cell);
            col++;
            if (col === cols && i < count - 1) newRow();
          }
// Tooltip shed ≥2; handlers re-query per event (no-op when absent); cells are marks (survive all levels).
          if (this.shed("tooltip", 2)) {
            const oldTip = this.querySelector(".c-heatmap__tooltip");
            if (oldTip) oldTip.remove();
          } else {
            const tip = this.ensure(".c-heatmap__tooltip", () => { const el = document.createElement("div"); el.className = "c-heatmap__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); el.id = contourId("heatmap-tip"); return el; });
            tip.setAttribute("hidden", "");
          }
       } else if (!authoredCells.length) {
         renderEmpty(this, "heatmap");
       }
      }
       // R25-03: the legend bar is chrome — shed at level ≥2.
       if (this.hasAttribute("legend") && !this.shed("legend", 2)) {
        const leg = this.ensure(".c-heatmap__legend", () => {
          const el = document.createElement("div");
          el.className = "c-heatmap__legend";
          const bar = document.createElement("div");
          bar.className = "c-heatmap__legend-bar";
          el.appendChild(bar);
          return el;
        });
      } else {
        const leg = this.querySelector(".c-heatmap__legend");
        if (leg) leg.remove();
      }
     }
    enhance() {
      if (this._wiredHeatmap) return;
      this._wiredHeatmap = true;
      const cells = () => Array.from(this.querySelectorAll(".c-heatmap__cell"));
// Tip rebuilt each render (base wipes generated); handlers re-query per event (rule 12) — captured node would detach after first re-render, tooltip dies silently.
      const showTip = (e) => {
        const tip = this.querySelector(".c-heatmap__tooltip");
        if (!tip) return;
        const cell = e.target && e.target.closest ? e.target.closest(".c-heatmap__cell") : null;
        if (!cell || !this.contains(cell)) { tip.setAttribute("hidden", ""); return; }
        const title = cell.getAttribute("data-title") || cell.getAttribute("title");
        if (title) tip.textContent = title;
        else tip.textContent = labelText(this, "cell", "Cell") + " " + (cell.dataset.index || "");
        const rect = this.getBoundingClientRect();
        const cr = cell.getBoundingClientRect();
        this.style.position = this.style.position || "relative";
// Logical positioning (BY-48): CSS uses --chart-tip-* tokens (like chart tooltip); block flips in RTL instead of pinning to physical left.
        tip.style.setProperty("--chart-tip-inline-start", (cr.left - rect.left + cr.width / 2) + "px");
        tip.style.setProperty("--chart-tip-block-start", (cr.top - rect.top) + "px");
        tip.removeAttribute("hidden");
      };
      const hideTip = () => {
        const tip = this.querySelector(".c-heatmap__tooltip");
        if (tip) tip.setAttribute("hidden", "");
      };
      this.addEventListener("mouseover", showTip);
      this.addEventListener("mouseout", (e) => {
        if (!e.relatedTarget || !this.contains(e.relatedTarget)) hideTip();
       });
       this.addEventListener("focusin", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-heatmap__cell") : null;
        if (cell && this.contains(cell)) {
          showTip({ target: cell });
          const tip = this.querySelector(".c-heatmap__tooltip");
          if (tip && tip.id) cell.setAttribute("aria-describedby", tip.id);
        }
      });
       this.addEventListener("focusout", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-heatmap__cell") : null;
        if (cell && this.contains(cell)) cell.removeAttribute("aria-describedby");
        if (!this.contains(e.relatedTarget)) hideTip();
       });
       this.addEventListener("keydown", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-heatmap__cell") : null;
        if (!cell || !this.contains(cell)) return;
        const list = cells();
        const idx = list.indexOf(cell);
        let next = -1;
        const rtl = (this.getAttribute("dir") || document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl";
        if (e.key === "ArrowRight") next = rtl ? Math.max(idx - 1, 0) : Math.min(idx + 1, list.length - 1);
        else if (e.key === "ArrowLeft") next = rtl ? Math.min(idx + 1, list.length - 1) : Math.max(idx - 1, 0);
        else if (e.key === "ArrowDown") next = Math.min(idx + Math.ceil(Math.sqrt(list.length)), list.length - 1);
        else if (e.key === "ArrowUp") next = Math.max(idx - Math.ceil(Math.sqrt(list.length)), 0);
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = list.length - 1;
        else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: 1, index: idx } }));
          return;
        }
        if (next >= 0 && next !== idx) {
          e.preventDefault();
          list.forEach((c, i) => c.setAttribute("tabindex", i === next ? "0" : "-1"));
          try { list[next].focus(); } catch (e) {}
        }
      });
      this.addEventListener("click", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-heatmap__cell") : null;
        if (!cell || !this.contains(cell)) return;
        const idx = cells().indexOf(cell);
        if (idx >= 0) this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: 1, index: idx } }));
      });
    }
  }
define("contour-heatmap", ContourHeatmap);
/**
 * Compare: web component wrapper.
 * Attributes: `no`, `text`, `yes`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourCompare extends ContourBase {
    static get observed() { return ["no", "text", "yes", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { no: { attribute: "no" }, text: { attribute: "text" }, yes: { attribute: "yes" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-compare");
      this.setAttribute("role", "group");
      // R24-36: avoid clobbering author-provided aria-label; track auto-set value
      const name = "Comparison";
      const currentAria = this.getAttribute("aria-label");
      if (currentAria === null || currentAria === this._lastAutoAria) {
        this.setAttribute("aria-label", name);
        this._lastAutoAria = name;
      }

      wireStates(this);
      loadRemote(this, ["no", "text", "yes"]);
      if (renderStates(this, "compare")) return;
      const rYes = remoteData(this, "yes") || (this._remoteData && this._remoteData.yes);
      const rNo = remoteData(this, "no") || (this._remoteData && this._remoteData.no);
      const rText = remoteData(this, "text") || (this._remoteData && this._remoteData.text);
      Array.from(this.querySelectorAll(".c-compare__yes, .c-compare__no, .c-compare__text")).forEach((n) => n.remove());
      if (rYes) {
        const y = document.createElement("span");
        y.className = "c-compare__yes";
        setHTML(y, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>');
        this.appendChild(y);
      }
      if (rNo) {
        const n = document.createElement("div");
        n.className = "c-compare__no";
        n.textContent = rNo;
        this.appendChild(n);
      }
      if (rText) {
        const t = document.createElement("p");
        t.className = "c-compare__text";
        t.textContent = rText;
        this.appendChild(t);
      }
      if (!rYes && !rNo && !rText) {
        renderEmpty(this, "compare");
      }
    }
  }
define("contour-compare", ContourCompare);
/**
 * Sparkline: web component wrapper.
 * Attributes: `points`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourSparkline extends ContourBase {
    static get observed() { return ["points", "label", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { points: { attribute: "points" }, label: { attribute: "label" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-sparkline");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      // Label door (gap 5): `label` is the aria-label source when no explicit aria-label is authored.
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "sparkline", "Sparkline"));
      wireStates(this);
      loadRemote(this, "points");
      if (renderStates(this, "sparkline")) return;
      const points = remoteData(this, "points");
      if (points) {
        try {
          const parsed = JSON.parse(points);
          // R24-26: filter to finite numbers so NaN/Infinity don't produce
          // off-canvas coordinates.
          const vals = Array.isArray(parsed) ? parsed.filter(Number.isFinite) : [];
          if (vals.length === 0) throw new Error("empty");
          Array.from(this.querySelectorAll(".c-sparkline__dot, .c-sparkline__line, .c-sparkline__area")).forEach((n) => n.remove());
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("class", "c-sparkline__line");
          svg.setAttribute("viewBox", "0 0 100 30");
          svg.setAttribute("preserveAspectRatio", "none");
          svg.style.inlineSize = "100%";
          svg.style.blockSize = "100%";
          svg.setAttribute("width", "100%");
          svg.setAttribute("height", "100%");
          svg.setAttribute("title", this.getAttribute("aria-label") || "Sparkline");
          // R24-26: domain auto-scaling. Find min/max of the data and scale
          // to 0-30 so values outside 0-1 don't go off-canvas.
           const dMin = Math.min(...vals);
           const dMax = Math.max(...vals);
           const dRange = dMax - dMin || 1;
           const scale = (v) => 30 - ((v - dMin) / dRange) * 30;
           // R31-52: the hover dot must use the SAME min/max mapping as the
           // line. It used `30 - val*30` (raw value), so a mid hover on
           // [100,200,300,400] placed the dot at cy -8970, far off-canvas.
           this._sparkScale = { min: dMin, range: dRange };
          const n = vals.length;
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", vals.map((p, i) => (i === 0 ? "M" : "L") + " " + (n === 1 ? 50 : i * 100 / (n - 1)) + " " + scale(p)).join(" "));
           svg.appendChild(path);
           // R24-26: dot visibility via class, not hidden attribute.
           const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
           dot.setAttribute("class", "c-sparkline__dot");
           dot.setAttribute("r", "2");
           dot.setAttribute("cx", "0");
           dot.setAttribute("cy", "15");
           svg.appendChild(dot);
           this.appendChild(svg);
            this._sparkPoints = parsed;
            const tip = this.ensure(".c-sparkline__tooltip", () => { const el = document.createElement("div"); el.className = "c-sparkline__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); el.id = contourId("sparkline-tip"); return el; });
            tip.setAttribute("hidden", "");
        } catch (e) {
           Array.from(this.querySelectorAll("svg")).forEach((n) => n.remove());
           renderEmpty(this, "sparkline");
        }
      } else {
        renderEmpty(this, "sparkline");
      }
    }
    enhance() {
      if (this._wiredSparkline) return;
      this._wiredSparkline = true;
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
// SVG/dot/tip rebuilt every render (base wipes generated children); handlers re-query per event (rule 12) — captured node detaches on first attr change.
      const showTip = (e) => {
        const svg = this.querySelector("svg");
        const tip = this.querySelector(".c-sparkline__tooltip");
        const dot = this.querySelector(".c-sparkline__dot");
        if (!tip || !svg) return;
        const rect = svg.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const pct = Math.max(0, Math.min(1, x / rect.width));
        const pts = this._sparkPoints || [];
        if (pts.length === 0) return;
        const idx = Math.round(pct * (pts.length - 1));
        const val = pts[idx];
        const cx = pts.length === 1 ? 50 : (idx * 100 / (pts.length - 1));
        // R31-52: map through the line's own domain, not the raw value.
        const sc = this._sparkScale || { min: Math.min(...pts), range: (Math.max(...pts) - Math.min(...pts)) || 1 };
        const cy = 30 - ((val - sc.min) / sc.range) * 30;
        if (dot) {
          dot.setAttribute("cx", String(cx));
          dot.setAttribute("cy", String(cy));
          dot.removeAttribute("hidden");
        }
        tip.textContent = String(val);
        const tipX = (cx / 100) * rect.width;
// Logical positioning (BY-48): same --chart-tip-* token contract as heatmap/chart; tip stays inside block in RTL.
        tip.style.setProperty("--chart-tip-inline-start", tipX + "px");
        tip.style.setProperty("--chart-tip-block-start", "0px");
        tip.removeAttribute("hidden");
      };
      const hideTip = () => {
        const tip = this.querySelector(".c-sparkline__tooltip");
        const dot = this.querySelector(".c-sparkline__dot");
        if (tip) tip.setAttribute("hidden", "");
        if (dot) dot.setAttribute("hidden", "");
      };
      this.addEventListener("mousemove", showTip);
       this.addEventListener("mouseleave", hideTip);
       // Keyboard path (BY-39): the host carries tabindex; a focused sparkline
      // shows its last value, which is the point a keyboard reader can reach.
      this.addEventListener("focusin", () => {
        const pts = this._sparkPoints || [];
        if (!pts.length) return;
        const svg = this.querySelector("svg");
        if (!svg) return;
        const r = svg.getBoundingClientRect();
        showTip({ clientX: r.left + r.width - 1 });
        const tip = this.querySelector(".c-sparkline__tooltip");
        if (tip && tip.id) this.setAttribute("aria-describedby", tip.id);
      });
      this.addEventListener("focusout", () => {
        this.removeAttribute("aria-describedby");
        hideTip();
      });
       this.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { series: 1 } }));
        }
      });
    }
  }
define("contour-sparkline", ContourSparkline);
/**
 * Chart Grid: web component wrapper.
 * Attributes: `title`, `series`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`.
 */
class ContourChartGrid extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["title", "series", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache", "layout"]; }
    static get properties() { return { title: { attribute: "title" }, series: { attribute: "series" }, layout: { attribute: "layout" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-chart-grid");
      // Sparkline-grid layout (P18): layout="sparkline-grid" switches to auto-fill minmax cells (the ls-sparkline-grid shape).
      this.classList.toggle("c-chart-grid--sparkline-grid", this.getAttribute("layout") === "sparkline-grid");
      this.setAttribute("role", "group");
      // R24-36: avoid clobbering author-provided aria-label; track auto-set value
      const name = "Chart grid";
      const currentAria = this.getAttribute("aria-label");
      if (currentAria === null || currentAria === this._lastAutoAria) {
        this.setAttribute("aria-label", name);
        this._lastAutoAria = name;
      }
      wireStates(this);
      loadRemote(this, "series");
      if (renderStates(this, "chart-grid")) return;
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-chart-grid__title", () => { const el = document.createElement("div"); el.className = "c-chart-grid__title"; return el; });
        t.textContent = title;
      }
      const series = remoteData(this, "series");
      // R31-54: the element read `series` and drew only a title — a grid with
      // no cells. Render one mini-sparkline cell per series so the data is
      // actually shown. Accepts [{label,values}] or [[…],[…]].
      let parsedSeries = [];
      if (series) { try { const p = JSON.parse(series); if (Array.isArray(p)) parsedSeries = p; } catch (e) { /* keep empty */ } }
      Array.from(this.querySelectorAll(".c-chart-grid__cell")).forEach((n) => n.remove());
      parsedSeries.forEach((s, i) => {
        const values = Array.isArray(s) ? s : (s && Array.isArray(s.values) ? s.values : []);
        const label = (!Array.isArray(s) && s && s.label) ? s.label : labelText(this, "series", "Series") + " " + (i + 1);
        const nums = values.map(Number).filter(Number.isFinite);
        const cell = document.createElement("div");
        cell.className = "c-chart-grid__cell";
        const lbl = document.createElement("span");
        lbl.className = "c-chart-grid__label";
        lbl.textContent = label;
        cell.appendChild(lbl);
        if (nums.length > 1) {
          const lo = Math.min(...nums), hi = Math.max(...nums), range = (hi - lo) || 1;
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("class", "c-chart-grid__spark");
          svg.setAttribute("viewBox", "0 0 100 30");
          svg.setAttribute("preserveAspectRatio", "none");
          svg.setAttribute("aria-hidden", "true");
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", nums.map((v, idx) => (idx === 0 ? "M" : "L") + " " + (idx * 100 / (nums.length - 1)) + " " + (30 - ((v - lo) / range) * 30)).join(" "));
          path.style.stroke = "var(--chart-" + ((i % 8) + 1) + ")";
          path.style.fill = "none";
          path.style.strokeWidth = "2";
          svg.appendChild(path);
          cell.appendChild(svg);
        }
        this.appendChild(cell);
      });
      if (!parsedSeries.length && !title) renderEmpty(this, "chart-grid");
    }
  }
  define("contour-chart-grid", ContourChartGrid);
/**
 * Contour Plot: web component wrapper.
 * Attributes: `values` (row-major 2D field), `levels`, `label`, `empty`.
 *
 * Mark contract (R25-10, decision D4): each isoline is a focusable, named
 * mark (role=button, roving tabindex, arrows/Home/End via navKey). Click or
 * Enter/Space emits `contour:select {level, value, index}` — level is the
 * 1-based isoline ordinal, value the iso-level the path was drawn at. The
 * host is role=group (author-set role wins); handlers are host-delegated so
 * ResizeObserver redraws cannot strand them. NOTE: `level` needs adding to
 * the CONTOUR_EVENTS contour:select payload union (core.mjs) — outside this
 * pass's write scope; tracked in the agent report.
 */
class ContourContourPlot extends ContourBase {
    static get observed() { return ["values", "levels", "label", "empty"]; }
    static get properties() { return { values: { attribute: "values" }, levels: { attribute: "levels" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-contour-plot");
// Isolines are focusable selection targets; role=img forbids this — named group exposes them (author role wins).
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      const label = this.getAttribute("label");
      if (label || !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label || "Contour plot");
      const valuesAttr = this.getAttribute("values");
      const levelsAttr = this.getAttribute("levels");
      let grid = null;
      if (valuesAttr) { try { grid = JSON.parse(valuesAttr); } catch (e) { grid = null; } }
      let levels = [0.3, 0.5, 0.7];
      if (levelsAttr) { try { const l = JSON.parse(levelsAttr); if (Array.isArray(l) && l.length) levels = l; } catch (e) { /* keep defaults */ } }

      let svg = this.querySelector("svg");
      if (!svg) {
        svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "c-contour-plot__svg");
        this.appendChild(svg);
      }
      // R25-10: the paths inside are named, focusable marks — the svg must
      // not hide them from the accessibility tree (also on a reused svg).
      svg.removeAttribute("aria-hidden");
      // Clear previous contours so a re-render cannot stack a second set.
      Array.from(svg.querySelectorAll(".c-contour-plot__contour")).forEach((n) => n.remove());

      // R24-24: degenerate grid (empty or malformed) → empty branch, not a blank SVG.
      if (!Array.isArray(grid) || grid.length === 0 || !Array.isArray(grid[0]) || grid[0].length === 0) {
        const empty = document.createElement("div");
        empty.className = "c-contour-plot__empty";
        empty.textContent = this.getAttribute("empty") || stateLabel(this, "contour");
        this.appendChild(empty);
        return;
      }
      if (Array.isArray(grid) && grid.length > 1 && Array.isArray(grid[0]) && grid[0].length > 1) {
        const draw = () => {
          const w = this.clientWidth || 300;
          const h = this.clientHeight || 300;
          svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
          svg.querySelectorAll(".c-contour-plot__contour").forEach((n) => n.remove());
// Regenerated paths are named focusable marks; identity on data-level/data-value so HOST-DELEGATED handlers survive ResizeObserver redraw (rule 12).
          let drawn = 0;
          contourPaths(grid, levels, w, h).forEach((line, li) => {
            if (!line.d) return;
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", line.d);
            path.setAttribute("class", "c-contour-plot__contour" + (li > 0 ? " c-contour-plot__contour--level-" + (li + 1) : ""));
            path.setAttribute("tabindex", drawn === 0 ? "0" : "-1");
            path.setAttribute("role", "button");
            path.setAttribute("aria-label", labelText(this, "level", "Level") + " " + (li + 1) + ": " + line.level);
            path.dataset.level = String(li + 1);
            path.dataset.value = String(line.level);
            drawn += 1;
            svg.appendChild(path);
          });
        };
        draw();
        // Re-render on resize so pixel-space paths track the container.
        if (typeof ResizeObserver !== "undefined" && !this._contourResize) {
          this._contourResize = new ResizeObserver(() => draw());
          this._contourResize.observe(this);
          onDispose(this, () => { this._contourResize.disconnect(); this._contourResize = null; });
        }
      } else if (!Array.isArray(grid)) {
        const empty = document.createElement("div");
        empty.className = "c-contour-plot__empty";
        empty.textContent = this.getAttribute("empty") || "No field";
        this.appendChild(empty);
      }
    }
    enhance() {
// Mark contract (D4): host-delegated like wireMapItems so ResizeObserver redraw (regenerates paths) can't strand listeners.
      if (this._wiredContourPlot) return;
      this._wiredContourPlot = true;
      const paths = () => Array.from(this.querySelectorAll(".c-contour-plot__contour"));
      const activate = (path) => {
        const all = paths();
        const index = all.indexOf(path);
        if (index < 0) return;
        const level = Number(path.dataset.level);
        const value = Number(path.dataset.value);
        this.dispatchEvent(new CustomEvent("contour:select", {
          bubbles: true,
          composed: true,
          detail: { level, value, index },
        }));
      };
      this.addEventListener("click", (e) => {
        const path = e.target && e.target.closest ? e.target.closest(".c-contour-plot__contour") : null;
        if (path && this.contains(path)) activate(path);
      });
      this.addEventListener("keydown", (e) => {
        const path = e.target && e.target.closest ? e.target.closest(".c-contour-plot__contour") : null;
        if (!path || !this.contains(path)) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate(path);
        } else {
          const all = paths();
          navKey(e, all, { wrap: false, homeEnd: true, rtl: isRtl(this), onNavigate: (i) => all.forEach((c, j) => c.setAttribute("tabindex", j === i ? "0" : "-1")) });
        }
      });
    }
  }
define("contour-contour-plot", ContourContourPlot);





/**
 * Error Boundary: web component wrapper.
 * Attributes: `fallback`, `error`.
 */
class ContourErrorBoundary extends ContourBase {
    static get observed() { return ["fallback", "error"]; }
    static get properties() { return { fallback: { attribute: "fallback" }, error: { attribute: "error" } }; }
    render() {
      this.classList.add("c-error-boundary");
// Author's role/live-region outranks boundary defaults; overwriting silently changed host semantics (F-RO18).
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-live")) this.setAttribute("aria-live", "polite");
      const err = this.getAttribute("error");
      if (err) {
        this.dataset.state = "error";
// Hide authored children, show fallback. `display: none` restored from prior value, not `""` (UA default turns span/tr into block, F-RO17).
        Array.from(this.children).forEach((c) => {
          if (c.hasAttribute("data-fallback")) return;
          if (c.dataset.contourDisplay === undefined) {
            c.dataset.contourDisplay = c.style.display;
          }
          c.style.display = "none";
        });
        let fb = this.querySelector("[data-fallback]");
        if (!fb) {
          fb = document.createElement("div");
          fb.className = "c-error-boundary__fallback";
          fb.dataset.fallback = "";
          fb.dataset.contourGenerated = "1";
          fb.textContent = this.getAttribute("fallback") || "Something went wrong.";
          this.appendChild(fb);
        } else {
          if (fb.style.display === "none") fb.style.display = "";
          if (fb.dataset.contourGenerated === "1" || this.hasAttribute("fallback")) {
            fb.textContent = this.getAttribute("fallback") || fb.textContent || "Something went wrong.";
          }
        }
      } else {
        this.dataset.state = "ready";
        Array.from(this.children).forEach((c) => {
          if (c.hasAttribute("data-fallback")) {
            if (c.dataset.contourGenerated === "1") c.remove();
            else c.style.display = "none";
            return;
          }
          if (c.dataset.contourDisplay !== undefined) {
            c.style.display = c.dataset.contourDisplay;
            delete c.dataset.contourDisplay;
          } else if (c.style.display === "none") {
            c.style.display = "";
          }
        });
      }
    }
    enhance() {
      if (this._wiredErrorBoundary) return;
      this._wiredErrorBoundary = true;
      // Catch errors thrown by descendants during render/event handling.
      this.addEventListener("error", (e) => {
        e.stopPropagation();
        const msg = (e && e.error && e.error.message) ? e.error.message : (e && e.message) ? e.message : "Unknown error";
        const src = e && e.target && (e.target.src || e.target.href) ? (e.target.src || e.target.href) : undefined;
        this.setAttribute("error", msg);
        this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: src ? { message: msg, src } : { message: msg } }));
      }, true);
    }
  }
  define("contour-error-boundary", ContourErrorBoundary);

class ContourDataExport extends ContourBase {
    static get observed() { return ["data", "format", "filename", "label", "scope", "crs", "provenance", "selected"]; }
    static get properties() { return { data: { attribute: "data" }, format: { attribute: "format" }, filename: { attribute: "filename" }, label: { attribute: "label" }, scope: { attribute: "scope" }, crs: { attribute: "crs" }, provenance: { attribute: "provenance" }, selected: { attribute: "selected" } }; }
// R34-164: export intent. `scope` narrows the `data` array to the rows a
// consumer means to export — visible / filtered / selected / all (default).
// `selected` is a JSON array of row keys (or rows carrying `selected: true`);
// `visible`/`filtered` read a per-row flag so a host that already computed the
// view can hand the full array and let the export honour the scope.
  scopeRows(rows, scope) {
    if (scope === "selected") {
      let keys = null;
      const sel = this.getAttribute("selected");
      if (sel) { try { const a = JSON.parse(sel); if (Array.isArray(a)) keys = new Set(a.map((k) => String(k))); } catch (e) { warnBadJson(this, "selected", e); } }
      return rows.filter((r) => (keys ? keys.has(String(r && (r.key ?? r.id ?? ""))) : !!(r && r.selected)));
    }
    if (scope === "visible") return rows.filter((r) => r && r.visible !== false);
    if (scope === "filtered") return rows.filter((r) => r && r.filtered !== true);
    return rows;
  }
    render() {
      this.classList.add("c-data-export");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "data-export", "Data export"));
      const rawFmt = (this.getAttribute("format") || "json").toLowerCase();
      const fmt = (rawFmt === "csv" || rawFmt === "json") ? rawFmt : "json";
      const btn = this.ensure(".c-data-export__btn", () => {
        const b = document.createElement("button");
// `c-btn` carries control contract (press language, focus ring, disabled) — hand-rolled rule couldn't keep in step (F-CSS21).
        b.className = "c-btn c-data-export__btn";
        b.type = "button";
        return b;
      });
      // R31-145: a primary action keeps its text and gains an icon (icon+text).
      setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-download" /></svg>');
      btn.appendChild(document.createTextNode(" " + (this.getAttribute("label") || (labelText(this, "export", "Export") + " " + fmt.toUpperCase()))));
      if (btn.parentNode !== this) this.appendChild(btn);
    }
    enhance() {
      if (this._wiredDataExport) return;
      this._wiredDataExport = true;
      const csvCell = (v) => {
        let s = v == null ? "" : String(v);
        // R31-49: neutralize spreadsheet formula injection (CSV injection). A
        // cell beginning with = + - @ (or a leading tab/CR) is executed as a
        // formula by Excel/Sheets; prefix a single quote so it stays text.
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-data-export__btn") : null;
        if (!btn || !this.contains(btn)) return;
        const rawFmt = (this.getAttribute("format") || "json").toLowerCase();
        const fmt = (rawFmt === "csv" || rawFmt === "json") ? rawFmt : (console.warn("[contour-data-export] unsupported format:", rawFmt), "json");
        const scope = (this.getAttribute("scope") || "all").toLowerCase();
        const raw = this.getAttribute("data") || "[]";
        let allRows = [];
        let parsed = false;
        try { const a = JSON.parse(raw); if (Array.isArray(a)) { allRows = a; parsed = true; } } catch (err) { warnBadJson(this, "data", err); }
        const rows = this.scopeRows(allRows, scope);
        const count = rows.length;
        const total = allRows.length;
        let text = raw;
        if (parsed && (scope !== "all" || fmt === "csv")) {
          if (fmt === "csv") {
            if (rows.length === 0) {
              text = "";
            } else {
              const keys = Object.keys(rows[0]);
              text = [keys.map(csvCell).join(",")].concat(rows.map((r) => keys.map((k) => csvCell(r[k])).join(","))).join("\r\n");
            }
          } else {
            text = JSON.stringify(rows);
          }
        }
        // R31-49: prepend a UTF-8 BOM to CSV so Excel/Sheets read non-ASCII
        // correctly; revoke the object URL asynchronously so the download has
        // actually started before the blob is released (a sync revoke can cancel
        // it in some engines).
        const blob = new Blob([fmt === "csv" ? "\uFEFF" + text : text], { type: fmt === "csv" ? "text/csv" : "application/json" });
        const url = URL.createObjectURL(blob);
        const filename = this.getAttribute("filename") || ("export." + fmt);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 0);
        // R34-164: file metadata + intent so a host can report what was written
        // (scope, count/total for progress, resolved filename, CRS/provenance).
        const detail = { format: fmt, scope, count, total, filename };
        const crs = this.getAttribute("crs");
        if (crs) detail.crs = crs;
        const provenance = this.getAttribute("provenance");
        if (provenance) detail.provenance = provenance;
        this.dispatchEvent(new CustomEvent("contour:export", { bubbles: true, composed: true, detail }));
      });
    }
  }
  define("contour-data-export", ContourDataExport);

// Query builder: field/operator/value rows with AND/OR connectors, remove button per row, Add rule button; renders from `query` JSON, emits contour:change.
/**
 * Read a rule's value from its type-aware editor (R34-165): a range is two
 * inputs joined "low,high", a null checkbox is the string "null", everything
 * else is the single control's value.
 */
function readRuleValue(row) {
  const low = row.querySelector('.c-query-builder__value[data-part="low"]');
  const high = row.querySelector('.c-query-builder__value[data-part="high"]');
  if (low || high) return [low ? low.value : "", high ? high.value : ""].join(",");
  const nullBox = row.querySelector(".c-query-builder__null");
  if (nullBox) return nullBox.checked ? "null" : "";
  return row.querySelector(".c-query-builder__value")?.value || "";
}
/**
 * Query builder: a controlled rule editor. Emits `contour:change` with
 * `{ query, draft }`.
 *
 * Contract (U-13) — all three inputs are JSON **attribute strings**:
 * - `fields`: an array of column definitions. Each item is a string, or an
 *   object `{ value?, key?, label?, name?, type?, options? }`. `type` is one of
 *   `text | number | date | enum | null | range` and selects the value editor;
 *   `enum` requires `options` (array of strings or `{ value, label }`). A map
 *   object (`{ "<key>": <meta> }`) is also accepted and normalised to the array
 *   form. A non-array, non-map value degrades to an empty field list rather than
 *   throwing (which used to surface as "Component failed to render").
 * - `query`: an array of rule objects `{ id?, field, op, value, connector?,
 *   group?, not? }` (`op` ∈ `= != > < contains`; `connector` ∈ `AND OR` on every
 *   rule after the first; `group` groups consecutive rules; `not` negates). An
 *   object with a `rules` array is also accepted.
 * - `draft`: boolean. While present, edits are held locally and announced with
 *   `draft:true`; removing it (or `commitDraft()`) finalises the draft into
 *   `query` and announces `draft:false`.
 */
class ContourQueryBuilder extends ContourBase {
  static get observed() { return ["query", "fields", "draft"]; }
  static get properties() { return { query: { attribute: "query" }, fields: { attribute: "fields" }, draft: { attribute: "draft", type: Boolean } }; }
// Single reader for whole component: add/remove/move/group-edit all need same DOM→query projection; three copies had drifted (connector never read, AND/OR edits silently dropped).
  readRules() {
    const rows = [];
    const nodes = Array.from(this.querySelectorAll(".c-query-builder__row"));
// One connector per gap (connector i-1 joins row i-1 to row i); siblings of rows/groups, lookup by position not parentage.
    const conns = Array.from(this.querySelectorAll(".c-query-builder__connector__op"));
    nodes.forEach((r, i) => {
      const rule = {
// R34-165: stable identity. A rule keeps its `id` across structural edits so a
// consumer's optimistic write targets the same rule, not the row that slid into
// its index.
        id: r.dataset.ruleId || ("r" + i),
        field: r.querySelector(".c-query-builder__field")?.value || "",
        op: r.querySelector(".c-query-builder__op")?.value || "=",
        value: readRuleValue(r),
      };
      if (i > 0 && conns[i - 1]) rule.connector = conns[i - 1].value || "AND";
      const g = r.closest(".c-query-builder__group");
      if (g) rule.group = g._groupName || "";
      // R34-165: NOT is a per-rule negation, a shape+word toggle (never colour).
      if (r.querySelector(".c-query-builder__not")?.getAttribute("aria-pressed") === "true") rule.not = true;
      rows.push(rule);
    });
    return rows;
  }
// Connectors belong to GAP between rules, not to a rule. Structural edit changes which rule sits on each side of gap, so connector re-applied by position after: carrying on rule made AND/OR travel with moved rule, left stray on first row.
  static reindexConnectors(rows, conns) {
    rows.forEach((r, i) => {
      if (i > 0 && conns && conns[i]) r.connector = conns[i];
      else delete r.connector;
    });
    return rows;
  }
// `query` write-back normally rebuilds rows; wrong during field edit: `change` fires on blur/select, rebuild destroys control (focus falls to body, WC5-76). Write allowed with re-render suppressed.
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "query" && this._suppressQueryRender) return;
    super.attributeChangedCallback(name, oldValue, newValue);
    // R34-165: removing `draft` finalizes the held draft into `query`.
    if (name === "draft" && oldValue != null && newValue == null && this._draftRows) {
      this.commitDraft();
    }
  }
  // Write the model back and say so.
  commit(rows, rerender = true) {
    // R34-165: draft/commit. In draft mode edits are held locally and announced
    // with draft:true; the author's `query` attribute is untouched until the
    // draft is committed (attribute removed or commitDraft() called).
    const draft = this.hasAttribute("draft");
    if (draft) {
      this._draftRows = rows;
    } else if (rerender) {
      this.setAttribute("query", JSON.stringify(rows));
    } else {
      this._suppressQueryRender = true;
      try { this.setAttribute("query", JSON.stringify(rows)); }
      finally { this._suppressQueryRender = false; }
    }
    this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { query: rows, draft } }));
  }
  // Finalize a draft: write it to `query` and announce draft:false (R34-165).
  commitDraft() {
    const rows = this._draftRows || this.readRules();
    this._draftRows = null;
    this.removeAttribute("draft");
    this.setAttribute("query", JSON.stringify(rows));
    this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { query: rows, draft: false } }));
  }
  render() {
    this.classList.add("c-query-builder");
    const fields = this.getAttribute("fields");
    // U-13: accept an array of strings/objects OR a `{ key: meta }` map; never
    // throw on an unexpected shape (that surfaced as "Component failed to
    // render"). A field item's key is `value ?? key ?? label ?? name`.
    const fieldKey = (f) => (typeof f === "string" ? f : (f.value ?? f.key ?? f.label ?? f.name ?? ""));
    const fieldLabel = (f) => (typeof f === "string" ? f : (f.label ?? f.name ?? f.value ?? f.key ?? ""));
    let fieldList = [];
    if (fields) {
      try {
        const p = JSON.parse(fields);
        if (Array.isArray(p)) fieldList = p;
        else if (p && typeof p === "object") fieldList = Object.keys(p).map((k) => (p[k] && typeof p[k] === "object" ? { value: k, ...p[k] } : k));
      } catch (e) { fieldList = []; }
    }
    const query = this.getAttribute("query");
    let rules = [];
    // R34-165: in draft mode the rows come from the held draft, not the attr.
    if (this.hasAttribute("draft") && this._draftRows) {
      rules = this._draftRows;
    } else if (query) {
      try {
        const p = JSON.parse(query);
        // U-13: an array of rules, or an object carrying a `rules` array.
        if (Array.isArray(p)) rules = p;
        else if (p && Array.isArray(p.rules)) rules = p.rules;
      } catch (e) { rules = []; }
    }
    // Field metadata (type/options) drives the value editor (R34-165).
    const fieldMeta = (name) => fieldList.find((f) => fieldKey(f) === name) || {};
    const list = this.ensure(".c-query-builder__list", () => { const el = document.createElement("div"); el.className = "c-query-builder__list"; return el; });
    Array.from(list.querySelectorAll(".c-query-builder__row, .c-query-builder__connector, .c-query-builder__group")).forEach((n) => n.remove());
    let currentGroup = null;
    rules.forEach((rule, i) => {
      // Grouping: consecutive rules sharing a non-empty `group` label are
      // wrapped in a .c-query-builder__group with a .c-query-builder__group-label.
      const groupName = (rule && rule.group) ? String(rule.group) : "";
      const sameGroup = !!(groupName && currentGroup && currentGroup._groupName === groupName);
      let conn = null;
      if (i > 0) {
        conn = document.createElement("div");
        conn.className = "c-query-builder__connector";
        const sel = document.createElement("select");
        sel.className = "c-input c-query-builder__connector__op";
        sel.setAttribute("aria-label", labelText(this, "connector", "Connector") + " " + i);
        ["AND", "OR"].forEach((c) => {
          const opt = document.createElement("option");
          opt.value = c; opt.textContent = c;
          if (c === (rule.connector || "AND")) opt.selected = true;
          sel.appendChild(opt);
        });
        conn.appendChild(sel);
      }
      if (groupName) {
        if (!sameGroup) {
          if (conn) list.appendChild(conn);
          currentGroup = document.createElement("div");
          currentGroup.className = "c-query-builder__group";
          currentGroup._groupName = groupName;
          const head = document.createElement("div");
          head.className = "c-query-builder__group-head";
          const lbl = document.createElement("div");
          lbl.className = "c-query-builder__group-label";
          lbl.textContent = groupName;
          // Groups are part of the model, so they have to be editable from the
          // page rather than only from the JSON attribute (WC5-33).
          const rm = document.createElement("button");
          rm.type = "button";
          rm.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__group-remove";
          rm.setAttribute("aria-label", labelText(this, "remove-group", "Remove group") + " " + groupName);
          rm.setAttribute("data-group", groupName);
          rm.textContent = "\u00d7";
          head.appendChild(lbl);
          head.appendChild(rm);
          currentGroup.appendChild(head);
          list.appendChild(currentGroup);
        } else if (conn) {
          currentGroup.appendChild(conn);
        }
      } else {
        if (conn) list.appendChild(conn);
        currentGroup = null;
      }
      const row = document.createElement("div");
      row.className = "c-query-builder__row";
      row.dataset.ruleId = rule.id || ("r" + i);
      const field = document.createElement("select");
      field.className = "c-input c-query-builder__field";
      field.setAttribute("aria-label", labelText(this, "field", "Field") + " " + (i + 1));
      fieldList.forEach((f) => {
        const opt = document.createElement("option");
        opt.value = fieldKey(f);
        opt.textContent = fieldLabel(f);
        if (opt.value === rule.field) opt.selected = true;
        field.appendChild(opt);
      });
      const op = document.createElement("select");
      op.className = "c-input c-query-builder__op";
      op.setAttribute("aria-label", labelText(this, "operator", "Operator") + " " + (i + 1));
      ["=", "!=", ">", "<", "contains"].forEach((o) => {
        const opt = document.createElement("option");
        opt.value = o; opt.textContent = o;
        if (o === rule.op) opt.selected = true;
        op.appendChild(opt);
      });
// R34-165: type-aware value editor from field metadata — date picker, enum
// select, null checkbox, range (two inputs), text fallback.
      const meta = fieldMeta(rule.field);
      const vtype = meta.type || "text";
      const mkText = (type, value, part) => {
        const el = document.createElement("input");
        el.className = "c-input c-query-builder__value";
        el.type = type;
        if (part) el.dataset.part = part;
        el.setAttribute("value", value || "");
        el.value = value || "";
        el.setAttribute("aria-label", labelText(this, "value", "Value") + " " + (i + 1) + (part ? " " + part : ""));
        return el;
      };
      let val;
      if (vtype === "enum" && Array.isArray(meta.options) && meta.options.length) {
        val = document.createElement("select");
        val.className = "c-input c-query-builder__value";
        val.setAttribute("aria-label", labelText(this, "value", "Value") + " " + (i + 1));
        meta.options.forEach((o) => {
          const opt = document.createElement("option");
          opt.value = typeof o === "string" ? o : (o.value ?? o);
          opt.textContent = typeof o === "string" ? o : (o.label ?? o.value ?? o);
          if (opt.value === rule.value) opt.selected = true;
          val.appendChild(opt);
        });
      } else if (vtype === "null") {
        val = document.createElement("input");
        val.type = "checkbox";
        val.className = "c-query-builder__value c-query-builder__null";
        val.checked = rule.value === "null";
        val.setAttribute("aria-label", labelText(this, "is-null", "Is null") + " " + (i + 1));
      } else if (vtype === "range") {
        const parts = String(rule.value || "").split(",");
        val = document.createDocumentFragment();
        val.appendChild(mkText("number", parts[0], "low"));
        val.appendChild(mkText("number", parts[1], "high"));
      } else {
        val = mkText(vtype === "date" ? "date" : "text", rule.value);
      }
// R34-165: NOT is a per-rule negation toggle (shape+word, aria-pressed).
      const notBtn = document.createElement("button");
      notBtn.type = "button";
      notBtn.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__not";
      notBtn.setAttribute("aria-label", labelText(this, "negate", "Negate") + " " + (i + 1));
      notBtn.setAttribute("aria-pressed", rule.not ? "true" : "false");
      notBtn.textContent = "NOT";
// Reordering (WC5-75): buttons not drag handles (pointer-only), so keyboard can reach same operation.
      const up = document.createElement("button");
      up.type = "button";
      up.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__move c-query-builder__move--up";
      up.setAttribute("aria-label", labelText(this, "move-rule", "Move rule") + " " + (i + 1) + " " + labelText(this, "up", "up"));
      up.textContent = "\u2191";
      if (i === 0) up.disabled = true;
      const down = document.createElement("button");
      down.type = "button";
      down.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__move c-query-builder__move--down";
      down.setAttribute("aria-label", labelText(this, "move-rule", "Move rule") + " " + (i + 1) + " " + labelText(this, "down", "down"));
      down.textContent = "\u2193";
      if (i === rules.length - 1) down.disabled = true;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__remove";
      remove.setAttribute("aria-label", labelText(this, "remove-rule", "Remove rule") + " " + (i + 1));
      remove.textContent = "\u00d7";
      row.appendChild(field); row.appendChild(op); row.appendChild(val); row.appendChild(notBtn);
      row.appendChild(up); row.appendChild(down); row.appendChild(remove);
      if (currentGroup) currentGroup.appendChild(row); else list.appendChild(row);
    });
    const add = this.ensure(".c-query-builder__add", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-query-builder__add"; return b; });
    // R31-145: primary add actions are icon+text.
    setHTML(add, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-plus" /></svg>');
    add.appendChild(document.createTextNode(" " + labelText(this, "add-rule", "Add rule")));
    if (add.parentNode !== this) this.appendChild(add);
    const addGroup = this.ensure(".c-query-builder__add-group", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--ghost c-query-builder__add-group"; return b; });
    setHTML(addGroup, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-plus" /></svg>');
    addGroup.appendChild(document.createTextNode(" " + labelText(this, "add-group", "Add group")));
    if (addGroup.parentNode !== this) this.appendChild(addGroup);
  }
  enhance() {
    if (this._wiredQueryBuilder) return;
    this._wiredQueryBuilder = true;
// Field/op/value/connector edits reach consumer; connector <select> keyboard is platform's (WC5-76); changing it was a no-op.
    this.addEventListener("change", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (!t.matches(".c-query-builder__field, .c-query-builder__op, .c-query-builder__value, .c-query-builder__connector__op")) return;
      this.commit(this.readRules(), false);
    });
    this.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      // R34-165: NOT toggle flips aria-pressed and commits the negation.
      const notBtn = t.closest(".c-query-builder__not");
      if (notBtn) {
        const next = notBtn.getAttribute("aria-pressed") !== "true";
        notBtn.setAttribute("aria-pressed", String(next));
        this.commit(this.readRules(), false);
        return;
      }
      if (t.closest(".c-query-builder__add")) {
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        rows.push({ field: "", op: "=", value: "" });
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        const all = this.querySelectorAll(".c-query-builder__row");
        const added = all[all.length - 1];
        const f = added && added.querySelector(".c-query-builder__field");
        if (f) try { f.focus(); } catch (err) {}
        return;
      }
      if (t.closest(".c-query-builder__add-group")) {
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        const used = new Set(rows.map((r) => r.group).filter(Boolean));
        let n = 1;
        while (used.has("Group " + n)) n++;
        rows.push({ field: "", op: "=", value: "", group: "Group " + n });
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        const all = this.querySelectorAll(".c-query-builder__row");
        const added = all[all.length - 1];
        const f = added && added.querySelector(".c-query-builder__field");
        if (f) try { f.focus(); } catch (err) {}
        return;
      }
      const groupBtn = t.closest(".c-query-builder__group-remove");
      if (groupBtn) {
        const name = groupBtn.getAttribute("data-group") || "";
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules().filter((r) => (r.group || "") !== name);
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        return;
      }
      const moveBtn = t.closest(".c-query-builder__move");
      if (moveBtn) {
        const row = moveBtn.closest(".c-query-builder__row");
        if (!row) return;
        const isUp = moveBtn.classList.contains("c-query-builder__move--up");
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        const nodes = Array.from(this.querySelectorAll(".c-query-builder__row"));
        const idx = nodes.indexOf(row);
        if (idx < 0) return;
        const to = isUp ? idx - 1 : idx + 1;
        if (to < 0 || to >= rows.length) return;
        const tmp = rows[to]; rows[to] = rows[idx]; rows[idx] = tmp;
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
        const movedRow = this.querySelectorAll(".c-query-builder__row")[to];
        const focusBtn = movedRow && movedRow.querySelector(isUp ? ".c-query-builder__move--up" : ".c-query-builder__move--down");
        if (focusBtn && !focusBtn.disabled) try { focusBtn.focus(); } catch (err) {}
        return;
      }
      if (t.closest(".c-query-builder__remove")) {
        const row = t.closest(".c-query-builder__row");
        if (!row) return;
        const conns = this.readRules().map((r) => r.connector);
        const rows = this.readRules();
        const idx = Array.from(this.querySelectorAll(".c-query-builder__row")).indexOf(row);
        if (idx >= 0) rows.splice(idx, 1);
        this.commit(ContourQueryBuilder.reindexConnectors(rows, conns));
      }
    });
  }
}
define("contour-query-builder", ContourQueryBuilder);





// R31-58: canvas fillStyle cannot resolve var(), so resolve the token to a
// concrete colour here. An explicit `color` attribute wins; otherwise read the
// design token off the host; otherwise the neutral fallback.
function tokenColor(host, attr, token, fallback) {
  const explicit = safeColor(host.getAttribute(attr));
  if (explicit) return explicit;
  try {
    const v = getComputedStyle(host).getPropertyValue(token).trim();
    if (v) return v;
  } catch (e) { /* not connected / no computed style */ }
  return fallback;
}

/**
 * Donut Glyph: canvas-based glyph-scale donut for MapLibre symbol layers.
 * Fixed 24–32 px sprite, no DOM overhead, no labels, solid fill only.
 * Attributes: `size`, `value`, `color`, `stroke-width`, `bg-color`.
 */
class ContourDonutGlyph extends ContourBase {
    static get observed() { return ["size", "value", "color", "stroke-width", "bg-color", "empty", "loading", "error", "cache-key", "no-cache", "retry", "skeleton", "src"]; }
    static get properties() { return { size: { attribute: "size" }, value: { attribute: "value" }, color: { attribute: "color" }, strokeWidth: { attribute: "stroke-width" }, bgColor: { attribute: "bg-color" } }; }
    render() {
      this.classList.add("c-donut-glyph");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "donut-glyph", "Donut glyph"));
      wireStates(this);
      if (renderStates(this, "donut-glyph")) return;
      const old = this.querySelector("canvas");
      if (old) old.remove();
      const size = Number(this.getAttribute("size")) || 24;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      canvas.style.inlineSize = size + "px";
      canvas.style.blockSize = size + "px";
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      paintDonutGlyph(ctx, {
        size,
        value: Number(this.getAttribute("value")) || 0,
        color: tokenColor(this, "color", "--color-data", "#1f77b4"),
        strokeWidth: this.getAttribute("stroke-width") ? Number(this.getAttribute("stroke-width")) : undefined,
        bgColor: this.getAttribute("bg-color") || "transparent",
      });
      this.appendChild(canvas);
    }
  }
  define("contour-donut-glyph", ContourDonutGlyph);
/**
 * Sparkline Glyph: canvas-based glyph-scale sparkline for MapLibre symbol layers.
 * Fixed 24–32 px sprite, no axes, no labels.
 * Attributes: `size`, `points`, `color`, `stroke-width`, `bg-color`.
 */
class ContourSparklineGlyph extends ContourBase {
    static get observed() { return ["size", "points", "color", "stroke-width", "bg-color", "empty", "loading", "error", "cache-key", "no-cache", "retry", "skeleton", "src"]; }
    static get properties() { return { size: { attribute: "size" }, points: { attribute: "points" }, color: { attribute: "color" }, strokeWidth: { attribute: "stroke-width" }, bgColor: { attribute: "bg-color" } }; }
    render() {
      this.classList.add("c-sparkline-glyph");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "sparkline-glyph", "Sparkline glyph"));
      wireStates(this);
      if (renderStates(this, "sparkline-glyph")) return;
      const old = this.querySelector("canvas");
      if (old) old.remove();
      const size = Number(this.getAttribute("size")) || 24;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      canvas.style.inlineSize = size + "px";
      canvas.style.blockSize = size + "px";
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      let values = [];
      const pAttr = this.getAttribute("points");
      if (pAttr) {
        try {
          const parsed = JSON.parse(pAttr);
          values = Array.isArray(parsed) ? parsed.filter(Number.isFinite) : [];
        } catch (e) { warnBadJson(this, "points", e); }
      }
      paintSparklineGlyph(ctx, {
        size,
        values,
        color: tokenColor(this, "color", "--color-data", "#1f77b4"),
        strokeWidth: this.getAttribute("stroke-width") ? Number(this.getAttribute("stroke-width")) : undefined,
        bgColor: this.getAttribute("bg-color") || "transparent",
      });
      this.appendChild(canvas);
    }
  }
  define("contour-sparkline-glyph", ContourSparklineGlyph);
/**
 * Purity Ring: concentration/dominance encoding — filled arc = dominance
 * (max / total, quantised to 8 buckets), hue = dominant category.
 * Attributes: `size`, `hue`, `concentration`, `color`, `uncertainty`, `time-step`, `time-steps`.
 */
class ContourPurityRing extends ContourBase {
    static get observed() { return ["size", "hue", "concentration", "color", "uncertainty", "time-step", "time-steps", "empty", "loading", "error", "cache-key", "no-cache", "retry", "skeleton", "src"]; }
    static get properties() { return { size: { attribute: "size" }, hue: { attribute: "hue" }, concentration: { attribute: "concentration" }, color: { attribute: "color" }, uncertainty: { attribute: "uncertainty" }, timeStep: { attribute: "time-step" }, timeSteps: { attribute: "time-steps" } }; }
    render() {
      this.classList.add("c-purity-ring");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "purity-ring", "Purity ring"));
      wireStates(this);
      if (renderStates(this, "purity-ring")) return;
      const old = this.querySelector("canvas");
      if (old) old.remove();
      const size = Number(this.getAttribute("size")) || 32;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      canvas.style.inlineSize = size + "px";
      canvas.style.blockSize = size + "px";
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      paintPurityRing(ctx, {
        size,
        hue: Number(this.getAttribute("hue")) || 0,
        concentration: Number(this.getAttribute("concentration")) || 0,
        color: tokenColor(this, "color", "--color-data", undefined),
        uncertainty: Number(this.getAttribute("uncertainty")) || 0,
        timeStep: this.getAttribute("time-step") ? Number(this.getAttribute("time-step")) : undefined,
        timeSteps: this.getAttribute("time-steps") ? Number(this.getAttribute("time-steps")) : 4,
      });
      this.appendChild(canvas);
    }
  }
  define("contour-purity-ring", ContourPurityRing);

/* CONTOUR — Glyph-scale canvas painting (zero DOM, zero dependencies) */
"use strict";

/** Clamp a value to [0, 1]. */
const unit = (v) => Math.max(0, Math.min(1, Number(v) || 0));

/** Quantise a 0–1 value to n buckets. */
const quantise = (v, n) => Math.round(unit(v) * n) / n;

/** Map a dominant-category index (0–4) to a resolved hex color. */
const categoryColor = (hue, fallback) => {
  const ramp = ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"];
  return ramp[Math.max(0, Math.min(4, Math.floor(Number(hue) || 0)))] || fallback;
};

/** Stroke width scaled to sprite size: 1 px at 24 px, 2 px at 32 px. */
const spriteStroke = (size) => Math.max(1, Math.round((Number(size) || 24) / 16));

/**
 * Paint a glyph-scale donut onto a 2D canvas context.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} opts
 * @param {number} [opts.size=24]   fixed sprite size in px
 * @param {number} [opts.value=0]   fill fraction, 0–1
 * @param {string} [opts.color='#1f77b4'] resolved hex (canvas cannot take var())
 * @param {number} [opts.strokeWidth=1] scaled to sprite
 * @param {string} [opts.bgColor='transparent']
 * @returns {void}
 */
export function paintDonutGlyph(ctx, {
  size = 24,
  value = 0,
  color = "#1f77b4",
  strokeWidth,
  bgColor = "transparent",
} = {}) {
  const s = Number(size) || 24;
  const sw = strokeWidth != null ? Number(strokeWidth) : spriteStroke(s);
  const v = unit(value);
  const cx = s / 2;
  const cy = s / 2;
  const r = (s - sw) / 2;

  if (bgColor && bgColor !== "transparent") {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, s, s);
  } else {
    ctx.clearRect(0, 0, s, s);
  }

  // Donut track: full circle as a subtle background ring.
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  ctx.lineWidth = sw;
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.stroke();

  // Filled arc: value fraction of the ring, starting at 12 o'clock.
  if (v > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + v * 2 * Math.PI);
    ctx.lineWidth = sw;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.stroke();
  }
}

/**
 * Paint a glyph-scale sparkline onto a 2D canvas context.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} opts
 * @param {number} [opts.size=24]   fixed sprite size in px
 * @param {number[]} [opts.values=[]] normalized 0–1 values
 * @param {string} [opts.color='#1f77b4'] resolved hex
 * @param {number} [opts.strokeWidth=1] scaled to sprite
 * @param {string} [opts.bgColor='transparent']
 * @returns {void}
 */
export function paintSparklineGlyph(ctx, {
  size = 24,
  values = [],
  color = "#1f77b4",
  strokeWidth,
  bgColor = "transparent",
} = {}) {
  const s = Number(size) || 24;
  const sw = strokeWidth != null ? Number(strokeWidth) : spriteStroke(s);
  const pts = Array.isArray(values) ? values.filter((v) => Number.isFinite(v)) : [];
  const n = pts.length;

  if (bgColor && bgColor !== "transparent") {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, s, s);
  } else {
    ctx.clearRect(0, 0, s, s);
  }

  if (n < 2) return;

  const pad = sw + 1;
  const w = s - pad * 2;
  const h = s - pad * 2;

  // Auto-scale: normalise values to 0–1 within the sprite.
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const range = max - min || 1;
  const scaleY = (v) => pad + h - ((v - min) / range) * h;

  ctx.beginPath();
  pts.forEach((v, i) => {
    const x = pad + (i / (n - 1)) * w;
    const y = scaleY(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineWidth = sw;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

/**
 * Paint a purity ring (concentration/dominance encoding) onto a 2D canvas
 * context. The filled arc represents dominance (max / total, quantised to
 * 8 buckets) and the hue represents the dominant category.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} opts
 * @param {number} [opts.size=32]        sprite size in px
 * @param {number} [opts.hue=0]          dominant category index, 0–4
 * @param {number} [opts.concentration=0] max / total, 0–1, quantised to 8 buckets
 * @param {string} [opts.color]          resolved hex for the hue (overrides ramp)
 * @param {number} [opts.uncertainty=0]  0 = none, 1 = thin dash, 2 = thick dash
 * @param {number} [opts.timeStep=0]     temporal animation frame, 0–3
 * @param {number} [opts.timeSteps=4]    total frames
 * @returns {void}
 */
export function paintPurityRing(ctx, {
  size = 32,
  hue = 0,
  concentration = 0,
  color,
  uncertainty = 0,
  timeStep = 0,
  timeSteps = 4,
} = {}) {
  const s = Number(size) || 32;
  const sw = spriteStroke(s);
  const cx = s / 2;
  const cy = s / 2;
  const r = (s - sw * 2) / 2;
  const cat = Math.max(0, Math.min(4, Math.floor(Number(hue) || 0)));
  const ringColor = color || categoryColor(cat, "#1f77b4");
  const conc = quantise(concentration, 8);

  ctx.clearRect(0, 0, s, s);

  // Track ring (full circle, subtle).
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  ctx.lineWidth = sw;
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.stroke();

  // Filled arc: concentration quantised to 8 buckets, starting at 12 o'clock.
  if (conc > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + conc * 2 * Math.PI);
    ctx.lineWidth = sw;
    ctx.strokeStyle = ringColor;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  // Uncertainty ring: dashed outer ring, 0–2 levels.
  if (uncertainty > 0) {
    const ur = r + sw;
    const dash = uncertainty === 1 ? [sw, sw * 2] : [sw * 2, sw];
    ctx.beginPath();
    ctx.arc(cx, cy, ur, 0, 2 * Math.PI);
    ctx.lineWidth = sw;
    ctx.strokeStyle = ringColor;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Time-step segment: a small marker on the ring at the current frame.
  if (timeSteps > 0 && timeStep >= 0) {
    const step = Math.max(0, Math.min(timeSteps - 1, Math.floor(Number(timeStep) || 0)));
    const angle = -Math.PI / 2 + (step / timeSteps) * 2 * Math.PI;
    const mx = cx + r * Math.cos(angle);
    const my = cy + r * Math.sin(angle);
    ctx.beginPath();
    ctx.arc(mx, my, sw * 0.75, 0, 2 * Math.PI);
    ctx.fillStyle = ringColor;
    ctx.fill();
  }
}

/**
 * Paint a purity ring into an `ImageData` buffer for sprite atlases.
 *
 * A MapLibre `addImage()` / sprite sheet wants pixels, not a live 2D context.
 * This allocates a canvas (an `OffscreenCanvas` in a worker, else a detached
 * `<canvas>`), paints the SAME ring `paintPurityRing` draws, and returns its
 * ImageData. Pass `opts.canvas` to reuse an atlas tile.
 *
 * It is the Contour visual, not every visual a consumer may already have: this
 * ring is a stroked track plus a stroked arc, whereas Libreship's atlas painter
 * draws a filled wedge. Migrating a wedge atlas therefore still needs that
 * painter or a deliberate visual change — the entry point removes the context
 * plumbing, not the design difference (LIBRESHIP.md §9.2).
 *
 * @param {object} [opts] same options as `paintPurityRing`, plus `canvas`.
 * @returns {ImageData}
 */
export function paintPurityRingPixels(opts = {}) {
  const size = Number(opts.size) || 32;
  let canvas = opts.canvas;
  if (!canvas) {
    if (typeof OffscreenCanvas !== "undefined") {
      canvas = new OffscreenCanvas(size, size);
    } else if (typeof document !== "undefined") {
      canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
    } else {
      throw new Error("paintPurityRingPixels: no OffscreenCanvas or document — pass opts.canvas");
    }
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("paintPurityRingPixels: canvas.getContext('2d') returned null");
  paintPurityRing(ctx, { ...opts, size });
  return ctx.getImageData(0, 0, size, size);
}



/**
 * Dashboard state machine (R13-06).
 *
 * A dashboard widget moves through a small, well-defined set of states:
 *   loading  -> data is being fetched/rendered (show skeleton/spinner)
 *   empty    -> fetch resolved but no rows/points (show empty state)
 *   error    -> fetch failed (show error + retry affordance)
 *   stale    -> data present but older than the freshness threshold
 *   ready    -> data present and current (default)
 *
 * Analysis overlays (R34-162): on top of the load lifecycle a widget may be
 * loading/stale/partial/filtered/selected/locked/pinned. That vocabulary is
 * shared (states.mjs `ANALYSIS_STATES`): contour-widget-state reflects it as
 * `data-analysis-state` and announces the label, so a dashboard shell badges
 * every widget with one set of words rather than per-widget inventions.
 *
 * Components that participate:
 *   - contour-widget-state  : renders the state chrome (loading/empty/error)
 *     via its `state` attribute; emits `contour:retry` on retry click.
 *   - contour-brownout      : indicates the power level AND sheds its
 *     light-DOM children: a child hides at level >= its `data-shed`
 *     threshold (default 2) unless marked `data-essential`. The dial/ring
 *     shed at level 3 belongs to contour-gauge / contour-donut themselves;
 *     the chart family sheds legend/tooltip/gridlines at >= 2 and goes
 *     marks-only at >= 3 (R25-03).
 *   - contour-dash-freshness : live region announcing the last-updated value;
 *     consumers set `value` to an ISO timestamp and `format`/`locale`.
 *   - contour-dash-kpi-row  : renders one contour-kpi per item; emits
 *     `contour:select` with { index } on click.
 *
 * Retry/offline handling lives in the consumer (libreship): contour-ds only
 * provides the affordances (retry button in widget-state, brownout levels,
 * freshness live region). No data fetching or state management is shipped.
 *
 * Slot contracts (R13-17):
 *   - contour-dash-shell    : light-DOM children become the grid cells; the
 *     optional `title` attribute generates a contour-dash-toolbar with a
 *     `.c-dash-toolbar__title`. No shadow slots.
 *   - contour-dash-toolbar  : light-DOM children are appended after the
 *     generated title/actions; `.c-dash-toolbar__actions` is generated from
 *     the `actions` JSON attribute.
 *   - contour-dash-kpi-row  : light-DOM children are replaced by generated
 *     contour-kpi elements from the `items` attribute; authored children are
 *     only kept when no items are provided.
 *   - contour-dash-freshness : no slots; renders a `.c-dot` + text node.
 *   - contour-widget-state   : light-DOM children are the fallback content
 *     shown in the ready state.
 *   - contour-brownout       : light-DOM children are shed at level >= their
 *     `data-shed` threshold (default 2); `data-essential` children survive
 *     every level. Shedding is display-only and reversible.
 */
class ContourDashShell extends ContourBase {
    static get observed() { return ["title", "data-url-state"]; }
    static get properties() { return { title: { attribute: "title" }, "data-url-state": { attribute: "data-url-state" } }; }
    // R37-058: shareable dashboard state. Opt-in via data-url-state (param
    // name, default "dash"). The hash carries, compactly:
    //   widgets: { <id>: <effective state> } for descendant contour-widget-state
    //            hosts (ready omitted — the neutral default stays out of the URL)
    //   filters: the last contour:filter-change detail seen inside the shell
    //            (table column filters/sort/page/selection, chart filters)
    // Restore runs on enhance (URL wins): widget states are re-applied and a
    // contour:dash-state-restore event carries the filters for consumers to
    // re-apply to their engines/tables. Writes use replaceState (no scroll).
    _dashStateParam() {
      const v = this.getAttribute("data-url-state");
      return v === null ? null : (String(v).trim() || "dash");
    }
    _collectDashState() {
      const widgets = {};
      this.querySelectorAll("contour-widget-state").forEach((w) => {
        const id = w.id || w.getAttribute("name") || w.getAttribute("data-widget");
        if (!id) return;
        const state = w.getAttribute("data-state") || (typeof w._effectiveState === "function" ? w._effectiveState() : "ready");
        const analysis = w.getAttribute("data-analysis-state") || "";
        if (state !== "ready" || analysis) widgets[id] = analysis ? `${state}:${analysis}` : state;
      });
      const out = {};
      if (Object.keys(widgets).length) out.widgets = widgets;
      if (this._dashFilters) out.filters = this._dashFilters;
      return out;
    }
    _writeDashState() {
      const param = this._dashStateParam();
      if (!param) return;
      try {
        const state = this._collectDashState();
        if (!Object.keys(state).length) { writeUrlState({ [param]: null }); return; }
        writeUrlState({ [param]: JSON.stringify(state) });
      } catch (e) { /* no history API / circular detail */ }
    }
    _restoreDashState() {
      const param = this._dashStateParam();
      if (!param) return;
      let state = null;
      try {
        const st = readUrlState();
        const raw = st && st[param];
        if (raw) state = JSON.parse(raw);
      } catch (e) { state = null; }
      if (!state || typeof state !== "object") return;
      if (state.widgets && typeof state.widgets === "object") {
        for (const [id, val] of Object.entries(state.widgets)) {
          const w = this.querySelector(`contour-widget-state[id="${CSS.escape(id)}"]`)
            || this.querySelector(`contour-widget-state[name="${CSS.escape(id)}"]`)
            || this.querySelector(`contour-widget-state[data-widget="${CSS.escape(id)}"]`);
          if (!w) continue;
          const [eff, analysis] = String(val).split(":");
          if (eff && eff !== "ready") w.setAttribute("state", eff);
          else w.removeAttribute("state");
          if (analysis) w.setAttribute("analysis-state", analysis);
        }
      }
      if (state.filters) {
        this._dashFilters = state.filters;
        this.dispatchEvent(new CustomEvent("contour:dash-state-restore", { bubbles: true, composed: true, detail: { filters: state.filters, widgets: state.widgets || {} } }));
      }
    }
    enhance() {
      if (this._wiredDashShell) return;
      this._wiredDashShell = true;
      if (!this._dashStateParam()) return;
      this._restoreDashState();
      const onState = (e) => {
        if (e.target && this.contains(e.target)) this._writeDashState();
      };
      const onFilter = (e) => {
        if (e.target && this.contains(e.target)) {
          this._dashFilters = e.detail && e.detail.filter !== undefined ? e.detail.filter : e.detail;
          this._writeDashState();
        }
      };
      this.addEventListener("contour:state-change", onState);
      this.addEventListener("contour:filter-change", onFilter);
      onDispose(this, () => {
        this.removeEventListener("contour:state-change", onState);
        this.removeEventListener("contour:filter-change", onFilter);
      });
    }
    render() {
      this.classList.add("c-dash-shell");
      this.setAttribute("role", "region");
      const title = this.getAttribute("title");
      if (title) {
// `.c-dash-shell` owns no title; toolbar carries `.c-dash-toolbar__title`.
        const bar = this.ensure(".c-dash-toolbar", () => { const el = document.createElement("div"); el.className = "c-dash-toolbar"; return el; });
        if (bar.parentNode === this && this.firstChild !== bar) this.prepend(bar);
        const h = bar.querySelector(".c-dash-toolbar__title") || (() => { const el = document.createElement("span"); el.className = "c-dash-toolbar__title"; bar.appendChild(el); return el; })();
        h.textContent = title;
        this.setAttribute("aria-label", title);
      }
    }
  }
  define("contour-dash-shell", ContourDashShell);
class ContourDashToolbar extends ContourBase {
    static get observed() { return ["title", "actions"]; }
    static get properties() { return { title: { attribute: "title" }, actions: { attribute: "actions" } }; }
    render() {
      clearJsonError(this);
      this.classList.add("c-dash-toolbar");
      this.setAttribute("role", "toolbar");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-dash-toolbar__title", () => { const el = document.createElement("span"); el.className = "c-dash-toolbar__title"; return el; });
        t.textContent = title;
        this.setAttribute("aria-label", title);
      } else {
        const t = this.querySelector(".c-dash-toolbar__title");
        if (t) t.remove();
      }
      const actions = this.getAttribute("actions");
      if (actions) {
        try {
          const parsed = JSON.parse(actions);
          const wrap = this.ensure(".c-dash-toolbar__actions", () => { const el = document.createElement("div"); el.className = "c-dash-toolbar__actions"; return el; });
          wrap.innerHTML = "";
          parsed.forEach((a) => {
            const btn = document.createElement("button");
            btn.className = "c-btn c-btn--ghost c-btn--sm";
            btn.type = "button";
            btn.textContent = typeof a === "string" ? a : (a.label || a);
            wrap.appendChild(btn);
          });
        } catch (e) { warnBadJson(this, "attribute", e); renderJsonError(this, "dash-toolbar", "actions"); }
      } else {
        const w = this.querySelector(".c-dash-toolbar__actions");
        if (w) w.remove();
      }
    }
    enhance() {
      if (this._wiredDashToolbar) return;
      this._wiredDashToolbar = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-btn") : null;
        if (btn && this.contains(btn)) {
          const label = btn.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:dash-action", { bubbles: true, composed: true, detail: { label } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-btn") : null;
        if (!btn || !this.contains(btn)) return;
        const btns = Array.from(this.querySelectorAll(".c-btn"));
        const idx = btns.indexOf(btn);
        let next = -1;
        if (e.key === "ArrowRight") next = Math.min(btns.length - 1, idx + 1);
        else if (e.key === "ArrowLeft") next = Math.max(0, idx - 1);
        if (next >= 0) { e.preventDefault(); try { btns[next].focus(); } catch (err) {} }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); btn.click(); }
      });
    }
  }
  define("contour-dash-toolbar", ContourDashToolbar);
class ContourDashKpiRow extends ContourBase {
    static get observed() { return ["items", "title"]; }
    static get properties() { return { items: { attribute: "items" } }; }
    render() {
      this.classList.add("c-dash-kpi-row");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "KPI row");
// Remove only generated kpis on re-render; authored ones stay.
      Array.from(this.querySelectorAll("contour-kpi[data-contour-generated]")).forEach((n) => n.remove());
      const items = this.getAttribute("items");
      let parsed = null;
      if (items) { try { parsed = JSON.parse(items); } catch (e) { parsed = null; } }
      if (Array.isArray(parsed) && parsed.length) {
// Row projects the full KPI API (delta, direction, note, unit...).
        const passthrough = ["value", "label", "delta", "direction", "note", "unit", "format", "variant", "thresholds", "threshold", "sparkline", "polarity", "locale"];
        parsed.forEach((it, i) => {
          const k = document.createElement("contour-kpi");
          if (typeof it === "object" && it !== null) {
            for (const key of passthrough) {
              const val = it[key];
              if (val !== undefined && val !== null) {
// JSON.stringify non-string values so thresholds survive as attributes.
                k.setAttribute(key, typeof val === "string" ? val : JSON.stringify(val));
              }
            }
          } else {
            k.setAttribute("value", String(it));
          }
// One tab stop; roving keydown needs a tabbable item.
          k.setAttribute("tabindex", i === 0 ? "0" : "-1");
          k.dataset.contourGenerated = "";
          this.appendChild(k);
        });
      }
// Empty row keeps authored children or nothing; no invented KPI.
    }
    enhance() {
      if (this._wiredDashKpiRow) return;
      this._wiredDashKpiRow = true;
      this.addEventListener("click", (e) => {
        const kpi = e.target && e.target.closest ? e.target.closest("contour-kpi") : null;
        if (kpi && this.contains(kpi)) {
          const kpis = Array.from(this.querySelectorAll("contour-kpi"));
          const idx = kpis.indexOf(kpi);
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const kpis = Array.from(this.querySelectorAll("contour-kpi"));
        if (!kpis.length) return;
        navKey(e, kpis, {
          wrap: true,
          homeEnd: true,
          onNavigate: (i) => {
            kpis.forEach((k, j) => k.setAttribute("tabindex", j === i ? "0" : "-1"));
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: i } }));
          },
          onKey: (key, i) => {
            if (key === "Enter" || key === " ") this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: i } }));
          },
        });
      });
    }
  }
  define("contour-dash-kpi-row", ContourDashKpiRow);
class ContourDashFreshness extends ContourBase {
    static get observed() { return ["label", "value", "format", "locale"]; }
    static get properties() { return { label: { attribute: "label" }, value: { attribute: "value" }, format: { attribute: "format" }, locale: { attribute: "locale" } }; }
    render() {
      this.classList.add("c-dash-freshness");
      this.setAttribute("role", "status");
      this.setAttribute("aria-live", "polite");
      const label = this.getAttribute("label");
      const value = this.getAttribute("value");
// `.c-dot` is the live dot; words are a text node.
      const dot = this.ensure(".c-dot", () => { const el = document.createElement("span"); el.className = "c-dot c-dot--live c-dot--accent"; el.setAttribute("aria-hidden", "true"); return el; });
      if (dot.parentNode !== this) this.appendChild(dot);
      // Reset stale text node reference after base-class cleanup.
      if (!this._freshnessText || !this._freshnessText.parentNode) {
        this._freshnessText = document.createTextNode("");
        this.appendChild(this._freshnessText);
      }
      const formattedValue = value ? formatValue(value, this.getAttribute("format"), this.getAttribute("locale")) : value;
      this._freshnessText.nodeValue = [label, formattedValue].filter(Boolean).join(" ");
    }
  }
  define("contour-dash-freshness", ContourDashFreshness);
class ContourSavedView extends ContourBase {
    static get observed() { return ["name", "updated", "source", "active", "dirty", "conflict", "default"]; }
    static get properties() { return { name: { attribute: "name" }, updated: { attribute: "updated" }, source: { attribute: "source" }, active: { attribute: "active", type: Boolean }, dirty: { attribute: "dirty", type: Boolean }, conflict: { attribute: "conflict", type: Boolean }, "default": { attribute: "default", type: Boolean } }; }
    render() {
      this.classList.add("c-saved-view");
      this.setAttribute("role", "region");
      if (this.getAttribute("name")) this.setAttribute("aria-label", this.getAttribute("name"));
      if (this.hasAttribute("active")) {
        this.classList.add("c-saved-view--active");
      } else {
        this.classList.remove("c-saved-view--active");
      }
// Thumb named, not aria-hidden: name already covers it.
      const thumb = this.ensure(".c-saved-view__thumb", () => {
        const el = document.createElement("div");
        el.className = "c-saved-view__thumb";
        return el;
      });
// role + aria-label on thumb every render; factory covers generated only.
      thumb.setAttribute("role", "img");
      thumb.setAttribute("aria-label", `${labelText(this, "preview", "Preview")} — ${this.getAttribute("name") || labelText(this, "unnamed", "Saved view")}`);
      if (thumb.parentNode !== this) this.appendChild(thumb);
      const name = this.ensure(".c-saved-view__name", () => { const el = document.createElement("div"); el.className = "c-saved-view__name"; return el; });
      name.textContent = this.getAttribute("name") || "Saved view";
      let meta = this.querySelector(".c-saved-view__meta");
      if (!meta) { meta = document.createElement("div"); meta.className = "c-saved-view__meta"; this.appendChild(meta); }
      const updated = this.getAttribute("updated");
      const source = this.getAttribute("source");
      meta.replaceChildren();
      // R34-163: lifecycle badges. Default/dirty/conflict are shape+word, never
      // colour alone; they lead the meta line so a shell reads the view's state
      // before its provenance.
      const badges = [];
      if (this.hasAttribute("default")) badges.push(labelText(this, "default", "Default"));
      if (this.hasAttribute("dirty")) badges.push(labelText(this, "dirty", "Unsaved"));
      if (this.hasAttribute("conflict")) badges.push(labelText(this, "conflict", "Conflict"));
      badges.forEach((text, i) => {
        if (i > 0 || updated || source) meta.appendChild(document.createTextNode(" · "));
        const wrap = document.createElement("span");
        wrap.className = "c-saved-view__badge";
        wrap.textContent = text;
        meta.appendChild(wrap);
      });
      if (updated) {
        if (meta.childNodes.length) meta.appendChild(document.createTextNode(" · "));
        const wrap = document.createElement("span");
        wrap.textContent = `Updated ${updated}`;
        meta.appendChild(wrap);
      }
      if (source) {
        if (meta.childNodes.length) meta.appendChild(document.createTextNode(" · "));
        const wrap = document.createElement("span");
        wrap.textContent = `${labelText(this, "source", "Source")}: ${source}`;
        meta.appendChild(wrap);
      }
      let actions = this.querySelector(".c-saved-view__actions");
      if (!actions) { actions = document.createElement("div"); actions.className = "c-saved-view__actions"; this.appendChild(actions); }
// Controls matched by data-*, not text (localisation + R18-80 defect).
      const apply = actions.querySelector(".c-saved-view__apply") || (() => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--ghost c-btn--sm"; b.setAttribute("data-saved-view-apply", ""); actions.appendChild(b); return b; })();
      applyLabel(apply, this, "apply", "Apply");
      // R34-163: full lifecycle actions — rename, duplicate, share, and a
      // default toggle — alongside apply/remove. Each is a small ghost button
      // with an accessible name; the host owns the actual create/rename/share.
      const lifecycle = [
        ["rename", "rename", "Rename"],
        ["duplicate", "duplicate", "Duplicate"],
        ["share", "share", "Share"],
      ];
      lifecycle.forEach(([key, labelKey, fallback]) => {
        const btn = actions.querySelector(`.c-saved-view__${key}`) || (() => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--ghost c-btn--sm"; b.setAttribute(`data-saved-view-${key}`, ""); actions.appendChild(b); return b; })();
        applyLabel(btn, this, labelKey, fallback);
      });
      const defBtn = actions.querySelector(".c-saved-view__default") || (() => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--ghost c-btn--sm"; b.setAttribute("data-saved-view-default", ""); actions.appendChild(b); return b; })();
      applyLabel(defBtn, this, "default", "Set as default");
      defBtn.setAttribute("aria-pressed", this.hasAttribute("default") ? "true" : "false");
      const remove = actions.querySelector(".c-saved-view__remove") || (() => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--ghost c-btn--sm"; b.setAttribute("data-saved-view-remove", ""); actions.appendChild(b); return b; })();
      applyLabel(remove, this, "remove", "Remove");
    }
    enhance() {
      if (this._wiredSavedView) return;
      this._wiredSavedView = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!btn || !this.contains(btn)) return;
        const name = this.getAttribute("name");
        if (btn.hasAttribute("data-saved-view-apply")) {
          this.dispatchEvent(new CustomEvent("contour:apply", { bubbles: true, composed: true, detail: { name } }));
        } else if (btn.hasAttribute("data-saved-view-remove")) {
          this.dispatchEvent(new CustomEvent("contour:remove", { bubbles: true, composed: true, detail: { name } }));
        } else if (btn.hasAttribute("data-saved-view-rename")) {
          this.dispatchEvent(new CustomEvent("contour:rename", { bubbles: true, composed: true, detail: { name } }));
        } else if (btn.hasAttribute("data-saved-view-duplicate")) {
          this.dispatchEvent(new CustomEvent("contour:duplicate", { bubbles: true, composed: true, detail: { name } }));
        } else if (btn.hasAttribute("data-saved-view-share")) {
          this.dispatchEvent(new CustomEvent("contour:share", { bubbles: true, composed: true, detail: { name } }));
        } else if (btn.hasAttribute("data-saved-view-default")) {
          const next = !this.hasAttribute("default");
          this.dispatchEvent(new CustomEvent("contour:default", { bubbles: true, composed: true, detail: { name, default: next } }));
        }
      });
    }
  }
  define("contour-saved-view", ContourSavedView);
class ContourProvenance extends ContourBase {
    static get observed() { return ["source", "confidence", "resolution", "coverage", "warning", "methodology"]; }
    static get properties() { return { source: { attribute: "source" }, confidence: { attribute: "confidence" }, resolution: { attribute: "resolution" }, coverage: { attribute: "coverage" }, warning: { attribute: "warning" }, methodology: { attribute: "methodology" } }; }
    render() {
      this.classList.add("c-provenance");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "provenance", "Data provenance"));
// Provenance updates silently without a live region; polite one set unless authored.
      if (!this.hasAttribute("aria-live")) this.setAttribute("aria-live", "polite");
      const source = this.getAttribute("source");
      if (source) {
        const s = this.ensure(".c-provenance__source", () => { const el = document.createElement("span"); el.className = "c-provenance__source"; return el; });
        const b = document.createElement("b");
        b.textContent = labelText(this, "source", "Source") + ":";
        s.replaceChildren(b, document.createTextNode(" " + source));
      } else {
        const s = this.querySelector(".c-provenance__source");
        if (s) s.remove();
      }
      const confidence = this.getAttribute("confidence");
      if (confidence) {
        const c = this.ensure(".c-provenance__confidence", () => { const el = document.createElement("span"); el.className = "c-provenance__confidence"; return el; });
// Only high/medium/low get a modifier; unknown → --unknown (no-rule class dropped, F-CSS23).
        const level = String(confidence).toLowerCase();
        const known = level === "high" || level === "medium" || level === "low";
        c.className = "c-provenance__confidence" + (known ? " c-provenance__confidence--" + level : " c-provenance__confidence--unknown");
        c.textContent = `Confidence: ${confidence}`;
      } else {
        const c = this.querySelector(".c-provenance__confidence");
        if (c) c.remove();
      }
      const resolution = this.getAttribute("resolution");
      if (resolution) {
        const r = this.ensure(".c-provenance__resolution", () => { const el = document.createElement("span"); el.className = "c-provenance__resolution"; return el; });
        r.textContent = `Resolution: ${resolution}`;
      } else {
        const r = this.querySelector(".c-provenance__resolution");
        if (r) r.remove();
      }
      const coverage = this.getAttribute("coverage");
      if (coverage) {
        const c = this.ensure(".c-provenance__coverage", () => { const el = document.createElement("span"); el.className = "c-provenance__coverage"; return el; });
        c.textContent = `Coverage: ${coverage}`;
      } else {
        const c = this.querySelector(".c-provenance__coverage");
        if (c) c.remove();
      }
      const methodology = this.getAttribute("methodology");
      if (methodology) {
        const m = this.ensure(".c-provenance__methodology", () => { const el = document.createElement("span"); el.className = "c-provenance__methodology"; return el; });
        m.textContent = `Methodology: ${methodology}`;
      } else {
        const m = this.querySelector(".c-provenance__methodology");
        if (m) m.remove();
      }
      const warning = this.getAttribute("warning");
      if (warning) {
        const w = this.ensure(".c-provenance__warning", () => { const el = document.createElement("span"); el.className = "c-provenance__warning"; return el; });
        w.textContent = `Warning: ${warning}`;
      } else {
        const w = this.querySelector(".c-provenance__warning");
        if (w) w.remove();
      }
    }
  }
  define("contour-provenance", ContourProvenance);
/** Parse a JSON object attribute into a plain map, or {} when absent/invalid. */
function parseJsonMap(raw) {
  if (!raw) return {};
  try { const v = JSON.parse(raw); return (v && typeof v === "object" && !Array.isArray(v)) ? v : {}; }
  catch (e) { return {}; }
}
/** True for a GeoJSON-style geometry object (rendered as a scalar, not a group). */
function isGeometryObject(v) {
  return !!(v && typeof v === "object" && !Array.isArray(v) && typeof v.type === "string" && ("coordinates" in v || "geometry" in v || "features" in v));
}
/** Render one inspector field (group/list/scalar) into `container` (R34-167). */
function addInspectorFields(container, data, ctx, depth) {
  for (const [k, v] of Object.entries(data)) {
    if (v && typeof v === "object" && !Array.isArray(v) && !isGeometryObject(v)) {
      const group = document.createElement("div");
      group.className = "c-feature-inspector__group";
      const head = document.createElement("div");
      head.className = "c-feature-inspector__group-label";
      head.textContent = k;
      group.appendChild(head);
      addInspectorFields(group, v, ctx, depth + 1);
      container.appendChild(group);
      continue;
    }
    const field = document.createElement("div");
    field.className = "c-feature-inspector__field";
    const label = document.createElement("span");
    label.className = "c-feature-inspector__label";
    label.textContent = k;
    const value = document.createElement("span");
    value.className = "c-feature-inspector__value";
    if (Array.isArray(v)) {
      const list = document.createElement("ul");
      list.className = "c-feature-inspector__list";
      v.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = (item && typeof item === "object") ? JSON.stringify(item) : String(item);
        list.appendChild(li);
      });
      value.appendChild(list);
    } else {
      const type = ctx.types[k];
      let text;
      if (type === "timestamp" && v) { const d = new Date(v); text = Number.isNaN(d.getTime()) ? String(v) : d.toISOString(); }
      else if (type === "geometry" || isGeometryObject(v)) text = geometrySummary(v);
      else text = String(v);
      if (ctx.units[k]) text += " " + ctx.units[k];
      value.textContent = text;
      if (ctx.conf[k] != null && ctx.conf[k] !== "") {
        const bar = document.createElement("span");
        bar.className = "c-feature-inspector__confidence";
        bar.setAttribute("role", "img");
        bar.setAttribute("aria-label", `Confidence ${ctx.conf[k]}`);
        bar.dataset.confidence = String(ctx.conf[k]);
        value.appendChild(document.createTextNode(" "));
        value.appendChild(bar);
      }
    }
    field.appendChild(label);
    field.appendChild(value);
    container.appendChild(field);
  }
}
/** Compact one-line summary of a geometry object (R34-167). */
function geometrySummary(v) {
  if (!v || typeof v !== "object") return String(v);
  if (v.type === "Point" && Array.isArray(v.coordinates)) return `Point (${v.coordinates.join(", ")})`;
  if (Array.isArray(v.coordinates)) return `${v.type || "Geometry"} (${v.coordinates.length} pts)`;
  return v.type || "Geometry";
}
class ContourFeatureInspector extends ContourBase {
    static get observed() { return ["title", "open", "data", "actions", "units", "types", "confidence"]; }
    static get properties() { return { title: { attribute: "title" }, open: { attribute: "open", type: Boolean }, data: { attribute: "data" }, units: { attribute: "units" }, types: { attribute: "types" }, confidence: { attribute: "confidence" } }; }
    render() {
      clearJsonError(this);
      this.classList.add("c-feature-inspector");
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (this.getAttribute("title")) this.setAttribute("aria-label", this.getAttribute("title"));
// open="false" closes; presence alone is not open.
      const openAttr = this.getAttribute("open");
      const open = openAttr !== null && openAttr !== "false";
      if (open) this.setAttribute("open", "");
      else this.removeAttribute("open");
      const head = this.ensure(".c-feature-inspector__head", () => { const el = document.createElement("div"); el.className = "c-feature-inspector__head"; return el; });
      const title = this.ensure(".c-feature-inspector__title", () => { const el = document.createElement("span"); el.className = "c-feature-inspector__title"; return el; });
      // resolve the title through labels i18n like other chrome text.
      title.textContent = labelText(this, "title", this.getAttribute("title") || "Feature inspector");
      const body = this.ensure(".c-feature-inspector__body", () => { const el = document.createElement("div"); el.className = "c-feature-inspector__body"; return el; });
      const fields = this.querySelectorAll(".c-feature-inspector__field");
      fields.forEach((f) => f.remove());
      const data = this.getAttribute("data");
      if (data) {
        try {
          const parsed = JSON.parse(data);
// R34-167: rich field schema. A plain object becomes a group (recursive), an
// array becomes a list, and a scalar is formatted by `types` (timestamp/
// geometry), suffixed by `units`, and badged with `confidence`.
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            const units = parseJsonMap(this.getAttribute("units"));
            const types = parseJsonMap(this.getAttribute("types"));
            const conf = parseJsonMap(this.getAttribute("confidence"));
            addInspectorFields(body, parsed, { units, types, conf }, 0);
          }
        } catch (e) { warnBadJson(this, "attribute", e); renderJsonError(this, "feature-inspector", "data"); }
      }
      const actions = this.ensure(".c-feature-inspector__actions", () => { const el = document.createElement("div"); el.className = "c-feature-inspector__actions"; return el; });
// Empty actions strip could never fire contour:inspect-action; `actions` fills it.
      Array.from(actions.querySelectorAll("[data-inspect-action]")).forEach((n) => n.remove());
      const actionsAttr = this.getAttribute("actions");
      if (actionsAttr) {
        try {
          const list = JSON.parse(actionsAttr);
          if (Array.isArray(list)) {
            list.forEach((it) => {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "c-btn c-btn--sm c-feature-inspector__action";
              btn.setAttribute("data-inspect-action", "");
              btn.textContent = typeof it === "string" ? it : (it && (it.label || it.action)) || "";
              if (it && typeof it === "object" && it.value !== undefined) btn.setAttribute("data-action", String(it.value));
              actions.appendChild(btn);
            });
          }
        } catch (e) { warnBadJson(this, "attribute", e); renderJsonError(this, "feature-inspector", "actions"); }
      }
// hide strip when empty; authored buttons stay (generated nodes only).
      actions.style.display = actions.hasChildNodes() ? "" : "none";
    }
    enhance() {
      if (this._wiredFeatureInspector) return;
      this._wiredFeatureInspector = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!btn || !this.contains(btn)) return;
        this.dispatchEvent(new CustomEvent("contour:inspect-action", { bubbles: true, composed: true, detail: { label: btn.textContent || "", value: btn.getAttribute("data-action") || "" } }));
      });
    }
  }
  define("contour-feature-inspector", ContourFeatureInspector);
function getWidgets(host) {
  return Array.from(host.children).filter((el) => el.nodeType === 1 && !el.classList.contains("c-dash-toolbar"));
}
function renderSpatialNav(host) {
  if (!host.hasAttribute("data-spatial-nav")) return;
  // R37-104: roving-tabindex group, NOT an ARIA grid — gridcell requires a
  // row parent (axe aria-required-parent), and dashboard widgets are direct
  // CSS-grid children, so wrapping them in rows would break the layout.
  // The group + roving tabindex carries the pattern; each widget keeps its
  // own heading/content as its accessible name.
  host.setAttribute("role", "group");
  host.setAttribute("tabindex", "0");
  const widgets = getWidgets(host);
  widgets.forEach((w, i) => {
    w.setAttribute("tabindex", i === 0 ? "0" : "-1");
  });
}
function enhanceSpatialNav(host) {
  if (host._wiredSpatialNav) return;
  host._wiredSpatialNav = true;
  host.addEventListener("keydown", (e) => onKeyDown(host, e));
  host.addEventListener("focusin", (e) => onFocusIn(host, e));
}
function onFocusIn(host, e) {
  if (!host.hasAttribute("data-spatial-nav")) return;
  const target = e.target;
  const widgets = getWidgets(host);
  const widget = widgets.find((w) => w === target);
  if (widget) widgets.forEach((w) => w.setAttribute("tabindex", w === widget ? "0" : "-1"));
}
function onKeyDown(host, e) {
  if (!host.hasAttribute("data-spatial-nav")) return;
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const target = e.target;
  const tag = target.tagName.toLowerCase();
  const isInput = tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
  if (isInput) return;
  const widgets = getWidgets(host);
  if (!widgets.length) return;
  const focusedWidget = widgets.find((w) => w === target || w.contains(target));
  if (!focusedWidget) return;
  const widgetRects = widgets.map((w) => ({ el: w, rect: w.getBoundingClientRect() }));
  const currentRect = focusedWidget.getBoundingClientRect();
  let nextWidget = null;
  switch (e.key) {
    case "ArrowRight":
    case "ArrowLeft":
    case "ArrowUp":
    case "ArrowDown":
      e.preventDefault();
      nextWidget = findNearestWidget(widgetRects, focusedWidget, currentRect, e.key, isRtl(host));
      if (nextWidget) {
        widgets.forEach((w) => w.setAttribute("tabindex", w === nextWidget ? "0" : "-1"));
        nextWidget.focus();
      }
      break;
    case "Enter":
    case " ":
      if (target === focusedWidget) {
        e.preventDefault();
        diveIntoWidget(focusedWidget);
      }
      break;
    case "Escape":
      if (target !== focusedWidget) {
        e.preventDefault();
        focusedWidget.focus();
      }
      break;
  }
}
function findNearestWidget(widgetRects, focusedWidget, currentRect, direction, rtl) {
  const cx = currentRect.left + currentRect.width / 2;
  const cy = currentRect.top + currentRect.height / 2;
  let best = null;
  let bestScore = Infinity;
  for (const { el, rect } of widgetRects) {
    if (el === focusedWidget) continue;
    const tx = rect.left + rect.width / 2;
    const ty = rect.top + rect.height / 2;
    const dx = tx - cx;
    const dy = ty - cy;
    let aligned = false;
    switch (direction) {
      case "ArrowRight": aligned = rtl ? dx < -1 : dx > 1; break;
      case "ArrowLeft": aligned = rtl ? dx > 1 : dx < -1; break;
      case "ArrowDown": aligned = dy > 1; break;
      case "ArrowUp": aligned = dy < -1; break;
    }
    if (!aligned) continue;
    const ortho = direction === "ArrowRight" || direction === "ArrowLeft" ? Math.abs(dy) : Math.abs(dx);
    const forward = direction === "ArrowRight" ? (rtl ? -dx : dx) : direction === "ArrowLeft" ? (rtl ? dx : -dx) : direction === "ArrowDown" ? dy : -dy;
    if (forward <= 0) continue;
    const score = forward * 10 + ortho;
    if (score < bestScore) { bestScore = score; best = el; }
  }
  return best;
}
function diveIntoWidget(widget) {
  const focusable = widget.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
  if (focusable) { widget.setAttribute("tabindex", "-1"); focusable.focus(); }
}
function applySpatialNav(host) {
  if (!host || host._spatialNavApplied) return;
  host._spatialNavApplied = true;
  renderSpatialNav(host);
  enhanceSpatialNav(host);
  const obs = new MutationObserver(() => renderSpatialNav(host));
  obs.observe(host, { attributes: true, attributeFilter: ["data-spatial-nav"] });
  host._spatialNavObs = obs;
}
if (typeof document !== "undefined") {
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "attributes" && m.attributeName === "data-spatial-nav") {
        const el = m.target;
        if (el.hasAttribute("data-spatial-nav")) applySpatialNav(el);
      }
    }
    for (const m of mutations) {
      if (m.type === "childList") {
        for (const node of m.removedNodes) {
          if (node.nodeType === 1 && node._spatialNavObs) { node._spatialNavObs.disconnect(); node._spatialNavObs = null; node._spatialNavApplied = false; }
        }
        for (const node of m.addedNodes) {
          if (node.nodeType === 1) {
            if (node.hasAttribute("data-spatial-nav")) applySpatialNav(node);
            node.querySelectorAll?.("[data-spatial-nav]").forEach(applySpatialNav);
          }
        }
      }
    }
  });
  observer.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["data-spatial-nav"], childList: true });
}
export { applySpatialNav };
