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
 * Forms family barrel — the form-control web components, split into semantic
 * fragments. Importing this module registers every form component (the
 * fragments are side-effectful: each defines its own custom elements). The
 * build concatenates the fragments for the IIFE/ESM bundles; this barrel keeps
 * `contour-ds/wc/forms.mjs` working for consumers who import the family by name.
 */







/**
 * Combobox: a filterable, keyboard-navigable listbox backed by a JSON `options`
 * attribute or authored `<li>` options. Supports single and multi-select
 * (`multiple`), fixed-row virtualization (`virtual`), async/remote options
 * (`src`, `loading`, `error`, `retry`, `empty`, `skeleton`), a clear button and
 * form association. Emits `contour:select` on commit and `contour:input` on
 * filter. ArrowUp/Down/Home/End rove the cursor; Enter commits; Escape closes.
 * `list-label` names the generated `role="listbox"` (falling back to `label`),
 * and `autocomplete` is forwarded to the generated search input (default
 * `off`), so a host needs no post-render patch on the internal nodes.
 */
class ContourCombobox extends ContourBase {
  static get observed() { return ["options", "items", "placeholder", "label", "list-label", "autocomplete", "value", "multiple", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "empty", "skeleton", "virtual", "disabled", "required", "name", "cache-key", "no-cache"]; }
    static get formAssociated() { return true; }
    static get properties() { return { options: { attribute: "options" }, items: { attribute: "items" }, placeholder: { attribute: "placeholder" }, label: { attribute: "label" }, "list-label": { attribute: "list-label" }, autocomplete: { attribute: "autocomplete" }, value: { attribute: "value" }, multiple: { attribute: "multiple", type: Boolean }, virtual: { attribute: "virtual", type: Boolean }, src: { attribute: "src" }, disabled: { attribute: "disabled", type: Boolean }, required: { attribute: "required", type: Boolean }, name: { attribute: "name" } }; }
    render() {
      this.classList.add("c-combobox");
// Authored default captured before commit; form reset restores this.
      if (this._comboboxDefault === undefined) this._comboboxDefault = this.getAttribute("value");
      wireStates(this);
      loadRemote(this, "options");
      if (renderStates(this, "combobox")) return;
      const options = remoteData(this, "options") || this.getAttribute("options") || this.getAttribute("items");
      // U-33: the generated listbox needs its own accessible name, and the
      // generated search input must be able to opt out of browser autofill.
      // `list-label` falls back to `label`, then a generic "Suggestions".
      const listLabel = this.getAttribute("list-label") || this.getAttribute("label") || labelText(this, "suggestions", "Suggestions");
      const autocomplete = this.getAttribute("autocomplete") || "off";
      // Slot composition: authored <li> wins over JSON attribute.
      const authored = Array.from(this.children).filter((n) => !n.classList || (!n.classList.contains("c-combobox__input") && !n.classList.contains("c-combobox__list")));
      if ((options) && !authored.length) {
        try {
          const parsed = options ? JSON.parse(options) : [];
          this._comboboxOptions = parsed;
          const input = this.ensure(".c-combobox__input", () => { const el = document.createElement("input"); el.className = "c-input c-combobox__input"; el.type = "text"; return el; });
          input.type = "text";
          input.placeholder = this.getAttribute("placeholder") || labelText(this, "search", "Search…");
          input.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "search", "Search"));
        input.setAttribute("autocomplete", autocomplete);
// Reflect native constraints so platform validates and FormData sees name.
          if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
          else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
          if (this.hasAttribute("required")) { input.setAttribute("required", ""); input.setAttribute("aria-required", "true"); }
          else { input.removeAttribute("required"); input.removeAttribute("aria-required"); }
          if (this.hasAttribute("name")) input.setAttribute("name", this.getAttribute("name"));
          const val = this.getAttribute("value");
          if (val !== null) {
// Attribute holds submitted value; field shows option label, so they can differ.
            const values = String(val).split(",").map((s) => s.trim()).filter(Boolean);
            const labels = values.map((v) => {
              const match = parsed.find((o) => String(typeof o === "string" ? o : o.value) === v);
              return match ? String(typeof match === "string" ? match : match.label) : v;
            });
            if (this.hasAttribute("multiple")) {
              // R31-05: a multi-select must not put "Alpha,Charlie" in the
              // search field — that string filters out every option. Keep the
              // query empty and show the chosen labels as the placeholder.
              input.value = "";
              input.placeholder = labels.join(", ") || (this.getAttribute("placeholder") || labelText(this, "search", "Search…"));
            } else {
              const match = parsed.find((o) => String(typeof o === "string" ? o : o.value) === String(val));
              input.value = match ? String(typeof match === "string" ? match : match.label) : val;
            }
          }
          const list = this.ensure(".c-combobox__list", () => { const el = document.createElement("ul"); el.className = "c-combobox__list"; el.setAttribute("hidden", ""); return el; });
          list.setAttribute("aria-label", listLabel);
          list.innerHTML = "";
          list.setAttribute("hidden", "");
          this._comboboxVirtual = this.hasAttribute("virtual") && parsed.length > 100;
          if (this._comboboxVirtual) {
            list.classList.add("c-combobox__list--virtual");
            list.style.maxBlockSize = "20rem";
            list.style.overflow = "auto";
            this._renderComboboxWindow("", true);
          } else {
            list.classList.remove("c-combobox__list--virtual");
            list.style.maxBlockSize = "";
            list.style.overflow = "";
            this._renderComboboxWindow("", true);
          }
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!authored.length && !options) {
        renderEmpty(this, "combobox");
      } else if (authored.length) {
        // R31-18: authored <li> options. Build the input + list shell and adopt
        // the authored <li> as options (role=option), so a consumer can write
        // the list in markup instead of a JSON `options` attribute.
        const input = this.ensure(".c-combobox__input", () => { const el = document.createElement("input"); el.className = "c-input c-combobox__input"; el.type = "text"; return el; });
        input.type = "text";
        input.placeholder = this.getAttribute("placeholder") || labelText(this, "search", "Search…");
        input.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "search", "Search"));
        input.setAttribute("autocomplete", autocomplete);
        if (this.hasAttribute("required")) { input.setAttribute("required", ""); input.setAttribute("aria-required", "true"); }
        else { input.removeAttribute("required"); input.removeAttribute("aria-required"); }
        if (this.hasAttribute("name")) input.setAttribute("name", this.getAttribute("name"));
        const list = this.ensure(".c-combobox__list", () => { const el = document.createElement("ul"); el.className = "c-combobox__list"; el.setAttribute("hidden", ""); return el; });
          list.setAttribute("aria-label", listLabel);
        for (const li of authored) {
          if (li.tagName === "LI") { list.appendChild(li); li.setAttribute("role", "option"); }
        }
        this._comboboxOptions = Array.from(list.querySelectorAll("li")).map((li) => ({
          label: li.textContent.trim(),
          value: li.dataset.value != null ? li.dataset.value : li.textContent.trim(),
        }));
      }

      if (this.getAttribute("value")) {
        this.ensure(".c-combobox__clear", () => {
          const btn = document.createElement("button");
          btn.className = "c-combobox__clear";
          btn.type = "button";
          btn.setAttribute("aria-label", labelText(this, "clear", "Clear"));
          btn.textContent = "×";
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-combobox__clear");
        if (btn) btn.remove();
      }
    }
    _renderComboboxWindow(query = "", reset = false) {
      const list = this.querySelector(".c-combobox__list");
      const options = this._comboboxOptions || [];
      if (!list) return;
      const q = String(query || "").toLowerCase();
      const filtered = options.map((opt, index) => ({
        opt,
        index,
        label: typeof opt === "string" ? opt : opt.label,
        value: typeof opt === "string" ? opt : opt.value,
      })).filter((item) => !q || String(item.label).toLowerCase().includes(q));
      this._comboboxFiltered = filtered;
      const rowHeight = cssLength("--combobox-row-height", 32);
      const windowSize = 20;
      const overscan = 6;
      const oldScrollTop = list.scrollTop;
      const start = this._comboboxVirtual && !reset
        ? Math.min(Math.max(0, filtered.length - windowSize), Math.max(0, Math.floor(oldScrollTop / rowHeight) - overscan))
        : 0;
      this._comboboxWindowStart = start;
      const end = this._comboboxVirtual ? Math.min(filtered.length, start + windowSize + overscan * 2) : filtered.length;
      const selectedVals = (this.getAttribute("value") || "").split(",").map((v) => v.trim()).filter(Boolean);
      list.innerHTML = "";
      const addSpacer = (height) => {
        const spacer = document.createElement("li");
        spacer.setAttribute("aria-hidden", "true");
        spacer.style.blockSize = `${height}px`;
        list.appendChild(spacer);
      };
      if (this._comboboxVirtual) addSpacer(start * rowHeight);
      if (!filtered.length) {
        const empty = document.createElement("li");
        empty.className = "c-combobox__empty";
        // Disabled option, not a live region: a listbox may only contain
        // `option`, and `role="status"` inside one is an axe violation.
        empty.setAttribute("role", "option");
        empty.setAttribute("aria-disabled", "true");
        empty.setAttribute("aria-selected", "false");
        empty.textContent = this.getAttribute("empty") || labelText(this, "no-matches", "No matches");
        list.appendChild(empty);
      }
      if (this.hasAttribute("multiple")) list.setAttribute("aria-multiselectable", "true");
      else list.removeAttribute("aria-multiselectable");
      filtered.slice(start, end).forEach((item) => {
        const li = document.createElement("li");
        li.className = "c-combobox__option";
        li.dataset.optionIndex = String(item.index);
        li.dataset.optionValue = String(item.value != null ? item.value : item.label);
        li.setAttribute("role", "option");
        const label = String(item.label);
        const q = String(query || "").toLowerCase();
        if (q && label.toLowerCase().includes(q)) {
          const idx = label.toLowerCase().indexOf(q);
          const before = label.slice(0, idx);
          const match = label.slice(idx, idx + q.length);
          const after = label.slice(idx + q.length);
          li.innerHTML = "";
          if (before) li.appendChild(document.createTextNode(before));
          const mark = document.createElement("mark");
          mark.className = "c-combobox__match";
          mark.textContent = match;
          li.appendChild(mark);
          if (after) li.appendChild(document.createTextNode(after));
        } else {
          li.textContent = label;
        }
        const isSelected = this.hasAttribute("multiple") && selectedVals.includes(String(item.value));
        li.setAttribute("aria-selected", String(isSelected));
        if (isSelected) li.classList.add("c-combobox__option--selected");
        list.appendChild(li);
      });
      if (this._comboboxVirtual) addSpacer(Math.max(0, filtered.length - end) * rowHeight);
      if (this._comboboxVirtual && !reset) list.scrollTop = oldScrollTop;
    }
     _syncFormValue() {
       if (!this._internals) return;
// Committed value on host attribute; form submits value, field shows label.
       const raw = this.getAttribute("value");
       const value = raw != null && raw !== "" ? raw : null;
       this._setFormValue(value);
       this._syncValidity(this.hasAttribute("required") && !value);
     }
     enhance() {
       wireCombobox(this);
// Mirror committed input value into form association so host submits.
       if (this._internals && !this._wiredComboboxForm) {
         this._wiredComboboxForm = true;
         this._syncFormValue();
         this.addEventListener("contour:select", (e) => {
           const v = e && e.detail && (e.detail.value || e.detail.label);
           if (v != null) this.setAttribute("value", String(v));
           this._syncFormValue();
         });
       }
       if (!this._wiredComboboxClear) {
         this._wiredComboboxClear = true;
         this.addEventListener("click", (e) => {
           const btn = e.target && e.target.closest ? e.target.closest(".c-combobox__clear") : null;
           if (!btn || !this.contains(btn)) return;
           e.preventDefault();
           this.removeAttribute("value");
           const input = this.querySelector(".c-combobox__input");
           if (input) input.value = "";
           this._syncFormValue();
           this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { name: this.getAttribute("name"), value: null, checked: null } }));
         });
       }
     }
    formResetCallback() {
// Restore authored default; render maps to option label, base reset writes raw values.
      this._contourResetting = true;
      try {
        const def = this._comboboxDefault ?? null;
        if (def === null) this.removeAttribute("value");
        else this.setAttribute("value", def);
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
define("contour-combobox", ContourCombobox);
/**
 * Field: a labelled form control wrapper. Renders an `<input>`/`<textarea>`/
 * `<select>` (or adopts an authored one), associates a label via `for`/`id`,
 * and attaches hint and error text with `aria-describedby`. Drives inline
 * validation on blur (`aria-invalid`, `is-invalid`) and keeps the form value in
 * sync via `_internals.setFormValue`. Emits `contour:input` / `contour:change`.
 */
class ContourField extends ContourBase {
    static get observed() { return ["label", "hint", "error", "placeholder", "type", "required", "name", "value", "disabled", "custom-error", "min", "max", "step", "pattern", "minlength", "maxlength"]; }
    static get formAssociated() { return true; }
    static get properties() { return { label: { attribute: "label" }, hint: { attribute: "hint" }, error: { attribute: "error" }, placeholder: { attribute: "placeholder" }, type: { attribute: "type" }, required: { attribute: "required", type: Boolean }, name: { attribute: "name" }, value: { attribute: "value" }, disabled: { attribute: "disabled", type: Boolean }, customError: { attribute: "custom-error" }, min: { attribute: "min" }, max: { attribute: "max" }, step: { attribute: "step" }, pattern: { attribute: "pattern" }, minlength: { attribute: "minlength" }, maxlength: { attribute: "maxlength" } }; }
    render() {
      this.classList.add("c-field");
      const label = this.getAttribute("label");
      const hint = this.getAttribute("hint");
      const error = this.getAttribute("error");
      const placeholder = this.getAttribute("placeholder") || "";
      if (label) {
        const lbl = this.ensure(".c-field__label", () => { const el = document.createElement("label"); el.className = "c-field__label"; return el; });
        lbl.textContent = label;
      } else {
        const lbl = this.querySelector(".c-field__label");
        if (lbl) lbl.remove();
      }
// Skip generating input when nested form host submits its own value.
      const nestedFormHost = Array.from(this.children).find((c) => c.constructor && c.constructor.formAssociated);
      // R34-60: remember the nested host regardless of whether this render made
      // an input, so checkValidity() can delegate to it (input is null here).
      this._nestedFormHost = nestedFormHost || null;
      const input = nestedFormHost ? null : this.ensure("input.c-input, textarea, select", () => {
        const el = document.createElement("input");
        el.className = "c-input";
        return el;
      });
      if (input) {
      input.type = this.getAttribute("type") || "text";
      input.placeholder = placeholder;
// Stable id across renders; fresh id breaks keyed value/focus matching.
      if (!input.id) input.id = this._fieldInputId || (this._fieldInputId = contourId("contour-field"));

      const lbl = this.querySelector(".c-field__label");
      if (lbl) { if (!input.id) input.id = contourId("contour-field"); lbl.setAttribute("for", input.id); input.setAttribute("aria-label", lbl.textContent); }
      else if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "field", "Field"));
      if (hint) {
        const h = this.ensure(".c-field__hint", () => { const el = document.createElement("span"); el.className = "c-field__hint"; return el; });
        h.textContent = hint;
      } else {
        const h = this.querySelector(".c-field__hint");
        if (h) h.remove();
      }
      if (error) {
        const e = this.ensure(".c-field__error", () => { const el = document.createElement("span"); el.className = "c-field__error"; return el; });
        e.textContent = error;
      } else {
        const e = this.querySelector(".c-field__error");
        if (e) e.remove();
      }
      // R22 WC4-26: custom-error attribute — declarative setCustomValidity.
      const customError = this.getAttribute("custom-error");
      if (customError !== null) {
        input.setAttribute("aria-invalid", "true");
        this.classList.add("is-invalid");
        this.setAttribute("data-invalid", "");
        let errEl = this.querySelector(".c-field__error");
        if (!errEl) {
          errEl = document.createElement("span");
          errEl.className = "c-field__error";
          this.appendChild(errEl);
        }
        errEl.textContent = customError;
        if (!errEl.id) errEl.id = contourId("err");
        input.setAttribute("aria-describedby", (input.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== errEl.id).concat(errEl.id).join(" "));
      }
      // Link input to hint/error via aria-describedby; generated ids ensure both are announced.
      const hintEl = this.querySelector(".c-field__hint");
      const errEl = this.querySelector(".c-field__error");
      const describedBy = [];
      if (hintEl) { if (!hintEl.id) hintEl.id = contourId("hint"); describedBy.push(hintEl.id); }
      if (errEl) { if (!errEl.id) errEl.id = contourId("err"); describedBy.push(errEl.id); }
      if (describedBy.length) input.setAttribute("aria-describedby", describedBy.join(" "));
      // Reflect native constraints: checkValidity and FormData must see required/name/value.
      if (this.hasAttribute("required")) { input.setAttribute("aria-required", "true"); input.setAttribute("required", ""); }
      else { input.removeAttribute("aria-required"); input.removeAttribute("required"); }
      if (this.hasAttribute("name")) input.setAttribute("name", this.getAttribute("name"));
      if (this.hasAttribute("value")) input.value = this.getAttribute("value");
      // R34-60: reflect the full native constraint matrix so the platform's own
      // checkValidity enforces min/max/step/pattern/length — the field does not
      // re-implement validity, it forwards the author's constraints to the input.
      const CONSTRAINTS = ["min", "max", "step", "pattern", "minlength", "maxlength"];
      for (const c of CONSTRAINTS) {
        if (this.hasAttribute(c)) input.setAttribute(c, this.getAttribute(c));
        else input.removeAttribute(c);
      }
      // R34-60: a nested form host submits its own value; the field's checkValidity
      // delegates to the child rather than validating an input it did not render.
      // (this._nestedFormHost is set above, outside this branch.)
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      } // end if (input)
    }
  }
  const _invalidSweepForms = new WeakSet();
  ContourField.prototype.enhance = function() {
    if (this._wiredField) return;
    this._wiredField = true;
    const sync = () => {
      const input = this.querySelector("input, textarea, select");
      if (!input || !this._internals) return;
      this._setFormValue(input.value);
      // Mirror required-missing into form association (not just ARIA) so checkValidity fails.
      this._syncValidity(this.hasAttribute("required") && !input.value);
    };
    // R36-084: validation copy routes through the labels i18n seam
    // (validation-required/-type/-pattern/-length/-range/-step) with the
    // native message as fallback, so a localized page does not mix
    // localized chrome with browser-locale field errors.
    const validationText = (input) => {
      const native = input.validationMessage || "Invalid value";
      const v = input.validity;
      if (!v) return native;
      const key = v.valueMissing ? "validation-required"
        : v.typeMismatch ? "validation-type"
        : v.patternMismatch ? "validation-pattern"
        : (v.tooShort || v.tooLong) ? "validation-length"
        : (v.rangeUnderflow || v.rangeOverflow) ? "validation-range"
        : v.stepMismatch ? "validation-step"
        : null;
      return key ? labelText(this, key, native) : native;
    };
    const reflectValidity = () => {
      const input = this.querySelector("input, textarea, select");
      if (!input) return true;
      const valid = input.checkValidity();
      if (valid) {
        input.setAttribute("aria-invalid", "false");
        this.classList.remove("is-invalid");
        this.removeAttribute("data-invalid");
        // Clear transient validation error, not author-set error.
        if (!this.getAttribute("error")) {
          const stale = this.querySelector(".c-field__error");
          if (stale) {
            const id = stale.id;
            stale.remove();
            if (id) input.setAttribute("aria-describedby", (input.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== id).join(" "));
          }
        }
      } else {
        input.setAttribute("aria-invalid", "true");
        this.classList.add("is-invalid");
        this.setAttribute("data-invalid", "");
        // R22 WC4-26: emit cancelable contour:invalid; listener can suppress invalid state.
        const invalidEvent = new CustomEvent("contour:invalid", {
          bubbles: true,
          composed: true,
          cancelable: true,
          detail: { field: this, input, message: validationText(input) },
        });
        const notCancelled = this.dispatchEvent(invalidEvent);
        if (notCancelled) {
          // Surface browser validation message when no explicit error/custom-error attr.
          if (!this.getAttribute("error") && !this.getAttribute("custom-error")) {
            const msg = validationText(input);
            let errEl = this.querySelector(".c-field__error");
            if (!errEl) {
              errEl = document.createElement("span");
              errEl.className = "c-field__error";
              this.appendChild(errEl);
            }
            errEl.textContent = msg;
            if (!errEl.id) errEl.id = contourId("err");
            input.setAttribute("aria-describedby", (input.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== errEl.id).concat(errEl.id).join(" "));
          }
        }
      }
      sync();
      return valid;
    };
    this.addEventListener("input", (e) => {
      const input = this.querySelector("input, textarea, select");
      if (!input || e.target !== input) return;
      sync();
      this._emitForm("contour:input");
    });
    this.addEventListener("change", (e) => {
      const input = this.querySelector("input, textarea, select");
      if (!input || e.target !== input) return;
      sync();
      this._emitForm("contour:change");
    });
    // R36-079: submit-attempt invalid event on native input reflects aria-invalid/describedby
    // and focuses the first invalid control in the form instead of dropping focus to body.
    this.addEventListener("invalid", (e) => {
      const input = this.querySelector("input, textarea, select");
      // R36-071: the form-associated host is itself a listed element (its
      // ElementInternals validity mirrors required-missing), so validation
      // fires `invalid` on the HOST as well as on the inner input. Accept
      // both targets or the host event returns early and focus never moves.
      if (!input || (e.target !== input && e.target !== this)) return;
      // Do not call reflectValidity() here: setting aria-invalid on the input
      // can re-trigger validation in some engines and recurse. The browser
      // already knows the control is invalid; just focus it.
      const form = input.form || this.closest("form");
      if (form && !_invalidSweepForms.has(form)) {
        _invalidSweepForms.add(form);
        queueMicrotask(() => _invalidSweepForms.delete(form));
        try { input.focus(); } catch (err) {}
      }
    }, true);
// Inline validation on blur: reflect validity via aria-invalid; focusout bubbles, blur doesn't.
    this.addEventListener("focusout", (e) => {
      const input = this.querySelector("input, textarea, select");
      if (!input || e.target !== input) return;
      reflectValidity();
    }, true);
    sync();
  };
  define("contour-field", ContourField);

  // R34-60: async / programmatic validity. A consumer (or an async check) sets a
  // message; the field reflects aria-invalid and the error text, and clears back
  // to native validity when the message is empty. checkValidity delegates to a
  // nested form host when one is present, so the platform validates the control
  // that actually submits the value.
  ContourField.prototype.setValidity = function (message) {
    const input = this.querySelector("input, textarea, select");
    if (message) {
      this.setAttribute("custom-error", message);
      if (input) input.setAttribute("aria-invalid", "true");
      this.classList.add("is-invalid");
      this.setAttribute("data-invalid", "");
    } else {
      this.removeAttribute("custom-error");
      if (input) input.setAttribute("aria-invalid", "false");
      this.classList.remove("is-invalid");
      this.removeAttribute("data-invalid");
    }
    this.requestRender();
  };
  ContourField.prototype.checkValidity = function () {
    if (this._nestedFormHost && typeof this._nestedFormHost.checkValidity === "function") {
      return this._nestedFormHost.checkValidity();
    }
    const input = this.querySelector("input, textarea, select");
    return input ? input.checkValidity() : true;
  };

  /**
 * Field-group: a grouped field with a shared label, optional hint and error
 * text. Sets `role="group"` and `aria-required` when required; toggles
 * `is-error` when an error is present. Child fields are labelled by the group.
 */
class ContourFieldGroup extends ContourBase {
    static get observed() { return ["label", "hint", "error", "required"]; }
    static get properties() { return { label: { attribute: "label" }, hint: { attribute: "hint" }, error: { attribute: "error" }, required: { attribute: "required", type: Boolean } }; }
    render() {
      this.classList.add("c-field-group");
      this.setAttribute("role", "group");
      const label = this.getAttribute("label");
      if (label) {
        const lbl = this.ensure(".c-field-group__label", () => { const el = document.createElement("div"); el.className = "c-field-group__label"; return el; });
        lbl.textContent = label;
      } else {
        const lbl = this.querySelector(".c-field-group__label");
        if (lbl) lbl.remove();
      }
      const hint = this.getAttribute("hint");
      if (hint) {
        const h = this.ensure(".c-field-group__hint", () => { const el = document.createElement("span"); el.className = "c-field-group__hint"; return el; });
        h.textContent = hint;
      } else {
        const h = this.querySelector(".c-field-group__hint");
        if (h) h.remove();
      }
      const error = this.getAttribute("error");
      if (error) {
        const e = this.ensure(".c-field-group__error", () => { const el = document.createElement("span"); el.className = "c-field-group__error"; return el; });
        e.textContent = error;
      } else {
        const e = this.querySelector(".c-field-group__error");
        if (e) e.remove();
      }
      if (error) this.classList.add("is-error"); else this.classList.remove("is-error");
      // aria-required not allowed on role="group"; required semantics go on inner controls.
      const required = this.hasAttribute("required");
      this.querySelectorAll("input, select, textarea").forEach((el) => {
        if (required) { if (!el.hasAttribute("aria-required")) el.setAttribute("aria-required", "true"); }
        else if (el.getAttribute("aria-required") === "true") el.removeAttribute("aria-required");
      });
    }
    enhance() {
      if (this._wiredFieldGroup) return;
      this._wiredFieldGroup = true;
    }
  }
  define("contour-field-group", ContourFieldGroup);

  /**
   * Form: a form wrapper with submission state and a validation summary. Adds
   * `is-submitting` and disables the submit button while `submitting` is set.
   * On invalid submit, prevents default and renders a `role="alert"` summary
   * listing the invalid fields. Emits `contour:submit` on valid submit.
   *
   * Nesting contract: when `contour-form` is nested inside a real `<form>`,
   * submission listens on that enclosing form so `contour:submit` fires and
   * the real form is prevented from navigating. When standalone, the host
   * itself is the submit target. The component's own submit button (rendered
   * when `submit-label` is given) only handles the standalone case; inside a
   * real form the native button drives the form's submit event which the
   * enclosing-form listener catches.
   */
class ContourForm extends ContourBase {
    static get observed() { return ["submitting", "error", "summary", "title", "submit-label"]; }
    static get properties() { return { submitting: { attribute: "submitting", type: Boolean }, error: { attribute: "error" }, summary: { attribute: "summary" }, title: { attribute: "title" }, submitLabel: { attribute: "submit-label" } }; }
    render() {
      this.classList.add("c-form");
      if (this.hasAttribute("submitting")) this.classList.add("is-submitting"); else this.classList.remove("is-submitting");
      const title = this.getAttribute("title");
      let titleEl = this.querySelector(".c-form__title");
      if (title) {
        if (!titleEl) { titleEl = document.createElement("h2"); titleEl.className = "c-form__title"; this.prepend(titleEl); }
        titleEl.textContent = title;
      } else if (titleEl) {
        titleEl.remove();
      }
      const summaryText = this.getAttribute("summary") || this.getAttribute("error");
      let summary = this.querySelector(".c-form__summary");
      if (summaryText) {
        if (!summary) { summary = document.createElement("div"); summary.className = "c-form__summary"; summary.setAttribute("role", "alert"); this.prepend(summary); }
        summary.textContent = summaryText;
        summary.removeAttribute("hidden");
      } else if (summary) {
        summary.setAttribute("hidden", "");
      }
      // Component owns submission: renders submit control when submit-label given.
      const submitLabel = this.getAttribute("submit-label");
      let submit = this.querySelector(".c-form__submit");
      if (!submit) {
        submit = document.createElement("button");
        submit.type = "submit";
        submit.className = "c-btn c-btn--primary c-form__submit";
        this.appendChild(submit);
      }
      // submit-label is authored override; labels.submit is localised default; applyLabel re-applies default each render.
      if (submitLabel) {
        submit.textContent = submitLabel;
        if (submit.dataset) delete submit.dataset.contourLabel;
      } else {
        applyLabel(submit, this, "submit", "Submit");
      }
      if (this.hasAttribute("submitting")) submit.setAttribute("disabled", "");
      else submit.removeAttribute("disabled");
    }
    enhance() {
      if (this._wiredForm) return;
      this._wiredForm = true;
      // Nesting contract: submit bubbles to enclosing form; listen on closest form or host.
      const closestForm = this.closest("form");
      const submitTarget = closestForm || this;

      const onSubmit = (e) => {
        const form = e.target;
// Component claims submission ownership: never let nested form navigate.
        e.preventDefault();
        if (form && typeof form.checkValidity === "function" && !form.checkValidity()) {
          const invalid = Array.from(form.querySelectorAll(":invalid"));
          const names = invalid.map((el) => el.getAttribute("aria-label") || el.name || el.id || "field").join(", ");
          let summary = this.querySelector(".c-form__summary");
          if (!summary) { summary = document.createElement("div"); summary.className = "c-form__summary"; summary.setAttribute("role", "alert"); this.prepend(summary); }
          summary.textContent = labelText(this, "validation-summary", "Please fix") + ": " + (names || labelText(this, "invalid-fields", "invalid fields"));
          summary.removeAttribute("hidden");
          return;
        }
        this._submit();
      };

      // Click on component's submit control is submission path when no nested form.
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-form__submit") : null;
        if (!btn || !this.contains(btn)) return;
        if (e.target.closest("form")) return; // a nested real form handles it
        e.preventDefault();
        this._submit();
      });
      submitTarget.addEventListener("submit", onSubmit);
      onDispose(this, () => {
        if (submitTarget !== this) {
          submitTarget.removeEventListener("submit", onSubmit);
        }
      });
    }
    _submit() {
      this.classList.add("is-submitting");
      const submit = this.querySelector("[type='submit'], .c-form__submit");
      if (submit) submit.setAttribute("disabled", "");
      this.dispatchEvent(new CustomEvent("contour:submit", { bubbles: true, composed: true, detail: { submitting: true } }));
    }
  }
  define("contour-form", ContourForm);




  /**
 * Range: a native `<input type=range>` wrapper with optional dual-handle range
 * mode (`range`, `low`, `high`) and a sparkline canvas (`sparkline`). Form
 * associated; emits `contour:input` / `contour:change` with the current value
 * (or `{low, high}` in range mode). Renders a `--fill` custom property for the
 * filled track.
 */
class ContourRange extends ContourBase {
    static get observed() { return ["min", "max", "value", "low", "high", "range", "sparkline", "label", "disabled", "error", "help", "name", "step", "show-inputs"]; }
    static get formAssociated() { return true; }
    static get properties() { return { min: { attribute: "min" }, max: { attribute: "max" }, value: { attribute: "value" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, name: { attribute: "name" }, step: { attribute: "step" } }; }
     render() {
       this.classList.add("c-range");
       const min = this.getAttribute("min") || "0";
       const max = this.getAttribute("max") || "100";
       const rangeMode = this.hasAttribute("range") || this.hasAttribute("low") || this.hasAttribute("high");
       // sparkline canvas
        const spark = this.getAttribute("sparkline");
        if (spark) {
          let canvas = this.querySelector(".c-range__sparkline");
          if (!canvas) { canvas = document.createElement("canvas"); canvas.className = "c-range__sparkline"; canvas.setAttribute("part", "sparkline-canvas"); canvas.setAttribute("aria-hidden", "true"); this.insertBefore(canvas, this.firstChild); }
          // R31-67: the canvas was created but never painted. Draw the series.
          this._drawRangeSpark(canvas, spark);
        } else {
          const c = this.querySelector(".c-range__sparkline");
          if (c) c.remove();
        }
       if (rangeMode) {
         // R32-04: drop the previous single-thumb input when switching into dual
         // mode, otherwise it lingers beside the low/high pair. Keep focus on the
         // control by moving it to the low thumb if the removed input held it.
         const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
         const singleHadFocus = !!single && this.ownerDocument.activeElement === single;
         if (single) single.remove();
         let lowInput = this.querySelector("input.c-range__low");
         if (!lowInput) { lowInput = document.createElement("input"); lowInput.type = "range"; lowInput.className = "c-range c-range__low"; lowInput.setAttribute("part", "input"); this.appendChild(lowInput); }
         let highInput = this.querySelector("input.c-range__high");
         if (!highInput) { highInput = document.createElement("input"); highInput.type = "range"; highInput.className = "c-range c-range__high"; highInput.setAttribute("part", "input"); this.appendChild(highInput); }
         lowInput.min = min; lowInput.max = max;
         highInput.min = min; highInput.max = max;
         const step = this.getAttribute("step");
         if (step) { lowInput.step = step; highInput.step = step; } else { lowInput.removeAttribute("step"); highInput.removeAttribute("step"); }
         if (this.hasAttribute("disabled")) { lowInput.setAttribute("disabled", ""); highInput.setAttribute("disabled", ""); } else { lowInput.removeAttribute("disabled"); highInput.removeAttribute("disabled"); }
         const lowVal = this.getAttribute("low") || min;
         const highVal = this.getAttribute("high") || max;
         if (this._rangeUserLow !== null && this._rangeAttrLowAtDirty === (this.getAttribute("low") || min)) lowInput.value = this._rangeUserLow;
         else { lowInput.value = lowVal; this._rangeUserLow = null; this._rangeAttrLowAtDirty = null; }
          if (this._rangeUserHigh !== null && this._rangeAttrHighAtDirty === (this.getAttribute("high") || max)) highInput.value = this._rangeUserHigh;
          else { highInput.value = highVal; this._rangeUserHigh = null; this._rangeAttrHighAtDirty = null; }
          // R34-06: enforce low <= high on first paint too, so an authored or
          // restored crossed pair cannot render an inverted fill.
          this._rangeClamp(lowInput, highInput, null);
         const label = this.getAttribute("label");
         if (label) { lowInput.setAttribute("aria-label", label + " low"); highInput.setAttribute("aria-label", label + " high"); }
         if (singleHadFocus) lowInput.focus();
// Remove hidden mirrors from previous dual render.
       } else {
         // remove dual inputs and any leftover mirrors from a dual render
         const dualHadFocus = this.contains(this.ownerDocument.activeElement) &&
           !!this.ownerDocument.activeElement.matches("input.c-range__low, input.c-range__high");
         Array.from(this.querySelectorAll("input.c-range__low, input.c-range__high, input[type='hidden'][data-range]")).forEach((n) => n.remove());
         const input = this.ensure("input.c-range", () => { const el = document.createElement("input"); el.type = "range"; el.setAttribute("part", "input"); return el; });
         if (dualHadFocus) input.focus();
         // ensure class
         input.className = "c-range";
         input.type = "range";
         input.min = min;
         input.max = max;
         const step = this.getAttribute("step");
         if (step) input.step = step; else input.removeAttribute("step");
         if (this.hasAttribute("disabled")) input.setAttribute("disabled", ""); else input.removeAttribute("disabled");
         const attrVal = this.getAttribute("value") || "50";
         // Drag write-back suppression (P17): while the user drags, a host re-render that writes `value` back must not move the thumb — the user's value wins until the attribute actually changes to a new value (then _rangeUserValue clears in attributeChangedCallback). contour:input is live, contour:change is commit.
         if (this._rangeUserValue !== null && this._rangeAttrAtDirty === (this.getAttribute("value") || "50")) {
           input.value = this._rangeUserValue;
         } else {
           input.value = attrVal;
           this._rangeUserValue = null;
           this._rangeAttrAtDirty = null;
         }
         const label = this.getAttribute("label");
         if (label) input.setAttribute("aria-label", label);
          else if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "range", "Range"));
         const updateFill = () => {
           const mn = Number(input.min) || 0;
           const mx = Number(input.max) || 100;
           const val = Number(input.value) || 0;
           const pct = mx > mn ? ((val - mn) / (mx - mn)) * 100 : 0;
           input.style.setProperty("--fill", pct + "%");
         };
         updateFill();
         if (!input._fillWired) {
           input._fillWired = true;
            input.addEventListener("input", updateFill);
          }
        }
        // U-26: optional numeric input(s) mirror the slider value(s); the host
        // can omit them entirely (default) for the bare slider.
        if (this.hasAttribute("show-inputs")) {
          const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
          const lowInput = this.querySelector("input.c-range__low");
          const highInput = this.querySelector("input.c-range__high");
          const mkNum = (cls, srcInput, name) => {
            let n = this.querySelector("input." + cls);
            if (!n) { n = document.createElement("input"); n.type = "number"; n.className = "c-range__number " + cls; n.setAttribute("part", "number"); this.appendChild(n); }
            n.min = srcInput.min; n.max = srcInput.max;
            if (srcInput.step) n.step = srcInput.step;
            if (document.activeElement !== n) n.value = srcInput.value;
            n.dataset.rangeFor = srcInput.classList.contains("c-range__low") ? "low" : (srcInput.classList.contains("c-range__high") ? "high" : "single");
            n.setAttribute("aria-label", name);
          };
          if (lowInput && highInput) {
            mkNum("c-range__number--low", lowInput, (this.getAttribute("label") || labelText(this, "range", "Range")) + " low");
            mkNum("c-range__number--high", highInput, (this.getAttribute("label") || labelText(this, "range", "Range")) + " high");
          } else if (single) {
            mkNum("c-range__number--single", single, this.getAttribute("label") || labelText(this, "range", "Range"));
          }
        } else {
          Array.from(this.querySelectorAll(".c-range__number")).forEach((n) => n.remove());
        }
      }
      // R31-67: paint the sparkline series onto the canvas. The canvas has no
      // box until it is laid out, so the first draw waits a frame; a 0-width
      // canvas silently draws nothing.
      _drawRangeSpark(canvas, raw) {
        let nums = [];
        try { const p = JSON.parse(raw); if (Array.isArray(p)) nums = p.map(Number).filter(Number.isFinite); } catch (e) { /* not JSON */ }
        if (nums.length < 2) return;
        const draw = () => {
          if (!canvas.isConnected) return;
          const w = canvas.clientWidth, h = canvas.clientHeight;
          if (!w || !h) return;
          const dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          const ctx = canvas.getContext && canvas.getContext("2d");
          if (!ctx) return;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          const lo = Math.min.apply(null, nums), hi = Math.max.apply(null, nums), range = (hi - lo) || 1;
          const pad = 2;
          const x = (i) => (i / (nums.length - 1)) * (w - pad * 2) + pad;
          const y = (v) => h - pad - ((v - lo) / range) * (h - pad * 2);
          let stroke = "";
          try { stroke = getComputedStyle(this).getPropertyValue("--chart-1").trim(); } catch (e) { /* no computed style */ }
          if (!stroke || /^(var|light-dark)\(/.test(stroke)) stroke = "#1f77b4";
          ctx.beginPath();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = stroke;
          nums.forEach((v, i) => { const px = x(i), py = y(v); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
          ctx.stroke();
        };
        if (typeof requestAnimationFrame === "function") requestAnimationFrame(draw); else draw();
      }
   }
  // patch enhance onto ContourRange
  const _origRangeRender = ContourRange.prototype.render;
   ContourRange.prototype.attributeChangedCallback = function(name, oldValue, newValue) {
     if (name === "value") { this._rangeUserValue = null; this._rangeAttrAtDirty = null; }
     if (name === "low") { this._rangeUserLow = null; this._rangeAttrLowAtDirty = null; }
     if (name === "high") { this._rangeUserHigh = null; this._rangeAttrHighAtDirty = null; }
     return ContourBase.prototype.attributeChangedCallback.call(this, name, oldValue, newValue);
   };
// Form value (R20 T-08): single submits handle value; dual submits two entries via FormData.
   ContourRange.prototype._syncFormValue = function() {
     // jsdom does not implement ElementInternals.setFormValue; a missing API is
     // not a value — skip the sync rather than throw during enhance.
     if (!this._internals || typeof this._internals.setFormValue !== "function") return;
     const low = this.querySelector("input.c-range__low");
     const high = this.querySelector("input.c-range__high");
     if (low && high) {
       const name = this.getAttribute("name");
       if (name) {
         const fd = new FormData();
         fd.append(name, low.value);
         fd.append(name, high.value);
         this._setFormValue(fd);
       } else {
         this._setFormValue(null);
       }
     } else {
       const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
       if (single) this._setFormValue(single.value);
     }
   };
   ContourRange.prototype.formResetCallback = function() {
// Clear user-drag tracking so re-render reads authored defaults under resetting flag.
     this._contourResetting = true;
     try {
       this._rangeUserValue = null; this._rangeAttrAtDirty = null;
       this._rangeUserLow = null; this._rangeAttrLowAtDirty = null;
       this._rangeUserHigh = null; this._rangeAttrHighAtDirty = null;
       if (this.isConnected && this._contourAuthored) this.attributeChangedCallback("__rerender__", null, "");
       this._syncFormValue();
     } finally {
       this._contourResetting = false;
     }
   };
   ContourRange.prototype.formStateRestoreCallback = function(state) {
     if (!this._internals || state === null || state === undefined) return;
     const low = this.querySelector("input.c-range__low");
     const high = this.querySelector("input.c-range__high");
     if (low && high && state instanceof FormData) {
       const vals = state.getAll(this.getAttribute("name"));
       if (vals.length >= 2) { low.value = String(vals[0]); high.value = String(vals[1]); }
     } else {
       const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
       if (single) single.value = String(state);
     }
     this._syncFormValue();
    };
    ContourRange.prototype.enhance = function() {
      if (this._wiredRange) return;
      this._wiredRange = true;
      // R24-59: sync form value on every render, not only after _wiredRange guard.
      this._syncFormValue();
      const sync = () => { this._syncFormValue(); };
      this.addEventListener("input", (e) => {
       // U-26: a numeric mirror drives its slider (which re-emits through this handler).
       const num = e.target && e.target.classList && e.target.classList.contains("c-range__number") ? e.target : null;
       if (num) {
         const which = num.dataset.rangeFor;
         const slider = which === "low" ? this.querySelector("input.c-range__low")
           : which === "high" ? this.querySelector("input.c-range__high")
           : this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
         if (slider) { slider.value = num.value; slider.dispatchEvent(new Event("input", { bubbles: true })); }
         return;
       }
       const low = this.querySelector("input.c-range__low");
       const high = this.querySelector("input.c-range__high");
       const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
        if (low && high && (e.target === low || e.target === high)) {
          // R34-06: the moved thumb cannot cross the other — clamp before read.
          this._rangeClamp(low, high, e.target);
          this._rangeUserLow = low.value;
          this._rangeUserHigh = high.value;
          this._rangeAttrLowAtDirty = this.getAttribute("low") || (this.getAttribute("min") || "0");
          this._rangeAttrHighAtDirty = this.getAttribute("high") || (this.getAttribute("max") || "100");
          sync();
         this._emitForm("contour:input", { low: Number(low.value), high: Number(high.value) });
         this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { low: Number(low.value), high: Number(high.value) } }));
       } else if (single && e.target === single) {
         this._rangeUserValue = single.value;
         this._rangeAttrAtDirty = this.getAttribute("value") || "50";
         sync();
         this._emitForm("contour:input");
       }
     });
     this.addEventListener("change", (e) => {
       const low = this.querySelector("input.c-range__low");
       const high = this.querySelector("input.c-range__high");
       const single = this.querySelector("input.c-range:not(.c-range__low):not(.c-range__high)");
        if (low && high && (e.target === low || e.target === high)) {
          // R34-06: clamp on commit too, so change events never carry crossed values.
          this._rangeClamp(low, high, e.target);
          sync();
         this._emitForm("contour:change", { low: Number(low.value), high: Number(high.value) });
         this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { low: Number(low.value), high: Number(high.value) } }));
       } else if (single && e.target === single) {
         sync();
         this._emitForm("contour:change");
       }
     });
      sync();
    };
   // R34-06: shared dual-range ordering invariant. The moved thumb is clamped to
   // the other so `low <= high` always holds — for the initial paint (moved=null),
   // live input and committed change alike. Without it the two thumbs cross, the
   // fill inverts and the emitted values disagree with what the reader sees.
   ContourRange.prototype._rangeClamp = function(low, high, moved) {
     if (!low || !high) return;
     const lo = Number(low.value), hi = Number(high.value);
     if (moved === low && lo > hi) low.value = high.value;
     else if (moved === high && hi < lo) high.value = low.value;
     else if (moved === null && lo > hi) low.value = high.value;
   };
   define("contour-range", ContourRange);
/**
 * Switch: a `role="switch"` checkbox control with label, required, disabled,
 * error and help states. Form associated; emits `contour:change` on toggle.
 * The input's ::after draws the track; there is no separate track element.
 */
class ContourSwitch extends ContourBase {
    static get observed() { return ["label", "required", "checked", "disabled", "error", "help"]; }
    static get properties() { return { label: { attribute: "label" }, required: { attribute: "required", type: Boolean }, checked: { attribute: "checked", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-switch");
      // Authored default captured before toggle reflects into checked.
      if (this._switchDefaultChecked === undefined) this._switchDefaultChecked = this.hasAttribute("checked");
      const label = this.getAttribute("label");
      // Guide's control is label.c-switch wrapping input; sheet paints track on input.
       const input = this.ensure("input.c-switch__input", () => { const el = document.createElement("input"); el.className = "c-switch__input"; el.type = "checkbox"; return el; });
       input.checked = this.hasAttribute("checked");
       input.setAttribute("role", "switch");
      input.setAttribute("aria-checked", String(input.checked));
      this._setCustomState("data-checked", input.checked);
      // `is-disabled` dims the whole host via opacity, so the label span is not
      // a form control axe can recognise as inactive; aria-disabled marks the
      // component inactive for AT (and exempts the dimmed text from contrast).
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); this.setAttribute("aria-disabled", "true"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); this.removeAttribute("aria-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-switch__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-switch__message"; this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-switch__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
      // Input's ::after draws track; separate track span would be unstyled (R18-41).
      if (label) {
        input.setAttribute("aria-label", label);
        const txt = this.querySelector(":scope > span:not([class])") || (() => { const el = document.createElement("span"); this.appendChild(el); return el; })();
        txt.textContent = label;
      }
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "switch", "Switch"));
    }
    enhance() {
      const input = this.querySelector("input");
      if (input && this._internals) {
        input.setAttribute("aria-checked", String(input.checked));
        this._setCustomState("data-checked", input.checked);
        this._setFormValue(input.checked ? (input.value || "on") : null);
        this._syncValidity(this.hasAttribute("required") && !input.checked);
      }
      if (this._wiredSwitch) return;
      this._wiredSwitch = true;
      // Label activation: host not native label, click text/track toggles input; input click left to platform.
      this.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest("input")) return;
        const inp = this.querySelector("input");
        if (!inp || inp.disabled) return;
        e.preventDefault();
        inp.click();
      });
      this.addEventListener("change", (e) => {
        const inp = this.querySelector("input");
        if (!inp || e.target !== inp || !this._internals) return;
        inp.setAttribute("aria-checked", String(inp.checked));
        this._setCustomState("data-checked", inp.checked);
        this._setCustomState("data-indeterminate", false);
        this.removeAttribute("indeterminate");
        this.toggleAttribute("checked", inp.checked);
        this._setFormValue(inp.checked ? (inp.value || "on") : null);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !inp.checked);
      });
    }
    formResetCallback() {
      // checked reflected on toggle; authored default from first-render capture (R20 T-08).
      this._contourResetting = true;
      try {
        this.toggleAttribute("checked", !!this._switchDefaultChecked);
        const inp = this.querySelector("input");
        if (inp) inp.checked = this.hasAttribute("checked");
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
  define("contour-switch", ContourSwitch);
/**
 * Check: a checkbox (or `type="radio"` when `type` is set) with label, name,
 * value, required, checked, disabled, error and help states. The input's
 * ::after draws the box; there is no separate box element. Form associated;
 * emits `contour:change` on toggle.
 */
class ContourCheck extends ContourBase {
    static get observed() { return ["label", "name", "value", "required", "type", "checked", "indeterminate", "disabled", "error", "help"]; }
    static get properties() { return { label: { attribute: "label" }, name: { attribute: "name" }, value: { attribute: "value" }, required: { attribute: "required", type: Boolean }, type: { attribute: "type" }, checked: { attribute: "checked", type: Boolean }, indeterminate: { attribute: "indeterminate", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-check");
      // Authored default captured before toggle reflects into checked.
      if (this._checkDefaultChecked === undefined) this._checkDefaultChecked = this.hasAttribute("checked");
      const label = this.getAttribute("label");
       const input = this.ensure("input.c-check__input", () => { const el = document.createElement("input"); el.className = "c-check__input"; el.type = this.getAttribute("type") === "radio" ? "radio" : "checkbox"; return el; });
       input.checked = this.hasAttribute("checked");
       input.indeterminate = this.hasAttribute("indeterminate") && !input.checked;
      // Input's ::after draws box; separate box span would be unstyled (R18-41).
      if (label) {
        input.setAttribute("aria-label", label);
        const txt = this.querySelector(":scope > span:not([class])") || (() => { const el = document.createElement("span"); this.appendChild(el); return el; })();
        txt.textContent = label;
      }
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "checkbox", "Checkbox"));
      if (this.hasAttribute("name")) input.name = this.getAttribute("name");
      if (this.hasAttribute("value")) input.value = this.getAttribute("value");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-check__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-check__message"; this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-check__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
    }
    enhance() {
      const input = this.querySelector("input");
      if (input && this._internals) {
        this._setCustomState("data-checked", input.checked);
        this._setCustomState("data-indeterminate", input.indeterminate);
        this._setFormValue(input.checked ? (input.value || "on") : null);
        this._syncValidity(this.hasAttribute("required") && !input.checked);
      }
      if (this._wiredCheck) return;
      this._wiredCheck = true;
      // Label activation: host not native label, click text/box toggles input; input click left to platform.
      this.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest("input")) return;
        const inp = this.querySelector("input");
        if (!inp || inp.disabled) return;
        e.preventDefault();
        inp.click();
      });
      this.addEventListener("change", (e) => {
        const inp = this.querySelector("input");
        if (!inp || e.target !== inp || !this._internals) return;
        this._setCustomState("data-checked", inp.checked);
        this._setCustomState("data-indeterminate", false);
        this.removeAttribute("indeterminate");
        this.toggleAttribute("checked", inp.checked);
        this._setFormValue(inp.checked ? (inp.value || "on") : null);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !inp.checked);
      });
    }
    formResetCallback() {
      // Same default-capture contract as contour-switch (R20 T-08).
      this._contourResetting = true;
      try {
        this.toggleAttribute("checked", !!this._checkDefaultChecked);
        const inp = this.querySelector("input");
        if (inp) inp.checked = this.hasAttribute("checked");
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
  define("contour-check", ContourCheck);
/**
 * Radio: a radio button with label, name, value, required, checked, disabled,
 * error and help states. Form associated; unchecking clears the stale FormData
 * entry. Emits `contour:change` on toggle.
 */
class ContourRadio extends ContourBase {
    static get observed() { return ["label", "name", "value", "required", "checked", "disabled", "error", "help"]; }
    static get properties() { return { label: { attribute: "label" }, name: { attribute: "name" }, value: { attribute: "value" }, required: { attribute: "required", type: Boolean }, checked: { attribute: "checked", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-radio");
      const label = this.getAttribute("label");
       const input = this.ensure("input.c-radio__input", () => { const el = document.createElement("input"); el.className = "c-radio__input"; el.type = "radio"; return el; });
       input.checked = this.hasAttribute("checked");
      if (this.hasAttribute("name")) input.name = this.getAttribute("name");
      if (this.hasAttribute("value")) input.value = this.getAttribute("value");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-radio__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-radio__message"; this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-radio__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
      if (label) {
        input.setAttribute("aria-label", label);
        const txt = this.querySelector(":scope > span:not([class])") || (() => { const el = document.createElement("span"); this.appendChild(el); return el; })();
        txt.textContent = label;
      }
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "radio", "Radio"));
    }
    enhance() {
      const input = this.querySelector("input");
      if (input && this._internals) {
        this._setCustomState("data-checked", input.checked);
        this._setCustomState("data-indeterminate", input.indeterminate);
        this._setFormValue(input.checked ? (input.value || "on") : null);
        this._syncValidity(this.hasAttribute("required") && !input.checked);
      }
      if (this._wiredRadio) return;
      this._wiredRadio = true;
      // Label activation: host not native label, click text selects radio; input click left to platform.
      this.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest("input")) return;
        const inp = this.querySelector("input");
        if (!inp || inp.disabled) return;
        e.preventDefault();
        inp.click();
      });
      this.addEventListener("change", (e) => {
        const inp = this.querySelector("input");
        if (!inp || e.target !== inp || !this._internals) return;
        // Unchecking (group movement) must clear stale FormData entry.
        this._setCustomState("data-checked", inp.checked);
        this._setFormValue(inp.checked ? (inp.value || "on") : null);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !inp.checked);
      });
    }
  }
  define("contour-radio", ContourRadio);
  /**
 * Select: a native `<select>` wrapper populated from a JSON `options` attribute
 * (with optgroup support) or an authored `<select>`. Supports label, placeholder,
 * required, disabled, error and help. Form associated; emits `contour:change`.
 */
class ContourSelect extends ContourBase {
    static get observed() { return ["options", "items", "required", "label", "placeholder", "disabled", "error", "help", "value", "name", "multiple", "autocomplete"]; }
    static get properties() { return { options: { attribute: "options" }, items: { attribute: "items" }, required: { attribute: "required", type: Boolean }, label: { attribute: "label" }, placeholder: { attribute: "placeholder" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, value: { attribute: "value" }, name: { attribute: "name" }, multiple: { attribute: "multiple", type: Boolean }, autocomplete: { attribute: "autocomplete" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-select");
      // Authored default captured before commit reflects into value.
      if (this._selectDefault === undefined) this._selectDefault = this.getAttribute("value");
      const options = this.getAttribute("options") || this.getAttribute("items");
      // Slot composition: authored <select> wins over JSON attribute.
      const generated = new Set(this._contourGenerated || []);
      const authored = Array.from(this.children).filter((n) => !generated.has(n));
      if (options && !authored.length) {
        try {
          const parsed = JSON.parse(options);
           const select = this.ensure("select.c-select", () => { const el = document.createElement("select"); el.className = "c-select"; return el; });
           select.innerHTML = "";
           const label = this.getAttribute("label");
           if (label) {
             select.setAttribute("aria-label", label);
           }
           const placeholder = this.getAttribute("placeholder");
           if (placeholder) {
             const ph = document.createElement("option");
             ph.value = "";
             ph.textContent = placeholder;
             ph.disabled = true;
             ph.selected = true;
             select.appendChild(ph);
           }
           // Group support.
           const groups = {};
           parsed.forEach((opt) => {
             const g = (typeof opt === "object" && opt !== null) ? opt.group : null;
             if (g) {
               if (!groups[g]) { groups[g] = document.createElement("optgroup"); groups[g].label = g; select.appendChild(groups[g]); }
               const option = document.createElement("option");
               option.value = typeof opt === "string" ? opt : opt.value;
               option.textContent = typeof opt === "string" ? opt : opt.label;
               groups[g].appendChild(option);
             } else {
               const option = document.createElement("option");
               option.value = typeof opt === "string" ? opt : opt.value;
               option.textContent = typeof opt === "string" ? opt : opt.label;
               select.appendChild(option);
             }
           });
          if (select.parentNode !== this) this.appendChild(select);
          this.classList.remove("c-select");
          select.classList.add("c-select");
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
      // Ensure authored select gets c-select styling.
      const authoredSel = this.querySelector("select");
      if (authoredSel && !authoredSel.classList.contains("c-select")) {
        authoredSel.classList.add("c-select");
        this.classList.remove("c-select");
      }
      // Disabled / error / help contract (applies to authored or generated select).
      const sel = this.querySelector("select");
      if (sel) {
        if (this.hasAttribute("disabled")) { sel.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
        else { sel.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
        // Reflect native attrs: FormData needs name, multi-select needs multiple, value is committed selection.
        if (this.hasAttribute("name")) sel.setAttribute("name", this.getAttribute("name"));
        if (this.hasAttribute("multiple")) sel.setAttribute("multiple", ""); else sel.removeAttribute("multiple");
        if (this.hasAttribute("autocomplete")) sel.setAttribute("autocomplete", this.getAttribute("autocomplete"));
        if (this.hasAttribute("required")) sel.setAttribute("required", ""); else sel.removeAttribute("required");
        const val = this.getAttribute("value");
        if (val !== null) {
          if (sel.multiple) {
            const wanted = new Set(String(val).split(",").map((v) => v.trim()).filter(Boolean));
            Array.from(sel.options).forEach((o) => { o.selected = wanted.has(o.value); });
          } else {
            sel.value = val;
          }
        }
        // R36-011: the closed select ellipsizes its value; title carries the full text.
        sel.title = Array.from(sel.options).filter((o) => o.selected).map((o) => o.textContent).join(", ");
      }
      // Label (applies to both JSON and authored options).
      const label = this.getAttribute("label");
      if (label) {
        let lbl = this.querySelector("label.c-select__label");
        if (!lbl) { lbl = document.createElement("label"); lbl.className = "c-select__label"; this.insertBefore(lbl, sel || this.firstChild); }
        lbl.textContent = label;
        if (sel) {
          if (!sel.id) sel.id = contourId("contour-select");
          lbl.setAttribute("for", sel.id);
          sel.setAttribute("aria-label", label);
        }
      }
      if (!this.querySelector("select")?.hasAttribute("aria-label")) {
        const sel = this.querySelector("select");
        if (sel) sel.setAttribute("aria-label", labelText(this, "select", "Select"));
      }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-select__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-select__message"; this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-select__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
    }
    enhance() {
      if (this._internals) this._syncFormValue();
      if (this._wiredSelect) return;
      this._wiredSelect = true;
      this.addEventListener("input", (e) => {
        const sel = this.querySelector("select");
        if (!sel || e.target !== sel) return;
        this._emitForm("contour:input");
      });
      this.addEventListener("change", (e) => {
        const sel = this.querySelector("select");
        if (!sel || e.target !== sel || !this._internals) return;
        // Reflect whole selection: multi-select sel.value is first only; reflected attr rebuilds on re-render (R20 T-06).
        const committed = sel.multiple ? Array.from(sel.selectedOptions).map((o) => o.value).join(",") : sel.value;
        this.setAttribute("value", committed);
        this._syncFormValue();
        this._emitForm("contour:change");
      });
    }
    // Multi-select submits every selected option under the host name (not select.value); base generic must not collapse to one entry.
    _syncFormValue() {
      if (!this._internals) return;
      const sel = this.querySelector("select");
      if (!sel) return;
      if (sel.multiple) {
        const chosen = Array.from(sel.selectedOptions).map((o) => o.value);
        const name = this.getAttribute("name");
        if (name && chosen.length) {
          const fd = new FormData();
          for (const v of chosen) fd.append(name, v);
          this._setFormValue(fd);
        } else {
          this._setFormValue(null);
        }
        this._syncValidity(this.hasAttribute("required") && !chosen.length);
      } else {
        this._setFormValue(sel.value);
        this._syncValidity(this.hasAttribute("required") && !sel.value);
      }
    }
    formResetCallback() {
      // Restore authored default (not first option or last commit); resetting flag keeps base restore out.
      this._contourResetting = true;
      try {
        const def = this._selectDefault ?? null;
        if (def === null) this.removeAttribute("value");
        else this.setAttribute("value", def);
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
    formStateRestoreCallback(state) {
      const sel = this.querySelector("select");
      if (!sel || !this._internals) return;
      const values = state instanceof FormData
        ? Array.from(state.getAll(this.getAttribute("name"))).map(String)
        : (state == null ? [] : String(state).split(",").map((v) => v.trim()).filter(Boolean));
      this._contourResetting = true;
      try {
        if (sel.multiple) {
          const wanted = new Set(values);
          for (const o of sel.options) o.selected = wanted.has(o.value);
          this.setAttribute("value", values.join(","));
        } else {
          sel.value = values[0] || "";
          this.setAttribute("value", sel.value);
        }
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
  define("contour-select", ContourSelect);




/**
 * Version: a `<select>` of version options from a JSON `options` attribute,
 * with `selected` support per option. Form associated; emits `contour:change`.
 */
class ContourVersionControl extends ContourBase {
    static get observed() { return ["options", "items", "value", "name"]; }
    static get formAssociated() { return true; }
    static get properties() { return { options: { attribute: "options" }, items: { attribute: "items" }, value: { attribute: "value" }, name: { attribute: "name" } }; }
    render() {
      this.classList.add("c-version");
      // Authored default captured before any commit reflects into `value`.
      if (this._versionDefault === undefined) this._versionDefault = this.getAttribute("value");
      const options = this.getAttribute("options") || this.getAttribute("items");
      const generated = new Set(this._contourGenerated || []);
      const authored = Array.from(this.children).filter((n) => !generated.has(n));
      if (options && !authored.length) {
        try {
          const parsed = JSON.parse(options);
           const select = this.ensure("select.c-version", () => { const el = document.createElement("select"); el.className = "c-version"; return el; });
           select.innerHTML = "";
           if (!select.hasAttribute("aria-label")) select.setAttribute("aria-label", labelText(this, "version", "Version"));
          parsed.forEach((opt) => {
            const option = document.createElement("option");
            if (typeof opt === "string") { option.value = opt; option.textContent = opt; }
            else { option.value = opt.value || opt.label; option.textContent = opt.label || opt.value; if (opt.selected) option.selected = true; }
            select.appendChild(option);
          });
          if (select.parentNode !== this) this.appendChild(select);
          this.classList.remove("c-version");
          select.classList.add("c-version");
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
      // The committed value selects the option (R20 T-07): without this the
      // host always submitted the first option regardless of `value`.
      const sel = this.querySelector("select");
      if (sel) {
        if (this.hasAttribute("name")) sel.setAttribute("name", this.getAttribute("name"));
        const val = this.getAttribute("value");
        if (val !== null) sel.value = val;
      }
    }
    enhance() {
      const sync = () => {
        const select = this.querySelector("select");
        if (!select || !this._internals) return;
        this._setFormValue(select.value);
      };
      sync();
      if (this._wiredVersion) return;
      this._wiredVersion = true;
      this.addEventListener("change", (e) => {
        const select = this.querySelector("select");
        if (!select || e.target !== select) return;
        // Reflect the committed selection so a consumer reading `value` sees
        // what the user picked, and a re-render rebuilds it.
        this.setAttribute("value", select.value);
        sync();
        this._emitForm("contour:change");
      });
    }
    formResetCallback() {
      // Restore the authored default, not the first option (R20 T-08).
      this._contourResetting = true;
      try {
        const def = this._versionDefault ?? null;
        if (def === null) this.removeAttribute("value");
        else this.setAttribute("value", def);
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
  define("contour-version", ContourVersionControl);
/**
 * Textarea: a `<textarea>` wrapper with placeholder, required, disabled, error
 * and help states. Form associated; emits `contour:input` / `contour:change`.
 */
class ContourTextarea extends ContourBase {
    static get observed() { return ["placeholder", "required", "disabled", "error", "help", "value", "name", "label"]; }
    static get properties() { return { placeholder: { attribute: "placeholder" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, value: { attribute: "value" }, name: { attribute: "name" }, label: { attribute: "label" } }; }
    static get formAssociated() { return true; }
    render() {
      const ta = this.ensure("textarea", () => { const el = document.createElement("textarea"); el.className = "c-textarea"; return el; });
      ta.className = "c-textarea";
      // value and name reach the generated control; typed text survives re-renders via base user-dirty tracking.
      if (this.hasAttribute("name")) ta.name = this.getAttribute("name");
      else ta.removeAttribute("name");
      if (this.hasAttribute("value")) ta.value = this.getAttribute("value");
      if (this.hasAttribute("aria-label") && !ta.hasAttribute("aria-label")) ta.setAttribute("aria-label", this.getAttribute("aria-label"));
      if (this.hasAttribute("label") && !ta.hasAttribute("aria-label")) ta.setAttribute("aria-label", this.getAttribute("label"));
      if (!ta.hasAttribute("aria-label")) ta.setAttribute("aria-label", labelText(this, "textarea", "Textarea"));
      if (this.hasAttribute("placeholder")) ta.placeholder = this.getAttribute("placeholder");
      else ta.removeAttribute("placeholder");
      if (this.hasAttribute("required")) ta.setAttribute("required", "");
      else ta.removeAttribute("required");
      if (this.hasAttribute("disabled")) { ta.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { ta.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-textarea__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-textarea__message"; this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-textarea__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
    }
    enhance() {
      const ta = this.querySelector("textarea");
      if (ta && this._internals) {
        this._setFormValue(ta.value);
        this._syncValidity(this.hasAttribute("required") && !ta.value.trim());
      }
      if (this._wiredTextarea) return;
      this._wiredTextarea = true;
      this.addEventListener("input", (e) => {
        const t = this.querySelector("textarea");
        if (!t || e.target !== t || !this._internals) return;
        this._setFormValue(t.value);
        this._emitForm("contour:input");
        this._syncValidity(this.hasAttribute("required") && !t.value.trim());
      });
      this.addEventListener("change", (e) => {
        const t = this.querySelector("textarea");
        if (!t || e.target !== t || !this._internals) return;
        this._setFormValue(t.value);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !t.value.trim());
      });
    }
  }
  define("contour-textarea", ContourTextarea);
/**
 * Input: an `<input>` wrapper with type, placeholder, required, value, disabled,
 * error and help states. Form associated; emits `contour:input` / `contour:change`.
 *
 * The help/error message (`.c-input__message`) carries a per-instance `id` and is
 * linked to the generated `<input>` with `aria-describedby`; `error` also sets
 * `aria-invalid="true"`. The CSS `:user-valid` / `:user-invalid` de-emphasis is
 * the visual half of that state — it activates only after the user has edited and
 * blurred the control (the browser's `:user-*` heuristic), so a pristine field is
 * never marked invalid before the user types.
 */
class ContourInputFull extends ContourBase {
    static get observed() { return ["type", "placeholder", "required", "value", "disabled", "error", "help", "label", "name"]; }
    static get properties() { return { type: { attribute: "type" }, placeholder: { attribute: "placeholder" }, required: { attribute: "required", type: Boolean }, value: { attribute: "value" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, label: { attribute: "label" }, name: { attribute: "name" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-input");
      const input = this.ensure("input", () => { const el = document.createElement("input"); el.className = "c-input"; return el; });
      input.className = "c-input";
      input.type = this.getAttribute("type") || "text";
       input.placeholder = this.getAttribute("placeholder") || "";
      // The name keys the base class's value/focus preservation and matches
      // the native control's own contract (R20 T-02/T-08).
      if (this.hasAttribute("name")) input.name = this.getAttribute("name");
      else input.removeAttribute("name");
       let label = this.getAttribute("label");
       if (!label) {
         const field = this.closest("contour-field");
         if (field) label = field.getAttribute("label");
       }
       if (label) input.setAttribute("aria-label", label);
       else if (!input.getAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "input", "Input"));
      if (this.hasAttribute("value")) input.value = this.getAttribute("value");
      if (this.hasAttribute("required")) input.setAttribute("required", "");
      else input.removeAttribute("required");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      // Error/help text
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-input__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-input__message"; this.appendChild(msg); }
        // U-11: a stable per-instance id links the message to the control via
        // aria-describedby, so a screen reader reads help/error on focus.
        if (!msg.id) msg.id = contourId("input-message");
        msg.textContent = err || help || "";
        msg.classList.toggle("c-input__message--error", !!err);
        input.setAttribute("aria-describedby", msg.id);
      } else if (msg) { msg.remove(); input.removeAttribute("aria-describedby"); }
      // U-11: `aria-invalid` reflects the error state to AT (the CSS :user-invalid
      // de-emphasis is the visual half; this is the semantic half).
      if (err) { this.classList.add("is-error"); input.setAttribute("aria-invalid", "true"); }
      else { this.classList.remove("is-error"); input.removeAttribute("aria-invalid"); }
    }
    enhance() {
      const input = this.querySelector("input");
      if (input && this._internals) {
        this._setFormValue(input.value);
        this._syncValidity(this.hasAttribute("required") && !input.value.trim());
      }
      if (this._wiredInput) return;
      this._wiredInput = true;
      this.addEventListener("input", (e) => {
        const inp = this.querySelector("input");
        if (!inp || e.target !== inp || !this._internals) return;
        this._setFormValue(inp.value);
        this._emitForm("contour:input");
        this._syncValidity(this.hasAttribute("required") && !inp.value.trim());
      });
      this.addEventListener("change", (e) => {
        const inp = this.querySelector("input");
        if (!inp || e.target !== inp || !this._internals) return;
        this._setFormValue(inp.value);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !inp.value.trim());
      });
    }
  }
  define("contour-input", ContourInputFull);
/**
 * InputGroup: a text input with an optional search icon, a clear (×) affordance
 * and a submit (→) affordance. Attributes: `label`, `placeholder`, `clearable`,
 * `submit`, `value`, `name`, `required`, `disabled`. Form associated: the host
 * submits its value through ElementInternals. Emits `contour:input` /
 * `contour:change`, and `contour:change` (bubbles, composed) with `{ value: "" }`
 * on clear.
 */
class ContourInputGroup extends ContourBase {
    static get observed() { return ["label", "placeholder", "clearable", "submit", "value", "name", "required", "disabled"]; }
    static get properties() { return { label: { attribute: "label" }, placeholder: { attribute: "placeholder" }, clearable: { attribute: "clearable", type: Boolean }, submit: { attribute: "submit", type: Boolean }, value: { attribute: "value" }, name: { attribute: "name" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-input-group");
      const icon = this.ensure("svg", () => { const el = document.createElementNS("http://www.w3.org/2000/svg", "svg"); el.setAttribute("aria-hidden", "true"); const use = document.createElementNS("http://www.w3.org/2000/svg", "use"); use.setAttribute("href", "#i-search"); el.appendChild(use); return el; });
      const input = this.ensure("input.c-input", () => { const el = document.createElement("input"); el.className = "c-input"; el.type = "text"; return el; });
      input.placeholder = this.getAttribute("placeholder") || this.getAttribute("label") || "";
      // Form participation (R20 T-05): the host submits through internals,
      // and the inner control carries the name/value the author wrote.
      if (this.hasAttribute("name")) input.name = this.getAttribute("name");
      else input.removeAttribute("name");
      if (this.hasAttribute("value")) input.value = this.getAttribute("value");
      if (this.hasAttribute("required")) input.setAttribute("required", "");
      else input.removeAttribute("required");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const label = this.getAttribute("label");
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", label || "Search");
      // Clear affordance.
      const oldClear = this.querySelector(".c-input-group__clear");
      if (oldClear) oldClear.remove();
      if (this.hasAttribute("clearable")) {
        const btn = document.createElement("button");
        btn.className = "c-input-group__clear";
        btn.type = "button";
        btn.setAttribute("aria-label", labelText(this, "clear", "Clear"));
        btn.textContent = "×";
        this.appendChild(btn);
      }
      // Submit affordance.
      const oldSubmit = this.querySelector(".c-input-group__submit");
      if (oldSubmit) oldSubmit.remove();
      if (this.hasAttribute("submit")) {
        const btn = document.createElement("button");
        btn.className = "c-input-group__submit";
        btn.type = "submit";
        btn.setAttribute("aria-label", labelText(this, "submit", "Submit"));
        btn.textContent = "→";
        this.appendChild(btn);
      }
    }
    enhance() {
      const input = this.querySelector("input.c-input");
      if (input && this._internals) {
        this._setFormValue(input.value);
        this._syncValidity(this.hasAttribute("required") && !input.value.trim());
      }
      if (this._wiredInputGroup) return;
      this._wiredInputGroup = true;
      this.addEventListener("input", (e) => {
        const inp = this.querySelector("input.c-input");
        if (!inp || e.target !== inp || !this._internals) return;
        this._setFormValue(inp.value);
        this._emitForm("contour:input");
        this._syncValidity(this.hasAttribute("required") && !inp.value.trim());
      });
      this.addEventListener("change", (e) => {
        const inp = this.querySelector("input.c-input");
        if (!inp || e.target !== inp || !this._internals) return;
        this._setFormValue(inp.value);
        this._emitForm("contour:change");
        this._syncValidity(this.hasAttribute("required") && !inp.value.trim());
      });
      this.addEventListener("click", (e) => {
        const clear = e.target && e.target.closest ? e.target.closest(".c-input-group__clear") : null;
        if (clear && this.contains(clear)) {
          e.preventDefault();
          const input = this.querySelector("input.c-input");
          if (input) { input.value = ""; input.focus(); }
          if (this._internals) {
            this._setFormValue("");
            this._syncValidity(this.hasAttribute("required"));
          }
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: "" } }));
        }
      });
    }
  }
  define("contour-input-group", ContourInputGroup);




/**
 * RadioList: a `role="radiogroup"` of radio options from a JSON `items`
 * attribute (or remote `src`). Supports roving tabindex, Home/End navigation,
 * RTL, empty/loading/error states, and `formResetCallback` that re-renders from
 * the authored `items` payload. Form associated; emits `contour:change`.
 */
class ContourRadioList extends ContourBase {
    static get observed() { return ["items", "options", "name", "value", "required", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "dir", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, options: { attribute: "options" }, name: { attribute: "name" }, value: { attribute: "value" }, required: { attribute: "required", type: Boolean }, src: { attribute: "src" } }; }
    static get formAssociated() { return true; }
    attributeChangedCallback(name, oldValue, newValue) {
      // A `value` written by sync() reflects the user's pick; the radios already
      // show it, so a re-render would only rebuild the list and detach the
      // focused input (losing focus mid-interaction). The attribute still sets,
      // so el.value reads it and a later render restores from it.
      if (name === "value" && this._radioSync) return;
      super.attributeChangedCallback(name, oldValue, newValue);
    }
    render() {
      this.classList.add("c-radio-list");
      this.setAttribute("role", "radiogroup");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("name") || "Options");
      // R31-74: required is a group constraint; mirror it to the radiogroup.
      if (this.hasAttribute("required")) this.setAttribute("aria-required", "true"); else this.removeAttribute("aria-required");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "radio-list")) return;
       const items = remoteData(this, "items") || this.getAttribute("options") || this.getAttribute("items");
       // R31-74: keep the current selection across a re-render. The radios are
       // rebuilt from `items` every render, so without this a host attribute
       // change (or a form reset) drops the checked item. The authored `value`
       // attribute seeds it; otherwise the previously checked item is kept.
       const prevChecked = this.querySelector("input.c-radio__input:checked");
       const desired = this.hasAttribute("value") ? this.getAttribute("value") : (prevChecked ? prevChecked.value : null);
       Array.from(this.querySelectorAll("label.c-radio")).forEach((l) => l.remove());
       if (items) {
         try {
           const parsed = JSON.parse(items);
           const groupName = this.getAttribute("name") || contourId("radio-list");
           parsed.forEach((it) => {
             const lbl = document.createElement("label");
             lbl.className = "c-radio";
             const input = document.createElement("input");
             input.type = "radio";
             input.className = "c-radio__input";
             input.name = groupName;
            input.tabIndex = -1;
            if (typeof it === "string") { input.value = it; if (it === desired) input.checked = true; lbl.appendChild(input); lbl.appendChild(document.createTextNode(" " + it)); }
            else { input.value = it.value || it.label; if (it.checked || (desired != null && String(it.value || it.label) === String(desired))) input.checked = true; lbl.appendChild(input); const span = document.createElement("span"); span.textContent = it.label || it.value; lbl.appendChild(span); }
            this.appendChild(lbl);
          });
          // Roving tabindex: only the checked item (or the first) is in the tab
          // order, exactly like a native radiogroup.
          const radios = Array.from(this.querySelectorAll("input.c-radio__input"));
          const checked = radios.find((r) => r.checked) || radios[0];
          if (checked) checked.tabIndex = 0;
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        renderEmpty(this, "radio-list");
      }
    }
    enhance() {
      const sync = () => {
        const checked = this.querySelector("input.c-radio__input:checked");
        const val = checked ? checked.value : null;
        if (this._internals) this._setFormValue(val);
        // R31-74: reflect the selection into `value` so el.value reads it and a
        // re-render restores it; required reports group validity. The self-write
        // is flagged so it does not re-render and detach the focused radio.
        if (val != null && this.getAttribute("value") !== val) {
          this._radioSync = true;
          try { this.setAttribute("value", val); } finally { this._radioSync = false; }
        }
        this._syncValidity(this.hasAttribute("required") && val == null);
      };
      sync();
      if (this._wiredRadioList) return;
      this._wiredRadioList = true;
      // Form life + group semantics, delegated on the host (rule 12): the
      // inputs are rebuilt on every render, so node-bound listeners would die.
      this.addEventListener("change", (e) => {
        const input = e.target && e.target.closest ? e.target.closest("input.c-radio__input") : null;
        if (!input || !this.contains(input)) return;
        sync();
        this._emitForm("contour:change");
      });
      this.addEventListener("keydown", (e) => {
        const radios = Array.from(this.querySelectorAll("input.c-radio__input"));
        if (!radios.length) return;
        const idx = radios.indexOf(e.target);
        if (idx === -1) return;
        const rtl = (this.getAttribute("dir") || document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl";
        let next = -1;
        if (e.key === "ArrowDown") next = (idx + 1) % radios.length;
        else if (e.key === "ArrowUp") next = (idx - 1 + radios.length) % radios.length;
        else if (e.key === "ArrowRight") next = rtl ? (idx - 1 + radios.length) % radios.length : (idx + 1) % radios.length;
        else if (e.key === "ArrowLeft") next = rtl ? (idx + 1) % radios.length : (idx - 1 + radios.length) % radios.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = radios.length - 1;
        else return;
        e.preventDefault();
        const before = radios.find((r) => r.checked);
        for (const r of radios) r.tabIndex = -1;
        radios[next].tabIndex = 0;
        radios[next].checked = true;
        radios[next].focus();
        sync();
        // Native radio groups fire change when an arrow moves the selection;
        // wrap-around onto the same radio is not a change.
        if (before !== radios[next]) this._emitForm("contour:change");
      });
    }
    formResetCallback() {
      // Authored default lives in the `items` payload (it.checked); re-render from data under the resetting flag so base checked-restore doesn't resurrect the user's selection.
      this._contourResetting = true;
      try {
        if (this.isConnected && this._contourAuthored) this.attributeChangedCallback("__rerender__", null, "");
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
define("contour-radio-list", ContourRadioList);

// Fieldset: a <fieldset> with a <legend> for grouping controls; platform draws the boundary.
class ContourFieldset extends ContourBase {
  static get observed() { return ["legend", "disabled"]; }
  static get properties() { return { legend: { attribute: "legend" }, disabled: { attribute: "disabled", type: Boolean } }; }
  render() {
    const fs = this.ensure("fieldset", () => { const el = document.createElement("fieldset"); el.className = "c-fieldset"; return el; });
    if (this.hasAttribute("disabled")) fs.setAttribute("disabled", ""); else fs.removeAttribute("disabled");
    const legend = this.getAttribute("legend");
    let lg = fs.querySelector("legend");
    if (legend) {
      if (!lg) { lg = document.createElement("legend"); lg.className = "c-fieldset__legend"; fs.prepend(lg); }
      lg.textContent = legend;
    } else if (lg) lg.remove();
    // Move authored children into the fieldset (light DOM).
    const authored = Array.from(this.children).filter((c) => c !== fs);
    if (authored.length) { authored.forEach((c) => fs.appendChild(c)); }
  }
}
define("contour-fieldset", ContourFieldset);

// Checkbox group: a fieldset of checkboxes with a shared name. Form associated: host owns group value, value reflects comma-joined selection, required reports group validity, emits contour:change { value, values }.
// R31-36: the option payload answers to both spellings this system uses — `options` (a select's word) and `items` (a list's word) — so one vocabulary does not stop at the component boundary.
class ContourCheckboxGroup extends ContourBase {
  static get observed() { return ["legend", "name", "options", "items", "value", "required", "disabled"]; }
  static get properties() { return { legend: { attribute: "legend" }, name: { attribute: "name" }, options: { attribute: "options" }, items: { attribute: "items" }, value: { attribute: "value" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean } }; }
  static get formAssociated() { return true; }
  render() {
    this.classList.add("c-checkbox-group");
    // Authored default captured before any toggle reflects into `value`.
    if (this._checkboxGroupDefault === undefined) this._checkboxGroupDefault = this.getAttribute("value");
    const fs = this.ensure("fieldset", () => { const el = document.createElement("fieldset"); el.className = "c-checkbox-group__fieldset"; return el; });
    if (this.hasAttribute("disabled")) fs.setAttribute("disabled", ""); else fs.removeAttribute("disabled");
    // `aria-required` is not allowed on a <fieldset> (axe aria-allowed-attr);
    // a checkbox does accept it, so the required flag travels on each box.
    // The group's own validity still enforces "at least one checked".
    fs.removeAttribute("aria-required");
    const legend = this.getAttribute("legend");
    let lg = fs.querySelector("legend");
    if (legend) {
      if (!lg) { lg = document.createElement("legend"); lg.className = "c-checkbox-group__legend"; fs.prepend(lg); }
      lg.textContent = legend;
    } else if (lg) lg.remove();
    const name = this.getAttribute("name") || "group";
    const options = this.getAttribute("options") || this.getAttribute("items");
    const selected = (this.getAttribute("value") || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (options) {
      try {
        const parsed = JSON.parse(options);
        Array.from(fs.querySelectorAll(".c-check")).forEach((n) => n.remove());
        parsed.forEach((opt) => {
          const label = typeof opt === "string" ? opt : (opt.label || opt.value || "");
          const value = typeof opt === "string" ? opt : (opt.value || opt.label || "");
          const wrap = document.createElement("label");
          wrap.className = "c-check";
          const input = document.createElement("input");
          input.type = "checkbox";
          input.className = "c-check__input";
          input.name = name;
          input.value = value;
          // Boxes share the group name, so name-based focus matching lands on the first; per-option preserve key restores focus to the clicked box.
          input.setAttribute("data-contour-preserve-key", value);
          if (selected.includes(value)) input.checked = true;
          const span = document.createElement("span");
          span.textContent = label;
          wrap.appendChild(input);
          wrap.appendChild(span);
          fs.appendChild(wrap);
        });
      } catch (e) { warnBadJson(this, "attribute", e); }
    }
    // R31-62: apply `value` to authored checkbox children too, not only the JSON
    // `options` branch. A consumer who authors <input type="checkbox" value="a">
    // with value="a,c" must see both boxes checked and submit both entries.
    // Authored <contour-check> children upgrade after this render and only then
    // create their inner input, so re-apply on the next microtask and frame.
    if (selected.length) {
      const apply = () => {
        if (!this.isConnected) return;
        // Enforce the EXACT, CURRENT selection — re-read the live value, do not
        // trust the snapshot captured when this render ran. A reset schedules an
        // apply on a microtask AND a frame; if the user unchecks before that
        // frame fires (a loaded machine delays rAF past the test's settle), a
        // snapshot-based apply would re-check the old box and the required group
        // would never report empty. Reading the live value makes a stale apply a
        // no-op that agrees with the newest state.
        const current = (this.getAttribute("value") || "").split(",").map((s) => s.trim()).filter(Boolean);
        for (const input of this.querySelectorAll("input[type=checkbox]")) {
          input.checked = current.includes(input.value);
        }
        if (this._internals) this._syncFormValue();
      };
      apply();
      if (typeof queueMicrotask === "function") queueMicrotask(apply);
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(apply);
    }
    // Required travels on each checkbox, not the fieldset (see above).
    this._syncRequired();
  }
  _syncRequired() {
    const req = this.hasAttribute("required");
    for (const input of this.querySelectorAll("input[type=checkbox]")) {
      if (req) input.setAttribute("aria-required", "true");
      else input.removeAttribute("aria-required");
    }
  }
  enhance() {
    if (this._internals) this._syncFormValue();
    // Authored children create their inner input during upgrade, after render;
    // re-apply the required flag once they exist.
    this._syncRequired();
    if (this._wiredCheckboxGroup) return;
    this._wiredCheckboxGroup = true;
    this.addEventListener("change", (e) => {
      const t = e.target;
      if (t && t.matches && t.matches("input[type=checkbox]")) {
        const values = Array.from(this.querySelectorAll("input[type=checkbox]:checked")).map((i) => i.value);
        // Reflect the group value so `el.value` reads the live selection and
        // a re-render rebuilds it; the attribute write re-renders synchronously.
        this.setAttribute("value", values.join(","));
        this._syncFormValue();
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: values.join(","), values } }));
      }
    });
  }
  // Each checked box is its own entry under the host name (native repeated-entry shape); host owns reset/validity; formdata re-sync calls this.
  _syncFormValue() {
    if (!this._internals) return;
    const checked = Array.from(this.querySelectorAll("input[type=checkbox]:checked"));
    const name = this.getAttribute("name");
    if (name && checked.length) {
      const fd = new FormData();
      for (const c of checked) fd.append(name, c.value);
      this._setFormValue(fd);
    } else {
      this._setFormValue(null);
    }
    this._syncValidity(this.hasAttribute("required") && !checked.length);
  }
  formResetCallback() {
    // Restore the authored default, not the last reflected selection.
    this._contourResetting = true;
    try {
      const def = this._checkboxGroupDefault ?? null;
      if (def === null) this.removeAttribute("value");
      else this.setAttribute("value", def);
      this._syncFormValue();
    } finally {
      this._contourResetting = false;
    }
  }
  formStateRestoreCallback(state) {
    const values = state instanceof FormData
      ? Array.from(state.getAll(this.getAttribute("name"))).map(String)
      : (state == null ? [] : String(state).split(",").map((v) => v.trim()).filter(Boolean));
    this._contourResetting = true;
    try {
      this.setAttribute("value", values.join(","));
      this._syncFormValue();
    } finally {
      this._contourResetting = false;
    }
  }
}
define("contour-checkbox-group", ContourCheckboxGroup);

// Search field: type=search with a search icon and accessible name; form associated via ElementInternals with reset/required validity.
class ContourSearchField extends ContourBase {
  static get observed() { return ["value", "placeholder", "label", "name", "required", "disabled"]; }
  static get properties() { return { value: { attribute: "value" }, placeholder: { attribute: "placeholder" }, label: { attribute: "label" }, name: { attribute: "name" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean } }; }
  static get formAssociated() { return true; }
  render() {
    this.classList.add("c-search-field");
    const input = this.ensure("input", () => { const el = document.createElement("input"); el.type = "search"; el.className = "c-search-field__input"; return el; });
    input.placeholder = this.getAttribute("placeholder") || "Search";
    if (this.getAttribute("value") !== null) input.value = this.getAttribute("value");
    if (this.hasAttribute("name")) input.name = this.getAttribute("name");
    if (this.hasAttribute("required")) input.setAttribute("required", "");
    else input.removeAttribute("required");
    if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
    else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
    const label = this.getAttribute("label");
    if (label) input.setAttribute("aria-label", label);
    else if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", labelText(this, "search", "Search"));
  }
  enhance() {
    const input = this.querySelector("input");
    if (input && this._internals) {
      this._setFormValue(input.value);
      this._syncValidity(this.hasAttribute("required") && !input.value.trim());
    }
    if (this._wiredSearchField) return;
    this._wiredSearchField = true;
    this.addEventListener("input", (e) => {
      const t = e.target;
      if (t && t.matches && t.matches("input")) {
        if (this._internals) {
          this._setFormValue(t.value);
          this._syncValidity(this.hasAttribute("required") && !t.value.trim());
        }
        this._emitForm("contour:input");
      }
    });
    this.addEventListener("change", (e) => {
      const t = e.target;
      if (!t || !t.matches || !t.matches("input") || !this._internals) return;
      this._setFormValue(t.value);
      this._emitForm("contour:change");
      this._syncValidity(this.hasAttribute("required") && !t.value.trim());
    });
  }
}
define("contour-search-field", ContourSearchField);

// Density toggle: a two-state control (comfortable / compact) that sets a
// data-density attribute on the host. The consumer's CSS reads it.
class ContourDensityToggle extends ContourBase {
  static get observed() { return ["value", "label"]; }
  static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" } }; }
  render() {
    this.classList.add("c-density-toggle");
    const value = this.getAttribute("value") || "comfortable";
    this.setAttribute("data-density", value);
    const btn = this.ensure("button", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-density-toggle__btn"; el.type = "button"; return el; });
    const label = this.getAttribute("label") || (value === "compact" ? "Compact" : "Comfortable");
    btn.textContent = label;
    btn.setAttribute("aria-pressed", value === "compact" ? "true" : "false");
  }
  enhance() {
    if (this._wiredDensityToggle) return;
    this._wiredDensityToggle = true;
    this.addEventListener("click", () => {
      const next = this.getAttribute("data-density") === "compact" ? "comfortable" : "compact";
      this.setAttribute("value", next);
      this.setAttribute("data-density", next);
      const btn = this.querySelector(".c-density-toggle__btn");
      if (btn) { btn.textContent = next === "compact" ? "Compact" : "Comfortable"; btn.setAttribute("aria-pressed", next === "compact" ? "true" : "false"); }
      this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: next } }));
    });
  }
}
define("contour-density-toggle", ContourDensityToggle);
