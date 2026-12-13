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




// R34-03: a drawer/sheet/dialog is modal by default; `mode="inline"` opts out
// of aria-modal, sibling inerting and the scroll lock (an inline panel is part
// of the page flow, not a modal takeover).
function overlayIsModal(host) {
  return host.getAttribute("mode") !== "inline";
}
// U-12: a shared open-overlay stack. Nested overlays (a dialog inside a drawer,
// a sheet inside a dialog) must close only the topmost on Escape — without this a
// single Escape bubbled to every ancestor overlay and closed them all. Each
// overlay pushes on open and pops on close; the Escape handler acts only when it
// is the top of the stack, and stops the event so an ancestor handler never runs.
const overlayStack = [];
function overlayPush(host) {
  const i = overlayStack.indexOf(host);
  if (i >= 0) overlayStack.splice(i, 1);
  overlayStack.push(host);
}
function overlayPop(host) {
  const i = overlayStack.indexOf(host);
  if (i >= 0) overlayStack.splice(i, 1);
}
function overlayIsTop(host) {
  return overlayStack[overlayStack.length - 1] === host;
}
// U-12: the Escape branch shared by dialog/drawer/sheet. Returns true when the
// event was consumed (so the caller can `return`).
function overlayHandleEscape(host, e) {
  if (e.key !== "Escape") return false;
  if (!overlayIsTop(host)) return true; // a higher overlay owns this Escape
  e.stopPropagation();
  host.close();
  return true;
}
// R31-12: an authored `open` at load displays the modal (CSS [open]) but never
// ran show(), so it was not actually modal — no aria-modal, no inert siblings,
// no focus inside. Engage the modal for an initial open without re-entering
// show() (which returns early while `open` is already set). Idempotent per host.
function engageInitialModal(host) {
  if (!host.hasAttribute("open") || host._modalEngaged) return;
  host._modalEngaged = true;
  host._overlayOpen = true;
  overlayPush(host); // U-12: an initially-open overlay joins the stack.
  host.classList.add("is-open");
  if (overlayIsModal(host)) {
    host.setAttribute("aria-modal", "true");
    modalContain(host, true);
  }
  const focusable = host.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
  if (focusable) { try { focusable.focus(); } catch (e) {} }
  else {
    if (!host.hasAttribute("tabindex")) host.setAttribute("tabindex", "-1");
    try { host.focus(); } catch (e) {}
  }
}
/** R31-34: a later `open` attribute write is the same contract as the property. */
function syncDeclarativeOpen(host, name, newValue, wired) {
  if (name !== "open" || !wired || host._declarativeOpen) return;
  host._declarativeOpen = true;
  try {
    if (newValue !== null && !host._overlayOpen) {
      host.removeAttribute("open");
      host.show();
    } else if (newValue === null && host._overlayOpen) {
      host.close();
    }
  } finally {
    host._declarativeOpen = false;
  }
}
class ContourDialog extends ContourBase {
    static get observed() { return ["title", "size", "heading", "open"]; }
    static get properties() { return { title: { attribute: "title" }, size: { attribute: "size" } }; }
    attributeChangedCallback(name, oldValue, newValue) {
      if (name === "open") { syncDeclarativeOpen(this, name, newValue, this._wiredDialog); return; }
      super.attributeChangedCallback(name, oldValue, newValue);
    }
// Native-dialog parity (R20 T-32): showModal() aliases show(); open routes through show()/close(); returnValue persists.
    showModal() { this.show(); }
    get open() { return this.hasAttribute("open"); }
    set open(v) { if (v) this.show(); else this.close(); }
    render() {
      this.classList.add("c-dialog");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-dialog--")) this.classList.remove(c); });
      const size = this.getAttribute("size");
      if (size) this.classList.add("c-dialog--" + size);
      if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
      const title = this.getAttribute("title");
      let head = this.querySelector(".c-dialog__head");
      if (title) {
        if (!head) {
          head = document.createElement("div");
          head.className = "c-dialog__head";
          const h = document.createElement(headingTag(this, "h2"));
          h.className = "c-dialog__title";
          head.appendChild(h);
          const closeBtn = document.createElement("button");
          closeBtn.className = "c-btn c-btn--icon c-btn--ghost c-dialog__close";
          closeBtn.setAttribute("type", "button");
          closeBtn.setAttribute("aria-label", labelText(this, "close", "Close"));
          setHTML(closeBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-x" /></svg>');
          head.appendChild(closeBtn);
        }
        const h = head.querySelector(".c-dialog__title");
        if (h) { h.textContent = title; if (!h.id) h.id = contourId("contour-dialog-title"); this.setAttribute("aria-labelledby", h.id); }
      }
      if (head && head.parentNode !== this) this.prepend(head);
      // Wrap authored content in a body so it picks up the dialog's padding.
      const body = this.ensure(".c-dialog__body", () => { const el = document.createElement("div"); el.className = "c-dialog__body"; return el; });
      Array.from(this.childNodes).forEach((n) => {
        if (n === body || n === head) return;
        if (n.nodeType === 1 && n.classList && n.classList.contains("c-dialog__head")) return;
        body.appendChild(n);
      });
      if (head && head.parentNode === this) {
        if (body.parentNode !== this) this.insertBefore(body, head.nextSibling);
        else if (head.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_PRECEDING) this.insertBefore(body, head.nextSibling);
      } else {
        if (body.parentNode !== this) this.appendChild(body);
      }
    }
    enhance() {
      if (this._wiredDialog) return;
      this._wiredDialog = true;
      this.returnValue = "";
      // R34-02: the host is a fixed modal, not a native <dialog>, so ::backdrop
      // is a no-op on it. Modal mode owns a real generated scrim instead (an
      // author-supplied native <dialog> keeps its own ::backdrop and skips this).
      this._ensureScrim = () => {
        if (this._overlayScrim || this.querySelector("dialog") || this.tagName === "DIALOG") return;
        const s = document.createElement("div");
        s.className = "c-scrim is-open";
        s.setAttribute("data-contour-overlay-scrim", "");
        s.addEventListener("click", () => this.close());
        document.body.appendChild(s);
        this._overlayScrim = s;
      };
      this._removeScrim = () => {
        if (!this._overlayScrim) return;
        this._overlayScrim.remove();
        this._overlayScrim = null;
      };
      onDispose(this, () => {
        if (this.hasAttribute("open")) modalContain(this, false);
        overlayPop(this); // U-12
        this._removeScrim();
      });
// open attribute is written, never observed — no render re-entry.
      this.show = () => {
        if (this.hasAttribute("open")) return;
        this._overlayOpen = true;
        overlayPush(this); // U-12
        this._dialogLastFocus = document.activeElement;
        // Guard our own `open` write: syncDeclarativeOpen would otherwise see the
        // attribute change (aria-modal is not set yet) and re-enter show(), firing
        // contour:open twice and leaking a second modalContain depth.
        this._declarativeOpen = true;
        try { this.setAttribute("open", ""); } finally { this._declarativeOpen = false; }
        this.setAttribute("aria-modal", "true");
        const dlg = this.querySelector("dialog") || (this.tagName === "DIALOG" ? this : null);
        if (dlg && typeof dlg.showModal === "function") { try { dlg.showModal(); } catch (e) {} }
        modalContain(this, true);
        this._ensureScrim();
        // Focus the close button or the first focusable, or the dialog itself.
        const focusable = this.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (focusable) { try { focusable.focus(); } catch (e) {} }
        else {
          if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "-1");
          try { this.focus(); } catch (e) {}
        }
        this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
      };
      this.close = () => {
        // `open` may already be gone when close() is reached through
        // syncDeclarativeOpen (the host removed the attribute first); an engaged
        // modal (aria-modal still set) must still release its inert siblings, or
        // a lower stacked dialog stays inert.
        const wasOpen = this.hasAttribute("open") || this.hasAttribute("aria-modal") || this._overlayOpen;
        this._overlayOpen = false;
        overlayPop(this); // U-12
        const dlg = this.querySelector("dialog") || (this.tagName === "DIALOG" ? this : null);
        if (dlg && typeof dlg.close === "function") dlg.close();
        // Guard our own `open` removal so syncDeclarativeOpen does not re-enter
        // close() (which would double the close event and the modalContain release).
        this._declarativeOpen = true;
        try { if (this.hasAttribute("open")) this.removeAttribute("open"); } finally { this._declarativeOpen = false; }
        this.removeAttribute("aria-modal");
        this._removeScrim();
        if (wasOpen) {
          modalContain(this, false);
          this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
          const last = this._dialogLastFocus;
          if (last && typeof last.focus === "function") {
            try { last.focus(); } catch (e) {}
          }
        }
      };
      this.focus = () => {
        const focusable = this.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (focusable) { try { focusable.focus(); } catch (e) {} }
        else { try { HTMLElement.prototype.focus.call(this); } catch (e) {} }
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-dialog__close") : null;
        if (btn && this.contains(btn)) { this.close(); return; }
        // Backdrop click: clicking the host surface (not its content) closes.
        if (e.target === this) this.close();
      });
// Escape closes only while open; a nested overlay closes only the topmost (U-12).
      this.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.hasAttribute("open")) overlayHandleEscape(this, e);
      });
      engageInitialModal(this);
    }
  }
  define("contour-dialog", ContourDialog);
class ContourAlert extends ContourBase {
    static get observed() { return ["title", "body", "variant", "icon", "closable", "action", "actions", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() {
      return { title: { attribute: "title" }, body: { attribute: "body" }, variant: { attribute: "variant" }, icon: { attribute: "icon" }, closable: { attribute: "closable", type: Boolean }, action: { attribute: "action" }, actions: { attribute: "actions" } };
    }
    render() {
      this.classList.add("c-alert");
// Urgent variants (warning/danger) = alert/assertive; others = status/polite (don't talk over reader).
      const urgent = /^(warning|danger)$/.test(this.getAttribute("variant") || "");
      const role = urgent ? "alert" : "status";
      const live = urgent ? "assertive" : "polite";
// Host-written role/aria-live so loader state announces inside region; authored wins.
      if (!this.hasAttribute("role") || this.getAttribute("role") === this._autoRole) {
        this.setAttribute("role", role);
        this._autoRole = role;
      }
      if (!this.hasAttribute("aria-live") || this.getAttribute("aria-live") === this._autoLive) {
        this.setAttribute("aria-live", live);
        this._autoLive = live;
      }
      wireStates(this);
      loadRemote(this, "title");
      if (renderStates(this, "alert")) return;
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-alert--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-alert--" + variant);
      const iconAttr = this.getAttribute("icon");
      const icon = iconAttr === "none" ? "" : (iconAttr || statusIcon(variant));
      if (icon) {
        const ic = this.ensure(".c-alert__icon", () => { const el = document.createElement("span"); el.className = "c-alert__icon"; return el; });
        if (ic.parentNode === this && this.firstChild !== ic) this.prepend(ic);
        setHTML(ic, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + String(icon).replace(/[^a-zA-Z0-9_-]/g, "") + '" /></svg>');
      } else {
        const ic = this.querySelector(".c-alert__icon");
        if (ic) ic.remove();
      }
      const title = this.getAttribute("title") || (this._remoteData && this._remoteData.title);
      if (title) {
        const t = this.ensure(".c-alert__title", () => { const el = document.createElement("div"); el.className = "c-alert__title"; return el; });
        if (t.parentNode === this && this.firstChild !== t) this.prepend(t);
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-alert__title");
        if (t) t.remove();
      }
      // Authored children move into .c-alert__body (default slot); the `body`
      // attribute is authoritative when present.
      const bodyAttr = this.getAttribute("body");
      const bodyPresent = bodyAttr !== null;
      // U-18: an absent or empty `body` is an explicit clear. The base class lifts
      // the previous `.c-alert__body` text back onto the host before re-render, so
      // that lifted node must not be mistaken for authored content when the `body`
      // attribute is present-but-empty or has been removed. `_alertHadBody` keeps
      // a removed attribute distinguishable from a component that never set one.
      const bodyAuthoritative = bodyPresent || this._alertHadBody === true;
      const authored = Array.from(this.childNodes).filter((n) => {
        // U-9: generated controls (action/close) are NOT authored children. Before
        // this they were folded into the body on re-render, which wiped a changed
        // `body` attribute in place (authored.length was truthy, so the body branch
        // never ran). Excluding them keeps `body` authoritative across re-renders.
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-alert__icon") || n.classList.contains("c-alert__title") || n.classList.contains("c-alert__body") || n.classList.contains("c-alert__action") || n.classList.contains("c-alert__close"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        // U-18: the lifted body text belongs to the `body` attribute, not the slot.
        if (bodyAuthoritative && n.nodeType === 3) return false;
        return true;
      });
      if (bodyAuthoritative) {
        const b = this.ensure(".c-alert__body", () => { const el = document.createElement("div"); el.className = "c-alert__body"; return el; });
        // Present-but-empty clears to ""; a removed attribute also clears.
        b.textContent = bodyPresent ? bodyAttr : "";
      } else if (authored.length) {
        const b = this.ensure(".c-alert__body", () => { const el = document.createElement("div"); el.className = "c-alert__body"; return el; });
        b.textContent = "";
        for (const n of authored) b.appendChild(n);
      } else {
        const b = this.querySelector(".c-alert__body");
        if (b) b.remove();
      }
      this._alertHadBody = bodyPresent;
// Remove stale action buttons on re-render.
      Array.from(this.querySelectorAll(".c-alert__action")).forEach((n) => n.remove());
      const actionsAttr = this.getAttribute("actions");
      let actionList = [];
      if (actionsAttr) {
        try { const parsed = JSON.parse(actionsAttr); if (Array.isArray(parsed)) actionList = parsed.map((x) => String(x)); } catch (e) { actionList = [actionsAttr]; }
      } else {
        const single = this.getAttribute("action");
        if (single) actionList = [single];
      }
      actionList.forEach((label) => {
        const a = document.createElement("button");
        a.className = "c-btn c-btn--sm c-alert__action";
        a.type = "button";
        a.setAttribute("data-alert-action", "");
        a.textContent = label;
        this.appendChild(a);
      });
      if (flagOn(this, "closable")) {
        this.ensure(".c-alert__close", () => {
          const btn = document.createElement("button");
          btn.className = "c-alert__close";
          btn.type = "button";
          btn.setAttribute("aria-label", labelText(this, "close", "Close"));
          btn.textContent = "×";
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-alert__close");
        if (btn) btn.remove();
      }
      if (!title && !bodyAttr && !icon && !authored.length) {
        renderEmpty(this, "alert");
      }
    }
  }
  ContourAlert.prototype.enhance = function() {
    if (this._wiredAlert) return;
    this._wiredAlert = true;
    this.addEventListener("click", (e) => {
      const actionBtn = e.target && e.target.closest ? e.target.closest(".c-alert__action") : null;
      if (actionBtn && this.contains(actionBtn)) {
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("contour:action", { bubbles: true, composed: true, detail: { label: actionBtn.textContent.trim() } }));
        return;
      }
      const btn = e.target && e.target.closest ? e.target.closest(".c-alert__close") : null;
      if (!btn || !this.contains(btn)) return;
      e.preventDefault();
      this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
      this.remove();
    });
    // R33-110: swipe-to-dismiss for closable alerts (cards). A horizontal drag
    // past 80 px dismisses; a shorter drag snaps back. `touch-action: pan-y`
    // keeps vertical scroll; a tap still reaches the inner buttons.
    let swipe = null;
    const onMove = (e) => {
      if (!swipe) return;
      const dx = e.clientX - swipe.x;
      swipe.dx = dx;
      if (!swipe.active && Math.abs(dx) > 8) { swipe.active = true; this.classList.add("is-swiping"); }
      if (swipe.active) this.style.transform = "translateX(" + dx + "px)";
    };
    const endSwipe = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", endSwipe);
      window.removeEventListener("pointercancel", endSwipe);
      if (!swipe) return;
      const { dx, active } = swipe;
      swipe = null;
      this.classList.remove("is-swiping");
      this.style.removeProperty("transform");
      if (active && Math.abs(dx) > 80) {
        this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
        this.remove();
      }
    };
    this.addEventListener("pointerdown", (e) => {
      if (!flagOn(this, "closable")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      swipe = { x: e.clientX, dx: 0, active: false };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", endSwipe);
      window.addEventListener("pointercancel", endSwipe);
    });
    onDispose(this, () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", endSwipe);
      window.removeEventListener("pointercancel", endSwipe);
    });
  };
define("contour-alert", ContourAlert);
class ContourDisclosure extends ContourBase {
    static get observed() { return ["summary", "icon"]; }
    static get properties() { return { summary: { attribute: "summary" }, icon: { attribute: "icon" } }; }
    disconnectedCallback() { this._disclosureContent = null; super.disconnectedCallback(); }
    connectedCallback() {
      if (this.innerHTML.trim() && !this._disclosureContent) {
        this._disclosureContent = this.innerHTML;
      }
      super.connectedCallback();
    }
    attributeChangedCallback(name, oldValue, newValue) {
// Preserve authored content before base reset removes generated container.
      const details = this.querySelector("details");
      if (details) {
        const body = details.querySelector(".c-disclosure__body");
        if (body) this._disclosureContent = body.innerHTML;
      } else if (this.innerHTML.trim()) {
        this._disclosureContent = this.innerHTML;
      }
      super.attributeChangedCallback(name, oldValue, newValue);
    }
    render() {
      this.classList.add("c-disclosure");
      const summary = this.getAttribute("summary");
      const icon = this.getAttribute("icon");
      if (summary) {
        let captured = this.innerHTML.trim() ? this.innerHTML : (this._disclosureContent || "");
        if (captured.trim()) this._disclosureContent = captured;
        const details = this.ensure("details", () => {
          const d = document.createElement("details");
           const summ = document.createElement("summary");
           summ.className = "c-disclosure__summary";
           if (icon) {
            const ic = document.createElement("span");
            ic.className = "c-disclosure__icon";
            setHTML(ic, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + String(icon).replace(/[^a-zA-Z0-9_-]/g, "") + '" /></svg>');
            summ.appendChild(ic);
          }
          summ.appendChild(document.createTextNode(summary));
          d.appendChild(summ);
          const content = document.createElement("div");
          content.className = "c-disclosure__body";
          setHTML(content, captured);
          d.appendChild(content);
          return d;
        });
        const summ = details.querySelector("summary");
        if (summ) {
          const ic = summ.querySelector(".c-disclosure__icon");
          if (icon && !ic) {
            const newIc = document.createElement("span");
            newIc.className = "c-disclosure__icon";
            setHTML(newIc, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + String(icon).replace(/[^a-zA-Z0-9_-]/g, "") + '" /></svg>');
            summ.insertBefore(newIc, summ.firstChild);
          } else if (!icon && ic) {
            ic.remove();
          }
          const textNodes = Array.from(summ.childNodes).filter(n => n.nodeType === 3);
          textNodes.forEach(n => n.remove());
          summ.appendChild(document.createTextNode(summary));
        }
        const body = details.querySelector(".c-disclosure__body");
        if (body) setHTML(body, captured);
        if (details.parentNode !== this) { setHTML(this, ""); this.appendChild(details); }
      } else {
        const details = this.querySelector("details");
        if (details) details.remove();
      }
    }
    enhance() {
      if (this._wiredDisclosure) return;
      this._wiredDisclosure = true;
      // Find-in-page (P7): beforematch opens the disclosure so the match is revealed.
      this.addEventListener("beforematch", () => { const d = this.querySelector("details"); if (d) d.open = true; });
      this.addEventListener("toggle", (e) => {
        const t = e.target;
        if (t && t.tagName === "DETAILS") {
          this.dispatchEvent(new CustomEvent("contour:toggle", { detail: { open: t.open }, bubbles: true, composed: true }));
        }
      }, true);
    }
  }
  define("contour-disclosure", ContourDisclosure);
class ContourCallout extends ContourBase {
    static get observed() { return ["variant", "title", "icon", "closable"]; }
    static get properties() { return { variant: { attribute: "variant" }, title: { attribute: "title" }, icon: { attribute: "icon" }, closable: { attribute: "closable", type: Boolean } }; }
    render() {
      this.classList.add("c-callout");
      if (!this.hasAttribute("role")) this.setAttribute("role", "note");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Callout");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-callout--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-callout--" + variant);
      const iconAttr = this.getAttribute("icon");
      const icon = iconAttr === "none" ? "" : (iconAttr || statusIcon(variant));
      if (icon) {
        const ic = this.ensure(".c-callout__icon", () => { const el = document.createElement("span"); el.className = "c-callout__icon"; return el; });
        if (ic.parentNode === this && this.firstChild !== ic) this.prepend(ic);
        setHTML(ic, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + String(icon).replace(/[^a-zA-Z0-9_-]/g, "") + '" /></svg>');
      } else {
        const ic = this.querySelector(".c-callout__icon");
        if (ic) ic.remove();
      }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-callout__title", () => { const el = document.createElement("div"); el.className = "c-callout__title"; return el; });
        if (t.parentNode === this && this.firstChild !== t) this.prepend(t);
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-callout__title");
        if (t) t.remove();
      }
      if (flagOn(this, "closable")) {
        this.ensure(".c-callout__close", () => {
          const btn = document.createElement("button");
          btn.className = "c-callout__close";
          btn.type = "button";
          btn.setAttribute("aria-label", labelText(this, "close", "Close"));
          btn.textContent = "×";
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-callout__close");
        if (btn) btn.remove();
      }
    }
  }
  ContourCallout.prototype.enhance = function() {
    if (this._wiredCallout) return;
    this._wiredCallout = true;
    this.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest(".c-callout__close") : null;
      if (!btn || !this.contains(btn)) return;
      e.preventDefault();
      this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
      this.remove();
    });
  };
  define("contour-callout", ContourCallout);
/**
 * Empty-state copy by cause (R34-175). A dashboard empty state names the
 * condition that produced it; the author's own title/body/action override any
 * entry. `empty` is the neutral fallback for an unknown state.
 */
const EMPTY_STATE_COPY = {
  empty: { title: "No data yet", body: "There is nothing to show here yet.", action: "" },
  filtered: { title: "Nothing matches", body: "Try clearing some filters.", action: "Clear filters" },
  selection: { title: "No selection", body: "Select one or more items to see details.", action: "" },
  viewport: { title: "Nothing in view", body: "Pan or zoom to an area with data.", action: "" },
  "saved-view": { title: "No saved view", body: "Save this view to return to it later.", action: "" },
  permission: { title: "No access", body: "You do not have permission to see this.", action: "" },
  setup: { title: "Not set up yet", body: "Finish setup to see data here.", action: "" },
  error: { title: "Could not load", body: "Check your connection and try again.", action: "Retry" },
};
class ContourEmpty extends ContourBase {
    static get observed() { return ["state", "title", "body", "action", "icon", "illustration", "heading"]; }
    static get properties() { return { state: { attribute: "state" }, title: { attribute: "title" }, body: { attribute: "body" }, action: { attribute: "action" }, icon: { attribute: "icon" }, illustration: { attribute: "illustration" } }; }
    render() {
      this.classList.add("c-empty");
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      const state = this.getAttribute("state") || "empty";
      // R34-175: split the generic empty state by cause, so a dashboard says
      // which condition produced it (nothing selected, nothing in the viewport,
      // a filter that excluded everything, no saved view, no permission, not
      // set up) instead of one "No data" for all six. Author title/body/action
      // still win; the map only fills the gaps.
      const copy = EMPTY_STATE_COPY[state] || EMPTY_STATE_COPY.empty;
      const title = this.getAttribute("title") || copy.title;
      const body = this.getAttribute("body") || copy.body;
      const action = this.getAttribute("action") || copy.action;
      const illustration = this.getAttribute("illustration");
      // R33-120: with no explicit icon or illustration, fall back to the brand
      // mark (i-mark) — a restrained default that reuses the existing glyph.
      const icon = this.getAttribute("icon") || (illustration ? "" : "i-mark");
      if (icon) {
        const ic = this.ensure(".c-empty__icon", () => { const el = document.createElement("span"); el.className = "c-empty__icon"; return el; });
        setHTML(ic, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + String(icon).replace(/[^a-zA-Z0-9_-]/g, "") + '" /></svg>');
      } else {
        const ic = this.querySelector(".c-empty__icon");
        if (ic) ic.remove();
      }
      if (illustration) {
        const il = this.ensure(".c-empty__illustration", () => { const el = document.createElement("div"); el.className = "c-empty__illustration"; return el; });
        setHTML(il, sanitizeHtml(illustration));
      } else {
        const il = this.querySelector(".c-empty__illustration");
        if (il) il.remove();
      }
      if (title) {
        const t = this.ensure(".c-empty__title", () => { const el = document.createElement(headingTag(this, "h3")); el.className = "c-empty__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-empty__title");
        if (t) t.remove();
      }
      if (body) {
        const b = this.ensure(".c-empty__text", () => { const el = document.createElement("p"); el.className = "c-empty__text"; return el; });
        b.textContent = body;
      } else {
        const b = this.querySelector(".c-empty__text");
        if (b) b.remove();
      }
      if (action) {
            // empty state: real .c-btn action, hooked via data-empty-action.
        const a = this.ensure("button.c-btn[data-empty-action]", () => {
          const el = document.createElement("button");
          el.className = "c-btn c-btn--primary";
          el.type = "button";
          el.setAttribute("data-empty-action", "");
          return el;
        });
        a.textContent = action;
      } else {
        const a = this.querySelector("[data-empty-action]");
        if (a) a.remove();
      }
    }
    enhance() {
// Interaction in behaviours.mjs; one impl so layers can't drift.
      wireRemovable(this);
    }
  }
  define("contour-empty", ContourEmpty);
class ContourFaq extends ContourBase {
    static get observed() { return ["question", "answer", "items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { question: { attribute: "question" }, answer: { attribute: "answer" }, items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-faq");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "faq")) return;
      const items = remoteData(this, "items");
      const question = this.getAttribute("question");
      const answer = this.getAttribute("answer");
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-faq__item"));
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
          Array.from(this.querySelectorAll(".c-faq__item")).forEach((n) => n.remove());
          parsed.forEach((it, i) => {
// Native details+summary; [open] styling and marker hiding apply. First item opens.
            const item = document.createElement("details");
            item.className = "c-faq__item";
            if (i === 0) item.setAttribute("open", "");
            const q = document.createElement("summary");
            q.className = "c-faq__question";
            q.textContent = typeof it === "string" ? it : (it.question || it.q || "");
            const sign = document.createElement("span");
            sign.className = "c-faq__sign";
            sign.setAttribute("aria-hidden", "true");
            setHTML(sign, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-plus" /></svg>');
            q.appendChild(sign);
            item.appendChild(q);
            const a = document.createElement("div");
            a.className = "c-faq__answer";
            a.textContent = typeof it === "string" ? "" : (it.answer || it.a || "");
            item.appendChild(a);
            this.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
       } else if (!items) {
         if (!question && !answer) {
           renderEmpty(this, "faq");
         } else {
           const item = this.ensure("details.c-faq__item", () => { const el = document.createElement("details"); el.className = "c-faq__item"; return el; });
           if (!item.hasAttribute("open")) item.setAttribute("open", "");
           const q = this.ensure("summary.c-faq__question", () => { const el = document.createElement("summary"); el.className = "c-faq__question"; return el; }, item);
           q.textContent = question || "";
           const sign = this.ensure(".c-faq__sign", () => { const el = document.createElement("span"); el.className = "c-faq__sign"; return el; }, q);
           sign.setAttribute("aria-hidden", "true");
           setHTML(sign, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-plus" /></svg>');
           const a = this.ensure(".c-faq__answer", () => { const el = document.createElement("div"); el.className = "c-faq__answer"; return el; }, item);
           a.textContent = answer || "";
         }
       }
    }
  }
define("contour-faq", ContourFaq);
class ContourAccordion extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "exclusive", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, exclusive: { attribute: "exclusive", type: Boolean }, src: { attribute: "src" } }; }
    render() {
// Host is plain container; children carry .c-disclosure styling (no .c-accordion rule).
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "accordion", "Accordion"));
      const authored = Array.from(this.children).filter((n) => n.tagName === "DETAILS");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "accordion")) return;
      const items = remoteData(this, "items");
      if (items && !authored.length) {
        Array.from(this.querySelectorAll("details.c-disclosure")).forEach((d) => d.remove());
        try {
          const parsed = JSON.parse(items);
          parsed.forEach((item) => {
            const details = document.createElement("details");
            details.className = "c-disclosure";
            const summary = document.createElement("summary");
            summary.className = "c-disclosure__summary";
            summary.textContent = item.title || item.question || item.q || item.label || "";
            details.appendChild(summary);
            const body = document.createElement("div");
            body.className = "c-disclosure__body";
            body.textContent = item.body || item.answer || item.a || item.content || "";
            details.appendChild(body);
            this.appendChild(details);
          });
         } catch (e) { warnBadJson(this, "attribute", e); }
       } else if (!items && !authored.length) {
         renderEmpty(this, "accordion");
       }
      // Restore persisted open state (BY-49).
      const persist = this.getAttribute("persist");
      if (persist) {
        let saved = null;
        if (persist === "storage" && this.id) { try { saved = localStorage.getItem("contour-accordion:" + this.id); } catch (e) {} }
        else if (persist === "url") { try { saved = new URLSearchParams(window.location.search).get("c-accordion"); } catch (e) {} }
        if (saved !== null) {
          try {
            const labels = JSON.parse(saved);
            if (Array.isArray(labels)) {
              const want = new Set(labels.map((l) => String(l)));
              Array.from(this.querySelectorAll("details.c-disclosure")).forEach((d) => {
                const summary = d.querySelector("summary");
                const label = (summary ? summary.textContent : "").trim().slice(0, 120);
                if (want.has(label)) d.open = true;
              });
            }
          } catch (e) {}
        }
      }
    }
    enhance() {
      if (this._wiredAccordion) return;
      this._wiredAccordion = true;
       this.addEventListener("toggle", (e) => {
         const t = e.target;
         if (t && t.tagName === "DETAILS") {
           if (t.open && this.hasAttribute("exclusive") && t.closest("contour-accordion") === this) {
             Array.from(this.querySelectorAll("details.c-disclosure")).forEach((d) => {
               if (d !== t && d.closest("contour-accordion") === this) d.open = false;
             });
           }
           this.dispatchEvent(new CustomEvent("contour:toggle", { detail: { open: t.open }, bubbles: true, composed: true }));
           const persist = this.getAttribute("persist");
          if (persist === "storage" && this.id) {
            try {
              const open = [];
              Array.from(this.querySelectorAll("details.c-disclosure")).forEach((d) => { if (d.open) { const s = d.querySelector("summary"); open.push((s ? s.textContent : "").trim().slice(0, 120)); } });
              localStorage.setItem("contour-accordion:" + this.id, JSON.stringify(open));
            } catch (e) {}
          } else if (persist === "url") {
            try {
              const open = [];
              Array.from(this.querySelectorAll("details.c-disclosure")).forEach((d) => { if (d.open) { const s = d.querySelector("summary"); open.push((s ? s.textContent : "").trim().slice(0, 120)); } });
              const url = new URL(window.location.href);
              url.searchParams.set("c-accordion", JSON.stringify(open));
              window.history.replaceState(null, "", url.toString());
            } catch (e) {}
          }
        }
      }, true);
    }
  }
define("contour-accordion", ContourAccordion);
class ContourDrawer extends ContourBase {
    static get observed() { return ["title", "body", "size", "open", "mode"]; }
    static get properties() { return { title: { attribute: "title" }, body: { attribute: "body" }, size: { attribute: "size" }, mode: { attribute: "mode" } }; }
    attributeChangedCallback(name, oldValue, newValue) {
      if (name === "open") { syncDeclarativeOpen(this, name, newValue, this._wiredDrawer); return; }
      super.attributeChangedCallback(name, oldValue, newValue);
    }
    // Native-dialog parity (R20 T-32), same contract as contour-dialog.
    showModal() { this.show(); }
    get open() { return this.hasAttribute("open"); }
    set open(v) { if (v) this.show(); else this.close(); }
    render() {
      this.classList.add("c-drawer");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-drawer--")) this.classList.remove(c); });
      const size = this.getAttribute("size");
      if (size) this.classList.add("c-drawer--" + size);
      if (this.getAttribute("mode") === "docked") this.classList.add("c-drawer--docked");
      if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
      const title = this.getAttribute("title");
      let head = this.querySelector(".c-drawer__head");
      if (title) {
        if (!head) {
          head = document.createElement("div");
          head.className = "c-drawer__head";
          const t = document.createElement("div");
          t.className = "c-drawer__title";
          head.appendChild(t);
          const closeBtn = document.createElement("button");
          closeBtn.className = "c-btn c-btn--icon c-btn--ghost c-drawer__close";
          closeBtn.setAttribute("type", "button");
          closeBtn.setAttribute("aria-label", labelText(this, "close", "Close"));
          setHTML(closeBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-x" /></svg>');
          head.appendChild(closeBtn);
        }
        const t = head.querySelector(".c-drawer__title");
        if (t) { t.textContent = title; if (!t.id) t.id = contourId("contour-drawer-title"); this.setAttribute("aria-labelledby", t.id); }
        if (head.parentNode !== this) this.prepend(head);
      } else if (head) {
        // The generated head is going away, so a label that points at its
        // title would dangle. Drop it only when it names the title we remove.
        const t = head.querySelector(".c-drawer__title");
        if (t && t.id && this.getAttribute("aria-labelledby") === t.id) this.removeAttribute("aria-labelledby");
        head.remove();
      }
          // open state re-derived each render; base restores authored class.
      if (this.hasAttribute("open")) this.classList.add("is-open"); else this.classList.remove("is-open");
          // authored children move into .c-drawer__body; body attr fills if none.
      const body = this.getAttribute("body");
      const authored = Array.from(this.childNodes).filter((n) => {
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-drawer__head") || n.classList.contains("c-drawer__body"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        return true;
      });
      if (authored.length) {
        const el = this.ensure(".c-drawer__body", () => { const e = document.createElement("div"); e.className = "c-drawer__body"; return e; });
        for (const n of authored) el.appendChild(n);
      } else if (body) {
        const el = this.ensure(".c-drawer__body", () => { const e = document.createElement("div"); e.className = "c-drawer__body"; return e; });
        setHTML(el, sanitizeHtml(body));
      } else {
        const b = this.querySelector(".c-drawer__body");
        if (b) b.remove();
      }
    }
    enhance() {
      if (this._wiredDrawer) return;
      this._wiredDrawer = true;
      this.returnValue = "";
      onDispose(this, () => { if (this.hasAttribute("open")) modalContain(this, false); });
      this._drawerLastFocus = null;
      // R34-03: modal mode owns a generated scrim (the panel can look open
      // without a backdrop otherwise); inline mode never creates one.
      this._ensureScrim = () => {
        if (this._overlayScrim) return;
        const s = document.createElement("div");
        s.className = "c-scrim is-open";
        s.setAttribute("data-contour-overlay-scrim", "");
        s.addEventListener("click", () => this.close());
        document.body.appendChild(s);
        this._overlayScrim = s;
      };
      this._removeScrim = () => {
        if (!this._overlayScrim) return;
        this._overlayScrim.remove();
        this._overlayScrim = null;
      };
      onDispose(this, () => {
        if (this.hasAttribute("open") || this._overlayOpen) modalContain(this, false);
        overlayPop(this); // U-12
        this._removeScrim();
      });
      this.show = () => {
        if (this.hasAttribute("open")) return;
        this._overlayOpen = true;
        overlayPush(this); // U-12
        this._drawerLastFocus = document.activeElement;
        // Guard our own `open` write (see ContourDialog.show): re-entry doubles
        // contour:open and leaks a modalContain depth.
        this._declarativeOpen = true;
        try { this.setAttribute("open", ""); } finally { this._declarativeOpen = false; }
        this.classList.add("is-open");
        // R34-03: only modal mode takes over the page (aria-modal + inert
        // siblings + scroll lock + scrim); inline mode is page furniture.
        if (overlayIsModal(this)) {
          this.setAttribute("aria-modal", "true");
          modalContain(this, true);
          this._ensureScrim();
        } else {
          this.removeAttribute("aria-modal");
        }
        const focusable = this.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (focusable) { try { focusable.focus(); } catch (e) {} }
        this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
      };
      this.close = () => {
        // `open` may already be gone via syncDeclarativeOpen; an engaged modal
        // (or an open inline panel) must still release its state.
        if (!this.hasAttribute("open") && !this._overlayOpen) return;
        this._overlayOpen = false;
        overlayPop(this); // U-12
        // Guard our own `open` removal (see ContourDialog.close): re-entry
        // doubles the close event and the modalContain release.
        this._declarativeOpen = true;
        try { this.removeAttribute("open"); } finally { this._declarativeOpen = false; }
        this.classList.remove("is-open");
        if (overlayIsModal(this)) {
          this.removeAttribute("aria-modal");
          modalContain(this, false);
        }
        this._removeScrim();
        this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
        const last = this._drawerLastFocus;
        if (last && typeof last.focus === "function") { try { last.focus(); } catch (e) {} }
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-drawer__close") : null;
        if (btn && this.contains(btn)) { this.close(); return; }
        if (e.target === this) this.close();
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.hasAttribute("open")) overlayHandleEscape(this, e);
      });
      // Swipe-to-close (deferred P3): horizontal swipe past threshold closes.
      let touchStartX = 0, touchStartY = 0;
      this.addEventListener("touchstart", (e) => {
        if (!this.hasAttribute("open")) return;
        const t = e.touches && e.touches[0];
        if (t) { touchStartX = t.clientX; touchStartY = t.clientY; }
      }, { passive: true });
      this.addEventListener("touchend", (e) => {
        if (!this.hasAttribute("open")) return;
        const t = e.changedTouches && e.changedTouches[0];
        if (!t) return;
        const dx = t.clientX - touchStartX;
        const dy = t.clientY - touchStartY;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) this.close();
      }, { passive: true });
      engageInitialModal(this);
    }
  }
  define("contour-drawer", ContourDrawer);
class ContourSheet extends ContourBase {
    static get observed() { return ["title", "body", "size", "open", "mode"]; }
    static get properties() { return { title: { attribute: "title" }, body: { attribute: "body" }, size: { attribute: "size" }, mode: { attribute: "mode" } }; }
    attributeChangedCallback(name, oldValue, newValue) {
      if (name === "open") { syncDeclarativeOpen(this, name, newValue, this._wiredSheet); return; }
      super.attributeChangedCallback(name, oldValue, newValue);
    }
    // Native-dialog parity (R20 T-32), same contract as contour-dialog.
    showModal() { this.show(); }
    get open() { return this.hasAttribute("open"); }
    set open(v) { if (v) this.show(); else this.close(); }
    render() {
      this.classList.add("c-sheet");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-sheet--")) this.classList.remove(c); });
      const size = this.getAttribute("size");
      if (size) this.classList.add("c-sheet--" + size);
      if (this.getAttribute("mode") === "docked") this.classList.add("c-sheet--docked");
      if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
      const title = this.getAttribute("title");
      let head = this.querySelector(".c-sheet__head");
      if (title) {
        if (!head) {
          head = document.createElement("div");
          head.className = "c-sheet__head";
          const t = document.createElement("div");
          t.className = "c-sheet__title";
          head.appendChild(t);
          const closeBtn = document.createElement("button");
          closeBtn.className = "c-btn c-btn--icon c-btn--ghost c-sheet__close";
          closeBtn.setAttribute("type", "button");
          closeBtn.setAttribute("aria-label", labelText(this, "close", "Close"));
          setHTML(closeBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-x" /></svg>');
          head.appendChild(closeBtn);
        }
        const t = head.querySelector(".c-sheet__title");
        if (t) { t.textContent = title; if (!t.id) t.id = contourId("contour-sheet-title"); this.setAttribute("aria-labelledby", t.id); }
        if (head.parentNode !== this) this.prepend(head);
      } else if (head) {
        // The generated head is going away, so a label that points at its
        // title would dangle. Drop it only when it names the title we remove.
        const t = head.querySelector(".c-sheet__title");
        if (t && t.id && this.getAttribute("aria-labelledby") === t.id) this.removeAttribute("aria-labelledby");
        head.remove();
      }
          // open state re-derived each render (see drawer).
      if (this.hasAttribute("open")) this.classList.add("is-open"); else this.classList.remove("is-open");
          // authored children move into .c-sheet__body; body attr fills if none.
      const body = this.getAttribute("body");
      const authored = Array.from(this.childNodes).filter((n) => {
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-sheet__head") || n.classList.contains("c-sheet__body"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        return true;
      });
      if (authored.length) {
        const el = this.ensure(".c-sheet__body", () => { const e = document.createElement("div"); e.className = "c-sheet__body"; return e; });
        for (const n of authored) el.appendChild(n);
      } else if (body) {
        const el = this.ensure(".c-sheet__body", () => { const e = document.createElement("div"); e.className = "c-sheet__body"; return e; });
        setHTML(el, sanitizeHtml(body));
      } else {
        const b = this.querySelector(".c-sheet__body");
        if (b) b.remove();
      }
    }
    enhance() {
      if (this._wiredSheet) return;
      this._wiredSheet = true;
      this.returnValue = "";
      onDispose(this, () => { if (this.hasAttribute("open")) modalContain(this, false); });
      this._sheetLastFocus = null;
      // R34-03: modal sheet owns a generated scrim; inline sheet never does.
      this._ensureScrim = () => {
        if (this._overlayScrim) return;
        const s = document.createElement("div");
        s.className = "c-scrim is-open";
        s.setAttribute("data-contour-overlay-scrim", "");
        s.addEventListener("click", () => this.close());
        document.body.appendChild(s);
        this._overlayScrim = s;
      };
      this._removeScrim = () => {
        if (!this._overlayScrim) return;
        this._overlayScrim.remove();
        this._overlayScrim = null;
      };
      onDispose(this, () => {
        if (this.hasAttribute("open") || this._overlayOpen) modalContain(this, false);
        overlayPop(this); // U-12
        this._removeScrim();
      });
      this.show = () => {
        if (this.hasAttribute("open")) return;
        this._overlayOpen = true;
        overlayPush(this); // U-12
        this._sheetLastFocus = document.activeElement;
        // Guard our own `open` write (see ContourDialog.show): re-entry doubles
        // contour:open and leaks a modalContain depth.
        this._declarativeOpen = true;
        try { this.setAttribute("open", ""); } finally { this._declarativeOpen = false; }
        this.classList.add("is-open");
        if (overlayIsModal(this)) {
          this.setAttribute("aria-modal", "true");
          modalContain(this, true);
          this._ensureScrim();
        } else {
          this.removeAttribute("aria-modal");
        }
        const focusable = this.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (focusable) { try { focusable.focus(); } catch (e) {} }
        this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
      };
      this.close = () => {
        // `open` may already be gone via syncDeclarativeOpen; an engaged modal
        // (or an open inline panel) must still release its state.
        if (!this.hasAttribute("open") && !this._overlayOpen) return;
        this._overlayOpen = false;
        overlayPop(this); // U-12
        // Guard our own `open` removal (see ContourDialog.close): re-entry
        // doubles the close event and the modalContain release.
        this._declarativeOpen = true;
        try { this.removeAttribute("open"); } finally { this._declarativeOpen = false; }
        this.classList.remove("is-open");
        if (overlayIsModal(this)) {
          this.removeAttribute("aria-modal");
          modalContain(this, false);
        }
        this._removeScrim();
        this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
        const last = this._sheetLastFocus;
        if (last && typeof last.focus === "function") { try { last.focus(); } catch (e) {} }
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-sheet__close") : null;
        if (btn && this.contains(btn)) { this.close(); return; }
        if (e.target === this) this.close();
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.hasAttribute("open")) overlayHandleEscape(this, e);
      });
      // Swipe-to-close (deferred P3): vertical swipe down past threshold closes.
      let touchStartY = 0, touchStartX = 0;
      this.addEventListener("touchstart", (e) => {
        if (!this.hasAttribute("open")) return;
        const t = e.touches && e.touches[0];
        if (t) { touchStartX = t.clientX; touchStartY = t.clientY; }
      }, { passive: true });
      this.addEventListener("touchend", (e) => {
        if (!this.hasAttribute("open")) return;
        const t = e.changedTouches && e.changedTouches[0];
        if (!t) return;
        const dy = t.clientY - touchStartY;
        const dx = t.clientX - touchStartX;
        if (dy > 60 && Math.abs(dy) > Math.abs(dx) * 1.5) this.close();
      }, { passive: true });
      engageInitialModal(this);
    }
  }
  define("contour-sheet", ContourSheet);
class ContourToast extends ContourBase {
    static get observed() { return ["message", "variant", "duration", "action", "icon"]; }
    static get properties() { return { message: { attribute: "message" }, variant: { attribute: "variant" }, duration: { attribute: "duration", type: Number }, action: { attribute: "action" } }; }
    render() {
      this.classList.add("c-toast");
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      if (!this.hasAttribute("aria-live")) this.setAttribute("aria-live", "polite");
      if (!this.hasAttribute("aria-atomic")) this.setAttribute("aria-atomic", "true");
      const message = this.getAttribute("message");
      if (message && !this.hasChildNodes()) {
        this.textContent = message;
      }
      const variant = this.getAttribute("variant");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-toast--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-toast--" + variant);
      const iconAttr = this.getAttribute("icon");
      const icon = iconAttr === "none" ? "" : (iconAttr || statusIcon(variant));
      let ic = this.querySelector(".c-toast__icon");
      if (icon) {
        if (!ic) { ic = document.createElement("span"); ic.className = "c-toast__icon"; }
        setHTML(ic, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + String(icon).replace(/[^a-zA-Z0-9_-]/g, "") + '" /></svg>');
        if (this.firstChild !== ic) this.prepend(ic);
      } else if (ic) {
        ic.remove();
      }
      // Action button (e.g. "Undo"): scaffold from `action` attribute.
      const action = this.getAttribute("action");
      let btn = this.querySelector(".c-toast__action");
      if (action) {
        if (!btn) { btn = document.createElement("button"); btn.className = "c-toast__action"; btn.type = "button"; this.appendChild(btn); }
        btn.textContent = action;
      } else if (btn) {
        btn.remove();
      }
      // R31-65: a toast the reader cannot dismiss is a notification, not a
      // message. The close action is part of the component at every duration.
      let close = this.querySelector(".c-toast__close");
      if (!close) {
        close = document.createElement("button");
        close.className = "c-toast__close";
        close.type = "button";
        close.setAttribute("aria-label", labelText(this, "close", "Close"));
        close.textContent = "×";
        this.appendChild(close);
      }
      // R33-100: auto-dismiss progress bar (hidden when duration is 0).
      let prog = this.querySelector(".c-toast__progress");
      if (this._durationMs() > 0) {
        if (!prog) { prog = document.createElement("span"); prog.className = "c-toast__progress"; prog.setAttribute("aria-hidden", "true"); this.appendChild(prog); }
      } else if (prog) {
        prog.remove();
      }
    }
    enhance() {
      if (this._wiredToast) return;
      this._wiredToast = true;
      this.addEventListener("click", (e) => {
        const close = e.target && e.target.closest ? e.target.closest(".c-toast__close") : null;
        if (close) { e.preventDefault(); this._dismiss(); return; }
        // R33-99: the action button (e.g. "Undo") emits its intent, then dismisses.
        const action = e.target && e.target.closest ? e.target.closest(".c-toast__action") : null;
        if (action) {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:toast-action", { bubbles: true, composed: true, detail: { action: this.getAttribute("action") } }));
          this._dismiss();
        }
      });
      const pause = () => { clearTimeout(this._toastTimer); this._toastTimer = null; };
      this.addEventListener("mouseenter", pause);
      this.addEventListener("focusin", pause);
      this.addEventListener("mouseleave", () => this._arm());
      this.addEventListener("focusout", () => this._arm());
      // R33-110: swipe-to-dismiss. A horizontal drag past the threshold
      // dismisses; a shorter drag snaps back. Vertical scrolling is untouched
      // (`touch-action: pan-y`), and a tap still reaches the inner buttons
      // because the drag only claims the gesture after 8 px of horizontal move.
      let swipe = null;
      const onMove = (e) => {
        if (!swipe) return;
        const dx = e.clientX - swipe.x;
        swipe.dx = dx;
        if (!swipe.active && Math.abs(dx) > 8) { swipe.active = true; this.classList.add("is-swiping"); pause(); }
        if (swipe.active) this.style.transform = "translateX(" + dx + "px)";
      };
      const endSwipe = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", endSwipe);
        window.removeEventListener("pointercancel", endSwipe);
        if (!swipe) return;
        const { dx, active } = swipe;
        swipe = null;
        this.classList.remove("is-swiping");
        this.style.removeProperty("transform");
        if (active && Math.abs(dx) > 80) { this._dismiss(); return; }
        this._arm();
      };
      this.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        swipe = { x: e.clientX, dx: 0, active: false };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", endSwipe);
        window.addEventListener("pointercancel", endSwipe);
      });
      onDispose(this, () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", endSwipe);
        window.removeEventListener("pointercancel", endSwipe);
      });
      this._arm();
      onDispose(this, () => clearTimeout(this._toastTimer));
    }
    _durationMs() {
      const raw = (this._toastDuration != null) ? Number(this._toastDuration) : Number(this.duration);
      if (raw === 0) return 0;
      return raw > 0 ? raw : 4000;
    }
    _arm() {
      clearTimeout(this._toastTimer);
      this._toastTimer = null;
      const ms = this._durationMs();
      // R33-100: the CSS progress bar drains over the same duration.
      if (ms > 0) this.style.setProperty("--toast-ms", ms + "ms");
      else this.style.removeProperty("--toast-ms");
      if (ms > 0) this._toastTimer = setTimeout(() => this._dismiss(), ms);
    }
    _dismiss() {
      clearTimeout(this._toastTimer);
      this._toastTimer = null;
      this.setAttribute("hidden", "");
      this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
    }
    // Re-show a toast (e.g. from a trigger button): paint content directly
    // (no observed-attribute writes, which would re-enter render), un-hide and
    // restart the auto-dismiss timer. A bare toast hides rather than removing
    // itself so a specimen — or a host that re-uses the node — can show it again.
    show(message, opts) {
      const msg = message != null ? String(message) : this.getAttribute("message");
      const variant = (opts && opts.variant) || this.getAttribute("variant");
      const action = (opts && opts.action) || this.getAttribute("action");
      if (msg && !this.hasChildNodes()) this.textContent = msg;
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-toast--")) this.classList.remove(c); });
      if (variant) this.classList.add("c-toast--" + variant);
      let btn = this.querySelector(".c-toast__action");
      if (action) {
        if (!btn) { btn = document.createElement("button"); btn.className = "c-toast__action"; btn.type = "button"; this.appendChild(btn); }
        btn.textContent = action;
      } else if (btn) btn.remove();
      if (opts && opts.duration != null) this._toastDuration = Number(opts.duration);
      this.removeAttribute("hidden");
      this._arm();
    }
  }
  define("contour-toast", ContourToast);
class ContourExpandable extends ContourBase {
    static get observed() { return ["summary"]; }
    static get properties() { return { summary: { attribute: "summary" } }; }
    disconnectedCallback() { this._expandableContent = null; super.disconnectedCallback(); }
    connectedCallback() {
      if (this.innerHTML.trim() && !this._expandableContent) {
        this._expandableContent = this.innerHTML;
      }
      super.connectedCallback();
    }
    attributeChangedCallback(name, oldValue, newValue) {
      const details = this.querySelector("details");
      if (details) {
        const body = details.querySelector(".c-expandable__body");
        if (body) this._expandableContent = body.innerHTML;
      } else if (this.innerHTML.trim()) {
        this._expandableContent = this.innerHTML;
      }
      super.attributeChangedCallback(name, oldValue, newValue);
    }
    render() {
      this.classList.add("c-expandable");
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("summary") || "Expandable");
      const summary = this.getAttribute("summary");
      if (summary) {
        let captured = this.innerHTML.trim() ? this.innerHTML : (this._expandableContent || "");
        if (captured.trim()) this._expandableContent = captured;
        const details = this.ensure("details", () => {
          const d = document.createElement("details");
          const summ = document.createElement("summary");
          summ.className = "c-expandable__summary";
          summ.textContent = summary;
          d.appendChild(summ);
          const content = document.createElement("div");
          content.className = "c-expandable__body";
          setHTML(content, captured);
          d.appendChild(content);
          return d;
        });
        const summ = details.querySelector("summary");
        if (summ) summ.textContent = summary;
        const body = details.querySelector(".c-expandable__body");
        if (body) setHTML(body, captured);
        if (details.parentNode !== this) { setHTML(this, ""); this.appendChild(details); }
      } else {
        const details = this.querySelector("details");
        if (details) details.remove();
      }
    }
    enhance() {
      if (this._wiredExpandable) return;
      this._wiredExpandable = true;
      this.addEventListener("toggle", (e) => {
        const t = e.target;
        if (t && t.tagName === "DETAILS") {
          this.dispatchEvent(new CustomEvent("contour:toggle", { detail: { open: t.open }, bubbles: true, composed: true }));
        }
      }, true);
    }
  }
  define("contour-expandable", ContourExpandable);
class ContourToastHost extends ContourBase {
    static get observed() { return []; }
    render() {
      this.classList.add("c-toast-host");
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "toast-host", "Toast host"));
      if (!this.hasAttribute("aria-live")) this.setAttribute("aria-live", "polite");
      if (!this.hasAttribute("aria-atomic")) this.setAttribute("aria-atomic", "true");
    }
    enhance() {
      if (this._wiredToastHost) return;
      this._wiredToastHost = true;
      this._toastQueue = [];
      this._toastActive = null;
      const buildToast = (message, opts) => {
        opts = opts || {};
        const toast = document.createElement("div");
        toast.className = "c-toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        toast.setAttribute("aria-atomic", "true");
        if (opts.variant) toast.classList.add("c-toast--" + opts.variant);
        const icon = statusIcon(opts.variant);
        if (icon) {
          const ic = document.createElement("span");
          ic.className = "c-toast__icon";
          setHTML(ic, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + icon + '" /></svg>');
          toast.appendChild(ic);
        }
        toast.dataset.message = message == null ? "" : String(message);
        const text = document.createElement("span");
        text.className = "c-toast__text";
        text.textContent = message == null ? "" : String(message);
        toast.appendChild(text);
        if (opts.action && (typeof opts.action === "string" || (opts.action.label))) {
          const label = (typeof opts.action === "string") ? opts.action : opts.action.label;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "c-btn c-btn--ghost c-toast__action";
          btn.textContent = label;
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof opts.action === "object" && typeof opts.action.onClick === "function") {
              try { opts.action.onClick(); } catch (err) {}
            }
            dismiss(toast);
          });
          toast.appendChild(btn);
        }
        const close = document.createElement("button");
        close.type = "button";
        close.className = "c-toast__close";
        close.setAttribute("aria-label", labelText(this, "close", "Close"));
        close.textContent = "×";
        toast.appendChild(close);
        close.addEventListener("click", (e) => { e.stopPropagation(); dismiss(toast); });
        toast._arm = () => {
          clearTimeout(toast._timer);
          const d = opts.duration;
          const ms = d === 0 ? 0 : (d > 0 ? d : 4000);
          if (ms > 0) toast._timer = setTimeout(() => dismiss(toast), ms);
        };
        toast.addEventListener("mouseenter", () => clearTimeout(toast._timer));
        toast.addEventListener("focusin", () => clearTimeout(toast._timer));
        toast.addEventListener("mouseleave", toast._arm);
        toast.addEventListener("focusout", toast._arm);
        return toast;
      };
      const dismiss = (toast) => {
        if (!toast || !toast.parentNode) return;
        if (toast._timer) { clearTimeout(toast._timer); toast._timer = null; }
        toast.parentNode.removeChild(toast);
        if (this._toastActive === toast) this._toastActive = null;
        this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true, detail: { message: toast.textContent } }));
        pump();
      };
      const pump = () => {
        // R31-65: stack independent messages; each toast owns its timer and
        // close button. A host-level queue still dedups identical messages.
        while (this._toastQueue.length) {
          const next = this._toastQueue.shift();
          if (next._deduped) continue;
          const toast = buildToast(next.message, next.opts);
          this._toastActive = toast;
          this.appendChild(toast);
          toast._arm();
        }
      };
      this.show = (message, opts) => {
        opts = opts || {};
        const key = String(message == null ? "" : message);
        // dedup: if an identical message is already queued or active, reset its timer instead of stacking
        const active = this._toastActive;
        if (active && active.dataset && active.dataset.message === key && key !== "") {
          if (active._timer) { clearTimeout(active._timer); }
          const ms = (opts.duration && opts.duration > 0) ? opts.duration : 4000;
          active._timer = setTimeout(() => dismiss(active), ms);
          return active;
        }
        const queuedDup = this._toastQueue.find((q) => String(q.message) === key && key !== "");
        if (queuedDup) {
          queuedDup.opts = Object.assign({}, queuedDup.opts, opts);
          return null;
        }
        const entry = { message, opts, _deduped: false };
        this._toastQueue.push(entry);
        pump();
        return this._toastActive;
      };
      this.hide = () => {
        if (this._toastActive) dismiss(this._toastActive);
        this._toastQueue.length = 0;
        Array.from(this.querySelectorAll(".c-toast")).forEach((t) => {
          if (t._timer) clearTimeout(t._timer);
          if (t.parentNode) t.parentNode.removeChild(t);
        });
        this._toastActive = null;
      };
    }
  }
  define("contour-toast-host", ContourToastHost);

/**
 * Offline (R33-48): a system-wide connectivity indicator. Attributes: `status`
 * (online / offline / queued) and `label`. The status drives a modifier class
 * and the dot colour; the label defaults per status but is overridable.
 */
class ContourOffline extends ContourBase {
    static get observed() { return ["status", "label"]; }
    static get properties() { return { status: { attribute: "status" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-offline");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-offline--")) this.classList.remove(c); });
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      const status = this.getAttribute("status") || "online";
      this.classList.add("c-offline--" + status);
      const label = this.getAttribute("label") || (status === "offline" ? "Offline" : status === "queued" ? "Changes queued" : "Online");
      this.ensure(".c-offline__dot", () => { const d = document.createElement("span"); d.className = "c-offline__dot"; d.setAttribute("aria-hidden", "true"); return d; });
      const text = this.ensure(".c-offline__text", () => { const t = document.createElement("span"); t.className = "c-offline__text"; return t; });
      text.textContent = label;
      text.title = label;
    }
  }
  define("contour-offline", ContourOffline);
