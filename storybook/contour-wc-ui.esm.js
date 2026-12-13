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
 * Avatar: a circular avatar with initials (from `name`) or an image (`src`),
 * optional size/variant modifiers and a status dot. Attributes: `name`, `size`,
 * `variant`, `src`, `status`.
 */
class ContourAvatar extends ContourBase {
    static get observed() { return ["name", "size", "variant", "src", "status"]; }
    static get properties() { return { name: { attribute: "name" }, size: { attribute: "size" }, variant: { attribute: "variant" }, src: { attribute: "src" }, status: { attribute: "status" } }; }
    render() {
      this.classList.add("c-avatar");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-avatar--")) this.classList.remove(c); });
      const name = this.getAttribute("name");
      const size = this.getAttribute("size");
      if (size) this.classList.add("c-avatar--" + size);
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-avatar--" + variant);
      const oldImg = this.querySelector("img.c-avatar__img");
      if (oldImg) oldImg.remove();
      const oldDot = this.querySelector(".c-avatar__status");
      if (oldDot) oldDot.remove();
      const src = this.getAttribute("src");
      if (src) {
        this.textContent = "";
        const img = document.createElement("img");
        img.className = "c-avatar__img";
        img.src = src;
        img.alt = name || "";
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", () => {
          img.remove();
          if (name) {
            const initials = name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
            this.textContent = initials;
          }
        });
        this.appendChild(img);
      } else if (name) {
        const initials = name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
        if (!this.querySelector("img.c-avatar__img")) {
        }
        this.textContent = initials;
      }
      const status = this.getAttribute("status");
      if (status) {
        const dot = document.createElement("span");
        dot.className = "c-avatar__status c-avatar__status--" + status;
        dot.setAttribute("aria-hidden", "true");
        this.appendChild(dot);
      }
    }
  }
  define("contour-avatar", ContourAvatar);
/**
 * Badge: a small status label with variant/size modifiers and an optional
 * removable (×) button. Attributes: `variant`, `label`, `size`, `removable`.
 */
class ContourBadgeFull extends ContourBase {
    static get observed() { return ["variant", "label", "size", "removable"]; }
    static get properties() { return { variant: { attribute: "variant" }, label: { attribute: "label" }, size: { attribute: "size" }, removable: { attribute: "removable", type: Boolean } }; }
    render() {
      this.classList.add("c-badge");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-badge--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-badge--" + variant);
      const size = this.getAttribute("size");
      if (size) this.classList.add("c-badge--" + size);
      const label = this.getAttribute("label");
      if (label) {
        let textNode = null;
        for (const n of this.childNodes) { if (n.nodeType === 3) { textNode = n; break; } }
        if (textNode) textNode.nodeValue = label;
        else this.insertBefore(document.createTextNode(label), this.firstChild);
      }
      if (flagOn(this, "removable")) {
        this.ensure(".c-badge__remove", () => {
          const btn = document.createElement("button");
          btn.className = "c-badge__remove";
          btn.type = "button";
          btn.setAttribute("aria-label", labelText(this, "remove", "Remove"));
          btn.textContent = "×";
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-badge__remove");
        if (btn) btn.remove();
      }
    }
    enhance() {
      wireRemovable(this);
    }
  }
  define("contour-badge", ContourBadgeFull);
/**
 * Chip: a compact status pill with `key`/`value` text and a variant modifier.
 * Attributes: `variant`, `key`, `value`.
 */
class ContourChipFull extends ContourBase {
    static get observed() { return ["variant", "key", "value", "live"]; }
    static get properties() { return { variant: { attribute: "variant" }, key: { attribute: "key" }, value: { attribute: "value" }, live: { attribute: "live", type: Boolean } }; }
    render() {
      this.classList.add("c-chip");
      if (flagOn(this, "live") && !this.hasAttribute("role")) this.setAttribute("role", "status");
      else if (!flagOn(this, "live") && this.getAttribute("role") === "status" && this._autoChipRole) this.removeAttribute("role");
      this._autoChipRole = flagOn(this, "live");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-chip--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-chip--" + variant);
      const key = this.getAttribute("key");
      const value = this.getAttribute("value");
      if (key) {
        const k = this.ensure(".c-chip__key", () => { const el = document.createElement("span"); el.className = "c-chip__key"; return el; });
        k.textContent = key;
      } else {
        const k = this.querySelector(".c-chip__key");
        if (k) k.remove();
      }
      if (value) {
        const v = this.ensure(".c-chip__value", () => { const el = document.createElement("span"); el.className = "c-chip__value"; return el; });
        v.textContent = value;
      } else {
        const v = this.querySelector(".c-chip__value");
        if (v) v.remove();
      }
    }
  }
  define("contour-chip", ContourChipFull);
/**
 * Tag: a removable status label with a variant modifier. Attributes: `label`,
 * `removable`, `variant`.
 */
class ContourTag extends ContourBase {
    static get observed() { return ["label", "removable", "variant", "live"]; }
    static get properties() { return { label: { attribute: "label" }, removable: { attribute: "removable", type: Boolean }, variant: { attribute: "variant" }, live: { attribute: "live", type: Boolean } }; }
    render() {
      this.classList.add("c-tag");
      if (flagOn(this, "live") && !this.hasAttribute("role")) this.setAttribute("role", "status");
      else if (!flagOn(this, "live") && this.getAttribute("role") === "status" && this._autoTagRole) this.removeAttribute("role");
      this._autoTagRole = flagOn(this, "live");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-tag--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-tag--" + variant);
      const label = this.getAttribute("label");
      if (label) {
        let textNode = null;
        for (const n of this.childNodes) {
          if (n.nodeType === 3) { textNode = n; break; }
        }
        if (textNode) textNode.nodeValue = label + " ";
        else this.insertBefore(document.createTextNode(label + " "), this.firstChild);
      }
      if (flagOn(this, "removable")) {
        this.ensure(".c-tag__remove", () => {
          const btn = document.createElement("button");
          btn.className = "c-tag__remove";
          btn.type = "button";
          btn.setAttribute("aria-label", labelText(this, "remove", "Remove"));
          btn.textContent = "×";
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-tag__remove");
        if (btn) btn.remove();
      }
    }
    enhance() {
      wireRemovable(this);
    }
  }
  define("contour-tag", ContourTag);
/**
 * Dot: a small status indicator with variant and live states. Attributes:
 * `variant`, `live`.
 */
class ContourDot extends ContourBase {
    static get observed() { return ["variant", "live"]; }
    static get properties() { return { variant: { attribute: "variant" }, live: { attribute: "live", type: Boolean } }; }
    render() {
      this.classList.add("c-dot");
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "status indicator");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-dot--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-dot--" + variant);
      if (flagOn(this, "live")) this.classList.add("c-dot--live"); else this.classList.remove("c-dot--live");
    }
  }
  define("contour-dot", ContourDot);
/**
 * Pill: a rounded status label with live state and variant modifier.
 * Attributes: `label`, `live`, `variant`.
 */
class ContourPill extends ContourBase {
    static get observed() { return ["label", "live", "variant"]; }
    static get properties() { return { label: { attribute: "label" }, live: { attribute: "live", type: Boolean }, variant: { attribute: "variant" } }; }
    render() {
      this.classList.add("c-pill");
      if (flagOn(this, "live") && !this.hasAttribute("role")) this.setAttribute("role", "status");
      else if (!flagOn(this, "live") && this.getAttribute("role") === "status" && this._autoPillRole) this.removeAttribute("role");
      this._autoPillRole = flagOn(this, "live");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-pill--")) this.classList.remove(c); });
      const variant = this.getAttribute("variant");
      if (variant) this.classList.add("c-pill--" + variant);
      const label = this.getAttribute("label");
      if (label) {
        this.textContent = label;
      }
      if (flagOn(this, "live")) this.classList.add("c-pill--live"); else this.classList.remove("c-pill--live");
    }
  }
  define("contour-pill", ContourPill);
/**
 * Kbd: a keyboard key display. Attribute: `key`.
 */
class ContourKbd extends ContourBase {
    static get observed() { return ["key"]; }
    static get properties() { return { key: { attribute: "key" } }; }
    render() {
      this.classList.add("c-kbd");
      const key = this.getAttribute("key");
      if (key) {
        this.textContent = key;
      }
    }
  }
  define("contour-kbd", ContourKbd);
/**
 * Spinner: a loading indicator with size modifier. Attribute: `size`.
 */
class ContourSpinner extends ContourBase {
    static get observed() { return ["size"]; }
    static get properties() { return { size: { attribute: "size" } }; }
    render() {
      this.classList.add("c-spinner");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-spinner--")) this.classList.remove(c); });
      const size = this.getAttribute("size");
      if (size) this.classList.add("c-spinner--" + size);
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "loading", "Loading"));
    }
  }
  define("contour-spinner", ContourSpinner);
/**
 * Skeleton: a loading placeholder with size and shimmer options. Attributes:
 * `variant` (`text`, `title`, `text-short`, `circle`, `rect`), `lines` (a
 * multi-line text placeholder) and `shimmer`. `size` is the older alias for
 * `variant`.
 *
 * `lines="3"` renders three stacked bars instead of one; the children are
 * themselves `.c-skeleton`, so they reuse the bar paint and shimmer and the
 * host becomes a transparent stack. A skeleton is decorative: the host carries
 * `aria-hidden`, so a screen reader hears the loading state from its live
 * region, never a row of empty boxes.
 */
class ContourSkeleton extends ContourBase {
    static get observed() { return ["size", "variant", "lines", "shimmer"]; }
    static get properties() { return { size: { attribute: "size" }, variant: { attribute: "variant" }, lines: { attribute: "lines", type: Number }, shimmer: { attribute: "shimmer", type: Boolean } }; }
    render() {
      this.classList.add("c-skeleton");
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-skeleton--")) this.classList.remove(c); });
      // `variant` is the semantic name; `size` is the older alias for the same
      // modifier class, kept so existing markup (size="title") keeps working.
      const variant = this.getAttribute("variant") || this.getAttribute("size");
      if (variant) this.classList.add("c-skeleton--" + variant);
      if (!this.hasAttribute("aria-hidden")) this.setAttribute("aria-hidden", "true");
      const shimmer = this.getAttribute("shimmer");
      const isStatic = !flagOn(this, "shimmer") || shimmer === "off";
      if (isStatic) this.classList.add("c-skeleton--static");
      const lines = parseInt(this.getAttribute("lines") || "0", 10) || 0;
      Array.from(this.querySelectorAll(":scope > .c-skeleton")).forEach((n) => n.remove());
      if (lines > 1) {
        this.classList.add("c-skeleton--lines");
        for (let i = 0; i < lines; i++) {
          const line = document.createElement("div");
          line.className = "c-skeleton" + (isStatic ? " c-skeleton--static" : "");
          line.setAttribute("aria-hidden", "true");
          this.appendChild(line);
        }
      }
    }
  }
  define("contour-skeleton", ContourSkeleton);
/**
 * Mark: a highlighted text marker. No attributes.
 */
class ContourMark extends ContourBase {
    static get observed() { return ["src", "icon", "label"]; }
    static get properties() { return { src: { attribute: "src" }, icon: { attribute: "icon" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-mark");
      // Span-vs-SVG boundary: inline when wrapping SVG, block when standalone; inline-grid keeps it inline-level.
      const src = this.getAttribute("src") || this.getAttribute("icon");
      if (src) {
        // SVG namespace required; createElement("svg") makes HTMLUnknownElement whose <use> never resolves.
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        setHTML(svg, '<use href="' + safeHref(src) + '" />');
        this.appendChild(svg);
      }
      const label = this.getAttribute("label");
      if (label && !this.querySelector("[data-mark-label]")) {
        const span = document.createElement("span");
        span.className = "c-mark__label";
        span.setAttribute("data-mark-label", "");
        span.textContent = label;
        this.appendChild(span);
      }
    }
  }
  define("contour-mark", ContourMark);
/**
 * Loading: a spinner wrapped in a container. No attributes.
 */
class ContourLoading extends ContourBase {
    static get observed() { return ["label"]; }
    static get properties() { return { label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-loading");
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      if (!this.hasAttribute("aria-live")) this.setAttribute("aria-live", "polite");
      this.ensure(".c-spinner", () => { const el = document.createElement("span"); el.className = "c-spinner"; el.setAttribute("aria-hidden", "true"); return el; });
      // Status region needs a label to announce; visually hidden keeps spinner visual.
      const label = this.getAttribute("label") || "Loading";
      let text = this.querySelector("[data-loading-label]");
      if (!text) { text = document.createElement("span"); text.className = "visually-hidden"; text.setAttribute("data-loading-label", ""); this.appendChild(text); }
      text.textContent = label;
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
    }
  }
  define("contour-loading", ContourLoading);
/**
 * Elevation profile: a filled area + line of elevation over distance, with an
 * accessible data table and a selection event.
 *
 * Contract (U-16) — all inputs are JSON attribute strings:
 * - `points`: the primary profile — an array of samples. A sample is a number
 *   (elevation at an even distance index), a `[distance, elevation]` pair, or an
 *   object `{ d|distance|x, e|elevation|y }`.
 * - `series`: an array of profiles `{ label?, unit?, points }` for comparison;
 *   when present it overrides `points`.
 * - `unit`: elevation unit label (`m`, `ft`, …), default `m`.
 * - `distance-unit`: distance unit label (`km`, `mi`, …), default `km`.
 * - `color`: CSS colour for the primary line/area (safeColor-guarded).
 * Selecting a point (pointer move / click) emits `contour:elevation-select` with
 * `{ index, distance, elevation, series, unit }` so a host geometry adapter can
 * read the profile without owning the rendering.
 */
class ContourElevation extends ContourBase {
    static get observed() { return ["points", "series", "unit", "distance-unit", "label", "title", "color", "empty", "path"]; }
    static get properties() { return { points: { attribute: "points" }, series: { attribute: "series" }, unit: { attribute: "unit" }, "distance-unit": { attribute: "distance-unit" }, label: { attribute: "label" }, title: { attribute: "title" }, color: { attribute: "color" }, path: { attribute: "path" } }; }
    static normalizePoints(raw) {
      const out = [];
      (Array.isArray(raw) ? raw : []).forEach((p, i) => {
        let d, e;
        if (typeof p === "number") { d = i; e = p; }
        else if (Array.isArray(p)) { d = Number(p[0]); e = Number(p[1]); }
        else if (p && typeof p === "object") { d = Number(p.d ?? p.distance ?? p.x ?? i); e = Number(p.e ?? p.elevation ?? p.y); }
        if (Number.isFinite(d) && Number.isFinite(e)) out.push({ d, e });
      });
      return out;
    }
    // R37-028: the optional `path` attribute carries the geographic samples the
    // elevation profile was sampled from, one shape only:
    //   [{ distance, lat, lng }, ...]   (distance in the same units as `points`)
    // It lets a host geometry adapter lift a profile selection to a map
    // coordinate. `d`/`lat`/`lng` aliases are not accepted — one documented
    // shape keeps the consumer contract explicit.
    static parsePath(raw) {
      if (!raw) return null;
      let arr = null;
      try { arr = JSON.parse(raw); } catch (e) { warnBadJson(this, "path", e); return null; }
      if (!Array.isArray(arr)) return null;
      const out = arr.map((p) => ({ distance: Number(p.distance), lat: Number(p.lat), lng: Number(p.lng) })).filter((p) => Number.isFinite(p.distance) && Number.isFinite(p.lat) && Number.isFinite(p.lng));
      return out.length ? out : null;
    }
    // Linear-interpolate lat/lng along the path at a given distance; clamps to
    // the nearest endpoint outside the path's distance range.
    static interpPath(path, d) {
      if (!path || !path.length) return null;
      if (d <= path[0].distance) return { lat: path[0].lat, lng: path[0].lng };
      const last = path[path.length - 1];
      if (d >= last.distance) return { lat: last.lat, lng: last.lng };
      for (let i = 0; i < path.length - 1; i++) {
        const a = path[i], b = path[i + 1];
        if (d >= a.distance && d <= b.distance) {
          const span = b.distance - a.distance;
          const t = span > 0 ? (d - a.distance) / span : 0;
          return { lat: a.lat + t * (b.lat - a.lat), lng: a.lng + t * (b.lng - a.lng) };
        }
      }
      return null;
    }
    render() {
      // .c-elevation carries --shadow-md (one ramp step); this raises the surface.
      this.classList.add("c-elevation");
      const unit = this.getAttribute("unit") || "m";
      const dUnit = this.getAttribute("distance-unit") || "km";
      // Build the profile list: `series` (array) overrides a single `points`.
      let profiles = [];
      const rawSeries = this.getAttribute("series");
      if (rawSeries) { try { const s = JSON.parse(rawSeries); if (Array.isArray(s)) profiles = s; } catch (e) { warnBadJson(this, "series", e); } }
      if (!profiles.length) {
        const rawPoints = this.getAttribute("points");
        let pts = [];
        if (rawPoints) { try { const p = JSON.parse(rawPoints); pts = ContourElevation.normalizePoints(p); } catch (e) { warnBadJson(this, "points", e); } }
        if (pts.length) profiles = [{ points: pts }];
      }
      profiles = profiles.map((s, i) => ({ label: (s && s.label) || labelText(this, "profile", "Profile") + " " + (i + 1), unit: (s && s.unit) || unit, points: ContourElevation.normalizePoints(s && s.points) })).filter((s) => s.points.length);
      if (!profiles.length) { renderEmpty(this, "elevation"); return; }
      // Shared domains across every profile so overlays align.
      let dMin = Infinity, dMax = -Infinity, eMin = Infinity, eMax = -Infinity;
      profiles.forEach((s) => s.points.forEach((p) => { if (p.d < dMin) dMin = p.d; if (p.d > dMax) dMax = p.d; if (p.e < eMin) eMin = p.e; if (p.e > eMax) eMax = p.e; }));
      if (dMax === dMin) dMax = dMin + 1;
      if (eMax === eMin) { eMax = eMin + 1; eMin = eMin - 1; }
      const W = 300, H = 120;
      const x = (d) => ((d - dMin) / (dMax - dMin)) * W;
      const y = (e) => H - ((e - eMin) / (eMax - eMin)) * H;
      const primary = this.getAttribute("color") ? safeColor(this.getAttribute("color")) : null;
      const frag = document.createDocumentFragment();
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      svg.classList.add("c-elevation__svg");
      profiles.forEach((s, si) => {
        const color = si === 0 && primary ? primary : `var(--chart-${(si % 12) + 1})`;
        const line = s.points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.d).toFixed(2)} ${y(p.e).toFixed(2)}`).join(" ");
        if (si === 0) {
          const area = document.createElementNS("http://www.w3.org/2000/svg", "path");
          area.setAttribute("class", "c-elevation__area");
          area.style.setProperty("--c", color);
          area.setAttribute("d", `${line} L${x(s.points[s.points.length - 1].d).toFixed(2)} ${H} L${x(s.points[0].d).toFixed(2)} ${H} Z`);
          svg.appendChild(area);
        }
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("class", "c-elevation__line");
        path.style.setProperty("--c", color);
        path.setAttribute("d", line);
        svg.appendChild(path);
      });
      frag.appendChild(svg);
      const plot = this.ensure(".c-elevation__plot", () => { const el = document.createElement("div"); el.className = "c-elevation__plot"; return el; });
      this.keepNode(plot);
      plot.replaceChildren(frag);
      // Axis readout: distance ends + elevation min/max, with units.
      const axis = this.ensure(".c-elevation__axis", () => { const el = document.createElement("div"); el.className = "c-elevation__axis"; return el; });
      axis.innerHTML = "";
      const mk = (t) => { const s = document.createElement("span"); s.textContent = t; return s; };
      axis.append(mk(formatValue(dMin) + " " + dUnit), mk(formatValue((dMin + dMax) / 2) + " " + dUnit), mk(formatValue(dMax) + " " + dUnit));
      // Selection marker (primary profile), positioned by fraction.
      const marker = this.ensure(".c-elevation__marker", () => { const el = document.createElement("div"); el.className = "c-elevation__marker"; el.setAttribute("aria-hidden", "true"); return el; });
      marker.hidden = true;
      // Accessible data table (visually hidden): distance + elevation per profile.
      let table = this.querySelector(".c-elevation__data-table");
      if (!table) { table = document.createElement("table"); table.className = "c-elevation__data-table visually-hidden"; this.appendChild(table); }
      table.innerHTML = "";
      const cap = document.createElement("caption");
      cap.textContent = this.getAttribute("title") || this.getAttribute("aria-label") || labelText(this, "elevation-profile", "Elevation profile");
      table.appendChild(cap);
      const thead = document.createElement("thead");
      const hr = document.createElement("tr");
      const h0 = document.createElement("th"); h0.setAttribute("scope", "col"); h0.textContent = labelText(this, "distance", "Distance") + " (" + dUnit + ")"; hr.appendChild(h0);
      profiles.forEach((s) => { const h = document.createElement("th"); h.setAttribute("scope", "col"); h.textContent = s.label + " (" + s.unit + ")"; hr.appendChild(h); });
      thead.appendChild(hr); table.appendChild(thead);
      const tbody = document.createElement("tbody");
      const n = Math.max(...profiles.map((s) => s.points.length));
      for (let i = 0; i < n; i++) {
        const tr = document.createElement("tr");
        const td0 = document.createElement("th"); td0.setAttribute("scope", "row");
        const dp = profiles[0].points[i];
        td0.textContent = dp ? formatValue(dp.d) : ""; tr.appendChild(td0);
        profiles.forEach((s) => { const td = document.createElement("td"); const p = s.points[i]; td.textContent = p ? formatValue(p.e) : ""; tr.appendChild(td); });
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      // Store the primary profile for the selection handler.
      this._elevationPrimary = profiles[0];
      this._elevationDomain = { dMin, dMax };
      this._elevationPath = ContourElevation.parsePath(this.getAttribute("path"));
    }
    enhance() {
      if (this._wiredElevation) return;
      this._wiredElevation = true;
      const select = (clientX) => {
        const plot = this.querySelector(".c-elevation__plot");
        const prof = this._elevationPrimary;
        const dom = this._elevationDomain;
        if (!plot || !prof || !dom || !prof.points.length) return;
        const rect = plot.getBoundingClientRect();
        if (!rect.width) return;
        const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const targetD = dom.dMin + frac * (dom.dMax - dom.dMin);
        let best = 0, bestDiff = Infinity;
        prof.points.forEach((p, i) => { const diff = Math.abs(p.d - targetD); if (diff < bestDiff) { bestDiff = diff; best = i; } });
        const p = prof.points[best];
        const marker = this.querySelector(".c-elevation__marker");
        if (marker) { marker.hidden = false; marker.style.left = (frac * 100).toFixed(3) + "%"; }
        // R37-028: lift the profile selection to a map coordinate when a `path`
        // is authored. `lat`/`lng` are additive detail keys — consumers that
        // only read index/distance/elevation are unaffected.
        const latLng = this._elevationPath ? ContourElevation.interpPath(this._elevationPath, p.d) : null;
        this.dispatchEvent(new CustomEvent("contour:elevation-select", { bubbles: true, composed: true, detail: { index: best, distance: p.d, elevation: p.e, series: prof.label, unit: prof.unit, ...(latLng ? { lat: latLng.lat, lng: latLng.lng } : {}) } }));
      };
      this.addEventListener("pointermove", (e) => select(e.clientX));
      this.addEventListener("click", (e) => select(e.clientX));
    }
  }
  define("contour-elevation", ContourElevation);
/**
 * FilterPill: a key/value filter chip with an optional remove button.
 * Attributes: `key`, `value`, `removable`.
 */
class ContourFilterPill extends ContourBase {
    static get observed() { return ["key", "value", "removable"]; }
    static get properties() { return { key: { attribute: "key" }, value: { attribute: "value" }, removable: { attribute: "removable", type: Boolean } }; }
    render() {
      this.classList.add("c-filter-pill");
      const key = this.getAttribute("key");
      const value = this.getAttribute("value");
      if (key) {
        const k = this.ensure(".c-filter-pill__key", () => { const el = document.createElement("span"); el.className = "c-filter-pill__key"; return el; });
        k.textContent = key;
      } else {
        const k = this.querySelector(".c-filter-pill__key");
        if (k) k.remove();
      }
      if (value) {
        const v = this.ensure(".c-filter-pill__value", () => { const el = document.createElement("span"); el.className = "c-filter-pill__value"; return el; });
        v.textContent = value;
      } else {
        const v = this.querySelector(".c-filter-pill__value");
        if (v) v.remove();
      }
      if (flagOn(this, "removable")) {
        this.ensure(".c-filter-pill__remove", () => {
          const btn = document.createElement("button");
          btn.className = "c-filter-pill__remove";
          btn.type = "button";
          btn.setAttribute("aria-label", labelText(this, "remove-filter", "Remove filter"));
          btn.textContent = "×";
          return btn;
        });
      } else {
        const btn = this.querySelector(".c-filter-pill__remove");
        if (btn) btn.remove();
      }
    }
    enhance() {
      // Interaction in behaviours.mjs (shared with shadow wrappers) so layers can't drift.
      wireRemovable(this);
    }
  }
  define("contour-filter-pill", ContourFilterPill);
/**
 * Datamark: a data value display with optional unit and label. Attributes:
 * `value`, `unit`, `label`, `format`, `locale`.
 */
class ContourDatamark extends ContourBase {
    static get observed() { return ["value", "unit", "label", "format", "locale"]; }
    static get properties() { return { value: { attribute: "value" }, unit: { attribute: "unit" }, label: { attribute: "label" }, format: { attribute: "format" }, locale: { attribute: "locale" } }; }
    render() {
      this.classList.add("c-datamark");
      // Guide sets value on this element; read value, not only label.
      const value = this.getAttribute("value");
      const unit = this.getAttribute("unit");
      const label = this.getAttribute("label");
      const format = this.getAttribute("format");
      const locale = this.getAttribute("locale");
      const text = value || label;
      if (text) {
        const formatted = value ? formatValue(value, format, locale, unit) : text;
        this.textContent = formatted;
        if (unit && value) {
          const u = document.createElement("span");
          u.className = "u-subtle";
          u.textContent = " " + unit;
          this.appendChild(u);
        }
      }
    }
  }
  define("contour-datamark", ContourDatamark);
/**
 * DestructiveHint: a text hint for destructive actions. Attribute: `text`.
 */
class ContourDestructiveHint extends ContourBase {
    static get observed() { return ["text"]; }
    static get properties() { return { text: { attribute: "text" } }; }
    render() {
      this.classList.add("c-destructive-hint");
      const text = this.getAttribute("text");
      if (text) this.textContent = text;
    }
  }
  define("contour-destructive-hint", ContourDestructiveHint);
/**
 * IconBadge: an icon from the sprite (i-* convention) with a warning if the
 * name doesn't match. Attribute: `icon`.
 */
class ContourIconBadge extends ContourBase {
    static get observed() { return ["icon"]; }
    static get properties() { return { icon: { attribute: "icon" } }; }
    render() {
      this.classList.add("c-icon-badge");
      const icon = this.getAttribute("icon");
      if (icon) {
        const sanitized = String(icon).replace(/[^a-zA-Z0-9_-]/g, "");
        if (sanitized && !sanitized.startsWith("i-")) {
          // Warn if icon name doesn't follow i-* convention.
          if (typeof console !== "undefined" && console.warn) {
            console.warn("ContourIconBadge: icon '" + icon + "' may not exist in the sprite (expected i-* name).");
          }
        }
        const existing = this.querySelector("svg");
        const svg = existing || document.createElementNS("http://www.w3.org/2000/svg", "svg");
        if (!existing) {
          svg.setAttribute("aria-hidden", "true");
          const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
          use.setAttribute("href", "#" + sanitized);
          svg.appendChild(use);
          this.appendChild(svg);
        } else {
          const use = svg.querySelector("use");
          if (use) use.setAttribute("href", "#" + sanitized);
        }
      } else {
        const svg = this.querySelector("svg");
        if (svg) svg.remove();
      }
    }
  }
  define("contour-icon-badge", ContourIconBadge);
/**
 * LiveBadge: a connection status badge with state/live modifiers and label.
 * Attributes: `label`, `state`, `live`.
 */
class ContourLiveBadge extends ContourBase {
    static get observed() { return ["label", "state", "live", "wake-lock", "unread", "data-no-badge"]; }
    static get properties() { return { label: { attribute: "label" }, state: { attribute: "state" }, live: { attribute: "live", type: Boolean }, "wake-lock": { attribute: "wake-lock", type: Boolean }, unread: { attribute: "unread", type: Number } }; }
    enhance() {
      // R37-077/078: opt-in device bindings. wake-lock keeps the screen on
      // while live (auto-releases on hide); unread drives the app badge.
      if (this.hasAttribute("wake-lock") && !this._wakeRelease) {
        this._wakeRelease = wakeLock(this);
        onDispose(this, () => { if (this._wakeRelease) { this._wakeRelease(); this._wakeRelease = null; } });
      }
      const unread = Number(this.getAttribute("unread"));
      if (Number.isFinite(unread)) setBadge(unread, this);
    }
    render() {
      this.classList.add("c-live-badge");
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      // Remove previous state modifiers.
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-live-badge--")) this.classList.remove(c); });
      const state = this.getAttribute("state");
      if (state) {
        this.classList.add("c-live-badge--" + state);
      } else if (flagOn(this, "live")) {
        this.classList.add("c-live-badge--connected");
      }
      const label = this.getAttribute("label");
      if (label && !this.hasChildNodes()) this.textContent = label;
    }
  }
  define("contour-live-badge", ContourLiveBadge);

/**
 * SkeletonGroup: a group of N skeleton placeholders. Attributes: `count`, `size`, `shimmer`.
 */
class ContourSkeletonGroup extends ContourBase {
    static get observed() { return ["count", "size", "shimmer", "variant", "variants"]; }
    static get properties() { return { count: { attribute: "count", type: Number }, size: { attribute: "size" }, variant: { attribute: "variant" }, variants: { attribute: "variants" }, shimmer: { attribute: "shimmer", type: Boolean } }; }
    render() {
      this.classList.add("c-skeleton-group");
      const count = Math.max(0, parseInt(this.getAttribute("count") || "3", 10) || 3);
      const size = this.getAttribute("size");
      const shimmer = this.getAttribute("shimmer");
      Array.from(this.querySelectorAll(".c-skeleton")).forEach((n) => n.remove());
      // Proportions (P18): `variants` (JSON/comma per-item) or single `variant` picks title/text/text-short/circle/rect per item.
      let variants = null;
      const vRaw = this.getAttribute("variants");
      if (vRaw) { try { const v = JSON.parse(vRaw); if (Array.isArray(v)) variants = v.map(String); } catch (e) { variants = vRaw.split(",").map((x) => x.trim()); } }
      const singleVariant = this.getAttribute("variant");
      for (let i = 0; i < count; i++) {
        const sk = document.createElement("div");
        sk.className = "c-skeleton";
        const variant = (variants && variants[i]) || singleVariant;
        if (variant) sk.classList.add("c-skeleton--" + variant);
        if (size) sk.classList.add("c-skeleton--" + size);
        // Same rule as contour-skeleton: placeholder is decorative, aria-hidden avoids noise.
        sk.setAttribute("aria-hidden", "true");
        if (!flagOn(this, "shimmer") || shimmer === "off") sk.classList.add("c-skeleton--static");
        else sk.classList.remove("c-skeleton--static");
        this.appendChild(sk);
      }
    }
  }
  define("contour-skeleton-group", ContourSkeletonGroup);
/**
 * Avatar Group: web component wrapper.
 * Attributes: `items`, `max`.
 */
class ContourAvatarGroup extends ContourBase {
    static get observed() { return ["items", "max"]; }
    static get properties() { return { items: { attribute: "items" }, max: { attribute: "max", type: Number } }; }
    render() {
      this.classList.add("c-avatar-group");
      const items = this.getAttribute("items");
      const max = parseInt(this.getAttribute("max") || "4", 10) || 4;
      Array.from(this.querySelectorAll(".c-avatar, .c-avatar-group__overflow")).forEach((n) => n.remove());
      if (items) {
        try {
          const parsed = JSON.parse(items);
          const shown = parsed.slice(0, max);
          shown.forEach((it) => {
            const av = document.createElement("span");
            av.className = "c-avatar";
            const name = typeof it === "string" ? it : (it.name || it.label || "");
            // Match ContourAvatar: initials = first letter of each word ("David Ross" → "DR", not "DA").
            av.textContent = name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
            if (typeof it === "object" && it.color) {
              const safe = safeColor(it.color);
              if (safe) { av.style.background = safe; av.dataset.color = safe; }
            }
            this.appendChild(av);
          });
          if (parsed.length > max) {
            const overflow = document.createElement("span");
            overflow.className = "c-avatar c-avatar-group__overflow";
            const overCount = parsed.length - max;
            overflow.textContent = "+" + overCount;
            overflow.setAttribute("aria-label", "+" + overCount + " more");
            this.appendChild(overflow);
          }
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
    }
  }
  define("contour-avatar-group", ContourAvatarGroup);

/**
 * Divider: web component wrapper.
 * Attributes: `label`, `orientation`.
 */
class ContourDivider extends ContourBase {
    static get observed() { return ["label", "orientation"]; }
    static get properties() { return { label: { attribute: "label" }, orientation: { attribute: "orientation" } }; }
    render() {
      this.classList.add("c-divider");
      if (!this.hasAttribute("role")) this.setAttribute("role", "separator");
      const orientation = this.getAttribute("orientation") || "horizontal";
      this.classList.add("c-divider--" + orientation);
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-divider__label", () => { const el = document.createElement("span"); el.className = "c-divider__label"; return el; });
        l.textContent = label;
      }
    }
  }
  define("contour-divider", ContourDivider);

/**
 * Status Light: web component wrapper.
 * Attributes: `status`, `label`.
 */
class ContourStatusLight extends ContourBase {
    static get observed() { return ["status", "label"]; }
    static get properties() { return { status: { attribute: "status" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-status-light");
      const status = this.getAttribute("status") || "neutral";
      this.classList.add("c-status-light--" + status);
      // Status light is a labelled graphic: role + name so colour isn't only state carrier.
      if (!this.hasAttribute("role")) this.setAttribute("role", "img");
      const label = this.getAttribute("label");
      if (label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);
      else if (!label && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", status);
      if (label) {
        const l = this.ensure(".c-status-light__label", () => { const el = document.createElement("span"); el.className = "c-status-light__label"; return el; });
        l.textContent = label;
      }
    }
  }
  define("contour-status-light", ContourStatusLight);
/**
 * Badge Overflow: web component wrapper.
 * Attributes: `count`, `max`.
 */
class ContourBadgeOverflow extends ContourBase {
    static get observed() { return ["count", "max"]; }
    static get properties() { return { count: { attribute: "count" }, max: { attribute: "max" } }; }
    render() {
      this.classList.add("c-badge-overflow");
      const count = Number(this.getAttribute("count") || 0);
      const max = Number(this.getAttribute("max") || 3);
      const extra = Math.max(0, count - max);
      // Keep authored children: the component adds the "+N" overflow badge, it
      // does not replace whatever the author put inside.
      const existing = this.querySelector(".c-badge-overflow__more");
      if (existing) existing.remove();
      if (extra > 0) {
        const b = document.createElement("span");
        b.className = "c-badge c-badge-overflow__more";
        b.textContent = "+" + extra;
        this.appendChild(b);
      }
    }
  }
  define("contour-badge-overflow", ContourBadgeOverflow);




/**
 * Tooltip: a popover-triggered tooltip with anchor association, delay, and
 * viewport flip.
 *
 * Contract (U-17): `text` is the tooltip content; `anchor` (a selector, `#id`
 * or CSS) links a trigger element; `trigger` is the event that opens it
 * (`hover` default, or `focus`/`click`); `delay` is the hover delay in ms.
 * Open state: the host gains `is-open` and the native `:popover-open` while
 * shown; it closes on pointer-leave, blur, or Escape. Focus is never moved into
 * a tooltip (it is non-interactive) and returns to the anchor on close.
 */
class ContourTooltip extends ContourBase {
    static get observed() { return ["text", "anchor", "delay", "trigger", "position", "placement"]; }
    static get properties() { return { text: { attribute: "text" }, anchor: { attribute: "anchor" }, delay: { attribute: "delay", type: Number }, trigger: { attribute: "trigger" }, position: { attribute: "position" }, placement: { attribute: "placement" } }; }
    render() {
      this.classList.add("c-tooltip");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "tooltip", "Tooltip"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.hasAttribute("role")) this.setAttribute("role", "tooltip");
      if (!this.id) this.id = contourId("tip");
      const text = this.getAttribute("text");
      if (text !== null && !this.hasChildNodes()) {
        this.textContent = text;
      }
    }
    enhance() {
      if (this._wiredTooltip) return;
      this._wiredTooltip = true;
      // Anchor association: link a trigger element to this tooltip.
      const anchorSel = this.getAttribute("anchor");
      if (anchorSel) {
        let trigger = null;
        if (anchorSel.startsWith("#")) {
          trigger = document.getElementById(anchorSel.slice(1));
        } else {
          trigger = document.querySelector(anchorSel);
        }
        if (trigger) {
          trigger.setAttribute("popovertarget", this.id || (this.id = contourId("tip")));
          trigger.setAttribute("aria-describedby", this.id);
        }
      }
      const delayMs = (this.delay && this.delay > 0) ? this.delay : 0;
      // CSS anchor positioning so tooltip anchors to trigger, not (0,0).
      const tipAnchorSel = this.getAttribute("anchor");
      let anchorEl = null;
      if (tipAnchorSel) {
        anchorEl = tipAnchorSel.startsWith("#") ? document.getElementById(tipAnchorSel.slice(1)) : document.querySelector(tipAnchorSel);
      }
      const anchorName = "--tooltip-" + (this.id || (this.id = contourId("tip")));
      const applyAnchor = () => {
        if (anchorEl) {
          anchorEl.style.setProperty("anchor-name", anchorName);
          this.style.setProperty("position-anchor", anchorName);
          // U-42: placement → position-area. `top`/`bottom` flip on the block
          // axis, `left`/`right` on the inline axis; unset keeps the default.
          const raw = (this.getAttribute("position") || this.getAttribute("placement") || "").toLowerCase();
          const placeMap = { top: "block-start", bottom: "block-end", left: "inline-start", right: "inline-end" };
          if (placeMap[raw]) {
            this.style.setProperty("position-area", placeMap[raw]);
            this.style.setProperty("position-try-fallbacks", raw === "top" || raw === "bottom" ? "flip-block" : "flip-inline");
          } else {
            this.style.removeProperty("position-area");
            this.style.removeProperty("position-try-fallbacks");
          }
        }
      };
      applyAnchor();
      // Hoverable grace period (WC 1.4.13): keep tooltip open while pointer moves to it.
      const hasPopover = typeof this.showPopover === "function";
      let showTimer = null;
      let hoverTimer = null;
      const showTooltip = () => {
        if (hasPopover) { try { this.showPopover(); } catch (e) {} }
        else {
          this.classList.add("is-open");
          // Non-popover fallback is position:fixed, so it needs the tooltip z-index rung; the top layer does not.
          this.style.zIndex = "var(--z-tooltip)";
        }
        try { requestAnimationFrame(flipIfNeeded); } catch (e) { flipIfNeeded(); }
      };
      const hideTooltip = () => {
        if (hoverTimer) { clearTimeout(hoverTimer); hoverTimer = null; }
        if (hasPopover) { try { this.hidePopover(); } catch (e) {} }
        else { this.classList.remove("is-open"); this.style.removeProperty("z-index"); }
      };
      const show = () => {
        if (showTimer) clearTimeout(showTimer);
        if (delayMs > 0) showTimer = setTimeout(showTooltip, delayMs);
        else showTooltip();
      };
      const hide = () => {
        if (showTimer) { clearTimeout(showTimer); showTimer = null; }
        // Grace period: keep tooltip open briefly so pointer can reach it (WC 1.4.13).
        if (hoverTimer) clearTimeout(hoverTimer);
        hoverTimer = setTimeout(hideTooltip, 300);
      };
      // Hoverable: cancel hide when pointer enters tooltip.
      this.addEventListener("pointerenter", () => { if (hoverTimer) { clearTimeout(hoverTimer); hoverTimer = null; } });
      this.addEventListener("pointerleave", hide);
      onDispose(this, () => { if (anchorEl) anchorEl.style.removeProperty("anchor-name"); });
      const triggerMode = this.getAttribute("trigger") || "hover";
      const trigger = tipAnchorSel ? (tipAnchorSel.startsWith("#") ? document.getElementById(tipAnchorSel.slice(1)) : document.querySelector(tipAnchorSel)) : null;
       const target = trigger || this;
       const onEnter = () => { if (triggerMode !== "click") show(); };
       const onLeave = () => { if (triggerMode !== "click") hide(); };
       const onFocus = () => { if (triggerMode !== "click") show(); };
       const onBlur = () => { if (triggerMode !== "click") hide(); };
       const onClick = (e) => {
         // A trigger with `popovertarget` toggles natively; our toggle would race it.
         if (trigger && trigger.hasAttribute("popovertarget")) {
           // In hover/focus mode, native click toggle closes tooltip on Enter — suppress it.
           if (triggerMode !== "click" && e && e.preventDefault) e.preventDefault();
           return;
         }
         if (triggerMode === "click" || triggerMode === "hover") {
           if (this.matches(":popover-open")) hide(); else show();
         }
       };
       const onTouchStart = () => { if (triggerMode !== "click") show(); };
       const onTouchEnd = () => { if (triggerMode !== "click") { setTimeout(hide, 1500); } };
       target.addEventListener("mouseenter", onEnter);
       target.addEventListener("mouseleave", onLeave);
       target.addEventListener("focus", onFocus);
       target.addEventListener("blur", onBlur);
       target.addEventListener("click", onClick);
       target.addEventListener("touchstart", onTouchStart, { passive: true });
       target.addEventListener("touchend", onTouchEnd, { passive: true });
       // Placement flip: if the tooltip would overflow the viewport, flip it.
       const flipIfNeeded = () => {
         try {
           const r = this.getBoundingClientRect();
           if (r.right > window.innerWidth) this.classList.add("c-tooltip--flip-x");
           else this.classList.remove("c-tooltip--flip-x");
           if (r.bottom > window.innerHeight) this.classList.add("c-tooltip--flip-y");
           else this.classList.remove("c-tooltip--flip-y");
         } catch (e) {}
       };
       const origShow = show;
       // wrap show to flip after display
       onDispose(this, () => {
         target.removeEventListener("mouseenter", onEnter);
         target.removeEventListener("mouseleave", onLeave);
         target.removeEventListener("focus", onFocus);
         target.removeEventListener("blur", onBlur);
         target.removeEventListener("click", onClick);
         target.removeEventListener("touchstart", onTouchStart);
         target.removeEventListener("touchend", onTouchEnd);
         if (showTimer) clearTimeout(showTimer);
       });
      this.addEventListener("toggle", (e) => {
        const t = e.target;
        if (t && t === this) {
          const open = this.matches(":popover-open");
          wcEmitOverlay(this, open ? "contour:open" : "contour:close", { open });
        }
      });
      // U-87: Escape dismisses the non-popover fallback. A popover:auto
      // tooltip already light-dismisses on Escape natively; the position:fixed
      // fallback does not, so close it here.
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        if (hasPopover) return; // native light-dismiss handles it
        if (this.classList.contains("is-open")) { hideTooltip(); wcEmitOverlay(this, "contour:close", { open: false }); }
      });
      // Canonical contour:open/close emitted from post-flip toggle; beforetoggle would double-fire.
    }
  }
  define("contour-tooltip", ContourTooltip);
/**
 * Progress: a determinate or indeterminate progress bar with value, min/max,
 * paused and pausable states. Attributes: `value`, `label`, `min`, `max`,
 * `paused`, `pausable`.
 */
class ContourProgress extends ContourBase {
    static get observed() { return ["value", "label", "min", "max", "paused", "pausable"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, min: { attribute: "min" }, max: { attribute: "max" }, paused: { attribute: "paused", type: Boolean }, pausable: { attribute: "pausable", type: Boolean } }; }
    render() {
      this.classList.add("c-progress");
      const value = this.getAttribute("value");
      // min/max normalise percentage: value=75 min=50 max=100 is 50%, not 75%.
      const min = this.getAttribute("min");
      const max = this.getAttribute("max");
      const minV = min !== null ? Number(min) : 0;
      const maxV = max !== null ? Number(max) : 100;
      const rangeV = (maxV - minV) || 1;
      // pct must be declared before branches: else-block ReferenceError left screen readers with no value.
      if (value === null) {
        // Indeterminate: no fill, no value announced.
        this.style.removeProperty("--progress");
        this.classList.add("c-progress--indeterminate");
        if (this.getAttribute("aria-valuenow") === this._progressAriaValue) {
          this.removeAttribute("aria-valuenow");
        }
        this.removeAttribute("aria-valuetext");
        this._progressAriaValue = null;
      } else {
        this.classList.remove("c-progress--indeterminate");
        const num = Number(value);
        // Accept 0-1 (fraction) or 0-100 (percentage). <=1 with decimal = fraction; else normalise against min/max.
        let pct;
        if (!Number.isFinite(num)) pct = 0;
        else if (num <= 1 && value.includes(".")) pct = num * 100;
        else pct = ((num - minV) / rangeV) * 100;
        pct = Math.max(0, Math.min(100, pct));
        this.style.setProperty("--progress", String(pct / 100));
        this.style.setProperty("--progress-pct", pct + "%");
        // A quiet acknowledgement at full: the bar gets a one-shot settle
        // pulse (CSS), a "needle reaching the mark" rather than confetti.
        this.classList.toggle("c-progress--complete", pct >= 100);
        // R36-072: normalize fraction form (<=1 with decimal, default 0..100 scale)
        // so aria-valuenow agrees with aria-valuemax="100" and --progress.
        const isFraction = Number.isFinite(num) && num <= 1 && value.includes(".") && min === null && max === null;
        const ariaNow = !Number.isFinite(num) ? minV : (isFraction ? Math.round(pct) : Math.max(minV, Math.min(maxV, num)));
        const prevVal = this._progressAriaValue;
        if (!this.hasAttribute("aria-valuenow") || this.getAttribute("aria-valuenow") === prevVal) {
          this.setAttribute("aria-valuenow", String(ariaNow));
          this._progressAriaValue = String(ariaNow);
        }
        // R34-121: a text channel for the value, so completion is announced as a
        // word (not only a full bar / colour) and the percentage is readable.
        this.setAttribute("aria-valuetext", pct >= 100 ? labelText(this, "complete", "Complete") : Math.round(pct) + "%");
      }
      this.ensure(".c-progress__bar", () => { const el = document.createElement("span"); el.className = "c-progress__bar"; return el; });
       if (!this.hasAttribute("role")) this.setAttribute("role", "progressbar");
       const label = this.getAttribute("label");
       if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", label || "Progress");
      if (min !== null) this.setAttribute("aria-valuemin", min);
      else if (!this.hasAttribute("aria-valuemin")) this.setAttribute("aria-valuemin", "0");
      if (max !== null) this.setAttribute("aria-valuemax", max);
      else if (!this.hasAttribute("aria-valuemax")) this.setAttribute("aria-valuemax", "100");
      // aria-valuenow must sit inside declared min/max, not always 0-100.
      if (this.hasAttribute("aria-valuenow")) {
        const now = Number(this.getAttribute("aria-valuenow"));
        if (Number.isFinite(now)) this.setAttribute("aria-valuenow", String(Math.max(minV, Math.min(maxV, now))));
      }
      if (flagOn(this, "paused")) this.classList.add("c-progress--paused");
      else Array.from(this.classList).forEach((c) => { if (c === "c-progress--paused") this.classList.remove(c); });
      if (flagOn(this, "pausable")) {
        const paused = flagOn(this, "paused");
        const btn = this.ensure(".c-progress__pause", () => {
          const el = document.createElement("button");
          el.className = "c-progress__pause";
          el.type = "button";
          return el;
        });
        btn.setAttribute("aria-label", paused ? "Resume" : "Pause");
        btn.textContent = paused ? "▶" : "⏸";
      } else {
        const btn = this.querySelector(".c-progress__pause");
        if (btn) btn.remove();
      }
    }
    enhance() {
      if (this._wiredProgress) return;
      this._wiredProgress = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-progress__pause") : null;
        if (!btn || !this.contains(btn)) return;
        e.preventDefault();
        const paused = !flagOn(this, "paused");
        this.toggleAttribute("paused", paused);
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { paused } }));
      });
    }
  }
  define("contour-progress", ContourProgress);
/**
 * VersionBanner: a dismissible info banner with message, link and href.
 * Attributes: `message`, `link`, `href`, `dismissible`.
 */
class ContourVersionBannerFull extends ContourBase {
    static get observed() { return ["message", "link", "href", "dismissible"]; }
    static get properties() { return { message: { attribute: "message" }, link: { attribute: "link" }, href: { attribute: "href" }, dismissible: { attribute: "dismissible", type: Boolean } }; }
    render() {
      this.classList.add("c-version-banner");
      if (!this.hasAttribute("role")) this.setAttribute("role", "status");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("message") || "Version banner");
      Array.from(this.children).forEach((n) => n.remove());
      const message = this.getAttribute("message");
      if (message) {
        // createElement("svg") makes HTMLUnknownElement; SVG namespace needed for <use> to render.
        const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        icon.setAttribute("aria-hidden", "true");
        setHTML(icon, '<use href="#i-info" />');
        this.appendChild(icon);
        const span = document.createElement("span");
        span.textContent = message;
        this.appendChild(span);
      }
      const link = this.getAttribute("link");
      const href = this.getAttribute("href");
      if (link && href) {
        const a = document.createElement("a");
        a.className = "c-version-banner__link";
        a.href = safeHref(href);
        a.textContent = link;
        this.appendChild(a);
      }
      if (flagOn(this, "dismissible")) {
        const btn = document.createElement("button");
        btn.className = "c-version-banner__dismiss";
        btn.type = "button";
        btn.setAttribute("aria-label", labelText(this, "dismiss", "Dismiss"));
        btn.textContent = "×";
        this.appendChild(btn);
      }
    }
    enhance() {
      if (this._wiredVersionBanner) return;
      this._wiredVersionBanner = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-version-banner__dismiss") : null;
        if (btn && this.contains(btn)) {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
          this.remove();
        }
      });
    }
  }
  define("contour-version-banner", ContourVersionBannerFull);
/**
 * Banner: a simple message banner with a variant modifier. Attributes:
 * `message`, `variant`.
 */
class ContourBanner extends ContourBase {
    static get observed() { return ["message", "variant"]; }
    static get properties() { return { message: { attribute: "message" }, variant: { attribute: "variant" } }; }
    render() {
      this.classList.add("c-banner");
      const variant = this.getAttribute("variant");
      // Validate variant against supported set so typos silently produce no class (state not conveyed by hue alone).
      const validVariants = ["info", "success", "warning", "danger", "error"];
      Array.from(this.classList).forEach((c) => { if (c.startsWith("c-banner--")) this.classList.remove(c); });
      if (variant && validVariants.includes(variant)) this.classList.add("c-banner--" + variant);
      const icon = statusIcon(variant);
      let ic = this.querySelector(".c-banner__icon");
      if (icon) {
        if (!ic) { ic = document.createElement("span"); ic.className = "c-banner__icon"; }
        setHTML(ic, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + String(icon).replace(/[^a-zA-Z0-9_-]/g, "") + '" /></svg>');
        if (this.firstChild !== ic) this.prepend(ic);
      } else if (ic) {
        ic.remove();
      }
      const message = this.getAttribute("message");
      if (message) {
        const span = this.ensure(".c-banner__message", () => { const el = document.createElement("span"); el.className = "c-banner__message"; return el; });
        span.textContent = message;
      }
    }
  }
  define("contour-banner", ContourBanner);
class ContourPullToRefresh extends ContourBase {
    static get observed() { return ["threshold", "resistance"]; }
    static get properties() { return { threshold: { attribute: "threshold" }, resistance: { attribute: "resistance" } }; }
    render() {
      this.classList.add("c-pull-to-refresh");
      if (!this.hasAttribute("role")) this.setAttribute("role", "region");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "label", "Pull to refresh"));
      const ind = this.ensure(".c-pull-to-refresh__indicator", () => {
        const e = document.createElement("div");
        e.className = "c-pull-to-refresh__indicator";
        return e;
      });
      ind.innerHTML = "";
      const label = document.createElement("span");
      label.className = "c-pull-to-refresh__label";
      label.setAttribute("aria-live", "polite");
      label.textContent = this._ptrError
        ? this._ptrError
        : (this._ptrRefreshing ? labelText(this, "refreshing", "Refreshing…") : labelText(this, "label", "Pull to refresh"));
      ind.appendChild(label);
      // A keyboard-reachable refresh alternative: the gesture is pointer-only,
      // and a control the reader can press must exist anyway (R20 T-25).
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "c-pull-to-refresh__btn";
      btn.textContent = labelText(this, "refresh", "Refresh");
      ind.appendChild(btn);
      if (ind.parentNode !== this) this.prepend(ind);
      this.classList.toggle("is-refreshing", !!this._ptrRefreshing);
      this.classList.toggle("has-error", !!this._ptrError);
      this.setAttribute("aria-busy", String(!!this._ptrRefreshing));
    }
    // Completion is consumer-driven: the consumer calls complete() when its fetch settles, or fail(message); both clear the pull offset.
    complete() {
      this._ptrRefreshing = false;
      this._ptrError = null;
      this.style.removeProperty("--ptr-offset");
      this.requestRender();
    }
    fail(message) {
      this._ptrRefreshing = false;
      this._ptrError = String(message || labelText(this, "error", "Refresh failed"));
      this.style.removeProperty("--ptr-offset");
      this.requestRender();
      this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: { message: this._ptrError } }));
    }
    _refresh() {
      if (this._ptrRefreshing) return;
      this._ptrRefreshing = true;
      this._ptrError = null;
      this.style.removeProperty("--ptr-offset");
      this.requestRender();
      this.dispatchEvent(new CustomEvent("contour:refresh", { bubbles: true, composed: true }));
    }
    enhance() {
      if (this._wiredPullToRefresh) return;
      this._wiredPullToRefresh = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-pull-to-refresh__btn") : null;
        if (btn && this.contains(btn)) this._refresh();
      });
      // Pointer events cover touch AND mouse; the gesture had been touch-only.
      // R34-97 state machine: idle → pulling → (armed | cancelled) → refreshing.
      //  - threshold: `threshold` px of *offset* (post-resistance) arms a refresh.
      //  - resistance: `resistance` (0..1, default 0.6) damps the raw drag; a
      //    higher value resists more. Read live so both knobs are retunable.
      //  - cancel: pointercancel, a drag that reverses (dy<=0) or turns into a
      //    scroll (scrollTop>0) always snaps back and never commits a refresh,
      //    so a navigation/scroll gesture is never hijacked into a reload.
      //  - settle: complete()/fail() are the consumer's promise settle; both
      //    clear the offset. Disconnect mid-pull also clears it (navigation away).
      let startY = 0;
      let pulling = false;
      let offset = 0;
      const resistance = () => {
        const r = parseFloat(this.getAttribute("resistance"));
        return Number.isFinite(r) && r >= 0 && r <= 1 ? r : 0.6;
      };
      const reset = () => {
        pulling = false;
        offset = 0;
        this.style.removeProperty("--ptr-offset");
      };
      this.addEventListener("pointerdown", (e) => {
        if (this._ptrRefreshing || this.scrollTop > 0) return;
        if (pulling) return; // a second pointer mid-pull is not a new gesture
        if (e.target && e.target.closest && e.target.closest(".c-pull-to-refresh__btn")) return;
        startY = e.clientY;
        pulling = true;
        offset = 0;
        try { this.setPointerCapture(e.pointerId); } catch (err) {}
      });
      this.addEventListener("pointermove", (e) => {
        if (!pulling) return;
        const dy = e.clientY - startY;
        // Reverse or scroll: this is navigation, not a pull — cancel outright.
        if (dy <= 0 || this.scrollTop > 0) { reset(); return; }
        offset = Math.min(120, dy * resistance());
        this.style.setProperty("--ptr-offset", offset + "px");
      });
      const end = () => {
        if (!pulling) return;
        const thr = Number(this.getAttribute("threshold")) || 60;
        const armed = offset >= thr;
        reset();
        if (armed) this._refresh();
      };
      this.addEventListener("pointerup", end);
      // A cancelled pointer never commits: snap back without a refresh.
      this.addEventListener("pointercancel", reset);
      // Navigation away mid-pull must not leave a stale offset behind.
      onDispose(this, () => { if (pulling) reset(); });
    }
  }
  define("contour-pull-to-refresh", ContourPullToRefresh);




// Top-layer menu escapes ancestor overflow clips and stacking contexts; popover="manual" keeps dismiss in-component.
function menuPopoverCapable(el) {
  return !!el && typeof el.showPopover === "function" && typeof el.hidePopover === "function";
}
// Place open menu below trigger (above if viewport overflow), aligned to start/end edge.
// Inline styles win over sheet's absolute/inset rules (assume in-tree containing block).
function placeMenu(m, triggerEl, gap, alignEnd) {
  if (!m || !triggerEl) return;
  const r = triggerEl.getBoundingClientRect();
  const mw = m.offsetWidth || 0;
  const mh = m.offsetHeight || 0;
  let top = r.bottom + gap;
  if (top + mh > window.innerHeight && r.top - gap - mh >= 0) top = r.top - gap - mh;
  let left = alignEnd ? r.right - mw : r.left;
  left = Math.max(0, Math.min(left, Math.max(0, window.innerWidth - mw)));
  m.style.position = "fixed";
  m.style.inset = "auto";
  m.style.margin = "0";
  m.style.top = top + "px";
  m.style.left = left + "px";
}
// Fixed menu doesn't scroll with trigger; keep attached while open.
function armMenuReposition(host, m, getTrigger, gap, alignEnd) {
  disarmMenuReposition(host);
  const re = () => { if (!m.hidden) placeMenu(m, getTrigger(), gap, alignEnd); };
  host._menuReposition = re;
  window.addEventListener("scroll", re, true);
  window.addEventListener("resize", re);
}
function disarmMenuReposition(host) {
  const re = host._menuReposition;
  if (!re) return;
  window.removeEventListener("scroll", re, true);
  window.removeEventListener("resize", re);
  host._menuReposition = null;
}
// One open/close path: mirror the `hidden` bit into the top layer and place the menu; without the popover API it keeps in-tree absolute positioning.
function setMenuOpen(host, m, getTrigger, open, alignEnd) {
  if (!m) return;
  if (open) {
    m.hidden = false;
    if (menuPopoverCapable(m)) {
      // Read sheet's gap before :popover-open rules zero margin; prior open left inline margin:0.
      m.style.removeProperty("margin");
      const cs = getComputedStyle(m);
      const gap = parseFloat(cs.marginBlockStart || cs.marginTop) || 0;
      try { m.showPopover(); } catch (e) { /* already open */ }
      placeMenu(m, getTrigger(), gap, alignEnd);
      armMenuReposition(host, m, getTrigger, gap, alignEnd);
    }
  } else {
    if (menuPopoverCapable(m) && m.matches(":popover-open")) { try { m.hidePopover(); } catch (e) { /* already closed */ } }
    disarmMenuReposition(host);
    m.hidden = true;
  }
}

/**
 * Dropdown: a trigger button with a menu of items from JSON `items` or slotted
 * `.c-menu__item` children. Attributes: `label`, `items`.
 */
class ContourDropdown extends ContourBase {
    static get observed() { return ["label", "items", "empty"]; }
    static get properties() { return { label: { attribute: "label" }, items: { attribute: "items" } }; }
    render() {
      this.classList.add("c-dropdown");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "dropdown", "Dropdown"));
      const btn = this.ensure(".c-dropdown__trigger", () => { const el = document.createElement("button"); el.className = "c-dropdown__trigger c-btn c-btn--sm"; el.type = "button"; return el; });
      btn.textContent = this.getAttribute("label") || "Menu";
      // Trigger advertises menu before open: reader hears "has popup menu, collapsed", not "button".
      btn.setAttribute("aria-haspopup", "menu");
      btn.setAttribute("aria-expanded", "false");
      const menu = this.ensure(".c-dropdown__menu", () => { const el = document.createElement("div"); el.className = "c-dropdown__menu c-menu"; el.setAttribute("role", "menu"); el.hidden = true; if (menuPopoverCapable(el)) el.setAttribute("popover", "manual"); return el; });
      if (!menu.id) menu.id = (this.id || contourId("dd")) + "-menu";
      btn.setAttribute("aria-controls", menu.id);
      // Slotted content: authored .c-menu__item children take precedence over JSON `items`.
      const authoredItems = Array.from(this.querySelectorAll(":scope > .c-menu__item"));
      const items = this.getAttribute("items");
      if (authoredItems.length) {
        menu.innerHTML = "";
        authoredItems.forEach((it) => { menu.appendChild(it); });
      } else if (items) {
        const parsed = parseArrayAttr(this, "items", warnBadJson);
        menu.innerHTML = "";
        if (parsed.length === 0) {
          renderEmpty(this, "dropdown");
        } else {
          parsed.forEach((it) => {
            const li = document.createElement("button");
            li.className = "c-menu__item";
            li.type = "button";
            li.setAttribute("role", "menuitem");
            li.textContent = typeof it === "string" ? it : (it.label || it.title || "");
            menu.appendChild(li);
          });
        }
      }
      if (menu.parentNode !== this) this.appendChild(menu);
      if (btn.parentNode !== this) this.insertBefore(btn, menu);
    }
    enhance() {
      if (this._wiredDropdown) return;
      this._wiredDropdown = true;
      const btn = () => this.querySelector(".c-dropdown__trigger");
      const menu = () => this.querySelector(".c-dropdown__menu");
      this.addEventListener("click", (e) => {
        const b = btn();
        const m = menu();
        // Item selection.
        const item = e.target && e.target.closest ? e.target.closest(".c-menu__item") : null;
        if (item && m && m.contains(item) && !m.hidden) {
          const idx = Array.from(m.querySelectorAll(".c-menu__item")).indexOf(item);
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: idx, value: item.textContent } }));
          setMenuOpen(this, m, btn, false, false);
          if (b) { b.setAttribute("aria-expanded", "false"); try { b.focus(); } catch (err) {} }
          return;
        }
        if (e.target === b || (b && b.contains(e.target))) {
          if (m) {
            const open = m.hidden;
            setMenuOpen(this, m, btn, open, false);
            b.setAttribute("aria-expanded", String(open));
            if (open) {
              if (!m.id) m.id = (this.id || contourId("dd")) + "-menu";
              b.setAttribute("aria-controls", m.id);
              const first = m.querySelector(".c-menu__item");
              if (first) try { first.focus(); } catch (err) {}
            }
          }
        }
      });
      const docClick = (e) => {
        const m = menu();
        const b = btn();
        if (m && !m.hidden && !this.contains(e.target)) { setMenuOpen(this, m, btn, false, false); if (b) b.setAttribute("aria-expanded", "false"); }
      };
      this.listen(document, "click", docClick);
      onDispose(this, () => disarmMenuReposition(this));
       const keyHandler = (e) => {
        const m = menu(); const b = btn();
        if (e.key === "Escape" && m && !m.hidden) { e.preventDefault(); e.stopPropagation(); setMenuOpen(this, m, btn, false, false); if (b) { b.setAttribute("aria-expanded", "false"); try { b.focus(); } catch (err) {} } return; }
        // ArrowDown on trigger opens the menu.
        if (e.key === "ArrowDown" && e.target === b && m && m.hidden) { e.preventDefault(); setMenuOpen(this, m, btn, true, false); b.setAttribute("aria-expanded", "true"); if (!m.id) m.id = (this.id || contourId("dd")) + "-menu"; b.setAttribute("aria-controls", m.id); const first = m.querySelector(".c-menu__item"); if (first) try { first.focus(); } catch (err) {} return; }
        if (!m || m.hidden) return;
        const items = Array.from(m.querySelectorAll(".c-menu__item"));
        // Typeahead: filter items as user types.
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const query = (this._ddTypeaheadQuery || "") + e.key.toLowerCase();
          this._ddTypeaheadQuery = query;
          clearTimeout(this._ddTypeaheadTimer);
          this._ddTypeaheadTimer = setTimeout(() => { this._ddTypeaheadQuery = ""; }, 800);
          const match = items.find((it) => it.textContent.toLowerCase().startsWith(query));
          if (match) match.focus();
        }
        navKey(e, items, { wrap: true, enter: false, onKey: (k) => { if (k === "Enter" || k === " ") document.activeElement.click(); } });
      };
      // Focusout close: close menu when focus leaves component.
      const focusoutHandler = (e) => {
        const m = menu();
        if (m && !m.hidden && !this.contains(e.relatedTarget)) {
          setMenuOpen(this, m, btn, false, false);
          const b = btn();
          if (b) b.setAttribute("aria-expanded", "false");
        }
      };
      this.addEventListener("focusout", focusoutHandler);
      onDispose(this, () => this.removeEventListener("focusout", focusoutHandler));
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
    }
  }
  define("contour-dropdown", ContourDropdown);
/**
 * Split Button: web component wrapper.
 * Attributes: `label`, `menu`.
 */
class ContourSplitButton extends ContourBase {
    static get observed() { return ["label", "menu", "empty"]; }
    static get properties() { return { label: { attribute: "label" }, menu: { attribute: "menu" } }; }
    render() {
      this.classList.add("c-split-button");
      const main = this.ensure(".c-split-button__main", () => { const el = document.createElement("button"); el.className = "c-btn c-split-button__main"; el.type = "button"; return el; });
      main.textContent = this.getAttribute("label") || labelText(this, "action", "Action");
      const toggle = this.ensure(".c-split-button__toggle", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--icon c-split-button__toggle"; el.type = "button"; el.setAttribute("aria-label", labelText(this, "more-options", "More options")); el.textContent = "▾"; return el; });
      const menu = this.ensure(".c-split-button__menu", () => { const el = document.createElement("div"); el.className = "c-menu c-split-button__menu"; el.setAttribute("role", "menu"); el.hidden = true; if (menuPopoverCapable(el)) el.setAttribute("popover", "manual"); return el; });
      // The toggle opens a menu: it says so, it owns the state, and it names the
      // node it opens. Without all three a reader hears an unlabelled "▾".
      if (!menu.id) menu.id = (this.id || contourId("split")) + "-menu";
      toggle.setAttribute("aria-haspopup", "menu");
      toggle.setAttribute("aria-controls", menu.id);
      toggle.setAttribute("aria-expanded", String(!menu.hidden));
      const items = this.getAttribute("menu");
      if (items) {
        const parsed = parseArrayAttr(this, "menu", warnBadJson);
        menu.innerHTML = "";
        if (parsed.length === 0) {
          renderEmpty(this, "split-button");
        } else {
          parsed.forEach((it) => {
            const li = document.createElement("button");
            li.className = "c-menu__item";
            li.type = "button";
            li.setAttribute("role", "menuitem");
            li.textContent = typeof it === "string" ? it : (it.label || it.title || "");
            menu.appendChild(li);
          });
        }
      }
      if (main.parentNode !== this) this.appendChild(main);
      if (toggle.parentNode !== this) this.appendChild(toggle);
      if (menu.parentNode !== this) this.appendChild(menu);
    }
    enhance() {
      if (this._wiredSplitButton) return;
      this._wiredSplitButton = true;
      const toggle = () => this.querySelector(".c-split-button__toggle");
      const menu = () => this.querySelector(".c-split-button__menu");
      const items = () => Array.from(menu()?.querySelectorAll(".c-menu__item") || []);
      // One open/close path for click/keyboard/outside-click: toggle event and aria-expanded fire once per transition.
      const setOpen = (open, focusFirst) => {
        const m = menu(); const t = toggle();
        if (!m) return;
        const was = !m.hidden;
        // Top-layer menu, end-aligned to toggle, escapes ancestor overflow clips.
        setMenuOpen(this, m, toggle, open, true);
        if (t) t.setAttribute("aria-expanded", String(open));
        if (open && focusFirst) { const first = items()[0]; if (first) try { first.focus(); } catch (e) {} }
        if (was !== open) this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { open } }));
      };
      onDispose(this, () => disarmMenuReposition(this));
      this.addEventListener("click", (e) => {
        const main = e.target && e.target.closest ? e.target.closest(".c-split-button__main") : null;
        if (main && this.contains(main)) {
          // Primary action is half the widget; used to do nothing.
          this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true, detail: { label: main.textContent } }));
          return;
        }
        const t = toggle();
        if (e.target === t || (t && t.contains(e.target))) {
          const m = menu();
          setOpen(m ? m.hidden : false, true);
          return;
        }
        const item = e.target && e.target.closest ? e.target.closest(".c-menu__item") : null;
        if (item && this.contains(item)) {
          const index = items().indexOf(item);
          setOpen(false, false);
          try { toggle()?.focus(); } catch (err) {}
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { label: item.textContent, index } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const t = toggle();
        const m = menu();
        const list = items();
        const onToggle = e.target === t || (t && t.contains(e.target));
        const idx = list.indexOf(e.target);
        if (onToggle && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
          e.preventDefault();
          setOpen(true, true);
        } else if (onToggle && e.key === "ArrowUp") {
          e.preventDefault();
          setOpen(true, false);
          const last = list[list.length - 1]; if (last) try { last.focus(); } catch (err) {}
        } else if (idx >= 0) {
          if (e.key === "ArrowDown") { e.preventDefault(); list[(idx + 1) % list.length]?.focus(); }
          else if (e.key === "ArrowUp") { e.preventDefault(); list[(idx - 1 + list.length) % list.length]?.focus(); }
          else if (e.key === "Home") { e.preventDefault(); list[0]?.focus(); }
          else if (e.key === "End") { e.preventDefault(); list[list.length - 1]?.focus(); }
          else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false, false); try { t?.focus(); } catch (err) {} }
          // Enter/Space on menuitem is native button's own click.
        } else if (e.key === "Escape" && m && !m.hidden) {
          e.preventDefault(); e.stopPropagation(); setOpen(false, false); try { t?.focus(); } catch (err) {}
        }
        // Typeahead: filter items as user types.
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const query = (this._sbTypeaheadQuery || "") + e.key.toLowerCase();
          this._sbTypeaheadQuery = query;
          clearTimeout(this._sbTypeaheadTimer);
          this._sbTypeaheadTimer = setTimeout(() => { this._sbTypeaheadQuery = ""; }, 800);
          const match = list.find((it) => it.textContent.toLowerCase().startsWith(query));
          if (match) match.focus();
        }
      });
      // Focusout close: close menu when focus leaves component.
      const focusoutHandler = (e) => {
        const m = menu();
        if (m && !m.hidden && !this.contains(e.relatedTarget)) {
          setOpen(false, false);
        }
      };
      this.addEventListener("focusout", focusoutHandler);
      onDispose(this, () => this.removeEventListener("focusout", focusoutHandler));
      const docClick = (e) => {
        const m = menu();
        if (m && !m.hidden && !this.contains(e.target)) setOpen(false, false);
      };
      document.addEventListener("click", docClick);
      onDispose(this, () => document.removeEventListener("click", docClick));
    }
  }
  define("contour-split-button", ContourSplitButton);




// U-34: image sources may be data:image/* (inline thumbnails) in addition to the
// schemes safeHref allows for links — safeHref rewrites a data: URI to "#".
function safeImageSrc(u) {
  const v = String(u == null ? "" : u).trim();
  if (/^data:image\/(png|jpe?g|gif|webp|avif|bmp|svg\+xml)[;,]/i.test(v)) return v;
  return safeHref(v);
}

/**
 * MapPopup: a map popup dialog with title, content, optional media, and optional
 * cluster badge (cluster-count / cluster-expanded). Attributes: `title`,
 * `content`, `image`, `image-alt`, `cluster-count`, `cluster-expanded`.
 *
 * Default content area (the light-DOM equivalent of a default `<slot>`): the
 * author's own child nodes are moved into `.c-map-popup__body`, so a map
 * infowindow can host an image, a table or a nested component rather than a
 * single `content` string. The `content` attribute still fills the body when the
 * author supplies no children; authored children win when both exist. For the
 * common case, `image` (a URL, safeHref-guarded) and `image-alt` render an
 * `<img class="c-map-popup__image">` above the body without authoring markup — a
 * documented content adapter beside the authored slot. The base class unwraps
 * `.c-map-popup__body` before dropping generated nodes on re-render (see
 * core.mjs), so authored children survive an attribute change.
 */
class ContourMapPopup extends ContourBase {
  static get observed() { return ["title", "content", "image", "image-alt", "cluster-count", "cluster-expanded", "cluster-items", "cluster-selected", "anchor", "closable", "anchor-x", "anchor-y"]; }
  static get properties() { return { title: { attribute: "title" }, content: { attribute: "content" }, image: { attribute: "image" }, "image-alt": { attribute: "image-alt" }, "cluster-count": { attribute: "cluster-count", type: Number }, "cluster-expanded": { attribute: "cluster-expanded", type: Boolean }, "cluster-items": { attribute: "cluster-items" }, "cluster-selected": { attribute: "cluster-selected" }, closable: { attribute: "closable", type: Boolean } }; }
    render() {
      this.classList.add("c-map-popup");
      this.setAttribute("role", "dialog");
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("map-popup");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-map-popup__title", () => { const el = document.createElement("div"); el.className = "c-map-popup__title"; return el; });
        t.textContent = title;
      }
      // Default content area: authored children moved to .c-map-popup__body; content attr fills when no children.
      const authored = Array.from(this.childNodes).filter((n) => {
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-map-popup__title") || n.classList.contains("c-map-popup__body") || n.classList.contains("c-map-popup__media") || n.classList.contains("c-map-popup__image") || n.classList.contains("c-map-popup__close"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        return true;
      });
      const content = this.getAttribute("content");
      if (authored.length) {
        const c = this.ensure(".c-map-popup__body", () => { const el = document.createElement("div"); el.className = "c-map-popup__body"; return el; });
        for (const n of authored) c.appendChild(n);
      } else if (content) {
        const c = this.ensure(".c-map-popup__body", () => { const el = document.createElement("div"); el.className = "c-map-popup__body"; return el; });
        c.textContent = content;
      }
      // U-20: media content adapter. `image` renders a safeHref-guarded <img>
      // above the body; authored children still own the body slot, so an
      // infowindow can mix a photo with a table or a nested component.
      const image = this.getAttribute("image");
      if (image) {
        const media = this.ensure(".c-map-popup__media", () => { const el = document.createElement("div"); el.className = "c-map-popup__media"; return el; });
        let img = media.querySelector("img.c-map-popup__image");
        if (!img) { img = document.createElement("img"); img.className = "c-map-popup__image"; media.appendChild(img); }
        img.setAttribute("src", safeImageSrc(image));
        img.setAttribute("alt", this.getAttribute("image-alt") || title || "");
        // Keep the media directly above the body (or after the title when no body).
        const nextBody = this.querySelector(".c-map-popup__body");
        if (media.parentNode !== this || media.nextSibling !== nextBody) this.insertBefore(media, nextBody);
      } else {
        const media = this.querySelector(".c-map-popup__media");
        if (media) media.remove();
      }
      const clusterCount = Number(this.getAttribute("cluster-count"));
      if (Number.isFinite(clusterCount) && clusterCount > 1) {
        const badge = this.ensure(".c-map-popup__cluster", () => { const el = document.createElement("button"); el.className = "c-map-popup__cluster c-btn c-btn--sm"; el.type = "button"; return el; });
        const expanded = this.hasAttribute("cluster-expanded");
        badge.textContent = expanded ? "Hide locations" : `${clusterCount} locations`;
        badge.setAttribute("aria-expanded", String(expanded));
        badge.setAttribute("aria-label", expanded ? "Hide locations" : `Show ${clusterCount} locations`);
      } else {
        const badge = this.querySelector(".c-map-popup__cluster");
        if (badge) badge.remove();
      }
      // Spatial clustering (R14-28): render clustered locations when expanded.
      // U-77: the list is a first-class selection surface — each item is an
      // option with a stable id, the host tracks a controlled `cluster-selected`
      // id, and picking one emits contour:cluster-select. Keyboard roves the
      // options; the popup keeps only the cluster navigation residual.
      const expanded = this.hasAttribute("cluster-expanded");
      let items = parseArrayAttr(this, "cluster-items", warnBadJson);
      const list = this.querySelector(".c-map-popup__cluster-list");
      if (expanded && Array.isArray(items) && items.length) {
        const ul = list || document.createElement("ul");
        ul.className = "c-map-popup__cluster-list";
        ul.setAttribute("role", "listbox");
        if (!ul.hasAttribute("aria-label")) ul.setAttribute("aria-label", labelText(this, "cluster-list", "Clustered locations"));
        const selectedId = this.getAttribute("cluster-selected");
        setHTML(ul, "");
        items.forEach((it, i) => {
          const id = it && it.id != null ? String(it.id) : String(i);
          const li = document.createElement("li");
          li.className = "c-map-popup__cluster-item";
          li.setAttribute("role", "option");
          li.dataset.clusterId = id;
          li.dataset.index = String(i);
          li.id = ul.id ? ul.id + "-" + id : "c-cluster-opt-" + id;
          li.setAttribute("aria-selected", String(selectedId != null && selectedId === id));
          li.tabIndex = (selectedId != null ? selectedId === id : i === 0) ? 0 : -1;
          li.textContent = typeof it === "string" ? it : (it.label || it.name || JSON.stringify(it));
          ul.appendChild(li);
        });
        if (ul.parentNode !== this) this.appendChild(ul);
      } else if (list) {
        list.remove();
      }
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", title || "Map popup");
      // U-7: opt-in close button. The click/escape handler already exists; this
      // renders the control it looks for. Excluded from authored children above so
      // it is never folded into the body.
      if (flagOn(this, "closable")) {
        const closeBtn = this.ensure(".c-map-popup__close", () => {
          const b = document.createElement("button");
          b.className = "c-btn c-btn--icon c-btn--ghost c-map-popup__close";
          b.type = "button";
          b.setAttribute("aria-label", labelText(this, "close", "Close"));
          setHTML(b, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-x" /></svg>');
          return b;
        });
        if (this.firstChild !== closeBtn) this.prepend(closeBtn);
      } else {
        const closeBtn = this.querySelector(".c-map-popup__close");
        if (closeBtn) closeBtn.remove();
      }
      // U-7: two anchor modes. A CSS-anchor (`anchor` → a target element) is the
      // default; a pixel/XY mode (`anchor-x`/`anchor-y`) pins the popup with
      // `position: fixed` at viewport coordinates, for a map click that has a
      // screen point but no anchor element. XY wins when both are supplied.
      const anchorSel = this.getAttribute("anchor");
      const axRaw = this.getAttribute("anchor-x");
      const ayRaw = this.getAttribute("anchor-y");
      const ax = axRaw != null && axRaw !== "" ? Number(axRaw) : NaN;
      const ay = ayRaw != null && ayRaw !== "" ? Number(ayRaw) : NaN;
      const xyMode = Number.isFinite(ax) && Number.isFinite(ay);
      let anchorEl = null;
      if (!xyMode && anchorSel) {
        anchorEl = anchorSel.startsWith("#") ? document.getElementById(anchorSel.slice(1)) : document.querySelector(anchorSel);
      }
      this._mapPopupAnchorEl = anchorEl;
      this._mapPopupXY = xyMode ? { x: ax, y: ay } : null;
      const anchorName = "--map-popup-" + this.id;
      if (xyMode) {
        // Pixel anchor: fixed positioning at the viewport point, no CSS anchor.
        this.style.removeProperty("position-anchor");
        this.style.setProperty("position", "fixed");
        this.style.setProperty("left", ax + "px");
        this.style.setProperty("top", ay + "px");
      } else {
        this.style.removeProperty("left");
        this.style.removeProperty("top");
        if (anchorEl) {
          anchorEl.style.setProperty("anchor-name", anchorName);
          this.style.setProperty("position-anchor", anchorName);
        } else {
          // Standalone mode (no map anchor): place at a visible fixed position instead of collapsing at the static origin.
          this.style.removeProperty("position-anchor");
          this.style.setProperty("inset-inline-start", "var(--space-md)");
          this.style.setProperty("inset-block-start", "var(--space-md)");
        }
      }
    }
    // U-77: controlled cluster selection. Reflects the id onto
    // `cluster-selected`, marks the option, and emits contour:cluster-select.
    _selectCluster(opt) {
      const id = opt.dataset.clusterId;
      const list = opt.closest(".c-map-popup__cluster-list");
      if (list) Array.from(list.querySelectorAll(".c-map-popup__cluster-item")).forEach((o) => {
        const on = o === opt;
        o.setAttribute("aria-selected", String(on));
        o.tabIndex = on ? 0 : -1;
      });
      this.setAttribute("cluster-selected", id);
      this.dispatchEvent(new CustomEvent("contour:cluster-select", { bubbles: true, composed: true, detail: { id, index: Number(opt.dataset.index), label: opt.textContent } }));
    }
    enhance() {
      if (this._wiredMapPopup) return;
      this._wiredMapPopup = true;
      const close = () => {
        try { this.hidePopover(); } catch (e) {}
        this.classList.remove("is-open");
        this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
        // U-7: restore focus to whatever opened the popup (the map, a marker).
        const last = this._mapPopupLastFocus;
        if (last && typeof last.focus === "function") { try { last.focus(); } catch (e) {} }
      };
      const keyHandler = (e) => { if (e.key === "Escape" && (this.classList.contains("is-open") || this.matches(":popover-open"))) { e.preventDefault(); close(); } };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-map-popup__close") : null;
        if (btn && this.contains(btn)) close();
        const cluster = e.target && e.target.closest ? e.target.closest(".c-map-popup__cluster") : null;
        if (cluster && this.contains(cluster)) {
          const expanded = !this.hasAttribute("cluster-expanded");
          this.toggleAttribute("cluster-expanded", expanded);
          this.dispatchEvent(new CustomEvent("contour:cluster-toggle", { bubbles: true, composed: true, detail: { count: Number(this.getAttribute("cluster-count")), expanded } }));
        }
        // U-77: pick a clustered location.
        const opt = e.target && e.target.closest ? e.target.closest(".c-map-popup__cluster-item") : null;
        if (opt && this.contains(opt)) this._selectCluster(opt);
      });
      // U-77: roving keyboard over the cluster options.
      this.addEventListener("keydown", (e) => {
        const list = this.querySelector(".c-map-popup__cluster-list");
        if (!list) return;
        const opts = Array.from(list.querySelectorAll(".c-map-popup__cluster-item"));
        if (!opts.length) return;
        navKey(e, opts, {
          wrap: false,
          homeEnd: true,
          onNavigate: (i) => opts.forEach((o, j) => o.tabIndex = j === i ? 0 : -1),
          onKey: (k) => {
            if (k === "Enter" || k === " ") {
              const o = document.activeElement;
              if (o && o.classList.contains("c-map-popup__cluster-item")) { e.preventDefault(); this._selectCluster(o); }
            }
          },
        });
      });
      // Anchor + collision handling.
      const anchorName = "--map-popup-" + this.id;
      const applyAnchor = () => {
        if (this._mapPopupXY) return; // U-7: pixel anchor mode, no CSS anchor.
        const anchorEl = this._mapPopupAnchorEl;
        if (anchorEl) {
          anchorEl.style.setProperty("anchor-name", anchorName);
          this.style.setProperty("position-anchor", anchorName);
        }
      };
      const flipIfNeeded = () => {
        try {
          // U-39: pixel anchoring must clamp into the viewport; flip classes
          // alone cannot stop a near-edge popup from overhanging.
          if (this._mapPopupXY) {
            const p = this._mapPopupXY;
            const r = this.getBoundingClientRect();
            let x = p.x;
            let y = p.y;
            if (r.width && x + r.width > window.innerWidth) x = Math.max(0, window.innerWidth - r.width);
            if (r.height && y + r.height > window.innerHeight) y = Math.max(0, window.innerHeight - r.height);
            x = Math.max(0, x);
            y = Math.max(0, y);
            const clampedX = x !== p.x;
            const clampedY = y !== p.y;
            if (clampedX) this.style.setProperty("left", x + "px");
            if (clampedY) this.style.setProperty("top", y + "px");
            this.classList.toggle("c-map-popup--flip-x", clampedX);
            this.classList.toggle("c-map-popup--flip-y", clampedY);
            this.classList.toggle("c-map-popup--flip-both", clampedX && clampedY);
            if (clampedX || clampedY) {
              this.dispatchEvent(new CustomEvent("contour:map-popup-reposition", {
                bubbles: true, composed: true,
                detail: { anchor: this.getAttribute("anchor") || "", flippedX: clampedX, flippedY: clampedY, left: Math.round(x), top: Math.round(y) }
              }));
            }
            return;
          }
          const r = this.getBoundingClientRect();
          const flipX = r.right > window.innerWidth || r.left < 0;
          const flipY = r.bottom > window.innerHeight || r.top < 0;
          const flipped = flipX || flipY;
          this.classList.toggle("c-map-popup--flip-x", flipX && !flipY);
          this.classList.toggle("c-map-popup--flip-y", flipY && !flipX);
          this.classList.toggle("c-map-popup--flip-both", flipX && flipY);
          if (flipped) {
            this.dispatchEvent(new CustomEvent("contour:map-popup-reposition", {
              bubbles: true, composed: true,
              detail: { anchor: this.getAttribute("anchor") || "", flippedX: flipX, flippedY: flipY, left: Math.round(r.left), top: Math.round(r.top) }
            }));
          }
        } catch (e) {}
      };
      this.addEventListener("toggle", (e) => {
        if (e.newState === "open") {
          this._mapPopupLastFocus = document.activeElement; // U-7: remember opener.
          // Focus-in parity: move focus into the popup (close button or host) so keyboard/AT users land on it; close restores to the opener.
          const target = this.querySelector(".c-map-popup__close") || this;
          try { target.focus({ preventScroll: true }); } catch (err) { try { target.focus(); } catch (e2) {} }
          requestAnimationFrame(() => { applyAnchor(); flipIfNeeded(); });
        }
      });
      // Re-check on resize/scroll to keep popup in view.
      const onResize = () => flipIfNeeded();
      window.addEventListener("resize", onResize);
      onDispose(this, () => { window.removeEventListener("resize", onResize); if (this._mapPopupAnchorEl) this._mapPopupAnchorEl.style.removeProperty("anchor-name"); });
    }
  }
  define("contour-map-popup", ContourMapPopup);

/**
 * AnimationControls: a media control toolbar with play/pause, speed, scrubber
 * and caption. Attributes: `playing`, `speed`, `progress`, `min`, `max`,
 * `caption`, `show-thumb`, `show-thumb-caption`.
 */
class ContourAnimationControls extends ContourBase {
    static get observed() { return ["playing", "speed", "progress", "min", "max", "caption", "show-thumb", "show-thumb-caption", "loop", "step", "markers"]; }
    static get properties() { return { playing: { attribute: "playing", type: Boolean }, speed: { attribute: "speed" }, progress: { attribute: "progress" }, min: { attribute: "min" }, max: { attribute: "max" }, loop: { attribute: "loop", type: Boolean }, step: { attribute: "step" }, markers: { attribute: "markers" } }; }
    render() {
      this.classList.add("c-animation-controls");
      this.setAttribute("role", "toolbar");
      this.setAttribute("aria-label", labelText(this, "animation-controls", "Animation controls"));
      const playBtn = this.ensure(".c-animation-controls__play", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-animation-controls__play"; el.type = "button"; return el; });
      // R31-137: transport CTAs are icon-only; the accessible name carries the
      // action, so the glyph can change without the label drifting.
      setHTML(playBtn, this.hasAttribute("playing") ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pause" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-play" /></svg>');
      playBtn.setAttribute("aria-label", this.hasAttribute("playing") ? labelText(this, "pause", "Pause") : labelText(this, "play", "Play"));
      const speed = this.getAttribute("speed") || "1x";
      const speedBtn = this.ensure(".c-animation-controls__speed", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-animation-controls__speed"; el.type = "button"; return el; });
      speedBtn.textContent = speed;
      speedBtn.setAttribute("aria-label", labelText(this, "playback-speed", "Playback speed") + " " + speed);
      // Loop is a control, not just an aria-label suffix. R31-137: icon-only.
      const loopBtn = this.ensure(".c-animation-controls__loop", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-animation-controls__loop"; el.type = "button"; setHTML(el, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-refresh" /></svg>'); return el; });
      loopBtn.setAttribute("aria-label", labelText(this, "loop", "Loop"));
      loopBtn.setAttribute("aria-pressed", String(this.hasAttribute("loop")));
      // Toolbar: one tab stop, arrows rove (scrubber keeps native keys).
      playBtn.tabIndex = 0;
      speedBtn.tabIndex = -1;
      loopBtn.tabIndex = -1;
      // scrubber
      const scrubber = this.ensure(".c-animation-controls__scrubber", () => { const el = document.createElement("input"); el.className = "c-range c-animation-controls__scrubber"; el.type = "range"; return el; });
      if (this.getAttribute("show-thumb") === "false") scrubber.classList.remove("c-animation-controls__scrubber--thumb");
      else scrubber.classList.add("c-animation-controls__scrubber--thumb");
      scrubber.min = this.getAttribute("min") || "0";
      scrubber.max = this.getAttribute("max") || "100";
      scrubber.step = this.getAttribute("step") || "1";
      scrubber.value = this.getAttribute("progress") || "0";
      // Paint the filled portion: the scrubber is created after ds.js's
      // one-shot range pass, so it never receives --fill otherwise and the
      // track reads as an empty (inverted) bar.
      {
        const sMin = Number(scrubber.min) || 0;
        const sMax = Number(scrubber.max) || 100;
        const sVal = Number(scrubber.value) || 0;
        const pct = sMax === sMin ? 0 : ((sVal - sMin) / (sMax - sMin)) * 100;
        scrubber.style.setProperty("--fill", pct + "%");
      }
      // Accessible time values: expose position as aria-valuenow, human-readable as aria-valuetext.
      const min = Number(scrubber.min) || 0;
      const max = Number(scrubber.max) || 100;
      const v = Number(scrubber.value) || min;
      scrubber.setAttribute("aria-valuenow", String(v));
      scrubber.setAttribute("aria-valuetext", String(Math.round(v)));
      scrubber.setAttribute("aria-valuemin", String(min));
      scrubber.setAttribute("aria-valuemax", String(max));
      const caption = this.getAttribute("caption");
      if (caption) scrubber.setAttribute("aria-label", caption);
      else if (!scrubber.getAttribute("aria-label")) scrubber.setAttribute("aria-label", labelText(this, "playhead", "Playhead"));
      // Markers: attribute observed but never read; native range draws datalist ticks.
      const markersRaw = this.getAttribute("markers");
      let markers = [];
      if (markersRaw) { try { const p = JSON.parse(markersRaw); markers = Array.isArray(p) ? p : []; } catch (e) { warnBadJson(this, "markers", e); } }
      const oldList = this.querySelector("datalist.c-animation-controls__markers");
      if (markers.length) {
        const dl = this.ensure("datalist.c-animation-controls__markers", () => { const el = document.createElement("datalist"); el.className = "c-animation-controls__markers"; return el; });
        if (!dl.id) dl.id = this._animMarkersId || (this._animMarkersId = contourId("anim-markers"));
        setHTML(dl, "");
        markers.forEach((m) => {
          const opt = document.createElement("option");
          const val = typeof m === "object" && m !== null ? m.value : m;
          opt.value = String(val);
          if (typeof m === "object" && m !== null && m.label) opt.label = String(m.label);
          dl.appendChild(opt);
        });
        scrubber.setAttribute("list", dl.id);
      } else {
        if (oldList) oldList.remove();
        scrubber.removeAttribute("list");
      }
      // caption display
      const showCaption = this.hasAttribute("show-thumb-caption") || this.hasAttribute("show-thumb");
      if (caption && showCaption) {
        const cap = this.ensure(".c-animation-controls__caption", () => { const el = document.createElement("span"); el.className = "c-animation-controls__caption"; return el; });
        cap.textContent = caption;
      } else {
        const cap = this.querySelector(".c-animation-controls__caption");
        if (cap) cap.remove();
      }
      // Loop indicator
      if (this.hasAttribute("loop")) {
        this.setAttribute("aria-label", labelText(this, "animation-controls-loop", "Animation controls, loop"));
      }
      // showThumb: hide thumb via attribute? keep default
    }
    enhance() {
      if (this._wiredAnimControls) return;
      this._wiredAnimControls = true;
      const SPEEDS = [0.5, 1, 2, 4];
      // Playhead writes back to `progress` but not mid-drag (write re-renders, breaks gesture).
      const writeProgress = (v) => { if (!this._animScrubbing) this.setAttribute("progress", String(v)); };
      this.addEventListener("pointerdown", (e) => {
        if (e.target && e.target.closest && e.target.closest(".c-animation-controls__scrubber")) this._animScrubbing = true;
      }, { passive: true });
      const endScrub = () => { this._animScrubbing = false; };
      this.addEventListener("pointerup", endScrub, { passive: true });
      this.addEventListener("pointercancel", endScrub, { passive: true });
      this.addEventListener("click", (e) => {
        const play = e.target && e.target.closest ? e.target.closest(".c-animation-controls__play") : null;
        if (play && this.contains(play)) {
          // Attribute is source of truth: observer starts/stops timer, re-render flips label.
          const next = !this.hasAttribute("playing");
          this.toggleAttribute("playing", next);
          this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { playing: next } }));
          return;
        }
        const speed = e.target && e.target.closest ? e.target.closest(".c-animation-controls__speed") : null;
        if (speed && this.contains(speed)) {
          const cur = parseFloat(this.getAttribute("speed") || "1x");
          const idx = SPEEDS.indexOf(Number.isFinite(cur) ? cur : 1);
          const next = SPEEDS[(idx + 1) % SPEEDS.length];
          this.setAttribute("speed", next + "x");
          this.dispatchEvent(new CustomEvent("contour:speed-change", { bubbles: true, composed: true, detail: { speed: next } }));
          return;
        }
        const loop = e.target && e.target.closest ? e.target.closest(".c-animation-controls__loop") : null;
        if (loop && this.contains(loop)) {
          const next = !this.hasAttribute("loop");
          this.toggleAttribute("loop", next);
          this.dispatchEvent(new CustomEvent("contour:loop-change", { bubbles: true, composed: true, detail: { loop: next } }));
        }
      });
      this.addEventListener("input", (e) => {
        const scrubber = e.target && e.target.closest ? e.target.closest(".c-animation-controls__scrubber") : null;
        if (scrubber && this.contains(scrubber)) {
          const v = Number(scrubber.value);
          // Paint the fill live: the attribute write is suppressed mid-drag,
          // so the re-render that normally repaints --fill does not run.
          const sMin = Number(scrubber.min) || 0;
          const sMax = Number(scrubber.max) || 100;
          const pct = sMax === sMin ? 0 : ((v - sMin) / (sMax - sMin)) * 100;
          scrubber.style.setProperty("--fill", pct + "%");
          writeProgress(v);
          this.dispatchEvent(new CustomEvent("contour:seek", { bubbles: true, composed: true, detail: { progress: v, value: v } }));
        }
      });
      this.addEventListener("change", (e) => {
        const scrubber = e.target && e.target.closest ? e.target.closest(".c-animation-controls__scrubber") : null;
        if (scrubber && this.contains(scrubber)) this.setAttribute("progress", scrubber.value);
      });
      // Toolbar keyboard: arrows rove buttons; scrubber keeps native range keys when focused.
      this.addEventListener("keydown", (e) => {
        if (e.target && e.target.closest && e.target.closest(".c-animation-controls__scrubber")) return;
        const buttons = Array.from(this.querySelectorAll(".c-animation-controls__play, .c-animation-controls__speed, .c-animation-controls__loop"));
        if (!buttons.includes(e.target)) return;
        navKey(e, buttons, { wrap: true, homeEnd: true, onNavigate: (i) => { buttons.forEach((b, j) => { b.tabIndex = j === i ? 0 : -1; }); }, onKey: (k, idx, item) => { if (k === "Enter" || k === " ") item.click(); } });
      });
      // Playback ownership: when `playing` set, advance playhead on timer, emit contour:time-change for sync.
      let timer = null;
      const speedFactor = () => {
        const s = this.getAttribute("speed") || "1x";
        const n = parseFloat(s);
        return Number.isFinite(n) && n > 0 ? n : 1;
      };
      const tick = () => {
        const scrubber = this.querySelector(".c-animation-controls__scrubber");
        if (!scrubber) return;
        const min = Number(scrubber.min || 0);
        const max = Number(scrubber.max || 100);
        let v = Number(scrubber.value || 0) + speedFactor();
        let ended = false;
        if (v > max) {
          if (this.hasAttribute("loop")) v = min;
          else { v = max; stop(); ended = true; }
        }
        scrubber.value = String(v);
        writeProgress(v);
        this.dispatchEvent(new CustomEvent("contour:time-change", { bubbles: true, composed: true, detail: { progress: v, value: v } }));
        if (ended) {
          this.removeAttribute("playing");
          this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { playing: false } }));
        }
      };
      const start = () => { if (timer) return; timer = setInterval(tick, 100); };
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      if (this.hasAttribute("playing")) start();
      const obs = new MutationObserver(() => { if (this.hasAttribute("playing")) start(); else stop(); });
      obs.observe(this, { attributes: true, attributeFilter: ["playing"] });
      onDispose(this, () => { stop(); obs.disconnect(); });
    }
  }
  define("contour-animation-controls", ContourAnimationControls);
/**
 * Annotation: a positioned, movable note. Attributes: `label`, `x`, `y`
 * (percentages of the offset parent, e.g. "40%"). The note is focusable:
 * dragging it or nudging with the arrow keys (Shift for 10% steps) writes
 * `x`/`y` back — the attributes ARE the serialization — and emits
 * `contour:drag` per move and `contour:dragend` on release (R20 T-11).
 */
class ContourAnnotation extends ContourBase {
    static get observed() { return ["label", "x", "y", "kind", "locked"]; }
    static get properties() { return { label: { attribute: "label" }, x: { attribute: "x" }, y: { attribute: "y" }, kind: { attribute: "kind" }, locked: { attribute: "locked", type: Boolean } }; }
    render() {
      this.classList.add("c-annotation");
      this.setAttribute("role", "note");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      const label = this.getAttribute("label");
      if (label) this.setAttribute("aria-label", label);
      // R34-168: annotation kind (pin/text/arrow/box) is a shape+word, and a
      // locked annotation is not draggable.
      const kind = (this.getAttribute("kind") || "pin").toLowerCase();
      this.dataset.kind = kind;
      if (this.hasAttribute("locked")) this.setAttribute("aria-disabled", "true");
      else this.removeAttribute("aria-disabled");
      if (label) {
        const l = this.ensure(".c-annotation__label", () => { const el = document.createElement("span"); el.className = "c-annotation__label"; return el; });
        l.textContent = label;
      }
      // R34-168: edit/delete actions (icon+text small buttons).
      const edit = this.ensure("button.c-annotation__edit", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--ghost c-annotation__edit"; b.setAttribute("data-annotation-edit", ""); b.textContent = labelText(this, "edit", "Edit"); return b; });
      const del = this.ensure("button.c-annotation__delete", () => { const b = document.createElement("button"); b.type = "button"; b.className = "c-btn c-btn--sm c-btn--ghost c-annotation__delete"; b.setAttribute("data-annotation-delete", ""); b.textContent = labelText(this, "delete", "Delete"); return b; });
      if (edit.parentNode !== this) this.appendChild(edit);
      if (del.parentNode !== this) this.appendChild(del);
      const x = this.getAttribute("x");
      const y = this.getAttribute("y");
      if (x !== null) this.style.setProperty("--annotation-x", x);
      if (y !== null) this.style.setProperty("--annotation-y", y);
    }
    enhance() {
      if (this._wiredAnnotation) return;
      this._wiredAnnotation = true;
      // Percent of offset parent, clamped [0,100]. Host survives re-render; pointer capture holds across writeback.
      const pct = (v, fallback) => {
        const n = parseFloat(v);
        return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : fallback;
      };
      const write = (x, y, key) => {
        // One render per move: batch coalesces x and y writes.
        this.batch(() => {
          this.setAttribute("x", x + "%");
          this.setAttribute("y", y + "%");
        });
        this.dispatchEvent(new CustomEvent("contour:drag", { bubbles: true, composed: true, detail: { delta: key ? 1 : 0, key: key || "pointer", value: x + "," + y } }));
      };
      // R34-168: edit/delete emit a single annotation-action event.
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!t || !this.contains(t)) return;
        const action = t.hasAttribute("data-annotation-edit") ? "edit" : t.hasAttribute("data-annotation-delete") ? "delete" : null;
        if (!action) return;
        e.stopPropagation();
        this.dispatchEvent(new CustomEvent("contour:annotation-action", { bubbles: true, composed: true, detail: { action, kind: this.dataset.kind || "pin", label: this.getAttribute("label") || "" } }));
      });
      let drag = null;
      this.addEventListener("pointerdown", (e) => {
        if (this.hasAttribute("locked")) return; // R34-168: locked annotations do not drag.
        if (e.button !== undefined && e.button !== 0) return;
        const parent = this.offsetParent || this.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        drag = { px: e.clientX, py: e.clientY, x: pct(this.getAttribute("x"), 50), y: pct(this.getAttribute("y"), 50), w: rect.width || 1, h: rect.height || 1 };
        try { this.setPointerCapture(e.pointerId); } catch (err) {}
        try { this.focus(); } catch (err) {}
        e.preventDefault();
      });
      this.addEventListener("pointermove", (e) => {
        if (!drag) return;
        const x = Math.round((drag.x + ((e.clientX - drag.px) / drag.w) * 100) * 10) / 10;
        const y = Math.round((drag.y + ((e.clientY - drag.py) / drag.h) * 100) * 10) / 10;
        write(Math.min(100, Math.max(0, x)), Math.min(100, Math.max(0, y)));
      });
      const endDrag = () => {
        if (!drag) return;
        drag = null;
        this.dispatchEvent(new CustomEvent("contour:dragend", { bubbles: true, composed: true, detail: { value: (this.getAttribute("x") || "") + "," + (this.getAttribute("y") || "") } }));
      };
      this.addEventListener("pointerup", endDrag);
      this.addEventListener("pointercancel", endDrag);
      this.addEventListener("keydown", (e) => {
        const step = e.shiftKey ? 10 : 1;
        let dx = 0, dy = 0;
        if (e.key === "ArrowLeft") dx = -step;
        else if (e.key === "ArrowRight") dx = step;
        else if (e.key === "ArrowUp") dy = -step;
        else if (e.key === "ArrowDown") dy = step;
        else return;
        e.preventDefault();
        const x = Math.min(100, Math.max(0, pct(this.getAttribute("x"), 50) + dx));
        const y = Math.min(100, Math.max(0, pct(this.getAttribute("y"), 50) + dy));
        write(x, y, e.key);
        this.dispatchEvent(new CustomEvent("contour:dragend", { bubbles: true, composed: true, detail: { value: x + "," + y } }));
      });
    }
  }
  define("contour-annotation", ContourAnnotation);
  // Annotation list surface (P18): manages a set of pins (add/remove/select) so hosts need not hand-roll list management. Items JSON: [{label,x,y,kind,locked}]; emits contour:annotation-action {action:add|remove|select,...} and contour:select.
  class ContourAnnotationList extends ContourBase {
    static get observed() { return ["items", "label", "selected"]; }
    static get properties() { return { items: { attribute: "items" }, label: { attribute: "label" }, selected: { attribute: "selected" } }; }
    render() {
      this.classList.add("c-annotation-list");
      if (!this.hasAttribute("role")) this.setAttribute("role", "list");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "annotations", "Annotations"));
      const authored = Array.from(this.querySelectorAll(":scope > contour-annotation"));
      let items = [];
      if (authored.length) {
        items = authored.map((el) => ({ label: el.getAttribute("label") || "", x: el.getAttribute("x") || "", y: el.getAttribute("y") || "", kind: el.getAttribute("kind") || "pin", locked: el.hasAttribute("locked") }));
      } else {
        const raw = this._annotationItemsOverride !== undefined ? JSON.stringify(this._annotationItemsOverride) : this.getAttribute("items");
        if (raw) { try { const v = JSON.parse(raw); if (Array.isArray(v)) items = v; } catch (e) { warnBadJson(this, "items", e); } }
        Array.from(this.querySelectorAll(":scope > .c-annotation-list__item")).forEach((n) => n.remove());
        const sel = this._annotationSelected !== undefined ? this._annotationSelected : this.getAttribute("selected");
        items.forEach((it, i) => {
          const row = document.createElement("div");
          row.className = "c-annotation-list__item";
          row.setAttribute("role", "listitem");
          row.dataset.index = String(i);
          row.dataset.label = String(it.label || "");
          if (sel !== null && String(it.label || i) === sel) row.classList.add("is-selected");
          const lbl = document.createElement("span"); lbl.className = "c-annotation-list__label"; lbl.textContent = String(it.label || "");
          const selBtn = document.createElement("button"); selBtn.type = "button"; selBtn.className = "c-btn c-btn--sm c-btn--ghost"; selBtn.textContent = labelText(this, "select", "Select"); selBtn.dataset.action = "select";
          const delBtn = document.createElement("button"); delBtn.type = "button"; delBtn.className = "c-btn c-btn--sm c-btn--ghost"; delBtn.textContent = labelText(this, "delete", "Delete"); delBtn.dataset.action = "remove";
          row.appendChild(lbl); row.appendChild(selBtn); row.appendChild(delBtn);
          this.appendChild(row);
        });
      }
      this._annotationItems = items;
    }
    add(item) {
      const items = [...(this._annotationItems || []), item];
      this._annotationItemsOverride = items; this.requestRender();
      this.dispatchEvent(new CustomEvent("contour:annotation-action", { bubbles: true, composed: true, detail: { action: "add", label: String(item.label || ""), kind: String(item.kind || "pin") } }));
    }
    removeAt(index) {
      const items = [...(this._annotationItems || [])];
      const gone = items.splice(index, 1)[0];
      this._annotationItemsOverride = items; this.requestRender();
      this.dispatchEvent(new CustomEvent("contour:annotation-action", { bubbles: true, composed: true, detail: { action: "remove", label: String(gone && gone.label || ""), kind: String(gone && gone.kind || "pin") } }));
    }
    enhance() {
      if (this._wiredAnnotationList) return;
      this._wiredAnnotationList = true;
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest("button[data-action]") : null;
        if (!btn || !this.contains(btn)) return;
        const row = btn.closest(".c-annotation-list__item");
        const index = row ? Number(row.dataset.index) : -1;
        const label = row ? (row.dataset.label || "") : "";
        if (btn.dataset.action === "remove") { this.removeAt(index); return; }
        if (btn.dataset.action === "select") {
          this._annotationSelected = label || String(index); this.requestRender();
          this.dispatchEvent(new CustomEvent("contour:annotation-action", { bubbles: true, composed: true, detail: { action: "select", label, kind: "pin" } }));
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index, label, key: label } }));
        }
      });
    }
  }
  define("contour-annotation-list", ContourAnnotationList);

/**
 * Style Switcher: a toggle-button group over map/styles. Attributes: `items`
 * (JSON) or authored `.c-style-switcher__option` buttons, and `value`.
 * Selecting an option writes `value` back — the pressed/active state is the
 * attribute's projection, not a one-shot render — and emits `contour:change`
 * (R20 T-12). Arrow keys rove one tab stop; Enter/Space select.
 */
class ContourStyleSwitcher extends ContourBase {
    static get observed() { return ["items", "value"]; }
    static get properties() { return { items: { attribute: "items" }, value: { attribute: "value" } }; }
    render() {
      this.classList.add("c-style-switcher");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "style-switcher", "Style switcher"));
      const items = this.getAttribute("items");
      const value = this.getAttribute("value");
      // Authored options win over JSON attribute (dropdown contract); they used to be destroyed on every render.
      const authored = Array.from(this.children).filter((n) => n.classList && n.classList.contains("c-style-switcher__option"));
      if (items && !authored.length) {
        Array.from(this.querySelectorAll(".c-style-switcher__option")).forEach((n) => n.remove());
        try {
          const parsed = JSON.parse(items);
          parsed.forEach((it) => {
            const name = typeof it === "string" ? it : (it.name || it.label || "");
            const btn = document.createElement("button");
            btn.className = "c-style-switcher__option c-btn c-btn--sm";
            btn.type = "button";
            btn.textContent = name;
            btn.dataset.value = name;
            this.appendChild(btn);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
      // Project the value onto every option, authored or generated, and keep
      // one tab stop: the active option (or the first).
      const opts = Array.from(this.querySelectorAll(".c-style-switcher__option"));
      let active = null;
      opts.forEach((btn) => {
        const v = btn.dataset.value != null ? btn.dataset.value : btn.textContent.trim();
        const on = v === value;
        btn.classList.toggle("c-style-switcher__option--active", on);
        btn.setAttribute("aria-pressed", String(on));
        btn.tabIndex = -1;
        if (on && !active) active = btn;
      });
      (active || opts[0])?.setAttribute("tabindex", "0");
    }
    enhance() {
      if (this._wiredStyleSwitcher) return;
      this._wiredStyleSwitcher = true;
      const select = (btn) => {
        const v = btn.dataset.value != null ? btn.dataset.value : btn.textContent.trim();
        // Writeback re-renders pressed state; event carries same value attribute now holds.
        this.setAttribute("value", v);
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: v } }));
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-style-switcher__option") : null;
        if (btn && this.contains(btn)) select(btn);
      });
      this.addEventListener("keydown", (e) => {
        const opts = Array.from(this.querySelectorAll(".c-style-switcher__option"));
        navKey(e, opts, { onKey: (k) => { if (k === "Enter" || k === " ") { const btn = document.activeElement; if (btn && btn.classList.contains("c-style-switcher__option")) select(btn); } } });
      });
    }
  }
  define("contour-style-switcher", ContourStyleSwitcher);

/**
 * Style Panel: web component wrapper.
 * Attributes: `title`, `layers`, `layer`, `single`, `classification`, `palette`, `breaks`, `opacity`, `n`, `colors`, `property`.
 */
class ContourStylePanel extends ContourBase {
    static get observed() { return ["title", "layers", "layer", "single", "classification", "palette", "breaks", "opacity", "n", "colors", "property", "pitch", "terrain"]; }
    static get properties() { return { title: { attribute: "title" }, layers: { attribute: "layers" }, classification: { attribute: "classification" }, palette: { attribute: "palette" }, breaks: { attribute: "breaks" }, opacity: { attribute: "opacity" }, pitch: { attribute: "pitch" }, terrain: { attribute: "terrain", type: Boolean } }; }
    render() {
      this.classList.add("c-style-panel");
      // Authored defaults captured once; Revert restores these, not last rendered state.
      if (!this._stylePanelDefault) {
        this._stylePanelDefault = {};
        for (const a of ["property", "classification", "palette", "breaks", "opacity", "n", "colors"]) this._stylePanelDefault[a] = this.getAttribute(a);
      }
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "style-panel", "Style panel"));
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-style-panel__title", () => { const el = document.createElement("div"); el.className = "c-style-panel__title"; return el; });
        t.textContent = title;
      }
       const singleMode = this.hasAttribute("single") || !!this.getAttribute("layer");
       if (singleMode) {
         const body = this.ensure(".c-style-panel__body", () => { const el = document.createElement("div"); el.className = "c-style-panel__body"; return el; });
         setHTML(body, "");
         // Unique ids: old code used global "property"/"policy"/"palette"/"n" — duplicate ids broke label[for].
         const uid = contourId("style-panel");
         const propId = uid + "-property";
         const policyId = uid + "-policy";
         const paletteId = uid + "-palette";
         const nId = uid + "-n";
         // property field
         const propLabel = document.createElement("label"); propLabel.textContent = labelText(this, "colour-field", "Colour field"); propLabel.setAttribute("for", propId); body.appendChild(propLabel);
         const propIn = document.createElement("input"); propIn.type = "text"; propIn.id = propId; propIn.className = "c-style-panel__property c-input"; propIn.setAttribute("aria-label", labelText(this, "colour-field", "Colour field"));
         const pv = this.getAttribute("property"); if (pv) propIn.value = pv;
         body.appendChild(propIn);
         // classification method selector (policy)
         const clsLabel = document.createElement("label"); clsLabel.textContent = labelText(this, "classification", "Classification"); clsLabel.setAttribute("for", policyId); body.appendChild(clsLabel);
         const clsSel = document.createElement("select"); clsSel.id = policyId; clsSel.className = "c-style-panel__classification c-input"; clsSel.setAttribute("aria-label", labelText(this, "classification-method", "Classification method"));
         ["equal","quantile","jenks","ckmeans","head-tail","logarithmic","bins","standard-deviation","symmetrical","categorical","manual"].forEach((m) => { const o = document.createElement("option"); o.value = m; o.textContent = m; clsSel.appendChild(o); });
         const cls = this.getAttribute("classification"); if (cls) clsSel.value = cls;
         clsSel.title = (clsSel.options[clsSel.selectedIndex] && clsSel.options[clsSel.selectedIndex].textContent) || "";
         body.appendChild(clsSel);
         // palette picker
         const palLabel = document.createElement("label"); palLabel.textContent = labelText(this, "palette", "Palette"); palLabel.setAttribute("for", paletteId); body.appendChild(palLabel);
         const pal = document.createElement("input"); pal.type = "text"; pal.id = paletteId; pal.className = "c-style-panel__palette c-input"; pal.placeholder = labelText(this, "palette", "Palette"); pal.setAttribute("aria-label", labelText(this, "palette", "Palette"));
         const palv = this.getAttribute("palette"); if (palv) pal.value = palv;
         // Palette picker: datalist of known ids (matplotlib/colorbrewer/crameri/carto/nicopal families); free text still allowed for host-registered ids, validated on Apply.
         const palListId = paletteId + "-list";
         pal.setAttribute("list", palListId);
         const palList = document.createElement("datalist"); palList.id = palListId;
         ["matplotlib.viridis","matplotlib.plasma","matplotlib.inferno","matplotlib.magma","matplotlib.cividis","matplotlib.turbo","colorbrewer.YlGn","colorbrewer.YlGnBu","colorbrewer.GnBu","colorbrewer.BuGn","colorbrewer.PuBuGn","colorbrewer.PuBu","colorbrewer.BuPu","colorbrewer.RdPu","colorbrewer.PuRd","colorbrewer.OrRd","colorbrewer.YlOrRd","colorbrewer.YlOrBr","colorbrewer.Purples","colorbrewer.Blues","colorbrewer.Greens","colorbrewer.Oranges","colorbrewer.Reds","colorbrewer.Greys","colorbrewer.PuOr","colorbrewer.BrBG","colorbrewer.PRGn","colorbrewer.PiYG","colorbrewer.RdBu","colorbrewer.RdGy","colorbrewer.RdYlBu","colorbrewer.Spectral","colorbrewer.RdYlGn","crameri.batlow","crameri.batlowK","crameri.batlowW","crameri.berlin","crameri.bilbao","crameri.acton","crameri.bam","crameri.bamako","carto.Burg","carto.BurgYl","carto.RedOr","carto.OrYel","carto.Peach","carto.PinkYl","carto.Mint","carto.BluGrn","carto.Teal","carto.Sunset","nicopal.Lithium","nicopal.Sodium","nicopal.Oxygen","nicopal.Carbon","nicopal.Iron","nicopal.Sulfur"].forEach((id) => { const o = document.createElement("option"); o.value = id; palList.appendChild(o); });
         body.appendChild(pal); body.appendChild(palList);
         // n (class count)
         const nLabel = document.createElement("label"); nLabel.textContent = labelText(this, "classes", "Classes"); nLabel.setAttribute("for", nId); body.appendChild(nLabel);
         const nIn = document.createElement("input"); nIn.type = "number"; nIn.id = nId; nIn.className = "c-style-panel__n c-input"; nIn.min = "2"; nIn.max = "12"; nIn.setAttribute("aria-label", labelText(this, "class-count", "Class count"));
         const nv = this.getAttribute("n"); if (nv) nIn.value = nv; else nIn.value = "5";
         body.appendChild(nIn);
         // opacity slider
          const op = document.createElement("input"); op.type = "range"; op.className = "c-style-panel__opacity"; op.setAttribute("aria-label", labelText(this, "opacity", "Opacity")); op.min = "0"; op.max = "100";
          const ov = this.getAttribute("opacity"); op.value = ov != null ? ov : "100";
          body.appendChild(op);
          // R37-030: pitch + terrain camera controls. Gated by the nearest
          // contour-map-area's negotiated capabilities (R37-089): hidden when
          // there is no host map-area, no engine attached, or the capability is
          // false. Values drive the engine (setPitch/setTerrain) and report
          // contour:map-control {control, value}.
          const hostMap = this.closest("contour-map-area");
          const caps = hostMap ? hostMap.getCapabilities() : {};
          const mapEngine = hostMap ? hostMap.map : null;
          const hasPitch = Boolean(mapEngine && caps.pitch);
          const hasTerrain = Boolean(mapEngine && caps.terrain);
          if (hasPitch) {
            const pl = document.createElement("label"); pl.textContent = labelText(this, "pitch", "Pitch"); body.appendChild(pl);
            const pi = document.createElement("input"); pi.type = "range"; pi.className = "c-style-panel__pitch"; pi.min = "0"; pi.max = "60"; pi.value = this.getAttribute("pitch") || "0"; pi.setAttribute("aria-label", labelText(this, "pitch", "Pitch")); body.appendChild(pi);
          }
          if (hasTerrain) {
            const tl = document.createElement("label"); tl.textContent = labelText(this, "terrain", "Terrain"); body.appendChild(tl);
            const tb = document.createElement("button"); tb.type = "button"; tb.className = "c-style-panel__terrain"; tb.setAttribute("aria-pressed", this.hasAttribute("terrain") ? "true" : "false"); tb.setAttribute("aria-label", labelText(this, "terrain", "Terrain")); tb.textContent = "Terrain"; body.appendChild(tb);
          }
          // breaks as .break elements per class
         const breaksAttr = this.getAttribute("breaks");
         let breaksArr = null;
         if (breaksAttr) { try { breaksArr = JSON.parse(breaksAttr); } catch (e) { breaksArr = breaksAttr.split(",").map((s) => s.trim()); } }
         if (Array.isArray(breaksArr) && breaksArr.length) {
           const breaksWrap = document.createElement("div"); breaksWrap.className = "c-style-panel__breaks";
           breaksArr.forEach((b, i) => {
             const br = document.createElement("div"); br.className = "break";
             const span = document.createElement("span"); span.textContent = String(b); br.appendChild(span);
             const inp = document.createElement("input"); inp.type = "number"; inp.className = "c-style-panel__breaks c-input"; inp.setAttribute("aria-label", labelText(this, "class-lower-bound", "Class lower bound")); inp.value = String(b);
             br.appendChild(inp);
             breaksWrap.appendChild(br);
           });
           body.appendChild(breaksWrap);
         }
         // color swatches
         const colorsAttr = this.getAttribute("colors");
         let colors = null;
         if (colorsAttr) { try { colors = JSON.parse(colorsAttr); } catch (e) { colors = colorsAttr.split(",").map((s) => s.trim()); } }
         if (Array.isArray(colors)) {
           const list = document.createElement("div"); list.className = "c-style-panel__colors";
           colors.forEach((c, i) => {
             const sw = document.createElement("input"); sw.type = "color"; sw.className = "c-style-panel__color c-input"; sw.setAttribute("aria-label", labelText(this, "colour-for-class", "Colour for class") + " " + (i + 1));
             sw.value = c;
             // data-edited marked by delegated input handler in enhance() — per-node listener dies with render.
             list.appendChild(sw);
           });
           body.appendChild(list);
         }
         // Apply/Revert buttons
         const actions = document.createElement("div"); actions.className = "c-style-panel__actions c-btn-group";
         const applyBtn = document.createElement("button"); applyBtn.type = "button"; applyBtn.className = "c-btn c-btn--primary"; applyBtn.textContent = labelText(this, "apply", "Apply"); applyBtn.dataset.action = "apply";
         const revertBtn = document.createElement("button"); revertBtn.type = "button"; revertBtn.className = "c-btn"; revertBtn.textContent = labelText(this, "revert", "Revert"); revertBtn.dataset.action = "revert";
         actions.appendChild(applyBtn); actions.appendChild(revertBtn);
         body.appendChild(actions);
         return;
       }
       const layers = this.getAttribute("layers");
      const body = this.ensure(".c-style-panel__body", () => { const el = document.createElement("div"); el.className = "c-style-panel__body"; return el; });
      // Slotted content: authored .c-style-panel__row children take precedence over JSON `layers`.
      const authoredRows = Array.from(this.querySelectorAll(":scope > .c-style-panel__row"));
      let parsed = null;
      if (authoredRows.length) {
        parsed = authoredRows.map((row) => ({
          name: row.querySelector(".c-style-panel__name")?.textContent || "",
          color: row.querySelector(".c-style-panel__color")?.value,
          classification: row.querySelector(".c-style-panel__classification")?.value,
          palette: row.querySelector(".c-style-panel__palette")?.value,
          breaks: row.querySelector(".c-style-panel__breaks")?.value,
          opacity: row.querySelector(".c-style-panel__opacity")?.value,
        }));
        authoredRows.forEach((row) => row.remove());
      } else if (layers) {
        try {
          parsed = JSON.parse(layers);
        } catch (e) { warnBadJson(this, "layers", e); parsed = null; }
      }
      if (parsed) {
        setHTML(body, "");
        parsed.forEach((l) => {
            const row = document.createElement("div");
            row.className = "c-style-panel__row";
            const name = document.createElement("span");
            name.className = "c-style-panel__name";
            name.textContent = typeof l === "string" ? l : (l.name || l.label || "");
            row.appendChild(name);
            const input = document.createElement("input");
            input.type = "color";
            input.className = "c-style-panel__color";
            input.setAttribute("aria-label", labelText(this, "colour-for", "Colour for") + " " + (typeof l === "string" ? l : (l.name || l.label || labelText(this, "layer", "layer"))));
            if (typeof l === "object" && l.color) input.value = l.color;
            row.appendChild(input);
            // classification method selector
            const clsSel = document.createElement("select");
            clsSel.className = "c-style-panel__classification";
            clsSel.setAttribute("aria-label", labelText(this, "classification-method", "Classification method"));
            ["equal","quantile","jenks","ckmeans","head-tail","logarithmic","bins","standard-deviation","symmetrical","categorical","manual"].forEach((m) => { const o = document.createElement("option"); o.value = m; o.textContent = m; clsSel.appendChild(o); });
            if (typeof l === "object" && l.classification) clsSel.value = l.classification;
            row.appendChild(clsSel);
            // palette picker
            const pal = document.createElement("input");
            pal.type = "text";
            pal.className = "c-style-panel__palette";
            pal.setAttribute("aria-label", labelText(this, "palette", "Palette"));
            pal.placeholder = "palette";
            if (typeof l === "object" && l.palette) pal.value = l.palette;
            row.appendChild(pal);
            // breaks editor
            const breaks = document.createElement("input");
            breaks.type = "text";
            breaks.className = "c-style-panel__breaks";
            breaks.placeholder = "breaks";
            breaks.setAttribute("aria-label", labelText(this, "class-breaks", "Class breaks"));
            if (typeof l === "object" && l.breaks) breaks.value = (Array.isArray(l.breaks) ? l.breaks.join(",") : l.breaks);
            row.appendChild(breaks);
            // opacity control
            const op = document.createElement("input");
            op.type = "range";
            op.className = "c-style-panel__opacity";
            op.setAttribute("aria-label", labelText(this, "opacity", "Opacity"));
            op.min = "0"; op.max = "100";
            op.value = (typeof l === "object" && l.opacity != null) ? l.opacity : "100";
            row.appendChild(op);
            body.appendChild(row);
          });
      }
    }
    enhance() {
      if (this._wiredStylePanel) return;
      this._wiredStylePanel = true;
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (!t || !this.contains(t)) return;
        const row = t.closest(".c-style-panel__row");
        const name = row ? (row.querySelector(".c-style-panel__name")?.textContent || "") : "";
        if (t.classList.contains("c-style-panel__color")) {
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: t.value, layer: name, property: "color" }, bubbles: true, composed: true }));
        } else if (t.classList.contains("c-style-panel__classification")) {
          this.dispatchEvent(new CustomEvent("contour:break-change", { detail: { value: t.value, layer: name }, bubbles: true, composed: true }));
        } else if (t.classList.contains("c-style-panel__opacity")) {
          const layerId = name ? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : "";
          this.dispatchEvent(new CustomEvent("contour:layer-opacity", { detail: { layerId, name, opacity: Number(t.value) }, bubbles: true, composed: true }));
        } else if (t.classList.contains("c-style-panel__property")) {
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: t.value, layer: name, property: "property" }, bubbles: true, composed: true }));
        } else if (t.classList.contains("c-style-panel__n")) {
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: Number(t.value), layer: name, property: "n" }, bubbles: true, composed: true }));
        }
      });
      this.addEventListener("input", (e) => {
        const t = e.target;
        if (!t || !this.contains(t)) return;
        if (t.classList.contains("c-style-panel__color")) t.setAttribute("data-edited", "true");
        if (t.classList.contains("c-style-panel__palette") || t.classList.contains("c-style-panel__breaks")) {
          const row = t.closest(".c-style-panel__row");
          const name = row ? (row.querySelector(".c-style-panel__name")?.textContent || "") : "";
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { value: t.value, layer: name, property: t.classList.contains("c-style-panel__palette") ? "palette" : "breaks" }, bubbles: true, composed: true }));
        }
      });
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target.closest("button") : null;
        if (!t || !this.contains(t)) return;
        // Match action, not English label: localized panel went inert comparing textContent to "Apply".
        if (t.dataset.action === "apply") {
          // Carry current control values, not just { applied: true }: consumer needs to know what was applied.
          const body = this.querySelector(".c-style-panel__body");
          const payload = { applied: true };
          if (body) {
            const prop = body.querySelector(".c-style-panel__property");
            const cls = body.querySelector(".c-style-panel__classification");
            const pal = body.querySelector(".c-style-panel__palette");
            const n = body.querySelector(".c-style-panel__n");
            const colorEls = Array.from(body.querySelectorAll(".c-style-panel__color"));
            const colors = colorEls.map((c) => c.value);
            const colorsEdited = colorEls.some((c) => c.hasAttribute("data-edited"));
            if (prop) payload.property = prop.value;
            if (cls) payload.classification = cls.value;
            if (pal) payload.palette = pal.value;
            if (n) payload.n = Number(n.value);
            // Untouched ramp is omitted (palette authority owns it); `edited` names which fields changed.
            payload.edited = { colors: colorsEdited };
            if (colors.length && colorsEdited) payload.colors = colors;
          }
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: payload, bubbles: true, composed: true }));
        } else if (t.dataset.action === "revert") {
          // Revert restores authored defaults; skip the base class value-restore (_contourResetting) and force __rerender__ since editing live controls leaves attributes unchanged.
          const def = this._stylePanelDefault || {};
          this._contourResetting = true;
          try {
            for (const a of ["property", "classification", "palette", "breaks", "opacity", "n", "colors"]) {
              if (def[a] === null || def[a] === undefined) this.removeAttribute(a);
              else this.setAttribute(a, def[a]);
            }
            this.attributeChangedCallback("__rerender__", null, "");
          } finally {
            this._contourResetting = false;
          }
          this.dispatchEvent(new CustomEvent("contour:style-resolved", { detail: { applied: false }, bubbles: true, composed: true }));
        }
      });
      // R37-030: pitch slider drives the engine live and reports the control;
      // terrain toggle flips aria-pressed, drives setTerrain, and reports it.
      // Controls only exist in the DOM when the host map-area has the
      // capability (render()), so these handlers fire only when supported.
      this.listen(this, "input", (e) => {
        const t = e.target;
        if (!t || !t.classList || !t.classList.contains("c-style-panel__pitch")) return;
        const value = Number(t.value);
        const map = this.closest("contour-map-area")?.map;
        if (map && typeof map.setPitch === "function") map.setPitch(value);
        this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "pitch", value } }));
      });
      this.listen(this, "click", (e) => {
        const t = e.target && e.target.closest ? e.target.closest(".c-style-panel__terrain") : null;
        if (!t || !this.contains(t)) return;
        const pressed = t.getAttribute("aria-pressed") !== "true";
        t.setAttribute("aria-pressed", String(pressed));
        const map = this.closest("contour-map-area")?.map;
        if (map && typeof map.setTerrain === "function") map.setTerrain(pressed);
        this.dispatchEvent(new CustomEvent("contour:map-control", { bubbles: true, composed: true, detail: { control: "terrain", value: pressed } }));
      });
    }
  }
  define("contour-style-panel", ContourStylePanel);
/**
 * Popover: web component wrapper.
 * Attributes: `title`, `content`.
 *
 * Default content area (the light-DOM equivalent of a default `<slot>`): any
 * authored child nodes are moved into `.c-popover__body`, so a consumer can host
 * arbitrary markup — an infowindow's image, a form, a nested component — rather
 * than a single `content` string. The `content` attribute still fills the body
 * when the author supplies no children, and authored children win when both are
 * present. The base class unwraps `.c-popover__body` before dropping generated
 * nodes on re-render (see core.mjs), so authored children survive an attribute
 * change.
 */
class ContourPopover extends ContourBase {
    static get observed() { return ["title", "content", "anchor"]; }
    static get properties() { return { title: { attribute: "title" }, content: { attribute: "content" } }; }
    render() {
      this.classList.add("c-popover");
      if (!this.hasAttribute("role")) this.setAttribute("role", "dialog");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "popover", "Popover"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("popover");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-popover__title", () => { const el = document.createElement("div"); el.className = "c-popover__title"; return el; });
        t.textContent = title;
      }
      // Collect author's child nodes (base class dropped generated title/body; this is authored light DOM). Whitespace-only text ignored.
      const authored = Array.from(this.childNodes).filter((n) => {
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-popover__title") || n.classList.contains("c-popover__body"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        return true;
      });
      const content = this.getAttribute("content");
      if (authored.length) {
        const body = this.ensure(".c-popover__body", () => { const el = document.createElement("div"); el.className = "c-popover__body"; return el; });
        for (const n of authored) body.appendChild(n);
      } else if (content) {
        const body = this.ensure(".c-popover__body", () => { const el = document.createElement("div"); el.className = "c-popover__body"; return el; });
        body.textContent = content;
      }
      this._applyPopoverAnchor();
    }
    // Wire anchor like map-popup from render() so anchor attr changes after upgrade re-anchor. Idempotent: re-render re-applies names; new target releases old.
    _applyPopoverAnchor() {
      const anchorSel = this.getAttribute("anchor");
      const anchorEl = anchorSel ? (anchorSel.startsWith("#") ? document.getElementById(anchorSel.slice(1)) : document.querySelector(anchorSel)) : null;
      if (this._popoverAnchorEl && this._popoverAnchorEl !== anchorEl) {
        this._popoverAnchorEl.style.removeProperty("anchor-name");
        this._popoverAnchorEl.removeAttribute("aria-controls");
        this._popoverAnchorEl.removeAttribute("aria-expanded");
      }
      this._popoverAnchorEl = anchorEl || null;
      if (anchorEl) {
        const anchorName = "--popover-" + this.id;
        anchorEl.style.setProperty("anchor-name", anchorName);
        this.style.setProperty("position-anchor", anchorName);
        anchorEl.setAttribute("aria-controls", this.id);
        if (!this._popoverAnchorDispose) {
          this._popoverAnchorDispose = true;
          onDispose(this, () => {
            if (this._popoverAnchorEl) this._popoverAnchorEl.style.removeProperty("anchor-name");
            this._popoverAnchorDispose = false;
          });
        }
      } else {
        this.style.removeProperty("position-anchor");
      }
    }
    // Reflect popover open state on anchor trigger: announces control (aria-controls) and expansion (aria-expanded). No-op without anchor.
    _setPopoverTriggerExpanded(open) {
      const trg = this._popoverAnchorEl;
      if (!trg) return;
      trg.setAttribute("aria-controls", this.id);
      trg.setAttribute("aria-expanded", String(!!open));
    }
    enhance() {
      if (this._wiredPopover) return;
      this._wiredPopover = true;
      // R34-01: one canonical open/close mirror. Native light-dismiss, Escape,
      // a `popovertarget` trigger and an explicit `hidePopover()` all flip the
      // top layer without running the close button's handler, so the close
      // transition is owned here (beforetoggle, both states) and every path
      // funnels through the idempotent finalize* pair — exactly one
      // `contour:close`, one trigger-state release, one focus restore.
      let openState = false;
      const focusables = () => Array.from(this.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      const finalizeOpen = () => {
        if (openState) return;
        openState = true;
        this.classList.add("is-open");
        wcEmitOverlay(this, "contour:open", {});
        const f = focusables();
        if (f.length) { try { f[0].focus(); } catch (e) {} }
        else { try { this.focus(); } catch (e) {} }
        this._setPopoverTriggerExpanded(true);
      };
      const finalizeClose = () => {
        if (!openState) return;
        openState = false;
        // If focus is still inside the popover it is about to be hidden with the
        // top layer; return it to the anchor trigger (WCAG 2.4.3). Native
        // light-dismiss usually moved focus already, in which case this is a
        // no-op and never steals focus from elsewhere.
        const restore = this.contains(document.activeElement) ? this._popoverAnchorEl : null;
        this.classList.remove("is-open");
        wcEmitOverlay(this, "contour:close", {});
        this._setPopoverTriggerExpanded(false);
        if (restore && typeof restore.focus === "function") { try { restore.focus(); } catch (e) {} }
      };
      const close = () => {
        if (typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (e) {} }
        finalizeClose();
      };
      const keyHandler = (e) => {
        const open = openState || this.classList.contains("is-open") || this.matches(":popover-open");
        if (!open) return;
        if (e.key === "Escape") { e.preventDefault(); close(); return; }
        // Focus trap: keep Tab within the popover.
        if (e.key === "Tab") {
          const focusable = focusables();
          if (!focusable.length) { e.preventDefault(); return; }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
      // Canonical open AND close both come from the native toggle transition, so
      // a close the component never initiated (Escape, light-dismiss, external
      // hidePopover) still releases is-open, the trigger and focus exactly once.
      this.addEventListener("beforetoggle", (e) => {
        if (e.newState === "open") finalizeOpen();
        else if (e.newState === "closed") finalizeClose();
      });
      // Anchor wiring in render() (_applyPopoverAnchor) so post-upgrade anchor change re-anchors — enhance() is one-shot.
      // Nested popover support: mark parent on nested open. Listen to contour:open and deprecated contour:show.
      const markParent = (e) => { if (e.target && e.target !== this && this.contains(e.target)) this.classList.add("is-parent"); };
      const unmarkParent = (e) => { if (e.target && e.target !== this) this.classList.remove("is-parent"); };
      this.addEventListener("contour:open", markParent);
      this.addEventListener("contour:show", markParent);
      this.addEventListener("contour:close", unmarkParent);
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-popover__close") : null;
        if (btn && this.contains(btn)) close();
      });
    }
  }
  define("contour-popover", ContourPopover);
/**
 * Hover Card: web component wrapper.
 * Attributes: `title`, `content`, `anchor`.
 *
 * Default content area (the light-DOM equivalent of a default `<slot>`): the
 * author's own child nodes are moved into `.c-hover-card__body`, so a hover card
 * can host an image, a table or a nested component rather than a single
 * `content` string. The `content` attribute still fills the body when the author
 * supplies no children; authored children win when both exist. The base class
 * unwraps `.c-hover-card__body` before dropping generated nodes on re-render (see
 * core.mjs), so authored children survive an attribute change.
 */
/**
 * Hover card: a popover card shown while its anchor is hovered or focused.
 *
 * Contract (U-17): `title` is the heading, `content` the body (authored children
 * win over `content`), `anchor` a selector for the trigger element. Open state:
 * the host gains `is-open` / `:popover-open` on pointer-enter or focus and
 * closes on pointer-leave, blur, or Escape. Focus moves into the card only when
 * it holds focusable content, and returns to the anchor on close.
 */
class ContourHoverCard extends ContourBase {
    static get observed() { return ["title", "content", "anchor"]; }
    static get properties() { return { title: { attribute: "title" }, content: { attribute: "content" }, anchor: { attribute: "anchor" } }; }
    render() {
      this.classList.add("c-hover-card");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "hover-card", "Hover card"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("hover-card");
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-hover-card__title", () => { const el = document.createElement("div"); el.className = "c-hover-card__title"; return el; });
        t.textContent = title;
      }
      const authored = Array.from(this.childNodes).filter((n) => {
        if (n.nodeType === 1 && n.classList && (n.classList.contains("c-hover-card__title") || n.classList.contains("c-hover-card__body"))) return false;
        if (n.nodeType === 3 && !n.textContent.trim()) return false;
        return true;
      });
      const content = this.getAttribute("content");
      if (authored.length) {
        const c = this.ensure(".c-hover-card__body", () => { const el = document.createElement("div"); el.className = "c-hover-card__body"; return el; });
        for (const n of authored) c.appendChild(n);
      } else if (content) {
        const c = this.ensure(".c-hover-card__body", () => { const el = document.createElement("div"); el.className = "c-hover-card__body"; return el; });
        c.textContent = content;
      }
      // Role fit: interactive content inside a tooltip is unreachable for some
      // screen readers; use dialog when the card contains focusable controls.
      if (!this.hasAttribute("role")) {
        const hasInteractive = !!this.querySelector("a[href], button, input, select, textarea");
        this.setAttribute("role", hasInteractive ? "dialog" : "tooltip");
      }
      if (typeof this._wireHoverAnchor === "function") this._wireHoverAnchor();
    }
    enhance() {
      if (this._wiredHoverCard) return;
      this._wiredHoverCard = true;
      let showTimer = null;
      let hideTimer = null;
      const hasPopover = typeof this.showPopover === "function";
      const cancelTimers = () => {
        if (showTimer) { clearTimeout(showTimer); showTimer = null; }
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      };
      const show = (trigger) => {
        cancelTimers();
        if (hasPopover) {
          try { this.showPopover(trigger ? { source: trigger } : undefined); }
          catch (e) { try { this.showPopover(); } catch (e2) {} }
        } else this.classList.add("is-open");
        this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
      };
      const hide = () => {
        cancelTimers();
        if (hasPopover) { try { this.hidePopover(); } catch (e) {} }
        else this.classList.remove("is-open");
        this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
      };
      const scheduleHide = () => {
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(hide, 300);
      };
      // R34-15: open state is readable for the explicit touch/pen tap toggle.
      const isOpen = () => (hasPopover ? this.matches(":popover-open") : this.classList.contains("is-open"));
      // WCAG 1.4.13: hoverable — moving the pointer onto the card keeps it open.
      this.addEventListener("mouseenter", cancelTimers);
      this.addEventListener("mouseleave", scheduleHide);
      this.addEventListener("focusin", cancelTimers);
      this.addEventListener("focusout", (e) => {
        if (!this.contains(e.relatedTarget)) scheduleHide();
      });
      this._wireHoverAnchor = () => {
        const anchorSel = this.getAttribute("anchor") || "";
        if (this._hoverAnchorSel === anchorSel && this._hoverAnchorCleanup) return;
        if (this._hoverAnchorCleanup) { this._hoverAnchorCleanup(); this._hoverAnchorCleanup = null; }
        this._hoverAnchorSel = anchorSel;
        if (!anchorSel) return;
        const trigger = anchorSel.startsWith("#") ? document.getElementById(anchorSel.slice(1)) : document.querySelector(anchorSel);
        if (!trigger) return;
        trigger.setAttribute("popovertarget", this.id);
        trigger.setAttribute("aria-describedby", this.id);
        const anchorName = "--hover-card-" + this.id;
        trigger.style.setProperty("anchor-name", anchorName);
        this.style.setProperty("position-anchor", anchorName);
        const onEnter = () => { cancelTimers(); showTimer = setTimeout(() => show(trigger), 300); };
        const onLeave = () => { scheduleHide(); };
        const onFocus = () => show(trigger);
        const onBlur = () => { scheduleHide(); };
        // R34-15: mouse hover and keyboard focus are the hover/focus paths above;
        // a touch or pen tap is its own path — it toggles the card explicitly
        // (there is no hover on a coarse pointer). A mouse click is swallowed so
        // it does not immediately close a card the hover already opened.
        let lastPointerType = "mouse";
        const onPointerDown = (e) => { lastPointerType = e.pointerType || "mouse"; };
        const onClick = (e) => {
          if (e && e.preventDefault) e.preventDefault();
          if (lastPointerType === "touch" || lastPointerType === "pen") {
            if (isOpen()) hide(); else show(trigger);
          }
        };
        trigger.addEventListener("pointerdown", onPointerDown);
        trigger.addEventListener("mouseenter", onEnter);
        trigger.addEventListener("mouseleave", onLeave);
        trigger.addEventListener("focus", onFocus);
        trigger.addEventListener("blur", onBlur);
        trigger.addEventListener("click", onClick);
        this._hoverAnchorCleanup = () => {
          trigger.removeEventListener("pointerdown", onPointerDown);
          trigger.removeEventListener("mouseenter", onEnter);
          trigger.removeEventListener("mouseleave", onLeave);
          trigger.removeEventListener("focus", onFocus);
          trigger.removeEventListener("blur", onBlur);
          trigger.removeEventListener("click", onClick);
          trigger.style.removeProperty("anchor-name");
          if (trigger.getAttribute("aria-describedby") === this.id) trigger.removeAttribute("aria-describedby");
        };
      };
      this._wireHoverAnchor();
      const keyHandler = (e) => { if (e.key === "Escape" && (this.classList.contains("is-open") || this.matches(":popover-open"))) { e.preventDefault(); hide(); } };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => {
        cancelTimers();
        if (this._hoverAnchorCleanup) { this._hoverAnchorCleanup(); this._hoverAnchorCleanup = null; }
        this._hoverAnchorSel = null;
        document.removeEventListener("keydown", keyHandler);
      });
    }
  }
  define("contour-hover-card", ContourHoverCard);

/**
 * Context Menu: web component wrapper.
 * Attributes: `items`.
 */
/**
 * Context menu: a native popover menu opened at a pointer position.
 *
 * Contract (U-17): `items` is a JSON array of labels or `{ label }` objects;
 * `trigger` is a selector for the element whose right-click (the `contextmenu`
 * event) opens the menu — a right-click anywhere else is left to the platform.
 * Open state: the host gains `is-open` / `:popover-open`, is positioned
 * `fixed` at the pointer (clamped to the viewport), and focuses the first
 * enabled item. `contour:select` fires with `{ label }` on item activation;
 * Escape closes and returns focus to the opener (`document.activeElement` at
 * open time). Without `trigger`, right-click the host element itself to open.
 */
class ContourContextMenu extends ContourBase {
    static get observed() { return ["items", "trigger", "label"]; }
    static get properties() { return { items: { attribute: "items" }, trigger: { attribute: "trigger" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-context-menu");
      if (!this.hasAttribute("role")) this.setAttribute("role", "menu");
      // Label door (gap 5): `label` is the aria-label source when no explicit aria-label is authored.
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "context-menu", "Context menu"));
      if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      if (!this.id) this.id = contourId("context-menu");
      const items = this.getAttribute("items");
      if (items) {
        try {
          const parsed = JSON.parse(items);
          Array.from(this.querySelectorAll("[data-contour-generated='1']")).forEach((n) => n.remove());
          parsed.forEach((it) => {
            const btn = document.createElement("button");
            btn.className = "c-menu__item";
            btn.type = "button";
            btn.setAttribute("role", "menuitem");
            btn.dataset.contourGenerated = "1";
            btn.textContent = typeof it === "string" ? it : (it.label || it.title || "");
            this.appendChild(btn);
          });
        } catch (e) { warnBadJson(this, "attribute", e); }
      }
    }
    enhance() {
      if (this._wiredContextMenu) return;
      this._wiredContextMenu = true;
      const closeMenu = (restoreFocus) => {
        if (typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (err) {} }
        this.classList.remove("is-open");
        if (restoreFocus && this._ctxOpener && this._ctxOpener.isConnected && typeof this._ctxOpener.focus === "function") {
          try { this._ctxOpener.focus(); } catch (err) {}
        }
        this._ctxOpener = null;
      };
      const openAt = (x, y) => {
        this._ctxOpener = document.activeElement;
        if (typeof this.showPopover === "function") { try { this.showPopover(); } catch (err) {} }
        else this.classList.add("is-open");
        if (Number.isFinite(x) && Number.isFinite(y)) {
          this.style.position = "fixed";
          this.style.left = x + "px";
          this.style.top = y + "px";
          const rect = this.getBoundingClientRect();
          const vw = window.innerWidth || document.documentElement.clientWidth;
          const vh = window.innerHeight || document.documentElement.clientHeight;
          const cx = Math.max(8, Math.min(x, Math.max(8, vw - rect.width - 8)));
          const cy = Math.max(8, Math.min(y, Math.max(8, vh - rect.height - 8)));
          this.style.left = cx + "px";
          this.style.top = cy + "px";
        }
        const first = this.querySelector(".c-menu__item:not([disabled])");
        if (first && typeof first.focus === "function") {
          try { first.focus(); } catch (err) {}
        }
      };
      // A context menu is opened by its trigger, not by a right-click on the
      // menu itself (which is empty until opened). `trigger` names the element.
      const triggerSel = this.getAttribute("trigger");
      if (triggerSel) {
        const trigger = document.querySelector(triggerSel);
        if (trigger) {
          if (!trigger.hasAttribute("aria-haspopup")) trigger.setAttribute("aria-haspopup", "menu");
          const onCtx = (e) => { e.preventDefault(); openAt(e.clientX, e.clientY); };
          trigger.addEventListener("contextmenu", onCtx);
          onDispose(this, () => trigger.removeEventListener("contextmenu", onCtx));
        }
      }
      this.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        openAt(e.clientX, e.clientY);
      });
      this.addEventListener("click", (e) => {
        const item = e.target && e.target.closest ? e.target.closest(".c-menu__item") : null;
        if (item && this.contains(item)) {
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { label: item.textContent.trim() } }));
          closeMenu(false);
        }
      });
      this.addEventListener("keydown", (e) => {
        const items = Array.from(this.querySelectorAll(".c-menu__item"));
        navKey(e, items, { wrap: true, onKey: () => { if (e.key === "Enter" || e.key === " ") document.activeElement.click(); } });
        if (e.key === "Escape") { e.preventDefault(); closeMenu(true); }
      });
    }
  }
  define("contour-context-menu", ContourContextMenu);

/**
 * Fab: web component wrapper.
 * Attributes: `label`, `icon`.
 */
class ContourFab extends ContourBase {
    static get observed() { return ["label", "icon"]; }
    static get properties() { return { label: { attribute: "label" }, icon: { attribute: "icon" } }; }
    render() {
      this.classList.add("c-fab");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      const label = this.getAttribute("label");
      if (label) this.setAttribute("aria-label", label);
      const icon = this.getAttribute("icon");
      if (icon && !this.querySelector("svg")) {
        // Render the icon through the sprite, not as text: an <svg><use> paints
        // the glyph; the old code wrote the icon name into the button.
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("viewBox", "0 0 24 24");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", icon.startsWith("#") ? icon : "#" + icon);
        svg.appendChild(use);
        this.appendChild(svg);
      }
    }
    enhance() {
      if (this._wiredFab) return;
      this._wiredFab = true;
      this.addEventListener("click", () => {
        this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true }));
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true })); }
      });
    }
  }
  define("contour-fab", ContourFab);
/**
 * Command Palette: web component wrapper.
 * Attributes: `open`, `items`.
 */
class ContourCommandPalette extends ContourBase {
    static get observed() { return ["open", "items", "query", "presentation"]; }
    static get properties() { return { open: { attribute: "open", type: Boolean }, items: { attribute: "items" }, query: { attribute: "query" }, presentation: { attribute: "presentation" } }; }
    // U-22: a controlled query (attribute) plus an optional custom filter
    // predicate for hosts that match by synonyms rather than label substring.
    // Keyboard ownership lives on the search field: ArrowUp/Down/Home/End move
    // the cursor, Enter executes the active option, Escape closes.
    get filter() { return this._cmdCustomFilter || null; }
    set filter(fn) {
      this._cmdCustomFilter = typeof fn === "function" ? fn : null;
      if (this._cmdFilter) this._cmdFilter(this._cmdQuery || "");
    }
    /** Programmatically execute the visible option at `index` (number) or `label`. */
    execute(index) {
      const vis = Array.from(this.querySelectorAll(".c-command-palette__item")).filter((it) => !it.hidden);
      const it = typeof index === "number" ? vis[index] : vis.find((n) => (n.dataset.label || n.textContent) === index);
      if (!it) return false;
      const detail = { index: Number(it.dataset.index), label: it.dataset.label || it.textContent };
      this.value = detail;
      this._remember(detail.label);
      this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail }));
      this.hide();
      return true;
    }
    attributeChangedCallback(name, oldValue, newValue) {
      super.attributeChangedCallback(name, oldValue, newValue);
      // The open attribute is a first-class input (R20 T-18): setting it opens
      // the palette, removing it closes. It used to be observed but ignored.
      if (name === "open" && this.isConnected && oldValue !== newValue) {
        if (newValue !== null) this.show(); else this.hide();
      }
    }
    _recentsKey() { return "contour-command-palette:" + (this.id || "default") + ":recents"; }
    _recents() {
      try { const r = JSON.parse(localStorage.getItem(this._recentsKey()) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { warnBadJson(this, "recents", e); return []; }
    }
    _remember(label) {
      try {
        const r = this._recents().filter((l) => l !== label);
        r.unshift(label);
        localStorage.setItem(this._recentsKey(), JSON.stringify(r.slice(0, 5)));
      } catch (e) { /* storage is best-effort */ }
    }
    _cmdRow(label, index, recent, meta) {
      const row = document.createElement("div");
      row.className = "c-command-palette__item";
      row.setAttribute("role", "option");
      row.id = this.id + "-opt-" + (recent ? "r" : "") + index;
      row.dataset.index = String(index);
      row.dataset.label = label;
      // U-40: render the item's metadata — description and shortcut — beside
      // the label; group headers are emitted separately by render().
      const name = document.createElement("span");
      name.className = "c-command-palette__label";
      name.textContent = label;
      row.appendChild(name);
      if (meta && typeof meta === "object") {
        if (meta.description) {
          const desc = document.createElement("span");
          desc.className = "c-command-palette__desc";
          desc.textContent = String(meta.description);
          row.appendChild(desc);
        }
        if (meta.shortcut) {
          const kbd = document.createElement("kbd");
          kbd.className = "c-command-palette__shortcut";
          kbd.textContent = String(meta.shortcut);
          row.appendChild(kbd);
        }
      }
      if (recent) row.dataset.recent = "true";
      return row;
    }
    render() {
      this.classList.add("c-command-palette");
      // U-43: inline presentation embeds the palette (no dialog role, no top
      // layer, no modal containment); popover remains the default.
      const cmdInline = (this.getAttribute("presentation") || "").toLowerCase() === "inline";
      this._cmdInline = cmdInline;
      if (cmdInline) {
        if (!this.hasAttribute("role") || this.getAttribute("role") === "dialog") this.setAttribute("role", "region");
        this.removeAttribute("aria-modal");
        this.removeAttribute("popover");
      } else {
        if (!this.hasAttribute("role") || this.getAttribute("role") === "region") this.setAttribute("role", "dialog");
        if (!this.hasAttribute("aria-modal")) this.setAttribute("aria-modal", "true");
        if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
      }
      if (!this.hasAttribute("aria-label") && !this.hasAttribute("aria-labelledby")) {
        this.setAttribute("aria-label", labelText(this, "command-palette", "Command palette"));
      }
      if (!this.id) this.id = contourId("cmd-palette");
      // R24-38: use div.c-command__input > input.c-command__field structure
      // so the CSS border/bg/focus-ring applies.
      const inputWrap = this.ensure(".c-command__input", () => { const el = document.createElement("div"); el.className = "c-command__input"; return el; });
      const search = this.ensure(".c-command__field", () => { const el = document.createElement("input"); el.className = "c-command__field"; el.type = "search"; el.placeholder = labelText(this, "search", "Search…"); el.setAttribute("aria-label", labelText(this, "search-commands", "Search commands")); el.setAttribute("role", "combobox"); el.setAttribute("aria-autocomplete", "list"); el.setAttribute("aria-expanded", "false"); return el; });
      const isOpen = this.hasAttribute("open") || this.classList.contains("is-open") || (typeof this.matches === "function" && this.matches(":popover-open"));
      search.setAttribute("aria-expanded", String(isOpen));
      if (!inputWrap.contains(search)) inputWrap.appendChild(search);
      const list = this.ensure(".c-command-palette__list", () => { const el = document.createElement("div"); el.className = "c-command-palette__list"; el.setAttribute("role", "listbox"); return el; });
      if (!list.hasAttribute("aria-label") && !list.hasAttribute("aria-labelledby")) {
        list.setAttribute("aria-label", labelText(this, "commands", "Commands"));
      }
      if (!list.id) list.id = this.id + "-list";
      search.setAttribute("aria-controls", list.id);
      let parsed = [];
      const items = this.getAttribute("items");
      if (items) { try { parsed = JSON.parse(items); } catch (e) { warnBadJson(this, "items", e); } }
      if (!Array.isArray(parsed)) parsed = [];
      const labelOf = (it) => typeof it === "string" ? it : (it.label || it.title || "");
      setHTML(list, "");
      // Recents: the last committed labels, shown while the query is empty.
      const queryAttr = this.getAttribute("query");
      if (queryAttr != null) this._cmdQuery = queryAttr;
      const q = (this._cmdQuery || "").toLowerCase().trim();
      const recents = q ? [] : this._recents().filter((l) => parsed.some((it) => labelOf(it) === l));
      if (recents.length) {
        const g = document.createElement("div");
        g.className = "c-command-palette__group";
        g.setAttribute("role", "presentation");
        g.textContent = labelText(this, "recent", "Recent");
        list.appendChild(g);
        recents.forEach((label) => {
          const idx = parsed.findIndex((it) => labelOf(it) === label);
          list.appendChild(this._cmdRow(label, idx, true, parsed[idx]));
        });
      }
      // Group headers for items that carry {group}; presentation rows, not
      // options, so the cursor and the filter skip them.
      let lastGroup = null;
      parsed.forEach((it, i) => {
        const g = typeof it === "object" && it !== null ? (it.group || null) : null;
        if (g && g !== lastGroup) {
          const h = document.createElement("div");
          h.className = "c-command-palette__group";
          h.setAttribute("role", "presentation");
          h.textContent = g;
          list.appendChild(h);
          lastGroup = g;
        }
        list.appendChild(this._cmdRow(labelOf(it), i, false, it));
      });
      // The query survives re-render: the search node is rebuilt, the host
      // remembers what was typed and re-applies the filter.
      if (this._cmdQuery) search.value = this._cmdQuery;
      if (this._cmdFilter) this._cmdFilter(this._cmdQuery || "");
      else if (this._cmdSetActive) this._cmdSetActive(this._cmdCursor || 0);
    }
    show() {
      const inline = this._cmdInline === true || (this.getAttribute("presentation") || "").toLowerCase() === "inline";
      if (this.classList.contains("is-open") || this.matches(":popover-open")) {
        if (!this.hasAttribute("open")) this.setAttribute("open", "");
        return;
      }
      if (!inline && typeof this.showPopover === "function") { try { this.showPopover(); } catch (e) {} }
      this.classList.add("is-open");
      if (!inline) modalContain(this, true);
      const s = this.querySelector(".c-command__field");
      if (s) { s.setAttribute("aria-expanded", "true"); try { s.focus(); } catch (e) {} }
      if (!this.hasAttribute("open")) this.setAttribute("open", "");
    }
    hide() {
      const inline = this._cmdInline === true || (this.getAttribute("presentation") || "").toLowerCase() === "inline";
      const isOpen = this.classList.contains("is-open") || this.matches(":popover-open");
      if (!isOpen) { if (this.hasAttribute("open")) this.removeAttribute("open"); return; }
      if (!inline && typeof this.hidePopover === "function") { try { this.hidePopover(); } catch (e) {} }
      this.classList.remove("is-open");
      if (!inline) modalContain(this, false);
      const s = this.querySelector(".c-command__field");
      if (s) s.setAttribute("aria-expanded", "false");
      if (this.hasAttribute("open")) this.removeAttribute("open");
    }
    toggle() { if (this.classList.contains("is-open") || this.matches(":popover-open")) this.hide(); else this.show(); }
    enhance() {
      // Rows are rebuilt on every render: re-apply the cursor before the
      // one-shot wiring guard.
      if (this._cmdSetActive) this._cmdSetActive(this._cmdCursor || 0);
      if (this._wiredCmdPalette) return;
      this._wiredCmdPalette = true;
      const search = () => this.querySelector(".c-command__field");
      const list = () => this.querySelector(".c-command-palette__list");
      const items = () => Array.from(this.querySelectorAll(".c-command-palette__item"));
      const visibleItems = () => items().filter((it) => !it.hidden);
      // A cursor, not the focus position: items are not focusable, so the cursor is the single source of truth for the active option.
      const setActive = (idx) => {
        const vis = visibleItems();
        if (!vis.length) { this._cmdCursor = 0; return; }
        this._cmdCursor = Math.max(0, Math.min(idx, vis.length - 1));
        vis.forEach((it, i) => it.classList.toggle("is-active", i === this._cmdCursor));
        const active = vis[this._cmdCursor];
        const s = search();
        if (s && active) s.setAttribute("aria-activedescendant", active.id);
        else if (s) s.removeAttribute("aria-activedescendant");
      };
      const filter = (q) => {
        const needle = (q || "").toLowerCase().trim();
        const custom = this._cmdCustomFilter;
        items().forEach((it) => {
          const raw = it.dataset.label || it.textContent || "";
          const label = raw.toLowerCase();
          const match = custom ? !!custom(raw, needle, it) : label.includes(needle);
          it.hidden = needle !== "" && !match;
        });
        // A group header stays only while it has a visible item before the
        // next header.
        Array.from(list().querySelectorAll(".c-command-palette__group")).forEach((g) => {
          let n = g.nextElementSibling, any = false;
          while (n && !n.classList.contains("c-command-palette__group")) {
            if (!n.hidden && n.classList.contains("c-command-palette__item")) any = true;
            n = n.nextElementSibling;
          }
          g.hidden = !any;
        });
        // No-results is a state, not an empty box.
        let empty = list().querySelector(".c-command-palette__empty");
        const anyVisible = items().some((it) => !it.hidden);
        if (!anyVisible) {
          if (!empty) { empty = document.createElement("div"); empty.className = "c-command-palette__empty"; empty.setAttribute("role", "status"); list().appendChild(empty); }
          empty.textContent = labelText(this, "no-matches", "No matches");
          empty.hidden = false;
        } else if (empty) empty.hidden = true;
        setActive(0);
      };
      const select = (it) => {
        if (!it) return;
        const detail = { index: Number(it.dataset.index), label: it.dataset.label || it.textContent };
        // The return value: the last committed command, readable without
        // listening for the event (R20 T-18).
        this.value = detail;
        this._remember(detail.label);
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail }));
        this.hide();
      };
      this._cmdSetActive = setActive;
      this._cmdFilter = filter;
      // Delegated on the host: the search node is rebuilt every render, so node-bound listeners would die.
      this.addEventListener("input", (e) => {
        const s = search();
        if (!s || e.target !== s) return;
        this._cmdQuery = s.value;
        filter(s.value);
        // U-22: the query is a controlled input — announce it so a host can
        // own the filter (and optionally set the `query` attribute back).
        this.dispatchEvent(new CustomEvent("contour:filter", { bubbles: true, composed: true, detail: { query: s.value } }));
      });
      this.addEventListener("keydown", (e) => {
        const s = search();
        if (!s || e.target !== s) return;
        const vis = visibleItems();
        if (e.key === "Escape") { e.preventDefault(); this.hide(); return; }
        if (!vis.length) return;
        if (e.key === "ArrowDown") { e.preventDefault(); setActive(this._cmdCursor + 1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setActive(this._cmdCursor - 1); }
        else if (e.key === "Home") { e.preventDefault(); setActive(0); }
        else if (e.key === "End") { e.preventDefault(); setActive(vis.length - 1); }
        else if (e.key === "Enter") { e.preventDefault(); select(vis[this._cmdCursor]); }
      });
      this.addEventListener("click", (e) => {
        const it = e.target && e.target.closest ? e.target.closest(".c-command-palette__item") : null;
        if (it && this.contains(it) && !it.hidden) select(it);
      });
      // focus return on close
      let lastFocus = null;
      this.addEventListener("beforetoggle", (e) => {
        if (e.newState === "open") {
          lastFocus = document.activeElement;
          this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
        } else {
          // Release containment when the popover closes via the platform (Escape, light-dismiss), not only via hide().
          modalContain(this, false);
          if (lastFocus && typeof lastFocus.focus === "function") {
            this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
            try { lastFocus.focus(); } catch (err) {}
          }
        }
      });
      // R24-112: release containment if the palette is removed while open.
      onDispose(this, () => { if (this.classList.contains("is-open") || this.matches(":popover-open")) modalContain(this, false); });
      // U-22: apply a controlled query on first render (before any input event).
      if (this._cmdQuery) filter(this._cmdQuery);
      setActive(0);
    }
  }
  define("contour-command-palette", ContourCommandPalette);
/**
 * Side Sheet: web component wrapper.
 * Attributes: `open`, `side`, `title`.
 */
class ContourSideSheet extends ContourBase {
    static get observed() { return ["open", "side", "title", "mode", "size"]; }
    static get properties() { return { open: { attribute: "open", type: Boolean }, side: { attribute: "side" }, title: { attribute: "title" }, mode: { attribute: "mode" }, size: { attribute: "size" } }; }
    // Dialog-family parity: the open attribute is the state; these methods route through it so the observer owns events, containment and focus.
    show() { this.setAttribute("open", ""); }
    // showModal is an action, not a state write (native dialog semantics):
    // it forces the modal path for this opening without touching `mode`.
    showModal() { this._sheetForceModal = true; this.show(); }
    close() { this.removeAttribute("open"); }
    get open() { return this.hasAttribute("open"); }
    set open(v) { if (v) this.show(); else this.close(); }
    _modal() { return this._sheetForceModal || (this.getAttribute("mode") || "modal") !== "non-modal"; }
    render() {
      this.classList.add("c-side-sheet");
      this.setAttribute("role", "dialog");
      // Non-modal mode keeps the background live: no aria-modal, no
      // containment, no focus trap (R20 T-19).
      if (this._modal()) this.setAttribute("aria-modal", "true");
      else this.removeAttribute("aria-modal");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("title") || "Side sheet");
      // Strip stale modifiers before projecting the current ones: changing
      // `side` or `size` used to accumulate classes.
      for (const c of Array.from(this.classList)) {
        if (/^c-side-sheet--(start|end|sm|md|lg)$/.test(c)) this.classList.remove(c);
      }
      const side = this.getAttribute("side") === "start" ? "start" : "end";
      this.classList.add("c-side-sheet--" + side);
      const size = this.getAttribute("size");
      if (size === "sm" || size === "md" || size === "lg") this.classList.add("c-side-sheet--" + size);
      if (this.getAttribute("mode") === "docked") this.classList.add("c-side-sheet--docked");
      if (this.hasAttribute("open")) { this.classList.add("is-open"); this.removeAttribute("inert"); }
      else { this.classList.remove("is-open"); // R24-119: inert when closed so content is not focusable offscreen.
        this.setAttribute("inert", ""); }
      const title = this.getAttribute("title");
      if (title) {
        const t = this.ensure(".c-side-sheet__title", () => { const el = document.createElement("div"); el.className = "c-side-sheet__title"; return el; });
        t.textContent = title;
      }
    }
    enhance() {
      if (this._wiredSideSheet) return;
      this._wiredSideSheet = true;
      let lastFocus = null;
      const keyHandler = (e) => {
        if (e.key === "Escape" && this.hasAttribute("open")) { e.preventDefault(); this.close(); return; }
        // The focus trap is modal-only; a non-modal sheet shares the page.
        if (e.key === "Tab" && this.hasAttribute("open") && this._modal()) {
          const focusables = Array.from(this.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")).filter((el) => !el.hasAttribute("disabled"));
          if (!focusables.length) { e.preventDefault(); return; }
          const first = focusables[0], last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener("keydown", keyHandler);
      onDispose(this, () => document.removeEventListener("keydown", keyHandler));
      this.addEventListener("click", (e) => {
        if (e.target === this) this.close();
      });
      // R33-110 / R34-96: swipe-to-close, scoped to a dedicated edge zone.
      // Touch/pen only; a drag that starts within EDGE_ZONE px of the anchored
      // edge and is not on an interactive/scrollable control moves the sheet;
      // past 80 px toward the edge it closes, a shorter drag snaps back. The
      // old handler started on any pointerdown, so a horizontal drag on a
      // nested input, table or range slider closed the sheet from inside it.
      const EDGE_ZONE = 24; // px; the WCAG 2.5.8 target floor, kept physical
      const SWIPE_CLOSE = 80; // px past which the sheet commits to closing
      // A control that owns its own horizontal gesture must never yield to the
      // sheet's swipe (nested input/table/range/select/editable/canvas).
      const SWIPE_BLOCK = "input, select, textarea, button, a[href], [role=slider], [role=spinbutton], [contenteditable], table, .c-table-wrap, canvas, [data-no-swipe]";
      const onBlocked = (t) => t instanceof Element && !!t.closest(SWIPE_BLOCK);
      // The anchored edge is physical: side=end is the inline-end edge, which
      // is the right in LTR and the left under RTL.
      const nearEdge = (clientX) => {
        const r = this.getBoundingClientRect();
        const rtl = getComputedStyle(this).direction === "rtl";
        const atInlineStart = this.getAttribute("side") === "start";
        const nearLeft = rtl ? !atInlineStart : atInlineStart;
        return nearLeft ? (clientX - r.left) <= EDGE_ZONE : (r.right - clientX) <= EDGE_ZONE;
      };
      let sheetSwipe = null;
      const onSheetMove = (e) => {
        if (!sheetSwipe) return;
        const dx = e.clientX - sheetSwipe.x;
        sheetSwipe.dx = dx;
        if (!sheetSwipe.active && Math.abs(dx) > 8) { sheetSwipe.active = true; this.classList.add("is-swiping"); }
        if (sheetSwipe.active) this.style.setProperty("--sheet-swipe-x", dx + "px");
      };
      const endSheetSwipe = () => {
        window.removeEventListener("pointermove", onSheetMove);
        window.removeEventListener("pointerup", endSheetSwipe);
        window.removeEventListener("pointercancel", endSheetSwipe);
        if (!sheetSwipe) return;
        const { dx, active } = sheetSwipe;
        sheetSwipe = null;
        this.classList.remove("is-swiping");
        this.style.removeProperty("--sheet-swipe-x");
        const closing = this.getAttribute("side") === "start" ? dx < -SWIPE_CLOSE : dx > SWIPE_CLOSE;
        if (active && closing) this.close();
      };
      this.addEventListener("pointerdown", (e) => {
        if (!this.hasAttribute("open")) return;
        if (e.pointerType === "mouse") return; // mouse keeps text/scroll selection
        // R34-96: only a drag that begins in the dedicated edge zone, off any
        // interactive/scrollable control, may swipe the sheet closed.
        if (onBlocked(e.target) || !nearEdge(e.clientX)) return;
        sheetSwipe = { x: e.clientX, dx: 0, active: false };
        window.addEventListener("pointermove", onSheetMove);
        window.addEventListener("pointerup", endSheetSwipe);
        window.addEventListener("pointercancel", endSheetSwipe);
      });
      onDispose(this, () => {
        window.removeEventListener("pointermove", onSheetMove);
        window.removeEventListener("pointerup", endSheetSwipe);
        window.removeEventListener("pointercancel", endSheetSwipe);
      });
      // Focus management: capture focus on open, restore on close; the transition guard decides whether a close happened.
      let wasOpen = false;
      const transition = () => {
        const isOpen = this.hasAttribute("open");
        if (isOpen && !wasOpen) {
          wasOpen = true;
          lastFocus = document.activeElement;
          if (this._modal()) modalContain(this, true);
          const first = this.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
          if (first) try { first.focus(); } catch (err) {}
          this.dispatchEvent(new CustomEvent("contour:open", { bubbles: true, composed: true }));
        } else if (!isOpen && wasOpen) {
          wasOpen = false;
          if (this._modal()) modalContain(this, false);
          this._sheetForceModal = false;
          if (lastFocus && typeof lastFocus.focus === "function") try { lastFocus.focus(); } catch (err) {}
          lastFocus = null;
          this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
        }
      };
      const obs = new MutationObserver(transition);
      obs.observe(this, { attributes: true, attributeFilter: ["open"] });
      if (this.hasAttribute("open")) transition();
      onDispose(this, () => { obs.disconnect(); if (this.hasAttribute("open") && this._modal()) modalContain(this, false); });
    }
  }
  define("contour-side-sheet", ContourSideSheet);

/**
 * Tour: a coach-mark walkthrough. Attributes: `steps` (JSON of strings or
 * {text, target}), `current`, `open`, and `persist` (with an `id`) to remember
 * completion in localStorage. The tour advances `current` itself (R20 T-20) —
 * clicks used to emit events only, so without a consumer round-trip the tour
 * never moved. ArrowLeft/Right step, Escape closes (only while open), the tip
 * positions near its step's target, and a step counter names the place.
 * Non-modal by design: the page behind stays live. The tip is a polite live
 * region; each step scrolls its target into view and focuses it when it is
 * focusable, otherwise the Next/Done button (UG-12).
 */
class ContourTour extends ContourBase {
    static get observed() { return ["steps", "current", "open", "persist", "id", "label"]; }
    static get properties() { return { steps: { attribute: "steps" }, current: { attribute: "current" }, open: { attribute: "open", type: Boolean }, persist: { attribute: "persist", type: Boolean }, label: { attribute: "label" } }; }
    _steps() {
      let parsed = [];
      try { const s = this.getAttribute("steps"); parsed = s ? JSON.parse(s) : []; } catch (e) { warnBadJson(this, "steps", e); parsed = []; }
      return Array.isArray(parsed) ? parsed : [];
    }
    _current(n) {
      const c = Number(this.getAttribute("current") || 0);
      return Number.isFinite(c) ? Math.min(Math.max(0, c), Math.max(0, n - 1)) : 0;
    }
    _storageKey() {
      if (!this.id) {
        if (this.hasAttribute("persist") && !this._tourWarnedNoId) {
          this._tourWarnedNoId = true;
          console.warn("[contour-tour] persist requires an id attribute");
        }
        return null;
      }
      return "contour-tour:" + this.id;
    }
    _completed() {
      if (!this.hasAttribute("persist")) return false;
      const key = this._storageKey();
      try { return key ? localStorage.getItem(key) === "done" : false; } catch (e) { return false; }
    }
    _markCompleted() {
      if (!this.hasAttribute("persist")) return;
      const key = this._storageKey();
      try { if (key) localStorage.setItem(key, "done"); } catch (e) { /* storage is best-effort */ }
    }
    show() { this.setAttribute("open", ""); }
    close() {
      if (!this.hasAttribute("open")) return;
      this.removeAttribute("open");
      this._markCompleted();
      this.dispatchEvent(new CustomEvent("contour:close", { bubbles: true, composed: true }));
    }
    render() {
      this.classList.add("c-tour");
      this.setAttribute("role", "dialog");
      // No aria-modal: a tour is a coach mark pointing at a page target, so the page behind stays live.
      // Label door (gap 5): `label` names the dialog when authored; explicit aria-label wins.
      this.setAttribute("aria-label", this.getAttribute("aria-label") || this.getAttribute("label") || labelText(this, "tour", "Tour"));
      const parsed = this._steps();
      // First render normalizes open state: a tour with steps starts open unless persistence says it completed; after that `open` is the source of truth.
      if (!this._tourInitialized) {
        this._tourInitialized = true;
        if (parsed.length && !this.hasAttribute("open") && !this._completed()) this.setAttribute("open", "");
      }
      const isOpen = this.hasAttribute("open") && parsed.length > 0;
      if (isOpen) this.removeAttribute("hidden"); else this.setAttribute("hidden", "");
      const current = this._current(parsed.length);
      const step = parsed[current] || {};
      const counter = this.ensure(".c-tour__step", () => { const el = document.createElement("div"); el.className = "c-tour__step"; return el; });
      counter.textContent = labelText(this, "step", "Step") + " " + (current + 1) + " / " + parsed.length;
      const tip = this.ensure(".c-tour__tip", () => { const el = document.createElement("div"); el.className = "c-tour__tip"; return el; });
      // UG-12: step changes must reach assistive tech — the tip is a polite
      // live region, so each new step text is announced without interrupting.
      tip.setAttribute("aria-live", "polite");
      tip.textContent = typeof step === "string" ? step : (step.text || step.title || "");
      if (counter.nextSibling !== tip) this.insertBefore(counter, tip);
      const nav = this.ensure(".c-tour__nav", () => { const el = document.createElement("div"); el.className = "c-tour__nav c-btn-group"; return el; });
      const back = this.ensure(".c-tour__back", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-tour__back"; el.type = "button"; return el; }, nav);
      back.textContent = labelText(this, "back", "Back");
      back.disabled = current === 0;
      const next = this.ensure(".c-tour__next", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-tour__next"; el.type = "button"; return el; }, nav);
      next.textContent = current >= parsed.length - 1 ? labelText(this, "done", "Done") : labelText(this, "next", "Next");
      const close = this.ensure(".c-tour__close", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-tour__close"; el.type = "button"; return el; }, nav);
      close.textContent = labelText(this, "close", "Close");
      // Keep the controls in order regardless of which were just created.
      if (nav.firstChild !== back) nav.insertBefore(back, nav.firstChild);
      if (back.nextSibling !== next) nav.insertBefore(next, back.nextSibling);
      if (next.nextSibling !== close) nav.insertBefore(close, next.nextSibling);
      // Target highlight: a step may name the element it points at, so the
      // reader sees what the tip is about instead of a floating box.
      if (this._tourTarget && this._tourTarget.classList) this._tourTarget.classList.remove("c-tour__target");
      this._tourTarget = null;
      const targetSel = isOpen && typeof step === "object" && step ? step.target : null;
      if (targetSel) {
        const target = document.querySelector(targetSel);
        if (target && target.classList) {
          target.classList.add("c-tour__target");
          this._tourTarget = target;
          // Scroll an offscreen target into view before positioning the tip, so both land on what the reader can see.
          if (typeof target.scrollIntoView === "function") {
            try { target.scrollIntoView({ block: "nearest" }); } catch (e) { /* best-effort */ }
          }
        }
      }
      if (isOpen) this._positionTour();
      // Focus rule: on open and step change, focus the spotlighted target when focusable, else Next; applied in a microtask after the base class's focus restoration.
      if (isOpen) {
        if (this._tourFocusStep !== current || !this._tourOpen) {
          this._tourFocusStep = current;
          queueMicrotask(() => {
            if (!this.isConnected || !this.hasAttribute("open")) return;
            // Re-resolve both nodes here (rule 12): a later render in the same
            // task may have superseded this step's target or rebuilt Next.
            const target = this._tourTarget;
            const focusable = target && target.isConnected && typeof target.focus === "function" && !target.disabled &&
              target.matches("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])");
            const el = focusable ? target : this.querySelector(".c-tour__next");
            if (el) { try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) { /* best-effort */ } } }
          });
        }
      } else {
        this._tourFocusStep = null;
      }
      this._tourOpen = isOpen;
    }
    _positionTour() {
      // Position near the target (below, or above when there is no room), clamped to the viewport; otherwise bottom-center.
      const vw = window.innerWidth, vh = window.innerHeight;
      const w = this.offsetWidth || 280, h = this.offsetHeight || 120;
      const target = this._tourTarget;
      if (target && target.getBoundingClientRect) {
        const r = target.getBoundingClientRect();
        let top = r.bottom + 8;
        if (top + h > vh - 8) top = Math.max(8, r.top - h - 8);
        const left = Math.min(Math.max(8, r.left), Math.max(8, vw - w - 8));
        this.style.insetBlockStart = top + "px";
        this.style.insetInlineStart = left + "px";
        this.style.insetBlockEnd = "auto";
        this.style.transform = "";
      } else {
        this.style.insetBlockStart = "auto";
        this.style.insetBlockEnd = "1rem";
        this.style.insetInlineStart = "50%";
        this.style.transform = "translateX(-50%)";
      }
    }
    enhance() {
      if (this._wiredTour) return;
      this._wiredTour = true;
      // A tour is a coach mark, not a modal: no modalContain, and focus follows the render() rule, never a page-wide trap.
      const step = (dir) => {
        const parsed = this._steps();
        if (!parsed.length || !this.hasAttribute("open")) return;
        const cur = this._current(parsed.length);
        if (dir === "next") {
          if (cur >= parsed.length - 1) { this.close(); return; }
          this.setAttribute("current", String(cur + 1));
          this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { direction: "next", index: cur + 1 } }));
        } else {
          if (cur === 0) return;
          this.setAttribute("current", String(cur - 1));
          this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { direction: "prev", index: cur - 1 } }));
        }
      };
      this._tourStep = step;
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        if (t.closest(".c-tour__next")) { step("next"); return; }
        if (t.closest(".c-tour__back")) { step("prev"); return; }
        if (t.closest(".c-tour__close")) this.close();
      });
      const keyHandler = (e) => {
        if (!this.hasAttribute("open")) return;
        const tag = e.target && e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (e.key === "Escape") { this.close(); return; }
        const inTour = this.contains(e.target) || (this._tourTarget && (e.target === this._tourTarget || this._tourTarget.contains(e.target)));
        if (!inTour) return;
        if (e.key === "ArrowRight") { e.preventDefault(); step("next"); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); step("prev"); }
      };
      document.addEventListener("keydown", keyHandler);
      const reposition = () => { if (this.hasAttribute("open")) this._positionTour(); };
      window.addEventListener("scroll", reposition, { passive: true, capture: true });
      window.addEventListener("resize", reposition, { passive: true });
      onDispose(this, () => {
        document.removeEventListener("keydown", keyHandler);
        window.removeEventListener("scroll", reposition, { capture: true });
        window.removeEventListener("resize", reposition);
        if (this._tourTarget && this._tourTarget.classList) this._tourTarget.classList.remove("c-tour__target");
      });
    }
  }
  define("contour-tour", ContourTour);




/**
 * Responsive Content: web component wrapper.
 * Attributes: `breakpoint`.
 */
class ContourResponsiveContent extends ContourBase {
    static get observed() { return ["breakpoint"]; }
    static get properties() { return { breakpoint: { attribute: "breakpoint" } }; }
    render() {
      this.classList.add("c-responsive-content");
      const bp = this.getAttribute("breakpoint") || "md";
      this.dataset.breakpoint = bp;
    }
  }
  define("contour-responsive-content", ContourResponsiveContent);
/**
 * Palette Editor: web component wrapper.
 * Attributes: `colors`.
 */
class ContourPaletteEditor extends ContourBase {
    static get observed() { return ["colors"]; }
    static get properties() { return { colors: { attribute: "colors" } }; }
    _palette() {
      let parsed = [];
      try { const c = this.getAttribute("colors"); parsed = c ? JSON.parse(c) : []; } catch (e) { warnBadJson(this, "colors", e); }
      if (!Array.isArray(parsed)) parsed = [];
      return parsed.map((c) => typeof c === "string" ? { color: c, name: c } : { color: String(c.color || c.value || "#000000"), name: String(c.name || c.label || c.color || c.value || "color") });
    }
    _writePalette(entries) {
      // Colors attribute IS the serialization: every edit/add/remove writes it back, so re-render keeps user's work.
      this.setAttribute("colors", JSON.stringify(entries.map((e) => e.name === e.color ? e.color : { color: e.color, name: e.name })));
    }
    render() {
      this.classList.add("c-palette-editor");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "palette-editor", "Palette editor"));
      const entries = this._palette();
      Array.from(this.querySelectorAll(".c-palette-editor__swatch, .c-palette-editor__edit, .c-palette-editor__remove, .c-palette-editor__add, .c-palette-editor__contrast")).forEach((n) => n.remove());
      entries.forEach((entry, i) => {
        const sw = document.createElement("button");
        sw.className = "c-palette-editor__swatch c-swatch" + (this._paletteSelected === i ? " is-selected" : "");
        sw.type = "button";
        sw.style.background = safeColor(entry.color);
        sw.dataset.color = entry.color;
        sw.dataset.index = String(i);
        sw.setAttribute("aria-label", entry.name);
        sw.setAttribute("aria-pressed", String(this._paletteSelected === i));
        this.appendChild(sw);
        // Native color input is the edit surface — platform's picker, not reinvented.
        const edit = document.createElement("input");
        edit.type = "color";
        edit.className = "c-palette-editor__edit";
        edit.value = /^#[0-9a-f]{6}$/i.test(entry.color) ? entry.color : "#000000";
        edit.dataset.index = String(i);
        edit.setAttribute("aria-label", labelText(this, "edit", "Edit") + " " + entry.name);
        this.appendChild(edit);
        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "c-palette-editor__remove";
        rm.dataset.index = String(i);
        rm.setAttribute("aria-label", labelText(this, "remove", "Remove") + " " + entry.name);
        rm.textContent = "×";
        this.appendChild(rm);
      });
      const add = document.createElement("button");
      add.type = "button";
      add.className = "c-palette-editor__add";
      add.setAttribute("aria-label", labelText(this, "add-color", "Add color"));
      add.textContent = "+";
      this.appendChild(add);
      // Contrast feedback for selected color: ratio against white/black, whether better meets AA.
      const sel = entries[this._paletteSelected];
      if (sel) {
        const lum = (hex) => {
          const m = /^#([0-9a-f]{6})$/i.exec(hex);
          if (!m) return null;
          const n = parseInt(m[1], 16);
          const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
          return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
        };
        const l = lum(sel.color);
        const out = document.createElement("span");
        out.className = "c-palette-editor__contrast";
        if (l === null) {
          out.textContent = sel.color;
        } else {
          const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          const onWhite = ratio(l, 1), onBlack = ratio(l, 0);
          const best = Math.max(onWhite, onBlack);
          out.textContent = sel.name + ": " + onWhite.toFixed(1) + ":1 on white, " + onBlack.toFixed(1) + ":1 on black — " + (best >= 4.5 ? "AA" : "below AA");
        }
        this.appendChild(out);
      }
    }
    enhance() {
      if (this._wiredPaletteEditor) return;
      this._wiredPaletteEditor = true;
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        const sw = t.closest(".c-palette-editor__swatch");
        if (sw && this.contains(sw)) {
          this._paletteSelected = Number(sw.dataset.index);
          this.requestRender();
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { color: sw.dataset.color } }));
          return;
        }
        const rm = t.closest(".c-palette-editor__remove");
        if (rm && this.contains(rm)) {
          const entries = this._palette();
          const i = Number(rm.dataset.index);
          const [gone] = entries.splice(i, 1);
          if (this._paletteSelected >= entries.length) this._paletteSelected = entries.length - 1;
          this._writePalette(entries);
          this.dispatchEvent(new CustomEvent("contour:remove", { bubbles: true, composed: true, detail: { value: gone ? gone.color : "" } }));
          return;
        }
        if (t.closest(".c-palette-editor__add")) {
          const entries = this._palette();
          const next = "#888888";
          entries.push({ color: next, name: next });
          this._paletteSelected = entries.length - 1;
          this._writePalette(entries);
          this.dispatchEvent(new CustomEvent("contour:add", { bubbles: true, composed: true, detail: { value: next } }));
        }
      });
      this.addEventListener("change", (e) => {
        const edit = e.target && e.target.closest ? e.target.closest(".c-palette-editor__edit") : null;
        if (!edit || !this.contains(edit)) return;
        const entries = this._palette();
        const i = Number(edit.dataset.index);
        if (!entries[i]) return;
        entries[i].color = edit.value;
        if (entries[i].name === entries[i].color || /^#[0-9a-f]{6}$/i.test(entries[i].name)) entries[i].name = edit.value;
        this._writePalette(entries);
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { color: edit.value, values: entries.map((en) => en.color) } }));
      });
      this.addEventListener("keydown", (e) => {
        const swatches = Array.from(this.querySelectorAll(".c-palette-editor__swatch"));
        if (!swatches.includes(e.target)) return;
        navKey(e, swatches, { wrap: true, enter: true, onKey: (k, idx, item) => { if (k === "Enter" || k === " ") item.click(); } });
      });
    }
  }
  define("contour-palette-editor", ContourPaletteEditor);

/**
 * Date Range: two native date (or datetime-local with `time`) inputs with a
 * shared label. Attributes: `start`, `end`, `label`, `time`, `min`, `max`,
 * `locale`, `name`, `required`, `disabled`. Form associated (R20 T-16): the
 * host submits the two dates as repeated entries under its name, reports
 * required/inverted validity, and resets to the authored defaults. The
 * inputs are distinctly named for assistive tech and cross-constrained
 * (end.min = start, start.max = end); a committed change writes start/end
 * back. The native pickers supply the calendar; timezone is the consumer's
 * (the values are local ISO strings, date-only unless `time`).
 */
class ContourDateRange extends ContourBase {
  static get observed() { return ["start", "end", "label", "time", "min", "max", "locale", "name", "required", "disabled"]; }
  static get properties() { return { start: { attribute: "start" }, end: { attribute: "end" }, label: { attribute: "label" }, time: { attribute: "time", type: Boolean }, min: { attribute: "min" }, max: { attribute: "max" }, locale: { attribute: "locale" }, name: { attribute: "name" }, required: { attribute: "required", type: Boolean }, disabled: { attribute: "disabled", type: Boolean } }; }
  static get formAssociated() { return true; }
    render() {
      this.classList.add("c-date-range");
      // Authored defaults captured before commit reflects into them.
      if (this._dateRangeDefaultStart === undefined) {
        this._dateRangeDefaultStart = this.getAttribute("start");
        this._dateRangeDefaultEnd = this.getAttribute("end");
      }
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", this.getAttribute("label") || "Date range");
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-date-range__label", () => { const el = document.createElement("span"); el.className = "c-date-range__label"; return el; });
        l.textContent = label;
      }
      const start = this.ensure(".c-date-range__start", () => { const el = document.createElement("input"); el.className = "c-input c-date-range__start"; return el; });
      start.type = this.hasAttribute("time") ? "datetime-local" : "date";
      start.value = this.getAttribute("start") || "";
      // Distinct names: both inputs had identical aria-label, so screen reader couldn't tell start from end.
      start.setAttribute("aria-label", label ? label + " — start" : "Start date");
      const end = this.ensure(".c-date-range__end", () => { const el = document.createElement("input"); el.className = "c-input c-date-range__end"; return el; });
      end.type = start.type;
      end.value = this.getAttribute("end") || "";
      end.setAttribute("aria-label", label ? label + " — end" : "End date");
      const min = this.getAttribute("min");
      const max = this.getAttribute("max");
      [start, end].forEach((input) => {
        if (min) input.min = min; else input.removeAttribute("min");
        if (max) input.max = max; else input.removeAttribute("max");
        if (this.getAttribute("locale")) input.lang = this.getAttribute("locale");
        if (this.hasAttribute("disabled")) input.setAttribute("disabled", ""); else input.removeAttribute("disabled");
      });
      // Cross-constraint: picker cannot offer inverted range.
      if (start.value) end.min = min && min > start.value ? min : start.value;
      if (end.value) start.max = max && max < end.value ? max : end.value;
      if (this.hasAttribute("required")) this.setAttribute("aria-required", "true"); else this.removeAttribute("aria-required");
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredDateRange) return;
      this._wiredDateRange = true;
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && (t.classList.contains("c-date-range__start") || t.classList.contains("c-date-range__end"))) {
          const s = this.querySelector(".c-date-range__start");
          const en = this.querySelector(".c-date-range__end");
          // Commit writes back; re-render re-applies values and refreshes cross-constraint.
          this.batch(() => {
            if (s) this.setAttribute("start", s.value);
            if (en) this.setAttribute("end", en.value);
          });
          this._syncFormValue();
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { start: s?.value, end: en?.value } }));
        }
      });
    }
    _syncFormValue() {
      if (!this._internals) return;
      const start = this.querySelector(".c-date-range__start")?.value || "";
      const end = this.querySelector(".c-date-range__end")?.value || "";
      const name = this.getAttribute("name");
      if (name && (start || end)) {
        const fd = new FormData();
        if (start) fd.append(name, start);
        if (end) fd.append(name, end);
        this._setFormValue(fd);
      } else {
        this._setFormValue(null);
      }
      const missing = this.hasAttribute("required") && (!start || !end);
      const inverted = !!(start && end && start > end);
      if (missing) this._setValidity({ valueMissing: true }, "Both dates are required.");
      else if (inverted) this._setValidity({ customError: true }, "Start must be on or before end.");
      else this._setValidity({});
      this._setCustomState("data-invalid", missing || inverted);
      for (const input of this.querySelectorAll("input")) input.setAttribute("aria-invalid", String(missing || inverted));
    }
    formResetCallback() {
      this._contourResetting = true;
      try {
        if (this._dateRangeDefaultStart === null) this.removeAttribute("start"); else this.setAttribute("start", this._dateRangeDefaultStart);
        if (this._dateRangeDefaultEnd === null) this.removeAttribute("end"); else this.setAttribute("end", this._dateRangeDefaultEnd);
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
    formStateRestoreCallback(state) {
      if (!this._internals || state == null) return;
      const values = state instanceof FormData ? Array.from(state.getAll(this.getAttribute("name"))).map(String) : String(state).split(",");
      this._contourResetting = true;
      try {
        this.setAttribute("start", values[0] || "");
        this.setAttribute("end", values[1] || "");
        this._syncFormValue();
      } finally {
        this._contourResetting = false;
      }
    }
  }
  define("contour-date-range", ContourDateRange);

/**
 * Shortcut: web component wrapper.
 * Attributes: `key`, `label`.
 */
class ContourShortcut extends ContourBase {
    static get observed() { return ["key", "label"]; }
    static get properties() { return { key: { attribute: "key" }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-shortcut");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "Keyboard shortcut");
      const key = this.getAttribute("key") || "";
      const label = this.getAttribute("label") || "";
      if (key) {
        const k = this.ensure(".c-shortcut__key", () => { const el = document.createElement("kbd"); el.className = "c-shortcut__key"; return el; });
        k.textContent = key;
      }
      if (label) {
        const l = this.ensure(".c-shortcut__label", () => { const el = document.createElement("span"); el.className = "c-shortcut__label"; return el; });
        l.textContent = label;
      }
    }
    enhance() {
      if (this._wiredShortcut) return;
      this._wiredShortcut = true;
      // Read key attribute PER EVENT: capturing at wire time left old combo firing after key change.
      // Arming unconditionally lets key added after upgrade work; empty/absent key never matches.
      const handler = (e) => {
        const key = this.getAttribute("key");
        if (key && e.key === key && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          this.dispatchEvent(new CustomEvent("contour:activate", { bubbles: true, composed: true }));
        }
      };
      this.listen(document, "keydown", handler);
    }
  }
  define("contour-shortcut", ContourShortcut);
/**
 * Date Picker: web component wrapper.
 * Attributes: `value`, `range`, `range-start`, `range-end`, `label`, `disabled`, `error`, `help`, `time`, `min`, `max`, `locale`.
 */
class ContourDatePicker extends ContourBase {
  static get formAssociated() { return true; }
  static get observed() { return ["value", "range", "range-start", "range-end", "label", "disabled", "error", "help", "time", "min", "max", "locale", "required", "name"]; }
  static get properties() { return { value: { attribute: "value" }, range: { attribute: "range", type: Boolean }, rangeStart: { attribute: "range-start" }, rangeEnd: { attribute: "range-end" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, time: { attribute: "time", type: Boolean }, min: { attribute: "min" }, max: { attribute: "max" }, locale: { attribute: "locale" } }; }
    render() {
      this.classList.add("c-date-picker");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "date-picker", "Date picker"));
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-date-picker__label", () => { const el = document.createElement("label"); el.className = "c-date-picker__label"; return el; });
        l.textContent = label;
      }
      const input = this.keepNode(this.ensure(".c-date-picker__input", () => { const el = document.createElement("input"); el.className = "c-input c-date-picker__input"; return el; }));
      const range = this.hasAttribute("range");
      const type = this.hasAttribute("time") ? "datetime-local" : "date";
      const configure = (control, value, name) => {
        control.type = type;
        // Don't clobber typed value: only write when not focused and value differs. Old code set value on every render, reverting typed date.
        const next = value || "";
        if (document.activeElement !== control && control.value !== next) control.value = next;
        control.setAttribute("aria-label", name);
        if (this.hasAttribute("min")) control.min = this.getAttribute("min"); else control.removeAttribute("min");
        if (this.hasAttribute("max")) control.max = this.getAttribute("max"); else control.removeAttribute("max");
        if (this.hasAttribute("locale")) control.lang = this.getAttribute("locale"); else control.removeAttribute("lang");
        if (this.hasAttribute("disabled")) control.setAttribute("disabled", ""); else control.removeAttribute("disabled");
      };
      configure(input, range ? this.getAttribute("range-start") : this.getAttribute("value"), range ? "Start date" : (label || "Date"));
      let end = this.querySelector(".c-date-picker__end");
      if (range) {
        end = this.keepNode(end || document.createElement("input"));
        end.className = "c-input c-date-picker__input c-date-picker__end";
        configure(end, this.getAttribute("range-end"), "End date");
        if (end.parentNode !== this) this.appendChild(end);
      } else if (end) end.remove();
      // Clamp values to [min, max] so picker never holds out-of-range date native input would accept.
      const dpMin = this.getAttribute("min");
      const dpMax = this.getAttribute("max");
      const clampDp = (control) => {
        if (!dpMin && !dpMax) return;
        const v = control.value;
        if (!v) return;
        let next = v;
        if (dpMin && next < dpMin) next = dpMin;
        if (dpMax && next > dpMax) next = dpMax;
        if (next !== v && document.activeElement !== control) control.value = next;
      };
      clampDp(input);
      if (end) clampDp(end);
      if (this.hasAttribute("disabled")) this.classList.add("is-disabled"); else this.classList.remove("is-disabled");
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-date-picker__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-date-picker__message"; if (!msg.id) msg.id = contourId("c-date-picker-message"); this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-date-picker__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
      // Associate error/help with inputs; flag inverted range.
      let pickerInvalid = !!err;
      if (this.hasAttribute("range")) pickerInvalid = pickerInvalid || this._validateRange();
      const describedBy = msg ? msg.id : "";
      const applyMsg = (ctrl) => {
        if (pickerInvalid) ctrl.setAttribute("aria-invalid", "true"); else ctrl.removeAttribute("aria-invalid");
        if (describedBy) ctrl.setAttribute("aria-describedby", describedBy); else ctrl.removeAttribute("aria-describedby");
      };
      applyMsg(input);
      const endEl = this.querySelector(".c-date-picker__end");
      if (endEl) applyMsg(endEl);
      // Calendar affordance: toggle + month grid alongside native input.
      const toggle = this.keepNode(this.ensure(".c-date-picker__calendar-toggle", () => {
        const el = document.createElement("button");
        el.className = "c-btn c-btn--sm c-date-picker__calendar-toggle";
        el.type = "button";
        el.setAttribute("aria-label", labelText(this, "open-calendar", "Open calendar"));
        el.setAttribute("aria-expanded", "false");
        // SVG glyph, not an emoji: the platform draws emoji in its own font,
        // off the DS type ramp.
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#i-chevron-down");
        svg.appendChild(use);
        el.appendChild(svg);
        return el;
      }));
      let cal = this.querySelector(".c-date-picker__calendar");
      if (!cal) { cal = document.createElement("div"); cal.className = "c-date-picker__calendar"; cal.setAttribute("hidden", ""); cal.setAttribute("role", "dialog"); cal.setAttribute("aria-label", labelText(this, "calendar", "Calendar")); this.appendChild(cal); }
      this.keepNode(cal);
      // `required` observed; post-upgrade change re-renders. Re-sync validity so empty required picker reports invalid.
      if (this._internals) this._syncFormValue();
    }
    _renderCalendar() {
      const cal = this.querySelector(".c-date-picker__calendar");
      if (!cal) return;
      const input = this.querySelector(".c-date-picker__input");
      // R31-72: a date-only string parsed by `new Date()` is UTC midnight, which
      // renders the previous day west of Greenwich. Build the local calendar day.
      // R37-021: prefer Temporal.PlainDate when available (timezone-free).
      const hasTemporal = typeof Temporal !== "undefined" && !!Temporal.PlainDate;
      const localDate = (s) => {
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || "");
        if (m) {
          if (hasTemporal) return Temporal.PlainDate.from(`${m[1]}-${m[2]}-${m[3]}`);
          return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        }
        return hasTemporal ? Temporal.Now.plainDateISO() : new Date();
      };
      const base = (input && input.value) ? localDate(input.value) : (hasTemporal ? Temporal.Now.plainDateISO() : new Date());
      const baseYear = (typeof base.getFullYear === "function") ? base.getFullYear() : base.year;
      const baseMonth = (typeof base.getMonth === "function") ? base.getMonth() : (base.month - 1);
      const month = this._calMonth || new Date(baseYear, baseMonth, 1);
      this._calMonth = month;
      const y = month.getFullYear();
      const m = month.getMonth();
      const locale = this.getAttribute("locale") || undefined;
      const firstDow = this._datePickerFirstDayOfWeek(locale);
      const first = new Date(y, m, 1);
      const startDay = (first.getDay() - firstDow + 7) % 7;
      const daysInMonth = hasTemporal ? Temporal.PlainDate.from({ year: y, month: m + 1, day: 1 }).daysInMonth : new Date(y, m + 1, 0).getDate();
      setHTML(cal, "");
      const header = document.createElement("div");
      header.className = "c-date-picker__calendar-header";
      const prev = document.createElement("button"); prev.type = "button"; prev.className = "c-btn c-btn--sm c-btn--icon"; setHTML(prev, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-left" /></svg>'); prev.setAttribute("aria-label", labelText(this, "previous-month", "Previous month"));
      const title = document.createElement("span"); title.className = "c-date-picker__calendar-title"; title.textContent = month.toLocaleString(this.getAttribute("locale") || undefined, { month: "long", year: "numeric" });
      const next = document.createElement("button"); next.type = "button"; next.className = "c-btn c-btn--sm c-btn--icon"; setHTML(next, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>'); next.setAttribute("aria-label", labelText(this, "next-month", "Next month"));
      header.appendChild(prev); header.appendChild(title); header.appendChild(next);
      cal.appendChild(header);
      const grid = document.createElement("div");
      grid.className = "c-date-picker__calendar-grid";
      grid.setAttribute("role", "grid");
      // Grid rows use `display: contents`: visual 7-col layout untouched; a11y tree gets real row/gridcell structure.
      grid.setAttribute("aria-label", title.textContent);
      const rowEl = () => {
        const row = document.createElement("div");
        row.className = "c-date-picker__calendar-row";
        row.setAttribute("role", "row");
        grid.appendChild(row);
        return row;
      };
      let row = rowEl();
      let cells = 0;
      const push = (cell) => {
        if (cells === 7) { row = rowEl(); cells = 0; }
        row.appendChild(cell);
        cells++;
      };
      const weekdaysShort = ["Su","Mo","Tu","We","Th","Fr","Sa"];
      const weekdaysLong = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
      for (let i = 0; i < 7; i++) {
        const w = (firstDow + i) % 7;
        const h = document.createElement("div");
        h.className = "c-date-picker__calendar-weekday";
        h.setAttribute("role", "columnheader");
        const ref = new Date(2026, 0, w + 1);
        h.setAttribute("aria-label", ref.toLocaleDateString(locale, { weekday: "long" }) || weekdaysLong[w]);
        h.textContent = ref.toLocaleDateString(locale, { weekday: "short" }) || weekdaysShort[w];
        push(h);
      }
      for (let i = 0; i < startDay; i++) {
        const empty = document.createElement("div");
        empty.className = "c-date-picker__calendar-day c-date-picker__calendar-day--empty";
        empty.setAttribute("role", "gridcell");
        empty.setAttribute("aria-hidden", "true");
        push(empty);
      }
      const selected = input ? input.value : "";
      const inMonth = selected && selected.slice(0, 7) === `${y}-${String(m + 1).padStart(2, "0")}`;
      const stopDay = inMonth ? parseInt(selected.slice(8, 10), 10) || 1 : 1;
      const dpMin = this.getAttribute("min");
      const dpMax = this.getAttribute("max");
      for (let d = 1; d <= daysInMonth; d++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "c-date-picker__calendar-day";
        btn.textContent = String(d);
        btn.setAttribute("role", "gridcell");
        // One tab stop for month; arrows move within grid.
        btn.setAttribute("tabindex", d === stopDay ? "0" : "-1");
        // "12" is a number, not a date; cell's name says the whole date.
        btn.setAttribute("aria-label", new Date(y, m, d).toLocaleDateString(this.getAttribute("locale") || undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
        const iso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        if (selected && selected.startsWith(iso)) { btn.classList.add("is-selected"); btn.setAttribute("aria-selected", "true"); }
        // Days outside [min, max] disabled and never commit.
        const outOfRange = (dpMin && iso < dpMin) || (dpMax && iso > dpMax);
        btn.disabled = outOfRange;
        if (outOfRange) btn.setAttribute("aria-disabled", "true");
        btn.setAttribute("tabindex", outOfRange ? "-1" : (d === stopDay ? "0" : "-1"));
        if (outOfRange) {
          push(btn);
          continue;
        }
        btn.addEventListener("click", () => {
          if (!input) return;
          const range = this.hasAttribute("range");
          // R31-63: write the HOST value attribute, not only the inner input, so
          // `valueAttr` reflects the pick and a re-render restores it. The base
          // re-renders on the attribute write; _syncFormValue below reads the
          // rebuilt control, and the change event is emitted from the host.
          if (range) {
            const endInput = this.querySelector(".c-date-picker__end");
            const setStart = this._rangeStartNext !== false;
            if (setStart) { this.setAttribute("range-start", iso); this._rangeStartNext = false; }
            else if (endInput) { this.setAttribute("range-end", iso); this._rangeStartNext = true; }
          } else {
            this.setAttribute("value", iso);
          }
          cal.setAttribute("hidden", "");
          const tgl = this.querySelector(".c-date-picker__calendar-toggle");
          if (tgl) tgl.setAttribute("aria-expanded", "false");
          this._validateRange();
          if (this._internals) this._syncFormValue();
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: this.getAttribute("value") } }));
        });
        push(btn);
      }
      cal.appendChild(grid);
      prev.addEventListener("click", () => { this._calMonth = new Date(y, m - 1, 1); this._renderCalendar(); });
      next.addEventListener("click", () => { this._calMonth = new Date(y, m + 1, 1); this._renderCalendar(); });
      if (this._internals) this._syncFormValue();
    }
    _syncFormValue() {
      if (!this._internals) return;
      const start = this.querySelector(".c-date-picker__input");
      const end = this.querySelector(".c-date-picker__end");
      // A range picker submits both ends; a single picker submits its value.
      if (this.hasAttribute("range") && end) {
        const s = start ? start.value : "";
        const e = end.value || "";
        const name = this.getAttribute("name");
        if (name && (s || e)) {
          const fd = new FormData();
          if (s) fd.append(name, s);
          if (e) fd.append(name, e);
          this._setFormValue(fd);
        } else {
          this._setFormValue(null);
        }
      } else {
        this._setFormValue(start && start.value ? start.value : null);
      }
      this._syncValidity(this.hasAttribute("required") && !(start && start.value));
    }
    formResetCallback() {
      const apply = () => {
        const start = this.querySelector(".c-date-picker__input");
        const end = this.querySelector(".c-date-picker__end");
        if (start) start.value = this.getAttribute("range-start") || this.getAttribute("value") || "";
        if (end) end.value = this.getAttribute("range-end") || "";
        this._syncFormValue();
      };
      apply();
      // The platform reset clears the inner inputs after this callback; re-apply
      // on the next microtask so the authored range survives.
      if (typeof queueMicrotask === "function") queueMicrotask(apply);
    }
    // R24-81: first day of week respected from locale (Sunday vs Monday).
    _datePickerFirstDayOfWeek(locale) {
      const sundayStart = ["en-US","en-CA","en-PH","ja-JP","ko-KR","th-TH","ar-SA","he-IL"];
      return sundayStart.includes(String(locale || "").toLowerCase()) ? 0 : 1;
    }
    // R24-81: flag an inverted range (start > end) on both inputs, unless an
    // explicit error attribute already owns aria-invalid.
    _validateRange() {
      if (!this.hasAttribute("range")) return false;
      const start = this.querySelector(".c-date-picker__input");
      const end = this.querySelector(".c-date-picker__end");
      if (!start || !end) return false;
      const inverted = !!start.value && !!end.value && start.value > end.value;
      if (this.getAttribute("error")) return inverted;
      if (inverted) { start.setAttribute("aria-invalid", "true"); end.setAttribute("aria-invalid", "true"); }
      else { start.removeAttribute("aria-invalid"); end.removeAttribute("aria-invalid"); }
      return inverted;
    }
    enhance() {
      if (this._wiredDatePicker) return;
      this._wiredDatePicker = true;
      this._syncFormValue();
      this.addEventListener("change", () => { this._syncFormValue(); });
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList.contains("c-date-picker__input")) {
          const end = this.querySelector(".c-date-picker__end");
          const detail = end ? { start: this.querySelector(".c-date-picker__input").value, end: end.value } : { value: t.value };
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail }));
        }
      });
      const toggle = () => {
        const cal = this.querySelector(".c-date-picker__calendar");
        const btn = this.querySelector(".c-date-picker__calendar-toggle");
        if (!cal) return;
        const hidden = cal.hasAttribute("hidden");
        if (hidden) { cal.removeAttribute("hidden"); if (btn) btn.setAttribute("aria-expanded", "true"); this._renderCalendar(); }
        else { cal.setAttribute("hidden", ""); if (btn) btn.setAttribute("aria-expanded", "false"); }
      };
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-date-picker__calendar-toggle") : null;
        if (btn && this.contains(btn)) { e.preventDefault(); toggle(); }
        // R24-52: outside-click closes the calendar.
        const cal = this.querySelector(".c-date-picker__calendar");
        if (cal && !cal.hasAttribute("hidden") && !cal.contains(e.target) && !btn) {
          cal.setAttribute("hidden", "");
          const toggleBtn = this.querySelector(".c-date-picker__calendar-toggle");
          if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
        }
      });
      // Grid keyboard: one tab stop, arrows move by day/week, Home/End reach month ends, PageUp/Down change month; delegated on the host since cells are rebuilt.
      this.addEventListener("keydown", (e) => {
        const cal = this.querySelector(".c-date-picker__calendar");
        if (!cal || cal.hasAttribute("hidden")) return;
        // R24-52: Escape closes the calendar and returns focus to the toggle.
        if (e.key === "Escape") {
          e.preventDefault();
          cal.setAttribute("hidden", "");
          const btn = this.querySelector(".c-date-picker__calendar-toggle");
          if (btn) { btn.setAttribute("aria-expanded", "false"); btn.focus(); }
          return;
        }
        const cells = Array.from(cal.querySelectorAll('[role="gridcell"]:not([aria-hidden="true"])'));
        const i = cells.indexOf(document.activeElement);
        if (i < 0) return;
        if (e.key === "PageUp" || e.key === "PageDown") {
          e.preventDefault();
          const btn = this.querySelector(e.key === "PageUp" ? ".c-date-picker__calendar-header button:first-child" : ".c-date-picker__calendar-header button:last-child");
          if (btn) btn.click();
          return;
        }
        const isDisabled = (c) => c.disabled === true || c.getAttribute("aria-disabled") === "true";
        let next = -1;
        let delta = 0;
        if (e.key === "ArrowRight") { next = i + 1; delta = 1; }
        else if (e.key === "ArrowLeft") { next = i - 1; delta = -1; }
        else if (e.key === "ArrowDown") { next = i + 7; delta = 7; }
        else if (e.key === "ArrowUp") { next = i - 7; delta = -7; }
        else if (e.key === "Home" || e.key === "End") {
          // R34-14: Home/End land on the first/last *enabled* cell, not a disabled one.
          e.preventDefault();
          if (e.key === "Home") next = cells.findIndex((c) => !isDisabled(c));
          else { for (let k = cells.length - 1; k >= 0; k--) { if (!isDisabled(cells[k])) { next = k; break; } } }
          if (next < 0) return;
          cells.forEach((cell, j) => cell.setAttribute("tabindex", j === next ? "0" : "-1"));
          cells[next].focus();
          return;
        } else return;
        e.preventDefault();
        // R34-14: arrow navigation skips disabled (out-of-range) cells in the move
        // direction instead of focusing a disabled button.
        while (next >= 0 && next < cells.length && isDisabled(cells[next])) next += delta;
        if (next < 0 || next >= cells.length || isDisabled(cells[next])) return;
        cells.forEach((cell, j) => cell.setAttribute("tabindex", j === next ? "0" : "-1"));
        cells[next].focus();
      });
    }
  }
  define("contour-date-picker", ContourDatePicker);

/**
 * Rating: web component wrapper.
 * Attributes: `value`, `max`, `color`, `readonly`, `disabled`, `name`.
 */
class ContourRating extends ContourBase {
    static get observed() { return ["value", "max", "color", "readonly", "disabled", "name"]; }
    static get properties() { return { value: { attribute: "value", type: Number }, max: { attribute: "max", type: Number }, color: { attribute: "color" }, readonly: { attribute: "readonly", type: Boolean }, disabled: { attribute: "disabled", type: Boolean }, name: { attribute: "name" } }; }
    static get formAssociated() { return true; }
    render() {
      this.classList.add("c-rating");
      if (!this.hasAttribute("role")) this.setAttribute("role", "radiogroup");
      // The group's name is the author's choice; "Rating" is only the fallback.
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "rating", "Rating"));
      const max = parseInt(this.getAttribute("max") || "5", 10) || 5;
      const value = parseInt(this.getAttribute("value") || "0", 10) || 0;
      const color = this.getAttribute("color");
      const readonly = flagOn(this, "readonly");
      const disabled = flagOn(this, "disabled");
      Array.from(this.querySelectorAll(".c-rating__star")).forEach((n) => n.remove());
      // A radiogroup is one tab stop, arrow keys move within it. The checked
      // star (or the first when nothing is rated) is the one Tab reaches.
      const stop = value >= 1 && value <= max ? value : 1;
      for (let i = 1; i <= max; i++) {
        const star = document.createElement("button");
        star.className = "c-rating__star" + (i <= value ? " c-rating__star--filled" : "");
        star.type = "button";
        star.setAttribute("role", "radio");
        star.setAttribute("aria-checked", String(i === value));
        // A radio with no name is unnamed; the swatch is aria-hidden, so the star must carry a name.
        star.setAttribute("aria-label", i + (i === 1 ? " star" : " stars"));
        star.setAttribute("tabindex", String(i === stop ? 0 : -1));
        if (readonly || disabled) {
          star.setAttribute("aria-disabled", "true");
          star.disabled = true;
          star.tabIndex = -1;
        }
        setHTML(star, '<span class="c-rating__swatch' + (i <= value ? ' c-rating__swatch--filled' : '') + '" aria-hidden="true"></span>');
        if (color && i <= value) {
          const sw = star.firstChild;
          const safe = safeColor(color);
          if (sw && safe) {
            sw.style.backgroundColor = safe;
            sw.style.borderColor = safe;
          }
        }
        star.dataset.value = String(i);
        star.setAttribute("aria-label", i + " star" + (i > 1 ? "s" : ""));
        this.appendChild(star);
      }
      if (this._internals) this._syncFormValue();
    }
    _syncFormValue() {
      if (!this._internals) return;
      const name = this.getAttribute("name");
      const value = this.getAttribute("value");
      if (name && value) this._setFormValue(value);
      else this._setFormValue(null);
    }
    enhance() {
      if (this._wiredRating) return;
      this._wiredRating = true;
      const stars = () => Array.from(this.querySelectorAll(".c-rating__star"));
      // Selection is one state change: aria-checked, the roving tab stop and the event move together.
      const select = (v) => {
        if (flagOn(this, "readonly") || flagOn(this, "disabled")) return;
        stars().forEach((st) => {
          const on = parseInt(st.dataset.value, 10) === v;
          st.setAttribute("aria-checked", String(on));
          st.setAttribute("tabindex", on ? "0" : "-1");
          st.classList.toggle("c-rating__star--filled", parseInt(st.dataset.value, 10) <= v);
          const sw = st.querySelector(".c-rating__swatch");
          if (sw) sw.classList.toggle("c-rating__swatch--filled", parseInt(st.dataset.value, 10) <= v);
        });
        // R24-50: write the value back to the attribute so the selection
        // survives a re-render.
        this.setAttribute("value", String(v));
        this._syncFormValue();
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: v } }));
      };
      this.addEventListener("click", (e) => {
        const star = e.target && e.target.closest ? e.target.closest(".c-rating__star") : null;
        if (star && this.contains(star)) select(parseInt(star.dataset.value, 10));
      });
      this.addEventListener("keydown", (e) => {
        const all = stars();
        if (!all.length) return;
        navKey(e, all, {
          wrap: false,
          homeEnd: true,
          onNavigate: (i) => { select(parseInt(all[i].dataset.value, 10)); },
          onKey: (key, i) => { if (key === "Enter" || key === " ") select(parseInt(all[i].dataset.value, 10)); },
        });
      });
    }
  }
  define("contour-rating", ContourRating);

/**
 * Time Picker: web component wrapper.
 * Attributes: `value`, `label`, `disabled`, `error`, `help`.
 */
class ContourTimePicker extends ContourBase {
    static get formAssociated() { return true; }
    static get observed() { return ["value", "label", "disabled", "error", "help"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" } }; }
    render() {
      this.classList.add("c-time-picker");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "time-picker", "Time picker"));
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-time-picker__label", () => { const el = document.createElement("label"); el.className = "c-time-picker__label"; return el; });
        l.textContent = label;
      }
      const input = this.ensure(".c-time-picker__input", () => { const el = document.createElement("input"); el.className = "c-input c-time-picker__input"; el.type = "time"; el.setAttribute("aria-label", this.getAttribute("label") || "Time picker"); return el; });
      input.value = this.getAttribute("value") || "";
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-time-picker__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-time-picker__message"; if (!msg.id) msg.id = contourId("c-time-picker-message"); this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-time-picker__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
      // R24-81: associate the error/help message with the input.
      const tMsg = msg ? msg.id : "";
      if (err) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
      if (tMsg) input.setAttribute("aria-describedby", tMsg); else input.removeAttribute("aria-describedby");
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredTimePicker) return;
      this._wiredTimePicker = true;
      this._syncFormValue();
      this.addEventListener("change", () => { this._syncFormValue(); });
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList.contains("c-time-picker__input")) {
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: t.value } }));
        }
      });
    }
  }
  define("contour-time-picker", ContourTimePicker);

/**
 * Color Picker: web component wrapper.
 * Attributes: `value`, `label`, `disabled`, `error`, `help`, `alpha`, `presets`.
 */
class ContourColorPicker extends ContourBase {
    static get formAssociated() { return true; }
    static get observed() { return ["value", "label", "disabled", "required", "error", "help", "alpha", "presets"]; }
    static get properties() { return { value: { attribute: "value" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean }, required: { attribute: "required", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, alpha: { attribute: "alpha", type: Boolean }, presets: { attribute: "presets" } }; }
    render() {
      this.classList.add("c-color-picker");
      this.setAttribute("role", "group");
      this.setAttribute("aria-label", labelText(this, "color-picker", "Color picker"));
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-color-picker__label", () => { const el = document.createElement("label"); el.className = "c-color-picker__label"; return el; });
        l.textContent = label;
      }
      const input = this.ensure(".c-color-picker__input", () => { const el = document.createElement("input"); el.className = "c-color-picker__input"; el.type = "color"; return el; });
      // R31-68: do not default an unset picker to #000000. A native color input
      // always paints some colour, so an unset value is marked `data-empty`
      // (CSS shows a "No colour" swatch) and the input is left at the platform
      // default rather than the component asserting black.
      const rawValue = this.getAttribute("value") || "";
      const hasColor = /^#?[0-9a-f]{6}([0-9a-f]{2})?$/i.test(rawValue);
      if (hasColor) { input.value = rawValue.slice(0, 7); this.removeAttribute("data-empty"); }
      else { input.value = ""; this.setAttribute("data-empty", ""); }
      // R34-20: the empty swatch is a CSS ::before pseudo (visual only); give
      // assistive tech real text so an empty picker is not announced as a bare
      // colour input. The pseudo stays for the visual, this carries the words.
      let emptyNode = this.querySelector(".c-color-picker__empty");
      if (!hasColor) {
        if (!emptyNode) {
          emptyNode = document.createElement("span");
          emptyNode.className = "c-color-picker__empty visually-hidden";
          this.appendChild(emptyNode);
        }
        emptyNode.textContent = labelText(this, "no-color", "No colour");
      } else if (emptyNode) {
        emptyNode.remove();
      }
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", label || "Color");
      // R31-68: a required picker propagates `required` to the native input, so
      // an empty (data-empty) value blocks form submission.
      if (this.hasAttribute("required")) input.setAttribute("required", ""); else input.removeAttribute("required");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      // Alpha channel (optional).
      if (this.hasAttribute("alpha")) {
        const alpha = this.ensure(".c-color-picker__alpha", () => { const el = document.createElement("input"); el.className = "c-color-picker__alpha"; el.type = "range"; el.min = "0"; el.max = "1"; el.step = "0.01"; return el; });
        // R31-68: parse alpha only from a real #rrggbbaa value; an unset picker
        // must not report alpha 1 over an implicit black.
        const a = hasColor && rawValue.length === 9 ? parseInt(rawValue.slice(7, 9), 16) / 255 : 1;
        alpha.value = String(a);
        alpha.setAttribute("aria-label", labelText(this, "alpha", "Alpha"));
      } else {
        const a = this.querySelector(".c-color-picker__alpha");
        if (a) a.remove();
      }
      // Presets.
      const presetsAttr = this.getAttribute("presets");
      let presets = [];
      if (presetsAttr) { try { presets = JSON.parse(presetsAttr); } catch (e) { warnBadJson(this, "presets", e); presets = []; } }
      const oldPresets = this.querySelector(".c-color-picker__presets");
      if (oldPresets) oldPresets.remove();
      if (Array.isArray(presets) && presets.length) {
        const wrap = document.createElement("div");
        wrap.className = "c-color-picker__presets";
        presets.forEach((c) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "c-color-picker__preset";
          const safe = safeColor(c);
          if (!safe) return;
          btn.style.background = safe;
          btn.dataset.color = safe;
          btn.setAttribute("aria-label", labelText(this, "preset", "Preset") + " " + c);
          wrap.appendChild(btn);
        });
        this.appendChild(wrap);
      }
      // Eyedropper (if supported).
      if (typeof window !== "undefined" && "EyeDropper" in window) {
        const ed = this.ensure(".c-color-picker__eyedropper", () => { const el = document.createElement("button"); el.className = "c-color-picker__eyedropper"; el.type = "button"; el.textContent = labelText(this, "pick", "Pick"); el.setAttribute("aria-label", labelText(this, "pick-color", "Pick color from screen")); return el; });
        if (this.hasAttribute("disabled")) ed.setAttribute("disabled", "");
        else ed.removeAttribute("disabled");
      } else {
        const ed = this.querySelector(".c-color-picker__eyedropper");
        if (ed) ed.remove();
      }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-color-picker__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-color-picker__message"; if (!msg.id) msg.id = contourId("c-color-picker-message"); this.appendChild(msg); }
        msg.textContent = err || help || "";
        msg.classList.toggle("c-color-picker__message--error", !!err);
      } else if (msg) { msg.remove(); }
      if (err) this.classList.add("is-error"); else this.classList.remove("is-error");
      // R24-81: associate the error/help message with the input.
      const cMsg = msg ? msg.id : "";
      if (err) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
      if (cMsg) input.setAttribute("aria-describedby", cMsg); else input.removeAttribute("aria-describedby");
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredColorPicker) return;
      this._wiredColorPicker = true;
      this._syncFormValue();
      this.addEventListener("change", () => { this._syncFormValue(); });
      this.addEventListener("contour:change", () => { this._syncFormValue(); });
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList.contains("c-color-picker__input")) {
          // R24-50: write the value back to the attribute so the selection
          // survives a re-render. R31-68: keep any existing alpha suffix so a
          // base-colour change does not silently drop the alpha channel.
          const prev = this.getAttribute("value") || "";
          const alphaSuffix = prev.length === 9 ? prev.slice(7, 9) : "";
          const next = t.value.slice(0, 7) + alphaSuffix;
          this.setAttribute("value", next);
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: next } }));
        }
        if (t && t.classList.contains("c-color-picker__alpha")) {
          const base = (this.getAttribute("value") || "#000000").slice(0, 7);
          const a = Math.round(parseFloat(t.value) * 255).toString(16).padStart(2, "0");
          const val = base + a;
          this.setAttribute("value", val);
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: val } }));
        }
      });
      this.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".c-color-picker__preset") : null;
        if (btn && this.contains(btn)) {
          const c = btn.dataset.color;
          if (c) {
            this.setAttribute("value", c);
            const input = this.querySelector(".c-color-picker__input");
            if (input) input.value = c.slice(0, 7);
            this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: c } }));
          }
        }
        const ed = e.target && e.target.closest ? e.target.closest(".c-color-picker__eyedropper") : null;
        if (ed && this.contains(ed) && typeof window !== "undefined" && "EyeDropper" in window) {
          e.preventDefault();
          const dropper = new window.EyeDropper();
          dropper.open().then((r) => {
            if (r && r.sRGBHex) {
              this.setAttribute("value", r.sRGBHex);
              const input = this.querySelector(".c-color-picker__input");
              if (input) input.value = r.sRGBHex;
              this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: r.sRGBHex } }));
            }
          }).catch(() => {});
        }
      });
    }
  }
  define("contour-color-picker", ContourColorPicker);

/**
 * Number Field: web component wrapper.
 * Attributes: `value`, `min`, `max`, `step`, `label`, `disabled`, `error`, `help`.
 */
class ContourNumberField extends ContourBase {
    static get formAssociated() { return true; }
    static get observed() { return ["value", "min", "max", "step", "label", "disabled", "error", "help"]; }
    static get properties() { return { value: { attribute: "value" }, min: { attribute: "min" }, max: { attribute: "max" }, step: { attribute: "step" }, label: { attribute: "label" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" } }; }
    render() {
      this.classList.add("c-number-field");
      const label = this.getAttribute("label");
      if (label) {
        const l = this.ensure(".c-number-field__label", () => { const el = document.createElement("label"); el.className = "c-number-field__label"; return el; });
        l.textContent = label;
      }
      const input = this.ensure(".c-number-field__input", () => { const el = document.createElement("input"); el.className = "c-input c-number-field__input"; el.type = "number"; el.setAttribute("role", "spinbutton"); return el; });
      if (!input.id) input.id = contourId("nf-input");
      const lblEl = this.querySelector(".c-number-field__label");
      if (lblEl) lblEl.setAttribute("for", input.id);
      if (this.getAttribute("value") !== null) input.value = this.getAttribute("value");
      if (this.getAttribute("min") !== null) input.min = this.getAttribute("min");
      if (this.getAttribute("max") !== null) input.max = this.getAttribute("max");
      if (this.getAttribute("step") !== null) input.step = this.getAttribute("step");
      const v = input.value;
      input.setAttribute("aria-valuenow", v === "" ? "" : v);
      if (input.min !== "") input.setAttribute("aria-valuemin", input.min);
      if (input.max !== "") input.setAttribute("aria-valuemax", input.max);
      if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", label || "Number");
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-number-field__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-number-field__message"; this.appendChild(msg); }
        if (!msg.id) msg.id = contourId("nf-msg");
        msg.textContent = err || help || "";
        msg.classList.toggle("c-number-field__message--error", !!err);
        if (err) msg.setAttribute("role", "alert"); else msg.removeAttribute("role");
        input.setAttribute("aria-describedby", msg.id);
      } else {
        if (msg) msg.remove();
        input.removeAttribute("aria-describedby");
      }
      if (err) {
        this.classList.add("is-error");
        input.setAttribute("aria-invalid", "true");
      } else {
        this.classList.remove("is-error");
        input.removeAttribute("aria-invalid");
      }
      // R24-117: removed dead calendar toggle — a number field has no calendar.
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredNumberField) return;
      this._wiredNumberField = true;
      this._syncFormValue();
      this.addEventListener("change", () => { this._syncFormValue(); });
      this.addEventListener("change", (e) => {
        const t = e.target;
        if (t && t.classList.contains("c-number-field__input")) {
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: t.value } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const input = this.querySelector(".c-number-field__input");
        if (!input || document.activeElement !== input) return;
        const step = Number(input.step) || 1;
        const min = input.min === "" ? -Infinity : Number(input.min);
        const max = input.max === "" ? Infinity : Number(input.max);
        let next = null;
        if (e.key === "ArrowUp") next = (Number(input.value) || 0) + step;
        else if (e.key === "ArrowDown") next = (Number(input.value) || 0) - step;
        else if (e.key === "Home") next = min === -Infinity ? 0 : min;
        else if (e.key === "End") next = max === Infinity ? (Number(input.value) || 0) : max;
        if (next !== null) {
          e.preventDefault();
          next = Math.min(max, Math.max(min, next));
          input.value = String(next);
          input.setAttribute("aria-valuenow", String(next));
          // R24-117: write value back to attribute so it survives re-render.
          this.setAttribute("value", String(next));
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: input.value } }));
        }
      });
    }
  }
  define("contour-number-field", ContourNumberField);
/**
 * File Upload: web component wrapper.
 * Attributes: `label`, `accept`, `multiple`, `progress`.
 */
class ContourFileUpload extends ContourBase {
    static get formAssociated() { return true; }
    static get observed() { return ["label", "accept", "multiple", "progress", "name"]; }
    static get properties() { return { label: { attribute: "label" }, accept: { attribute: "accept" }, multiple: { attribute: "multiple", type: Boolean }, progress: { attribute: "progress" }, name: { attribute: "name" } }; }
    render() {
      this.classList.add("c-file-upload");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || "File upload");
      const label = this.getAttribute("label") || "Drop files here or click to browse";
      const dz = this.ensure(".c-file-upload__dropzone", () => { const el = document.createElement("div"); el.className = "c-file-upload__dropzone"; el.setAttribute("role", "button"); el.tabIndex = 0; return el; });
      dz.textContent = label;
      const input = this.ensure(".c-file-upload__input", () => { const el = document.createElement("input"); el.className = "c-file-upload__input"; el.type = "file"; el.hidden = true; return el; });
      // Keep the file input alive across re-renders: it carries the selected FileList, which a rebuild would drop.
      this.keepNode(input);
      input.accept = this.getAttribute("accept") || "";
      input.multiple = this.hasAttribute("multiple");
      const p = this.getAttribute("progress");
      if (p !== null) {
        const bar = this.ensure(".c-file-upload__progress", () => { const el = document.createElement("progress"); el.className = "c-file-upload__progress"; return el; });
        bar.value = Number(p) || 0;
        bar.max = 100;
      } else {
        const bar = this.querySelector(".c-file-upload__progress");
        if (bar) bar.remove();
      }
      const preview = this.ensure(".c-file-upload__preview", () => { const el = document.createElement("div"); el.className = "c-file-upload__preview"; return el; });
      if (!preview) {}
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredFileUpload) return;
      this._wiredFileUpload = true;
      this._syncFormValue();
      this.addEventListener("change", () => { this._syncFormValue(); });
      const dz = () => this.querySelector(".c-file-upload__dropzone");
      const input = () => this.querySelector(".c-file-upload__input");
      const activate = () => { const i = input(); if (i) i.click(); };
      // `input.files` is a FileList, not an Array; build a real one via DataTransfer so the drop reaches the input.
      const assignFiles = (i, files) => {
        try {
          const dt = new DataTransfer();
          Array.from(files || []).forEach((f) => dt.items.add(f));
          i.files = dt.files;
        } catch (err) { /* unsupported: leave the native picker as the source */ }
      };
      this.addEventListener("click", (e) => { const d = dz(); if (e.target === d || (d && d.contains(e.target))) { activate(); } });
      this.addEventListener("keydown", (e) => { const d = dz(); if ((e.target === d || (d && d.contains(e.target))) && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); activate(); } });
      const renderPreview = (files) => {
        const preview = this.querySelector(".c-file-upload__preview");
        if (!preview) return;
        // Revoke the previous object URLs before dropping the <img> nodes, or
        // every re-render leaks a blob.
        this._revokeObjectUrls();
        setHTML(preview, "");
        Array.from(files || []).forEach((f) => {
          const item = document.createElement("div");
          item.className = "c-file-upload__preview-item";
          if (f.type && f.type.startsWith("image/")) {
            const img = document.createElement("img");
            img.className = "c-file-upload__preview-thumb";
            img.alt = f.name;
            img.loading = "lazy";
            img.decoding = "async";
            try { const u = URL.createObjectURL(f); img.src = u; (this._objectUrls || (this._objectUrls = [])).push(u); } catch (e) {}
            item.appendChild(img);
          } else {
            const name = document.createElement("span");
            name.className = "c-file-upload__preview-name";
            name.textContent = f.name;
            name.title = f.name;
            item.appendChild(name);
          }
          preview.appendChild(item);
        });
      };
      this.addEventListener("change", (e) => { const t = e.target; if (t && t.classList.contains("c-file-upload__input")) { renderPreview(t.files); this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { files: t.files } })); } });
      // drag-drop already dispatches contour:change; also render preview there
      this.addEventListener("dragover", (e) => { e.preventDefault(); this.classList.add("is-dragover"); });
      this.addEventListener("dragleave", () => this.classList.remove("is-dragover"));
      this.addEventListener("drop", (e) => {
        e.preventDefault();
        this.classList.remove("is-dragover");
        const i = input();
        if (i && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          // R24-116: enforce accept on drop.
          const accept = this.getAttribute("accept");
          if (accept) {
            const acceptTypes = accept.split(",").map((s) => s.trim().toLowerCase());
            const valid = Array.from(e.dataTransfer.files).filter((f) => {
              const name = f.name.toLowerCase();
              return acceptTypes.some((a) => {
                if (a.startsWith(".")) return name.endsWith(a);
                if (a.endsWith("/*")) return f.type.toLowerCase().startsWith(a.slice(0, -1));
                return f.type.toLowerCase() === a;
              });
            });
            if (valid.length === 0) {
              // R34-21: a fully rejected drop is announced, not swallowed.
              const msg = labelText(this, "file-rejected", "No files match the accepted types");
              this.dispatchEvent(new CustomEvent("contour:error", { bubbles: true, composed: true, detail: { src: "", message: msg, name: "file-rejected", status: 0 } }));
              return;
            }
            // R34-21: enforce multiple=false — keep only the first accepted file.
            const accepted = this.hasAttribute("multiple") ? valid : valid.slice(0, 1);
            assignFiles(i, accepted);
            renderPreview(accepted);
            // R24-116: sync form value on drop.
            this._syncFormValue();
            this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { files: accepted } }));
          } else {
            assignFiles(i, e.dataTransfer.files);
            renderPreview(e.dataTransfer.files);
            this._syncFormValue();
            this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { files: e.dataTransfer.files } }));
          }
        }
      });
    }
    disconnectedCallback() {
      super.disconnectedCallback();
      this._revokeObjectUrls();
    }
    _revokeObjectUrls() {
      if (!this._objectUrls) return;
      this._objectUrls.forEach((u) => { try { URL.revokeObjectURL(u); } catch (e) {} });
      this._objectUrls = [];
    }
    // Form-value sync override (R16-06): submit the selected File(s) via
    // FormData rather than the input's (useless) path string.
    _syncFormValue() {
      if (!this._internals) return;
      const inp = this.querySelector(".c-file-upload__input");
      if (inp && inp.files && inp.files.length) {
        const fd = new FormData();
        // Use the host's name so the entry matches the control the author
        // declared, not a hard-coded "file" key.
        const key = this.getAttribute("name") || "file";
        Array.from(inp.files).forEach((f) => fd.append(key, f));
        this._setFormValue(fd);
      } else {
        this._setFormValue(null);
      }
    }
  }
  define("contour-file-upload", ContourFileUpload);
/**
 * Tags Input: web component wrapper.
 * Attributes: `value`, `placeholder`, `disabled`, `error`, `help`.
 */
class ContourTagsInput extends ContourBase {
    static get formAssociated() { return true; }
    static get observed() { return ["value", "placeholder", "disabled", "error", "help", "required", "max"]; }
    static get properties() { return { value: { attribute: "value" }, placeholder: { attribute: "placeholder" }, disabled: { attribute: "disabled", type: Boolean }, error: { attribute: "error" }, help: { attribute: "help" }, required: { attribute: "required", type: Boolean }, max: { attribute: "max" } }; }
    render() {
      this.classList.add("c-tags-input");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "tags-input", "Tags input"));
      const input = this.ensure(".c-tags-input__input", () => { const el = document.createElement("input"); el.className = "c-input c-tags-input__input"; el.type = "text"; el.setAttribute("aria-label", labelText(this, "add-tag", "Add tag")); return el; });
      input.placeholder = this.getAttribute("placeholder") || "Add tag…";
      if (this.hasAttribute("disabled")) { input.setAttribute("disabled", ""); this.classList.add("is-disabled"); }
      else { input.removeAttribute("disabled"); this.classList.remove("is-disabled"); }
      const err = this.getAttribute("error");
      const help = this.getAttribute("help");
      let msg = this.querySelector(".c-tags-input__message");
      if (err || help) {
        if (!msg) { msg = document.createElement("div"); msg.className = "c-tags-input__message"; this.appendChild(msg); }
        if (!msg.id) msg.id = contourId("ti-msg");
        msg.textContent = err || help || "";
        msg.classList.toggle("c-tags-input__message--error", !!err);
        if (err) msg.setAttribute("role", "alert"); else msg.removeAttribute("role");
        input.setAttribute("aria-describedby", msg.id);
      } else {
        if (msg) msg.remove();
        input.removeAttribute("aria-describedby");
      }
      if (err) {
        this.classList.add("is-error");
        input.setAttribute("aria-invalid", "true");
      } else {
        this.classList.remove("is-error");
        input.removeAttribute("aria-invalid");
      }
      const tags = this.getAttribute("value");
      let parsed = [];
      try { parsed = tags ? JSON.parse(tags) : []; } catch (e) { parsed = tags ? tags.split(",").map((s) => s.trim()).filter(Boolean) : []; }
      Array.from(this.querySelectorAll(".c-tags-input__tag")).forEach((n) => n.remove());
      parsed.forEach((t) => {
        const chip = document.createElement("span");
        chip.className = "c-tag c-tags-input__tag";
        chip.textContent = t;
        const rm = document.createElement("button");
        rm.className = "c-tags-input__remove";
        rm.type = "button";
        rm.textContent = "×";
        rm.setAttribute("aria-label", labelText(this, "remove", "Remove") + " " + t);
        rm.dataset.value = t;
        chip.appendChild(rm);
        this.insertBefore(chip, input);
      });
      if (this._internals) this._syncFormValue();
    }
    enhance() {
      if (this._wiredTagsInput) return;
      this._wiredTagsInput = true;
      this._syncFormValue();
      this.addEventListener("contour:add", () => { this._syncFormValue(); });
      this.addEventListener("contour:remove", () => { this._syncFormValue(); });
      // The live region is a generated node: a re-render drops it, so look
      // it up (and recreate it) per announcement — rule 12.
      const announce = (msg) => {
        let live = this.querySelector(".c-tags-input__live");
        if (!live) {
          live = document.createElement("span");
          live.className = "c-tags-input__live visually-hidden";
          live.setAttribute("aria-live", "polite");
          live.setAttribute("aria-atomic", "true");
          this.appendChild(live);
        }
        live.textContent = msg;
      };
      const readTags = () => {
        const raw = this.getAttribute("value") || "";
        let tags = [];
        try { tags = JSON.parse(raw); } catch (err) { tags = raw.split(",").map((s) => s.trim()).filter(Boolean); }
        return Array.isArray(tags) ? tags.map(String) : [];
      };
      // One add path for Enter, comma and paste (R20 T-21): dedupe and the
      // `max` limit are announced, not silent.
      const addMany = (candidates) => {
        if (this.hasAttribute("disabled")) return;
        const tags = readTags();
        const max = Number(this.getAttribute("max"));
        const added = [], dups = [];
        let limitHit = false;
        for (const raw of candidates) {
          const v = String(raw).trim();
          if (!v) continue;
          if (tags.includes(v)) { dups.push(v); continue; }
          if (Number.isFinite(max) && max > 0 && tags.length >= max) { limitHit = true; break; }
          tags.push(v);
          added.push(v);
        }
        if (added.length) {
          this.setAttribute("value", JSON.stringify(tags));
          // R34-22: one atomic contour:change for the whole batch (paste adds
          // many), so a consumer sees a single event with the full value rather
          // than a loop of per-tag notifications. contour:add still fires per
          // tag for granular listeners.
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { value: tags } }));
          for (const v of added) this.dispatchEvent(new CustomEvent("contour:add", { bubbles: true, composed: true, detail: { value: v } }));
        }
        // One composed announcement AFTER the writeback re-render, so the
        // limit/duplicate feedback is not overwritten by the "Added" line.
        const parts = [];
        if (added.length) parts.push("Added " + added.join(", "));
        if (dups.length) parts.push(dups.join(", ") + " already added");
        if (limitHit) parts.push("Tag limit reached (" + max + ")");
        if (parts.length) announce(parts.join(". "));
      };
      this.addEventListener("keydown", (e) => {
        const input = this.querySelector(".c-tags-input__input");
        if (!input || this.hasAttribute("disabled")) return;
        if (e.key === "Enter" && e.target === input) {
          e.preventDefault();
          // Clear before addMany: its attribute write re-renders, so a later clear would hit the detached node.
          const v = input.value;
          input.value = "";
          addMany([v]);
        } else if (e.key === "Backspace" && e.target === input && input.value === "") {
          const tags = readTags();
          if (tags.length) {
            const removed = tags.pop();
            this.setAttribute("value", JSON.stringify(tags));
            announce("Removed " + removed);
            this.dispatchEvent(new CustomEvent("contour:remove", { bubbles: true, composed: true, detail: { value: removed } }));
          }
        }
      });
      // A typed comma commits the segment before it, the way tag fields do.
      this.addEventListener("input", (e) => {
        const input = this.querySelector(".c-tags-input__input");
        if (!input || e.target !== input || this.hasAttribute("disabled")) return;
        if (input.value.includes(",")) {
          const parts = input.value.split(",");
          input.value = parts.pop();
          addMany(parts);
        }
      });
      // Paste splits on commas, semicolons and newlines into separate tags.
      this.addEventListener("paste", (e) => {
        const input = this.querySelector(".c-tags-input__input");
        if (!input || e.target !== input || this.hasAttribute("disabled")) return;
        const text = e.clipboardData && e.clipboardData.getData("text/plain");
        if (text && /[,;\n]/.test(text)) {
          e.preventDefault();
          addMany(text.split(/[,;\n]+/));
        }
      });
      this.addEventListener("click", (e) => {
        const rm = e.target && e.target.closest ? e.target.closest(".c-tags-input__remove") : null;
        // The remove buttons used to work while the host was disabled.
        if (rm && this.contains(rm) && !this.hasAttribute("disabled")) {
          const val = rm.dataset.value;
          const next = readTags().filter((t) => t !== val);
          this.setAttribute("value", JSON.stringify(next));
          announce("Removed " + val);
          this.dispatchEvent(new CustomEvent("contour:remove", { bubbles: true, composed: true, detail: { value: val } }));
        }
      });
    }
    // Form-value sync override: tags live as a JSON array on the host, so submit the host's value; required means at least one tag.
    _syncFormValue() {
      if (!this._internals) return;
      this._setFormValue(this.getAttribute("value") || "[]");
      let count = 0;
      try { const p = JSON.parse(this.getAttribute("value") || "[]"); count = Array.isArray(p) ? p.length : 0; } catch (err) { count = (this.getAttribute("value") || "").split(",").filter((s) => s.trim()).length; }
      this._syncValidity(this.hasAttribute("required") && count === 0);
    }
  }
  define("contour-tags-input", ContourTagsInput);
/**
 * Swatch: web component wrapper.
 * Attributes: `color`, `selected`, `label`.
 */
class ContourSwatch extends ContourBase {
    static get observed() { return ["color", "selected", "label"]; }
    static get properties() { return { color: { attribute: "color" }, selected: { attribute: "selected", type: Boolean }, label: { attribute: "label" } }; }
    render() {
      this.classList.add("c-swatch");
      if (!this.hasAttribute("role")) this.setAttribute("role", "button");
      // role=button on a span is not focusable by itself. Without a tab stop the
      // swatch is mouse-only; a keyboard user cannot reach the picker at all.
      if (this.getAttribute("role") === "button" && !this.hasAttribute("tabindex")) this.setAttribute("tabindex", "0");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", this.getAttribute("label") || this.getAttribute("color") || "Swatch");
      const color = safeColor(this.getAttribute("color")) || "var(--color-surface-3)";
      this.style.setProperty("--swatch-color", color);
      if (this.hasAttribute("selected")) this.classList.add("is-selected");
      else this.classList.remove("is-selected");
      if (this.getAttribute("role") === "button") {
        this.setAttribute("aria-pressed", String(this.hasAttribute("selected")));
      }
      if (!this.hasAttribute("aria-label")) {
        const label = this.getAttribute("label") || color;
        this.setAttribute("aria-label", label);
      }
      if (!this.querySelector("button") && !this.querySelector("span")) {
        const span = document.createElement("span");
        span.className = "c-swatch__btn";
        span.setAttribute("aria-hidden", "true");
        this.appendChild(span);
      }
    }
    enhance() {
      if (this._wiredSwatch) return;
      this._wiredSwatch = true;
      this.addEventListener("click", () => {
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { value: this.getAttribute("color") } }));
      });
      // A role=button must answer Enter and Space as well as the pointer.
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { value: this.getAttribute("color") } }));
      });
    }
  }
  define("contour-swatch", ContourSwatch);

/**
 * Calendar: a month grid with keyboard navigation and optional range
 * selection (R20 T-23). Attributes: `value` (ISO date), `month` (0-11),
 * `year`, and `range` with `start`/`end`. Dates are local ISO date strings —
 * deliberately timezone-free; a consumer who needs instants converts at its
 * own boundary. One tab stop roves the grid: arrows move by day/week and
 * cross month boundaries, PageUp/PageDown change month (Shift: year),
 * Home/End jump to the month's first/last day. Weekday columnheaders name
 * the columns. In range mode the first click sets start, the second sets
 * end (ordered), and contour:select carries { value, range: [start, end] }.
 */
class ContourCalendar extends ContourBase {
    static get observed() { return ["value", "month", "year", "range", "start", "end"]; }
    static get properties() { return { value: { attribute: "value" }, month: { attribute: "month" }, year: { attribute: "year" }, range: { attribute: "range", type: Boolean }, start: { attribute: "start" }, end: { attribute: "end" } }; }
    // month="0" is January, not "unset": the old `Number(attr) || fallback`
    // made January unreachable unless the current month happened to be it.
    _attrNum(name, fallback) {
      const raw = this.getAttribute(name);
      const n = Number(raw);
      return raw !== null && Number.isFinite(n) ? n : fallback;
    }
    _ym() {
      const now = new Date();
      return { year: this._attrNum("year", now.getFullYear()), month: this._attrNum("month", now.getMonth()) };
    }
    render() {
      this.classList.add("c-calendar");
      const now = new Date();
      const { year, month } = this._ym();
      const header = this.ensure(".c-calendar__header", () => { const el = document.createElement("div"); el.className = "c-calendar__header"; return el; });
      setHTML(header, "");
      const navBtn = (cls, glyph, label) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "c-btn c-btn--sm " + cls; b.textContent = glyph; b.setAttribute("aria-label", label);
        return b;
      };
      const prevYear = navBtn("c-calendar__prev-year", "", "Previous year");
      // R31-142: year jump uses the double-chevron sprite, not a text glyph.
      setHTML(prevYear, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevrons-left" /></svg>');
      const prev = navBtn("c-calendar__prev", "", "Previous month");
      // R31-143: month prev/next use the chevron sprite, not a text glyph.
      setHTML(prev, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-left" /></svg>');
      const title = document.createElement("span");
      title.className = "c-calendar__title";
      title.textContent = new Date(year, month, 1).toLocaleString(undefined, { month: "long", year: "numeric" });
      const next = navBtn("c-calendar__next", "", "Next month");
      setHTML(next, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>');
      const nextYear = navBtn("c-calendar__next-year", "", "Next year");
      setHTML(nextYear, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevrons-right" /></svg>');
      header.append(prevYear, prev, title, next, nextYear);
      const grid = this.ensure(".c-calendar__grid", () => { const el = document.createElement("div"); el.className = "c-calendar__grid"; el.setAttribute("role", "grid"); return el; });
      grid.setAttribute("aria-label", title.textContent);
      setHTML(grid, "");
      const first = new Date(year, month, 1);
      const startDay = first.getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const isRange = this.hasAttribute("range");
      const selected = this.getAttribute("value");
      const rStart = this.getAttribute("start");
      const rEnd = this.getAttribute("end");
      let row = null;
      let col = 0;
      const newRow = () => { row = document.createElement("div"); row.className = "c-calendar__row"; row.setAttribute("role", "row"); grid.appendChild(row); col = 0; };
      // Weekday columnheaders: the grid's columns had no names.
      const wdFmt = new Intl.DateTimeFormat(undefined, { weekday: "short" });
      newRow();
      for (let i = 0; i < 7; i++) {
        const wd = document.createElement("div");
        wd.className = "c-calendar__weekday";
        wd.setAttribute("role", "columnheader");
        wd.textContent = wdFmt.format(new Date(2023, 0, 1 + i)); // 2023-01-01 was a Sunday
        row.appendChild(wd);
      }
      newRow();
      for (let i = 0; i < startDay; i++) {
        const empty = document.createElement("div");
        empty.className = "c-calendar__day c-calendar__day--empty";
        row.appendChild(empty);
        col++;
        if (col === 7) newRow();
      }
      const todayIso = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
      // One tab stop: the selected day, else today, else the first of the month.
      const focusIso = (selected && selected.startsWith(year + "-" + String(month + 1).padStart(2, "0"))) ? selected
        : (todayIso.startsWith(year + "-" + String(month + 1).padStart(2, "0")) ? todayIso : year + "-" + String(month + 1).padStart(2, "0") + "-01");
      for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement("button");
        cell.className = "c-calendar__day";
        cell.type = "button";
        cell.setAttribute("role", "gridcell");
        cell.textContent = String(d);
        const iso = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
        const isSelected = isRange ? (iso === rStart || iso === rEnd) : iso === selected;
        if (isSelected) cell.classList.add("is-selected");
        if (isRange && rStart && rEnd && iso > rStart && iso < rEnd) cell.classList.add("is-in-range");
        cell.setAttribute("aria-selected", String(isSelected));
        if (iso === todayIso) cell.setAttribute("aria-current", "date");
        cell.setAttribute("tabindex", iso === focusIso ? "0" : "-1");
        cell.dataset.value = iso;
        row.appendChild(cell);
        col++;
        if (col === 7) newRow();
      }
      if (header.parentNode !== this) this.insertBefore(header, grid);
    }
    enhance() {
      if (this._wiredCalendar) return;
      this._wiredCalendar = true;
      const navigate = (m, y) => {
        this.batch(() => {
          this.setAttribute("month", String(m));
          this.setAttribute("year", String(y));
        });
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { month: m, year: y } }));
      };
      const focusIso = (iso) => {
        const cell = this.querySelector('.c-calendar__day[data-value="' + iso + '"]');
        if (cell) { try { cell.focus(); } catch (err) {} }
      };
      // Roving tab stop follows focus wherever it lands (click or keyboard).
      this.addEventListener("focusin", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-calendar__day:not(.c-calendar__day--empty)") : null;
        if (!cell || !this.contains(cell)) return;
        for (const c of this.querySelectorAll(".c-calendar__day")) c.tabIndex = -1;
        cell.tabIndex = 0;
      });
      this.addEventListener("click", (e) => {
        const t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        const { year, month } = this._ym();
        if (t.closest(".c-calendar__prev")) { const d = new Date(year, month - 1, 1); navigate(d.getMonth(), d.getFullYear()); return; }
        if (t.closest(".c-calendar__next")) { const d = new Date(year, month + 1, 1); navigate(d.getMonth(), d.getFullYear()); return; }
        if (t.closest(".c-calendar__prev-year")) { navigate(month, year - 1); return; }
        if (t.closest(".c-calendar__next-year")) { navigate(month, year + 1); return; }
        const cell = t.closest(".c-calendar__day");
        if (cell && this.contains(cell) && cell.dataset.value) {
          const iso = cell.dataset.value;
          if (this.hasAttribute("range")) {
            const start = this.getAttribute("start");
            const end = this.getAttribute("end");
            let s, en;
            if (!start || (start && end)) { s = iso; en = null; }
            else { s = iso < start ? iso : start; en = iso < start ? start : iso; }
            this.batch(() => {
              this.setAttribute("start", s);
              if (en === null) this.removeAttribute("end"); else this.setAttribute("end", en);
            });
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { value: iso, range: en ? [s, en] : [s] } }));
          } else {
            this.setAttribute("value", iso);
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { value: iso } }));
          }
        }
      });
      this.addEventListener("keydown", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest(".c-calendar__day:not(.c-calendar__day--empty)") : null;
        if (!cell || !this.contains(cell) || !cell.dataset.value) return;
        const [y, m, d] = cell.dataset.value.split("-").map(Number);
        const cur = new Date(y, m - 1, d);
        const { year, month } = this._ym();
        const hasTemporal = typeof Temporal !== "undefined" && !!Temporal.PlainDate;
        const daysInMonth = hasTemporal ? Temporal.PlainDate.from({ year, month: month + 1, day: 1 }).daysInMonth : new Date(year, month + 1, 0).getDate();
        const isoOf = (dt) => {
          if (hasTemporal && dt && !(dt instanceof Date)) return dt.toString();
          return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
        };
        let target = null;
        if (hasTemporal) {
          const pd = Temporal.PlainDate.from(cell.dataset.value);
          if (e.key === "ArrowRight") target = pd.add({ days: 1 });
          else if (e.key === "ArrowLeft") target = pd.add({ days: -1 });
          else if (e.key === "ArrowDown") target = pd.add({ days: 7 });
          else if (e.key === "ArrowUp") target = pd.add({ days: -7 });
          else if (e.key === "PageUp") target = e.shiftKey ? pd.add({ years: -1 }) : pd.add({ months: -1 });
          else if (e.key === "PageDown") target = e.shiftKey ? pd.add({ years: 1 }) : pd.add({ months: 1 });
          else if (e.key === "Home") target = Temporal.PlainDate.from({ year, month: month + 1, day: 1 });
          else if (e.key === "End") target = Temporal.PlainDate.from({ year, month: month + 1, day: daysInMonth });
          else return;
        } else {
        if (e.key === "ArrowRight") target = new Date(y, m - 1, d + 1);
        else if (e.key === "ArrowLeft") target = new Date(y, m - 1, d - 1);
        else if (e.key === "ArrowDown") target = new Date(y, m - 1, d + 7);
        else if (e.key === "ArrowUp") target = new Date(y, m - 1, d - 7);
        else if (e.key === "PageUp") target = e.shiftKey ? new Date(y - 1, m - 1, Math.min(d, new Date(y - 1, m, 0).getDate())) : new Date(y, m - 2, Math.min(d, new Date(y, m - 1, 0).getDate()));
        else if (e.key === "PageDown") target = e.shiftKey ? new Date(y + 1, m - 1, Math.min(d, new Date(y + 1, m, 0).getDate())) : new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate()));
        else if (e.key === "Home") target = new Date(year, month, 1);
        else if (e.key === "End") target = new Date(year, month, daysInMonth);
        else return;
        }
        e.preventDefault();
        const iso = isoOf(target);
        const tYear = (target instanceof Date) ? target.getFullYear() : target.year;
        const tMonth = (target instanceof Date) ? target.getMonth() : (target.month - 1);
        if (tYear === year && tMonth === month) {
          focusIso(iso);
        } else {
          // Cross the month boundary, then land on the target day.
          navigate(tMonth, tYear);
          focusIso(iso);
        }
      });
    }
  }
  define("contour-calendar", ContourCalendar);




/**
 * Notification Center: web component wrapper.
 * Attributes: `count`, `items`, `color`.
 */
class ContourNotificationCenter extends ContourBase {
    static get observed() { return ["count", "items", "color"]; }
    static get properties() { return { count: { attribute: "count" }, items: { attribute: "items" }, color: { attribute: "color" } }; }
    render() {
      this.classList.add("c-notification-center");
      this.setAttribute("role", "group");
      const btn = this.ensure(".c-notification-center__trigger", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-notification-center__trigger"; el.type = "button"; setHTML(el, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-bell" /></svg><span class="c-notification-center__bullet" aria-hidden="true"></span>'); el.setAttribute("aria-haspopup", "dialog"); el.setAttribute("aria-expanded", "false"); el.setAttribute("aria-label", labelText(this, "notifications", "Notifications")); return el; });
      const color = this.getAttribute("color");
      const bullet = btn.querySelector(".c-notification-center__bullet");
      if (bullet && color) { bullet.style.background = safeColor(color); bullet.dataset.color = color; }
      const panel = this.ensure(".c-notification-center__panel", () => { const el = document.createElement("div"); el.className = "c-notification-center__panel"; el.hidden = true; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", labelText(this, "notifications", "Notifications")); return el; });
      // The panel is a generated node: a re-render (show more, items change)
      // rebuilds it, so the open state lives on the host, not on the node.
      panel.hidden = !this._notifOpen;
      btn.setAttribute("aria-expanded", String(!!this._notifOpen));
      // Slotted content: authored .c-notification-center__item children take
      // precedence over the JSON `items` attribute.
      const authoredItems = Array.from(this.querySelectorAll(":scope > .c-notification-center__item"));
      const items = this.getAttribute("items");
      if (authoredItems.length) {
        setHTML(panel, "");
        const lb = document.createElement("div");
        // R24-113: list not listbox.
        lb.setAttribute("role", "list");
          lb.setAttribute("aria-label", labelText(this, "notifications", "Notifications"));
        // R24-113: preserve authored items — move them into the list but
        // keep a reference so they can be restored on re-render.
        if (!this._notifAuthored) this._notifAuthored = [];
        authoredItems.forEach((it) => { lb.appendChild(it); this._notifAuthored.push(it); });
        panel.appendChild(lb);
      } else if (items) {
        let parsed = null;
        try { parsed = JSON.parse(items); } catch (e) { warnBadJson(this, "items", e); }
        setHTML(panel, "");
        if (!Array.isArray(parsed)) {
          // A malformed payload is an error state, not a silent empty panel.
          const err = document.createElement("div");
          err.className = "c-notification-center__error";
          err.setAttribute("role", "alert");
          err.textContent = labelText(this, "error", "Could not load notifications");
          panel.appendChild(err);
        } else {
          const lb = document.createElement("div");
          // R24-113: list not listbox.
          lb.setAttribute("role", "list");
        lb.setAttribute("aria-label", labelText(this, "notifications", "Notifications"));
          // Incremental rendering keeps a long list's DOM bounded: the first
          // window renders, and a control asks for the next (R20 T-17).
          const shown = this._notifShown || 50;
          parsed.slice(0, shown).forEach((it) => {
            const row = document.createElement("div");
            row.className = "c-notification-center__item" + (it && it.read ? " is-read" : "");
            row.setAttribute("tabindex", "-1");
            // R24-113: rows are listitems, not options. aria-current not aria-selected.
            row.setAttribute("role", "listitem");
            if (it && it.current) row.setAttribute("aria-current", "true");
            row.dataset.read = it && it.read ? "true" : "false";
            const label = document.createElement("span");
            label.className = "c-notification-center__item-label";
            label.textContent = typeof it === "string" ? it : (it.text || it.title || "");
            row.appendChild(label);
            // Archive keeps the notification out of the list without the
            // dismiss semantics; both are reachable by keyboard.
            const archive = document.createElement("button");
            archive.type = "button";
            archive.className = "c-notification-center__archive";
            archive.setAttribute("aria-label", labelText(this, "archive", "Archive notification"));
            archive.textContent = "⤓";
            archive.tabIndex = -1;
            row.appendChild(archive);
            const dismiss = document.createElement("button");
            dismiss.type = "button";
            dismiss.className = "c-notification-center__dismiss";
            dismiss.setAttribute("aria-label", labelText(this, "dismiss", "Dismiss notification"));
            dismiss.textContent = "×";
            dismiss.tabIndex = -1;
            row.appendChild(dismiss);
            lb.appendChild(row);
          });
          // Roving tab stop: the first row is reachable, arrows rove.
          const firstRow = lb.querySelector(".c-notification-center__item");
          if (firstRow) firstRow.tabIndex = 0;
          panel.appendChild(lb);
          if (!parsed.length) {
            const empty = document.createElement("div");
            empty.className = "c-notification-center__empty";
            empty.textContent = labelText(this, "empty", "No notifications");
            panel.appendChild(empty);
          } else if (parsed.length > shown) {
            const more = document.createElement("button");
            more.type = "button";
            more.className = "c-btn c-btn--sm c-notification-center__more";
            more.textContent = labelText(this, "more", "Show more") + " (" + (parsed.length - shown) + ")";
            panel.appendChild(more);
          }
        }
      }
      this._syncNotifBadge();
    }
    // The badge follows the LIVE unread count after read/dismiss/archive;
    // the authored `count` seeds it until the first interaction (R20 T-17).
    _syncNotifBadge() {
      const btn = this.querySelector(".c-notification-center__trigger");
      if (!btn) return;
      const rows = Array.from(this.querySelectorAll(".c-notification-center__item"));
      let unread;
      if (this._notifInteracted || !this.hasAttribute("count")) unread = rows.filter((r) => r.dataset.read !== "true").length;
      else unread = Number(this.getAttribute("count")) || 0;
      let badge = btn.querySelector(".c-notification-center__badge");
      if (unread > 0) {
        if (!badge) { badge = document.createElement("span"); badge.className = "c-notification-center__badge c-badge c-badge--dot"; btn.appendChild(badge); }
        badge.textContent = String(unread);
      } else if (badge) { badge.remove(); }
    }
    enhance() {
      if (this._wiredNotifCenter) return;
      this._wiredNotifCenter = true;
      const activate = (item) => {
        if (item.dataset.read !== "true") {
          item.dataset.read = "true";
          item.classList.add("is-read");
          this._notifInteracted = true;
          this._syncNotifBadge();
          this.dispatchEvent(new CustomEvent("contour:read", { bubbles: true, composed: true, detail: { label: item.querySelector(".c-notification-center__item-label")?.textContent || item.textContent } }));
        }
        // R24-113: aria-current not aria-selected.
        for (const r of this.querySelectorAll(".c-notification-center__item")) {
          if (r === item) r.setAttribute("aria-current", "true");
          else r.removeAttribute("aria-current");
        }
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { label: item.querySelector(".c-notification-center__item-label")?.textContent || item.textContent } }));
      };
      const removeRow = (item, kind) => {
        const label = item.querySelector(".c-notification-center__item-label")?.textContent || item.textContent;
        item.remove();
        this._notifInteracted = true;
        this._syncNotifBadge();
        this.dispatchEvent(new CustomEvent(kind === "archive" ? "contour:remove" : "contour:dismiss", { bubbles: true, composed: true, detail: { label } }));
      };
      this.addEventListener("click", (e) => {
        const btn = this.querySelector(".c-notification-center__trigger");
        const panel = this.querySelector(".c-notification-center__panel");
        if (btn && (e.target === btn || btn.contains(e.target))) {
          if (panel) { panel.hidden = !panel.hidden; this._notifOpen = !panel.hidden; btn.setAttribute("aria-expanded", String(!panel.hidden)); this.dispatchEvent(new CustomEvent(panel.hidden ? "contour:close" : "contour:open", { bubbles: true, composed: true })); }
          return;
        }
        const more = e.target && e.target.closest ? e.target.closest(".c-notification-center__more") : null;
        if (more && this.contains(more)) {
          this._notifShown = (this._notifShown || 50) + 50;
          this.requestRender();
          return;
        }
        const archive = e.target && e.target.closest ? e.target.closest(".c-notification-center__archive") : null;
        if (archive && this.contains(archive)) {
          const item = archive.closest(".c-notification-center__item");
          if (item) removeRow(item, "archive");
          return;
        }
        const dismiss = e.target && e.target.closest ? e.target.closest(".c-notification-center__dismiss") : null;
        if (dismiss && this.contains(dismiss)) {
          const item = dismiss.closest(".c-notification-center__item");
          if (item) removeRow(item, "dismiss");
          return;
        }
        const item = e.target && e.target.closest ? e.target.closest(".c-notification-center__item") : null;
        if (item && this.contains(item)) activate(item);
      });
      const docClick = (e) => {
        const panel = this.querySelector(".c-notification-center__panel");
        const btn = this.querySelector(".c-notification-center__trigger");
        if (panel && !panel.hidden && !this.contains(e.target)) { panel.hidden = true; this._notifOpen = false; if (btn) btn.setAttribute("aria-expanded", "false"); }
      };
      this.listen(document, "click", docClick);
      const keyHandler = (e) => {
        const panel = this.querySelector(".c-notification-center__panel");
        const btn = this.querySelector(".c-notification-center__trigger");
        if (e.key === "Escape" && panel && !panel.hidden) { panel.hidden = true; this._notifOpen = false; if (btn) { btn.setAttribute("aria-expanded", "false"); try { btn.focus(); } catch (err) {} } return; }
        if (!panel || panel.hidden) return;
        const items = Array.from(panel.querySelectorAll(".c-notification-center__item"));
        if (!items.length) return;
        // Enter/Space activate the focused row (a div synthesizes no click);
        // Delete dismisses it. navKey roves the tab stop with the focus. The
        // row's buttons are pointer shortcuts (tabindex -1) so the row is the
        // single tab stop and the listitem is not a nested tab stop.
        if ((e.key === "Enter" || e.key === " ") && items.includes(e.target)) {
          e.preventDefault();
          activate(e.target);
          return;
        }
        if ((e.key === "Delete" || e.key === "Backspace") && items.includes(e.target)) {
          e.preventDefault();
          const idx = items.indexOf(e.target);
          removeRow(e.target, "dismiss");
          const next = items[idx + 1] || items[idx - 1];
          if (next && next.isConnected) { try { next.focus(); } catch (err) {} }
          return;
        }
        navKey(e, items, { wrap: true, onNavigate: (i) => { items.forEach((r, j) => { r.tabIndex = j === i ? 0 : -1; }); } });
      };
      this.listen(document, "keydown", keyHandler);
    }
  }
  define("contour-notification-center", ContourNotificationCenter);

/**
 * Stepper: web component wrapper.
 * Attributes: `steps`, `current`.
 */
class ContourStepper extends ContourBase {
    static get observed() { return ["steps", "current"]; }
    static get properties() { return { steps: { attribute: "steps" }, current: { attribute: "current" } }; }
    render() {
      this.classList.add("c-stepper");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "stepper", "Stepper"));
      const steps = this.getAttribute("steps");
      const current = Number(this.getAttribute("current") || 0);
      const list = this.ensure(".c-stepper__list", () => { const el = document.createElement("ol"); el.className = "c-stepper__list"; return el; });
      setHTML(list, "");
      // Slotted content: authored .c-stepper__step children take precedence.
      const authoredSteps = Array.from(this.querySelectorAll(":scope > .c-stepper__step"));
      let parsed = [];
      if (authoredSteps.length) {
        parsed = authoredSteps.map((el) => el.textContent.trim());
        // Keep authored steps in a private cache across re-renders; an explicit `steps` attribute still wins.
        this._stepperAuthored = parsed;
        authoredSteps.forEach((el) => el.remove());
      } else if (steps) {
        try { parsed = JSON.parse(steps); } catch (e) { warnBadJson(this, "steps", e); parsed = this._stepperAuthored || []; }
      } else {
        parsed = this._stepperAuthored || [];
      }
      parsed.forEach((s, i) => {
        const li = document.createElement("li");
        li.className = "c-stepper__step" + (i === current ? " is-current" : "") + (i < current ? " is-done" : "");
        if (i === current) li.setAttribute("aria-current", "step");
        // R24-114: steps are focusable.
        li.setAttribute("tabindex", i === current ? "0" : "-1");
        // R31-149: a done step shows a check, the rest show their number; the
        // marker is decorative (aria-hidden) and the label carries the name.
        const marker = document.createElement("span");
        marker.className = "c-stepper__marker";
        marker.setAttribute("aria-hidden", "true");
        if (i < current) setHTML(marker, '<svg viewBox="0 0 24 24"><use href="#i-check" /></svg>');
        else marker.textContent = String(i + 1);
        li.appendChild(marker);
        const label = document.createElement("span");
        label.className = "c-stepper__label";
        label.textContent = typeof s === "string" ? s : (s.title || s.label || "");
        li.appendChild(label);
        list.appendChild(li);
      });
      const nav = this.ensure(".c-stepper__nav", () => { const el = document.createElement("div"); el.className = "c-stepper__nav c-btn-group"; return el; });
      const prev = this.ensure(".c-stepper__prev", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-stepper__prev"; el.type = "button"; return el; });
      // Copy is set on every render, not only at creation: `ensure()` builds the
      // node once, so a `labels` change would otherwise reach nothing.
      prev.textContent = labelText(this, "prev", "Back");
      // R24-114: disable prev at boundary.
      if (current <= 0) prev.setAttribute("disabled", ""); else prev.removeAttribute("disabled");
      const next = this.ensure(".c-stepper__next", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-stepper__next"; el.type = "button"; return el; });
      next.textContent = labelText(this, "next", "Next");
      // R24-114: disable next at boundary.
      if (current >= parsed.length - 1) next.setAttribute("disabled", ""); else next.removeAttribute("disabled");
      if (!nav.contains(prev)) nav.appendChild(prev);
      if (!nav.contains(next)) nav.appendChild(next);
      if (nav.parentNode !== this) this.appendChild(nav);
    }
    enhance() {
      if (this._wiredStepper) return;
      this._wiredStepper = true;
      const go = (dir) => {
        const list = this.querySelector(".c-stepper__list");
        const total = list ? list.querySelectorAll(".c-stepper__step").length : 0;
        if (!total) return;
        let cur = Number(this.getAttribute("current") || 0);
        if (dir === "prev") cur = Math.max(0, cur - 1);
        else cur = Math.min(total - 1, cur + 1);
        this.setAttribute("current", String(cur));
        this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { direction: dir, index: cur } }));
      };
      this.addEventListener("click", (e) => {
        const prev = e.target && e.target.closest ? e.target.closest(".c-stepper__prev") : null;
        const next = e.target && e.target.closest ? e.target.closest(".c-stepper__next") : null;
        if (prev && this.contains(prev)) { go("prev"); return; }
        if (next && this.contains(next)) { go("next"); return; }
        // Click a step to jump to it: the step is a control, not just a label.
        const step = e.target && e.target.closest ? e.target.closest(".c-stepper__step") : null;
        if (step && this.contains(step)) {
          const items = Array.from(this.querySelectorAll(".c-stepper__step"));
          const idx = items.indexOf(step);
          if (idx >= 0 && idx !== Number(this.getAttribute("current") || 0)) {
            this.setAttribute("current", String(idx));
            this.dispatchEvent(new CustomEvent("contour:step-change", { bubbles: true, composed: true, detail: { direction: "jump", index: idx } }));
          }
        }
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go("prev"); }
        else if (e.key === "ArrowRight") { e.preventDefault(); go("next"); }
      });
    }
  }
  define("contour-stepper", ContourStepper);

/**
 * Virtual List: web component wrapper.
 * Attributes: `items`, `item-height`, `orientation`, `sticky`.
 */
class ContourVirtualList extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["items", "item-height", "orientation", "sticky", "capacity"]; }
    static get properties() { return { items: { attribute: "items" }, "item-height": { attribute: "item-height" }, orientation: { attribute: "orientation" }, sticky: { attribute: "sticky", type: Boolean }, capacity: { attribute: "capacity", type: Number } }; }
    _items() {
      const items = this.getAttribute("items");
      let parsed = [];
      try { parsed = items ? JSON.parse(items) : []; } catch (e) { warnBadJson(this, "items", e); parsed = []; }
      return Array.isArray(parsed) ? parsed : [];
    }
    // U-11: a hard cap on the data set (distinct from the render window). Past
    // the cap the list shows the first `capacity` rows and a status line, so a
    // consumer drops its ad hoc "showing N of M" label. Emits contour:cap once
    // per cap change.
    _capacity() {
      const c = Number(this.getAttribute("capacity"));
      return Number.isFinite(c) && c > 0 ? Math.floor(c) : 0;
    }
    _itemHeight() {
      const h = Number(this.getAttribute("item-height"));
      if (Number.isFinite(h) && h > 0) return h;
      return cssLength("--virtual-list-item-height", 28);
    }
    _autoHeight() {
      return this.getAttribute("item-height") === "auto";
    }
    render() {
      this.classList.add("c-virtual-list");
      this.setAttribute("role", "list");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "virtual-list", "Virtual list"));
      const scroller = this.ensure(".c-virtual-list__scroller", () => { const el = document.createElement("div"); el.className = "c-virtual-list__scroller"; return el; });
      scroller.setAttribute("role", "presentation");
      const horizontal = this.getAttribute("orientation") === "horizontal";
      scroller.style.overflowX = horizontal ? "auto" : "hidden";
      scroller.style.overflowY = horizontal ? "hidden" : "auto";
      const inner = this.ensure(".c-virtual-list__inner", () => { const el = document.createElement("div"); el.className = "c-virtual-list__inner"; el.style.position = "relative"; return el; });
      if (inner.parentNode !== scroller) scroller.appendChild(inner);
      // U-11: a capacity status line, a sibling of the scroller so it stays
      // visible while the list scrolls. Present only past the cap.
      const cap = this._capacity();
      const all = this._items();
      const status = this.querySelector(".c-virtual-list__capacity");
      if (cap > 0 && all.length > cap) {
        const line = status || document.createElement("div");
        line.className = "c-virtual-list__capacity";
        line.setAttribute("role", "status");
        line.setAttribute("aria-live", "polite");
        line.textContent = labelText(this, "capacity", "Showing {shown} of {total}")
          .replace("{shown}", String(cap)).replace("{total}", String(all.length));
        if (!status) this.appendChild(line);
        // Announce the cap once per change, not on every scroll re-render.
        if (this._vlCapKey !== cap + ":" + all.length) {
          this._vlCapKey = cap + ":" + all.length;
          this.dispatchEvent(new CustomEvent("contour:cap", { bubbles: true, composed: true, detail: { shown: cap, total: all.length } }));
        }
      } else if (status) {
        status.remove();
        this._vlCapKey = null;
      }
      this._renderWindow(scroller, inner, horizontal ? (scroller.scrollLeft || 0) : (scroller.scrollTop || 0));
    }
    _measureHeights(inner, horizontal) {
      const rows = Array.from(inner.querySelectorAll(".c-virtual-list__item"));
      return rows.map((r) => horizontal ? (r.getBoundingClientRect().width || this._itemHeight()) : (r.getBoundingClientRect().height || this._itemHeight()));
    }
    _renderWindow(scroller, inner, scrollTop) {
      const all = this._items();
      const cap = this._capacity();
      const capped = cap > 0 && all.length > cap;
      const items = capped ? all.slice(0, cap) : all;
      const ih = this._itemHeight();
      const horizontal = this.getAttribute("orientation") === "horizontal";
      const autoHeight = this._autoHeight();
      const viewportSize = horizontal ? (scroller.clientWidth || 320) : (scroller.clientHeight || 320);
      const total = items.length;
      // Reset measured heights when item count changes.
      if (this._vlItemCount !== total) { this._vlHeights = null; this._vlItemCount = total; }
      let heights = autoHeight ? this._vlHeights : null;
      let cumulative = null;
      if (autoHeight && heights && heights.length === total) {
        cumulative = [0];
        for (let i = 0; i < total; i++) cumulative.push(cumulative[i] + (heights[i] || this._itemHeight()));
      }
      const visibleCount = autoHeight && !cumulative ? total : (autoHeight ? Math.ceil(viewportSize / this._itemHeight()) + 6 : Math.ceil(viewportSize / ih) + 4);
      let start = 0;
      if (autoHeight && cumulative) {
        // binary search for start
        let lo = 0, hi = total;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (cumulative[mid] < (scrollTop || 0)) lo = mid + 1; else hi = mid;
        }
        start = Math.max(0, lo - 3);
      } else if (!autoHeight) {
        start = Math.floor((scrollTop || 0) / ih);
      }
      if (start < 0) start = 0;
      const end = autoHeight && cumulative
        ? Math.min(total, start + visibleCount)
        : Math.min(total, start + visibleCount);
      if (start > Math.max(0, total - visibleCount) && !autoHeight) start = Math.max(0, total - visibleCount);
      const topSpacerSize = autoHeight && cumulative ? cumulative[start] : (autoHeight ? 0 : start * ih);
      const bottomSpacerSize = autoHeight && cumulative ? Math.max(0, cumulative[total] - cumulative[end]) : (autoHeight ? 0 : Math.max(0, (total - end) * ih));
      inner.style.display = horizontal ? "flex" : "block";
      inner.style.width = horizontal && autoHeight ? "max-content" : "";
      inner.style.height = horizontal || autoHeight ? "" : (total * ih) + "px";
      setHTML(inner, "");
      const top = document.createElement("div");
      top.className = "c-virtual-list__spacer c-virtual-list__spacer--top";
      top.style[horizontal ? "width" : "height"] = topSpacerSize + "px";
      inner.appendChild(top);
      for (let i = start; i < end; i++) {
        const row = document.createElement("div");
        row.className = "c-virtual-list__item";
        row.setAttribute("role", "listitem");
        // A windowed list must publish its position in the whole set, or a
        // screen reader cannot tell "item 3 of 1,000" from "item 3 of 12".
        row.setAttribute("aria-setsize", String(total));
        row.setAttribute("aria-posinset", String(i + 1));
        row.setAttribute("tabindex", i === 0 ? "0" : "-1");
        row.textContent = typeof items[i] === "string" ? items[i] : (items[i].label || items[i].text || JSON.stringify(items[i]));
        if (this.hasAttribute("sticky") && items[i] && items[i].sticky) {
          row.style.position = "sticky";
          row.style.insetBlockStart = "0";
          row.style.zIndex = "1";
        }
        if (horizontal && !autoHeight) row.style.flex = "0 0 " + ih + "px";
        row.dataset.index = String(i);
        inner.appendChild(row);
      }
      const bottom = document.createElement("div");
      bottom.className = "c-virtual-list__spacer c-virtual-list__spacer--bottom";
      bottom.style[horizontal ? "width" : "height"] = bottomSpacerSize + "px";
      inner.appendChild(bottom);
      if (horizontal && !autoHeight) inner.style.width = (total * ih) + "px";
      // Measure heights in auto mode for future windowing.
      if (autoHeight && !this._vlHeights) {
        // defer measurement to next frame so layout is done
        requestAnimationFrame(() => {
          this._vlHeights = this._measureHeights(inner, horizontal);
          // re-render windowed now that heights known
          const s = scroller;
          const i = inner;
          if (s && i) this._renderWindow(s, i, s.scrollTop || 0);
        });
      }
    }
    enhance() {
      if (this._wiredVirtualList) return;
      this._wiredVirtualList = true;
      const scroller = () => this.querySelector(".c-virtual-list__scroller");
      const inner = () => this.querySelector(".c-virtual-list__inner");
      let raf = 0;
      const onScroll = () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const s = scroller(); const i = inner();
          if (s && i) this._renderWindow(s, i, this.getAttribute("orientation") === "horizontal" ? s.scrollLeft : s.scrollTop);
        });
      };
      // Delegate scroll on the host with capture: the scroller is rebuilt every render, so a listener on it is lost.
      this.addEventListener("scroll", onScroll, { passive: true, capture: true });
      onDispose(this, () => { this.removeEventListener("scroll", onScroll, { capture: true }); if (raf) cancelAnimationFrame(raf); });
      // keyboard + selection
      this.addEventListener("keydown", (e) => {
        const rows = Array.from(this.querySelectorAll(".c-virtual-list__item"));
        if (!rows.length) return;
        const horizontal = this.getAttribute("orientation") === "horizontal";
        const fwd = horizontal ? "ArrowRight" : "ArrowDown";
        const back = horizontal ? "ArrowLeft" : "ArrowUp";
        const active = document.activeElement;
        const at = rows.indexOf(active);
        const scroller = this.querySelector(".c-virtual-list__scroller");
        const inner = this.querySelector(".c-virtual-list__inner");
        // At the window edge the next item is not rendered: scroll one row and
        // re-render, then move focus, instead of stopping at the last node.
        if ((e.key === fwd && at === rows.length - 1) || (e.key === back && at === 0 && Number(active && active.dataset.index) > 0)) {
          e.preventDefault();
          if (scroller && inner) {
            const delta = (e.key === fwd ? 1 : -1) * this._itemHeight();
            if (horizontal) scroller.scrollLeft += delta; else scroller.scrollTop += delta;
            this._renderWindow(scroller, inner, horizontal ? scroller.scrollLeft : scroller.scrollTop);
            const targetIndex = Number(active && active.dataset.index) + (e.key === fwd ? 1 : -1);
            requestAnimationFrame(() => {
              const next = this.querySelector(`.c-virtual-list__item[data-index="${targetIndex}"]`);
              // R24-115: re-query rows after re-render — the old `rows` array
              // contains stale nodes that were removed by innerHTML = "".
              const freshRows = Array.from(this.querySelectorAll(".c-virtual-list__item"));
              if (next) { freshRows.forEach((r) => r.setAttribute("tabindex", "-1")); next.setAttribute("tabindex", "0"); try { next.focus(); } catch (err) {} }
            });
          }
          return;
        }
        navKey(e, rows, { wrap: false, homeEnd: true, onNavigate: (i) => rows.forEach((r, j) => r.setAttribute("tabindex", j === i ? "0" : "-1")), onKey: () => { if (e.key === "Enter" || e.key === " ") { const i = Number(document.activeElement.dataset.index); this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: i, value: document.activeElement.textContent } })); } } });
      });
      this.addEventListener("click", (e) => {
        const row = e.target && e.target.closest ? e.target.closest(".c-virtual-list__item") : null;
        if (!row || !this.contains(row)) return;
        const i = Number(row.dataset.index);
        this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { index: i, value: row.textContent } }));
      });
    }
  }
  define("contour-virtual-list", ContourVirtualList);
/**
 * Sortable List: a reorderable list. Attributes: `items` (JSON, the authored
 * data) and `order` (JSON array of source indices — the user's permutation,
 * written back on every move so a re-render never reverts it, R20 T-22).
 * Drag with the pointer, or focus a handle and use ArrowUp/Down/Home/End;
 * moves announce position and emit contour:move + contour:reorder.
 * Update mode is scaffold: the list rebuilds on render (the old "keyed"
 * claim was false — render cleared innerHTML).
 */
class ContourSortableList extends ContourBase {
    static get observed() { return ["items", "order", "reveal"]; }
    static get properties() { return { items: { attribute: "items" }, order: { attribute: "order" }, reveal: { attribute: "reveal" } }; }
    render() {
      this.classList.add("c-sortable-list");
      const list = this.ensure(".c-sortable-list__list", () => { const el = document.createElement("ul"); el.className = "c-sortable-list__list"; return el; });
      const items = this.getAttribute("items");
      let parsed = [];
      try { parsed = items ? JSON.parse(items) : []; } catch (e) { parsed = []; }
      if (!Array.isArray(parsed)) parsed = [];
      // Apply the user's permutation when it still fits the data; a changed
      // items payload with a stale order falls back to the authored sequence.
      let sourceOrder = Array.from({ length: parsed.length }, (_, i) => i);
      const orderRaw = this.getAttribute("order");
      if (orderRaw) {
        try {
          const order = JSON.parse(orderRaw);
          if (Array.isArray(order) && order.length === parsed.length && order.every((i) => Number.isInteger(i) && i >= 0 && i < parsed.length)) {
            sourceOrder = order.slice();
            parsed = order.map((i) => parsed[i]);
          }
        } catch (e) { /* a malformed order is ignored, not fatal */ }
      }
      this._sortableSourceOrder = sourceOrder;
      this._sortableItems = parsed;
      // R33-110: optional swipe-to-reveal actions (JSON array of labels).
      const revealRaw = this.getAttribute("reveal");
      let revealActions = [];
      if (revealRaw) {
        try { const p = JSON.parse(revealRaw); if (Array.isArray(p)) revealActions = p.map((x) => String(x)); } catch (e) { revealActions = [revealRaw]; }
      }
      this._sortableReveal = revealActions;
      setHTML(list, "");
      parsed.forEach((it, i) => {
        const li = document.createElement("li");
        li.className = "c-sortable-list__item";
        li.setAttribute("draggable", "true");
        li.dataset.index = String(i);
        const itemLabel = typeof it === "string" ? it : (it.label || it.text || "");
        // R33-110: with `reveal`, the row content moves into a front layer over
        // a behind layer of action buttons the swipe uncovers.
        let front = li;
        if (revealActions.length) {
          li.classList.add("has-reveal");
          const rev = document.createElement("div");
          rev.className = "c-sortable-list__reveal";
          revealActions.forEach((label) => {
            const rb = document.createElement("button");
            rb.type = "button";
            rb.className = "c-btn c-btn--sm c-sortable-list__reveal-btn";
            rb.dataset.reveal = label;
            rb.textContent = label;
            rev.appendChild(rb);
          });
          li.appendChild(rev);
          front = document.createElement("div");
          front.className = "c-sortable-list__front";
          li.appendChild(front);
        }
        const handle = document.createElement("span");
        handle.className = "c-sortable-list__handle";
        handle.textContent = "⋮⋮";
        handle.setAttribute("role", "button");
        // "⋮⋮" is the glyph, not a name. A screen reader hears the glyph as
        // punctuation unless the handle says what it moves.
        handle.setAttribute("aria-label", labelText(this, "reorder", "Reorder") + " " + (itemLabel || String(i + 1)));
        // The writeback re-render rebuilds the list; the preserve key puts
        // focus back on the handle that moved, not the one at its old index.
        handle.setAttribute("data-contour-preserve-key", itemLabel || String(i));
        handle.tabIndex = 0;
        front.appendChild(handle);
        const labelEl = document.createElement("span");
        labelEl.className = "c-sortable-list__label";
        labelEl.textContent = itemLabel;
        front.appendChild(labelEl);
        list.appendChild(li);
      });
    }
    enhance() {
      if (this._wiredSortableList) return;
      this._wiredSortableList = true;
      const list = () => this.querySelector(".c-sortable-list__list");
      // Live region for position announcements. Generated node: the writeback
      // re-render drops it, so look it up (and recreate it) per call — rule 12.
      const announce = (msg) => {
        let live = this.querySelector(".c-sortable-list__live");
        if (!live) {
          live = document.createElement("span");
          live.className = "c-sortable-list__live visually-hidden";
          live.setAttribute("aria-live", "polite");
          live.setAttribute("aria-atomic", "true");
          this.appendChild(live);
        }
        live.textContent = msg;
      };
      const index = (li) => Array.from(list().children).indexOf(li);
      // Persist the permutation: the DOM move alone is reverted by the next re-render; `order` maps display positions to source indices.
      const writeBack = (from, to) => {
        const n = (this._sortableItems || []).length;
        const cur = Array.isArray(this._sortableSourceOrder) && this._sortableSourceOrder.length === n
          ? this._sortableSourceOrder.slice()
          : Array.from({ length: n }, (_, i) => i);
        const [src] = cur.splice(from, 1);
        cur.splice(to, 0, src);
        this.setAttribute("order", JSON.stringify(cur));
      };
      // Pointer drag reorder.
      let dragFrom = null;
      this.addEventListener("dragstart", (e) => {
        const li = e.target && e.target.closest ? e.target.closest(".c-sortable-list__item") : null;
        if (!li || !this.contains(li)) return;
        dragFrom = index(li);
        if (e.dataTransfer) { e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", String(dragFrom)); } catch (err) {} }
        li.classList.add("is-dragging");
      });
      this.addEventListener("dragover", (e) => {
        const li = e.target && e.target.closest ? e.target.closest(".c-sortable-list__item") : null;
        if (!li || !this.contains(li) || dragFrom === null) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
      });
      this.addEventListener("drop", (e) => {
        const li = e.target && e.target.closest ? e.target.closest(".c-sortable-list__item") : null;
        if (!li || !this.contains(li) || dragFrom === null) return;
        e.preventDefault();
        const to = index(li);
        const l = list();
        const fromLi = l.children[dragFrom];
        if (fromLi && dragFrom !== to) {
          if (dragFrom < to) l.insertBefore(fromLi, l.children[to + 1] || null);
          else l.insertBefore(fromLi, l.children[to]);
          const item = fromLi.querySelector(".c-sortable-list__label");
          announce((item ? item.textContent : "Item") + " moved to position " + (to + 1));
          const from = dragFrom;
          writeBack(from, to);
          this.dispatchEvent(new CustomEvent("contour:reorder", { bubbles: true, composed: true, detail: { from, to } }));
        }
        dragFrom = null;
        Array.from(l.children).forEach((n) => n.classList.remove("is-dragging"));
      });
      this.addEventListener("dragend", () => {
        dragFrom = null;
        const l = list();
        if (l) Array.from(l.children).forEach((n) => n.classList.remove("is-dragging"));
      });
      // Handle activation (role=button must activate on click/Enter/Space).
      this.addEventListener("click", (e) => {
        const handle = e.target && e.target.closest ? e.target.closest(".c-sortable-list__handle") : null;
        if (!handle || !this.contains(handle)) return;
        const pressed = handle.getAttribute("aria-pressed") === "true";
        handle.setAttribute("aria-pressed", String(!pressed));
        handle.classList.toggle("is-grabbed", !pressed);
        const li = handle.closest(".c-sortable-list__item");
        const label = li && li.querySelector(".c-sortable-list__label");
        const name = label ? label.textContent : "Item";
        announce(!pressed ? `${name} grabbed; use Up or Down arrows to reorder` : `${name} released`);
      });
      // Keyboard reorder.
      this.addEventListener("keydown", (e) => {
        const handle = e.target && e.target.closest ? e.target.closest(".c-sortable-list__handle") : null;
        if (!handle) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handle.click();
          return;
        }
        const li = handle.closest(".c-sortable-list__item");
        if (!li) return;
        const l = list();
        const from = index(li);
        const moved = (direction, to) => {
          const label = li.querySelector(".c-sortable-list__label");
          announce((label ? label.textContent : "Item") + " moved to position " + (to + 1));
          writeBack(from, to);
          this.dispatchEvent(new CustomEvent("contour:move", { bubbles: true, composed: true, detail: { direction, from, to } }));
          this.dispatchEvent(new CustomEvent("contour:reorder", { bubbles: true, composed: true, detail: { from, to } }));
        };
        if (e.key === "ArrowUp" && li.previousElementSibling) {
          e.preventDefault();
          l.insertBefore(li, li.previousElementSibling);
          moved("up", index(li));
        } else if (e.key === "ArrowDown" && li.nextElementSibling) {
          e.preventDefault();
          l.insertBefore(li.nextElementSibling, li);
          moved("down", index(li));
        } else if (e.key === "Home" && from > 0) {
          e.preventDefault();
          l.insertBefore(li, l.firstElementChild);
          moved("up", 0);
        } else if (e.key === "End" && from < l.children.length - 1) {
          e.preventDefault();
          l.appendChild(li);
          moved("down", l.children.length - 1);
        }
      });
      // R33-110: swipe-to-reveal. Touch/pen only (mouse keeps native HTML5 drag);
      // a horizontal drag past 80 px opens the row's action layer, a shorter one
      // snaps back. Escape or a reveal action closes it.
      const closeAll = () => {
        this.querySelectorAll(".c-sortable-list__item.is-open").forEach((n) => {
          n.classList.remove("is-open");
          n.style.removeProperty("--reveal-w");
        });
      };
      let open = null;
      const onMove = (e) => {
        if (!open) return;
        const dx = e.clientX - open.x;
        open.dx = dx;
        if (!open.active && Math.abs(dx) > 8) { open.active = true; open.li.classList.add("is-revealing"); }
        if (open.active) open.li.style.setProperty("--reveal-x", dx + "px");
      };
      const endSwipe = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", endSwipe);
        window.removeEventListener("pointercancel", endSwipe);
        if (!open) return;
        const { li, dx, active } = open;
        open = null;
        li.classList.remove("is-revealing");
        li.style.removeProperty("--reveal-x");
        if (active && dx < -80) {
          closeAll();
          const rev = li.querySelector(".c-sortable-list__reveal");
          if (rev) li.style.setProperty("--reveal-w", rev.offsetWidth + "px");
          li.classList.add("is-open");
          const first = li.querySelector(".c-sortable-list__reveal-btn");
          if (first) first.focus();
        }
      };
      this.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse") return; // mouse = native drag reorder
        if (!(e.target && e.target.closest)) return;
        if (e.target.closest(".c-sortable-list__handle")) return;
        const li = e.target.closest(".c-sortable-list__item.has-reveal");
        if (!li || !this.contains(li)) return;
        closeAll();
        open = { li, x: e.clientX, dx: 0, active: false };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", endSwipe);
        window.addEventListener("pointercancel", endSwipe);
      });
      this.addEventListener("click", (e) => {
        const rb = e.target && e.target.closest ? e.target.closest(".c-sortable-list__reveal-btn") : null;
        if (!rb || !this.contains(rb)) return;
        const li = rb.closest(".c-sortable-list__item");
        const idx = Number(li && li.dataset.index);
        const item = (this._sortableItems || [])[idx];
        closeAll();
        this.dispatchEvent(new CustomEvent("contour:row-action", { bubbles: true, composed: true, detail: { index: idx, label: rb.dataset.reveal, item } }));
      });
      this.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeAll();
      });
      onDispose(this, () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", endSwipe);
        window.removeEventListener("pointercancel", endSwipe);
      });
    }
  }
  define("contour-sortable-list", ContourSortableList);
/**
 * Carousel: slides with prev/next, dots, swipe and arrow keys. Attributes:
 * `items`, `index`, `autoplay` (milliseconds per slide) and `paused`.
 * Autoplay ships with a pause/play control and never starts under
 * prefers-reduced-motion (WCAG 2.2.2, R20 T-24); the timer reconciles with
 * the attributes on every render and dies with the host.
 */
class ContourCarousel extends ContourBase {
    static get observed() { return ["items", "index", "autoplay", "paused"]; }
    static get properties() { return { items: { attribute: "items" }, index: { attribute: "index" }, autoplay: { attribute: "autoplay" }, paused: { attribute: "paused", type: Boolean } }; }
    _items() {
      const items = this.getAttribute("items");
      let parsed = [];
      try { parsed = items ? JSON.parse(items) : []; } catch (e) { parsed = []; }
      return Array.isArray(parsed) ? parsed : [];
    }
    _index() {
      const i = Number(this.getAttribute("index"));
      const items = this._items();
      if (Number.isFinite(i) && i >= 0 && i < items.length) return i;
      return 0;
    }
    render() {
      this.classList.add("c-carousel");
      this.setAttribute("role", "region");
      this.setAttribute("aria-roledescription", "carousel");
      // Authored slides (direct children) are replaced by generated ones from
      // the `items` attribute; clear them so they don't show alongside the track.
      Array.from(this.children).forEach((child) => {
        if (child.classList && child.classList.contains("c-carousel__slide") && child.parentElement === this) child.remove();
      });
      const track = this.ensure(".c-carousel__track", () => { const el = document.createElement("div"); el.className = "c-carousel__track c-carousel__track--slide"; el.setAttribute("role", "group"); el.setAttribute("aria-roledescription", "slide container"); return el; });
      track.classList.add("c-carousel__track--slide");
      const items = this._items();
      setHTML(track, "");
      const idx = this._index();
      // R37-112: slide by transform. LTR: track moves -index*(100%+gap); RTL
      // mirrors. Gap is var(--space-sm); percentage of track width + gap px
      // cannot be expressed in pure CSS, so the component sets the px offset
      // from the measured slide width (enhance re-measures on resize).
      const rtl = (() => { try { return getComputedStyle(this).direction === "rtl"; } catch (e) { return false; } })();
      const slideW = track.clientWidth || 0;
      let gap = 0;
      try { gap = parseFloat(getComputedStyle(track).columnGap) || 0; } catch (e) { gap = 0; }
      // R38-H: the offset is a plain signed px value. The R37-112 form
      // `translateX(-1 * 1216px)` is invalid CSS (multiplication needs
      // calc()) and the browser silently dropped it — the slide never ran.
      track.style.transform = items.length > 1 && slideW > 0
        ? `translateX(${rtl ? idx * (slideW + gap) : -idx * (slideW + gap)}px)`
        : "";
      items.forEach((it, i) => {
        const slide = document.createElement("div");
        slide.className = "c-carousel__slide" + (i === idx ? " is-active" : "");
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-roledescription", "slide");
        slide.setAttribute("aria-label", (i + 1) + " of " + items.length);
        slide.setAttribute("aria-hidden", i === idx ? "false" : "true");
        // R31-75: a slide may carry media (it.src / it.image / it.video) instead
        // of text. An <img> gets alt text; a <video> is controlled. A plain
        // string or {label|text} still renders as text.
        const mediaSrc = (typeof it === "object" && it) ? (it.src || it.image || it.video) : null;
        if (mediaSrc) {
          const isVideo = (typeof it === "object" && it) ? (it.type === "video" || !!it.video) : false;
          slide.classList.add("c-carousel__slide--media");
          const media = document.createElement(isVideo ? "video" : "img");
          media.src = mediaSrc;
          if (isVideo) {
            media.controls = true;
            if (it.poster) media.poster = it.poster;
          } else {
            media.alt = (typeof it === "object" && (it.alt || it.label)) || "";
          }
          slide.appendChild(media);
        } else {
          slide.textContent = typeof it === "string" ? it : (it.label || it.text || "");
        }
        slide.dataset.index = String(i);
        track.appendChild(slide);
      });
       const prev = this.ensure(".c-carousel__prev", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-carousel__prev"; el.type = "button"; setHTML(el, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-left" /></svg>'); el.setAttribute("aria-label", labelText(this, "previous-slide", "Previous slide")); return el; });
       const next = this.ensure(".c-carousel__next", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-carousel__next"; el.type = "button"; setHTML(el, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>'); el.setAttribute("aria-label", labelText(this, "next-slide", "Next slide")); return el; });
      const status = this.ensure(".c-carousel__status", () => { const el = document.createElement("span"); el.className = "c-carousel__status"; return el; });
      const autoplayAttr = Number(this.getAttribute("autoplay"));
      const isAutoplaying = Number.isFinite(autoplayAttr) && autoplayAttr > 0 && !this.hasAttribute("paused") && !this._reducedMotion();
      status.setAttribute("aria-live", isAutoplaying ? "off" : "polite");
      status.textContent = items.length ? ((idx + 1) + " of " + items.length) : "0 of 0";
      // Indicators: one dot per slide, using button + aria-current (not role=tab
      // without tabpanel/aria-controls, which violates axe aria-required-attr).
       const dots = this.ensure(".c-carousel__dots", () => { const el = document.createElement("div"); el.className = "c-carousel__dots"; el.setAttribute("role", "group"); el.setAttribute("aria-label", labelText(this, "slide-controls", "Slide controls")); return el; });
       dots.setAttribute("role", "group");
       dots.setAttribute("aria-label", labelText(this, "slide-controls", "Slide controls"));
      setHTML(dots, "");
      items.forEach((it, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "c-carousel__dot" + (i === idx ? " is-active" : "");
        dot.setAttribute("aria-label", labelText(this, "go-to-slide", "Go to slide") + " " + (i + 1));
        dot.setAttribute("aria-current", i === idx ? "true" : "false");
        dot.tabIndex = i === idx ? 0 : -1;
        dot.dataset.index = String(i);
        dots.appendChild(dot);
      });
      // Autoplay ships with its own pause control (WCAG 2.2.2): auto-starting content must be pausable.
      const autoplay = autoplayAttr;
      if (Number.isFinite(autoplay) && autoplay > 0) {
        const paused = this.hasAttribute("paused") || this._reducedMotion();
        const pp = this.ensure(".c-carousel__pause", () => { const el = document.createElement("button"); el.className = "c-btn c-btn--sm c-btn--icon c-carousel__pause"; el.type = "button"; return el; });
        // R31-139/R31-142: sprite glyph (not a Unicode triangle) and a
        // labelText'd name, so the control is icon-only and translatable.
        setHTML(pp, paused ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-play" /></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-pause" /></svg>');
        pp.setAttribute("aria-label", paused ? labelText(this, "play-slides", "Play slides automatically") : labelText(this, "pause-slides", "Pause automatic slides"));
        pp.setAttribute("aria-pressed", String(paused));
        pp.disabled = this._reducedMotion();
      } else {
        const pp = this.querySelector(".c-carousel__pause");
        if (pp) pp.remove();
      }
    }
    _reducedMotion() {
      try { return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
    }
    // R34-55: one reconcile point for the autoplay timer. It is gated by every
    // pause reason — the `paused` attribute, reduced motion, a short list, the
    // reader hovering or focusing the carousel, an in-flight pointer drag, and a
    // background tab — so each trigger only flips a flag and re-syncs.
    _syncCarouselTimer() {
      const autoplay = Number(this.getAttribute("autoplay"));
      const want = Number.isFinite(autoplay) && autoplay > 0
        && !this.hasAttribute("paused")
        && !this._reducedMotion()
        && this._items().length > 1
        && !this._hoverPaused && !this._focusPaused && !this._dragPaused
        && !(typeof document !== "undefined" && document.hidden);
      if (want && !this._carouselTimer) {
        this._carouselTimer = setInterval(() => {
          const items = this._items();
          if (!items.length) return;
          const idx = (this._index() + 1) % items.length;
          this.setAttribute("index", String(idx));
          this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { index: idx, direction: "next" } }));
        }, Math.max(500, autoplay));
      } else if (!want && this._carouselTimer) {
        clearInterval(this._carouselTimer);
        this._carouselTimer = null;
      }
    }
    enhance() {
      // Autoplay reconciles with the attributes every render: `paused`, a removed `autoplay`, or reduced motion stops the timer.
      this._syncCarouselTimer();
      if (this._wiredCarousel) return;
      this._wiredCarousel = true;
      onDispose(this, () => {
        if (this._carouselTimer) { clearInterval(this._carouselTimer); this._carouselTimer = null; }
      });
      this._onVisibility = () => this._syncCarouselTimer();
      if (typeof document !== "undefined") this.listen(document, "visibilitychange", this._onVisibility);
      // R37-112: the slide offset is measured in px, so a resize re-renders
      // (render() re-measures) without a transition jump.
      if (typeof ResizeObserver === "function") {
        let lastW = 0;
        const ro = new ResizeObserver(() => {
          const t = this.querySelector(".c-carousel__track");
          const w = t ? t.clientWidth : 0;
          if (w && w !== lastW) { lastW = w; this.render(); }
        });
        const t0 = this.querySelector(".c-carousel__track");
        if (t0) ro.observe(t0);
        onDispose(this, () => ro.disconnect());
      }
      const go = (dir) => {
        const items = this._items();
        if (!items.length) return;
        let idx = this._index();
        if (dir === "prev") idx = (idx - 1 + items.length) % items.length;
        else idx = (idx + 1) % items.length;
        this.setAttribute("index", String(idx));
        this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { index: idx, direction: dir } }));
      };
      // Pause while the reader is over or inside the carousel (WCAG 2.2.2): the
      // timer stops, and resumes on leave/blur unless another reason still holds.
      this.addEventListener("pointerenter", () => { this._hoverPaused = true; this._syncCarouselTimer(); });
      this.addEventListener("pointerleave", () => { this._hoverPaused = false; this._syncCarouselTimer(); });
      this.addEventListener("focusin", () => { this._focusPaused = true; this._syncCarouselTimer(); });
      this.addEventListener("focusout", (e) => { if (!this.contains(e.relatedTarget)) { this._focusPaused = false; this._syncCarouselTimer(); } });
      this.addEventListener("click", (e) => {
        const pp = e.target && e.target.closest ? e.target.closest(".c-carousel__pause") : null;
        if (pp && this.contains(pp)) {
          // Reduced motion keeps the carousel static; the control cannot
          // start motion the reader asked not to see.
          if (this._reducedMotion()) return;
          const nowPaused = !this.hasAttribute("paused");
          // An explicit play is a deliberate override: drop the transient
          // hover/focus/drag pauses so the timer resumes even though the
          // control itself still holds focus.
          if (!nowPaused) { this._hoverPaused = false; this._focusPaused = false; this._dragPaused = false; }
          this.toggleAttribute("paused", nowPaused);
          this.dispatchEvent(new CustomEvent(nowPaused ? "contour:pause" : "contour:play", { bubbles: true, composed: true }));
          return;
        }
        const prev = e.target && e.target.closest ? e.target.closest(".c-carousel__prev") : null;
        const next = e.target && e.target.closest ? e.target.closest(".c-carousel__next") : null;
        if (prev && this.contains(prev)) { go("prev"); return; }
        if (next && this.contains(next)) { go("next"); return; }
        const dot = e.target && e.target.closest ? e.target.closest(".c-carousel__dot") : null;
        if (dot && this.contains(dot)) {
          const i = Number(dot.dataset.index);
          if (Number.isFinite(i) && i !== this._index()) {
            this.setAttribute("index", String(i));
            this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { index: i, direction: "jump" } }));
          }
        }
      });
      // R34-95: finger-following swipe. The active slide tracks the finger
      // (translateX); on release a distance OR velocity threshold commits to
      // the next/prev slide (go() re-renders the track at rest), otherwise the
      // track snaps back. A drag pauses autoplay for its duration so the timer
      // never advances a slide out from under the reader's finger.
      const SWIPE_DISTANCE = 40; // px
      const SWIPE_VELOCITY = 0.5; // px/ms — a fast flick commits even a short drag
      let startX = null;
      let lastX = 0;
      let startTime = 0;
      let lastT = 0;
      const trackEl = () => this.querySelector(".c-carousel__track");
      const resetTransform = (animate) => {
        const t = trackEl();
        if (!t) return;
        t.style.transition = animate && !this._reducedMotion() ? "transform 200ms" : "none";
        t.style.transform = animate ? "translateX(0px)" : "";
      };
      this.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target && e.target.closest && e.target.closest("button, a, input, select, textarea")) return;
        startX = lastX = e.clientX;
        startTime = lastT = performance.now();
        this._dragPaused = true;
        this._syncCarouselTimer();
        try { this.setPointerCapture(e.pointerId); } catch (_) { /* capture unsupported */ }
      });
      this.addEventListener("pointermove", (e) => {
        if (startX === null) return;
        const t = trackEl();
        if (t) { t.style.transition = "none"; t.style.transform = `translateX(${e.clientX - startX}px)`; }
        lastX = e.clientX;
        lastT = performance.now();
      });
      const endDrag = (commit) => {
        if (startX === null) return;
        const dx = lastX - startX;
        const elapsed = performance.now() - startTime;
        // Velocity only counts for a real gesture (>= one frame); a synchronous
        // or instant release is judged on distance alone.
        const v = elapsed >= 16 ? dx / elapsed : 0;
        startX = null;
        this._dragPaused = false;
        this._syncCarouselTimer();
        if (commit && (Math.abs(dx) > SWIPE_DISTANCE || Math.abs(v) > SWIPE_VELOCITY)) {
          if (dx < 0) go("next"); else go("prev");
          resetTransform(false); // the rebuilt track is already at rest
        } else {
          resetTransform(true); // snapback
        }
      };
      this.addEventListener("pointerup", () => endDrag(true));
      this.addEventListener("pointercancel", () => endDrag(false));
      this.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go("prev"); }
        else if (e.key === "ArrowRight") { e.preventDefault(); go("next"); }
        // index is observed: the attribute write re-renders through the base lifecycle, preserving focus.
        else if (e.key === "Home") { e.preventDefault(); this.setAttribute("index", "0"); this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { index: 0, direction: "home" } })); }
        else if (e.key === "End") { e.preventDefault(); const last = this._items().length - 1; if (last >= 0) { this.setAttribute("index", String(last)); this.dispatchEvent(new CustomEvent("contour:change", { bubbles: true, composed: true, detail: { index: last, direction: "end" } })); } }
      });
    }
  }
  define("contour-carousel", ContourCarousel);

/**
 * Data Grid: web component wrapper.
 * Attributes: `columns`, `rows`, `page`, `filter`, `page-size`, `resizable`, `selected`.
 *
 * R25-04 (grid half, mirrors ContourTable's contract): `selected` is a JSON
 * array of row keys driving `aria-selected` from an external store; the
 * `selected` property is the same door and wins while pushed. Keys, in order:
 * an object row's `id` → its `key` field → the cell of a column declared
 * `{key:true}` (read by that column's label as the property name) → the row
 * datum's canonical JSON (content identity; duplicate rows share a key, so
 * declare a key column when the data repeats). Every rendered row carries
 * `data-row-key` and its DATUM index as `data-index` — not its DOM position,
 * which the virtual spacers shift. Row click toggles the key in the selection
 * and emits `contour:select {row, key, index}` (row/index are the datum index;
 * the legacy positional-only detail was the R24-122 identity bug). The
 * attribute is read only when it changes; the component never reflects it
 * back. Without a `selected` write, clicks still emit identity-bearing detail.
 */
class ContourDataGrid extends ContourBase {
    static get updateMode() { return "keyed"; }
  static get observed() { return ["columns", "rows", "page", "filter", "page-size", "resizable", "virtual", "row-height", "selected", "label", "loading", "error", "empty"]; }
  static get properties() { return { columns: { attribute: "columns" }, rows: { attribute: "rows" }, page: { attribute: "page" }, filter: { attribute: "filter" }, "page-size": { attribute: "page-size" }, resizable: { attribute: "resizable", type: Boolean }, virtual: { attribute: "virtual", type: Boolean }, "row-height": { attribute: "row-height" }, label: { attribute: "label" }, loading: { attribute: "loading" }, error: { attribute: "error" }, empty: { attribute: "empty" } }; }
    get selected() { return Array.from(this._dgSelectedKeys || []); }
    set selected(value) {
      this._dgPushedSelection = Array.isArray(value) ? value.map(String) : [];
      this._dgSelectionControlled = true;
      this.requestRender();
    }
    _dgRowKey(row) {
      if (row && typeof row === "object" && !Array.isArray(row)) {
        if (row.id !== undefined && row.id !== null) return String(row.id);
        if (row.key !== undefined && row.key !== null) return String(row.key);
      }
      const cols = this._dgCols || [];
      const ki = cols.findIndex((c) => c && typeof c === "object" && c.key === true);
      if (ki >= 0 && row) {
        const prop = typeof cols[ki].label === "string" ? cols[ki].label : "";
        const v = prop && row[prop] != null ? String(row[prop]) : "";
        if (v !== "") return v;
      }
      return JSON.stringify(row === undefined ? null : row);
    }
    _dgReadSelection() {
      if (this._dgPushedSelection) { this._dgSelectedKeys = new Set(this._dgPushedSelection); return; }
      const raw = this.getAttribute("selected");
      if (raw !== null && raw !== this._dgLastSelectedRaw) {
        this._dgLastSelectedRaw = raw;
        this._dgSelectionControlled = true;
        try {
          const parsed = JSON.parse(raw);
          this._dgSelectedKeys = new Set(Array.isArray(parsed) ? parsed.map(String) : []);
        } catch (e) { this._dgSelectedKeys = new Set(); }
      } else {
        this._dgSelectedKeys = this._dgSelectedKeys || new Set();
      }
    }
    _dgApplySelection(tbody) {
      if (!tbody) return;
      const keys = this._dgSelectedKeys || new Set();
      tbody.querySelectorAll("tr[data-row-key]").forEach((tr) => {
        tr.setAttribute("aria-selected", String(keys.has(tr.dataset.rowKey)));
      });
    }
    // U-10: focus snapshot/restore. A full re-render (page/filter/rows change)
    // rebuilds the cells and drops focus to <body>; these capture the focused
    // cell's column + row key and restore focus to the same cell afterwards.
    _dgCaptureFocus() {
      // The base class drops the focused (generated) cell before render() runs,
      // so document.activeElement is already <body> here. Use the last cell the
      // user focused, recorded by the delegated focusin listener in enhance().
      if (this._dgFocus) return this._dgFocus;
      const el = document.activeElement;
      if (!el || !this.contains(el)) return null;
      const cell = el.closest ? el.closest("[role='gridcell'], [role='columnheader']") : null;
      if (!cell || !this.contains(cell)) return null;
      const tr = cell.parentElement;
      if (!tr) return null;
      return {
        rowKey: tr.dataset ? tr.dataset.rowKey : undefined,
        index: tr.dataset ? tr.dataset.index : undefined,
        col: Array.from(tr.children).indexOf(cell),
        isHeader: cell.getAttribute("role") === "columnheader",
      };
    }
    _dgRestoreFocus(snap) {
      if (!snap) return;
      // Deferred to a microtask so it runs AFTER the base class's generic
      // (index-based) focus preservation, which would otherwise land focus on
      // whatever focusable sits at the old index — often a columnheader, not the
      // same column's cell. The rowKey + column restore is the U-10 contract.
      queueMicrotask(() => {
        if (!this.isConnected) return;
        const active = document.activeElement;
        // A different control outside the grid now owns focus — do not steal it.
        if (active && active !== this && active !== document.body && !this.contains(active)) return;
        const table = this.querySelector(".c-data-grid__table");
        if (!table) return;
        let cell = null;
        if (snap.isHeader) {
          cell = table.querySelectorAll("thead th")[snap.col] || null;
        } else {
          let tr = null;
          if (snap.rowKey !== undefined) tr = Array.from(table.querySelectorAll("tbody tr[data-row-key]")).find((r) => r.dataset.rowKey === snap.rowKey) || null;
          if (!tr && snap.index != null) tr = table.querySelector('tr[data-index="' + snap.index + '"]');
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
      this.classList.add("c-data-grid");
      const focusSnap = this._dgCaptureFocus();
      if (this.hasAttribute("loading") || this.hasAttribute("error") || this.hasAttribute("empty")) {
        const table = this.ensure(".c-data-grid__table", () => { const el = document.createElement("table"); el.className = "c-table c-data-grid__table"; el.setAttribute("role", "grid"); el.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "data-grid", "Data grid")); return el; });
        const tbody = this.ensure("tbody", () => { const el = document.createElement("tbody"); return el; });
        if (tbody.parentNode !== table) table.appendChild(tbody);
        setHTML(tbody, "");
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 1;
        td.style.textAlign = "center";
        td.style.color = "var(--color-text-muted)";
        if (this.hasAttribute("loading")) td.textContent = this.getAttribute("loading") || "Loading…";
        else if (this.hasAttribute("error")) td.textContent = this.getAttribute("error") || "Error";
        else td.textContent = this.getAttribute("empty") || "No data";
        tr.appendChild(td);
        tbody.appendChild(tr);
        // Wrap in a scroll container for virtualization of large datasets.
      let wrap = this.querySelector(".c-data-grid__wrap");
      if (!wrap) { wrap = document.createElement("div"); wrap.className = "c-table-wrap c-data-grid__wrap"; }
      // R38-H: the wrap is a horizontal scroller — name it and make it
      // keyboard-focusable (same treatment as the data-table wrap, R24-04).
      if (!wrap.hasAttribute("tabindex")) wrap.setAttribute("tabindex", "0");
      if (!wrap.hasAttribute("role")) wrap.setAttribute("role", "region");
      if (!wrap.hasAttribute("aria-label")) wrap.setAttribute("aria-label", labelText(this, "data-grid", "Data grid"));
      if (table.parentNode !== wrap) wrap.appendChild(table);
      if (wrap.parentNode !== this) this.appendChild(wrap);
        return;
      }
      const table = this.ensure(".c-data-grid__table", () => { const el = document.createElement("table"); el.className = "c-table c-data-grid__table"; el.setAttribute("role", "grid"); el.setAttribute("aria-label", this.getAttribute("label") || labelText(this, "data-grid", "Data grid")); return el; });
      const thead = this.ensure("thead", () => { const el = document.createElement("thead"); return el; });
      const tbody = this.ensure("tbody", () => { const el = document.createElement("tbody"); return el; });
      if (thead.parentNode !== table) table.appendChild(thead);
      if (tbody.parentNode !== table) table.appendChild(tbody);
      const cols = this.getAttribute("columns");
      let parsedCols = [];
      try { parsedCols = cols ? JSON.parse(cols) : []; } catch (e) { parsedCols = []; }
      if (parsedCols.length && !thead.querySelector("tr")) {
        const tr = document.createElement("tr");
        parsedCols.forEach((c) => {
          const th = document.createElement("th");
          th.setAttribute("role", "columnheader");
          th.setAttribute("aria-sort", "none");
          th.setAttribute("tabindex", "0");
          th.textContent = typeof c === "string" ? c : (c.label || c.key || "");
          tr.appendChild(th);
        });
        thead.appendChild(tr);
      }
      if (this.hasAttribute("resizable")) {
        Array.from(thead.querySelectorAll("th")).forEach((th) => {
          th.style.position = "relative";
          th.setAttribute("data-resizable", "true");
        });
      }
      const rows = this.getAttribute("rows");
      let parsedRows = [];
      try { parsedRows = rows ? JSON.parse(rows) : []; } catch (e) { parsedRows = []; }
      table.setAttribute("aria-rowcount", String(parsedRows.length));
      table.setAttribute("aria-colcount", String(parsedCols.length));
      const filter = this.getAttribute("filter");
      if (filter) {
        const q = filter.toLowerCase();
        parsedRows = parsedRows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
      }
      // Re-apply active sort across re-renders (page change, filter, etc.).
      if (this._dgSortCol != null && this._dgSortCol >= 0 && this._dgSortCol < parsedCols.length) {
        const si = this._dgSortCol;
        const sdir = this._dgSortDir || "asc";
        const sc = parsedCols[si];
        const skey = sc ? (typeof sc === "string" ? sc : (sc.key || sc.label || "")) : String(si);
        parsedRows = parsedRows.slice().sort((a, b) => {
          const va = Array.isArray(a) ? (a[si] ?? "") : (a && a[skey] != null ? a[skey] : "");
          const vb = Array.isArray(b) ? (b[si] ?? "") : (b && b[skey] != null ? b[skey] : "");
          const na = Number(va), nb = Number(vb);
          const cmp = (va !== "" && vb !== "" && !isNaN(na) && !isNaN(nb)) ? na - nb : String(va).localeCompare(String(vb));
          return sdir === "asc" ? cmp : -cmp;
        });
        Array.from(thead.querySelectorAll("th")).forEach((h, i) => {
          h.setAttribute("aria-sort", i === si ? (sdir === "asc" ? "ascending" : "descending") : "none");
        });
      }
      this._dgFilteredRows = parsedRows;
      const page = Number(this.getAttribute("page") || 1);
      const pageSize = Number(this.getAttribute("page-size") || 0);
      if (pageSize > 0) {
        const start = (page - 1) * pageSize;
        parsedRows = parsedRows.slice(start, start + pageSize);
      }
      this._dgCols = parsedCols;
      this._dgRows = parsedRows;
      this._dgReadSelection();
      const virtual = this.hasAttribute("virtual") && !(Number(this.getAttribute("page-size")) > 0);
      if (!virtual) {
        setHTML(tbody, "");
        const selStart = pageSize > 0 ? (page - 1) * pageSize : 0;
        parsedRows.forEach((r, di) => {
          const tr = document.createElement("tr");
          tr.dataset.rowKey = this._dgRowKey(r);
          tr.dataset.index = String(selStart + di);
          parsedCols.forEach((c, ci) => {
            const key = typeof c === "string" ? c : (c.key || c.label || "");
            const td = document.createElement("td");
            td.setAttribute("role", "gridcell");
            td.setAttribute("tabindex", "-1");
            const val = Array.isArray(r) ? r[ci] : (r ? r[key] : undefined);
            td.textContent = val != null ? val : "";
            if (!String(td.textContent).trim()) td.setAttribute("aria-label", labelText(this, "empty", "Empty"));
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        this._dgApplySelection(tbody);
      }
      // Wrap in a scroll container for virtualization of large datasets.
      let wrap = this.querySelector(".c-data-grid__wrap");
      if (!wrap) { wrap = document.createElement("div"); wrap.className = "c-table-wrap c-data-grid__wrap"; }
      // R38-H: scroller operability (see the empty-state branch above).
      if (!wrap.hasAttribute("tabindex")) wrap.setAttribute("tabindex", "0");
      if (!wrap.hasAttribute("role")) wrap.setAttribute("role", "region");
      if (!wrap.hasAttribute("aria-label")) wrap.setAttribute("aria-label", labelText(this, "data-grid", "Data grid"));
      if (table.parentNode !== wrap) wrap.appendChild(table);
      if (wrap.parentNode !== this) this.appendChild(wrap);
      // R34-04: paint the virtual window only after the wrap exists, so the
      // first measurement is the real clientHeight rather than the 400px
      // fallback (which under-rendered a tall scroller and over-rendered a
      // short one).
      if (virtual) this._renderDataGridWindow(wrap.scrollTop);
      // One tab stop per grid: cells are -1 and the arrow keys move a roving
      // tabindex, so a 1,000-row grid is not 1,000 tab stops.
      if (!table.querySelector('[tabindex="0"]')) {
        const first = table.querySelector("tbody td, thead th");
        if (first) first.setAttribute("tabindex", "0");
      }
      // U-10: restore focus to the same cell after the rebuild.
      this._dgRestoreFocus(focusSnap);
    }
    _rowHeight() {
      const h = Number(this.getAttribute("row-height"));
      if (Number.isFinite(h) && h > 0) return h;
      if (this._measuredRowHeight > 0) return this._measuredRowHeight;
      return cssLength("--data-grid-row-height", 32);
    }
    // R34-04: first-paint viewport fallback, used only before the wrap has a
    // measured clientHeight. The measured height is the source of truth; this
    // is the documented pre-layout estimate.
    _dataGridViewport() {
      return 400;
    }
    _renderDataGridWindow(scrollTop) {
      const table = this.querySelector(".c-data-grid__table");
      const tbody = table && table.querySelector("tbody");
      if (!tbody) return;
      const cols = this._dgCols || [];
      const rows = this._dgRows || [];
      const rh = this._rowHeight();
      // R34-04: the window is sized to the *actual* scroller, not a 400px guess.
      // A short wrapper over-rendered and a tall one under-rendered (a blank
      // scroller); the measured clientHeight is the source of truth, with the
      // `viewport` attribute / 400px only as a first-paint fallback before the
      // wrap is laid out. A ResizeObserver (enhance) re-runs this on resize.
      const wrapEl = this.querySelector(".c-data-grid__wrap");
      const measured = wrapEl ? wrapEl.clientHeight : 0;
      const viewport = measured > 0 ? measured : this._dataGridViewport();
      // R34-17: the range math is the shared `virtualRange` helper, so the grid
      // and the table clamp and overscan identically.
      const { start, end } = virtualRange(scrollTop, rh, viewport, rows.length);
      setHTML(tbody, "");
      // top spacer
      if (start > 0) {
        const sp = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = Math.max(1, cols.length);
        td.style.blockSize = (start * rh) + "px";
        td.style.padding = "0";
        sp.appendChild(td);
        tbody.appendChild(sp);
      }
      for (let i = start; i < end; i++) {
        const r = rows[i];
        const tr = document.createElement("tr");
        tr.dataset.index = String(i);
        tr.dataset.rowKey = this._dgRowKey(r);
        cols.forEach((c, ci) => {
          const key = typeof c === "string" ? c : (c.key || c.label || "");
          const td = document.createElement("td");
          td.setAttribute("role", "gridcell");
          td.setAttribute("tabindex", "-1");
          const val = Array.isArray(r) ? r[ci] : (r ? r[key] : undefined);
          td.textContent = val != null ? val : "";
          if (!String(td.textContent).trim()) td.setAttribute("aria-label", labelText(this, "empty", "Empty"));
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      }
      if (end < rows.length) {
        const sp = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = Math.max(1, cols.length);
        td.style.blockSize = ((rows.length - end) * rh) + "px";
        td.style.padding = "0";
        sp.appendChild(td);
        tbody.appendChild(sp);
      }
      // The window re-renders rows, so the single tab stop has to be re-seeded
      // here too, or a scroll would leave the grid with no tabbable cell.
      if (!tbody.querySelector('[tabindex="0"]')) {
        const first = tbody.querySelector("tr[data-index] td");
        if (first) first.setAttribute("tabindex", "0");
      }
      this._dgApplySelection(tbody);
    }
    enhance() {
      if (this._wiredDataGrid) return;
      this._wiredDataGrid = true;
      // U-10: remember the last focused cell so a re-render can restore focus to
      // the same row/column (the base drops the focused node before render runs).
      this.addEventListener("focusin", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest("[role='gridcell'], [role='columnheader']") : null;
        if (!cell || !this.contains(cell)) return;
        const tr = cell.parentElement;
        if (!tr) return;
        this._dgFocus = {
          rowKey: tr.dataset ? tr.dataset.rowKey : undefined,
          index: tr.dataset ? tr.dataset.index : undefined,
          col: Array.from(tr.children).indexOf(cell),
          isHeader: cell.getAttribute("role") === "columnheader",
        };
      });
      const wrap = () => this.querySelector(".c-data-grid__wrap");
      const onScroll = () => {
        const w = wrap();
        if (w && this.hasAttribute("virtual")) this._renderDataGridWindow(w.scrollTop);
      };
      // attach after render creates wrap; use delegated listener on host
      this.addEventListener("scroll", (e) => {
        const w = e.target && e.target.classList && e.target.classList.contains("c-data-grid__wrap") ? e.target : null;
        if (w && this.hasAttribute("virtual")) this._renderDataGridWindow(w.scrollTop);
      }, true);
      // R34-04: re-render the window when the scroller's height changes (a layout
      // shift, a responsive breakpoint, a panel opening), so the rendered band
      // always covers the measured viewport instead of a stale first guess.
      if (typeof ResizeObserver === "function") {
        const ro = new ResizeObserver(() => {
          const w = wrap();
          if (w && this.hasAttribute("virtual")) this._renderDataGridWindow(w.scrollTop);
        });
        const w0 = wrap();
        if (w0) ro.observe(w0);
        onDispose(this, () => ro.disconnect());
      }
      this.addEventListener("keydown", (e) => {
        const cell = e.target && e.target.closest ? e.target.closest("[role='gridcell'], [role='columnheader']") : null;
        if (!cell || !this.contains(cell)) return;
        const row = cell.parentElement;
        const table = this.querySelector(".c-data-grid__table");
        if (!table) return;
        // Keyboard column resize (Alt+ArrowLeft/Right on resizable th).
        if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight") && cell.hasAttribute("data-resizable")) {
          e.preventDefault();
          const ci = Array.from(row.children).indexOf(cell);
          const cur = cell.getBoundingClientRect().width || 100;
          const width = Math.max(48, cur + (e.key === "ArrowRight" ? 16 : -16));
          Array.from(table.rows).forEach((r) => { if (r.children[ci]) r.children[ci].style.inlineSize = width + "px"; });
          this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { column: ci, width } }));
          return;
        }
        // Keyboard sort on columnheader, keyboard select on gridcell.
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (cell.getAttribute("role") === "columnheader") cell.click();
          else if (row) row.click();
          return;
        }
        const rows = Array.from(table.querySelectorAll("tr"));
        const ri = rows.indexOf(row);
        const ci = Array.from(row.children).indexOf(cell);
        let target = null;
        if (e.key === "ArrowRight") target = row.children[ci + 1];
        else if (e.key === "ArrowLeft") target = row.children[ci - 1];
        else if (e.key === "ArrowDown") { const r = rows[ri + 1]; target = r && r.dataset.index !== undefined ? r.children[ci] : null; }
        else if (e.key === "ArrowUp") { const r = rows[ri - 1]; target = r && r.dataset.index !== undefined ? r.children[ci] : null; }
        if (target) {
          e.preventDefault();
          // Move the single tab stop with the focus.
          table.querySelectorAll('[tabindex="0"]').forEach((c) => c.setAttribute("tabindex", "-1"));
          target.setAttribute("tabindex", "0");
          try { target.focus(); } catch (err) {}
        } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && this.hasAttribute("virtual")) {
          // R34-16: the next row is outside the rendered window. Step the window
          // by one row and focus the cell that scrolled in, so arrowing down
          // through a large virtual grid never dead-ends at the window edge.
          const cur = Number(row.dataset.index);
          if (!Number.isFinite(cur)) return;
          const next = cur + (e.key === "ArrowDown" ? 1 : -1);
          const total = (this._dgRows || []).length;
          if (next < 0 || next >= total) return;
          e.preventDefault();
          const wrapEl = wrap();
          if (wrapEl) wrapEl.scrollTop = Math.max(0, next * this._rowHeight());
          this._renderDataGridWindow(wrapEl ? wrapEl.scrollTop : 0);
          const nextRow = this.querySelector('tr[data-index="' + next + '"]');
          const nextCell = nextRow && nextRow.children[ci];
          if (nextCell) {
            table.querySelectorAll('[tabindex="0"]').forEach((c) => c.setAttribute("tabindex", "-1"));
            nextCell.setAttribute("tabindex", "0");
            try { nextCell.focus(); } catch (err) {}
          }
        }
      });
      this.addEventListener("click", (e) => {
        const tr = e.target && e.target.closest ? e.target.closest("tr") : null;
        const th = e.target && e.target.closest ? e.target.closest("th") : null;
        if (tr && this.contains(tr) && !th && tr.dataset.rowKey !== undefined) {
          const key = tr.dataset.rowKey;
          const di = Number(tr.dataset.index);
          const keys = this._dgSelectedKeys || (this._dgSelectedKeys = new Set());
          if (keys.has(key)) keys.delete(key); else keys.add(key);
          this._dgApplySelection(tr.parentElement);
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { row: di, key, index: di } }));
        }
        if (th && this.contains(th)) {
          const idx = Array.from(th.parentElement.children).indexOf(th);
          if (this._dgSortCol === idx) this._dgSortDir = this._dgSortDir === "asc" ? "desc" : "asc";
          else { this._dgSortCol = idx; this._dgSortDir = "asc"; }
          const dir = this._dgSortDir;
          const table = this.querySelector(".c-data-grid__table");
          const tbody = table && table.querySelector("tbody");
          const thead = table && table.querySelector("thead");
          const cols = this._dgCols || [];
          const key = cols[idx] ? (typeof cols[idx] === "string" ? cols[idx] : (cols[idx].key || cols[idx].label || "")) : String(idx);
          const full = (this._dgFilteredRows || []).slice();
          full.sort((a, b) => {
            const va = Array.isArray(a) ? (a[idx] ?? "") : (a && a[key] != null ? a[key] : "");
            const vb = Array.isArray(b) ? (b[idx] ?? "") : (b && b[key] != null ? b[key] : "");
            const na = Number(va), nb = Number(vb);
            const cmp = (va !== "" && vb !== "" && !isNaN(na) && !isNaN(nb)) ? na - nb : String(va).localeCompare(String(vb));
            return dir === "asc" ? cmp : -cmp;
          });
          this._dgFilteredRows = full;
          if (this.hasAttribute("virtual") && !(Number(this.getAttribute("page-size")) > 0)) {
            this._dgRows = full;
            const w = wrap();
            this._renderDataGridWindow(w ? w.scrollTop : 0);
          } else if (tbody) {
            const page = Number(this.getAttribute("page") || 1);
            const pageSize = Number(this.getAttribute("page-size") || 0);
            let pageRows = full;
            if (pageSize > 0) { const start = (page - 1) * pageSize; pageRows = full.slice(start, start + pageSize); }
            setHTML(tbody, "");
            const selStart = pageSize > 0 ? (page - 1) * pageSize : 0;
            pageRows.forEach((r, li) => {
              const tr = document.createElement("tr");
              tr.dataset.rowKey = this._dgRowKey(r);
              tr.dataset.index = String(selStart + li);
              cols.forEach((c, ci) => {
                const k = typeof c === "string" ? c : (c.key || c.label || "");
                const td = document.createElement("td");
                td.setAttribute("role", "gridcell");
                td.setAttribute("tabindex", "-1");
                const val = Array.isArray(r) ? r[ci] : (r ? r[k] : undefined);
                td.textContent = val != null ? val : "";
                tr.appendChild(td);
              });
              tbody.appendChild(tr);
            });
            this._dgApplySelection(tbody);
          }
          // Update aria-sort on headers.
          if (thead) Array.from(thead.querySelectorAll("th")).forEach((h, i) => {
            h.setAttribute("aria-sort", i === idx ? (dir === "asc" ? "ascending" : "descending") : "none");
          });
          this.dispatchEvent(new CustomEvent("contour:sort", { bubbles: true, composed: true, detail: { column: idx, direction: dir } }));
        }
      });
      this.addEventListener("pointerdown", (e) => {
        if (!this.hasAttribute("resizable")) return;
        const th = e.target && e.target.closest ? e.target.closest("th[data-resizable]") : null;
        if (!th || !this.contains(th) || th.getBoundingClientRect().right - e.clientX > 10) return;
        e.preventDefault();
        const startX = e.clientX;
        const startWidth = th.getBoundingClientRect().width;
        const index = Array.from(th.parentElement.children).indexOf(th);
        let lastWidth = startWidth;
        const move = (event) => {
          lastWidth = Math.max(48, startWidth + event.clientX - startX);
          const table = this.querySelector(".c-data-grid__table");
          if (table) Array.from(table.rows).forEach((row) => { if (row.children[index]) row.children[index].style.inlineSize = lastWidth + "px"; });
        };
        const stop = () => {
          window.removeEventListener("pointermove", move);
          this.dispatchEvent(new CustomEvent("contour:resize", { bubbles: true, composed: true, detail: { column: index, width: lastWidth } }));
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", stop, { once: true });
        onDispose(this, stop);
      });
      // The base class's keyed restore runs before enhance; re-assert the
      // store-driven selection so a restore cannot clobber it (R25-04).
      this._dgApplySelection(this.querySelector(".c-data-grid__table tbody"));
    }
  }
  define("contour-data-grid", ContourDataGrid);

/**
 * Tree Grid: web component wrapper.
 * Attributes: `items`, `expanded`.
 */
class ContourTreeGrid extends ContourBase {
    static get updateMode() { return "keyed"; }
    static get observed() { return ["items", "rows", "expanded", "loading", "error", "empty"]; }
    static get properties() { return { items: { attribute: "items" }, rows: { attribute: "rows" }, expanded: { attribute: "expanded" }, loading: { attribute: "loading" }, error: { attribute: "error" }, empty: { attribute: "empty" } }; }
    _expandedSet() {
      const raw = this.getAttribute("expanded");
      if (!raw) return new Set();
      try { return new Set(JSON.parse(raw)); } catch (e) { return new Set([raw]); }
    }
    render() {
      this.classList.add("c-tree-grid");
      const table = this.ensure(".c-tree-grid__table", () => { const el = document.createElement("table"); el.className = "c-table c-tree-grid__table"; el.setAttribute("role", "treegrid"); return el; });
      table.setAttribute("aria-label", labelText(this, "tree-grid", "Tree grid"));
      const tbody = this.ensure("tbody", () => { const el = document.createElement("tbody"); return el; });
      if (tbody.parentNode !== table) table.appendChild(tbody);
      setHTML(tbody, "");
      if (this.hasAttribute("loading") || this.hasAttribute("error") || this.hasAttribute("empty")) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.style.textAlign = "center";
        td.style.color = "var(--color-text-muted)";
        if (this.hasAttribute("loading")) td.textContent = this.getAttribute("loading") || "Loading…";
        else if (this.hasAttribute("error")) td.textContent = this.getAttribute("error") || "Error";
        else td.textContent = this.getAttribute("empty") || "No data";
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        const items = this.getAttribute("items") || this.getAttribute("rows");
        let parsed = [];
        try { parsed = items ? JSON.parse(items) : []; } catch (e) { parsed = []; }
        if (!Array.isArray(parsed)) parsed = [];
        const expanded = this._expandedSet();
        const rows = [];
        const renderNode = (node, depth, path, posInSet, setSize) => {
          const tr = document.createElement("tr");
          tr.setAttribute("role", "row");
          tr.setAttribute("tabindex", rows.length === 0 ? "0" : "-1");
          tr.setAttribute("aria-level", String(depth + 1));
          tr.setAttribute("aria-posinset", String(posInSet));
          tr.setAttribute("aria-setsize", String(setSize));
          tr.dataset.path = path;
          if (this._tgSelectedPath === path) tr.setAttribute("aria-selected", "true");
          const hasChildren = !!(node && Array.isArray(node.children) && node.children.length);
          if (hasChildren) {
            tr.setAttribute("aria-expanded", expanded.has(path) ? "true" : "false");
          }
          const td = document.createElement("td");
          td.setAttribute("role", "gridcell");
          td.style.setProperty("--tree-depth", String(depth));
          const label = (node && (node.label || node.text || node.name)) || "";
          if (hasChildren) {
            const toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "c-tree-grid__toggle";
            toggle.tabIndex = -1;
            toggle.textContent = expanded.has(path) ? "▾" : "▸";
            toggle.setAttribute("aria-label", (expanded.has(path) ? "Collapse" : "Expand") + " " + label);
            td.appendChild(toggle);
          }
          const span = document.createElement("span");
          span.className = "c-tree-grid__label";
          span.textContent = label;
          td.appendChild(span);
          tr.appendChild(td);
          tbody.appendChild(tr);
          rows.push(tr);
          if (hasChildren && expanded.has(path)) {
            node.children.forEach((c, i) => renderNode(c, depth + 1, path + "." + i, i + 1, node.children.length));
          }
        };
        parsed.forEach((n, i) => renderNode(n, 0, String(i), i + 1, parsed.length));
      }
      // Wrap the table in the same scroller the reflow gate requires, so a
      // tree grid is not a bare .c-table that stretches the page.
      let wrap = this.querySelector(".c-tree-grid__wrap");
      if (!wrap) { wrap = document.createElement("div"); wrap.className = "c-table-wrap c-tree-grid__wrap"; }
      if (table.parentNode !== wrap) wrap.appendChild(table);
      if (wrap.parentNode !== this) this.appendChild(wrap);
    }
    enhance() {
      if (this._wiredTreeGrid) return;
      this._wiredTreeGrid = true;
      const rows = () => Array.from(this.querySelectorAll("tr[role='row']"));
      const focusRow = (target) => {
        if (!target) return;
        rows().forEach((r) => r.setAttribute("tabindex", r === target ? "0" : "-1"));
        try { target.focus(); } catch (err) {}
      };
      this.addEventListener("click", (e) => {
        const toggle = e.target && e.target.closest ? e.target.closest(".c-tree-grid__toggle") : null;
        const tr = e.target && e.target.closest ? e.target.closest("tr[role='row']") : null;
        if (!tr || !this.contains(tr)) return;
        const path = tr.dataset.path;
        focusRow(tr);
        if (toggle) {
          e.preventDefault();
          const expanded = this._expandedSet();
          if (expanded.has(path)) expanded.delete(path); else expanded.add(path);
          this.setAttribute("expanded", JSON.stringify([...expanded]));
          this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { path, expanded: expanded.has(path) } }));
        } else {
          this._tgSelectedPath = path;
          rows().forEach((r) => r.setAttribute("aria-selected", String(r === tr)));
          this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { path } }));
        }
      });
      this.addEventListener("keydown", (e) => {
        const tr = e.target && e.target.closest ? e.target.closest("tr[role='row']") : null;
        if (!tr || !this.contains(tr)) return;
        const all = rows();
        const idx = all.indexOf(tr);
        const path = tr.dataset.path || "";
        const hasChildren = tr.getAttribute("aria-expanded") !== null;
        const expanded = this._expandedSet();
        if (e.key === "ArrowRight") {
          e.preventDefault();
          if (hasChildren && !expanded.has(path)) {
            expanded.add(path);
            this.setAttribute("expanded", JSON.stringify([...expanded]));
            this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { path, expanded: true } }));
          } else if (hasChildren && expanded.has(path) && all[idx + 1]) {
            focusRow(all[idx + 1]);
          }
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (hasChildren && expanded.has(path)) {
            expanded.delete(path);
            this.setAttribute("expanded", JSON.stringify([...expanded]));
            this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { path, expanded: false } }));
          } else if (path.includes(".")) {
            const parentPath = path.slice(0, path.lastIndexOf("."));
            const parent = all.find((r) => r.dataset.path === parentPath);
            if (parent) focusRow(parent);
          }
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          if (all[idx + 1]) focusRow(all[idx + 1]);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          if (all[idx - 1]) focusRow(all[idx - 1]);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const toggle = tr.querySelector(".c-tree-grid__toggle");
          if (e.key === "Enter" && toggle) toggle.click();
          else {
            this._tgSelectedPath = path;
            all.forEach((r) => r.setAttribute("aria-selected", String(r === tr)));
            this.dispatchEvent(new CustomEvent("contour:select", { bubbles: true, composed: true, detail: { path } }));
          }
        }
      });
    }
  }
  define("contour-tree-grid", ContourTreeGrid);

/**
 * Data Quality (R33-46): a compact indicator of a dataset's quality —
 * completeness, freshness and accuracy, each 0–100. Attributes: `label`,
 * `completeness`, `freshness`, `accuracy`. Renders one labelled bar per
 * dimension; a dimension with no value is hidden rather than shown as zero.
 *
 * `variant="checklist"` replaces the bars with pass/warn/fail rows read from a
 * `checks` JSON array (`[{ label, status, detail }]`). The status carries a
 * word as well as a hue, so the result is readable without colour, and `detail`
 * is the row's supporting sentence. This is the list-shaped contract a
 * data-quality panel needs when the question is "what failed", not "how much".
 */
class ContourDataQuality extends ContourBase {
    static get observed() { return ["label", "completeness", "freshness", "accuracy", "variant", "checks", "empty"]; }
    static get properties() { return { label: { attribute: "label" }, completeness: { attribute: "completeness", type: Number }, freshness: { attribute: "freshness", type: Number }, accuracy: { attribute: "accuracy", type: Number }, variant: { attribute: "variant" }, checks: { attribute: "checks" }, empty: { attribute: "empty" } }; }
    render() {
      this.classList.add("c-data-quality");
      if (!this.hasAttribute("role")) this.setAttribute("role", "group");
      const label = this.getAttribute("label");
      if (label) this.setAttribute("aria-label", label); else this.removeAttribute("aria-label");
      const checklist = this.getAttribute("variant") === "checklist";
      this.classList.toggle("c-data-quality--checklist", checklist);
      if (checklist) {
        // The bar rows belong to the percentage form; drop them and any stale
        // list so switching variant never leaves both shapes in one host.
        Array.from(this.querySelectorAll(".c-data-quality__row")).forEach((n) => n.remove());
        const list = this.ensure(".c-data-quality__list", () => {
          const ul = document.createElement("ul"); ul.className = "c-data-quality__list"; ul.setAttribute("role", "list"); return ul;
        });
        setHTML(list, "");
        let checks = [];
        try { const p = JSON.parse(this.getAttribute("checks") || "[]"); if (Array.isArray(p)) checks = p; } catch (e) { warnBadJson(this, "checks", e); }
        if (!checks.length) { list.remove(); renderEmpty(this, "data-quality"); return; }
        checks.forEach((c) => {
          const name = typeof c === "string" ? c : (c.label || c.name || "");
          const raw = (typeof c === "object" && c && c.status) ? String(c.status).toLowerCase() : "pass";
          const status = raw === "warn" || raw === "fail" ? raw : "pass";
          const detail = (typeof c === "object" && c && c.detail) ? String(c.detail) : "";
          const li = document.createElement("li");
          li.className = "c-data-quality__check";
          li.dataset.status = status;
          const badge = document.createElement("span");
          badge.className = "c-data-quality__status c-data-quality__status--" + status;
          badge.textContent = status === "fail" ? "Fail" : status === "warn" ? "Warn" : "Pass";
          const lbl = document.createElement("span");
          lbl.className = "c-data-quality__check-label";
          lbl.textContent = name;
          li.appendChild(badge);
          li.appendChild(lbl);
          if (detail) {
            const d = document.createElement("span");
            d.className = "c-data-quality__detail";
            d.textContent = detail;
            li.appendChild(d);
          }
          list.appendChild(li);
        });
        return;
      }
      const staleList = this.querySelector(".c-data-quality__list");
      if (staleList) staleList.remove();
      for (const [attr, name] of [["completeness", "Completeness"], ["freshness", "Freshness"], ["accuracy", "Accuracy"]]) {
        const row = this.ensure(".c-data-quality__row[data-dim='" + attr + "']", () => {
          const r = document.createElement("div"); r.className = "c-data-quality__row"; r.dataset.dim = attr;
          const l = document.createElement("span"); l.className = "c-data-quality__label"; r.appendChild(l);
          const bar = document.createElement("span"); bar.className = "c-data-quality__bar"; r.appendChild(bar);
          const v = document.createElement("span"); v.className = "c-data-quality__value"; r.appendChild(v);
          return r;
        });
        const raw = this.getAttribute(attr);
        if (raw === null || raw === "") { row.setAttribute("hidden", ""); continue; }
        row.removeAttribute("hidden");
        const pct = Math.max(0, Math.min(100, Number(raw) || 0));
        row.querySelector(".c-data-quality__label").textContent = name;
        row.querySelector(".c-data-quality__bar").style.setProperty("--dq", pct + "%");
        row.querySelector(".c-data-quality__value").textContent = pct + "%";
      }
    }
  }
  define("contour-data-quality", ContourDataQuality);
