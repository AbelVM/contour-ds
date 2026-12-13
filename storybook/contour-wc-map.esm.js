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




// R31-154: the layer-type vocabulary. A map layer is a shape first, a colour
// second; these are the shapes a swatch can draw (`.c-swatch--<shape>`).
const SHAPES = new Set(["point", "line", "polygon", "raster", "heatmap", "symbol"]);

// Shared tooltip + roving + select wiring for the map components that render a
function wireMapItems(host, itemSelector, tooltipClass) {
  if (host._wiredMapItems) return;
  host._wiredMapItems = true;
  const items = () => Array.from(host.querySelectorAll(itemSelector));
  const showTip = (e) => {
    const tip = host.querySelector(tooltipClass);
    if (!tip) return;
    const item = e && e.target && typeof e.target.closest === "function" ? e.target.closest(itemSelector) : null;
    if (!item || !host.contains(item)) { tip.setAttribute("hidden", ""); return; }
    const title = item.getAttribute("data-title") || item.getAttribute("title");
    if (title) tip.textContent = title;
    const rect = host.getBoundingClientRect();
    const ir = item.getBoundingClientRect();
    tip.style.setProperty("--chart-tip-inline-start", (ir.left - rect.left + ir.width / 2) + "px");
    tip.style.setProperty("--chart-tip-block-start", (ir.top - rect.top) + "px");
    tip.removeAttribute("hidden");
  };
  const hideTip = () => {
    const tip = host.querySelector(tooltipClass);
    if (tip) tip.setAttribute("hidden", "");
  };
  host.addEventListener("mouseover", showTip);
  host.addEventListener("mouseout", (e) => { if (!e.relatedTarget || !host.contains(e.relatedTarget)) hideTip(); });
  host.addEventListener("focusin", (e) => {
    const item = e && e.target && typeof e.target.closest === "function" ? e.target.closest(itemSelector) : null;
    if (item && host.contains(item)) showTip({ target: item });
  });
  host.addEventListener("focusout", (e) => { if (!host.contains(e.relatedTarget)) hideTip(); });
  host.addEventListener("click", (e) => {
    const item = e && e.target && typeof e.target.closest === "function" ? e.target.closest(itemSelector) : null;
    if (!item || !host.contains(item)) return;
    const all = items();
    const index = all.indexOf(item);
    if (index < 0) return;
    host.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index, label: item.getAttribute("data-title") || item.getAttribute("title") || item.textContent.trim() } }));
  });
  host.addEventListener("keydown", (e) => {
    const item = e && e.target && typeof e.target.closest === "function" ? e.target.closest(itemSelector) : null;
    if (!item || !host.contains(item)) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const all = items();
      const index = all.indexOf(item);
      if (index >= 0) host.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index, label: item.getAttribute("data-title") || item.getAttribute("title") || item.textContent.trim() } }));
    } else {
      const all = items();
      navKey(e, all, { wrap: false, homeEnd: true, rtl: isRtl(host), onNavigate: (i) => all.forEach((c, j) => c.setAttribute("tabindex", j === i ? "0" : "-1")) });
    }
  });
}

class ContourMinimap extends ContourBase {
    static get observed() { return ["label", "viewport", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, viewport: { attribute: "viewport" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-minimap");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Minimap");
      wireStates(this);
      loadRemote(this, ["label", "viewport"]);
      if (renderStates(this, "minimap")) return;
      const label = remoteData(this, "label") || (this._remoteData && this._remoteData.label);
      const viewport = remoteData(this, "viewport") || (this._remoteData && (this._remoteData.viewport || this._remoteData.value));
      if (!label && !viewport) {
        renderEmpty(this, "minimap");
        return;
      }
      if (label) {
        const l = this.ensure(".c-minimap__label", () => { const el = document.createElement("span"); el.className = "c-minimap__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-minimap__label");
        if (l) l.remove();
      }
      if (viewport) {
        const v = this.ensure(".c-minimap__viewport", () => { const el = document.createElement("div"); el.className = "c-minimap__viewport"; return el; });
        v.textContent = viewport;
      } else {
        const v = this.querySelector(".c-minimap__viewport");
        if (v) v.remove();
      }
    }
    enhance() {
      if (this._wiredMinimap) return;
      this._wiredMinimap = true;
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      let dragging = false;
      let dragStartX = 0, dragStartY = 0;
      this.addEventListener("pointerdown", (e) => {
        const vp = this.querySelector(".c-minimap__viewport");
        if (!vp || !vp.contains(e.target)) return;
        dragging = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        try { vp.setPointerCapture(e.pointerId); } catch (err) {}
      });
      this.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        // R24-19: emit pan-delta so consumers can track the drag distance.
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        this.dispatchEvent(new CustomEvent("contour:move", { detail: { direction: "drag", dx, dy }, bubbles: true, composed: true }));
      });
      this.addEventListener("pointerup", () => { dragging = false; });
      this.addEventListener("keydown", (e) => {
        let dir = null;
        if (e.key === "ArrowUp") dir = "up";
        else if (e.key === "ArrowDown") dir = "down";
        else if (e.key === "ArrowLeft") dir = "left";
        else if (e.key === "ArrowRight") dir = "right";
        else if (e.key === "Home") dir = "home";
        else if (e.key === "End") dir = "end";
        if (!dir) return;
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("contour:move", { detail: { direction: dir }, bubbles: true, composed: true }));
      });
    }
  }
define("contour-minimap", ContourMinimap);
class ContourCoordinate extends ContourBase {
    static get observed() { return ["value", "format", "locale", "precision", "live", "label", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { value: { attribute: "value" }, format: { attribute: "format" }, locale: { attribute: "locale" }, precision: { attribute: "precision" }, live: { attribute: "live" }, label: { attribute: "label" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-coordinate");
      // Label door (gap 5): `label` names the readout when no explicit aria-label is authored.
      if (!this.hasAttribute("aria-label") && this.getAttribute("label")) this.setAttribute("aria-label", this.getAttribute("label"));
      wireStates(this);
      loadRemote(this, "value");
      if (renderStates(this, "coordinate")) return;
      const value = remoteData(this, "value") || (this._remoteData && (this._remoteData.value || this._remoteData.coordinate));
      if (!value) {
        renderEmpty(this, "coordinate");
        return;
      }
      const format = this.getAttribute("format") || "decimal";
      let text = String(value);
      if (format === "dms") {
        // simple DMS conversion assuming decimal degrees "lat,lon"
        const parts = String(value).split(/[,\s]+/).map(Number);
        if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          const prec = parseInt(this.getAttribute("precision") || "1", 10);
          const secDigits = Number.isFinite(prec) && prec >= 0 ? prec : 1;
          const toDMS = (d, axis) => {
            const deg = Math.floor(Math.abs(d));
            const min = Math.floor((Math.abs(d) - deg) * 60);
            const sec = (((Math.abs(d) - deg) * 60) - min) * 60;
            const hemi = axis === "lat" ? (d < 0 ? "S" : "N") : (d < 0 ? "W" : "E");
            return deg + "°" + min + "'" + sec.toFixed(secDigits) + '"' + hemi;
          };
          text = toDMS(parts[0], "lat") + " " + toDMS(parts[1], "lon");
        }
      } else if (format === "web-mercator") {
        const parts = String(value).split(/[,\s]+/).map(Number);
        if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          const x = parts[1] * 20037508.34 / 180;
          const y = Math.log(Math.tan((90 + parts[0]) * Math.PI / 360)) / (Math.PI / 180) * 20037508.34 / 180;
          text = x.toFixed(2) + ", " + y.toFixed(2);
        }
      } else if (format === "decimal") {
        // R24-77: honour DD precision. `precision` was only read in the DMS
        const parts = String(value).split(/[,\s]+/).map(Number);
        const prec = parseInt(this.getAttribute("precision") || "", 10);
        if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1]) && Number.isFinite(prec) && prec >= 0) {
          text = parts[0].toFixed(prec) + ", " + parts[1].toFixed(prec);
        } else {
          text = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"));
        }
      } else {
        text = formatValue(value, this.getAttribute("format"), this.getAttribute("locale"));
      }
      const span = this.ensure(".c-coordinate__value", () => { const el = document.createElement("span"); el.className = "c-coordinate__value"; return el; });
      // R24-77: the readout updates on every pointer move, so a live region
      if (this.hasAttribute("live")) {
        span.setAttribute("role", "status");
        span.setAttribute("aria-live", "polite");
      } else {
        span.removeAttribute("role");
        span.removeAttribute("aria-live");
      }
      span.textContent = text;
      // copy button
      let btn = this.querySelector(".c-coordinate__copy");
      if (!btn) { btn = document.createElement("button"); btn.type = "button"; btn.className = "c-btn c-btn--sm c-btn--icon c-coordinate__copy"; setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-copy" /></svg>'); btn.setAttribute("aria-label", labelText(this, "copy-coordinate", "Copy coordinate")); btn.setAttribute("data-contour-label", "true"); this.appendChild(btn); }
       btn.onclick = () => {
         const doCopy = async () => {
           try {
             if (navigator.clipboard && navigator.clipboard.writeText) {
               await navigator.clipboard.writeText(text);
               return true;
             }
           } catch (e) { /* fall through */ }
           try {
             const ta = document.createElement("textarea");
             ta.value = text;
             ta.setAttribute("readonly", "");
             ta.style.position = "fixed";
             ta.style.top = "-9999px";
             ta.style.opacity = "0";
             document.body.append(ta);
             ta.select();
             const ok = document.execCommand("copy");
             ta.remove();
             return ok;
           } catch (e) {
             return false;
           }
         };
         doCopy().then((ok) => copyFeedback(btn, ok));
         this.dispatchEvent(new CustomEvent("contour:copy", { detail: { text }, bubbles: true, composed: true }));
       };
    }
  }
define("contour-coordinate", ContourCoordinate);
class ContourLayerPanel extends ContourBase {
    static get observed() { return ["label", "items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "allow-rename", "allow-remove", "allow-duplicate", "allow-zoom", "allow-opacity", "allow-reorder", "allow-projection", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-layer-panel");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "layer-panel", "Layer panel"));
      // Reset the id minter each render: ids are a function of the item set, not
      this._layerIdSeen = new Set();
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "layer-panel")) return;
      const items = remoteData(this, "items");
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-layer-panel__label", () => { const el = document.createElement("span"); el.className = "c-layer-panel__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-layer-panel__label");
        if (l) l.remove();
      }
      // Slotted content support: authored .c-layer-panel__item children take
      // precedence over the JSON `items` attribute.
      const authoredLayerItems = Array.from(this.querySelectorAll(":scope > .c-layer-panel__item"));
      // Preserve user-toggled visibility across re-renders (B3-09): a src
      // reload must not re-check a layer the user un-checked.
        const savedVisibility = new Map();
        // R31-87: preserve the opacity the user dragged across a re-render, keyed
        // by layer name, the same way visibility is preserved.
        const savedOpacity = new Map();
        this.querySelectorAll(".c-layer-panel__item").forEach((el) => {
          const nm = el.querySelector(".c-layer-panel__name");
          const tg = el.querySelector(".c-layer-panel__toggle");
          if (nm && tg) {
            const v = tg.hasAttribute("aria-pressed") ? tg.getAttribute("aria-pressed") === "true" : !!tg.checked;
            savedVisibility.set(nm.textContent, v);
          }
          const op = el.querySelector(".c-layer-panel__opacity");
          if (nm && op) savedOpacity.set(nm.textContent, op.value);
        });
      let parsed = null;
      if (authoredLayerItems.length) {
         parsed = authoredLayerItems.map((el) => {
           const nm = el.querySelector(".c-layer-panel__name");
           const tg = el.querySelector(".c-layer-panel__toggle");
           const visible = tg ? (tg.hasAttribute("aria-pressed") ? tg.getAttribute("aria-pressed") === "true" : !!tg.checked) : true;
           const cap = el.querySelector(".c-layer-panel__caption");
           return { name: nm ? nm.textContent : "", visible, caption: cap ? cap.textContent : (el.dataset.caption || undefined), timeFrom: el.dataset.timeFrom, timeTo: el.dataset.timeTo };
         });
        authoredLayerItems.forEach((el) => el.remove());
      } else if (items) {
        try {
          parsed = JSON.parse(items);
          Array.from(this.querySelectorAll(".c-layer-panel__item")).forEach((el) => el.remove());
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
      if (parsed) { parsed.forEach((it) => {
           const name = typeof it === "string" ? it : (it.name || it.label || "");
           const caption = (typeof it === "object" && it) ? (it.caption || it.subtitle || "") : "";
           // Mint a stable per-item id (MAP-3): the reorder detail and every
            // R31-86: prefer an explicit id; otherwise reuse a previously minted
            // id for this name (so a rename + re-render does not change the
            // layer's identity), else slug the name. The map persists across
            // renders; the per-render Set only de-duplicates within one render.
            if (this._layerIdByName == null) this._layerIdByName = new Map();
            const explicitId = (typeof it === "object" && it && it.id) ? String(it.id) : "";
            let layerId;
            if (explicitId) {
              layerId = explicitId;
            } else if (this._layerIdByName.has(name)) {
              layerId = this._layerIdByName.get(name);
            } else {
              const slug = name ? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : "";
              layerId = slug || "layer";
              this._layerIdByName.set(name, layerId);
            }
            if (this._layerIdSeen == null) this._layerIdSeen = new Set();
            if (this._layerIdSeen.has(layerId)) {
              let n = 2;
              while (this._layerIdSeen.has(layerId + "-" + n)) n++;
              layerId = layerId + "-" + n;
            }
            this._layerIdSeen.add(layerId);
           const item = document.createElement("div");
           item.className = "c-layer-panel__item" + (it.dragging ? " c-layer-panel__item--dragging" : "");
           item.dataset.layerId = layerId;
           if (typeof it === "object" && it && it.timeFrom != null) item.dataset.timeFrom = String(it.timeFrom);
           if (typeof it === "object" && it && it.timeTo != null) item.dataset.timeTo = String(it.timeTo);
           // support JSON keys time-from/time-to too
           if (typeof it === "object" && it && it["time-from"] != null) item.dataset.timeFrom = String(it["time-from"]);
           if (typeof it === "object" && it && it["time-to"] != null) item.dataset.timeTo = String(it["time-to"]);
             // Drag handle: focusable grip for keyboard reorder (CDS-049).
             // R31-89: gated by allow-reorder (default on), like the other
             // per-layer controls, so a consumer can drop it.
             if (this.getAttribute("allow-reorder") !== "false") {
               const drag = document.createElement("button");
               drag.type = "button";
               drag.className = "c-drag-handle--dots";
               drag.setAttribute("aria-label", labelText(this, "reorder", "Reorder") + " " + (name || labelText(this, "layer", "layer")));
               drag.setAttribute("tabindex", "0");
               item.appendChild(drag);
             }
             const toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "c-layer-panel__toggle";
            toggle.setAttribute("part", "visibility-toggle");
            toggle.setAttribute("aria-label", labelText(this, "toggle", "Toggle") + " " + (name || labelText(this, "layer", "layer")));
            const isVisible = savedVisibility.has(name) ? savedVisibility.get(name) : (typeof it === "object" && it.visible !== false);
            toggle.setAttribute("aria-pressed", String(!!isVisible));
            toggle.checked = !!isVisible;
            setHTML(toggle, isVisible ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-minus" /></svg>');
            item.appendChild(toggle);
            const nm = document.createElement("span");
            nm.className = "c-layer-panel__name";
            nm.textContent = name;
            nm.title = name;
            item.appendChild(nm);
            if (caption) {
              const cap = document.createElement("span");
              cap.className = "c-layer-panel__caption";
              cap.textContent = caption;
              item.appendChild(cap);
            }
             // R31-89: opacity is gated by allow-opacity (default on).
             if (this.getAttribute("allow-opacity") !== "false") {
               const opacity = document.createElement("input");
               opacity.type = "range";
               opacity.className = "c-layer-panel__opacity";
               opacity.min = "0";
               opacity.max = "100";
               opacity.setAttribute("aria-label", labelText(this, "opacity-of", "Opacity of") + " " + (name || "layer"));
               // R31-87: a re-render restores the value the user dragged, not the
               // authored default.
               opacity.value = savedOpacity.has(name) ? savedOpacity.get(name) : ((typeof it === "object" && it.opacity != null) ? it.opacity : "100");
               item.appendChild(opacity);
             }
            // rename input (hidden by default, toggled via button)
            if (this.getAttribute("allow-rename") !== "false") {
            const renameBtn = document.createElement("button");
            renameBtn.type = "button";
            renameBtn.className = "c-btn c-btn--icon c-btn--ghost c-btn--sm c-layer-panel__rename";
            // R31-144: icon-only rename; the name stays on aria-label.
            setHTML(renameBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pen" /></svg>');
            renameBtn.setAttribute("aria-label", labelText(this, "rename", "Rename") + " " + (name || "layer"));
            item.appendChild(renameBtn);
            }
            if (this.getAttribute("allow-duplicate") !== "false") {
            const dupBtn = document.createElement("button");
            dupBtn.type = "button";
            dupBtn.className = "c-btn c-btn--icon c-btn--ghost c-btn--sm c-layer-panel__duplicate";
            // R31-144: icon-only duplicate.
            setHTML(dupBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-copy" /></svg>');
            dupBtn.setAttribute("aria-label", labelText(this, "duplicate", "Duplicate") + " " + (name || "layer"));
            item.appendChild(dupBtn);
            }
            if (this.getAttribute("allow-zoom") !== "false") {
            const zoomBtn = document.createElement("button");
            zoomBtn.type = "button";
            zoomBtn.className = "c-layer-panel__zoom";
            zoomBtn.textContent = labelText(this, "zoom", "Zoom");
            zoomBtn.setAttribute("aria-label", labelText(this, "zoom-to", "Zoom to") + " " + (name || "layer"));
            item.appendChild(zoomBtn);
            }
            if (this.getAttribute("allow-remove") !== "false") {
            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "c-layer-panel__remove";
            setHTML(removeBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-minus" /></svg>');
            removeBtn.setAttribute("aria-label", labelText(this, "remove", "Remove") + " " + (name || "layer"));
            item.appendChild(removeBtn);
            }
             // R31-89: the projection selector is opt-in (allow-projection),
             // because most maps do not reproject a single layer. Render it only
             // when the author asks for it.
             if (this.hasAttribute("allow-projection") && this.getAttribute("allow-projection") !== "false") {
               const projSel = document.createElement("select");
               projSel.className = "c-select c-layer-panel__projection";
               projSel.setAttribute("aria-label", labelText(this, "projection-of", "Projection of") + " " + (name || labelText(this, "layer", "layer")));
               ["EPSG:4326","EPSG:3857"].forEach((p) => { const o = document.createElement("option"); o.value = p; o.textContent = p; projSel.appendChild(o); });
               item.appendChild(projSel);
             }
            this.appendChild(item);
          });
      }
      if (!parsed && !authoredLayerItems.length && !items) {
        Array.from(this.querySelectorAll(".c-layer-panel__item")).forEach((el) => el.remove());
        renderEmpty(this, "layer-panel");
      }
    }
    enhance() {
      if (this._wiredLayerPanel) return;
      this._wiredLayerPanel = true;
      // The panel's two controls (visibility toggle, opacity range) are rebuilt
      const idOf = (item) => (item && item.dataset && item.dataset.layerId) || "";
       this.addEventListener("change", (e) => {
         const item = e.target && e.target.closest ? e.target.closest(".c-layer-panel__item") : null;
         if (!item || !this.contains(item)) return;
         const name = item.querySelector(".c-layer-panel__name")?.textContent || "";
         const layerId = idOf(item);
         if (e.target.classList.contains("c-layer-panel__toggle")) {
           const now = (typeof e.target.checked === "boolean") ? e.target.checked : (e.target.getAttribute("aria-pressed") !== "true");
           e.target.checked = now;
           e.target.setAttribute("aria-pressed", String(now));
           setHTML(e.target, now ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-minus" /></svg>');
           this.dispatchEvent(new CustomEvent("contour:layer-visibility", { bubbles: true, composed: true, detail: { layerId, name, visible: now } }));
         } else if (e.target.classList.contains("c-layer-panel__opacity")) {
           this.dispatchEvent(new CustomEvent("contour:layer-opacity", { bubbles: true, composed: true, detail: { layerId, name, opacity: Number(e.target.value) } }));
         } else if (e.target.classList.contains("c-layer-panel__projection")) {
           this.dispatchEvent(new CustomEvent("contour:layer-projection", { bubbles: true, composed: true, detail: { layerId, name, projection: e.target.value } }));
         }
        });
        // R31-87: opacity is live — `input` fires as the slider drags, so the
        // engine follows the thumb, not only the released value (`change`).
        this.addEventListener("input", (e) => {
          const op = e.target;
          if (!op || !op.classList || !op.classList.contains("c-layer-panel__opacity")) return;
          const item = op.closest(".c-layer-panel__item");
          if (!item || !this.contains(item)) return;
          const name = item.querySelector(".c-layer-panel__name")?.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:layer-opacity", { bubbles: true, composed: true, detail: { layerId: idOf(item), name, opacity: Number(op.value) } }));
        });
         this.addEventListener("click", (e) => {
          const btn = e.target && e.target.closest ? e.target.closest("button") : null;
          if (!btn || !this.contains(btn)) return;
          const item = btn.closest(".c-layer-panel__item");
          if (btn.classList.contains("c-layer-panel__toggle")) {
            if (!item) return;
            const name = item.querySelector(".c-layer-panel__name")?.textContent || "";
            const layerId = idOf(item);
            const now = btn.getAttribute("aria-pressed") !== "true";
            btn.setAttribute("aria-pressed", String(now));
            btn.checked = now;
            setHTML(btn, now ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-minus" /></svg>');
            this.dispatchEvent(new CustomEvent("contour:layer-visibility", { bubbles: true, composed: true, detail: { layerId, name, visible: now } }));
            return;
          }
          if (!item) return;
          const name = item.querySelector(".c-layer-panel__name")?.textContent || "";
          const layerId = idOf(item);
          if (btn.classList.contains("c-layer-panel__rename")) {
            const nm = item.querySelector(".c-layer-panel__name");
            if (nm) {
              const input = document.createElement("input");
              input.type = "text";
              input.className = "c-input c-layer-panel__rename-input";
              input.value = name;
              input.setAttribute("aria-label", labelText(this, "rename-layer", "Rename layer"));
              nm.replaceWith(input);
              input.focus();
              input.select();
              let committed = false;
              const commit = () => {
                // R24-09: a committed flag set BEFORE replaceWith. The blur
                if (committed) return;
                if (!input.isConnected) return;
                committed = true;
                const trimmed = (input.value || "").trim();
               const span = document.createElement("span");
               span.className = "c-layer-panel__name";
               span.textContent = trimmed || name;
               input.replaceWith(span);
                if (trimmed && trimmed !== name) {
                  // R31-86: keep the layer's id across the rename so a re-render
                  // does not mint a new one from the new name.
                  if (this._layerIdByName == null) this._layerIdByName = new Map();
                  this._layerIdByName.set(trimmed, layerId);
                  this.dispatchEvent(new CustomEvent("contour:layer-rename", { bubbles: true, composed: true, detail: { layerId, name, newName: trimmed } }));
                }
              };
              input.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); commit(); } else if (ev.key === "Escape") { ev.preventDefault(); input.value = name; commit(); } });
              input.addEventListener("blur", commit, { once: true });
            }
          } else if (btn.classList.contains("c-layer-panel__duplicate")) {
            this.dispatchEvent(new CustomEvent("contour:layer-duplicate", { bubbles: true, composed: true, detail: { layerId, name } }));
          } else if (btn.classList.contains("c-layer-panel__zoom")) {
            this.dispatchEvent(new CustomEvent("contour:layer-zoom", { bubbles: true, composed: true, detail: { layerId, name } }));
          } else if (btn.classList.contains("c-layer-panel__remove")) {
            this.dispatchEvent(new CustomEvent("contour:layer-remove", { bubbles: true, composed: true, detail: { layerId, name } }));
          }
        });
         this.addEventListener("keydown", (e) => {
           if (e.target && e.target.classList && e.target.classList.contains("c-layer-panel__toggle") && (e.key === "Enter" || e.key === " ")) {
             e.preventDefault();
             e.target.click();
             return;
           }
           const item = e.target && e.target.closest ? e.target.closest(".c-layer-panel__item") : null;
           if (!item || !this.contains(item)) return;
           const isDrag = e.target && e.target.classList && e.target.classList.contains("c-drag-handle--dots");
           // Drag handle: ArrowUp/ArrowDown reorder without Alt modifier (CDS-049).
           // Item-level: Alt+ArrowUp/ArrowDown as an alternative.
           if ((isDrag && (e.key === "ArrowUp" || e.key === "ArrowDown")) || (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown"))) {
             e.preventDefault();
             const items = Array.from(this.querySelectorAll(".c-layer-panel__item"));
             const idx = items.indexOf(item);
             if (idx < 0) return;
             const dir = e.key === "ArrowUp" ? -1 : 1;
             const newIdx = idx + dir;
             if (newIdx < 0 || newIdx >= items.length) return;
             item.classList.add("c-layer-panel__item--dragging");
             if (dir < 0) this.insertBefore(item, items[newIdx]);
             else this.insertBefore(items[newIdx], item);
             (isDrag ? e.target : item).focus();
             setTimeout(() => item.classList.remove("c-layer-panel__item--dragging"), 200);
             // A stable per-layer id, not the display name: two layers can share
            const layerIds = Array.from(this.querySelectorAll(".c-layer-panel__item")).map((el, i) => el.dataset.layerId || el.getAttribute("data-layer-id") || String(i));
             this.dispatchEvent(new CustomEvent("contour:layer-reorder", { bubbles: true, composed: true, detail: { layerIds } }));
           }
         });
      // R37-029: time-aware layer panel
      const hasSlider = () => !!document.querySelector("contour-time-slider");
      const parseTime = (v) => { if (v == null) return NaN; const n = Number(v); if (!Number.isNaN(n) && String(v).trim() !== "") return n; const d = Date.parse(v); return Number.isNaN(d) ? NaN : d; };
      const applyTime = (raw) => {
        if (!hasSlider()) return;
        const cur = parseTime(raw);
        this.querySelectorAll(".c-layer-panel__item").forEach((item) => {
          const from = item.dataset.timeFrom;
          const to = item.dataset.timeTo;
          if (from == null && to == null) return;
          const f = from != null ? parseTime(from) : -Infinity;
          const t = to != null ? parseTime(to) : Infinity;
          const inRange = Number.isNaN(cur) ? true : (cur >= f && cur <= t);
          if (item._timeInRange === inRange) return;
          item._timeInRange = inRange;
          item.classList.toggle("is-out-of-range", !inRange);
          const tg = item.querySelector(".c-layer-panel__toggle");
          if (tg) tg.setAttribute("aria-disabled", String(!inRange));
          const layerId = item.dataset.layerId || "";
          const name = item.querySelector(".c-layer-panel__name")?.textContent || "";
          this.dispatchEvent(new CustomEvent("contour:layer-time", { bubbles: true, composed: true, detail: { key: layerId || name, inRange } }));
        });
      };
      this._timeHandler = (e) => { if (!hasSlider()) return; applyTime(e?.detail?.value); };
      // R37-019 pattern: AbortController-backed — disconnect aborts, so the
      // document listener never outlives the panel (leak-gate clean).
      this.listen(document, "contour:time-change", this._timeHandler);
     }
  }

define("contour-layer-panel", ContourLayerPanel);
class ContourTimeSlider extends ContourBase {
    static get observed() { return ["label", "value", "min", "max", "loop", "speed", "speeds", "show-loop", "loop-label", "current-time", "time-format", "is-playing", "play-label", "pause-label", "time-label", "speed-label"]; }
    static get properties() { return { label: { attribute: "label" }, value: { attribute: "value" }, min: { attribute: "min" }, max: { attribute: "max" }, distance: { attribute: "distance" }, resolution: { attribute: "resolution" }, latitude: { attribute: "latitude" }, src: { attribute: "src" }, loop: { attribute: "loop", type: Boolean }, speed: { attribute: "speed" }, speeds: { attribute: "speeds" }, showLoop: { attribute: "show-loop", type: Boolean }, loopLabel: { attribute: "loop-label" }, currentTime: { attribute: "current-time" }, timeFormat: { attribute: "time-format" }, isPlaying: { attribute: "is-playing", type: Boolean }, playLabel: { attribute: "play-label" }, pauseLabel: { attribute: "pause-label" }, timeLabel: { attribute: "time-label" }, speedLabel: { attribute: "speed-label" } }; }
    render() {
      this.classList.add("c-time-slider");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Time slider");
      const play = this.ensure(".c-time-slider__play", () => {
        const el = document.createElement("button");
        el.className = "c-time-slider__play";
        el.type = "button";
        el.setAttribute("aria-label", this.getAttribute("play-label") || "Play");
        el.setAttribute("data-state", "play");
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#i-play");
        svg.appendChild(use);
        el.appendChild(svg);
        return el;
      });
      const track = this.ensure(".c-time-slider__track", () => { const el = document.createElement("input"); el.className = "c-time-slider__track"; el.type = "range"; el.min = "0"; el.max = "100"; el.setAttribute("part", "input"); el.setAttribute("aria-label", this.getAttribute("time-label") || "Time"); return el; });
      // min/max are attributes, not factory constants (R20 T-30): the guide's
      // own 17d snippet passes them and they used to be ignored.
      track.min = this.getAttribute("min") || "0";
      track.max = this.getAttribute("max") || "100";
      const _attrVal = this.getAttribute("value") || "0";
      if (this._timeSliderAttrLast !== _attrVal) {
        track.value = _attrVal;
        this._timeSliderAttrLast = _attrVal;
      }
      track.setAttribute("aria-label", this.getAttribute("label") || this.getAttribute("time-label") || "Time");
      const time = this.ensure(".c-time-slider__time", () => { const el = document.createElement("span"); el.className = "c-time-slider__time"; return el; });
      const ct = this.getAttribute("current-time");
      const timeFormat = this.getAttribute("time-format");
      // R24-77: honour `time-format` through the shared Intl formatter instead
      if (ct) { time.textContent = ct; track.setAttribute("aria-valuetext", ct); }
      else if (timeFormat) { time.textContent = formatValue(String(track.value), timeFormat); track.removeAttribute("aria-valuetext"); }
      else { time.textContent = String(track.value); track.removeAttribute("aria-valuetext"); }
      // R24-77: a <datalist> gives the range real tick marks (the platform
      const ticks = this.ensure("datalist", () => document.createElement("datalist"));
      if (!ticks.id) ticks.id = contourId("time-slider-ticks");
      setHTML(ticks, "");
      const tMin = Number(track.min) || 0;
      const tMax = Number(track.max) || 100;
      for (let i = 0; i < 5; i++) {
        const opt = document.createElement("option");
        opt.value = String(Math.round(tMin + (tMax - tMin) * (i / 4)));
        ticks.appendChild(opt);
      }
      track.setAttribute("list", ticks.id);
      if (ticks.parentNode !== this) this.appendChild(ticks);
      // speed selector
      let speeds = null;
      const speedsAttr = this.getAttribute("speeds");
      if (speedsAttr) { try { speeds = JSON.parse(speedsAttr); } catch (e) { speeds = null; } }
      const speedSel = this.ensure(".c-time-slider__speed", () => { const el = document.createElement("select"); el.className = "c-select c-time-slider__speed"; el.setAttribute("aria-label", this.getAttribute("speed-label") || "Speed"); return el; });
      setHTML(speedSel, "");
      const speedList = Array.isArray(speeds) ? speeds : [0.5, 1, 2, 5, 10];
      speedList.forEach((sp) => {
        const opt = document.createElement("option");
        opt.value = String(sp);
        opt.textContent = String(sp);
        if (String(sp) === (this.getAttribute("speed") || "")) opt.selected = true;
        speedSel.appendChild(opt);
      });
      const speedAttr = this.getAttribute("speed");
      if (speedAttr) speedSel.value = speedAttr;
      // loop toggle
      const showLoop = this.hasAttribute("show-loop");
      if (showLoop) {
        const loopBtn = this.ensure(".c-time-slider__loop", () => { const el = document.createElement("button"); el.className = "c-time-slider__loop"; el.type = "button"; el.setAttribute("aria-label", this.getAttribute("loop-label") || "Loop"); return el; });
        loopBtn.setAttribute("aria-pressed", this.hasAttribute("loop") ? "true" : "false");
        loopBtn.title = loopBtn.getAttribute("aria-label") || "";
        // R31-137: icon-only loop toggle; the name stays on aria-label.
        setHTML(loopBtn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-refresh" /></svg>');
      } else {
        const lb = this.querySelector(".c-time-slider__loop");
        if (lb) lb.remove();
      }
      // is-playing reflects on play button, both directions (R20 T-30).
      const playing = this.hasAttribute("is-playing");
      play.setAttribute("data-state", playing ? "pause" : "play");
      play.setAttribute("aria-label", playing ? (this.getAttribute("pause-label") || "Pause") : (this.getAttribute("play-label") || "Play"));
      const use = play.querySelector("use");
      if (use) use.setAttribute("href", playing ? "#i-pause" : "#i-play");
    }
    enhance() {
      // Playback reconciles with the is-playing attribute on EVERY render
      if (this._timeSliderReconcile) this._timeSliderReconcile();
      if (this._wiredTimeSlider) return;
      this._wiredTimeSlider = true;
      // Play advances the track one step per cadence and announces each move
      let timer = undefined;
      const stop = () => { if (timer !== undefined) { clearInterval(timer); timer = undefined; } };
      const syncReadout = () => {
        const track = this.querySelector(".c-time-slider__track");
        if (!track) return;
        const time = this.querySelector(".c-time-slider__time");
        const ct = this.getAttribute("current-time");
        const tf = this.getAttribute("time-format");
        if (time) time.textContent = ct ? ct : (tf ? formatValue(String(track.value), tf) : String(track.value));
        if (ct) track.setAttribute("aria-valuetext", ct);
        else track.removeAttribute("aria-valuetext");
      };
      const step = () => {
        const track = this.querySelector(".c-time-slider__track");
        if (!track) { stop(); return; }
        const max = Number(track.max) || 100;
        const min = Number(track.min) || 0;
        const loop = this.hasAttribute("loop");
        let next = (Number(track.value) || 0) + 1;
        if (next > max) next = loop ? min : max;
        track.value = String(next);
        // The playhead writes back so a consumer reading `value` sees it —
        const speedSel = this.querySelector(".c-time-slider__speed");
        const interacting = this._timeSliderScrubbing || (speedSel && document.activeElement === speedSel);
        if (!interacting) this.setAttribute("value", String(next));
        syncReadout();
        this.dispatchEvent(new CustomEvent("contour:time-change", { detail: { value: String(next) }, bubbles: true, composed: true }));
        if (!loop && next >= max) {
          stop();
          this.removeAttribute("is-playing");
          this.dispatchEvent(new CustomEvent("contour:pause", { bubbles: true, composed: true }));
        }
      };
      const start = () => {
        stop();
        const speed = parseFloat(this.getAttribute("speed") || "1") || 1;
        timer = setInterval(step, Math.max(100, 1000 / speed));
      };
      this._timeSliderReconcile = () => {
        const want = this.hasAttribute("is-playing");
        if (want && timer === undefined) {
          start();
          this.dispatchEvent(new CustomEvent("contour:play", { bubbles: true, composed: true }));
        } else if (!want && timer !== undefined) {
          stop();
          this.dispatchEvent(new CustomEvent("contour:pause", { bubbles: true, composed: true }));
        }
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-time-slider__play") : null;
        if (btn) {
          // The attribute is the source of truth: toggling it re-renders the
          // icon and the reconciler starts/stops the timer and emits.
          this.toggleAttribute("is-playing", !this.hasAttribute("is-playing"));
          return;
        }
        const loopBtn = e.target && e.target.closest ? e.target.closest(".c-time-slider__loop") : null;
        if (loopBtn) {
          const next = loopBtn.getAttribute("aria-pressed") !== "true";
          loopBtn.setAttribute("aria-pressed", String(next));
          this.toggleAttribute("loop", next);
          this.dispatchEvent(new CustomEvent("contour:loop-change", { detail: { loop: next }, bubbles: true, composed: true }));
        }
      });
      // Manual scrubbing is a first-class input (R20 T-30): it emits the same
      this.addEventListener("pointerdown", (e) => {
        if (e.target && e.target.closest && e.target.closest(".c-time-slider__track")) this._timeSliderScrubbing = true;
      }, { passive: true });
      const endScrub = () => { this._timeSliderScrubbing = false; };
      this.addEventListener("pointerup", endScrub, { passive: true });
      this.addEventListener("pointercancel", endScrub, { passive: true });
      this.addEventListener("input", (e) => {
        const track = e.target && e.target.closest ? e.target.closest(".c-time-slider__track") : null;
        if (!track) return;
        if (!this._timeSliderScrubbing) this.setAttribute("value", track.value);
        syncReadout();
        this.dispatchEvent(new CustomEvent("contour:time-change", { detail: { value: track.value }, bubbles: true, composed: true }));
      });
      this.addEventListener("change", (e) => {
        const sel = e.target && e.target.closest ? e.target.closest(".c-time-slider__speed") : null;
        if (sel) {
          const speed = Number(sel.value);
          this.setAttribute("speed", String(speed));
          // A speed change mid-play restarts the interval at the new cadence.
          if (timer !== undefined) start();
          this.dispatchEvent(new CustomEvent("contour:speed-change", { detail: { speed }, bubbles: true, composed: true }));
          return;
        }
        const track = e.target && e.target.closest ? e.target.closest(".c-time-slider__track") : null;
        if (track) {
          this.setAttribute("value", track.value);
          syncReadout();
        }
      });
      onDispose(this, stop);
      this._timeSliderReconcile();
    }
    disconnectedCallback() {
      super.disconnectedCallback();
      this._wiredTimeSlider = false;
      // Drop the stale closure too: a reconnect re-wires, and the old
      // reconciler would start a second timer over the new one.
      this._timeSliderReconcile = null;
    }
  }
  define("contour-time-slider", ContourTimeSlider);

  // R37-100: temporal deck — playback chrome composed around a time slider:
  // transport (prev/play-pause/next), a tabular readout, and a status slot
  // (e.g. layer-time state from contour:layer-time). The deck owns an inner
  // contour-time-slider and drives it by attributes (value/is-playing), so
  // contour:time-change flows exactly as the slider emits it. Distinct from
  // contour-time-range (selection): this is playback.
  class ContourTemporalDeck extends ContourBase {
    static get observed() { return ["label", "value", "min", "max", "step", "loop", "speed", "time-format"]; }
    static get properties() { return { label: { attribute: "label" }, value: { attribute: "value" }, min: { attribute: "min" }, max: { attribute: "max" }, step: { attribute: "step" }, loop: { attribute: "loop", type: Boolean }, speed: { attribute: "speed" }, timeFormat: { attribute: "time-format" } }; }
    _slider() {
      // The slider is consumer-authored (composition pattern): the base
      // snapshot/restore cycle recreates deck-generated hosts per render
      // (ensure() refuses nested-host nodes), which would orphan references.
      // An authored slider is restored by identity like all light DOM.
      const s = this.querySelector("contour-time-slider");
      if (!s) return null;
      for (const a of ["label", "value", "min", "max", "loop", "speed", "time-format"]) {
        if (this.hasAttribute(a)) s.setAttribute(a, this.getAttribute(a));
      }
      return s;
    }
    _stepValue() {
      const own = Number(this.getAttribute("step"));
      if (Number.isFinite(own) && own > 0) return own;
      const min = Number(this.getAttribute("min") || 0);
      const max = Number(this.getAttribute("max") || 100);
      return (max - min) / 50 || 1;
    }
    _seek(delta) {
      const s = this._slider();
      if (!s) return;
      const min = Number(this.getAttribute("min") || 0);
      const max = Number(this.getAttribute("max") || 100);
      let next = Number(s.getAttribute("value") || this.getAttribute("value") || min) + delta;
      if (next > max) next = this.hasAttribute("loop") ? min : max;
      if (next < min) next = this.hasAttribute("loop") ? max : min;
      s.setAttribute("value", String(next));
      this.setAttribute("value", String(next));
    }
    render() {
      this.classList.add("c-temporal-deck");
      this._slider();
      const bar = this.ensure(".c-temporal-deck__bar", () => { const b = document.createElement("div"); b.className = "c-temporal-deck__bar"; return b; });
      const mkBtn = (cls, label, icon) => {
        let b = bar.querySelector(`.${cls}`);
        if (!b) {
          b = document.createElement("button");
          b.type = "button";
          b.className = `c-btn c-btn--icon c-btn--ghost ${cls}`;
          setHTML(b, `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#${icon}" /></svg>`);
          bar.appendChild(b);
        }
        b.setAttribute("aria-label", label);
        return b;
      };
      mkBtn("c-temporal-deck__prev", labelText(this, "previous-step", "Previous step"), "i-chevron-left");
      const play = mkBtn("c-temporal-deck__play", labelText(this, "play-pause", "Play or pause"), "i-play");
      const playing = this.querySelector("contour-time-slider")?.hasAttribute("is-playing");
      const use = play.querySelector("use");
      if (use) use.setAttribute("href", playing ? "#i-pause" : "#i-play");
      mkBtn("c-temporal-deck__next", labelText(this, "next-step", "Next step"), "i-chevron-right");
      const readout = this.ensure(".c-temporal-deck__readout", () => { const r = document.createElement("span"); r.className = "c-temporal-deck__readout"; r.setAttribute("aria-hidden", "true"); return r; });
      if (readout.parentElement !== bar) bar.appendChild(readout);
      const slot = this.ensure(".c-temporal-deck__status", () => { const s = document.createElement("slot"); s.className = "c-temporal-deck__status"; s.setAttribute("name", "status"); return s; });
      if (slot.parentElement !== bar) bar.appendChild(slot);
      readout.textContent = String(this.getAttribute("value") || this.querySelector("contour-time-slider")?.getAttribute("value") || "");
    }
    enhance() {
      if (this._wiredTemporalDeck) return;
      this._wiredTemporalDeck = true;
      this.listen(this, "click", (e) => {
        const t = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!t || !this.contains(t)) return;
        if (t.classList.contains("c-temporal-deck__prev")) this._seek(-this._stepValue());
        else if (t.classList.contains("c-temporal-deck__next")) this._seek(this._stepValue());
        else if (t.classList.contains("c-temporal-deck__play")) {
          const s = this._slider();
          if (!s) return;
          s.toggleAttribute("is-playing", !s.hasAttribute("is-playing"));
          const use = t.querySelector("use");
          if (use) use.setAttribute("href", s.hasAttribute("is-playing") ? "#i-pause" : "#i-play");
        }
      });
      this.listen(this, "contour:time-change", (e) => {
        const readout = this.querySelector(".c-temporal-deck__readout");
        if (readout && e.detail && e.detail.value !== undefined) readout.textContent = String(e.detail.value);
      });
    }
  }
  define("contour-temporal-deck", ContourTemporalDeck);
/**
 * Hexbin: a grid of hexagonal value bins for density. Each cell is a square
 * clipped to a hexagon by `.c-hexbin__cell`; this is a compact density table,
 * NOT a geographic hex layer — engine-side hex binning reaches the page through
 * `contour-map-area`. A cell is focusable and a click/Enter emits
 * `contour:select` (via `wireMapItems`).
 */
class ContourHexbin extends ContourBase {
    static get observed() { return ["label", "cells", "width", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, cells: { attribute: "cells" }, width: { attribute: "width" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-hexbin");
      // Cells are focusable marks; role=img makes them presentational.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Hexbin");
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      if (label) {
        const l = this.ensure(".c-hexbin__label", () => { const el = document.createElement("span"); el.className = "c-hexbin__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-hexbin__label");
        if (l) l.remove();
      }
      wireStates(this);
      loadRemote(this, "cells");
      if (renderStates(this, "hexbin")) return;
      const cells = remoteData(this, "cells");
      const effectiveCells = cells || (this._remoteData && this._remoteData.cells ? JSON.stringify(this._remoteData.cells) : null);
      // Slotted content support: authored .c-hexbin__cell children take
      // precedence over the JSON `cells` attribute.
      const authoredCells = Array.from(this.querySelectorAll(":scope > .c-hexbin__cell"));
      const tip = this.ensure(".c-hexbin__tooltip", () => { const el = document.createElement("div"); el.className = "c-hexbin__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); return el; });
      tip.setAttribute("hidden", "");
      // Container width: author-supplied `width` attribute wins, otherwise the
      // component sizes itself to its grid (no hardcoded 16rem).
      const width = this.getAttribute("width");
      if (width) this.style.inlineSize = width;
      else this.style.removeProperty("inline-size");
      if (authoredCells.length) {
        // R28-33 (CONS-08): authored cells keep the styles the author painted
        const cols = Math.ceil(Math.sqrt(authoredCells.length || 1));
        // minmax(0, 1fr), not 1fr: a bare 1fr is minmax(auto, 1fr), so a cell's
        // text min-content floors the track and the grid overflows its host on
        // a narrow viewport. Cells clip their own text (clip-path), so the track
        // is free to shrink to the container.
        this.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
        authoredCells.forEach((el, i) => el.setAttribute("tabindex", i === 0 ? "0" : "-1"));
      } else {
        let parsed = null;
        if (effectiveCells) { try { parsed = JSON.parse(effectiveCells); } catch (e) { parsed = null; } }
        if (Array.isArray(parsed)) {
         try {
            Array.from(this.querySelectorAll(".c-hexbin__cell")).forEach((n) => n.remove());
            const cols = Math.ceil(Math.sqrt(parsed.length || 1));
            this.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
            // R28-33 (CONS-08): restore the value→color ramp. Normalise each
            const nums = parsed.map((c) => Number(typeof c === "object" && c !== null ? c.value : c)).filter((n) => Number.isFinite(n));
            const min = nums.length ? Math.min(...nums) : 0;
            const max = nums.length ? Math.max(...nums) : 0;
            const span = max - min;
            parsed.forEach((c, i) => {
              const cell = document.createElement("div");
              cell.className = "c-hexbin__cell";
              cell.setAttribute("tabindex", i === 0 ? "0" : "-1");
              const val = (typeof c === "object" && c !== null && c.value != null) ? c.value : c;
              if (val != null && val !== "") { cell.textContent = val; cell.setAttribute("data-title", String(val)); }
              const n = Number(val);
              if (Number.isFinite(n)) {
                const t = span > 0 ? (n - min) / span : 1;
                const pct = Math.round(20 + t * 35);
                cell.style.background = "color-mix(in oklab, var(--color-primary) " + pct + "%, var(--color-surface-2))";
              }
              this.appendChild(cell);
            });
            // Legend: a value→color ramp so the hexbin encodes value, not just
            // hue. Low = surface-2 tinted, high = primary tinted.
            if (span > 0 && nums.length) {
              const legend = this.ensure(".c-hexbin__legend", () => { const el = document.createElement("div"); el.className = "c-hexbin__legend"; return el; });
              legend.textContent = "";
              const lo = document.createElement("div"); lo.className = "c-hexbin__legend-swatch"; lo.style.background = "color-mix(in oklab, var(--color-primary) 20%, var(--color-surface-2))"; lo.setAttribute("title", String(min));
              const hi = document.createElement("div"); hi.className = "c-hexbin__legend-swatch"; hi.style.background = "color-mix(in oklab, var(--color-primary) 55%, var(--color-surface-2))"; hi.setAttribute("title", String(max));
              const loLab = document.createElement("span"); loLab.className = "c-hexbin__legend-label"; loLab.textContent = String(min);
              const hiLab = document.createElement("span"); hiLab.className = "c-hexbin__legend-label"; hiLab.textContent = String(max);
              legend.appendChild(lo); legend.appendChild(loLab); legend.appendChild(hi); legend.appendChild(hiLab);
            }
          } catch (e) { warnBadJson(this, "attribute", e); }
        } else {
          Array.from(this.querySelectorAll(".c-hexbin__cell")).forEach((n) => n.remove());
          renderEmpty(this, "hexbin");
        }
      }
     }
     enhance() {
       if (this._wiredHexbin) return;
       this._wiredHexbin = true;
       wireMapItems(this, ".c-hexbin__cell", ".c-hexbin__tooltip");
     }
   }
   define("contour-hexbin", ContourHexbin);
class ContourFlowMap extends ContourBase {
    static get observed() { return ["label", "nodes", "flows", "edges", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, nodes: { attribute: "nodes" }, flows: { attribute: "flows" }, edges: { attribute: "edges" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-flow-map");
      // Nodes are focusable marks; role=img makes them presentational.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Flow map");
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      if (label) {
        const l = this.ensure(".c-flow-map__label", () => { const el = document.createElement("span"); el.className = "c-flow-map__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-flow-map__label");
        if (l) l.remove();
      }
      wireStates(this);
      loadRemote(this, "nodes");
      if (renderStates(this, "flow-map")) return;
      const nodes = remoteData(this, "nodes");
      const effectiveNodes = nodes || (this._remoteData && this._remoteData.nodes ? JSON.stringify(this._remoteData.nodes) : null);
      // Slotted content support: authored .c-flow-map__node children take
      // precedence over the JSON `nodes` attribute.
      const authoredNodes = Array.from(this.querySelectorAll(":scope > .c-flow-map__node"));
      let parsed = null;
      if (authoredNodes.length) {
        parsed = authoredNodes.map((el) => el.textContent || el.getAttribute("data-title") || el.getAttribute("title") || "");
        authoredNodes.forEach((el) => el.remove());
      } else if (effectiveNodes) {
        try { parsed = JSON.parse(effectiveNodes); } catch (e) { parsed = null; }
      }
      if (parsed) {
       try {
         Array.from(this.querySelectorAll(".c-flow-map__node")).forEach((n) => n.remove());
           parsed.forEach((n, i) => {
            const node = document.createElement("span");
            node.className = "c-flow-map__node" + (n.source ? " c-flow-map__node--source" : "") + (n.target ? " c-flow-map__node--target" : "");
            node.setAttribute("tabindex", i === 0 ? "0" : "-1");
            node.textContent = typeof n === "string" ? n : (n.label || n.name || "");
            if (typeof n === "object" && (n.label || n.name)) node.setAttribute("data-title", n.label || n.name);
            this.appendChild(node);
          });
          const tip = this.ensure(".c-flow-map__tooltip", () => { const el = document.createElement("div"); el.className = "c-flow-map__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); return el; });
          tip.setAttribute("hidden", "");
       } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!parsed) {
        Array.from(this.querySelectorAll(".c-flow-map__node")).forEach((n) => n.remove());
        renderEmpty(this, "flow-map");
      }
      // UG-11 (D1): a `flows` (alias `edges`) JSON array renders a visible,
      const flowsRaw = (this.flows != null && this.flows !== "") ? this.flows
        : ((this.edges != null && this.edges !== "") ? this.edges
        : (this._remoteData && this._remoteData.flows != null ? JSON.stringify(this._remoteData.flows) : null));
      let flows = null;
      if (flowsRaw != null) {
        try {
          const parsedFlows = JSON.parse(flowsRaw);
          if (Array.isArray(parsedFlows)) flows = parsedFlows;
          else warnBadJson(this, "flows", new Error("expected an array"));
        } catch (e) { warnBadJson(this, "flows", e); }
      }
      const oldSummary = this.querySelector(".c-flow-map__summary");
      if (flows) {
        const wrap = this.ensure(".c-flow-map__summary", () => { const el = document.createElement("div"); el.className = "c-flow-map__summary c-table-wrap"; el.setAttribute("tabindex", "0"); el.setAttribute("role", "region"); el.setAttribute("aria-label", labelText(this, "flow-summary", "Flow summary")); return el; });
        let table = wrap.querySelector("table");
        if (!table) { table = document.createElement("table"); table.className = "c-table c-flow-map__table"; wrap.appendChild(table); }
        setHTML(table, "");
        // A caption names the table before the first cell, the same contract
        // the chart's data-table fallback follows.
        const cap = document.createElement("caption");
        cap.textContent = labelText(this, "flow-summary", "Flow summary");
        table.appendChild(cap);
        const thead = document.createElement("thead");
        const hr = document.createElement("tr");
        [["source", "Source"], ["target", "Target"], ["magnitude", "Magnitude"]].forEach(([key, fallback]) => {
          const th = document.createElement("th");
          th.setAttribute("scope", "col");
          th.textContent = labelText(this, key, fallback);
          hr.appendChild(th);
        });
        thead.appendChild(hr);
        table.appendChild(thead);
        const tbody = document.createElement("tbody");
        const endName = (v) => typeof v === "string" ? v : ((v && typeof v === "object") ? String(v.label || v.name || v.id || "") : "");
        flows.forEach((f) => {
          const edge = (f && typeof f === "object") ? f : {};
          const tr = document.createElement("tr");
          const th = document.createElement("th");
          th.setAttribute("scope", "row");
          th.textContent = endName(edge.source);
          tr.appendChild(th);
          const tdTarget = document.createElement("td");
          tdTarget.textContent = endName(edge.target);
          tr.appendChild(tdTarget);
          const tdMag = document.createElement("td");
          const raw = edge.value != null ? edge.value : edge.magnitude;
          const n = Number(raw);
          tdMag.textContent = (raw == null || raw === "") ? "" : (Number.isFinite(n) ? (n > 0 ? "+" : "") + n : String(raw));
          tr.appendChild(tdMag);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
      } else if (oldSummary) {
        oldSummary.remove();
      }
     }
     enhance() {
       if (this._wiredFlowMap) return;
       this._wiredFlowMap = true;
       wireMapItems(this, ".c-flow-map__node", ".c-flow-map__tooltip");
     }
   }
define("contour-flow-map", ContourFlowMap);
class ContourIsochrone extends ContourBase {
    static get observed() { return ["label", "center", "rings", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, center: { attribute: "center" }, rings: { attribute: "rings" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-isochrone");
      // Rings are focusable marks; role=img makes them presentational.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Isochrone");
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      if (label) {
        const l = this.ensure(".c-isochrone__label", () => { const el = document.createElement("span"); el.className = "c-isochrone__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-isochrone__label");
        if (l) l.remove();
      }
      const center = this.getAttribute("center") || (this._remoteData && this._remoteData.center);
      if (center) {
        const c = this.ensure(".c-isochrone__center", () => { const el = document.createElement("span"); el.className = "c-isochrone__center"; return el; });
        c.textContent = center;
      } else {
        const c = this.querySelector(".c-isochrone__center");
        if (c) c.remove();
      }
      wireStates(this);
      loadRemote(this, "rings");
      if (renderStates(this, "isochrone")) return;
      const rings = remoteData(this, "rings");
      const effectiveRings = rings || (this._remoteData && this._remoteData.rings ? JSON.stringify(this._remoteData.rings) : null);
      // Slotted content support: authored .c-isochrone__ring children take
      // precedence over the JSON `rings` attribute.
      const authoredRings = Array.from(this.querySelectorAll(":scope > .c-isochrone__ring"));
      let parsed = null;
      if (authoredRings.length) {
        parsed = authoredRings.map((el) => el.textContent || el.getAttribute("data-title") || el.getAttribute("title") || "");
        authoredRings.forEach((el) => el.remove());
      } else if (effectiveRings) {
        try { parsed = JSON.parse(effectiveRings); } catch (e) { parsed = null; }
      }
      if (parsed) {
         try {
           Array.from(this.querySelectorAll(".c-isochrone__ring")).forEach((n) => n.remove());
           parsed.forEach((r, i) => {
             const ring = document.createElement("span");
             // A ring may be a string or an object. Concatenating the object put
             const raw = typeof r === "string" ? r : (r && (r.label || r.name || r.value || r.min));
             const ringLabel = raw === undefined || raw === null ? "" : String(raw);
             const slug = ringLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
             ring.className = "c-isochrone__ring" + (slug ? " c-isochrone__ring--" + slug : "");
ring.setAttribute("tabindex", i === 0 ? "0" : "-1");
              // A focusable ring is a graphic: role=img permits the aria-label
              // (a bare span with aria-label is aria-prohibited-attr).
              ring.setAttribute("role", "img");
              ring.setAttribute("aria-label", ringLabel || "Isochrone ring " + (i + 1));
             if (ringLabel) ring.setAttribute("data-title", ringLabel);
             this.appendChild(ring);
           });
           const tip = this.ensure(".c-isochrone__tooltip", () => { const el = document.createElement("div"); el.className = "c-isochrone__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); return el; });
           tip.setAttribute("hidden", "");
         } catch (e) { warnBadJson(this, "attribute", e); }
       } else if (!parsed) {
         Array.from(this.querySelectorAll(".c-isochrone__ring")).forEach((n) => n.remove());
         renderEmpty(this, "isochrone");
       }
     }
     enhance() {
       if (this._wiredIsochrone) return;
       this._wiredIsochrone = true;
       wireMapItems(this, ".c-isochrone__ring", ".c-isochrone__tooltip");
     }
   }
define("contour-isochrone", ContourIsochrone);
class ContourCatchment extends ContourBase {
    static get observed() { return ["label", "area", "center", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, area: { attribute: "area" }, center: { attribute: "center" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-catchment");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Catchment");
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      if (label) {
        const l = this.ensure(".c-catchment__label", () => { const el = document.createElement("span"); el.className = "c-catchment__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-catchment__label");
        if (l) l.remove();
      }
      const area = this.getAttribute("area") || (this._remoteData && this._remoteData.area);
      if (area) {
        const a = this.ensure(".c-catchment__area", () => { const el = document.createElement("span"); el.className = "c-catchment__area"; return el; });
        a.textContent = area;
      } else {
        const a = this.querySelector(".c-catchment__area");
        if (a) a.remove();
      }
      const center = this.getAttribute("center") || (this._remoteData && this._remoteData.center);
       if (center) {
         const c = this.ensure(".c-catchment__center", () => { const el = document.createElement("span"); el.className = "c-catchment__center"; return el; });
         c.textContent = center;
       } else {
         const c = this.querySelector(".c-catchment__center");
         if (c) c.remove();
       }
      wireStates(this);
      loadRemote(this, ["label", "area", "center"]);
      if (renderStates(this, "catchment")) return;
      const rLabel = remoteData(this, "label") || (this._remoteData && this._remoteData.label);
      const rArea = remoteData(this, "area") || (this._remoteData && this._remoteData.area);
      const rCenter = remoteData(this, "center") || (this._remoteData && this._remoteData.center);
      if (!rLabel && !rArea && !rCenter) {
        renderEmpty(this, "catchment");
        return;
      }
       const tip = this.ensure(".c-catchment__tooltip", () => { const el = document.createElement("div"); el.className = "c-catchment__tooltip"; el.setAttribute("role", "tooltip"); el.setAttribute("hidden", ""); return el; });
       tip.setAttribute("hidden", "");
       if (rArea) tip.textContent = rArea;
     }
    enhance() {
      if (this._wiredCatchment) return;
      this._wiredCatchment = true;
      // Per-event re-query (rule 12): the tip is rebuilt on every render, so a
      // capture at wiring time is a detached node after the first change.
      const showTip = () => {
        const tip = this.querySelector(".c-catchment__tooltip");
        if (tip) tip.removeAttribute("hidden");
      };
      const hideTip = () => {
        const tip = this.querySelector(".c-catchment__tooltip");
        if (tip) tip.setAttribute("hidden", "");
      };
      this.addEventListener("mouseenter", showTip);
      this.addEventListener("mouseleave", hideTip);
      // Keyboard path (BY-39): catchment has no per-cell marks to rove, so the
      // host itself is the focusable surface, exactly like the sparkline.
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      this.addEventListener("focusin", showTip);
      this.addEventListener("focusout", hideTip);
      this.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { area: this.getAttribute("area") } }));
        }
      });
    }
  }
define("contour-catchment", ContourCatchment);
class ContourCompassFull extends ContourBase {
    static get observed() { return ["label", "needle", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "empty", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, needle: { attribute: "needle" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-compass");
      // R24-47: role=img so screen readers announce the compass as a single
      // image with a label, not a collection of unlabeled text nodes.
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Compass");
      const label = this.getAttribute("label") || (this._remoteData && this._remoteData.label);
      wireStates(this);
      loadRemote(this, "needle");
      if (renderStates(this, "compass")) return;
      const needle = remoteData(this, "needle") || (this._remoteData && (this._remoteData.needle || this._remoteData.value));
      // R24-78: an empty compass shows only its empty state. The four cardinal
      if (!needle && !label) {
        renderEmpty(this, "compass");
        return;
      }
      // Cardinal directions.
      for (const dir of ["n", "s", "e", "w"]) {
        const cls = ".c-compass__label--" + dir;
        let l = this.querySelector(cls);
        if (!l) {
          l = document.createElement("span");
          l.className = "c-compass__label " + cls.slice(1);
          l.textContent = dir.toUpperCase();
          // The cardinals are the compass's input: each one is a button-like
          // target that sets the bearing (BY-22 `contour:bearing`).
          l.setAttribute("role", "button");
          l.setAttribute("tabindex", "0");
          this.appendChild(l);
        }
      }
      if (label && label.toLowerCase() !== "compass") {
        const l = this.ensure(".c-compass__label:not([class*='--'])", () => { const el = document.createElement("span"); el.className = "c-compass__label"; return el; });
        l.textContent = label;
      }
      if (needle) {
        const deg = Number(needle) || 0;
        const n = this.ensure("svg.c-compass__needle", () => {
          const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          el.setAttribute("class", "c-compass__needle");
          el.setAttribute("viewBox", "0 0 40 40");
          el.setAttribute("aria-hidden", "true");
          const pathN = document.createElementNS("http://www.w3.org/2000/svg", "path");
          pathN.setAttribute("class", "c-compass__needle--n");
          pathN.setAttribute("d", compassNeedle(20, 20, 16, deg));
          el.appendChild(pathN);
          const pathS = document.createElementNS("http://www.w3.org/2000/svg", "path");
          pathS.setAttribute("class", "c-compass__needle--s");
          pathS.setAttribute("d", compassNeedle(20, 20, 16, deg + 180));
          el.appendChild(pathS);
          return el;
        });
        const pathN = n.querySelector(".c-compass__needle--n");
        if (pathN) pathN.setAttribute("d", compassNeedle(20, 20, 16, deg));
        const pathS = n.querySelector(".c-compass__needle--s");
        if (pathS) pathS.setAttribute("d", compassNeedle(20, 20, 16, deg + 180));
      } else {
        const n = this.querySelector("svg.c-compass__needle, .c-compass__needle");
        if (n) n.remove();
      }
    }
    enhance() {
      if (this._wiredCompass) return;
      this._wiredCompass = true;
      // A cardinal is the compass's input: activate one to set the bearing and
      const DEGREES = { n: 0, e: 90, s: 180, w: 270 };
      const setBearing = (dir) => {
        const deg = DEGREES[dir];
        if (deg === undefined) return;
        const n = this.querySelector(".c-compass__needle");
        if (n) {
          const pathN = n.querySelector(".c-compass__needle--n");
          if (pathN) pathN.setAttribute("d", compassNeedle(20, 20, 16, deg));
          const pathS = n.querySelector(".c-compass__needle--s");
          if (pathS) pathS.setAttribute("d", compassNeedle(20, 20, 16, deg + 180));
        }
        this.dispatchEvent(new CustomEvent("contour:bearing", { bubbles: true, composed: true, detail: { direction: dir, degrees: deg } }));
      };
      this.addEventListener("click", (e) => {
        const label = e.target && e.target.closest ? e.target.closest(".c-compass__label--n, .c-compass__label--e, .c-compass__label--s, .c-compass__label--w") : null;
        if (!label || !this.contains(label)) return;
        const m = label.className.match(/c-compass__label--([nsew])/);
        if (m) setBearing(m[1]);
      });
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const label = e.target && e.target.closest ? e.target.closest(".c-compass__label--n, .c-compass__label--e, .c-compass__label--s, .c-compass__label--w") : null;
        if (!label || !this.contains(label)) return;
        e.preventDefault();
        const m = label.className.match(/c-compass__label--([nsew])/);
        if (m) setBearing(m[1]);
      });
    }
  }
define("contour-compass", ContourCompassFull);
class ContourLayerSwitch extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-layer-switch");
      // R31-90: a labelled list of layers, so AT announces the group and each
      // item's position rather than a bare run of buttons.
      if (!this.hasAttribute("role")) this.setAttribute("role", "list");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "layer-switch", "Layer switch"));
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "layer-switch")) return;
      const items = remoteData(this, "items");
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-layer-switch__item"));
      if (items && !authored.length) {
        Array.from(this.querySelectorAll(".c-layer-switch__item")).forEach((n) => n.remove());
        try {
          const parsed = JSON.parse(items);
          const capped = Array.isArray(parsed) ? parsed.slice(0, 50) : parsed;
          capped.forEach((it) => {
            const item = document.createElement("div");
            item.className = "c-layer-switch__item";
            item.setAttribute("role", "listitem");
            // R31-90: mint a stable layerId (id, else a name slug, else a
            // sequence) so the toggle event identifies the layer. The switch
            // previously emitted layerId:"" on every toggle.
            const itemName = typeof it === "string" ? it : (it.name || it.label || "");
            const baseId = (typeof it === "object" && it && it.id) ? String(it.id) : (itemName ? itemName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : "");
            this._layerSwitchSeq = (this._layerSwitchSeq || 0) + 1;
            item.dataset.layerId = baseId || ("layer-" + this._layerSwitchSeq);
            const sw = document.createElement("span");
            sw.className = "c-layer-switch__swatch";
            // R31-154: shape is the primary channel, colour the secondary. A
            // known shape draws with currentColor; the colour sets that color.
            const shape = (typeof it === "object" && it && it.shape) ? String(it.shape) : "";
            if (SHAPES.has(shape)) sw.classList.add("c-swatch--" + shape);
            if (it.color) { const safe = safeColor(it.color); if (safe) { if (SHAPES.has(shape)) sw.style.color = safe; else sw.style.background = safe; } }
            sw.setAttribute("aria-hidden", "true");
            item.appendChild(sw);
            const name = document.createElement("span");
            name.className = "c-layer-switch__name";
            name.textContent = typeof it === "string" ? it : (it.name || it.label || "");
            name.title = name.textContent;
            item.appendChild(name);
            if (it.count != null) {
              const c = document.createElement("span");
              c.className = "c-layer-switch__count";
              c.textContent = it.count;
              item.appendChild(c);
            }
             const toggle = document.createElement("button");
             toggle.className = "c-layer-switch__toggle";
             toggle.type = "button";
              toggle.setAttribute("aria-label", labelText(this, "toggle", "Toggle") + " " + (typeof it === "string" ? it : (it.name || it.label || labelText(this, "layer", "layer"))));
              // R24-45: honor items[].visible (default true).
              const visible = typeof it === "object" && it.visible === false ? false : true;
              toggle.setAttribute("aria-pressed", String(visible));
             setHTML(toggle, visible ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-check" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-minus" /></svg>');
            item.appendChild(toggle);
            this.appendChild(item);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!items && !authored.length) {
        Array.from(this.querySelectorAll(".c-layer-switch__item")).forEach((n) => n.remove());
        renderEmpty(this, "layer-switch");
      }
    }
    enhance() {
      if (this._wiredLayerSwitch) return;
      this._wiredLayerSwitch = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-layer-switch__toggle") : null;
        if (!btn || !this.contains(btn)) return;
        const item = btn.closest(".c-layer-switch__item");
        const name = item ? (item.querySelector(".c-layer-switch__name")?.textContent || "") : "";
        const layerId = item && item.dataset ? (item.dataset.layerId || "") : "";
        const now = btn.getAttribute("aria-pressed") !== "true";
        btn.setAttribute("aria-pressed", String(now));
        // R31-90: the toggle now carries a real layerId (minted in render). The
        // switch keeps its own contour:layer-toggle event; the layer panel emits
        // the equivalent contour:layer-visibility. Both are in the vocabulary.
        this.dispatchEvent(new CustomEvent("contour:layer-toggle", { bubbles: true, composed: true, detail: { layerId, name, visible: now } }));
      });
      this.addEventListener("keydown", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-layer-switch__toggle") : null;
        if (!btn || !this.contains(btn)) return;
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); btn.click(); }
      });
    }
  }
define("contour-layer-switch", ContourLayerSwitch);
// R31-128: basemap switcher. A row of style buttons; clicking one sets `value`
// and emits contour:map-style {style,name} (the contract the map-area drives).
class ContourBasemapSwitcher extends ContourBase {
    static get observed() { return ["items", "value", "label"]; }
    static get properties() { return { items: { attribute: "items" }, value: { attribute: "value" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-basemap-switcher");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "basemap", "Basemap"));
      let items = [];
      try { const p = JSON.parse(this.getAttribute("items") || "[]"); if (Array.isArray(p)) items = p; } catch (e) { /* empty */ }
      const value = this.getAttribute("value");
      Array.from(this.querySelectorAll(".c-basemap-switcher__item")).forEach((n) => n.remove());
      items.forEach((it) => {
        const name = typeof it === "string" ? it : (it.label || it.value || it);
        const val = typeof it === "string" ? it : (it.value || it.label || it);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "c-basemap-switcher__item c-btn c-btn--sm" + (value === val ? " is-active" : "");
        b.textContent = name;
        b.dataset.value = val;
        if (value === val) b.setAttribute("aria-pressed", "true");
        this.appendChild(b);
      });
    }
    enhance() {
      if (this._wiredBasemap) return;
      this._wiredBasemap = true;
      this.addEventListener("click", (e) => {
        const b = e.target && e.target.closest ? e.target.closest(".c-basemap-switcher__item") : null;
        if (!b || !this.contains(b)) return;
        const val = b.dataset.value;
        const name = (b.textContent || "").trim();
        this.setAttribute("value", val);
        this.dispatchEvent(new CustomEvent("contour:map-style", { bubbles: true, composed: true, detail: { style: val, name } }));
      });
    }
  }
  define("contour-basemap-switcher", ContourBasemapSwitcher);
class ContourMapSlot extends ContourBase {
    static get observed() { return ["attribution", "scale", "chrome"]; }
    static get properties() { return { attribution: { attribute: "attribution" }, scale: { attribute: "scale" }, chrome: { attribute: "chrome" } }; }
    render() {
      this.classList.add("c-map-slot");
      const chrome = this.getAttribute("chrome");
      if (chrome) {
        const c = this.ensure(".c-map-slot__chrome", () => { const el = document.createElement("div"); el.className = "c-map-slot__chrome"; return el; });
        c.textContent = chrome;
      } else {
        const c = this.querySelector(".c-map-slot__chrome");
        if (c) c.remove();
      }
      const attribution = this.getAttribute("attribution");
      if (attribution) {
        const a = this.ensure(".c-map-slot__attribution", () => { const el = document.createElement("div"); el.className = "c-map-slot__attribution"; return el; });
        a.textContent = attribution;
      } else {
        const a = this.querySelector(".c-map-slot__attribution");
        if (a) a.remove();
      }
      const scale = this.getAttribute("scale");
      if (scale) {
        const sc = this.ensure(".c-map-slot__scale", () => { const el = document.createElement("div"); el.className = "c-map-slot__scale"; return el; });
        sc.textContent = scale;
      } else {
        const sc = this.querySelector(".c-map-slot__scale");
        if (sc) sc.remove();
      }
    }
  }
  define("contour-map-slot", ContourMapSlot);
class ContourMapArea extends ContourBase {
    static get observed() { return ["attribution", "attribution-mark", "scale", "controls", "style", "style-name", "src", "fallback", "data-url-state"]; }
    static get properties() { return { attribution: { attribute: "attribution" }, "attribution-mark": { attribute: "attribution-mark" }, scale: { attribute: "scale" }, controls: { attribute: "controls" }, "style-name": { attribute: "style-name" }, fallback: { attribute: "fallback" }, "data-url-state": { attribute: "data-url-state" } }; }
    render() {
      this.classList.add("c-map-area");
      // R31-92: the engine container is styled through `.c-map-slot` (the seam
      // `.c-map-slot > [data-map]` fills). The map-area carries both classes so a
      // consumer's engine div gets the slot's sizing and chrome tokens.
      this.classList.add("c-map-slot");
      // R31-85: the style-switch contract. When a `style` is set (by a basemap
      // switcher or the author) and it changed, emit contour:map-style so the
      // engine swaps styles, then re-emit contour:map-ready once the new style
      // is applied. Without this path a switcher had no event to drive.
      const style = this.getAttribute("style");
      if (style && style !== this._lastMapStyle) {
        this._lastMapStyle = style;
        const name = this.getAttribute("style-name") || style;
        this.dispatchEvent(new CustomEvent("contour:map-style", { bubbles: true, composed: true, detail: { style, name } }));
        if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => this.dispatchEvent(new CustomEvent("contour:map-ready", { bubbles: true, composed: true })));
      }
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "map-area", "Map area"));
      // R37-042: the keyboard contract needs a focusable host (sibling pattern
      // at lines 95/1192). Consumers may override with their own tabindex.
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      const desc = this.ensure(".c-map-area__description", () => {
        const el = document.createElement("div");
        el.className = "c-map-area__description visually-hidden";
        el.id = contourId("map-area-desc");
        return el;
      });
      this.setAttribute("aria-describedby", desc.id);
      const attribution = this.getAttribute("attribution");
      // `attribution="engine"` means the engine draws its own credit (an
      // AttributionControl): the seam renders nothing, so the two never double.
      if (attribution && attribution !== "engine") {
        const a = this.ensure(".c-map-slot__attribution", () => { const el = document.createElement("div"); el.className = "c-map-slot__attribution"; return el; });
        a.textContent = attribution;
      } else {
        const a = this.querySelector(".c-map-slot__attribution");
        if (a) a.remove();
      }
      const mark = this.getAttribute("attribution-mark");
      if (mark) {
        const m = this.ensure(".c-map-slot__attribution-mark", () => { const el = document.createElement("span"); el.className = "c-map-slot__attribution-mark"; return el; });
        m.textContent = mark;
      } else {
        const m = this.querySelector(".c-map-slot__attribution-mark");
        if (m) m.remove();
      }
      const scale = this.getAttribute("scale");
      // `scale="engine"` defers to the engine's own ScaleControl (no doubling).
      if (scale && scale !== "engine") {
        const sc = this.ensure(".c-map-slot__scale", () => { const el = document.createElement("div"); el.className = "c-map-slot__scale"; return el; });
        sc.textContent = scale;
      } else {
        const sc = this.querySelector(".c-map-slot__scale");
        if (sc) sc.remove();
      }
      const controls = this.getAttribute("controls");
      if (controls) {
        try {
          const parsed = JSON.parse(controls);
          const wrap = this.ensure(".c-map-slot__controls", () => { const el = document.createElement("div"); el.className = "c-map-slot__controls"; return el; });
          setHTML(wrap, "");
          parsed.forEach((c) => {
            const btn = document.createElement("button");
            btn.className = "c-map-slot__control";
            btn.type = "button";
            // R31-83: a control is a string or `{label, action}`. `action` names
            // the engine method (zoomIn/zoomOut/…), so the click handler never
            // guesses from the visible text; `label` is the accessible name.
            const isObj = typeof c === "object" && c;
            const label = isObj ? (c.label || c.action || "") : String(c);
            // R31-146: a known action carries a glyph (icon+text); an unknown
            // action stays text-only so the control is never blank.
            const GLYPH = { zoomIn: "i-plus", zoomOut: "i-minus", zoomReset: "i-crosshair", zoom: "i-zoom", reset: "i-refresh", locate: "i-crosshair", recenter: "i-crosshair", fullscreen: "i-maximize" };
            const glyph = isObj && c.action ? GLYPH[String(c.action)] : null;
            if (glyph) setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + glyph + '" /></svg>');
            btn.appendChild(document.createTextNode((glyph ? " " : "") + label));
            if (isObj && c.action) btn.dataset.mapAction = String(c.action);
            if (isObj && c.label) btn.setAttribute("aria-label", String(c.label));
            wrap.appendChild(btn);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        const w = this.querySelector(".c-map-slot__controls");
        if (w) w.remove();
      }
      // R33-76: graceful degradation when no engine is available. The host sets
      // `fallback` (e.g. on the engine's `error` event or a failed dynamic
      // import) and clears it on `load`; the seam shows the note over the stage
      // so a missing MapLibre/Mapbox never leaves a silent blank panel.
      const fallback = this.getAttribute("fallback");
      if (fallback) {
        const f = this.ensure(".c-map-slot__fallback", () => { const el = document.createElement("div"); el.className = "c-map-slot__fallback"; el.setAttribute("role", "note"); return el; });
        f.textContent = fallback;
      } else {
        const f = this.querySelector(".c-map-slot__fallback");
        if (f) f.remove();
      }
    }
    enhance() {
      if (this._wiredMapArea) return;
      this._wiredMapArea = true;
      // Map-engine seam (BY3-I3): Contour never imports a map library. A
      // consumer creates the engine (MapLibre, Mapbox, deck.gl …) and hands it
      // over; the seam stores it, reports the viewport and drives the authored
      // chrome, and stays engine-agnostic throughout.
      this._map = null;
      this.getViewport = () => {
        const m = this._map;
        if (!m) return null;
        try {
          if (typeof m.getBounds === "function") {
            const b = m.getBounds();
            // A box that crosses the antimeridian arrives as west > east; the
            // unwrapped form keeps the span positive and names the case.
            return unwrapBounds({ west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() });
          }
          if (m.transform && typeof m.transform === "object") {
            return { zoom: m.transform.zoom, center: m.transform.center };
          }
        } catch (e) { /* engine API mismatch */ }
        return null;
      };
      // The viewport is announced on every moveend so a table, a filter or a
      // minimap can follow the engine without polling getViewport().
      this._emitViewport = () => {
        const vp = this.getViewport();
        this.dispatchEvent(new CustomEvent("contour:map-viewport", { bubbles: true, composed: true, detail: vp }));
        // R37-058: shareable state URL. Opt-in via data-url-state (param name,
        // default "map"): viewport as lng,lat,zoom plus the active style.
        // URL wins on load (restore in attachMap); writes use replaceState.
        const param = this.getAttribute("data-url-state");
        if (param !== null && vp) {
          try {
            const key = String(param).trim() || "map";
            const c = vp.center || {};
            // Bounds-form viewports (getBounds) carry no center/zoom: derive
            // the center from the box; zoom stays absent rather than invented.
            const lng = Number(c.lng !== undefined ? c.lng : (c[0] !== undefined ? c[0] : (vp.west + vp.east) / 2));
            const lat = Number(c.lat !== undefined ? c.lat : (c[1] !== undefined ? c[1] : (vp.south + vp.north) / 2));
            const zoom = Number(vp.zoom);
            if (Number.isFinite(lng) && Number.isFinite(lat)) {
              const patch = { [key]: `${lng.toFixed(5)},${lat.toFixed(5)}${Number.isFinite(zoom) ? "," + zoom.toFixed(2) : ""}` };
              const style = this.getAttribute("style");
              if (style) patch[key + "-style"] = style;
              writeUrlState(patch);
            }
          } catch (e) { /* no history API */ }
        }
      };
      // R31-78: detach the previous engine's listeners and observer before a new
      // engine overwrites `this._map`, so a swapped engine does not leave the old
      // one's moveend/idle handlers firing against a stale map.
      this._detachEngine = () => {
        const m = this._map;
        if (m && typeof m.off === "function") {
          try { m.off("moveend", this._emitViewport); } catch (e) { /* engine without events */ }
          try { m.off("idle", this._onMapIdle); } catch (e) { /* engine without events */ }
          try { m.off("load", this._onMapIdle); } catch (e) { /* engine without events */ }
        }
        if (this._mapRO) { try { this._mapRO.disconnect(); } catch (e) { /* ignore */ } this._mapRO = null; }
        // R34-05/R34-19: the chrome's own engine listeners (move/rotate) must be
        // removed too, and `_chromeMap` cleared, so a detach or engine swap does
        // not leave the old engine's handlers firing against a stale map.
        if (this._detachChrome) this._detachChrome();
        // R34-160: remove the WebGL context-loss listeners before the engine is
        // swapped, so a lost context on the old canvas cannot fire against a
        // detached host.
        if (this._detachContext) this._detachContext();
      };
      // R34-05/R34-19: every chrome attach listener has a matching detach here.
      this._detachChrome = () => {
        if (this._chromeOff) {
          for (const off of this._chromeOff) { try { off(); } catch (e) { /* engine without off */ } }
          this._chromeOff = [];
        }
        this._chromeMap = null;
      };
      // R31-77: readiness is announced once, after the first idle/load — not at
      // attach, when the engine may still be loading its style/tiles.
      this._onMapIdle = () => {
        if (this._mapReadySent) return;
        this._mapReadySent = true;
        this.dispatchEvent(new CustomEvent("contour:map-ready", { bubbles: true, composed: true }));
      };
      this.attachMap = (map) => {
        this._detachEngine();
        this._map = map || null;
        this._mapReadySent = false;
        // R37-089: capability negotiation. The engine declares booleans over
        // the contract keys (pitch/terrain/keyboardNav/featureState/threeD/
        // bearing) on the instance; undeclared means unsupported. Merged over
        // all-false defaults, exposed via getCapabilities() and the
        // data-capabilities attribute (space-separated true keys) for CSS.
        {
          const declared = (map && (map.__contourCapabilities || map.contourCapabilities)) || {};
          const caps = { pitch: false, terrain: false, keyboardNav: false, featureState: false, threeD: false, bearing: false };
          for (const k of Object.keys(caps)) if (typeof declared[k] === "boolean") caps[k] = declared[k];
          this._capabilities = caps;
          const on = Object.keys(caps).filter((k) => caps[k]);
          if (on.length) this.setAttribute("data-capabilities", on.join(" "));
          else this.removeAttribute("data-capabilities");
          // R37-042: advertise keyboard map-navigation contract when capability is declared.
          if (caps.keyboardNav) this.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown ArrowLeft ArrowRight + - 0");
          else this.removeAttribute("aria-keyshortcuts");
        }
        // R31-84: the `data-map` hook is the engine container the seam fills
        // (`.c-map-slot > [data-map]`). If it has zero size at attach time the
        // engine cannot render — usually a hidden tab or a display:none
        // ancestor — so say so once instead of failing silently.
        if (this._map) {
          const zeroSizeCheck = () => {
            if (!this.isConnected || this._map !== map) return;
            if (!this.clientWidth || !this.clientHeight) {
              this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: { src: this.getAttribute("src") || "", message: "Map container has zero size; the engine cannot render.", name: "map-zero-size", status: 0 } }));
            }
          };
          if (typeof requestAnimationFrame === "function") requestAnimationFrame(zeroSizeCheck);
          else zeroSizeCheck();
        }
        if (this._map && typeof this._map.on === "function") {
          try { this._map.on("moveend", this._emitViewport); } catch (e) { /* engine without events */ }
          try { this._map.on("idle", this._onMapIdle); } catch (e) { /* engine without events */ }
          try { this._map.on("load", this._onMapIdle); } catch (e) { /* engine without events */ }
        }
        // R31-80: drive the engine's own resize/invalidateSize when the host box
        // changes, so the canvas matches its container after a layout change.
        if (typeof ResizeObserver !== "undefined" && this._map) {
          try {
            // R31-82: coalesce to one resize per frame — a split/sidebar toggle
            // fires several observations in a row and each engine.resize() is a
            // full relayout.
            let resizeRaf = 0;
            this._mapRO = new ResizeObserver(() => {
              if (resizeRaf) return;
              resizeRaf = requestAnimationFrame(() => {
                resizeRaf = 0;
                const mm = this._map;
                if (!mm) return;
                try {
                  if (typeof mm.resize === "function") mm.resize();
                  else if (typeof mm.invalidateSize === "function") mm.invalidateSize();
                } catch (e) { /* engine without resize */ }
              });
            });
            this._mapRO.observe(this);
          } catch (e) { this._mapRO = null; }
        }
        this.dispatchEvent(new CustomEvent("contour:map-attach", { bubbles: true, composed: true, detail: { capabilities: { ...(this._capabilities || {}) } } }));
        // R37-058: restore shared viewport from the URL hash (URL wins over
        // the engine's initial view). jumpTo is instant — a shared link must
        // land on the view, not fly there.
        {
          const param = this.getAttribute("data-url-state");
          if (param !== null && this._map) {
            try {
              const key = String(param).trim() || "map";
              const st = readUrlState();
              const raw = st && st[key];
              if (raw) {
                const parts = String(raw).split(",").map(Number);
                if (parts.length >= 2 && parts.every(Number.isFinite)) {
                  const opts = { center: { lng: parts[0], lat: parts[1] } };
                  if (parts.length >= 3) opts.zoom = parts[2];
                  if (typeof this.jumpTo === "function") this.jumpTo(opts);
                  const style = st[key + "-style"];
                  if (style && style !== this.getAttribute("style")) {
                    // Drive the style swap through the same path render() uses
                    // (record + emit) without writing the observed attribute —
                    // writing `style` would re-enter render via the callback.
                    this._lastMapStyle = style;
                    const name = this.getAttribute("style-name") || style;
                    this.dispatchEvent(new CustomEvent("contour:map-style", { bubbles: true, composed: true, detail: { style, name } }));
                    if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => this.dispatchEvent(new CustomEvent("contour:map-ready", { bubbles: true, composed: true })));
                  }
                }
              }
            } catch (e) { /* no location */ }
          }
        }
        this._emitViewport();
        // R34-160: WebGL context-loss recovery. A lost context is recoverable —
        // the engine restores itself and keeps its viewport/data — so the seam
        // announces contour:error (map's own retry surface) on loss and
        // contour:map-ready on restore, rather than tearing the engine down.
        this._detachContext = () => {
          if (this._ctxOff) { for (const off of this._ctxOff) { try { off(); } catch (e) { /* ignore */ } } this._ctxOff = []; }
        };
        if (this._map) {
          let canvas = null;
          try { if (typeof this._map.getCanvas === "function") canvas = this._map.getCanvas(); } catch (e) { /* engine without getCanvas */ }
          if (!canvas && typeof this.querySelector === "function") canvas = this.querySelector("canvas");
          if (canvas && typeof canvas.addEventListener === "function") {
            this._ctxOff = [];
            const onLost = (ev) => {
              if (ev && typeof ev.preventDefault === "function") ev.preventDefault(); // allow the engine to restore
              this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: { src: this.getAttribute("src") || "", message: "WebGL context lost; the map cannot render.", name: "webgl-context-lost", status: 0 } }));
            };
            const onRestored = () => {
              this.dispatchEvent(new CustomEvent("contour:map-ready", { bubbles: true, composed: true }));
              this._emitViewport();
            };
            canvas.addEventListener("webglcontextlost", onLost);
            canvas.addEventListener("webglcontextrestored", onRestored);
            this._ctxOff.push(() => { try { canvas.removeEventListener("webglcontextlost", onLost); } catch (e) {} });
            this._ctxOff.push(() => { try { canvas.removeEventListener("webglcontextrestored", onRestored); } catch (e) {} });
          }
        }
        // An engine that is already loaded fires no idle/load; send ready now.
        if (this._map && typeof this._map.loaded === "function") {
          try { if (this._map.loaded()) this._onMapIdle(); } catch (e) { /* engine without loaded() */ }
        }
      };
      this.detachMap = () => {
        this._detachEngine();
        this._map = null;
        this._capabilities = null;
        this.removeAttribute("data-capabilities");
        this.removeAttribute("aria-keyshortcuts");
        if (this._descTimer) { clearTimeout(this._descTimer); this._descTimer = null; }
        this.dispatchEvent(new CustomEvent("contour:map-detach", { bubbles: true, composed: true }));
      };
      if (!this.hasOwnProperty("map")) {
        Object.defineProperty(this, "map", { get: () => this._map, set: (m) => this.attachMap(m) });
      } // R24-76: avoid redefine on reconnect.
      // Camera passthroughs. Both are no-ops when no engine is attached or the
      // engine lacks the method, so a consumer can call them unconditionally.
      this.fitBounds = (bounds, options) => {
        const m = this._map;
        if (!m || typeof m.fitBounds !== "function") return;
        // MapLibre/Mapbox accept both [w, s, e, n] and [[w, s], [e, n]], so the
        // GeoJSON bbox form a consumer already has passes straight through.
        try { m.fitBounds(bounds, options); } catch (e) { /* engine API mismatch */ }
      };
      this.flyTo = (options) => {
        const m = this._map;
        if (!m || typeof m.flyTo !== "function") return;
        try { m.flyTo(options); } catch (e) { /* engine API mismatch */ }
      };
      // R37-098: instant viewport set for synchronized decks (flyTo animates;
      // sync propagation must not lag or fight the leader's gesture).
      this.jumpTo = (options) => {
        const m = this._map;
        if (!m) return;
        try {
          if (typeof m.jumpTo === "function") m.jumpTo(options);
          else if (typeof m.flyTo === "function") m.flyTo({ ...options, duration: 0 });
        } catch (e) { /* engine API mismatch */ }
      };
      // R37-089: negotiated capabilities (all-false before attach / after detach).
      this.getCapabilities = () => ({ pitch: false, terrain: false, keyboardNav: false, featureState: false, threeD: false, bearing: false, ...(this._capabilities || {}) });
      // R37-105: fullscreen toggle (DOM API, not engine — no capability key).
      // Enter focuses the map; exit restores focus to the trigger control.
      this.toggleFullscreen = () => {
        try {
          if (document.fullscreenElement === this) {
            const p = document.exitFullscreen?.();
            if (p && p.catch) p.catch(() => {});
          } else if (typeof this.requestFullscreen === "function") {
            const p = this.requestFullscreen();
            if (p && p.catch) p.catch(() => {});
          }
        } catch (e) { /* fullscreen unsupported/blocked — chrome stays put */ }
      };
      if (this._fsWired) return;
      this._fsWired = true;
      this.listen(document, "fullscreenchange", () => {
        const active = document.fullscreenElement === this;
        // Another element entering/exiting fullscreen is not this map's event.
        if (!active && !this._fsActive) return;
        this._fsActive = active;
        try { this._map?.resize?.(); } catch (e) { /* engine without resize */ }
        this.dispatchEvent(new CustomEvent("contour:map-fullscreen", { bubbles: true, composed: true, detail: { fullscreen: active } }));
        if (active) { try { this.focus(); } catch (e) { /* ignore */ } }
        else if (this._fsTrigger && this.contains(this._fsTrigger)) { try { this._fsTrigger.focus(); } catch (e) { /* ignore */ } }
      });
      // R37-105: the fullscreen control is host chrome (DOM API), so it is
      // delegated here in enhance() — it works before/without an engine and
      // never falls through to the attachChrome zoom handler below.
      this.listen(this, "click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-map-slot__control") : null;
        if (!btn || !this.contains(btn) || btn.dataset.mapAction !== "fullscreen") return;
        this._fsTrigger = btn;
        this.toggleFullscreen();
      });
       // R37-042: keyboard map-navigation contract. Delegated on the host so it
       // works regardless of whether attachChrome is called. When the map container
       // (or host) is focused and capabilities.keyboardNav is not explicitly false,
       // Arrow keys pan, +/- zoom, 0 resets bearing/pitch. Ignore when typing in
       // inputs. Pan/zoom/reset emit contour:map-control for the consumer/engine
       // to apply (engine panBy/panTo/resetNorth not in the seam's surface;
       // zoomIn/zoomOut are used directly by chrome controls).
       this.addEventListener("keydown", (e) => {
         const caps = this.getCapabilities ? this.getCapabilities() : {};
         if (!caps.keyboardNav) return;
         // Ignore when the focused element is an input, textarea, select, or contentEditable.
         const active = document.activeElement;
         const isEditing = active && (active.closest("input, textarea, select") || active.isContentEditable || active.getAttribute("contenteditable") === "true");
         if (isEditing) return;
         // Only handle when the host or its map container is focused.
         if (!(this === document.activeElement || this.contains(document.activeElement))) return;
         const mm = this._map;
         let handled = false;
         if (e.key === "ArrowUp") {
           handled = true;
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "pan", value: { dx: 0, dy: -1 } } }));
         } else if (e.key === "ArrowDown") {
           handled = true;
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "pan", value: { dx: 0, dy: 1 } } }));
         } else if (e.key === "ArrowLeft") {
           handled = true;
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "pan", value: { dx: -1, dy: 0 } } }));
         } else if (e.key === "ArrowRight") {
           handled = true;
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "pan", value: { dx: 1, dy: 0 } } }));
         } else if (e.key === "+" || e.key === "=") {
           handled = true;
           if (mm && typeof mm.zoomIn === "function") { try { mm.zoomIn(); } catch (err) { /* engine without zoom */ } }
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "zoom", value: 1 } }));
         } else if (e.key === "-" || e.key === "_") {
           handled = true;
           if (mm && typeof mm.zoomOut === "function") { try { mm.zoomOut(); } catch (err) { /* engine without zoom */ } }
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "zoom", value: -1 } }));
         } else if (e.key === "0") {
           handled = true;
           this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "reset" } }));
         }
         if (handled) e.preventDefault();
       });
      // Chrome wiring (the documented recipe): attachMap(map) then
      // attachChrome(map) and the authored zoom buttons, readout and compass
      // drive the live engine. Engine-agnostic — it only uses the map-like
      // surface (zoomIn/zoomOut/getCenter/getZoom/getBearing/on). Layer
      // toggles stay event-driven (contour:layer-*), so the consumer applies
      // them; this does not reach into engine layers.
      this.attachChrome = (map) => {
        const m = map || this._map;
        if (!m || this._chromeMap === m) return;
        this._chromeMap = m;
        this._chromeOff = [];
        // Zoom controls are delegated on the host so a render() that rebuilds
        // the buttons (the `controls` attribute) cannot leave them unwired.
        if (!this._chromeDelegated) {
          this._chromeDelegated = true;
          // R31-88: the grip is a real control. A `cursor: grab` that cannot grab
          // is a lie; ArrowUp/ArrowDown on the focused grip reorders the layer and
          // emits contour:layer-reorder with the new position.
          this.addEventListener("keydown", (e) => {
            const handle = e.target && e.target.closest ? e.target.closest(".c-drag-handle--dots, .c-layer-panel__grip") : null;
            if (!handle || !this.contains(handle)) return;
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            const item = handle.closest(".c-layer-panel__item");
            if (!item) return;
            const parent = item.parentNode;
            const sib = e.key === "ArrowUp" ? item.previousElementSibling : item.nextElementSibling;
            if (!sib || !sib.classList || !sib.classList.contains("c-layer-panel__item")) return;
            e.preventDefault();
            if (e.key === "ArrowUp") parent.insertBefore(item, sib);
            else parent.insertBefore(sib, item);
            try { handle.focus(); } catch (err) { /* ignore */ }
            // R31-88: one detail shape for both pointer and keyboard reorder — the
            // full ordered id list, same as the drag path.
            const layerIds = Array.from(parent.querySelectorAll(":scope > .c-layer-panel__item")).map((el, i) => el.dataset.layerId || el.getAttribute("data-layer-id") || String(i));
            this.dispatchEvent(new CustomEvent("contour:layer-reorder", { bubbles: true, composed: true, detail: { layerIds } }));
          });
           this.addEventListener("click", (e) => {
            const btn = e.target && e.target.closest ? e.target.closest(".c-map-slot__control") : null;
            if (!btn || !this.contains(btn)) return;
            // R37-105: fullscreen is handled by the enhance()-level host
            // delegation (DOM API, no engine needed) — never fall through
            // to zoom here.
            if (btn.dataset.mapAction === "fullscreen") return;
            // R31-79: read the live engine, not the one captured at attach time,
            // so a swapped engine (attachMap) is driven by the chrome.
            const mm = this._map;
            if (!mm) return;
            // R31-83: an explicit `data-map-action` wins; fall back to the text
            // heuristic only for a plain string control.
            const action = btn.dataset.mapAction;
            const label = (btn.getAttribute("aria-label") || btn.textContent || "").toLowerCase();
            const out = action ? /out|minus|zoomout/i.test(action) : (/out|minus|−|-/.test(label) && !/in\b/.test(label));
            try { out ? mm.zoomOut() : mm.zoomIn(); } catch (err) { /* engine without zoom */ }
          });
        }
        const readout = this.querySelector(".c-readout");
        if (readout && typeof m.getCenter === "function") {
          const coord = readout.querySelector(".c-readout__value--coord");
          const zoom = readout.querySelector(".c-readout__row:nth-child(2) .c-readout__value");
          const write = () => {
            const mm = this._map || m; // R31-79: live engine.
            if (typeof mm.getCenter !== "function") return;
            const c = mm.getCenter();
            if (coord && c) coord.textContent = `${c.lng.toFixed(6)}, ${c.lat.toFixed(6)}`;
            if (zoom && typeof mm.getZoom === "function") zoom.textContent = mm.getZoom().toFixed(1);
          };
          try { m.on("move", write); this._chromeOff.push(() => { try { m.off("move", write); } catch (e) {} }); } catch (e) { /* engine without events */ }
          write();
        }
        const needle = this.querySelector(".c-compass__needle");
        if (needle && typeof m.getBearing === "function") {
          const n = needle.querySelector(".c-compass__needle--n");
          const s = needle.querySelector(".c-compass__needle--s");
          const compass = needle.closest("contour-compass");
          const pt = (deg) => { const r = (deg * Math.PI) / 180; return [20 + 16 * Math.sin(r), 20 - 16 * Math.cos(r)]; };
          const draw = () => {
            const mm = this._map || m; // R31-79: live engine.
            if (typeof mm.getBearing !== "function") return;
            const deg = -mm.getBearing();
            const [nx, ny] = pt(deg), [sx, sy] = pt(deg + 180);
            if (n) n.setAttribute("d", `M ${nx} ${ny} L 20 20 Z`);
            if (s) s.setAttribute("d", `M ${sx} ${sy} L 20 20 Z`);
            // R31-81: the needle is decorative (aria-hidden); the compass's own
            // accessible name carries the bearing so a rotation is announced.
            if (compass) {
              const cur = compass.getAttribute("aria-label") || "";
              if (!cur || /^compass\b/i.test(cur)) {
                const bearing = Math.round(((deg % 360) + 360) % 360);
                compass.setAttribute("aria-label", `Compass, bearing ${bearing} degrees`);
              }
            }
          };
          try { m.on("rotate", draw); this._chromeOff.push(() => { try { m.off("rotate", draw); } catch (e) {} }); } catch (e) { /* engine without events */ }
          draw();
        }
      };
        this.addEventListener("click", (e) => {
          const btn = e.target && e.target.closest ? e.target.closest(".c-map-slot__control") : null;
          if (!btn || !this.contains(btn)) return;
          this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: btn.textContent } }));
        });
        // R37-028: elevation-to-map crosshair. A contour-elevation sharing the
        // page dispatches contour:elevation-select {distance, elevation, lat,
        // lng} while its profile is scrubbed. The seam has no marker API pattern
        // (grep: none in map.mjs), so it reports the interpolated coordinate as
        // contour:elevation-marker for the consumer/engine to render; an engine
        // that does expose setMarker/marker can handle the event instead.
        // Listen on the document, not the host: the profile is typically a
        // sibling (docked beside the map), so the event never passes through
        // this element. AbortController-backed via listen() — disconnect
        // removes it. The lat/lng guard below ignores unrelated selects.
        this.listen(this.ownerDocument || document, "contour:elevation-select", (e) => {
          const d = e && e.detail ? e.detail : {};
          if (d.lat == null || d.lng == null) return;
          this.dispatchEvent(new CustomEvent("contour:elevation-marker", { bubbles: true, composed: true, detail: { lat: d.lat, lng: d.lng } }));
        });
        // R37-041: auto screen-reader map description. A throttled (300 ms)
        // live-region description of the viewport, plus visible layers authored
        // in this host, is announced through the description node referenced by
        // aria-describedby on the map container.
        this._descTimer = null;
        this._scheduleDescription = () => {
          if (this._descTimer) { clearTimeout(this._descTimer); }
          this._descTimer = setTimeout(() => {
            this._descTimer = null;
            this._updateDescription();
          }, 300);
        };
        this.listen(this, "contour:map-viewport", this._scheduleDescription);
        this._updateDescription = () => {
          const desc = this.querySelector(".c-map-area__description");
          if (!desc) return;
          const vp = this.getViewport();
          let text = "";
          if (vp) {
            const c = vp.center;
            const lat = c != null ? (c.lat != null ? c.lat : c.latitude) : null;
            const lng = c != null ? (c.lng != null ? c.lng : c.longitude) : null;
            const zoom = vp.zoom != null ? vp.zoom : (vp.z != null ? vp.z : null);
            if (lat != null && lng != null && zoom != null) {
              text = labelText(this, "map-description", "Map centred {lat}, {lng} at zoom {zoom}.")
                .replace("{lat}", String(lat)).replace("{lng}", String(lng)).replace("{zoom}", String(zoom));
            }
          }
          const names = [];
          this.querySelectorAll(".c-layer-panel__item").forEach((item) => {
            const tg = item.querySelector(".c-layer-panel__toggle");
            if (tg && tg.getAttribute("aria-disabled") === "true") return;
            if (item.classList.contains("is-out-of-range")) return;
            const nm = item.querySelector(".c-layer-panel__name");
            if (nm) { const n = (nm.textContent || "").trim(); if (n) names.push(n); }
          });
          if (names.length) {
            text = text ? text + " " : "";
            text += labelText(this, "map-layers", "Visible layers: {names}.").replace("{names}", names.join(", "));
          }
          desc.textContent = text;
        };
        this._updateDescription();
        onDispose(this, () => { if (this._descTimer) { clearTimeout(this._descTimer); this._descTimer = null; } });
      }
    }
  define("contour-map-area", ContourMapArea);
class ContourMapPanel extends ContourBase {
    static get observed() { return ["title", "data-snap"]; }
    static get properties() { return { title: { attribute: "title" } }; }
     render() {
      this.classList.add("c-map-panel");
      // Snap handle (narrow-viewport bottom-sheet): rendered only when data-snap is present or viewport is narrow via CSS; JS owns cycling peek<->full.
      if (this.hasAttribute("data-snap")) {
        const handle = this.ensure(".c-map-panel__handle", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-map-panel__handle"; b.setAttribute("aria-label", "Toggle panel size"); return b; });
        if (handle.parentNode !== this) this.prepend(handle);
      }
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      const title = this.getAttribute("title");
      // The accessible name follows the title only while it is the one we
      if (title) {
        const prev = this._mapPanelTitle;
        if (!this.hasAttribute("aria-label") || (prev && this.getAttribute("aria-label") === prev)) {
          this.setAttribute("aria-label", title);
        }
        this._mapPanelTitle = title;
      } else if (this._mapPanelTitle && this.getAttribute("aria-label") === this._mapPanelTitle) {
        this.removeAttribute("aria-label");
        this._mapPanelTitle = null;
      }
    }
    _cycleSnap() {
      const cur = this.getAttribute("data-snap");
      const next = cur === "full" ? "peek" : "full";
      this.setAttribute("data-snap", next);
      this.dispatchEvent(new CustomEvent("contour:map-snap", { bubbles: true, composed: true, detail: { snap: next } }));
    }
    enhance() {
      if (this._wiredMapPanel) return;
      this._wiredMapPanel = true;
      this.addEventListener("click", (e) => {
        const h = e.target && e.target.closest ? e.target.closest(".c-map-panel__handle") : null;
        if (h && this.contains(h)) this._cycleSnap();
      });
      this.addEventListener("keydown", (e) => {
        const h = e.target && e.target.closest ? e.target.closest(".c-map-panel__handle") : null;
        if (!h || !this.contains(h)) return;
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); this._cycleSnap(); }
      });
      let dragY = null;
      this.addEventListener("pointerdown", (e) => {
        const h = e.target && e.target.closest ? e.target.closest(".c-map-panel__handle") : null;
        if (!h || !this.contains(h)) return;
        dragY = e.clientY;
      });
      this.addEventListener("pointerup", (e) => {
        if (dragY === null) return;
        const dy = e.clientY - dragY; dragY = null;
        if (Math.abs(dy) > 24) this._cycleSnap();
      });
    }
  }
  define("contour-map-panel", ContourMapPanel);
class ContourMapFooter extends ContourBase {
    static get observed() { return ["brand", "dropped"]; }
    static get properties() { return { brand: { attribute: "brand" }, dropped: { attribute: "dropped", type: Number } }; }
     render() {
       this.classList.add("c-map-footer");
       if (!this.hasAttribute("role")) this.setAttribute("role", "contentinfo");
       // R36-050: the footer is a horizontal scroller (overflow-x: auto) whose
       // cells may contain no focusable descendants, so the scroller itself
       // must be named and keyboard-focusable or its facts are unreachable
       // by keyboard at narrow widths.
       if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "map-footer", "Map footer"));
       if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
       const brand = this.getAttribute("brand");
       // The footer's own rule is `.c-map-footer > *`, which reaches any direct
       // child, so the brand is a plain span: visible, and inventing no name.
       if (brand) {
         const b = this.ensure(".c-map-footer__brand", () => { const el = document.createElement("span"); el.className = "c-map-footer__brand"; return el; });
         b.textContent = brand;
       } else {
         const b = this.querySelector(".c-map-footer__brand");
         if (b) b.remove();
       }
       // R37-043: dropped-label transparency chip. Shows when labels are hidden
       // due to collision at the current zoom. Suppressed under prefers-reduced-data.
       const dropped = Number(this.getAttribute("dropped"));
       const showChip = Number.isFinite(dropped) && dropped > 0;
       const prefersReducedData = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-data: reduce)").matches;
       const chipEl = this.querySelector(".c-map-footer__chip");
       if (showChip && !prefersReducedData) {
         if (!chipEl) {
           const chip = document.createElement("span");
           chip.className = "c-map-footer__chip";
           chip.setAttribute("aria-live", "off");
           this.appendChild(chip);
         }
         const chip = this.querySelector(".c-map-footer__chip");
         chip.textContent = `${dropped} label${dropped === 1 ? "" : "s"} hidden at this zoom — zoom in or toggle density`;
       } else if (chipEl) {
         chipEl.remove();
       }
     }
   }
  define("contour-map-footer", ContourMapFooter);
class ContourScaleBar extends ContourBase {
    static get observed() { return ["label", "value", "distance", "resolution", "latitude", "zoom", "units", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, value: { attribute: "value" }, distance: { attribute: "distance" }, resolution: { attribute: "resolution" }, latitude: { attribute: "latitude" }, zoom: { attribute: "zoom" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-scale-bar");
      // R24-49: role=group + aria-label so screen readers announce the scale;
      // a group (not img) because the units toggle is an interactive child.
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "map-scale", "Map scale"));
      wireStates(this);
      loadRemote(this, ["label", "value"]);
      if (renderStates(this, "scale-bar")) return;
      let value = remoteData(this, "value") || (this._remoteData && this._remoteData.value);
      // BY-23: derive the bar width from map resolution + latitude when the
      const resolution = parseFloat(this.getAttribute("resolution"));
      // R24-49: use mercatorResolution when latitude + zoom are provided.
      const lat = parseFloat(this.getAttribute("latitude"));
      const zoom = parseFloat(this.getAttribute("zoom"));
      let effectiveResolution = resolution;
      if (!Number.isFinite(effectiveResolution) && Number.isFinite(lat) && Number.isFinite(zoom)) {
        effectiveResolution = mercatorResolution(lat, zoom);
      }
      let derivedLabel = null;
      if (Number.isFinite(effectiveResolution) && effectiveResolution > 0) {
        const distance = parseFloat(this.getAttribute("distance")) || 1000;
        value = String(Math.round(distance / effectiveResolution));
        if (!this.getAttribute("label") && !remoteData(this, "label")) {
          const units = this.getAttribute("units") || "metric";
          if (units === "imperial") {
            derivedLabel = distance >= 1609.34 ? (distance / 1609.34).toFixed(1) + " mi" : Math.round(distance * 3.28084) + " ft";
          } else {
            derivedLabel = distance >= 1000 ? (distance / 1000) + " km" : distance + " m";
          }
        }
      }
      const label = derivedLabel || remoteData(this, "label") || (this._remoteData && this._remoteData.label);
      if (label) {
        const l = this.ensure(".c-scale-bar__label", () => { const el = document.createElement("span"); el.className = "c-scale-bar__label"; return el; });
        l.textContent = label;
        l.title = label;
      } else {
        const l = this.querySelector(".c-scale-bar__label");
        if (l) l.remove();
      }
      // R24-49: metric/imperial unit toggle.
      const unitBtn = this.ensure(".c-scale-bar__units", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-scale-bar__units"; return b; });
      const units = this.getAttribute("units") || "metric";
      unitBtn.textContent = units === "imperial" ? "mi" : "km";
      unitBtn.onclick = () => { this.setAttribute("units", (this.getAttribute("units") || "metric") === "imperial" ? "metric" : "imperial"); };
      if (!value) {
        renderEmpty(this, "scale-bar");
        return;
      }
      const line = this.ensure(".c-scale-bar__line", () => { const el = document.createElement("span"); el.className = "c-scale-bar__line"; return el; });
        // CSS lengths need a unit; a bare number would be dropped as an invalid
        // property value and the bar would render at zero width.
        line.style.inlineSize = /^\d+(\.\d+)?$/.test(String(value)) ? value + "px" : value;
        const ticks = scaleBarTicks(parseFloat(value) || 0, 4);
        const max = ticks[ticks.length - 1] || 1;
        Array.from(line.querySelectorAll(".c-scale-bar__tick")).forEach((t) => t.remove());
        ticks.forEach((tv) => {
          const tick = document.createElement("span");
          tick.className = "c-scale-bar__tick";
          // Logical (BY-48): insetInlineStart mirrors the bar in RTL instead of
          // pinning the tick to the physical left edge.
          tick.style.insetInlineStart = ((tv / max) * 100) + "%";
          line.appendChild(tick);
        });
    }
  }
define("contour-scale-bar", ContourScaleBar);

class ContourSplitMap extends ContourBase {
    // R24-77: split-map is a static two-pane layout primitive, not an interactive
    static get observed() { return []; }
    render() {
      this.classList.add("c-split-map");
      const left = this.ensure(".c-split-map__pane--left", () => {
        const e = document.createElement("div");
        e.className = "c-split-map__pane c-split-map__pane--left";
        e.setAttribute("part", "pane-left");
        return e;
      });
      const right = this.ensure(".c-split-map__pane--right", () => {
        const e = document.createElement("div");
        e.className = "c-split-map__pane c-split-map__pane--right";
        e.setAttribute("part", "pane-right");
        return e;
      });
      // Authored slot="left"/"right" children project into panes (real element, not placeholder).
      Array.from(this.querySelectorAll(':scope > [slot="left"]')).forEach((n) => { if (n.parentNode !== left) left.appendChild(n); });
      Array.from(this.querySelectorAll(':scope > [slot="right"]')).forEach((n) => { if (n.parentNode !== right) right.appendChild(n); });
      if (left.parentNode !== this) this.appendChild(left);
      if (right.parentNode !== this) this.appendChild(right);
    }
  }
  define("contour-split-map", ContourSplitMap);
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
