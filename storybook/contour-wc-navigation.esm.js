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
 * Navigation family barrel — the navigation-surface web components, split into
 * semantic fragments. Importing this module registers every navigation
 * component (the fragments are side-effectful: each defines its own custom
 * elements). The build concatenates the fragments for the IIFE/ESM bundles;
 * this barrel keeps `contour-ds/wc/navigation.mjs` working for consumers who
 * import the family by name.
 */






class ContourMenu extends ContourBase {
    static get observed() { return ["items", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-menu");
      if (!this.hasAttribute("role")) this.setAttribute("role", "menu");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "menu")) return;
      const items = remoteData(this, "items");
      // Slot composition wins over JSON attribute: authored items used as-is; JSON fills gaps only.
      const authoredItems = Array.from(this.querySelectorAll("li[role='menuitem'], li.c-menu__item, [role='menuitem']"));
      const authoredUl = this.querySelector("ul.c-menu");
      if (authoredItems.length) {
        // Ensure authored items are inside a ul.c-menu wrapper.
        if (!authoredUl) {
          const ul = document.createElement("ul");
          ul.className = "c-menu";
          ul.setAttribute("role", "menu");
          // Re-parent authored items into the wrapper, preserving order.
          for (const item of authoredItems) {
            if (item.parentElement === this) ul.appendChild(item);
          }
          this.appendChild(ul);
        } else {
          // Ensure classes/roles on authored items inside existing wrapper.
          for (const item of authoredItems) {
            if (!item.classList.contains("c-menu__item")) item.classList.add("c-menu__item");
            if (!item.getAttribute("role")) item.setAttribute("role", "menuitem");
            if (!item.hasAttribute("tabindex")) item.setAttribute("tabindex", "-1");
          }
        }
        // Set first enabled item to tabindex 0 for roving focus.
        const first = authoredItems.find((it) => it.getAttribute("aria-disabled") !== "true");
        if (first) first.setAttribute("tabindex", "0");
        this.classList.remove("c-menu");
        if (authoredUl) authoredUl.classList.add("c-menu");
        return;
      }
      if (authoredUl) {
        // Authored ul.c-menu exists but no items yet: keep it, don't generate.
        return;
      }
      if (items) {
         try {
           const parsed = JSON.parse(items);
           const ul = this.ensure("ul.c-menu", () => { const el = document.createElement("ul"); el.className = "c-menu"; el.setAttribute("role", "menu"); return el; });
           ul.innerHTML = "";
           ul.setAttribute("role", "menu");
           parsed.forEach((item) => {
             if (item === "---" || item === "separator") {
               const li = document.createElement("li");
               li.className = "c-menu__separator";
               li.setAttribute("role", "separator");
               ul.appendChild(li);
             } else if (typeof item === "string") {
               const li = document.createElement("li");
               li.className = "c-menu__item";
               li.setAttribute("role", "menuitem");
               li.textContent = item;
               ul.appendChild(li);
             } else if (item.group) {
               const li = document.createElement("li");
               li.className = "c-menu__group";
               li.setAttribute("role", "group");
               if (item.group) li.setAttribute("aria-label", String(item.group));
               const hdr = document.createElement("div");
               hdr.className = "c-menu__group-label";
               hdr.textContent = String(item.group);
               li.appendChild(hdr);
               if (Array.isArray(item.items)) {
                 const sub = document.createElement("ul");
                 sub.className = "c-menu";
                 sub.setAttribute("role", "menu");
                 item.items.forEach((subItem) => {
                   const sli = document.createElement("li");
                   sli.className = "c-menu__item" + (subItem.danger ? " c-menu__item--danger" : "") + (subItem.disabled ? " c-menu__item--disabled" : "");
                   sli.setAttribute("role", "menuitem");
                   if (subItem.disabled) sli.setAttribute("aria-disabled", "true");
                   if (subItem.label || subItem.title) {
                     const lbl = document.createElement("span");
                     lbl.className = "c-menu__label";
                     lbl.textContent = subItem.label || subItem.title || "";
                     sli.appendChild(lbl);
                   }
                   sub.appendChild(sli);
                 });
                 li.appendChild(sub);
               }
               ul.appendChild(li);
             } else {
               const li = document.createElement("li");
               li.className = "c-menu__item" + (item.danger ? " c-menu__item--danger" : "") + (item.disabled ? " c-menu__item--disabled" : "");
               // A checkbox/radio item carries its state, not just a label.
               const role = item.type === "checkbox" ? "menuitemcheckbox" : item.type === "radio" ? "menuitemradio" : "menuitem";
               li.setAttribute("role", role);
               if (item.type === "checkbox" || item.type === "radio") li.setAttribute("aria-checked", String(!!item.checked));
               if (item.disabled) li.setAttribute("aria-disabled", "true");
               if (item.items && Array.isArray(item.items)) {
                 li.setAttribute("aria-haspopup", "menu");
                 li.setAttribute("aria-expanded", "false");
               }
               if (item.label || item.title) {
                 const lbl = document.createElement("span");
                 lbl.className = "c-menu__label";
                 lbl.textContent = item.label || item.title || "";
                 li.appendChild(lbl);
               }
               if (item.shortcut) {
                 const sc = document.createElement("span");
                 sc.className = "c-menu__shortcut";
                 sc.textContent = item.shortcut;
                 li.appendChild(sc);
               }
               // Build nested submenu for haspopup: without it the item advertises a menu that opens onto nothing.
               if (item.items && Array.isArray(item.items)) {
                 const sub = document.createElement("ul");
                 sub.className = "c-menu";
                 sub.setAttribute("role", "menu");
                 item.items.forEach((subItem) => {
                   const sli = document.createElement("li");
                   sli.className = "c-menu__item" + (subItem.danger ? " c-menu__item--danger" : "") + (subItem.disabled ? " c-menu__item--disabled" : "");
                   sli.setAttribute("role", "menuitem");
                   if (subItem.disabled) sli.setAttribute("aria-disabled", "true");
                   if (subItem.label || subItem.title) {
                     const sl = document.createElement("span");
                     sl.className = "c-menu__label";
                     sl.textContent = subItem.label || subItem.title || "";
                     sli.appendChild(sl);
                   }
                   sub.appendChild(sli);
                 });
                 li.appendChild(sub);
               }
               ul.appendChild(li);
             }
           });
           if (ul.parentNode !== this) this.appendChild(ul);
           this.classList.remove("c-menu");
           ul.classList.add("c-menu");
         } catch (e) { warnBadJson(this, "attribute", e); }
       } else {
         renderEmpty(this, "menu");
       }
    }
    enhance() {
      wireMenu(this);
    }
  }
define("contour-menu", ContourMenu);
class ContourTabs extends ContourBase {
    static get observed() { return ["tabs", "items", "active", "autoplay", "pause", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "orientation", "closable", "cache-key", "no-cache", "data-url-state"]; }
    static get properties() { return { tabs: { attribute: "tabs" }, active: { attribute: "active" }, autoplay: { attribute: "autoplay", type: Number }, pause: { attribute: "pause", type: Boolean }, src: { attribute: "src" }, orientation: { attribute: "orientation" }, closable: { attribute: "closable", type: Boolean } }; }
    // R34-98: reveal the selected tab inside the horizontal scroller (native
    // scroll, `scrollIntoView` with block:"nearest" so the page never moves),
    // and restore focus to it when a tab was focused before the rebuild — the
    // base class rebuilds the list, which would otherwise drop focus to <body>.
    _revealSelectedTab(focusedIdx) {
      const list = this.querySelector(".c-tabs__list");
      if (!list) return;
      const sel = list.querySelector('[role="tab"][aria-selected="true"]') || list.querySelector('[role="tab"]');
      if (!sel) return;
      try { sel.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (_) { /* jsdom */ }
      if (focusedIdx >= 0) {
        try { sel.focus({ preventScroll: true }); } catch (_) { try { sel.focus(); } catch (__) { /* ignore */ } }
      }
    }
    render() {
      this.classList.add("c-tabs");
      wireStates(this);
      loadRemote(this, "tabs");
      if (renderStates(this, "tabs")) return;
      // Capture a focused tab before any rebuild so it can be restored after.
      const _active = document.activeElement;
      const _focusedTabIdx = _active && _active.getAttribute && _active.getAttribute("role") === "tab" && this.contains(_active)
        ? Array.from(this.querySelectorAll("[role='tab']")).indexOf(_active)
        : -1;
      // `items` is the attribute the guide's counterpart markup uses (same name CSS block reads); `tabs` is legacy. Accept both so documented markup works.
      const tabs = remoteData(this, "tabs") || remoteData(this, "items") || this.getAttribute("tabs") || this.getAttribute("items");
      // Slot composition wins over JSON attribute (same as ContourMenu): authored tabs/panels used as-is; JSON fills gaps only.
      const authoredTabs = Array.from(this.querySelectorAll("[role='tab']"));
      const authoredList = this.querySelector(".c-tabs__list");
      const authoredPanels = Array.from(this.querySelectorAll(".c-tabs__panel"));

      if (authoredTabs.length) {
        // Ensure authored tabs are inside a .c-tabs__list wrapper.
        if (!authoredList) {
          const list = document.createElement("div");
          list.className = "c-tabs__list";
          list.setAttribute("role", "tablist");
          const orientation = this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
          list.setAttribute("aria-orientation", orientation);
          if (orientation === "vertical") this.classList.add("c-tabs--vertical"); else this.classList.remove("c-tabs--vertical");
          for (const tab of authoredTabs) {
            if (tab.parentElement === this) list.appendChild(tab);
          }
          this.prepend(list);
        }
        // Normalise attributes on authored tabs and link panels.
        const orientation = this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
        if (authoredList) authoredList.setAttribute("aria-orientation", orientation);
        if (orientation === "vertical") this.classList.add("c-tabs--vertical"); else this.classList.remove("c-tabs--vertical");

        const authoredIndexRaw = authoredTabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
        // U-31: a controlled `active` (index, tab id or label) owns the selected
        // tab for authored content, so the host no longer sets aria-selected /
        // tabindex / panel.hidden itself.
        const activeAttr = this.getAttribute("active");
        let authoredIndex = -1;
        if (activeAttr != null) {
          const asNum = parseInt(activeAttr, 10);
          authoredIndex = Number.isFinite(asNum) ? asNum : authoredTabs.findIndex((t) => t.id === activeAttr || t.textContent.trim() === activeAttr);
        }
        if (authoredIndex < 0) authoredIndex = authoredIndexRaw;
        authoredTabs.forEach((tab, i) => {
          if (!tab.classList.contains("c-tabs__tab")) tab.classList.add("c-tabs__tab");
          if (!tab.getAttribute("role")) tab.setAttribute("role", "tab");
          let panelId = tab.getAttribute("aria-controls");
          if (!panelId) {
            // Only generate a panel if there's authored content to pair with. Empty generated panel is worse — screen reader announces "blank".
            const authoredPanel = authoredPanels[i];
            if (authoredPanel) {
              panelId = authoredPanel.id || contourId("c-tabs-panel");
              authoredPanel.id = panelId;
              tab.setAttribute("aria-controls", panelId);
            }
          } else {
            // Tab has aria-controls: ensure the panel exists and is linked.
            let panel = authoredPanels.find((p) => p.id === panelId);
            if (!panel) {
              panel = document.createElement("div");
              panel.className = "c-tabs__panel";
              panel.dataset.generated = "true";
              panel.id = panelId;
              panel.setAttribute("role", "tabpanel");
              this.appendChild(panel);
            }
          }
          const selected = authoredIndex >= 0 ? i === authoredIndex : i === 0;
          tab.setAttribute("aria-selected", String(selected));
          tab.tabIndex = selected ? 0 : -1;
          const ctrl = tab.getAttribute("aria-controls");
          const panel = ctrl ? document.getElementById(ctrl) : null;
          if (panel) panel.hidden = !selected;
        });
        this._revealSelectedTab(_focusedTabIdx);
        return;
      }

      if (tabs && !authoredTabs.length) {
         try {
           const parsed = JSON.parse(tabs);
            const list = this.ensure(".c-tabs__list", () => { const el = document.createElement("div"); el.className = "c-tabs__list"; el.setAttribute("role", "tablist"); return el; });
            list.setAttribute("role", "tablist");
            const orientation = this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
            list.setAttribute("aria-orientation", orientation);
            if (orientation === "vertical") this.classList.add("c-tabs--vertical"); else this.classList.remove("c-tabs--vertical");
             // Preserve the selected tab across rebuilds (G-31): read the
             // pre-drop selection before clearing, then re-apply it.
             const _prevTabs = Array.from(list.querySelectorAll("[role='tab']"));
             const _prevSel = _prevTabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
             // U-31: controlled `active` overrides the previous selection.
             const _activeAttr = this.getAttribute("active");
             const _activeNum = _activeAttr != null ? parseInt(_activeAttr, 10) : NaN;
             const _keepIdx = Number.isFinite(_activeNum)
               ? Math.max(0, Math.min(_activeNum, parsed.length - 1))
               : (_prevSel >= 0 ? _prevSel : 0);
             list.innerHTML = "";
             // Remove any previously generated panels so re-render doesn't stack.
             Array.from(this.querySelectorAll(".c-tabs__panel")).forEach((n) => n.remove());
             parsed.forEach((t, i) => {
               const label = typeof t === "string" ? t : (t.label || t.title || "");
               const panelId = contourId("c-tabs-panel");
               // A tab is not a <button> when closable: HTML forbids interactive content inside a button, so close control would be invalid markup and unreachable.
               const btn = document.createElement(this.hasAttribute("closable") ? "div" : "button");
               btn.className = "c-tabs__tab";
               if (btn.tagName === "BUTTON") btn.type = "button";
               btn.setAttribute("role", "tab");
               btn.setAttribute("aria-selected", String(i === _keepIdx));
               btn.setAttribute("aria-controls", panelId);
               btn.tabIndex = i === _keepIdx ? 0 : -1;
              const tabLabel = document.createElement("span");
              tabLabel.textContent = label;
              btn.textContent = "";
              btn.appendChild(tabLabel);
               let closeBtn = null;
               if (this.hasAttribute("closable")) {
                 closeBtn = document.createElement("button");
                 closeBtn.type = "button";
                 closeBtn.className = "c-tabs__close";
                closeBtn.setAttribute("aria-label", labelText(this, "close", "Close") + " " + label);
                closeBtn.textContent = "×";
                closeBtn.addEventListener("click", (e) => {
                  e.stopPropagation();
                  const idx = Array.from(list.querySelectorAll("[role='tab']")).indexOf(btn);
                  // remove tab + panel
                  const ctrl = btn.getAttribute("aria-controls");
                  const panel = ctrl ? document.getElementById(ctrl) : null;
                  btn.remove();
                  if (panel) panel.remove();
                  this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true, detail: { index: idx, label } }));
                  // activate first remaining tab
                  const remaining = list.querySelectorAll("[role='tab']");
                  if (remaining.length) remaining[0].click();
                });
                btn.appendChild(closeBtn);
               }
               // R34-11: the close is a SIBLING of the tab inside a wrapper, not
               // nested in it — a tab (role=tab) must not contain another control.
               if (closeBtn) {
                 const item = document.createElement("div");
                 item.className = "c-tabs__item";
                 item.appendChild(btn);
                 item.appendChild(closeBtn);
                 list.appendChild(item);
               } else {
                 list.appendChild(btn);
               }
              const panel = document.createElement("div");
              panel.className = "c-tabs__panel";
              panel.dataset.generated = "true";
              panel.id = panelId;
              panel.setAttribute("role", "tabpanel");
              if (typeof t === "object" && t !== null && t.content !== undefined) {
                panel.textContent = String(t.content);
              }
               if (i !== _keepIdx) panel.hidden = true;
              this.appendChild(panel);
            });
             if (list.parentNode !== this) this.prepend(list);
             this._revealSelectedTab(_focusedTabIdx);
          } catch (e) { warnBadJson(this, "attribute", e); }
        } else if (!tabs && !authoredTabs.length) {
          const list = this.querySelector(".c-tabs__list");
          if (list) list.remove();
          renderEmpty(this, "tabs");
        }
     }
    enhance() {
      // Late-appended authored children re-render (P12): declarative markup appended after connect no longer needs createElement-before-connect.
      if (!this._tabsChildObserver && typeof MutationObserver === "function") {
        this._tabsChildObserver = new MutationObserver((muts) => {
          // Only authored appends count: generated tabs live inside .c-tabs__list and generated panels are rebuilt by render itself — reacting to those loops forever.
          // The base class's own reset/restore re-inserts the same authored nodes every render (core.mjs _contourAuthored restore); those re-insertions are not appends. A node already in the authored snapshot is not new — only a node absent from it counts. Without this, each render's restore re-queues a render and the observer microtask loop never reaches timers (round-3 gap 10).
          const known = new Set((this._contourAuthored && this._contourAuthored.nodes) || []);
          const relevant = muts.some((m) => Array.from(m.addedNodes).some((n) => n.nodeType === 1 && !known.has(n) && !n.hasAttribute("data-generated") && !n.closest(".c-tabs__list") && ((n.getAttribute && n.getAttribute("role") === "tab") || (n.classList && n.classList.contains("c-tabs__panel")))));
          if (relevant) this.requestRender();
        });
        this._tabsChildObserver.observe(this, { childList: true });
        onDispose(this, () => { this._tabsChildObserver.disconnect(); this._tabsChildObserver = null; });
      }
      wireTabs(this);
      // Tabs autoplay mirrors streaming chart's interval contract (data.mjs): autoplay advances, pause stops, timer owned once, gated on reduced motion. Advance is a click on next tab, so wireTabs' listener handles activation and emits contour:tab-change. Hover/focus also stop loop (WCAG 2.2.2).
      const sync = () => {
        const seconds = parseFloat(this.getAttribute("autoplay") || "");
        const paused = this.hasAttribute("pause") || this._tabsHover || this._tabsFocus;
        const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
        const want = Number.isFinite(seconds) && seconds > 0 && !paused && !reduced;
        if (want === this._tabsAutoplayRunning) return;
        this._tabsAutoplayRunning = want;
        if (this._tabsTimer !== undefined) { clearInterval(this._tabsTimer); this._tabsTimer = undefined; }
        if (!want) return;
        this._tabsTimer = setInterval(() => {
          if (!this.isConnected || this.hasAttribute("pause") || this._tabsHover || this._tabsFocus) return;
          const list = this.querySelector(".c-tabs__list");
          const tabs = list ? Array.from(list.querySelectorAll("[role='tab']")) : [];
          if (!tabs.length) return;
          const cur = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
          const next = tabs[(cur + 1) % tabs.length];
          if (next) next.click();
        }, Math.max(1000, seconds * 1000));
      };
      // Re-run on every render so autoplay/pause attribute changes are picked up; listeners and disposer installed once.
      sync();
      if (this._wiredTabsAutoplay) return;
      this._wiredTabsAutoplay = true;
      this.addEventListener("pointerenter", () => { this._tabsHover = true; sync(); });
      this.addEventListener("pointerleave", () => { this._tabsHover = false; sync(); });
      this.addEventListener("focusin", () => { this._tabsFocus = true; sync(); });
      this.addEventListener("focusout", () => { this._tabsFocus = false; sync(); });
      onDispose(this, () => { if (this._tabsTimer !== undefined) { clearInterval(this._tabsTimer); this._tabsTimer = undefined; } });
    }
  }
define("contour-tabs", ContourTabs);
class ContourCodeTabs extends ContourBase {
    static get observed() { return ["tabs", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "cache-key", "no-cache"]; }
    static get properties() { return { tabs: { attribute: "tabs" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-code-tabs");
      wireStates(this);
      loadRemote(this, "tabs");
      if (renderStates(this, "code-tabs")) return;
      const tabs = remoteData(this, "tabs");
      const list = this.querySelector(".c-code-tabs__list");
      const authored = list ? Array.from(list.children).filter((n) => n.getAttribute && n.getAttribute("role") === "tab") : [];
      if (tabs && !authored.length) {
        try {
          const parsed = JSON.parse(tabs);
           const l = this.ensure(".c-code-tabs__list", () => { const el = document.createElement("div"); el.className = "c-code-tabs__list"; el.setAttribute("role", "tablist"); return el; });
           l.setAttribute("role", "tablist");
            const _prevCodeTabs = Array.from(l.querySelectorAll("[role='tab']"));
            const _prevCodeSel = _prevCodeTabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
            const _keepCodeIdx = _prevCodeSel >= 0 ? _prevCodeSel : 0;
            l.innerHTML = "";
            Array.from(this.querySelectorAll(".c-code-tabs__panel")).forEach((n) => n.remove());
            parsed.forEach((t, i) => {
              const label = typeof t === "string" ? t : (t.label || t.title || "");
              const panelId = contourId("c-code-tabs-panel");
              const btn = document.createElement("button");
              btn.className = "c-code-tabs__tab";
              btn.type = "button";
              btn.setAttribute("role", "tab");
              btn.setAttribute("aria-selected", String(i === _keepCodeIdx));
              btn.setAttribute("aria-controls", panelId);
              btn.tabIndex = i === _keepCodeIdx ? 0 : -1;
             btn.textContent = label;
             l.appendChild(btn);
             const panel = document.createElement("div");
             panel.className = "c-code-tabs__panel";
             panel.id = panelId;
             panel.setAttribute("role", "tabpanel");
             if (typeof t === "object" && t !== null && t.content !== undefined) {
                // Use <pre><code> for code panels.
                const pre = document.createElement("pre");
                // R36-050: the pre is the panel's horizontal scroller.
                pre.setAttribute("tabindex", "0");
                pre.setAttribute("role", "region");
                pre.setAttribute("aria-label", labelText(this, "code-sample", "Code sample"));
                const code = document.createElement("code");
               code.textContent = String(t.content);
               pre.appendChild(code);
               panel.appendChild(pre);
               // Copy button.
               const copyBtn = document.createElement("button");
               copyBtn.className = "c-btn c-btn--ghost c-btn--sm c-code-tabs__copy";
               copyBtn.type = "button";
                copyBtn.textContent = labelText(this, "copy", "Copy");
                copyBtn.setAttribute("aria-label", labelText(this, "copy-code", "Copy code"));
               copyBtn.dataset.copy = String(t.content);
               panel.appendChild(copyBtn);
             }
              if (i !== _keepCodeIdx) panel.hidden = true;
             this.appendChild(panel);
           });
           if (l.parentNode !== this) this.prepend(l);
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!tabs && list) {
        list.remove();
        renderEmpty(this, "code-tabs");
      } else if (!tabs && !list) {
        renderEmpty(this, "code-tabs");
      }
    }
    enhance() {
      wireTabs(this);
      // R24-42: copy button handler.
      if (!this._wiredCodeTabs) {
        this._wiredCodeTabs = true;
        this.addEventListener("click", (e) => {
          const btn = e.target && e.target.closest ? e.target.closest(".c-code-tabs__copy") : null;
          if (!btn || !this.contains(btn)) return;
          const text = btn.dataset.copy || "";
          if (text) {
             try { navigator.clipboard.writeText(text); copyFeedback(btn, true); } catch (err) { copyFeedback(btn, false); }
          }
        });
      }
    }
  }
define("contour-code-tabs", ContourCodeTabs);
class ContourBreadcrumb extends ContourBase {
    static get observed() { return ["items", "separator", "max", "label", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, separator: { attribute: "separator" }, max: { attribute: "max", type: Number }, label: { attribute: "label" }, src: { attribute: "src" } } };
    render() {
      this.classList.add("c-breadcrumb");
      if (!this.hasAttribute("role")) this.setAttribute("role", "navigation");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "breadcrumb", "Breadcrumb"));
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "breadcrumb")) return;
      const items = remoteData(this, "items");
      // Slot composition: authored <li> items win over the JSON attribute.
      const nav = this.querySelector("nav");
      const ol = nav ? nav.querySelector("ol") : null;
      const authored = ol ? Array.from(ol.children).filter((n) => n.tagName === "LI") : [];
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
          const n = this.ensure("nav", () => { const el = document.createElement("nav"); el.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "breadcrumb", "Breadcrumb")); return el; });
          n.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "breadcrumb", "Breadcrumb"));
          // A unique id per instance: two breadcrumbs on a page must not share
          // one, and the overflow button points at this one through aria-controls.
          if (!n.id) n.id = contourId("contour-breadcrumb-list");
          n.innerHTML = "";
          // Items are an ordered list so screen readers announce position.
          const ol = document.createElement("ol");
          ol.className = "c-breadcrumb__list";
          n.appendChild(ol);
          const sep = this.getAttribute("separator") || "/";
          const max = this._overflowExpanded ? null : this.max;
          const shown = Number.isFinite(max) && max > 1 && parsed.length > max
            ? parsed.slice(-max)
            : parsed;
          if (Number.isFinite(max) && max > 1 && parsed.length > max) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "c-breadcrumb__overflow";
            btn.setAttribute("aria-label", `Show ${parsed.length - shown.length + 1} more items`);
            btn.setAttribute("aria-expanded", "false");
            btn.setAttribute("aria-controls", n.id);
            btn.textContent = "…";
            btn.addEventListener("click", () => {
               // Handler-owned flag outside OBSERVED to avoid re-entering render.
              this._overflowExpanded = true;
              this.requestRender();
              this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { expanded: true } }));
            });
            const li = document.createElement("li");
            li.appendChild(btn);
            ol.appendChild(li);
          }
          shown.forEach((item, i) => {
            const li = document.createElement("li");
            if (i < shown.length - 1) {
              const a = document.createElement("a");
              a.href = safeHref(item.href || "#");
              a.textContent = item.label || item;
              // U-25: a step link emits the step it chooses, with its absolute
              // index (accounting for overflow), label and href.
              const absIndex = parsed.length - shown.length + i;
              a.dataset.stepIndex = String(absIndex);
              a.addEventListener("click", () => {
                this.dispatchEvent(new CustomEvent("contour:step-select", { bubbles: true, composed: true, detail: { index: absIndex, label: a.textContent, href: a.getAttribute("href") } }));
              });
              li.appendChild(a);
              const s = document.createElement("span");
              s.className = "c-breadcrumb__sep";
              s.setAttribute("aria-hidden", "true");
              s.textContent = sep;
              li.appendChild(s);
            } else {
              const span = document.createElement("span");
              span.textContent = item.label || item;
              span.setAttribute("aria-current", "page");
              li.appendChild(span);
            }
            ol.appendChild(li);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
       } else if (!items && nav) {
         nav.remove();
       } else if (!items && !nav) {
         renderEmpty(this, "breadcrumb");
       }
    }
  }
define("contour-breadcrumb", ContourBreadcrumb);
class ContourPagination extends ContourBase {
  static get observed() { return ["pages", "current", "index-base", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "cache-key", "no-cache"]; }
  static get properties() { return { pages: { attribute: "pages" }, current: { attribute: "current" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-pagination");
      // Pagination is a navigation landmark: APG names it; screen reader's landmark list is where readers look for "page N of M".
      if (!this.hasAttribute("role")) this.setAttribute("role", "navigation");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "pagination", "Pagination"));
      wireStates(this);
      loadRemote(this, "pages");
      if (renderStates(this, "pagination")) return;
      const pages = remoteData(this, "pages");
      // Drop previously generated links so a re-render cannot stack a second set.
      Array.from(this.querySelectorAll(".c-pagination__link")).forEach((n) => n.remove());
      // U-8: controlled 0-based mode. `index-base="0"` makes `current`, the
      // emitted `page`, and the button labels 0-based (0 .. pages-1), so a
      // consumer with a 0-based in-memory model drives the pager directly. The
      // default stays 1-based.
      const base = this.getAttribute("index-base") === "0" ? 0 : 1;
      let currentAttr = this.getAttribute("current") || String(base);
      if (this.getAttribute("persist") === "storage" && this.id) {
        try { const stored = localStorage.getItem("contour-pagination:" + this.id); if (stored !== null) currentAttr = stored; } catch (e) {}
      } else if (this.getAttribute("persist") === "url") {
        // R34-13: scope the URL key to the host id so two pagers do not share one
        // `c-pagination` parameter.
        try { const key = this.id ? "c-pagination-" + this.id : "c-pagination"; const v = new URLSearchParams(window.location.search).get(key); if (v !== null) currentAttr = v; } catch (e) {}
      }
      const current = parseInt(currentAttr, "10") || base;
      // Publish current page as `page` attribute so state is readable without a click (activate handler sets it on navigation).
      this.setAttribute("page", String(current));
      if (pages) {
        let count = parseInt(pages, 10);
        if (!Number.isFinite(count) || count < 1) {
          try { const p = JSON.parse(pages); if (Array.isArray(p)) count = p.length; } catch (e) {}
        }
        const last = base + count - 1;
        // Prev button.
        const prev = document.createElement("button");
        prev.type = "button";
        prev.className = "c-pagination__link c-pagination__prev";
        prev.setAttribute("data-action", "prev");
        setHTML(prev, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-left" /></svg>');
        prev.setAttribute("aria-label", labelText(this, "prev", "Previous page"));
        // Disable prev at the first page.
        if (current <= base) prev.setAttribute("disabled", "");
        this.appendChild(prev);
        // Ellipsis windowing: show first, last, current±1, with ellipsis for gaps. Keeps button count bounded for large page counts (60 pages → ~7 buttons).
        const window = new Set([base, last, current]);
        if (current > base) window.add(current - 1);
        if (current < last) window.add(current + 1);
        const sorted = [...window].filter(p => p >= base && p <= last).sort((a, b) => a - b);
        let prevPage = base - 1;
        for (const i of sorted) {
          if (prevPage >= base && i - prevPage > 1) {
            const gap = document.createElement("span");
            gap.className = "c-pagination__ellipsis";
            gap.textContent = "…";
            gap.setAttribute("aria-hidden", "true");
            this.appendChild(gap);
          }
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "c-pagination__link";
          btn.textContent = String(i);
          if (i === current) {
            btn.setAttribute("aria-current", "page");
          }
          this.appendChild(btn);
          prevPage = i;
        }
        // Next button.
        const next = document.createElement("button");
        next.type = "button";
        next.className = "c-pagination__link c-pagination__next";
        next.setAttribute("data-action", "next");
        setHTML(next, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>');
        next.setAttribute("aria-label", labelText(this, "next", "Next page"));
        // Disable next on the last page.
        if (current >= last) next.setAttribute("disabled", "");
        this.appendChild(next);
      } else {
        renderEmpty(this, "pagination");
      }
    }
    enhance() {
      wirePagination(this);
    }
  }
define("contour-pagination", ContourPagination);
class ContourPagerFull extends ContourBase {
    static get observed() { return ["prev", "next"]; }
    static get properties() { return { prev: { attribute: "prev" }, next: { attribute: "next" } }; }
    render() {
      this.classList.add("c-pager");
      // Pager is a navigation landmark like pagination: screen reader's landmark list is where readers look for prev/next.
      if (!this.hasAttribute("role")) this.setAttribute("role", "navigation");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "pagination", "Pagination"));
      // Drop previously generated links so a re-render cannot stack a second set.
      Array.from(this.querySelectorAll(".c-pager__link")).forEach((n) => n.remove());
      const prev = this.getAttribute("prev");
      const next = this.getAttribute("next");
      if (prev) {
        const a = document.createElement("a");
        a.className = "c-pager__link";
        a.href = safeHref(prev.split("|")[1] || "#");
        const dir = document.createElement("span");
        dir.className = "c-pager__dir";
        dir.textContent = labelText(this, "previous", "← Previous");
        a.appendChild(dir);
        const title = document.createElement("span");
        title.className = "c-pager__title";
        title.textContent = prev.split("|")[0];
        a.appendChild(title);
        this.appendChild(a);
      }
      if (next) {
        const a = document.createElement("a");
        a.className = "c-pager__link c-pager__link--next";
        a.href = safeHref(next.split("|")[1] || "#");
        const dir = document.createElement("span");
        dir.className = "c-pager__dir";
        dir.textContent = labelText(this, "next", "Next") + " →";
        a.appendChild(dir);
        const title = document.createElement("span");
        title.className = "c-pager__title";
        title.textContent = next.split("|")[0];
        a.appendChild(title);
        this.appendChild(a);
      }
    }
  }
  define("contour-pager", ContourPagerFull);
class ContourTocFull extends ContourBase {
    static get observed() { return ["title", "items", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "empty", "no-cache"]; }
    static get properties() { return { title: { attribute: "title" }, items: { attribute: "items" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-toc");
      this.setAttribute("role", "group");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "toc")) return;
      const items = remoteData(this, "items");
      const title = this.getAttribute("title") || "On this page";
      const titleEl = this.ensure(".c-toc__title", () => { const el = document.createElement("div"); el.className = "c-toc__title"; return el; });
      titleEl.textContent = title;
      const list = this.querySelector(".c-toc__list");
      const authored = list ? Array.from(list.children).filter((n) => n.tagName === "A") : [];
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
          const l = this.ensure(".c-toc__list", () => { const el = document.createElement("nav"); el.className = "c-toc__list"; return el; });
          l.className = "c-toc__list";
          l.setAttribute("aria-label", title);
          l.innerHTML = "";
          parsed.forEach((item, i) => {
            const a = document.createElement("a");
            a.className = "c-toc__link" + (item.sub ? " c-toc__link--sub" : "");
            a.href = safeHref(item.href || "#");
            a.textContent = item.label || item;
            a.tabIndex = i === 0 ? 0 : -1;
            if (item.current) a.setAttribute("aria-current", "true");
            l.appendChild(a);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!items && list) {
        list.remove();
        renderEmpty(this, "toc");
      } else if (!items && !list) {
        renderEmpty(this, "toc");
      }
    }
    enhance() {
      // Scroll-spy marks the toc link whose section crossed the reading line; geometry-based, rAF-throttled.
      if (this._wiredTocSpy) return;
      const links = () => Array.from(this.querySelectorAll(".c-toc__link"));
      const pairs = () => links()
        .map((a) => {
          const href = a.getAttribute("href") || "";
          if (!href.startsWith("#") || href.length < 2) return null;
          const el = document.getElementById(href.slice(1));
          return el ? { a, el } : null;
        })
        .filter(Boolean);
      if (!pairs().length) return;
      this._wiredTocSpy = true;

      const readingLine = () => {
        const raw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height"));
        return (Number.isFinite(raw) ? raw : 0) + Math.min(120, window.innerHeight * 0.2);
      };

      const update = () => {
        const all = pairs();
        if (!all.length) return;
        const line = readingLine();
        let current = all[0];
        for (const p of all) {
          if (p.el.getBoundingClientRect().top <= line) current = p;
        }
        // Last section wins at bottom of scrollable page; short documents stay on first.
        const scrollable = document.documentElement.scrollHeight > window.innerHeight + 2;
        if (scrollable && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
          current = all[all.length - 1];
        }
        const id = current.el.id;
        links().forEach((a) => {
          const isCurrent = a.getAttribute("href") === "#" + id;
          if (isCurrent) {
            if (a.getAttribute("aria-current") !== "true") a.setAttribute("aria-current", "true");
          } else if (a.hasAttribute("aria-current")) {
            a.removeAttribute("aria-current");
          }
        });
      };

      let queued = 0;
      const schedule = () => {
        if (queued) return;
        queued = requestAnimationFrame(() => { queued = 0; update(); });
      };
      this.listen(window, "scroll", schedule, { passive: true });
      this.listen(window, "resize", schedule);
      this.listen(window, "hashchange", schedule);
      update();
      onDispose(this, () => { if (queued) cancelAnimationFrame(queued); });
      // Smooth scroll on link click (F-23).
      if (!this._wiredTocScroll) {
        this._wiredTocScroll = true;
        this.addEventListener("click", (e) => {
          const a = e.target && e.target.closest ? e.target.closest(".c-toc__link") : null;
          if (!a || !this.contains(a)) return;
          const href = a.getAttribute("href") || "";
          if (!href.startsWith("#") || href.length < 2) return;
          const target = document.getElementById(href.slice(1));
          if (!target) return;
          e.preventDefault();
          try { target.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (err) { target.scrollIntoView(); }
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { href } }));
        });
        // Keyboard: roving tabindex over TOC links, Enter follows the link.
        this.addEventListener("keydown", (e) => {
          const links = Array.from(this.querySelectorAll(".c-toc__link"));
          if (!links.length) return;
          navKey(e, links, { wrap: true, homeEnd: true, onNavigate: (i) => { links.forEach((a, j) => a.tabIndex = j === i ? 0 : -1); }, onKey: (k) => { if (k === "Enter") { const a = document.activeElement; if (a) { e.preventDefault(); a.click(); } } } });
        });
      }
    }
  }
define("contour-toc", ContourTocFull);




class ContourHeader extends ContourBase {
    static get observed() { return ["brand", "brand-href", "links"]; }
    static get properties() { return { brand: { attribute: "brand" }, "brand-href": { attribute: "brand-href" }, links: { attribute: "links" } }; }
    render() {
      this.classList.add("c-header");
      if (!this.hasAttribute("role")) this.setAttribute("role", "banner");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("brand") || "Header");
      const brand = this.getAttribute("brand");
      const links = this.getAttribute("links");
      const inner = this.ensure(".c-header__inner", () => { const el = document.createElement("div"); el.className = "container c-header__inner"; return el; });
      inner.className = "container c-header__inner";
      // Brand
      let brandEl = inner.querySelector(".c-brand");
      if (brand) {
        if (!brandEl) {
          brandEl = document.createElement("a");
          brandEl.className = "c-brand";
          brandEl.setAttribute("data-contour-generated", "");
          brandEl.href = safeHref(this.getAttribute("brand-href") || "#");
          setHTML(brandEl, `<span class="c-mark"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-mark" /></svg></span>`);
          const brandName = document.createElement("span");
          brandName.className = "c-brand__name";
          brandEl.appendChild(brandName);
          inner.insertBefore(brandEl, inner.firstChild);
        }
        const brandName = brandEl.querySelector(".c-brand__name");
        if (brandName) brandName.textContent = brand;
      } else if (brandEl && brandEl.hasAttribute("data-contour-generated")) {
        brandEl.remove();
      }
      // Nav
      let nav = inner.querySelector(".c-header__nav");
      const authoredNav = nav ? Array.from(nav.children).filter((n) => n.tagName === "A") : [];
      if (links && !authoredNav.length) {
        try {
          const parsed = JSON.parse(links);
          if (!nav) {
            nav = document.createElement("nav");
            nav.className = "c-header__nav";
            nav.setAttribute("aria-label", labelText(this, "main", "Main"));
            nav.setAttribute("data-contour-generated", "");
            inner.appendChild(nav);
          }
          nav.innerHTML = "";
          parsed.forEach((l) => {
            const a = document.createElement("a");
            a.href = safeHref(l.href || "#");
            a.textContent = l.label || l;
            nav.appendChild(a);
          });
        } catch (e) { /* skip */ }
      } else if (links && authoredNav.length) {
        // authored nav wins; keep it
      } else if (nav && !links && !authoredNav.length && nav.hasAttribute("data-contour-generated")) {
        nav.remove();
      }
      // Actions container
      if (!inner.querySelector(".c-header__actions")) {
        const actions = document.createElement("div");
        actions.className = "c-header__actions";
        inner.appendChild(actions);
      }
      // Mobile toggle: below 60rem the sheet hides .c-header__nav; toggle is the way. Created only when nav exists, controls it by id, starts closed to match CSS. R31-150: i-menu (hamburger) now that the glyph is in the sprite.
      const navEl = inner.querySelector(".c-header__nav");
      if (navEl) {
        // A page may carry two headers; fixed id makes both toggles point at first nav in document order. Each generated nav gets its own id.
        if (!navEl.id) navEl.id = contourId("header-nav");
        const actions = inner.querySelector(".c-header__actions");
        if (actions && !actions.querySelector(".c-header__toggle")) {
          const toggle = document.createElement("button");
          toggle.type = "button";
          toggle.className = "c-header__toggle";
          toggle.setAttribute("aria-label", labelText(this, "toggle-navigation", "Toggle navigation"));
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-controls", navEl.id);
          setHTML(toggle, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-menu" /></svg>');
          actions.appendChild(toggle);
        }
      }
      if (inner.parentNode !== this) this.appendChild(inner);
    }
    enhance() {
      if (this._wiredHeader) return;
      this._wiredHeader = true;
      // Scroll state: past threshold header gains c-header--scrolled so sheet can raise it.
      const update = () => {
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        this.classList.toggle("c-header--scrolled", y > 8);
      };
      update();
      this.listen(window, "scroll", update, { passive: true });
      // Toggle: button shows/hides nav under 60rem and keeps aria-expanded in step. Close on Escape while open.
      this.addEventListener("click", (e) => {
        const toggle = e.target && e.target.closest ? e.target.closest(".c-header__toggle") : null;
        if (!toggle || !this.contains(toggle)) return;
        const nav = this.querySelector("#" + CSS.escape(toggle.getAttribute("aria-controls") || ""));
        if (!nav) return;
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        // R34-10: remember the exact toggle that opened the nav so Escape can
        // return focus to it (a page may carry more than one header toggle).
        if (open) this._navOpener = toggle;
        else if (this._navOpener === toggle) this._navOpener = null;
        this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { open } }));
      });
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        const toggle = this.querySelector(".c-header__toggle");
        const nav = toggle && this.querySelector("#" + CSS.escape(toggle.getAttribute("aria-controls") || ""));
        if (!toggle || !nav || !nav.classList.contains("is-open")) return;
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        // R34-10: close the nav AND restore focus to the toggle that opened it,
        // so a keyboard user is not dropped to the top of the document.
        const opener = this._navOpener && this.contains(this._navOpener) ? this._navOpener : toggle;
        this._navOpener = null;
        try { opener.focus(); } catch (err) { /* focus unsupported */ }
      });
    }
  }
  define("contour-header", ContourHeader);
class ContourFooter extends ContourBase {
    static get observed() { return ["brand", "note", "links", "cols", "heading"]; }
    static get properties() { return { brand: { attribute: "brand" }, note: { attribute: "note" }, links: { attribute: "links" }, cols: { attribute: "cols" } }; }
    render() {
      this.classList.add("c-footer");
      // A footer is a contentinfo landmark: the APG names it, and a reader who
      // jumps to the landmark list expects the page's footer there.
      if (!this.hasAttribute("role")) this.setAttribute("role", "contentinfo");
      const brand = this.getAttribute("brand");
      if (brand) {
        const b = this.ensure(".c-footer__brand", () => { const el = document.createElement("div"); el.className = "c-footer__brand"; return el; });
        b.textContent = brand;
      } else {
        const b = this.querySelector(".c-footer__brand");
        if (b) b.remove();
      }
      const note = this.getAttribute("note");
      if (note) {
        const n = this.ensure(".c-footer__note", () => { const el = document.createElement("p"); el.className = "c-footer__note"; return el; });
        n.textContent = note;
      } else {
        const n = this.querySelector(".c-footer__note");
        if (n) n.remove();
      }
      const links = this.getAttribute("links");
      if (links) {
        try {
          const parsed = JSON.parse(links);
          const wrap = this.ensure(".c-footer__links", () => { const el = document.createElement("div"); el.className = "c-footer__links"; return el; });
          wrap.innerHTML = "";
          parsed.forEach((l) => {
            const a = document.createElement("a");
            a.href = safeHref(typeof l === "string" ? "#" : (l.href || "#"));
            a.textContent = typeof l === "string" ? l : (l.label || l);
            wrap.appendChild(a);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        const w = this.querySelector(".c-footer__links");
        if (w) w.remove();
      }
      const cols = this.getAttribute("cols");
      if (cols) {
        try {
          const parsed = JSON.parse(cols);
          // Remove previous cols
          this.querySelectorAll(".c-footer__col").forEach((c) => c.remove());
          parsed.forEach((col) => {
            const c = document.createElement("div");
            c.className = "c-footer__col";
            if (col.title) {
              const h = document.createElement(headingTag(this, "h3"));
              h.textContent = col.title;
              c.appendChild(h);
            }
            (col.links || []).forEach((l) => {
              const a = document.createElement("a");
              a.href = safeHref(typeof l === "string" ? "#" : (l.href || "#"));
              a.textContent = typeof l === "string" ? l : (l.label || l);
              c.appendChild(a);
            });
            this.appendChild(c);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else {
        this.querySelectorAll(".c-footer__col").forEach((c) => c.remove());
      }
    }
  }
  define("contour-footer", ContourFooter);
class ContourSchemeToggle extends ContourBase {
    static get observed() { return []; }
    // One persistence contract with ds.js; meta element is source of truth.
    _stored() {
      try { return localStorage.getItem("contour-scheme") ?? "light dark"; } catch (e) { return "light dark"; }
    }
    _resolved() {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    _rendered() {
      const stored = this._stored();
      return stored === "light dark" ? this._resolved() : stored;
    }
    render() {
      this.classList.add("c-scheme-toggle");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      // The text glyph is the standalone fallback; when the author slots the
      // svg pair (__icons) the CSS shows the active svg and no glyph is added.
      if (!this.querySelector(".c-scheme-toggle__icons") && !this.querySelector(".c-scheme-toggle__glyph")) {
        const glyph = document.createElement("span");
        glyph.className = "c-scheme-toggle__glyph";
        glyph.setAttribute("aria-hidden", "true");
        this.appendChild(glyph);
      }
      this._sync();
    }
    _sync() {
      const rendered = this._rendered();
      const target = rendered === "dark" ? "light" : "dark";
      this.setAttribute("aria-pressed", String(rendered === "dark"));
      this.setAttribute("aria-label", target === "dark" ? "Switch to dark theme" : "Switch to light theme");
      const glyph = this.querySelector(".c-scheme-toggle__glyph");
      // Target-action convention: the glyph is what a click switches TO, matching
      // the svg pair (moon in light mode, sun in dark mode) and the aria-label.
      if (glyph) glyph.textContent = rendered === "dark" ? "☀" : "☾";
    }
    // R34-80: one render path for the initial paint, a user override and a
    // cross-tab change, so all three emit the same `contour:theme-change`
    // ({theme, source, value}) the ds.js controls emit. `source` is "system"
    // when following the OS (value "light dark") and "manual" otherwise.
    _render(value) {
      const root = document.documentElement;
      const rendered = value === "light dark" ? this._resolved() : value;
      root.classList.add("is-theme-switching");
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute("content", value);
      // data-theme stays published as a consumer hook, resolved to a concrete
      // scheme; the cascade itself reads the meta element, not this attribute.
      root.setAttribute("data-theme", rendered);
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("is-theme-switching")));
      this._sync();
      this.dispatchEvent(new CustomEvent("contour:theme-change", { detail: { theme: rendered, source: value === "light dark" ? "system" : "manual", value }, bubbles: true, composed: true }));
    }
    _apply(value) {
      // Persist first so _sync/_render read the stored value back, then render.
      try {
        if (value === "light dark") localStorage.removeItem("contour-scheme");
        else localStorage.setItem("contour-scheme", value);
      } catch (e) {}
      this._render(value);
    }
    enhance() {
      if (this._wiredScheme) return;
      this._wiredScheme = true;
      this.addEventListener("click", () => {
        const target = this._rendered() === "dark" ? "light" : "dark";
        this._apply(target === this._resolved() ? "light dark" : target);
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.click();
        }
      });
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onSystemChange = () => {
        if (this._stored() === "light dark") {
          document.documentElement.setAttribute("data-theme", this._resolved());
          this._sync();
        }
      };
      if (mq.addEventListener) mq.addEventListener("change", onSystemChange);
      // R34-80: a cross-tab override change re-applies the theme here too, not
      // only relabels the control — one source of truth across every tab. Key is
      // null when storage is cleared and "contour-scheme" when set/removed
      // (removeItem fires with newValue null), so both restore the system choice.
      const onStorage = (e) => {
        if (e.key === null || e.key === "contour-scheme") this._render(this._stored());
      };
      this.listen(window, "storage", onStorage);
      // Migrate the pre-R25 `contour-theme` key once, then restore the stored
      // override so a standalone consumer page (no ds.js) lands on its theme.
      try {
        const legacy = localStorage.getItem("contour-theme");
        if (legacy) {
          if (!localStorage.getItem("contour-scheme") && (legacy === "dark" || legacy === "light")) localStorage.setItem("contour-scheme", legacy);
          localStorage.removeItem("contour-theme");
        }
      } catch (e) {}
      const stored = this._stored();
      if (stored !== "light dark") this._apply(stored);
      else this._sync();
    }
  }
  define("contour-scheme-toggle", ContourSchemeToggle);
class ContourSidebar extends ContourBase {
    static get observed() { return ["title", "items", "collapsed"]; }
    static get properties() { return { title: { attribute: "title" }, items: { attribute: "items" }, collapsed: { attribute: "collapsed", type: Boolean } }; }
    render() {
      this.classList.add("c-sidebar");
      if (!this.hasAttribute("role")) this.setAttribute("role", "navigation");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Sidebar");
      // R24-74: collapsed state as a data-attribute, not a --modifier class, so
      // the layout ratchet (check-layout) does not read it as a new primitive.
      if (this.hasAttribute("collapsed")) this.setAttribute("data-collapsed", ""); else this.removeAttribute("data-collapsed");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-sidebar__title", () => { const el = document.createElement("div"); el.className = "c-sidebar__title"; return el; });
        t.textContent = title;
      } else {
        const t = this.querySelector(".c-sidebar__title");
        if (t) t.remove();
      }
      // R24-74: collapse toggle — a real control that narrows the sidebar.
      const collapsed = this.hasAttribute("collapsed");
      const t = this.ensure(".c-sidebar__toggle", () => {
        const el = document.createElement("button");
        el.className = "c-sidebar__toggle";
        el.type = "button";
        return el;
      });
      t.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
      t.setAttribute("aria-pressed", String(collapsed));
      setHTML(t, collapsed
        ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>'
        : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-down" /></svg>');
      const items = this.getAttribute("items");
      if (items) {
        try {
          const parsed = JSON.parse(items);
          const nav = this.ensure("nav.c-sidebar__nav", () => { const el = document.createElement("nav"); el.className = "c-sidebar__nav"; return el; });
          nav.innerHTML = "";
          parsed.forEach((it, i) => {
            const a = document.createElement("a");
            a.className = "c-sidebar__link";
            a.href = safeHref((it && it.href) || "#");
            a.textContent = (it && (it.label || it)) || "";
            a.title = a.textContent;
            a.tabIndex = i === 0 ? 0 : -1;
            nav.appendChild(a);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
    }
    enhance() {
      if (this._wiredSidebar) return;
      this._wiredSidebar = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-sidebar__toggle") : null;
        if (!btn || !this.contains(btn)) return;
        this.toggleAttribute("collapsed");
        this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { collapsed: this.hasAttribute("collapsed") } }));
      });
      // Keyboard: roving tabindex over sidebar links, Enter follows the link.
      this.addEventListener("keydown", (e) => {
        const nav = this.querySelector("nav.c-sidebar__nav");
        if (!nav) return;
        const links = Array.from(nav.querySelectorAll(".c-sidebar__link"));
        if (!links.length) return;
        navKey(e, links, { wrap: true, homeEnd: true, onNavigate: (i) => { links.forEach((l, j) => l.tabIndex = j === i ? 0 : -1); }, onKey: (k) => { if (k === "Enter") { const a = document.activeElement; if (a) { e.preventDefault(); a.click(); } } } });
      });
    }
  }
  define("contour-sidebar", ContourSidebar);
class ContourToolbar extends ContourBase {
    static get observed() { return ["title", "actions", "overflow", "scope", "disabled", "loading", "form", "name"]; }
    static get properties() { return { title: { attribute: "title" }, actions: { attribute: "actions" }, overflow: { attribute: "overflow", type: Number }, scope: { attribute: "scope" }, disabled: { attribute: "disabled", type: Boolean }, loading: { attribute: "loading", type: Boolean }, form: { attribute: "form" }, name: { attribute: "name" } }; }
    render() {
      this.classList.add("c-toolbar");
      const title = this.getAttribute("title");
      this.setAttribute("role", "toolbar");
      if (title) this.setAttribute("aria-label", title);
      // U-86: app-level scope owner + form association + disabled/loading. The
      // toolbar names the scope it acts within, can be tied to a <form>, and a
      // host-level disabled/loading disables the whole bar (per-action object
      // flags extend this below).
      const scope = this.getAttribute("scope");
      if (scope) this.setAttribute("data-scope", scope); else this.removeAttribute("data-scope");
      const hostDisabled = this.hasAttribute("disabled");
      const hostLoading = this.hasAttribute("loading");
      if (hostLoading) this.setAttribute("aria-busy", "true"); else this.removeAttribute("aria-busy");
      const formId = this.getAttribute("form");
      const name = this.getAttribute("name");
      const applyForm = (btn) => {
        if (formId) btn.setAttribute("form", formId);
        if (name) btn.setAttribute("name", name);
      };
      const actions = this.getAttribute("actions");
      if (actions) {
        try {
          const parsed = JSON.parse(actions);
          const limit = this.overflow && this.overflow > 0 ? this.overflow : parsed.length;
          const visible = parsed.slice(0, limit);
          const excess = parsed.slice(limit);
          visible.forEach((a, i) => {
            const btn = document.createElement("button");
            btn.className = "c-toolbar__btn";
            btn.type = "button";
            btn.tabIndex = i === 0 ? 0 : -1;
            btn.textContent = typeof a === "string" ? a : (a.label || a);
            // R24-41: text actions size to content; icon-only keep the fixed square.
            if (typeof a === "string" || (a && a.label)) btn.classList.add("c-toolbar__btn--text");
            applyForm(btn);
            // U-86: per-action disabled/loading; host-level flags disable all.
            const actDisabled = hostDisabled || hostLoading || (a && a.disabled);
            const actLoading = hostLoading || (a && a.loading);
            if (actDisabled) btn.disabled = true;
            if (actLoading) { btn.setAttribute("aria-busy", "true"); btn.classList.add("is-loading"); }
            this.appendChild(btn);
          });
          if (excess.length) {
            const wrap = document.createElement("div");
            wrap.className = "c-toolbar__overflow";
            const btn = document.createElement("button");
            btn.className = "c-toolbar__btn c-toolbar__overflow-btn";
            btn.type = "button";
            btn.tabIndex = -1;
            btn.setAttribute("aria-haspopup", "menu");
            btn.setAttribute("aria-expanded", "false");
            // R34-128: the overflow is visibly discoverable — a chevron plus the
            // count of hidden actions, not a bare ellipsis a reader may miss.
            btn.textContent = "… ";
            const count = document.createElement("span");
            count.className = "c-toolbar__overflow-count";
            count.setAttribute("aria-hidden", "true");
            count.textContent = String(excess.length);
            btn.appendChild(count);
            btn.setAttribute("aria-label", `${labelText(this, "more-options", "More options")} (${excess.length} more)`);
            wrap.appendChild(btn);
            const menu = document.createElement("div");
            menu.className = "c-toolbar__overflow-menu";
            menu.setAttribute("role", "menu");
            menu.setAttribute("hidden", "");
            excess.forEach((a) => {
              const mbtn = document.createElement("button");
              mbtn.className = "c-toolbar__btn";
              mbtn.type = "button";
              mbtn.setAttribute("role", "menuitem");
              mbtn.textContent = typeof a === "string" ? a : (a.label || a);
              applyForm(mbtn);
              const actDisabled = hostDisabled || hostLoading || (a && a.disabled);
              const actLoading = hostLoading || (a && a.loading);
              if (actDisabled) mbtn.disabled = true;
              if (actLoading) { mbtn.setAttribute("aria-busy", "true"); mbtn.classList.add("is-loading"); }
              menu.appendChild(mbtn);
            });
            wrap.appendChild(menu);
            this.appendChild(wrap);
          }
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
    }
    enhance() {
      if (this._wiredToolbar) return;
      this._wiredToolbar = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-toolbar__overflow-btn") : null;
        if (btn && this.contains(btn)) {
          const menu = btn.parentElement && btn.parentElement.querySelector(".c-toolbar__overflow-menu");
          if (menu) {
            const open = menu.hasAttribute("hidden");
            if (open) menu.removeAttribute("hidden"); else menu.setAttribute("hidden", "");
            btn.setAttribute("aria-expanded", String(open));
            // R24-41: one tab stop in the overflow menu (first item), none on the
            // overflow button while the menu is open.
            btn.tabIndex = open ? -1 : 0;
            const items = Array.from(menu.querySelectorAll("[role='menuitem']"));
            items.forEach((it, j) => it.tabIndex = open ? (j === 0 ? 0 : -1) : -1);
            if (open) { try { items[0]?.focus(); } catch (err) {} }
          }
          return;
        }
        const actionBtn = e.target && e.target.closest ? e.target.closest(".c-toolbar__btn") : null;
        if (actionBtn && this.contains(actionBtn)) {
          this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true, detail: { label: actionBtn.textContent.trim() } }));
        }
      });
      // Roving tabindex over visible toolbar buttons; overflow menu is roving too.
      this.addEventListener("keydown", (e) => {
        // R24-41: Escape closes the overflow menu.
        if (e.key === "Escape") {
          const openMenu = this.querySelector(".c-toolbar__overflow-menu:not([hidden])");
          if (openMenu) {
            openMenu.setAttribute("hidden", "");
            const btn = this.querySelector(".c-toolbar__overflow-btn");
            if (btn) { btn.setAttribute("aria-expanded", "false"); btn.tabIndex = 0; btn.focus(); }
            e.preventDefault();
            return;
          }
        }
        const openMenu = this.querySelector(".c-toolbar__overflow-menu:not([hidden])");
        if (openMenu) {
          const items = Array.from(openMenu.querySelectorAll("[role='menuitem']"));
          if (items.length) {
            navKey(e, items, {
              wrap: true,
              homeEnd: true,
              onNavigate: (i) => { items.forEach((it, j) => it.tabIndex = j === i ? 0 : -1); },
              onKey: (k) => { if (k === "Enter" || k === " ") { const b = document.activeElement; if (b) { e.preventDefault(); b.click(); } } }
            });
            return;
          }
        }
        const btns = Array.from(this.querySelectorAll(":scope > .c-toolbar__btn"));
        if (!btns.length) return;
        navKey(e, btns, {
          wrap: true,
          homeEnd: true,
          onNavigate: (i) => { btns.forEach((b, j) => b.tabIndex = j === i ? 0 : -1); },
          onKey: (k) => {
            if (k === "Enter" || k === " ") {
              const b = document.activeElement;
              if (b) {
                e.preventDefault();
                if (b.classList.contains("c-toolbar__overflow-btn")) {
                  const menu = b.parentElement && b.parentElement.querySelector(".c-toolbar__overflow-menu");
                  if (menu) {
                    const open = menu.hasAttribute("hidden");
                    if (open) menu.removeAttribute("hidden"); else menu.setAttribute("hidden", "");
                    b.setAttribute("aria-expanded", String(open));
                    b.tabIndex = open ? -1 : 0;
                    const items = Array.from(menu.querySelectorAll("[role='menuitem']"));
                    items.forEach((it, j) => it.tabIndex = open ? (j === 0 ? 0 : -1) : -1);
                    if (open) { try { items[0]?.focus(); } catch (err) {} }
                  }
                } else {
                  b.click();
                }
              }
            }
          }
        });
      });
      // R24-41: outside-click closes the overflow menu.
      this.addEventListener("focusout", (e) => {
        if (!this.contains(e.relatedTarget)) {
          const openMenu = this.querySelector(".c-toolbar__overflow-menu:not([hidden])");
          if (openMenu) {
            openMenu.setAttribute("hidden", "");
            const btn = this.querySelector(".c-toolbar__overflow-btn");
            if (btn) btn.setAttribute("aria-expanded", "false");
          }
        }
      });
    }
  }
  define("contour-toolbar", ContourToolbar);




class ContourTree extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["items", "virtual", "item-height", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "selectable", "cache-key", "no-cache", "density"]; }
    static get properties() { return { items: { attribute: "items" }, src: { attribute: "src" }, "item-height": { attribute: "item-height" } }; }
    _itemHeight() {
      const h = Number(this.getAttribute("item-height"));
      if (Number.isFinite(h) && h > 0) return h;
      return cssLength("--virtual-list-item-height", 28);
    }
    _labelToPaths(nodes, pathPrefix, map) {
      (nodes || []).forEach((node, i) => {
        const p = pathPrefix + "." + i;
        const label = String(node.label || node).trim().slice(0, 120);
        if (!map.has(label)) map.set(label, []);
        map.get(label).push(p);
        if (Array.isArray(node.children)) this._labelToPaths(node.children, p, map);
      });
    }
    _restoreExpanded() {
      const persist = this.getAttribute("persist");
      if (!persist || !this._treeData) return;
      let labels = null;
      try {
        if (persist === "storage" && this.id) {
          const saved = localStorage.getItem("contour-tree:" + this.id);
          if (saved !== null) labels = JSON.parse(saved);
        } else if (persist === "url") {
          const v = new URLSearchParams(window.location.search).get("c-tree");
          if (v !== null) labels = JSON.parse(v);
        }
      } catch (e) { labels = null; }
      if (!Array.isArray(labels)) return;
      const want = new Set(labels.map((l) => String(l)));
      const map = new Map();
      this._labelToPaths(this._treeData, "", map);
      const expanded = this._expanded || (this._expanded = new Set());
      for (const lbl of want) {
        const paths = map.get(lbl);
        if (paths) paths.forEach((p) => expanded.add(p));
      }
    }
    _persistExpanded() {
      const persist = this.getAttribute("persist");
      if (!persist || !this._expanded) return;
      // Map expanded paths back to labels.
      const pathToNode = new Map();
      const walk = (nodes, pathPrefix) => {
        (nodes || []).forEach((node, i) => {
          const p = pathPrefix + "." + i;
          pathToNode.set(p, node);
          if (Array.isArray(node.children)) walk(node.children, p);
        });
      };
      walk(this._treeData, "");
      const open = [];
      for (const p of this._expanded) {
        const node = pathToNode.get(p);
        if (node) open.push(String(node.label || node).trim().slice(0, 120));
      }
      try {
        if (persist === "storage" && this.id) {
          localStorage.setItem("contour-tree:" + this.id, JSON.stringify(open));
        } else if (persist === "url") {
          const url = new URL(window.location.href);
          url.searchParams.set("c-tree", JSON.stringify(open));
          window.history.replaceState(null, "", url.toString());
        }
      } catch (e) {}
    }
    _flatten(nodes, pathPrefix, depth, expanded, out) {
      (nodes || []).forEach((node, i) => {
        const p = pathPrefix + "." + i;
        const hasChildren = Array.isArray(node.children) && node.children.length > 0;
        const isExpanded = expanded.has(p);
        out.push({ node, path: p, depth, hasChildren, expanded: isExpanded });
        if (hasChildren && isExpanded) {
          this._flatten(node.children, p, depth + 1, expanded, out);
        }
      });
    }
    _renderNodeFlat(rootUl, f, setsize, posinset) {
      const node = f.node;
      const depth = f.depth;
      const li = document.createElement("div");
      li.className = "c-tree__node";
      li.setAttribute("role", "treeitem");
      li.setAttribute("aria-level", String(depth));
      li.setAttribute("aria-setsize", String(setsize));
      li.setAttribute("aria-posinset", String(posinset));
      li.dataset.path = f.path;
      if (f.hasChildren) {
        li.setAttribute("aria-expanded", String(f.expanded));
        const row = document.createElement("div");
        row.className = "c-tree__row" + (node.active ? " c-tree__row--active" : "") + (node.dir ? " c-tree__row--dir" : "");
        // Density-aware indent matching plain tree's indent token, not hardcoded rem ignoring scoped density.
        row.style.paddingInlineStart = `calc(${depth - 1} * 1rem * var(--density, 1))`;
        const toggle = document.createElement("button");
        toggle.className = "c-tree__toggle";
        toggle.setAttribute("type", "button");
        toggle.setAttribute("aria-expanded", String(f.expanded));
        toggle.setAttribute("aria-label", labelText(this, "toggle", "Toggle"));
        setHTML(toggle, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>');
        row.appendChild(toggle);
        const span = document.createElement("span");
        span.textContent = node.label;
        row.appendChild(span);
        li.appendChild(row);
      } else {
        const leaf = document.createElement("div");
        leaf.className = "c-tree__leaf" + (node.active ? " c-tree__row--active" : "") + (node.dir ? " c-tree__row--dir" : "");
        leaf.style.paddingInlineStart = `calc(${depth} * 1rem * var(--density, 1))`;
        if (this.hasAttribute("selectable")) {
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.className = "c-tree__select";
                     cb.setAttribute("aria-label", labelText(this, "select", "Select") + " " + (node.label || node));
          // Key selection by path, not label, so duplicate labels (e.g. two "Dups") don't collide.
          if (this._selectedTree && this._selectedTree.has(f.path)) cb.checked = true;
          leaf.insertBefore(cb, leaf.firstChild);
        }
        leaf.appendChild(document.createTextNode(node.label || node));
        li.appendChild(leaf);
      }
      return li;
    }
    _renderWindow(rootUl, scrollTop) {
      if (!this._treeData) return;
      const ih = this._itemHeight();
      const expanded = this._expanded || (this._expanded = new Set());
      const flat = [];
      this._flatten(this._treeData, "", 1, expanded, flat);
      const total = flat.length;
      const viewportSize = rootUl.clientHeight || 320;
      const visibleCount = Math.ceil(viewportSize / ih) + 6;
      let start = Math.floor((scrollTop || 0) / ih);
      if (start < 0) start = 0;
      if (start > Math.max(0, total - visibleCount)) start = Math.max(0, total - visibleCount);
      const end = Math.min(total, start + visibleCount);
      const topSize = start * ih;
      const bottomSize = Math.max(0, (total - end) * ih);
      setHTML(rootUl, "");
      const top = document.createElement("div");
      top.className = "c-tree__spacer c-tree__spacer--top";
      top.style.height = topSize + "px";
      rootUl.appendChild(top);
      // Sibling sets for aria-setsize/aria-posinset (group by parent path).
      const byParent = new Map();
      flat.forEach((f, k) => {
        const pp = f.path.includes(".") ? f.path.slice(0, f.path.lastIndexOf(".")) : "";
        let s = byParent.get(pp);
        if (!s) { s = []; byParent.set(pp, s); }
        s.push(k);
      });
      for (let i = start; i < end; i++) {
        const f = flat[i];
        const pp = f.path.includes(".") ? f.path.slice(0, f.path.lastIndexOf(".")) : "";
        const sibs = byParent.get(pp);
        rootUl.appendChild(this._renderNodeFlat(rootUl, f, sibs.length, sibs.indexOf(i) + 1));
      }
      const bottom = document.createElement("div");
      bottom.className = "c-tree__spacer c-tree__spacer--bottom";
      bottom.style.height = bottomSize + "px";
      rootUl.appendChild(bottom);
    }
render() {
       this.classList.add("c-tree");
       // Slot composition wins over JSON attribute (same as ContourMenu): authored tree preserved across re-renders instead of rebuilt from items.
        const authored = Array.from(this.children).filter((n) => !n.classList || !n.classList.contains("c-tree"));
        wireStates(this);
        loadRemote(this, "items");
        if (renderStates(this, "tree")) return;
        const items = remoteData(this, "items");
        if (items && !authored.length) {
         try {
           const parsed = JSON.parse(items);
           const rootUl = this.ensure("div.c-tree", () => { const el = document.createElement("div"); el.className = "c-tree"; el.setAttribute("role", "tree"); return el; });
           setHTML(rootUl, "");
           rootUl.className = "c-tree";
           rootUl.setAttribute("role", "tree");
           const virtual = this.hasAttribute("virtual");
           if (virtual) {
             this._treeData = parsed;
             this._expanded = this._expanded || new Set();
             this._treeRoot = rootUl;
             this._restoreExpanded();
             rootUl.style.maxHeight = rootUl.style.maxHeight || "24rem";
             rootUl.style.overflow = "auto";
             const scrollTop = this._treeScrollTop || 0;
             this._renderWindow(rootUl, scrollTop);
             try { rootUl.scrollTop = scrollTop; } catch (e) {}
           } else {
             this._treeData = null;
              const render = (nodes, parent, depth, pathPrefix) => {
                 const ul = parent ? document.createElement("div") : rootUl;
                 if (parent) {
                   ul.className = "c-tree__children";
                   ul.setAttribute("role", "group");
                   if (supportsUntilFound()) ul.setAttribute("hidden", "until-found"); else ul.setAttribute("hidden", "");
                 }
                nodes.forEach((node, i) => {
                 const p = (pathPrefix || "") + "." + i;
                 const li = document.createElement("div");
                 li.className = "c-tree__node";
                 li.setAttribute("role", "treeitem");
                 li.setAttribute("aria-level", String(depth));
                 li.setAttribute("aria-setsize", String(nodes.length));
                 li.setAttribute("aria-posinset", String(i + 1));
                 li.dataset.path = p;
                  if (node.children) {
                    li.setAttribute("aria-expanded", "false");
                    const row = document.createElement("div");
                    row.className = "c-tree__row" + (node.active ? " c-tree__row--active" : "") + (node.dir ? " c-tree__row--dir" : "");
                   if (node.indent) {
                     const ind = document.createElement("span");
                     ind.className = "c-tree__indent";
                     ind.style.inlineSize = (node.indent * 1) + "rem";
                     row.appendChild(ind);
                   }
                   const toggle = document.createElement("button");
                   toggle.className = "c-tree__toggle";
                   toggle.setAttribute("type", "button");
                   toggle.setAttribute("aria-expanded", "false");
                  toggle.setAttribute("aria-label", labelText(this, "toggle", "Toggle"));
setHTML(toggle, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>');
                  row.appendChild(toggle);
                  const span = document.createElement("span");
                  span.textContent = node.label;
                  row.appendChild(span);
                  li.appendChild(row);
                  render(node.children, li, depth + 1, p);
                } else {
                  const leaf = document.createElement("div");
                  leaf.className = "c-tree__leaf" + (node.active ? " c-tree__row--active" : "") + (node.dir ? " c-tree__row--dir" : "");
                  if (node.indent) {
                    const ind = document.createElement("span");
                    ind.className = "c-tree__indent";
                    ind.style.inlineSize = (node.indent * 1) + "rem";
                    leaf.appendChild(ind);
                  }
                  if (this.hasAttribute("selectable")) {
                     const cb = document.createElement("input");
                     cb.type = "checkbox";
                     cb.className = "c-tree__select";
          cb.setAttribute("aria-label", labelText(this, "select", "Select") + " " + (node.label || node));
                     if (this._selectedTree && this._selectedTree.has(p)) cb.checked = true;
                     leaf.insertBefore(cb, leaf.firstChild);
                   }
                  leaf.appendChild(document.createTextNode(node.label || node));
                 li.appendChild(leaf);
                }
                ul.appendChild(li);
              });
              if (parent) parent.appendChild(ul);
            };
            render(parsed, null, 1, "");
           }
           this.classList.remove("c-tree");
           rootUl.classList.add("c-tree");
           if (rootUl.parentNode !== this) this.appendChild(rootUl);
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!items && !authored.length) {
        renderEmpty(this, "tree");
      }
    }
    enhance() {
      // Toggle handling for virtual trees only. Non-virtual handled by wireTree in behaviours.mjs. Both firing on same click canceled each other: ContourTree set aria-expanded to !expanded, then wireTree read new value and set it back.
      if (!this._wiredTreeToggle) {
        this._wiredTreeToggle = true;
        this.addEventListener("click", (e) => {
          if (!this.hasAttribute("virtual")) return;
          let toggle = e.target && e.target.closest ? e.target.closest(".c-tree__toggle") : null;
          if (!toggle) {
            const row = e.target && e.target.closest ? e.target.closest(".c-tree__row") : null;
            if (row) toggle = row.querySelector(":scope > .c-tree__toggle");
          }
          if (!toggle || !this.contains(toggle)) return;
          e.stopPropagation();
          const nodeEl = toggle.closest(".c-tree__node");
          const path = nodeEl && nodeEl.dataset ? nodeEl.dataset.path : null;
          const expanded = toggle.getAttribute("aria-expanded") === "true";
          if (path && this._expanded) {
            if (expanded) this._expanded.delete(path); else this._expanded.add(path);
          }
          toggle.setAttribute("aria-expanded", String(!expanded));
          const row = toggle.closest(".c-tree__row");
          if (row) row.setAttribute("aria-expanded", String(!expanded));
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { path, expanded: !expanded } }));
          if (this.hasAttribute("virtual") && this._treeRoot) {
            const s = this._treeRoot;
            this._treeScrollTop = s.scrollTop || 0;
            this._renderWindow(s, this._treeScrollTop);
            try { s.scrollTop = this._treeScrollTop; } catch (err) {}
            this._persistExpanded();
          }
        });
      }
      // Scroll-driven windowing for virtual trees.
      if (this.hasAttribute("virtual") && !this._wiredTreeScroll) {
        this._wiredTreeScroll = true;
        const attach = () => {
          const s = this.querySelector(".c-tree");
          if (!s || s._treeScrollWired) return;
          s._treeScrollWired = true;
          let raf = 0;
          const onScroll = () => {
            if (raf) return;
            raf = requestAnimationFrame(() => {
              raf = 0;
              this._treeScrollTop = s.scrollTop || 0;
              this._renderWindow(s, this._treeScrollTop);
              try { s.scrollTop = this._treeScrollTop; } catch (err) {}
            });
          };
          s.addEventListener("scroll", onScroll, { passive: true });
          onDispose(this, () => { s.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); });
        };
        attach();
        // retry if root not ready
        if (!this.querySelector(".c-tree")) {
          const mo = new MutationObserver(() => { if (this.querySelector(".c-tree")) { attach(); mo.disconnect(); } });
          mo.observe(this, { childList: true, subtree: true });
          onDispose(this, () => mo.disconnect());
        }
      }
      // Auto-scroll during drag for virtual trees (so off-screen targets
      // become reachable). Delegated on the host; only active in virtual mode.
      if (this.hasAttribute("virtual") && !this._wiredTreeDragScroll) {
        this._wiredTreeDragScroll = true;
        let dragScrollRaf = 0;
        let dragScrollDir = 0;
        const tick = () => {
          if (!dragScrollDir) { dragScrollRaf = 0; return; }
          const s = this._treeRoot;
          if (s) {
            s.scrollTop += dragScrollDir * 8;
            this._treeScrollTop = s.scrollTop;
            this._renderWindow(s, this._treeScrollTop);
          }
          dragScrollRaf = requestAnimationFrame(tick);
        };
        this.addEventListener("dragover", (e) => {
          const s = this._treeRoot;
          if (!s) return;
          const rect = s.getBoundingClientRect();
          const edge = 40;
          if (e.clientY < rect.top + edge) dragScrollDir = -1;
          else if (e.clientY > rect.bottom - edge) dragScrollDir = 1;
          else dragScrollDir = 0;
          if (dragScrollDir && !dragScrollRaf) dragScrollRaf = requestAnimationFrame(tick);
        });
        const stop = () => {
          dragScrollDir = 0;
          if (dragScrollRaf) { cancelAnimationFrame(dragScrollRaf); dragScrollRaf = 0; }
        };
        this.addEventListener("dragend", stop);
        this.addEventListener("drop", stop);
      }
      // Interaction lives in behaviours.mjs (shared with shadow wrappers). One implementation prevents drift: shadow copy queried root for slotted nodes, found none, wired nothing.
      wireTree(this);
    }
  }
  define("contour-tree", ContourTree);
class ContourFilterBar extends ContourBase {
    static get observed() { return ["label", "input-label", "toolbar-label", "value", "divider", "items", "input", "placeholder", "mode", "modes", "scope", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "count", "clearable", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, "input-label": { attribute: "input-label" }, "toolbar-label": { attribute: "toolbar-label" }, value: { attribute: "value" }, divider: { attribute: "divider" }, items: { attribute: "items" }, src: { attribute: "src" }, count: { attribute: "count" }, clearable: { attribute: "clearable" }, scope: { attribute: "scope" } }; }
    render() {
      this.classList.add("c-filter-bar");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "filter-bar")) return;
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-filter-bar__label", () => { const el = document.createElement("span"); el.className = "c-filter-bar__label"; return el; });
        l.textContent = label;
      } else {
        const l = this.querySelector(".c-filter-bar__label");
        if (l) l.remove();
      }
       if (this.hasAttribute("divider")) {
         this.ensure(".c-filter-bar__divider", () => { const el = document.createElement("span"); el.className = "c-filter-bar__divider"; return el; });
       } else {
         const d = this.querySelector(".c-filter-bar__divider");
         if (d) d.remove();
       }
       // Text input support
       if (this.hasAttribute("input") || this.hasAttribute("placeholder")) {
         let inp = this.querySelector(".c-filter-bar__input");
         if (!inp) { inp = document.createElement("input"); inp.type = "search"; inp.className = "c-filter-bar__input"; this.appendChild(inp); }
         // U-29: the filter input accepts an explicit accessible name.
         inp.setAttribute("aria-label", this.getAttribute("input-label") || this.getAttribute("label") || labelText(this, "filter", "Filter"));
         // U-37: a controlled `value` is reflected onto the generated input, so
         // a host drives the field instead of querying the internal node.
         const controlledValue = this.getAttribute("value");
         if (controlledValue != null && document.activeElement !== inp) inp.value = controlledValue;
         const ph = this.getAttribute("placeholder");
         if (ph) inp.setAttribute("placeholder", ph);
       } else {
         const inp = this.querySelector(".c-filter-bar__input");
         if (inp) inp.remove();
       }
       // Mode toolbar
       const modesAttr = this.getAttribute("modes");
       let modes = null;
       if (modesAttr) { try { modes = JSON.parse(modesAttr); } catch (e) { modes = modesAttr.split(",").map((s) => s.trim()); } }
       if (modes || this.hasAttribute("mode")) {
         let bar = this.querySelector(".c-filter-bar__modes");
         if (!bar) { bar = document.createElement("div"); bar.className = "c-filter-bar__modes"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", this.getAttribute("toolbar-label") || label || labelText(this, "filter-modes", "Filter modes")); this.appendChild(bar); }
         setHTML(bar, "");
         const current = this.getAttribute("mode");
         const list = Array.isArray(modes) ? modes : ["draw", "erase", "select"];
         list.forEach((m) => {
           const name = typeof m === "string" ? m : (m.label || m.value || m);
           const val = typeof m === "string" ? m : (m.value || m.label || m);
           const btn = document.createElement("button");
           btn.type = "button";
           btn.className = "c-filter-bar__mode";
           btn.textContent = name;
           btn.dataset.mode = val;
           if (current && current === val) btn.setAttribute("aria-pressed", "true");
           bar.appendChild(btn);
         });
        } else {
          const bar = this.querySelector(".c-filter-bar__modes");
          if (bar) bar.remove();
        }
        // Scope toggle (viewport / global) — CARTO-inspired.
        const scope = this.getAttribute("scope");
        if (scope === "viewport" || scope === "global") {
          Array.from(this.querySelectorAll(".c-filter-bar__scope")).forEach((n) => n.remove());
          const bar = document.createElement("div");
          bar.className = "c-filter-bar__modes c-filter-bar__scope";
          bar.setAttribute("role", "toolbar");
          bar.setAttribute("aria-label", labelText(this, "data-scope", "Data scope"));
          ["viewport", "global"].forEach((s) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "c-filter-bar__mode c-filter-bar__scope-btn";
            btn.textContent = s === "viewport" ? "Viewport" : "Global";
            btn.dataset.scope = s;
            if (scope === s) btn.setAttribute("aria-pressed", "true");
            bar.appendChild(btn);
          });
          this.appendChild(bar);
        } else {
          const bar = this.querySelector(".c-filter-bar__scope");
          if (bar) bar.remove();
        }
        // Render filter pills from items.
      Array.from(this.querySelectorAll(".c-filter-pill")).forEach((n) => n.remove());
      const items = remoteData(this, "items");
      // Slotted content: authored .c-filter-pill children take precedence.
      const authoredPills = Array.from(this.querySelectorAll(":scope > .c-filter-pill"));
      let parsed = null;
      if (authoredPills.length) {
        parsed = authoredPills.map((p) => p.textContent.trim());
        authoredPills.forEach((p) => p.remove());
      } else if (items) { try { parsed = JSON.parse(items); } catch (e) { parsed = null; } }
      if (Array.isArray(parsed)) {
        parsed.forEach((it) => {
          const pill = document.createElement("span");
          pill.className = "c-filter-pill";
          const isObj = typeof it === "object" && it !== null;
          const txt = typeof it === "string" ? it : (it.label || it.value || "");
          // Carry identity on pill so contour:remove reports key/value.
          const key = isObj ? it.key : null;
          const value = isObj ? it.value : it;
          if (key != null && key !== "") pill.setAttribute("key", String(key));
          if (value != null && value !== "") pill.setAttribute("value", String(value));
          pill.textContent = txt;
          // R24-40: a string pill is removable too. Only an object that sets
          // removable:false suppresses the remove button.
          if (!isObj || it.removable !== false) {
            const btn = document.createElement("button");
            btn.className = "c-filter-pill__remove";
            btn.type = "button";
            btn.setAttribute("aria-label", labelText(this, "remove", "Remove") + " " + txt);
            btn.textContent = "×";
            pill.appendChild(btn);
          }
          this.appendChild(pill);
        });
      }
      // Clear-all affordance (CARTO-inspired): panel-level clear with active count.
      Array.from(this.querySelectorAll(".c-filter-bar__clear-all")).forEach((n) => n.remove());
      if (this.hasAttribute("clearable")) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "c-btn c-btn--ghost c-btn--sm c-filter-bar__clear-all";
        const count = this.getAttribute("count");
        // R31-145: clear-all is icon+text (never icon-only destructive).
        setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-x" /></svg>');
        btn.appendChild(document.createTextNode(" " + (count ? (labelText(this, "clear-all", "Clear all") + " (" + count + ")") : labelText(this, "clear-all", "Clear all"))));
        this.appendChild(btn);
      }
      if (!parsed && !label) renderEmpty(this, "filter-bar");
    }
     enhance() {
       wireRemovable(this);
       if (this._wiredFilterBar) return;
       this._wiredFilterBar = true;
        this.addEventListener("click", (e) => {
          const btn = e.target && e.target.closest ? e.target.closest(".c-filter-bar__mode") : null;
          if (!btn || !this.contains(btn)) return;
          // Mode and scope buttons are independent pressed pools.
          if (btn.classList.contains("c-filter-bar__scope-btn")) {
            const scope = btn.dataset.scope || null;
            Array.from(this.querySelectorAll(".c-filter-bar__scope-btn")).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            if (scope) this.setAttribute("scope", scope);
            this.dispatchEvent(new CustomEvent("contour:scope-change", { bubbles: true, composed: true, detail: { scope } }));
          } else {
            const mode = btn.dataset.mode || btn.textContent.trim();
            Array.from(this.querySelectorAll(".c-filter-bar__mode:not(.c-filter-bar__scope-btn)")).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            this.dispatchEvent(new CustomEvent("contour:mode-change", { bubbles: true, composed: true, detail: { mode } }));
          }
        });
        this.addEventListener("keydown", (e) => {
          const modes = Array.from(this.querySelectorAll(".c-filter-bar__mode"));
          navKey(e, modes, { wrap: false, onKey: () => { document.activeElement.click(); } });
        });
       // text input
       const inp = this.querySelector(".c-filter-bar__input");
       if (inp && !inp._wiredFilterInput) {
         inp._wiredFilterInput = true;
         inp.addEventListener("input", () => {
           this.dispatchEvent(new CustomEvent("contour:input", { bubbles: true, composed: true, detail: { value: inp.value } }));
         });
         inp.addEventListener("change", () => {
           this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: inp.value } }));
         });
       }
       // Clear-all (CARTO-inspired): delegated on host.
       if (!this._wiredClearAll) {
         this._wiredClearAll = true;
         this.addEventListener("click", (e) => {
           const btn = e.target && e.target.closest ? e.target.closest(".c-filter-bar__clear-all") : null;
           if (!btn || !this.contains(btn)) return;
           e.preventDefault();
           this.dispatchEvent(new CustomEvent("contour:clear-all", { bubbles: true, composed: true, detail: {} }));
         });
       }
     }
  }
  define("contour-filter-bar", ContourFilterBar);
  class ContourCommand extends ContourBase {
    static get observed() { return ["placeholder", "items", "recent", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache", "anchor"]; }
    static get properties() { return { placeholder: { attribute: "placeholder" }, items: { attribute: "items" }, recent: { attribute: "recent" }, empty: { attribute: "empty" }, src: { attribute: "src" } }; }
    render() {
      this.classList.add("c-command");
      if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "command-palette", "Command palette"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      wireStates(this);
      loadRemote(this, "items");
      if (renderStates(this, "command")) return;
      const placeholder = this.getAttribute("placeholder") || "Search…";
      // Mirror palette structure so CSS applies instead of UA input border.
      const inputWrap = this.ensure(".c-command__input", () => { const el = document.createElement("div"); el.className = "c-command__input"; return el; });
      const input = this.ensure(".c-command__field", () => { const el = document.createElement("input"); el.className = "c-command__field"; el.type = "text"; return el; });
      if (!inputWrap.contains(input)) inputWrap.appendChild(input);
      input.type = "text";
      input.placeholder = placeholder;
      input.setAttribute("aria-label", labelText(this, "command", "Command"));
      input.setAttribute("role", "combobox");
      input.setAttribute("aria-autocomplete", "list");
      // R34-12: the command is a closed popover at first render, so aria-expanded
      // starts false and the beforetoggle handler flips it — not true before open.
      input.setAttribute("aria-expanded", "false");
       const list = this.querySelector(".c-command__list");
       if (list && !list.id) list.id = contourId("c-command-list");
       if (list && list.id) input.setAttribute("aria-controls", list.id);
       // R24-38: anchor wiring — position-anchor on the host, anchor-name on the
       // trigger element, like map-popup / ContourPopover.
       this._applyCommandAnchor();
       const items = remoteData(this, "items");
       const list2 = this.querySelector(".c-command__list");
       const authored = list2 ? Array.from(list2.children).filter((n) => n.classList && n.classList.contains("c-command__item") || n.classList && n.classList.contains("c-command__group")) : [];
      if (items && !authored.length) {
        try {
          const parsed = JSON.parse(items);
           const l = this.ensure(".c-command__list", () => { const el = document.createElement("div"); el.className = "c-command__list"; el.setAttribute("role", "listbox"); el.id = contourId("c-command-list"); return el; });
          l.setAttribute("role", "listbox");
          setHTML(l, "");
          const recentRaw = this.getAttribute("recent");
          if (recentRaw) {
            try {
              const recentParsed = JSON.parse(recentRaw);
              const group = document.createElement("div");
              group.className = "c-command__group";
              const gt = document.createElement("div");
              gt.className = "c-command__group-title";
              gt.textContent = labelText(this, "recent", "Recent");
              group.appendChild(gt);
              recentParsed.forEach((it) => {
                const item = document.createElement("div");
                item.className = "c-command__item";
                item.setAttribute("role", "option");
                const body = document.createElement("div");
                body.className = "c-command__item-body";
                const t = document.createElement("div");
                t.className = "c-command__item-title";
                t.textContent = typeof it === "string" ? it : (it.title || it.label || "");
                t.title = t.textContent;
                body.appendChild(t);
                item.appendChild(body);
                group.appendChild(item);
              });
              l.appendChild(group);
            } catch (e) { /* skip */ }
          }
          parsed.forEach((it) => {
            if (it.group) {
              const group = document.createElement("div");
              group.className = "c-command__group";
              const gt = document.createElement("div");
              gt.className = "c-command__group-title";
              gt.textContent = it.group;
              group.appendChild(gt);
              const item = document.createElement("div");
              item.className = "c-command__item";
              item.setAttribute("role", "option");
              if (it.icon) {
                const ic = document.createElement("span");
                ic.className = "c-command__item-icon";
                ic.textContent = it.icon;
                item.appendChild(ic);
              }
              const body = document.createElement("div");
              body.className = "c-command__item-body";
              if (it.title || it.label) {
                const t = document.createElement("div");
                t.className = "c-command__item-title";
                t.textContent = it.title || it.label;
                t.title = t.textContent;
                body.appendChild(t);
              }
              if (it.hint) {
                const h = document.createElement("span");
                h.className = "c-command__item-hint";
                h.textContent = it.hint;
                h.title = it.hint;
                body.appendChild(h);
              }
              if (it.shortcut) {
                const sc = document.createElement("kbd");
                sc.className = "c-command__item-shortcut";
                sc.textContent = it.shortcut;
                item.appendChild(sc);
              }
              item.appendChild(body);
              group.appendChild(item);
              l.appendChild(group);
            } else {
              const item = document.createElement("div");
              item.className = "c-command__item";
              item.setAttribute("role", "option");
              if (it.icon) {
                const ic = document.createElement("span");
                ic.className = "c-command__item-icon";
                ic.textContent = it.icon;
                item.appendChild(ic);
              }
              const body = document.createElement("div");
              body.className = "c-command__item-body";
              if (it.title || it.label) {
                const t = document.createElement("div");
                t.className = "c-command__item-title";
                t.textContent = it.title || it.label;
                t.title = t.textContent;
                body.appendChild(t);
              }
              if (it.hint) {
                const h = document.createElement("span");
                h.className = "c-command__item-hint";
                h.textContent = it.hint;
                h.title = it.hint;
                body.appendChild(h);
              }
              if (it.shortcut) {
                const sc = document.createElement("kbd");
                sc.className = "c-command__item-shortcut";
                sc.textContent = it.shortcut;
                item.appendChild(sc);
              }
              item.appendChild(body);
              l.appendChild(item);
            }
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      } else if (!items && list) {
        list.remove();
      }
      const empty = this.getAttribute("empty");
      if (empty) {
        const e = this.ensure(".c-command__empty", () => { const el = document.createElement("div"); el.className = "c-command__empty"; return el; });
        e.textContent = empty;
        // Empty message shown only when query yields nothing.
        e.hidden = this.querySelectorAll(".c-command__item").length > 0;
      } else {
        const e = this.querySelector(".c-command__empty");
        if (e) e.remove();
      }
      // Live filter region exists empty at mount; filled only when typing.
      const status = this.ensure(".c-command__status", () => { const el = document.createElement("div"); el.className = "c-command__status"; el.setAttribute("role", "status"); return el; });
      status.textContent = "";
      if (!items && !list) {
        renderEmpty(this, "command");
      }
    }
    // R24-38: anchor wiring — position-anchor on the host, anchor-name on the
    // trigger element, like map-popup / ContourPopover.
    _applyCommandAnchor() {
      const anchorSel = this.getAttribute("anchor");
      const anchorEl = anchorSel ? (anchorSel.startsWith("#") ? document.getElementById(anchorSel.slice(1)) : document.querySelector(anchorSel)) : null;
      if (this._commandAnchorEl && this._commandAnchorEl !== anchorEl) {
        this._commandAnchorEl.style.removeProperty("anchor-name");
        this._commandAnchorEl.removeAttribute("aria-controls");
        this._commandAnchorEl.removeAttribute("aria-expanded");
      }
      this._commandAnchorEl = anchorEl || null;
      if (anchorEl) {
        const anchorName = "--command-" + this.id;
        anchorEl.style.setProperty("anchor-name", anchorName);
        this.style.setProperty("position-anchor", anchorName);
        anchorEl.setAttribute("aria-controls", this.id);
        if (!this._commandAnchorDispose) {
          this._commandAnchorDispose = true;
          onDispose(this, () => {
            if (this._commandAnchorEl) { this._commandAnchorEl.style.removeProperty("anchor-name"); this._commandAnchorEl.removeAttribute("aria-controls"); this._commandAnchorEl.removeAttribute("aria-expanded"); }
            this._commandAnchorDispose = false;
          });
        }
      } else {
        this.style.removeProperty("position-anchor");
      }
    }
    // R24-38: show/hide/toggle with aria-expanded sync, mirroring
    // ContourCommandPalette (ui.mjs) and ContourPopover.
    show() {
      if (this.matches(":popover-open")) { if (!this.hasAttribute("open")) this.setAttribute("open", ""); return; }
      if (typeof this.showPopover === "function") { try { this.showPopover(); } catch (e) {} }
      this.classList.add("is-open");
      const inp = this.querySelector(".c-command__field");
      if (inp) inp.setAttribute("aria-expanded", "true");
      if (!this.hasAttribute("open")) this.setAttribute("open", "");
      this._setCommandTriggerExpanded(true);
    }
    hide() {
      const isOpen = this.matches(":popover-open");
      if (!isOpen) { if (this.hasAttribute("open")) this.removeAttribute("open"); return; }
      if (typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (e) {} }
      this.classList.remove("is-open");
      const inp = this.querySelector(".c-command__field");
      if (inp) inp.setAttribute("aria-expanded", "false");
      if (this.hasAttribute("open")) this.removeAttribute("open");
      this._setCommandTriggerExpanded(false);
    }
    toggle() { if (this.matches(":popover-open")) this.hide(); else this.show(); }
    _setCommandTriggerExpanded(open) {
      const trg = this._commandAnchorEl;
      if (!trg) return;
      trg.setAttribute("aria-controls", this.id);
      trg.setAttribute("aria-expanded", String(!!open));
    }
    enhance() {
      if (this._wiredCommand) return;
      this._wiredCommand = true;
      // Emit contour:open/close (canonical) plus deprecated aliases; sync aria-expanded.
      this.addEventListener("beforetoggle", (e) => {
        if (e.newState === "open") {
          this.classList.add("is-open");
          wcEmitOverlay(this, "contour:open", {});
          const inp = this.querySelector(".c-command__field");
          if (inp) { inp.setAttribute("aria-expanded", "true"); try { inp.focus(); } catch (e) {} }
          this._setCommandTriggerExpanded(true);
        } else {
          this.classList.remove("is-open");
          wcEmitOverlay(this, "contour:close", {});
          const inp = this.querySelector(".c-command__field");
          if (inp) inp.setAttribute("aria-expanded", "false");
          this._setCommandTriggerExpanded(false);
        }
      });
      // Re-apply anchor on open (like map-popup).
      this.addEventListener("toggle", (e) => {
        if (e.newState === "open") { requestAnimationFrame(() => { this._applyCommandAnchor(); }); }
      });
      const input = () => this.querySelector(".c-command__field");
      const items = () => Array.from(this.querySelectorAll(".c-command__item"));
      // R31-100: the cursor walks only items the reader can see. A hidden option
      // (filtered out by typing) is not a stop; arrowing onto it moved the active
      // descendant to an invisible row.
      const visibleItems = () => items().filter((el) => !el.hidden && !el.closest("[hidden]"));
      let cursor = -1;
      const mark = () => {
        visibleItems().forEach((it, i) => {
          it.classList.toggle("c-command__item--active", i === cursor);
          it.setAttribute("aria-selected", String(i === cursor));
          if (i === cursor) {
            if (!it.id) it.id = contourId("contour-command-option");
            const inp = input();
            if (inp) inp.setAttribute("aria-activedescendant", it.id);
          }
        });
        if (cursor < 0) {
          const inp = input();
          if (inp) inp.removeAttribute("aria-activedescendant");
        }
      };
      this.addEventListener("keydown", (e) => {
        const inp = input();
        if (!inp || e.target !== inp) return;
        const its = visibleItems();
        if (!its.length) return;
        if (e.key === "ArrowDown") { e.preventDefault(); cursor = Math.min(cursor + 1, its.length - 1); mark(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); cursor = Math.max(cursor - 1, 0); mark(); }
        else if (e.key === "Home") { e.preventDefault(); cursor = 0; mark(); }
        else if (e.key === "End") { e.preventDefault(); cursor = its.length - 1; mark(); }
         else if (e.key === "Enter") {
           e.preventDefault();
           if (cursor >= 0 && its[cursor]) {
             const item = its[cursor];
             const idx = items().indexOf(item);
             this.dispatchEvent(new CustomEvent("contour:select", { detail: { index: idx, label: item.textContent.trim() }, bubbles: true, composed: true }));
             this.hide();
           }
          } else if (e.key === "Escape") {
           this.hide();
         }
      });
      this.addEventListener("click", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-command__item") : null;
        if (item && this.contains(item)) {
          const idx = items().indexOf(item);
          this.dispatchEvent(new CustomEvent("contour:select", { detail: { index: idx, label: item.textContent.trim() }, bubbles: true, composed: true }));
          this.hide();
        }
      });
      // Typing narrows option set; hidden items excluded from cursor walk.
      this.addEventListener("input", (e) => {
        const inp = input();
        if (!inp || e.target !== inp) return;
        const q = inp.value.trim().toLowerCase();
        const all = items();
        let visible = 0;
        all.forEach((it) => {
          const match = !q || (it.textContent || "").toLowerCase().includes(q);
          it.hidden = !match;
          if (match) visible += 1;
        });
        this.querySelectorAll(".c-command__group").forEach((g) => {
          const hasVisible = Array.from(g.querySelectorAll(".c-command__item")).some((it) => !it.hidden);
          g.hidden = !hasVisible;
        });
        // Highlight first visible result; reveal empty message only on no match.
        const firstVisible = all.findIndex((it) => !it.hidden);
        // mark() numbers the visible set, not the full item list.
        cursor = firstVisible >= 0 ? 0 : -1;
        mark();
        const emptyEl = this.querySelector(".c-command__empty");
        if (emptyEl) emptyEl.hidden = visible !== 0;
        const status = this.querySelector(".c-command__status");
        if (status) status.textContent = q ? `${visible} of ${all.length}` : "";
      });
    }
  }
define("contour-command", ContourCommand);

/**
 * Spatial filter (CARTO-inspired): draw-on-map affordance. Engine-agnostic:
 * Contour renders the mode toolbar and emits `contour:draw-start` (with the
 * `mode`) and `contour:spatial-filter` to signal intent; it does NOT own the
 * drawn geometry. The engine that owns the canvas emits its own draw-end with
 * the geometry payload (R31-94: engine ownership is explicit, so a consumer
 * never waits for a `contour:draw-end` the seam does not send). The consumer
 * runs the spatial query against its map engine.
 * Attributes: `modes`, `mode`, `active`, `bounds`, `operator`, `loading`,
 * `error`, `retry`, `skeleton`, `src`, `cache-key`.
 */
class ContourSpatialFilter extends ContourBase {
    // Pure UI component; unused loader attrs dropped from observed.
    static get observed() { return ["modes", "mode", "active", "bounds", "operator", "loading", "error", "retry", "cache-key", "skeleton", "src", "crs", "count", "validation"]; }
    static get properties() { return { modes: { attribute: "modes" }, mode: { attribute: "mode" }, active: { attribute: "active" }, bounds: { attribute: "bounds" }, operator: { attribute: "operator" }, crs: { attribute: "crs" }, count: { attribute: "count" }, validation: { attribute: "validation" } }; }
    render() {
      this.classList.add("c-spatial-filter");
      // The host is a labelled group; the mode bar is a labelled toolbar, so a
      // screen reader announces both the filter and its control set (NAV-19).
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "spatial-filter", "Spatial filter"));
      wireStates(this);
      // No remote src; loader call and attrs removed.
      if (renderStates(this, "spatial-filter")) return;
      const modesAttr = this.getAttribute("modes");
      let modes = null;
      if (modesAttr) { try { modes = JSON.parse(modesAttr); } catch (e) { modes = modesAttr.split(",").map((s) => s.trim()); } }
      const list = Array.isArray(modes) ? modes : ["rect", "circle", "polygon", "clear"];
      let bar = this.querySelector(".c-spatial-filter__modes");
      if (!bar) { bar = document.createElement("div"); bar.className = "c-spatial-filter__modes"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", labelText(this, "spatial-filter-modes", "Spatial filter modes")); this.appendChild(bar); }
      setHTML(bar, "");
      // Clicked mode persists across re-renders via private field.
      const attrMode = this.getAttribute("mode");
      if (attrMode !== this._spatialSeenMode) { this._spatialMode = null; this._spatialSeenMode = attrMode; }
      const current = this._spatialMode != null ? this._spatialMode : attrMode;
      list.forEach((m) => {
        const name = typeof m === "string" ? m : (m.label || m.value || m);
        const val = typeof m === "string" ? m : (m.value || m.label || m);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "c-spatial-filter__mode c-btn c-btn--ghost c-btn--sm";
        // R31-155: each mode carries a shape glyph (icon+text); the name stays.
        const MODE_GLYPH = { rect: "i-square", circle: "i-circle", polygon: "i-triangle", lasso: "i-lasso", clear: "i-x" };
        const glyph = MODE_GLYPH[val];
        if (glyph) setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + glyph + '" /></svg>');
        btn.appendChild(document.createTextNode((glyph ? " " : "") + name));
        btn.dataset.mode = val;
        if (current && current === val) btn.setAttribute("aria-pressed", "true");
        bar.appendChild(btn);
      });
      // Operator selection
      let operator = this.querySelector(".c-spatial-filter__operator");
      if (!operator) { operator = document.createElement("div"); operator.className = "c-spatial-filter__operator"; this.appendChild(operator); }
      const ops = ["intersects", "contains", "within", "disjoint"];
      const currentOp = this.getAttribute("operator") || "intersects";
      setHTML(operator, "");
      const opLabel = document.createElement("span");
      opLabel.textContent = labelText(this, "operator", "Operator") + ":";
      operator.appendChild(opLabel);
      const opSelect = document.createElement("select");
      opSelect.className = "c-input c-spatial-filter__operator-select";
      opSelect.setAttribute("aria-label", labelText(this, "operator", "Operator"));
      opSelect.setAttribute("data-contour-label", "true");
      ops.forEach((op) => {
        const o = document.createElement("option");
        o.value = op;
        o.textContent = op;
        if (op === currentOp) o.setAttribute("selected", "");
        opSelect.appendChild(o);
      });
      operator.appendChild(opSelect);
      // Bounds readout
      let readout = this.querySelector(".c-spatial-filter__readout");
      if (!readout) { readout = document.createElement("div"); readout.className = "c-spatial-filter__readout"; this.appendChild(readout); }
      const bounds = this.getAttribute("bounds");
      // R34-166: result preview + CRS. The readout names the drawn extent, the
      // CRS it is in, and the feature count the host computed.
      const crs = this.getAttribute("crs");
      const count = this.getAttribute("count");
      readout.textContent = bounds || "—";
      if (crs) readout.textContent += ` · ${crs}`;
      let preview = this.querySelector(".c-spatial-filter__preview");
      if (count != null && count !== "") {
        if (!preview) { preview = document.createElement("div"); preview.className = "c-spatial-filter__preview"; this.appendChild(preview); }
        preview.textContent = `${count} ${labelText(this, "features", "features")}`;
      } else if (preview) { preview.remove(); }
      // R34-166: validation message is a live, assertive error (shape+word).
      const validation = this.getAttribute("validation");
      // U-84: reflect the validation state as data-validation so a host reads
      // one vocabulary (valid/invalid/self-intersecting/empty) without parsing
      // the message, and style the geometry frame off it.
      if (validation) this.setAttribute("data-validation", validation); else this.removeAttribute("data-validation");
      let err = this.querySelector(".c-spatial-filter__validation");
      if (validation) {
        if (!err) { err = document.createElement("div"); err.className = "c-spatial-filter__validation"; err.setAttribute("role", "alert"); this.appendChild(err); }
        err.textContent = validation;
      } else if (err) { err.remove(); }
      // R34-166: draft/commit/cancel. A drawn shape is a draft until applied.
      if (this._spatialDraft) {
        const apply = this.ensure("button.c-spatial-filter__apply", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--primary c-spatial-filter__apply"; b.setAttribute("data-spatial-apply", ""); return b; });
        applyLabel(apply, this, "apply", "Apply");
        const cancel = this.ensure("button.c-spatial-filter__cancel", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--ghost c-spatial-filter__cancel"; b.setAttribute("data-spatial-cancel", ""); return b; });
        applyLabel(cancel, this, "cancel", "Cancel");
      } else {
        const a = this.querySelector(".c-spatial-filter__apply"); if (a) a.remove();
        const c = this.querySelector(".c-spatial-filter__cancel"); if (c) c.remove();
      }
      // Clear all
      let clearAll = this.querySelector(".c-spatial-filter__clear-all");
      if (!clearAll) { clearAll = document.createElement("button"); clearAll.type = "button"; clearAll.className = "c-spatial-filter__clear-all"; this.appendChild(clearAll); }
      applyLabel(clearAll, this, "clear-all", "Clear all");
      // R24-43: same field-over-attribute persistence as `mode` above.
      const attrActive = this.hasAttribute("active");
      if (attrActive !== this._spatialSeenActive) { this._spatialActive = null; this._spatialSeenActive = attrActive; }
      if (this._spatialActive != null ? this._spatialActive : attrActive) {
        this.classList.add("c-spatial-filter--active");
      } else {
        this.classList.remove("c-spatial-filter--active");
      }
    }
    enhance() {
      if (this._wiredSpatialFilter) return;
      this._wiredSpatialFilter = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!btn || !this.contains(btn)) return;
        // R34-166: apply commits the draft; cancel discards it.
        if (btn.hasAttribute("data-spatial-apply")) {
          this._spatialDraft = false;
          this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "commit", crs: this.getAttribute("crs") || "", count: this.getAttribute("count") || "", validation: this.getAttribute("validation") || "" } }));
          this.render();
          return;
        }
        if (btn.hasAttribute("data-spatial-cancel")) {
          this._spatialDraft = false;
          this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "cancel" } }));
          this.render();
          return;
        }
        if (btn.classList.contains("c-spatial-filter__clear-all")) {
          this.classList.remove("c-spatial-filter--active");
          Array.from(this.querySelectorAll(".c-spatial-filter__mode")).forEach((b) => b.setAttribute("aria-pressed", "false"));
          // R24-43: clear the persisted mode + active fields so a re-render
          // cannot restore the old selection.
          this._spatialActive = false;
          this._spatialMode = null;
          this._spatialDraft = false;
          this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true, detail: {} }));
          this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "clear-all" } }));
          return;
        }
        const modeBtn = btn.closest(".c-spatial-filter__mode");
        if (!modeBtn) return;
        const mode = modeBtn.dataset.mode || modeBtn.textContent.trim();
        if (mode === "clear") {
          this.classList.remove("c-spatial-filter--active");
          Array.from(this.querySelectorAll(".c-spatial-filter__mode")).forEach((b) => b.setAttribute("aria-pressed", "false"));
          this._spatialActive = false;
          this._spatialMode = null;
          this.dispatchEvent(new CustomEvent("contour:clear", { bubbles: true, composed: true, detail: {} }));
          return;
        }
        this.classList.add("c-spatial-filter--active");
        Array.from(this.querySelectorAll(".c-spatial-filter__mode")).forEach((b) => b.setAttribute("aria-pressed", String(b === modeBtn)));
         // Persist mode/active in private fields to survive re-render.
        this._spatialActive = true;
        this._spatialMode = mode;
        // R34-166: a drawn shape is a draft until Apply; show the commit/cancel
        // controls and announce the draft.
        this._spatialDraft = true;
        this.dispatchEvent(new CustomEvent("contour:draw-start", { bubbles: true, composed: true, detail: { mode } }));
        this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "draw-start", mode } }));
        this.render();
      });
      this.addEventListener("change", (e) => {
        const select = e.target;
        if (select && select.classList.contains("c-spatial-filter__operator-select")) {
          this.setAttribute("operator", select.value);
          this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "operator", operator: select.value } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const modes = Array.from(this.querySelectorAll(".c-spatial-filter__mode"));
        navKey(e, modes, { wrap: false, onKey: () => { document.activeElement.click(); } });
      });
    }
  }
  define("contour-spatial-filter", ContourSpatialFilter);
