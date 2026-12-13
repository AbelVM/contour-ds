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



class ContourPressableFull extends ContourBase {
    static get observed() { return ["disabled", "label"]; }
    static get properties() { return { disabled: { attribute: "disabled", type: Boolean } }; }
    render() {
      this.classList.add("c-pressable");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Pressable");
      if (this.hasAttribute("disabled")) {
        this.setAttribute("aria-disabled", "true");
        this.setAttribute("tabindex", "-1");
      } else {
        this.removeAttribute("aria-disabled");
        if (!this.hasAttribute("tabindex") || this.getAttribute("tabindex") === "-1") this.setAttribute("tabindex", "0");
      }
    }
    enhance() {
      if (this._wiredPressable) return;
      this._wiredPressable = true;
// disabled pressable must not activate (capture phase fires first).
      const isDisabled = () => this.hasAttribute("disabled") || this.getAttribute("aria-disabled") === "true";
      this.addEventListener("click", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      this.addEventListener("keydown", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.click(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); }
      });
    }
  }
  define("contour-pressable", ContourPressableFull);
class ContourResizeHandleFull extends ContourBase {
    render() {
      this.classList.add("c-resize-handle");
      if (!this.hasAttribute("role")) this.setAttribute("role", "separator");
      if (!this.hasAttribute("aria-valuenow")) this.setAttribute("aria-valuenow", "0");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "resize-handle", "Resize handle"));
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      if (!this.hasAttribute("aria-orientation")) this.setAttribute("aria-orientation", "horizontal");
    }
    enhance() {
      if (this._wiredResizeHandle) return;
      this._wiredResizeHandle = true;
// Keyboard resize: arrows nudge 5%, Home/End to min/max; dispatches contour:resize.
      this.addEventListener("keydown", (e) => {
// Home/End send finite delta (±Infinity serialises to null).
        const cur = Number(this.getAttribute("aria-valuenow")) || 0;
        let delta = 0;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -5;
        else if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = 5;
        else if (e.key === "Home") delta = -cur;           // jump to min (0)
        else if (e.key === "End") delta = 100 - cur;       // jump to max (100)
        else return;
        e.preventDefault();
        const next = Math.min(100, Math.max(0, cur + delta));
        this.setAttribute("aria-valuenow", String(next));
        this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { value: next, delta } }));
      });
    }
  }
  define("contour-resize-handle", ContourResizeHandleFull);
class ContourSearchTriggerFull extends ContourBase {
    static get observed() { return ["label", "shortcut"]; }
    static get properties() { return { label: { attribute: "label" }, shortcut: { attribute: "shortcut" } }; }
    render() {
      this.classList.add("c-search-trigger");
      const label = this.getAttribute("label") || "Search";
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
      const span = this.ensure(".c-search-trigger__text", () => { const el = document.createElement("span"); el.className = "c-search-trigger__text"; return el; });
      span.className = "c-search-trigger__text";
      if (!span.textContent.trim() || span.textContent.trim() !== label) span.textContent = label;
      const kbd = this.ensure("kbd.c-search-trigger__kbd", () => { const el = document.createElement("kbd"); el.className = "c-search-trigger__kbd"; return el; });
      kbd.className = "c-search-trigger__kbd";
      kbd.textContent = this.getAttribute("shortcut") || "⌘K";
    }
  }
  define("contour-search-trigger", ContourSearchTriggerFull);
class ContourShortcutListFull extends ContourBase {
    static get observed() { return ["title"]; }
    static get properties() { return { title: { attribute: "title" } }; }
    render() {
      this.classList.add("c-shortcut-list");
      this.setAttribute("role", "list");
      // R38-I: the list owns the listitem contract for its rows (a row
      // mounted standalone claims no role — see ContourShortcutRowFull).
      this.querySelectorAll("contour-shortcut-row").forEach((r) => {
        if (!r.hasAttribute("role")) r.setAttribute("role", "listitem");
      });
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-shortcut-list__title", () => { const el = document.createElement("div"); el.className = "c-shortcut-list__title"; return el; });
        t.textContent = title;
      }
    }
  }
  define("contour-shortcut-list", ContourShortcutListFull);
class ContourShortcutRowFull extends ContourBase {
    static get observed() { return ["desc", "key"]; }
    static get properties() { return { desc: { attribute: "desc" }, key: { attribute: "key" } }; }
    render() {
      this.classList.add("c-shortcut-row");
// Rows get role=listitem so list > listitem is valid — but only inside a
// list. A standalone row claiming listitem violates aria-required-parent
// (R38-I); contour-shortcut-list stamps its rows, and a row rendered into
// any list ancestor claims the role itself.
      const inList = this.closest("contour-shortcut-list, [role='list'], ul, ol");
      if (!this.hasAttribute("role") && inList) this.setAttribute("role", "listitem");
      const key = this.getAttribute("key");
      const desc = this.getAttribute("desc");
      if (key) {
        const k = this.ensure(".c-shortcut-row__keys", () => { const el = document.createElement("kbd"); el.className = "c-shortcut-row__keys"; return el; });
        k.className = "c-shortcut-row__keys";
        k.textContent = key;
      } else {
        const k = this.querySelector(".c-shortcut-row__keys");
        if (k) k.remove();
      }
      if (desc) {
        const s = this.ensure(".c-shortcut-row__label", () => { const el = document.createElement("span"); el.className = "c-shortcut-row__label"; return el; });
        s.className = "c-shortcut-row__label";
        s.textContent = desc;
      } else {
        const s = this.querySelector(".c-shortcut-row__label");
        if (s) s.remove();
      }
    }
  }
  define("contour-shortcut-row", ContourShortcutRowFull);
class ContourShortcutPanelFull extends ContourBase {
    static get observed() { return ["title"]; }
    static get properties() { return { title: { attribute: "title" } }; }
    render() {
      this.classList.add("c-shortcut-panel");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-shortcut-panel__title", () => { const el = document.createElement("div"); el.className = "c-shortcut-panel__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-shortcut-panel__title");
        if (t) t.remove();
      }
    }
  }
  define("contour-shortcut-panel", ContourShortcutPanelFull);
  class ContourShortcutOverlayFull extends ContourBase {
    static get observed() { return ["title", "open", "keybind"]; }
    static get properties() { return { title: { attribute: "title" }, open: { attribute: "open", type: Boolean }, keybind: { attribute: "keybind" } }; }
    render() {
      this.classList.add("c-shortcut-overlay");
      if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
      if (!this.hasAttribute("aria-modal")) this.setAttribute("aria-modal", "true");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Keyboard shortcuts");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-shortcut-overlay__title", () => { const el = document.createElement("div"); el.className = "c-shortcut-overlay__title"; return el; });
        t.textContent = title;
      }
      if (this.hasAttribute("open")) this.removeAttribute("hidden");
      else if (!this.hasAttribute("hidden")) this.setAttribute("hidden", "");
    }
    show() {
// R31-73: re-entry (a keydown plus a click) must not stack the modal lock.
      if (this.hasAttribute("open")) return;
// capture opener, focus first focusable element.
      this._opener = document.activeElement;
      this.setAttribute("open", "");
      this.removeAttribute("hidden");
      modalContain(this, true);
      this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
      const first = this.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
      if (first) first.focus();
    }
    hide() {
      if (!this.hasAttribute("open")) return;
      this.removeAttribute("open");
      this.setAttribute("hidden", "");
      modalContain(this, false);
      this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
      // restore focus to the element that opened the overlay.
      if (this._opener && typeof this._opener.focus === "function") this._opener.focus();
      this._opener = null;
    }
    toggle() { if (this.hasAttribute("open")) this.hide(); else this.show(); }
    enhance() {
      if (this._wiredShortcutOverlay) return;
      this._wiredShortcutOverlay = true;
// `keybind` opts into global "?" toggle: absent=off, bare=on, "false"=off. Escape closes while open regardless.
      const keyHandler = (e) => {
        if (e.key === "?" && flagOn(this, "keybind") && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const tag = (e.target && e.target.tagName) || "";
          if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
          e.preventDefault();
          this.toggle();
        } else if (e.key === "Escape" && this.hasAttribute("open")) {
          this.hide();
        }
      };
      this.listen(document, "keydown", keyHandler);
      this.addEventListener("click", (e) => {
        if (e.target === this) this.hide();
      });
    }
  }
  define("contour-shortcut-overlay", ContourShortcutOverlayFull);
class ContourRowActionFull extends ContourBase {
    static get observed() { return ["label", "disabled"]; }
    static get properties() { return { label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean } }; }
    render() {
      this.classList.add("c-row-action");
      const label = this.getAttribute("label");
      // R38-I: an unnamed button is never valid (axe aria-command-name), so
      // the button role + tab stop are claimed only when a name source
      // exists — label attribute, authored text, or an aria name. A bare
      // mount renders inert instead of violating.
      const named = !!(label || this.hasAttribute("aria-label") || this.hasAttribute("aria-labelledby") || (this.textContent || "").trim());
      if (!this.hasAttribute("role") && named) this.setAttribute("role", "button");
      const actionable = named || this.hasAttribute("role");
      if (this.hasAttribute("disabled")) {
        this.setAttribute("aria-disabled", "true");
        this.setAttribute("tabindex", "-1");
      } else {
        this.removeAttribute("aria-disabled");
        if (actionable && (!this.hasAttribute("tabindex") || this.getAttribute("tabindex") === "-1")) this.setAttribute("tabindex", "0");
      }
      if (label && !this.hasChildNodes()) this.textContent = label;
      if (label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
    }
    enhance() {
      if (this._wiredRowAction) return;
      this._wiredRowAction = true;
      // disabled activation guard (same pattern as c-btn).
      const isDisabled = () => this.hasAttribute("disabled") || this.getAttribute("aria-disabled") === "true";
      this.addEventListener("click", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      this.addEventListener("keydown", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.click(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); }
      });
    }
  }
  define("contour-row-action", ContourRowActionFull);
class ContourSegmented extends ContourBase {
    static get observed() { return ["options", "items", "selected", "label", "value"]; }
    static get properties() { return { options: { attribute: "options" }, items: { attribute: "items" }, selected: { attribute: "selected" }, label: { attribute: "label" }, value: { attribute: "value" } }; }
    render() {
      this.classList.add("c-segmented");
      const options = this.getAttribute("options") || this.getAttribute("items");
      if (options) {
        let parsed = null;
        try { parsed = JSON.parse(options); } catch (e) { parsed = null; }
        if (Array.isArray(parsed)) {
          Array.from(this.querySelectorAll("button.c-segmented__option")).forEach((n) => n.remove());
          const selected = this.getAttribute("selected") || this.getAttribute("value");
          parsed.forEach((opt, i) => {
            const label = typeof opt === "string" ? opt : (opt.label || opt.value || "");
            const val = typeof opt === "string" ? opt : (opt.value || opt.label || "");
            const btn = document.createElement("button");
            btn.className = "c-segmented__option";
            btn.type = "button";
            btn.textContent = label;
            btn.dataset.value = val;
            if (selected !== null && String(val) === String(selected)) btn.setAttribute("aria-pressed", "true");
            else if (selected === null && i === 0) btn.setAttribute("aria-pressed", "true");
            else btn.setAttribute("aria-pressed", "false");
            this.appendChild(btn);
          });
        }
      }
    }
    enhance() {
      wireSegmented(this);
    }
  }
  define("contour-segmented", ContourSegmented);
class ContourDraggable extends ContourBase {
    render() {
      this.classList.add("c-draggable");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      if (!this.hasAttribute("draggable")) this.setAttribute("draggable", "true");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Draggable item");
    }
// _dragValue: value || label || textContent. Same detail for dragstart and drop.
    _dragValue() {
      return this.getAttribute("value") || this.getAttribute("label") || (this.textContent || "").trim() || "draggable";
    }
    enhance() {
      if (this._wiredDraggable) return;
      this._wiredDraggable = true;
// Native DnD (BY-26): dragstart writes text/plain payload, adds dragging state, dispatches contour:dragstart.
      this.addEventListener("dragstart", (e) => {
        if (!e.dataTransfer) return;
        const value = this._dragValue();
        try { e.dataTransfer.effectAllowed = "move"; } catch (err) { /* synthetic drag: read-only */ }
        e.dataTransfer.setData("text/plain", value);
        this.classList.add("c-draggable--dragging");
        this.dispatchEvent(new CustomEvent("contour:dragstart", { bubbles: true, composed: true, detail: { value } }));
      });
      this.addEventListener("dragend", () => {
        this.classList.remove("c-draggable--dragging");
        this.dispatchEvent(new CustomEvent("contour:dragend", { bubbles: true, composed: true, detail: { value: this._dragValue() } }));
      });
      // R34-56: pointer-capture drag for touch/pen (native DnD is mouse-only).
      // It reuses the SAME dragstart/dragend detail shape, so keyboard and
      // pointer parity hold; Escape cancels an in-flight drag.
      let pointerDrag = null;
      this.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse") return; // mouse keeps native DnD
        pointerDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
        if (this.setPointerCapture) { try { this.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ } }
      });
      this.addEventListener("pointermove", (e) => {
        if (!pointerDrag || e.pointerId !== pointerDrag.id) return;
        if (!pointerDrag.moved && (Math.abs(e.clientX - pointerDrag.x) > 6 || Math.abs(e.clientY - pointerDrag.y) > 6)) {
          pointerDrag.moved = true;
          this.classList.add("c-draggable--dragging");
          this.dispatchEvent(new CustomEvent("contour:dragstart", { bubbles: true, composed: true, detail: { value: this._dragValue() } }));
        }
      });
      const endPointer = (e) => {
        if (!pointerDrag || e.pointerId !== pointerDrag.id) return;
        if (pointerDrag.moved) {
          this.classList.remove("c-draggable--dragging");
          this.dispatchEvent(new CustomEvent("contour:dragend", { bubbles: true, composed: true, detail: { value: this._dragValue() } }));
        }
        try { if (this.hasPointerCapture && this.hasPointerCapture(e.pointerId)) this.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        pointerDrag = null;
      };
      this.addEventListener("pointerup", endPointer);
      this.addEventListener("pointercancel", endPointer);
// Keyboard move: ArrowUp/Down dispatches contour:move (DnD has no keyboard story).
      this.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && (pointerDrag && pointerDrag.moved)) {
          // R34-56: Escape cancels an in-flight pointer drag (same end shape).
          e.preventDefault();
          this.classList.remove("c-draggable--dragging");
          this.dispatchEvent(new CustomEvent("contour:dragend", { bubbles: true, composed: true, detail: { value: this._dragValue() } }));
          pointerDrag = null;
          return;
        }
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); return; }
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:move", { bubbles: true, composed: true, detail: { direction: e.key === "ArrowUp" ? "up" : "down" } }));
        }
      });
    }
  }
  define("contour-draggable", ContourDraggable);
class ContourDragHandle extends ContourBase {
    render() {
      this.classList.add("c-drag-handle");
      if (!this.hasAttribute("role")) this.setAttribute("role", "separator");
// Focusable separator = range widget; needs value range for AT.
      const min = this.getAttribute("min") || "0";
      const max = this.getAttribute("max") || "100";
      if (!this.hasAttribute("aria-valuenow")) this.setAttribute("aria-valuenow", min);
      if (!this.hasAttribute("aria-valuemin")) this.setAttribute("aria-valuemin", min);
      if (!this.hasAttribute("aria-valuemax")) this.setAttribute("aria-valuemax", max);
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Drag handle");
      if (!this.hasAttribute("aria-orientation")) this.setAttribute("aria-orientation", "horizontal");
      // Name the pane the handle resizes, when the author says which.
      const controls = this.getAttribute("controls");
      if (controls && !this.hasAttribute("aria-controls")) this.setAttribute("aria-controls", controls);
// grip glyph is the signifier; base rule gives size/cursor/ring.
      const grip = this.ensure(".c-drag-handle__grip", () => {
        const s = document.createElement("span");
        s.className = "c-drag-handle__grip";
        s.setAttribute("aria-hidden", "true");
        setHTML(s, '<svg viewBox="0 0 24 24"><use href="#i-drag" /></svg>');
        return s;
      });
      if (grip.parentNode !== this) this.appendChild(grip);
    }
    enhance() {
      if (this._wiredDragHandle) return;
      this._wiredDragHandle = true;
      this.addEventListener("keydown", (e) => {
        const now = Number(this.getAttribute("aria-valuenow") || 0);
        const min = Number(this.getAttribute("aria-valuemin") || 0);
        const max = Number(this.getAttribute("aria-valuemax") || 100);
        let delta = 0;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -1;
        else if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = 1;
// Home/End: finite delta to min/max (±Infinity serialises to null).
        else if (e.key === "Home") delta = min - now;
        else if (e.key === "End") delta = max - now;
        else return;
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("contour:drag", { bubbles: true, composed: true, detail: { key: e.key, delta, value: now } }));
      });
    }
  }
  define("contour-drag-handle", ContourDragHandle);
class ContourDropIndicator extends ContourBase {
    static get observed() { return ["label", "open"]; }
    static get properties() { return { label: { attribute: "label" }, open: { attribute: "open", type: Boolean } }; }
    render() {
      this.classList.add("c-drop-indicator");
// Visible only while `open` is set (old code stamped --visible always on).
      this.classList.toggle("c-drop-indicator--visible", this.hasAttribute("open"));
      if (!this.hasAttribute("role")) this.setAttribute("role", "presentation");
// presentation role strips accessible name (axe prohibits on role=presentation).
      if (this.getAttribute("role") === "presentation") {
        this.removeAttribute("aria-label");
        this.removeAttribute("aria-labelledby");
      }
      Array.from(this.childNodes).forEach((n) => { if (n.nodeType === Node.TEXT_NODE) n.remove(); else if (n.nodeType === Node.ELEMENT_NODE && n.tagName === "SPAN") n.remove(); });
      const label = this.getAttribute("label");
      if (label) {
        const t = this.ensure(".c-drop-indicator__label", () => { const el = document.createElement("span"); el.className = "c-drop-indicator__label"; return el; });
        t.textContent = label;
      }
    }
  }
  define("contour-drop-indicator", ContourDropIndicator);
class ContourDropZone extends ContourBase {
    static get observed() { return ["label"]; }
    static get properties() { return { label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-drop-zone");
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Drop zone");
      Array.from(this.childNodes).forEach((n) => { if (n.nodeType === Node.TEXT_NODE) n.remove(); else if (n.nodeType === Node.ELEMENT_NODE && n.tagName === "SPAN") n.remove(); });
      const label = this.getAttribute("label");
      if (label) {
        const t = this.ensure(".c-drop-zone__label", () => { const el = document.createElement("p"); el.className = "c-drop-zone__label"; return el; });
        // R31-150: an upload glyph makes the drop zone scannable.
        setHTML(t, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-upload" /></svg>');
        t.appendChild(document.createTextNode(" " + label));
      }
    }
    enhance() {
      if (this._wiredDropZone) return;
      this._wiredDropZone = true;
// Native drop target (BY-26, host-delegated): dragover allows text/plain (--active), refuses others (--reject).
      const accepts = (e) => e.dataTransfer && Array.from(e.dataTransfer.types).includes("text/plain");
      const clear = () => { this.classList.remove("c-drop-zone--active", "c-drop-zone--reject"); };
      this.addEventListener("dragenter", (e) => {
        if (!e.dataTransfer) return;
        this.classList.toggle("c-drop-zone--reject", !accepts(e));
        if (accepts(e)) { e.preventDefault(); this.classList.add("c-drop-zone--active"); }
      });
      this.addEventListener("dragover", (e) => {
        if (!e.dataTransfer) return;
        this.classList.toggle("c-drop-zone--reject", !accepts(e));
        if (accepts(e)) { e.preventDefault(); this.classList.add("c-drop-zone--active"); }
      });
      this.addEventListener("dragleave", clear);
      this.addEventListener("drop", (e) => {
        if (!accepts(e)) return;
        e.preventDefault();
        clear();
        const value = e.dataTransfer.getData("text/plain") || "";
        this.dispatchEvent(new CustomEvent("contour:drop", { bubbles: true, composed: true, detail: { value, label: this.getAttribute("label") } }));
      });
// Keyboard path on the draggable (contour:move); target only needs pointer role.
    }
  }
  define("contour-drop-zone", ContourDropZone);
class ContourResizable extends ContourBase {
    static get observed() { return ["direction", "value"]; }
    static get properties() { return { direction: { attribute: "direction" }, value: { attribute: "value" } }; }
    render() {
      this.classList.add("c-resizable");
      this.classList.remove("c-resizable--vertical", "c-resizable--horizontal");
      const vertical = this.getAttribute("direction") === "vertical";
      this.classList.add(vertical ? "c-resizable--vertical" : "c-resizable--horizontal");
      if (!this.querySelector(".c-resizable__pane")) {
// Structural panes only; author fills them (no invented Pane A/B).
        const p1 = document.createElement("div");
        p1.className = "c-resizable__pane";
        const handle = document.createElement("div");
        handle.className = "c-resize-handle";
        handle.setAttribute("tabindex", "0");
        handle.setAttribute("role", "separator");
        handle.setAttribute("aria-valuenow", "0");
        const p2 = document.createElement("div");
        p2.className = "c-resizable__pane";
        this.appendChild(p1);
        this.appendChild(handle);
        this.appendChild(p2);
      }
      const v = this._splitValue || this.getAttribute("value");
      const handle = this.querySelector(".c-resize-handle");
      if (handle) {
        // R31-66: the first paint must already be a named separator, not an
        // unnamed 0-valued handle that only becomes valid after a drag.
        handle.setAttribute("role", "separator");
        handle.setAttribute("tabindex", "0");
        handle.setAttribute("aria-valuenow", String(Math.round(parseFloat(v) || 50)));
        handle.setAttribute("aria-valuemin", "10");
        handle.setAttribute("aria-valuemax", "90");
        handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
        handle.setAttribute("aria-label", labelText(this, "resize-panels", "Resize panels"));
      }
      if (v) {
        const p1 = this.querySelector(".c-resizable__pane");
        if (p1) p1.style.flex = `0 0 ${v}%`;
      }
    }
    enhance() {
      if (this._wiredResizable) return;
      this._wiredResizable = true;
// Pointer resize (BY-27): host-delegated listeners; first pane flex-basis = drag value. One split writer for pointer+keyboard.
      const applySplit = (pct) => {
        const p1 = this.querySelector(".c-resizable__pane");
        if (p1) p1.style.flex = `0 0 ${pct}%`;
        this._splitValue = String(pct);
// sync ARIA on handle so readers announce split position.
        const handle = this.querySelector(".c-resize-handle");
        if (handle) {
          const vertical = this.classList.contains("c-resizable--vertical");
          handle.setAttribute("role", "separator");
          handle.setAttribute("aria-valuenow", String(pct));
          handle.setAttribute("aria-valuemin", "10");
          handle.setAttribute("aria-valuemax", "90");
          handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
          handle.setAttribute("aria-label", labelText(this, "resize-panels", "Resize panels"));
          handle.setAttribute("tabindex", "0");
        }
      };
      const setSplit = (clientX, clientY) => {
        const rect = this.getBoundingClientRect();
        const vertical = this.classList.contains("c-resizable--vertical");
        const span = vertical ? rect.height : rect.width;
        const pos = vertical ? clientY - rect.top : clientX - rect.left;
        const frac = span > 0 ? Math.min(0.9, Math.max(0.1, pos / span)) : 0.5;
        applySplit(Math.round(frac * 100));
      };
      // R34-126: double-click the handle to reset the split to its default, so
      // the handle is discoverable as a reversible control, not a one-way drag.
      this.addEventListener("dblclick", (e) => {
        const handle = this.querySelector(".c-resize-handle");
        if (!handle || e.target !== handle) return;
        e.preventDefault();
        applySplit(50);
        this.setAttribute("value", "50");
        this._splitValue = null;
        const rect = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { value: 50, width: Math.round(rect.width), height: Math.round(rect.height) } }));
      });
      this.addEventListener("pointerdown", (e) => {
        const handle = this.querySelector(".c-resize-handle");
        if (!handle || e.target !== handle) return;
        this._resizing = true;
        handle.classList.add("c-resize-handle--dragging");
        if (handle.setPointerCapture) { try { handle.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer: ignore */ } }
        e.preventDefault();
      });
      this.addEventListener("pointermove", (e) => {
        if (!this._resizing) return;
        setSplit(e.clientX, e.clientY);
      });
      const stopResize = (e) => {
        if (!this._resizing) return;
        this._resizing = false;
        if (this._splitValue) { this.setAttribute("value", this._splitValue); this._splitValue = null; }
        const rect = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { width: Math.round(rect.width), height: Math.round(rect.height) } }));
        const handle = this.querySelector(".c-resize-handle");
        if (handle) {
          handle.classList.remove("c-resize-handle--dragging");
          if (handle.hasPointerCapture && handle.hasPointerCapture(e.pointerId)) {
            try { handle.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          }
        }
      };
      this.addEventListener("pointerup", stopResize);
      this.addEventListener("pointercancel", stopResize);
      this.addEventListener("keydown", (e) => {
        const handle = this.querySelector(".c-resize-handle");
        if (!handle || document.activeElement !== handle) return;
        const vertical = this.classList.contains("c-resizable--vertical");
        const cur = parseFloat(this.getAttribute("value")) || 50;
        if (e.key === "Home") { e.preventDefault(); applySplit(50); this._splitValue = null; this.setAttribute("value", "50"); const r = this.getBoundingClientRect(); this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { value: 50, width: Math.round(r.width), height: Math.round(r.height) } })); return; }
        // R34-99: in a horizontal RTL resizable the arrow keys follow the logical direction.
        const rtl = (this.ownerDocument.defaultView ? this.ownerDocument.defaultView.getComputedStyle(this).direction : "ltr") === "rtl";
        const leftKey = rtl && !vertical ? "ArrowRight" : "ArrowLeft";
        const rightKey = rtl && !vertical ? "ArrowLeft" : "ArrowRight";
        if (e.key === leftKey || e.key === "ArrowDown") { e.preventDefault(); applySplit(Math.max(10, cur - 5)); this._splitValue = null; this.setAttribute("value", String(Math.max(10, cur - 5))); }
        else if (e.key === rightKey || e.key === "ArrowUp") { e.preventDefault(); applySplit(Math.min(90, cur + 5)); this._splitValue = null; this.setAttribute("value", String(Math.min(90, cur + 5))); }
        const r = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { width: Math.round(r.width), height: Math.round(r.height) } }));
      });
    }
  }
  define("contour-resizable", ContourResizable);
// R31-96: the ONE split primitive. `contour-split-view` is a generic two-pane
// resizer; `contour-split-map` (map before/after) and `contour-comparison`
// (chart A/B) are specialized compositions of it, not separate primitives. A
// new split need must extend this, not add a fourth.
// U-30: named slots — an authored child with `slot="left"` / `slot="right"` is
// projected into the matching pane, so a host supplies content without touching
// private pane classes. Pane content is sized to fill its pane (width/height
// 100%) and clipped, so a nested map or canvas never overflows the split.
class ContourSplitView extends ContourBase {
    static get observed() { return ["direction", "value", "left-label", "right-label"]; }
    static get properties() { return { direction: { attribute: "direction" }, value: { attribute: "value" }, "left-label": { attribute: "left-label" }, "right-label": { attribute: "right-label" } }; }
    render() {
      this.classList.add("c-split-view");
      this.setAttribute("role", "region");
      const vertical = this.getAttribute("direction") === "vertical";
      if (vertical) {
        this.classList.add("c-split-view--vertical");
        this.classList.remove("c-split-view--horizontal");
      } else {
        this.classList.add("c-split-view--horizontal");
        this.classList.remove("c-split-view--vertical");
      }
      if (this.getAttribute("left-label")) this.setAttribute("aria-label", this.getAttribute("left-label"));
      if (!this.querySelector(".c-split-view__pane")) {
        const p1 = document.createElement("div");
        p1.className = "c-split-view__pane c-split-view__pane--left"; p1.setAttribute("part", "pane-left");
        p1.setAttribute("role", "region");
        if (this.getAttribute("left-label")) p1.setAttribute("aria-label", this.getAttribute("left-label"));
        const divider = document.createElement("div");
        divider.className = "c-split-view__divider"; divider.setAttribute("part", "divider");
        divider.setAttribute("tabindex", "0");
        divider.setAttribute("role", "separator");
        divider.setAttribute("aria-valuenow", this.getAttribute("value") || "50");
        divider.setAttribute("aria-valuemin", "10");
        divider.setAttribute("aria-valuemax", "90");
        divider.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
        divider.setAttribute("aria-label", labelText(this, "split-divider", "Split divider"));
        const p2 = document.createElement("div");
        p2.className = "c-split-view__pane c-split-view__pane--right"; p2.setAttribute("part", "pane-right");
        p2.setAttribute("role", "region");
        if (this.getAttribute("right-label")) p2.setAttribute("aria-label", this.getAttribute("right-label"));
        this.appendChild(p1);
        this.appendChild(divider);
        this.appendChild(p2);
      }
// U-30: project authored named-slot children into their pane.
      const slotLeftPane = this.querySelector(".c-split-view__pane--left");
      const slotRightPane = this.querySelector(".c-split-view__pane--right");
      if (slotLeftPane) Array.from(this.querySelectorAll(':scope > [slot="left"]')).forEach((n) => { if (n.parentNode !== slotLeftPane) slotLeftPane.appendChild(n); });
      if (slotRightPane) Array.from(this.querySelectorAll(':scope > [slot="right"]')).forEach((n) => { if (n.parentNode !== slotRightPane) slotRightPane.appendChild(n); });
// Divider created independently of pane guard; author panes still need it.
      if (!this.querySelector(".c-split-view__divider")) {
        const divider = document.createElement("div");
        divider.className = "c-split-view__divider"; divider.setAttribute("part", "divider");
        divider.setAttribute("tabindex", "0");
        divider.setAttribute("role", "separator");
        divider.setAttribute("aria-valuenow", this.getAttribute("value") || "50");
        divider.setAttribute("aria-valuemin", "10");
        divider.setAttribute("aria-valuemax", "90");
        divider.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
        divider.setAttribute("aria-label", labelText(this, "split-divider", "Split divider"));
        this.appendChild(divider);
      }
      const v = this.getAttribute("value") || "50";
      const p1 = this.querySelector(".c-split-view__pane--left");
      if (p1) p1.style.flex = `0 0 ${v}%`;
      const divider = this.querySelector(".c-split-view__divider");
      if (divider) {
        divider.setAttribute("aria-valuenow", v);
        divider.setAttribute("aria-valuemin", "10");
        divider.setAttribute("aria-valuemax", "90");
        divider.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
      }
    }
    enhance() {
      if (this._wiredSplitView) return;
      this._wiredSplitView = true;
// R31-114: the stylesheet stacks a horizontal split below 40rem. A media query
// cannot restyle its own container, so the class still says what the author
// asked for while the rendered axis says what the reader got — the drag maths
// and the separator's announced orientation follow the second.
      const isColumn = () => getComputedStyle(this).flexDirection === "column";
      const syncAxis = () => {
        const d = this.querySelector(".c-split-view__divider");
        if (d) d.setAttribute("aria-orientation", isColumn() ? "horizontal" : "vertical");
      };
      syncAxis();
      if (typeof ResizeObserver === "function") {
        const ro = new ResizeObserver(syncAxis);
        ro.observe(this);
        onDispose(this, () => ro.disconnect());
      }
      const setSplit = (clientX, clientY) => {
        const rect = this.getBoundingClientRect();
        const vertical = isColumn();
        const span = vertical ? rect.height : rect.width;
        const pos = vertical ? clientY - rect.top : clientX - rect.left;
        const frac = span > 0 ? Math.min(0.9, Math.max(0.1, pos / span)) : 0.5;
        const pct = Math.round(frac * 100);
        const p1 = this.querySelector(".c-split-view__pane--left");
        if (p1) p1.style.flex = `0 0 ${pct}%`;
        const divider = this.querySelector(".c-split-view__divider");
        if (divider) divider.setAttribute("aria-valuenow", String(pct));
        this.setAttribute("value", String(pct));
      };
      this.addEventListener("pointerdown", (e) => {
        const divider = this.querySelector(".c-split-view__divider");
        if (!divider || e.target !== divider) return;
        this._resizing = true;
        divider.classList.add("c-split-view__divider--dragging");
        if (divider.setPointerCapture) { try { divider.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
        e.preventDefault();
      });
      this.addEventListener("pointermove", (e) => {
        if (!this._resizing) return;
        setSplit(e.clientX, e.clientY);
      });
      const stopResize = (e) => {
        if (!this._resizing) return;
        this._resizing = false;
        const divider = this.querySelector(".c-split-view__divider");
        if (divider) {
          divider.classList.remove("c-split-view__divider--dragging");
          if (divider.hasPointerCapture && divider.hasPointerCapture(e.pointerId)) {
            try { divider.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          }
        }
        const r = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:split-change", { bubbles: true, composed: true, detail: { value: this.getAttribute("value"), width: Math.round(r.width), height: Math.round(r.height) } }));
      };
      this.addEventListener("pointerup", stopResize);
      this.addEventListener("pointercancel", stopResize);
      this.addEventListener("keydown", (e) => {
        const divider = this.querySelector(".c-split-view__divider");
        if (!divider || document.activeElement !== divider) return;
        const cur = parseFloat(this.getAttribute("value")) || 50;
        // R34-09: in a horizontal RTL split the panes are mirrored, so the arrow
        // keys follow the LOGICAL direction — ArrowLeft grows the start pane.
        const rtl = (this.ownerDocument.defaultView ? this.ownerDocument.defaultView.getComputedStyle(this).direction : "ltr") === "rtl";
        const horiz = !this.classList.contains("c-split-view--vertical");
        const leftKey = rtl && horiz ? "ArrowRight" : "ArrowLeft";
        const rightKey = rtl && horiz ? "ArrowLeft" : "ArrowRight";
        if (e.key === leftKey || e.key === "ArrowDown") { e.preventDefault(); const nv = Math.max(10, cur - 5); const p1 = this.querySelector(".c-split-view__pane--left"); if (p1) p1.style.flex = `0 0 ${nv}%`; this.setAttribute("value", String(nv)); const d = this.querySelector(".c-split-view__divider"); if (d) d.setAttribute("aria-valuenow", String(nv)); }
        else if (e.key === rightKey || e.key === "ArrowUp") { e.preventDefault(); const nv = Math.min(90, cur + 5); const p1 = this.querySelector(".c-split-view__pane--left"); if (p1) p1.style.flex = `0 0 ${nv}%`; this.setAttribute("value", String(nv)); const d = this.querySelector(".c-split-view__divider"); if (d) d.setAttribute("aria-valuenow", String(nv)); }
        const r = this.getBoundingClientRect();
        this.dispatchEvent(new CustomEvent("contour:split-change", { bubbles: true, composed: true, detail: { value: this.getAttribute("value"), width: Math.round(r.width), height: Math.round(r.height) } }));
      });
    }
  }
  define("contour-split-view", ContourSplitView);
class ContourTableWrap extends ContourBase {
    static get observed() { return []; }
    static get properties() { return {}; }
    render() {
      this.classList.add("c-table-wrap");
      // R36-050: the wrap is a horizontal scroller; name it and make it
      // keyboard-focusable (same treatment as the data-table wrap, R24-04).
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "table-data", "Table data"));
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      Array.from(this.childNodes).forEach((n) => { if (n.nodeType === Node.TEXT_NODE) n.remove(); else if (n.nodeType === Node.ELEMENT_NODE && n.tagName === "SPAN") n.remove(); });
// Author supplies the <table>; component doesn't invent one (old code rendered A/B/1/2).
    }
  }
  define("contour-table-wrap", ContourTableWrap);
class ContourScrollArea extends ContourBase {
    static get observed() { return ["title"]; }
    static get properties() { return { title: { attribute: "title" } }; }
    render() {
      this.classList.add("c-scroll-area");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-scroll-area__title", () => { const el = document.createElement("div"); el.className = "c-scroll-area__title"; return el; });
        t.textContent = title;
      }
    }
  }
  define("contour-scroll-area", ContourScrollArea);
class ContourBtn extends ContourBase {
    static get observed() { return ["variant", "size", "color", "label", "disabled", "href", "loading", "title"]; }
    static get properties() { return { variant: { attribute: "variant" }, size: { attribute: "size" }, color: { attribute: "color" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean } }; }
    render() {
      this.classList.add("c-btn");
          // keep authored variant classes; add attribute-driven ones on top.
      for (const attr of ["variant", "size", "color"]) {
        const val = this.getAttribute(attr);
        if (val) this.classList.add("c-btn--" + val);
      }
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (this.hasAttribute("disabled")) {
        this.setAttribute("aria-disabled", "true");
        this.setAttribute("tabindex", "-1");
      } else {
        this.removeAttribute("aria-disabled");
        if (!this.hasAttribute("tabindex") || this.getAttribute("tabindex") === "-1") this.setAttribute("tabindex", "0");
      }
      // Name icon-only buttons from label/title when there is no text content.
      const label = this.getAttribute("label") || this.getAttribute("title");
      if (label && !this.hasChildNodes()) this.textContent = label;
      if (label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
      // Loading state: expose data-loading + aria-busy so the spinner CSS and
      // assistive technology both reflect the busy state.
      if (this.hasAttribute("loading")) {
        this.setAttribute("data-loading", "true");
        this.setAttribute("aria-busy", "true");
      } else {
        this.removeAttribute("data-loading");
        this.removeAttribute("aria-busy");
      }
    }
    enhance() {
      if (this._wiredBtn) return;
      this._wiredBtn = true;
          // disabled guard: no activation on click/keydown; capture-phase.
      const isDisabled = () => this.hasAttribute("disabled") || this.getAttribute("aria-disabled") === "true";
      this.addEventListener("click", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      // optional href mode — sanitize via safeHref and navigate on
      // click/Enter (guard above keeps disabled buttons from navigating).
      this.addEventListener("click", (e) => {
        if (isDisabled()) return;
        const href = safeHref(this.getAttribute("href"));
        if (href && href !== "#") location.href = href;
      });
      this.addEventListener("keydown", (e) => {
        if (isDisabled()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.click(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); }
      });
    }
  }
  define("contour-btn", ContourBtn);
