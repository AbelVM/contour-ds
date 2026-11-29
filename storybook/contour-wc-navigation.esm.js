export var CONTOUR_VERSION = "1.9.0";
/* CONTOUR Web Components — two light-DOM layers over ds.css blocks; publishes the frozen `window.ContourElements` registry. */
"use strict";

  /** Names registered by this module, in registration order. */
  export const REGISTERED = [];

  /**
   * R31-38: a real scroller is an element whose computed overflow is
   * auto/scroll AND that actually overflows. The re-render layout pass used to
   * read scrollHeight/clientHeight on EVERY element (4,018 layout reads per
   * 500-row density change); the overflow pre-check is a style query (no
   * layout) and short-circuits, so the layout reads happen only on scrollers.
   */
  const isScroller = (el) => {
    if (typeof getComputedStyle !== "function") return false;
    const s = getComputedStyle(el);
    if (s.overflowY !== "auto" && s.overflowY !== "scroll" && s.overflowX !== "auto" && s.overflowX !== "scroll") return false;
    return el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth;
  };

  // Anything a host starts against the document (fetch, timer, observer) registers
  // cleanup here; `disconnectedCallback` runs the list, one disposal per mount.
  const DISPOSERS = new WeakMap();
  /** Register teardown work for the host's current connection. */
  export const onDispose = (host, fn) => {
    let list = DISPOSERS.get(host);
    if (!list) { list = []; DISPOSERS.set(host, list); }
    list.push(fn);
  };
  function contourDebugEnabled() {
    try {
      if (typeof window !== "undefined" && (window.ContourDebug || window.__CONTOUR_DEBUG__)) return true;
    } catch (e) {}
    try {
      if (typeof process !== "undefined" && process.env && process.env.NODE_ENV !== "production" && process.env.CONTOUR_DEBUG) return true;
    } catch (e) {}
    return false;
  }
  const runDisposers = (host) => {
    const list = DISPOSERS.get(host);
    if (!list) return;
    DISPOSERS.delete(host);
    for (const fn of list) {
      try { fn(); }
      catch (e) {
        // One bad cleanup cannot strand the rest. Surface the failure in
        // development/debug mode so a leaking disposer is not invisible.
        if (contourDebugEnabled()) {
          try { console.warn("Contour disposer failed for", host && host.tagName, e); } catch (err) {}
        }
      }
    }
  };

  // Monotonic counter for unique IDs (avoids Math.random() collision risk).
  let _contourIdCounter = 0;
  /** Return a unique, document-safe id with the supplied prefix. */
  export const contourId = (prefix) => prefix + "-" + (++_contourIdCounter).toString(36);

  /** Define a custom element once, while remaining safe in SSR runtimes. */
  export const define = (name, cls) => {
    // No-op when the Custom Elements registry is unavailable (SSR-safe); the tag
    // stays unknown until a browser defines it.
    if (typeof customElements === "undefined" || !customElements || typeof customElements.define !== "function") return;
    if (customElements.get(name)) return;
    // Opt-in lazy hydration (data-hydrate="lazy"): definitions defer until near viewport; REGISTERED names only handed elements.
    if (typeof window !== "undefined" && typeof window.__contourDefineDefer === "function" && window.__contourDefineDefer(name, cls)) return;
    customElements.define(name, cls);
    REGISTERED.push(name);
    // Publish on every registration: raw-fragment imports never load shadow.mjs, so each slice is frozen and current.
    if (typeof window !== "undefined") {
      window.ContourElements = Object.freeze(REGISTERED.slice());
    }
  };

  // One list for both layers — a separate modifier list is how light and shadow
  // drifted apart over "color".
  /** Attribute names that map to component modifier classes. */
  export const MODS = ["variant", "size", "color"];

  // The count — the gate compares emitted names against this object, so no
  // number is written anywhere else; payload keys are the union across sites.
  /**
   * Sentinel type for JSON-typed reflected properties (R24-90). A property
   * declared `type: JSON_TYPE` serialises objects/arrays with JSON.stringify and
   * parses JSON-looking attribute values back on read, so a framework that
   * assigns `el.items = [{label:"Alpha"}]` writes a JSON string instead of
   * "[object Object]".
   */
  const JSON_TYPE = Symbol("JSON");

  /** Frozen event vocabulary with the public detail keys for each event. */
  export const CONTOUR_EVENTS = Object.freeze({
    "contour:activate": { payload: ["files", "label", "row", "value"], composed: true },
    "contour:add": { payload: ["value"], composed: true },
    "contour:activity-clear": { payload: [], composed: true },
    "contour:activity-filter": { payload: ["unread"], composed: true },
    "contour:activity-select": { payload: ["index", "text"], composed: true },
    "contour:rendered": { payload: ["renderCount"], composed: true },
    "contour:cap": { payload: ["series", "total", "shown"], composed: true },
    "contour:action": { payload: ["label"], composed: true },
    "contour:break-change": { payload: ["layer", "value"], composed: true },
    "contour:style-resolved": { payload: ["applied", "classification", "colors", "items", "layer", "n", "palette", "property", "value"], composed: true },
    "contour:advanced-toggle": { payload: ["title"], composed: true },
    "contour:affordance-activate": { payload: ["name"], composed: true },
    "contour:aggregate": { payload: ["aggregate"], composed: true },
    "contour:bearing": { payload: ["direction", "degrees"], composed: true },
    "contour:btn-group-change": { payload: ["index", "label"], composed: true },
    "contour:brush-start": { payload: ["end", "range", "start", "value"], composed: true },
    "contour:brush-end": { payload: ["end", "range", "start", "value"], composed: true },
    "contour:brush": { payload: ["end", "range", "start", "value"], composed: true },
    "contour:change": { payload: ["checked", "color", "direction", "end", "files", "high", "index", "low", "month", "name", "paused", "query", "speed", "start", "unit", "value", "values", "year"], composed: true },
    "contour:collapse": { payload: ["collapsed"], composed: true },
      "contour:cluster-toggle": { payload: ["count", "expanded"], composed: true },
    "contour:clear": { payload: [], composed: true },
    "contour:clear-all": { payload: [], composed: true },
    "contour:close": { payload: ["count", "index", "label", "message", "open", "value"], composed: true },
    "contour:copy": { payload: ["text"], composed: true },
    "contour:apply": { payload: ["name"], composed: true },
    "contour:dash-action": { payload: ["label"], composed: true },
    "contour:diff-activate": { payload: ["kind", "text"], composed: true },
    "contour:dismiss": { payload: ["label"], composed: true },
    "contour:draw-start": { payload: ["mode"], composed: true },
    "contour:drag": { payload: ["delta", "key", "value"], composed: true },
    "contour:do-dont-activate": { payload: ["kind", "text"], composed: true },
    "contour:docs-nav-select": { payload: ["label", "href"], composed: true },
    "contour:dragend": { payload: ["value"], composed: true },
    "contour:dragstart": { payload: ["value"], composed: true },
    "contour:drop": { payload: ["value", "label"], composed: true },
    "contour:empty-action": { payload: ["state"], composed: true },
    "contour:filter": { payload: ["query"], composed: true },
    "contour:filter-change": { payload: ["source", "filter"], composed: true },
     "contour:error": { payload: ["src", "message", "name", "status"], composed: true },
     "contour:export": { payload: ["format"], composed: true },
     "contour:refresh": { payload: [], composed: true },
    "contour:hide": { payload: [], composed: true, deprecated: "use contour:close instead" },
    "contour:hover": { payload: ["row"], composed: true },
    "contour:input": { payload: ["name", "value", "checked"], composed: true },
    "contour:invalid": { payload: ["field", "input", "message"], composed: true, cancelable: true },
    "contour:inspect-action": { payload: ["label", "value"], composed: true },
    "contour:layer-opacity": { payload: ["layerId", "name", "opacity"], composed: true },
    "contour:layer-rename": { payload: ["layerId", "name", "newName"], composed: true },
    "contour:layer-duplicate": { payload: ["layerId", "name"], composed: true },
    "contour:layer-zoom": { payload: ["layerId", "name"], composed: true },
    "contour:zoom": { payload: ["data", "index", "row"], composed: true },
    "contour:layer-projection": { payload: ["layerId", "name", "projection"], composed: true },
    "contour:layer-remove": { payload: ["layerId", "name"], composed: true },
    "contour:layer-reorder": { payload: ["layerIds"], composed: true },
    "contour:layer-toggle": { payload: ["layerId", "name", "visible"], composed: true },
    "contour:layer-visibility": { payload: ["layerId", "name", "visible"], composed: true },
    "contour:legend-toggle": { payload: ["index", "key", "label", "pressed"], composed: true },
    "contour:leave": { payload: [], composed: true },
    "contour:load": { payload: ["src", "count"], composed: true },
    "contour:map-control": { payload: ["control"], composed: true },
    "contour:map-style": { payload: ["style", "name"], composed: true },
    "contour:map-attach": { payload: [], composed: true },
    "contour:map-ready": { payload: [], composed: true },
    "contour:map-detach": { payload: [], composed: true },
    "contour:map-popup-reposition": { payload: ["anchor", "flippedX", "flippedY", "left", "top"], composed: true },
    "contour:map-viewport": { payload: ["crossesAntimeridian", "west", "south", "east", "north", "zoom", "center"], composed: true },
    "contour:mode-change": { payload: ["mode"], composed: true },
    "contour:scope-change": { payload: ["scope"], composed: true },
    "contour:move": { payload: ["direction", "from", "to", "dx", "dy"], composed: true },
    "contour:open": { payload: [], composed: true },
    "contour:page": { payload: ["page"], composed: true },
    "contour:ready": { payload: ["version", "count"], composed: true },
    "contour:read": { payload: ["label"], composed: true },
    "contour:remove": { payload: ["key", "label", "name", "value"], composed: true },
    "contour:reorder": { payload: ["from", "to"], composed: true },
    "contour:range-change": { payload: ["value"], composed: true },
    "contour:resize": { payload: ["column", "delta", "height", "value", "width"], composed: true },
    "contour:retry": { payload: ["src"], composed: true },
    "contour:loop-change": { payload: ["loop"], composed: true },
    "contour:pause": { payload: [], composed: true },
    "contour:play": { payload: [], composed: true },
    "contour:seek": { payload: ["progress", "value"], composed: true },
    "contour:select": { payload: ["area", "col", "expanded", "href", "index", "key", "label", "labels", "level", "path", "range", "result", "row", "rows", "series", "value"], composed: true },
    "contour:search": { payload: ["query"], composed: true },
    "contour:spatial-filter": { payload: ["action", "mode", "operator"], composed: true },
    "contour:split-change": { payload: ["value", "width", "height"], composed: true },
    "contour:speed-change": { payload: ["speed"], composed: true },
    "contour:showcase-activate": { payload: ["title"], composed: true },
    "contour:step-activate": { payload: ["index", "title"], composed: true },
    "contour:step-change": { payload: ["direction", "index", "title"], composed: true },
    "contour:show": { payload: [], composed: true, deprecated: "use contour:open instead" },
    "contour:sort": { payload: ["column", "direction"], composed: true },
    "contour:column-toggle": { payload: ["column", "visible"], composed: true },
    "contour:submit": { payload: ["submitting"], composed: true },
    "contour:stream-state": { payload: ["running"], composed: true },
    "contour:tab-change": { payload: ["index", "label"], composed: true },
    "contour:theme-change": { payload: ["theme"], composed: true },
    "contour:tick": { payload: ["frame"], composed: true },
    "contour:time-change": { payload: ["progress", "value"], composed: true },
    "contour:time-range-change": { payload: ["value"], composed: true },
    "contour:toggle": { payload: ["collapsed", "expanded", "label", "open", "path", "playing"], composed: true },
    "contour:view-enter": { payload: [], composed: true },
    "contour:view-leave": { payload: [], composed: true },
  });

  // DOMParser allowlist (blocklist regexes let `javascript:` variants through); `style` dropped (UI-redress), colour via safeColor.
  const SANITIZE_DROP = new Set(["script", "iframe", "object", "embed", "style", "link", "meta", "base", "form", "input", "button"]);
  const SANITIZE_ANIMATE = new Set(["animate", "animatemotion", "animatetransform", "set", "discard"]);
  const SANITIZE_URL_ATTRS = new Set(["href", "src", "xlink:href", "from", "to", "values", "by", "attributename"]);
  /**
   * Normalise a candidate URL the way the URL parser does before testing its
   * scheme: strip ASCII tab/newline/CR anywhere, strip leading and trailing C0
   * controls and spaces, then percent-decode. `javascript&colon;…` and
   * `java\tscript:…` both collapse to `javascript:` here.
   *
   * @param {string} value raw attribute value
   * @returns {string} the normalised candidate, lowercased
   */
  function normalizeUrlCandidate(value) {
    let v = String(value == null ? "" : value);
    v = v.replace(/[\t\n\r]/g, "");
    // Leading C0 controls and spaces are what `trim()` misses and the URL
    // parser drops; trailing ones are harmless but stripped for symmetry.
    v = v.replace(/^[\u0000-\u0020]+/, "").replace(/[\u0000-\u0020]+$/, "");
    try { v = decodeURIComponent(v); } catch (e) { /* malformed escape: test as-is */ }
    return v.toLowerCase();
  }
  /**
   * Whether a URL attribute value names a scheme the sanitizer refuses.
   *
   * @param {string} value raw attribute value
   * @returns {boolean} true when the value must be removed
   */
  function isUnsafeUrl(value) {
    const v = normalizeUrlCandidate(value);
    // Strip any remaining embedded controls so `java\tscript:` cannot re-form
    // after decoding, then test the scheme prefix.
    const flat = v.replace(/[\u0000-\u001f\u007f]/g, "");
    return flat.startsWith("javascript:") || flat.startsWith("vbscript:") || flat.startsWith("data:text/html") || flat.startsWith("data:image/svg+xml");
  }
  /** Sanitize consumer-provided HTML using a DOM allowlist. */
  export function sanitizeHtml(input) {
    const str = String(input == null ? "" : input);
    // Fail closed when no parser is available (SSR): return input as inert text, never treat "no parser" as trusted markup.
    if (typeof DOMParser === "undefined") {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    const doc = new DOMParser().parseFromString(str, "text/html");
    const walk = (node) => {
      // Snapshot: the loop mutates the child list (removals, template walks).
      const children = Array.from(node.childNodes);
      for (const c of children) {
        if (c.nodeType !== 1) continue;
        const tag = c.tagName.toLowerCase();
        if (SANITIZE_DROP.has(tag)) { c.remove(); continue; }
        // SMIL animation can rewrite a URL-bearing attribute after the walk,
        // so the element goes before its target attribute is ever read.
        if (SANITIZE_ANIMATE.has(tag)) {
          const attrNames = Array.from(c.attributes).map((a) => a.name.toLowerCase());
          const target = String(c.getAttribute("attributename") || "").toLowerCase();
          const carriesUrl = attrNames.some((n) => SANITIZE_URL_ATTRS.has(n));
          if (carriesUrl || SANITIZE_URL_ATTRS.has(target)) { c.remove(); continue; }
        }
        for (const attr of Array.from(c.attributes)) {
          const name = attr.name.toLowerCase();
          if (name.startsWith("on")) { c.removeAttribute(attr.name); continue; }
          if (name === "style") { c.removeAttribute(attr.name); continue; }
          if (name === "srcdoc") { c.removeAttribute(attr.name); continue; }
          if (SANITIZE_URL_ATTRS.has(name) && isUnsafeUrl(attr.value)) { c.removeAttribute(attr.name); }
        }
        // `<template>` keeps its markup in a separate document fragment, so
        // the walk has to descend into `.content` explicitly.
        if (tag === "template") { walk(c.content || c); continue; }
        walk(c);
      }
    };
    walk(doc.body);
    return doc.body.innerHTML;
  }
  /**
   * Validate a CSS colour for use in an inline style.
   *
   * Returns the trimmed value when it is a plain colour (named, hex, or a
   * known colour function) and an empty string otherwise. Anything that could
   * break out of the declaration, load a resource, or run script is rejected,
   * so a consumer-supplied `color` attribute cannot become an injection sink.
   *
   * @param {unknown} value candidate colour
   * @returns {string} the safe colour, or "" when rejected
   */
  export function safeColor(value) {
    const raw = String(value == null ? "" : value).trim();
    if (!raw) return "";
    if (/[;{}<>"'`\\]/.test(raw)) return "";
    if (/url\s*\(/i.test(raw) || /expression\s*\(/i.test(raw)) return "";
    if (/^#[0-9a-f]{3,8}$/i.test(raw)) return raw;
    if (/^(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\(/i.test(raw)) return raw;
    // Token-driven colours are the system's own vocabulary: `var(--color-…)`, `light-dark(…)` and `color-mix(…)` are all le...
    if (/^(var|light-dark|color-mix)\(/i.test(raw)) {
      let depth = 0;
      for (let i = 0; i < raw.length; i++) {
        const ch = raw[i];
        if (ch === "(") depth++;
        else if (ch === ")") { depth--; if (depth < 0) return ""; }
      }
      return depth === 0 ? raw : "";
    }
    if (/^[a-z]+$/i.test(raw)) return raw;
    return "";
  }
  /**
   * Resolve an href candidate to a value that is safe to assign to a sink.
   *
   * Fragments, relative paths and the schemes we can vouch for pass through
   * unchanged; `javascript:`, `data:` and any other scheme collapse to "#".
   * This closes the attribute-to-property path that `sanitizeHtml` does not
   * cover, because assigning `a.href = "javascript:…"` executes on click.
   *
   * @param {unknown} value candidate href
   * @returns {string} the safe href, or "#"
   */
  export function safeHref(value) {
    const raw = String(value == null ? "" : value).trim();
    if (!raw) return "#";
    if (raw.startsWith("#") || raw.startsWith("/") || raw.startsWith("./") || raw.startsWith("../") || raw.startsWith("?")) return raw;
    if (typeof document === "undefined" || !document.baseURI) return "#";
    try {
      const url = new URL(raw, document.baseURI);
      return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) ? raw : "#";
    } catch (e) {
      return "#";
    }
  }
  /**
   * Read a length token from the document root, in pixels.
   *
   * Virtualized components used to hard-code 36/32/28 px row heights, which
   * disagreed with the rendered row and ignored density. The height is now a
   * token (`--data-grid-row-height`, …) and this reads its computed value.
   *
   * @param {string} name custom-property name
   * @param {number} fallback pixels to use when the token is absent or invalid
   * @returns {number} the resolved length in pixels
   */
  export function cssLength(name, fallback) {
    if (typeof getComputedStyle === "undefined" || typeof document === "undefined") return fallback;
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return Number.isFinite(v) && v > 0 ? v : fallback;
  }
  /**
   * Surface a malformed JSON attribute instead of swallowing it.
   *
   * A bare `catch (e) { /* keep existing *\/ }` turns a typo in a component
   * attribute into a silent no-op: the render keeps whatever was there before
   * and the defect is invisible. This warns once, with the component name and
   * the parser message, so the author can find it.
   *
   * @param {Element|null} host the component that owns the attribute
   * @param {string} label the attribute (or a short description)
   * @param {unknown} error the thrown parse error
   */
  export function warnBadJson(host, label, error) {
    if (typeof console === "undefined" || !console.warn) return;
    const name = host && host.tagName ? host.tagName.toLowerCase() : "component";
    const msg = (error && error.message) || String(error);
    console.warn(`[contour] ${name}: malformed ${label || "attribute"} — ${msg}`);
  }
  // contract: an attribute that is not here cannot ask an element to re-render, and an attribute a component WRITES to it...
  /** Shared attribute vocabulary used by components that opt into defaults. */
  export const OBSERVED = [
    "accept", "action", "actions", "active", "after", "allow-duplicate", "allow-remove", "allow-rename", "allow-zoom", "alpha", "anchor", "answer", "area", "article", "attribution", "attribution-mark", "audit", "autoplay", "axis", "axis-x", "axis-y", "brownout", "brownout-level", "before", "body", "brand", "bounds", "breakpoint", "breaks", "brush", "brush-end", "brush-max", "brush-min", "brush-start", "cache-key", "canvas", "center", "clearable", "cols", "columns", "color", "command",
    "cells", "checked", "chrome", "confidence", "coverage", "debounce", "closable", "collapsed", "collapsible", "classification", "continuous", "content", "controls", "copyable", "count", "data", "data-table", "date", "delta",     "description", "glyphs", "graduated", "demo", "density", "desc", "dir", "direction", "disabled", "distance", "dismissible", "divider", "do", "dont", "dot", "ends", "high", "input", "layer", "low", "mode", "modes", "n", "opacity", "palette", "polarity", "precision", "range", "single",
    "empty", "exclusive", "fallback", "filename", "format", "heading", "help", "hint", "href", "icon", "illustration", "instrument", "interval", "items", "key", "layers", "level", "markers", "range-end", "range-start",
    "label", "labels", "latitude", "lazy", "lede", "legend", "left-label", "right-label", "line", "limit", "link", "links", "live", "loading", "locale", "loop", "max", "media", "message", "method", "methodology", "menu", "min", "multiple", "name", "needle", "next", "no", "no-cache", "no-data-message", "nodes", "note", "norm", "normalize",
    "options", "orientation", "page-size", "pages", "pause", "paused", "pausable", "persist", "placeholder", "playing", "point", "points", "prev", "presets", "prompt", "question", "recent", "required",
    "quote", "ramp", "refresh", "removable", "resolution", "reverse", "rings", "retry", "results", "rows", "scale", "selectable", "segments", "show-header", "sparkline", "threshold", "thresholds", "selected", "separator", "series", "shortcut", "side", "size", "skeleton", "sort", "sort-dir", "status", "step", "submit", "submitting", "timeout", "trigger", "virtual", "sticky", "cluster-count", "cluster-expanded", "time", "resizable",
    "state", "steps", "style", "subtitle", "summary", "src", "source", "table", "tabs", "tag", "text", "ticks",     "title", "type", "unread-only", "unit", "updated", "row-height",
    "variant", "values", "viewport", "warning", "yes", "zoom", "zoomable",
    "caption", "current-time", "is-playing", "loop-label",     "no-data-color", "no-data-label", "property", "show-loop", "show-thumb", "show-thumb-caption", "speeds", "item-height", "pause-label", "play-label", "speed-label", "time-label", "shimmer",
    "search",
    "numbered",
    "bucket-count", "limit-values",
    "autocomplete", "levels", "submit-label",
    "fields", "gap",
    "flush", "head", "preview", "tags", "url",
    "custom-error",
  ];

  /** Resolve an authored heading level while keeping the fallback valid. */
  export function headingTag(host, fallback = "h3") {
    const v = host && host.getAttribute ? host.getAttribute("heading") : null;
    return /^h[1-6]$/.test(v || "") ? v : fallback;
  }

  /**
   * Read a boolean attribute the way an author means it.
   *
   * `hasAttribute()` answers "is it there", not "is it on": a consumer who
   * writes `closable="false"` or `sparkline="0"` from a template still has the
   * attribute, so a presence test renders the close button / the sparkline they
   * explicitly switched off (F-RO19, F-RO20, F-FC11). The HTML boolean
   * convention is presence-only, but these attributes are commonly rendered by
   * frameworks that stringify `false`, so the explicit negative values win.
   *
   * A bare attribute (`closable`) is present with an empty value and is ON —
   * that is the HTML boolean convention, and treating `""` as off broke every
   * plain `closable` in the guide.
   */
  export function flagOn(host, name) {
    if (!host || !host.getAttribute) return false;
    const raw = host.getAttribute(name);
    if (raw === null) return false;
    const v = raw.trim().toLowerCase();
    return v !== "0" && v !== "false" && v !== "no" && v !== "off" && v !== "null" && v !== "undefined";
  }

  /**
   * R24-91: Resolve a boolean value the way an author means it, for the
   * property-setter path. `el.disabled = "false"` must turn the feature OFF
   * (string negatives route through the same vocabulary as flagOn), while
   * `el.disabled = true` turns it ON. The attribute path keeps HTML presence
   * semantics (`disabled="false"` stays ON) — that's a deliberate judgment call
   * (R24-83), not a bug.
   */
  export function flagOnValue(v) {
    if (v === null || v === undefined || v === false) return false;
    if (typeof v === "string") {
      const s = v.trim().toLowerCase();
      return s !== "0" && s !== "false" && s !== "no" && s !== "off" && s !== "null" && s !== "undefined";
    }
    return Boolean(v);
  }

  /** R31-148: the default shape for a status variant, so a state never rides
   * on hue alone. `icon="none"` is the explicit opt-out at each call site. */
  export function statusIcon(variant) {
    switch (String(variant || "").toLowerCase()) {
      case "success": return "i-check-circle";
      case "warning": return "i-alert";
      case "danger":
      case "error": return "i-x";
      case "info":
      case "note":
      case "tip":
      case "accent": return "i-info";
      default: return "";
    }
  }

  /**
   * R24-93: Emit an overlay visibility event. `contour:open`/`contour:close`
   * are the canonical pair; `contour:show`/`contour:hide` are deprecated
   * aliases emitted alongside for one minor release with a console warning
   * (per the repo's deprecation policy). `contour:toggle` is kept for
   * non-visibility transitions (tree expansion, accordion, sidebar collapse)
   * and is not aliased here.
   *
   * Consumers listening to `show`/`hide` will still receive their event during
   * the deprecation window, but each emission logs a warning directing them to
   * migrate to `open`/`close`. The aliases are removed in v2.0.
   */
  export function wcEmitOverlay(host, type, detail) {
    if (!host || !host.dispatchEvent) return;
    const isOpen = type === "contour:open";
    const isClose = type === "contour:close";
    if (!isOpen && !isClose) {
      host.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
      return;
    }
    // Canonical event first.
    host.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
    // Deprecated alias with a one-minor deprecation warning.
    const alias = isOpen ? "contour:show" : "contour:hide";
    console.warn(
      `[Contour] ${alias} is deprecated, use ${type} instead. ` +
      `Will be removed in v2.0. (host: ${host.tagName || host.constructor.name})`
    );
    host.dispatchEvent(new CustomEvent(alias, { detail, bubbles: true, composed: true }));
  }

  /**
   * Resolve a localised label for a host (R18-63). A consumer supplies a
   * `labels` JSON attribute (e.g. `labels='{"clear":"Effacer"}'`); it is merged
   * over the English `fallback`, so a partial object localises only the keys it
   * names. A malformed attribute is ignored rather than thrown — a bad label
   * must not take the widget down. Returns `fallback` when no override exists.
   */
  export function labelText(host, key, fallback) {
    const def = fallback !== undefined ? fallback : key;
    const raw = host && host.getAttribute ? host.getAttribute("labels") : null;
    if (!raw) return def;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && typeof parsed[key] === "string" && parsed[key]) return parsed[key];
    } catch (e) { /* a malformed labels attribute is ignored, not fatal */ }
    return def;
  }

  /**
   * R31-147: the one way to write a sprite icon. Every icon-only control used
   * to inline the same `<svg><use href="#i-…">` string; a helper keeps the
   * shape (and the aria-hidden) in one place, so a new glyph cannot forget it.
   *
   * @param {string} id symbol id, e.g. "i-check"
   * @returns {string} svg markup
   */
  export function iconMarkup(id) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + id + '" /></svg>';
  }

  /**
   * Write localised copy onto a node without stealing an author's words (R18-63).
   *
   * `labelText()` resolves the string; this decides whether the node may take it.
   * A node the component generated on an earlier render carries
   * `data-contour-label`, so a `labels` change reaches it. A node the AUTHOR
   * wrote — a `.c-saved-view__apply` button with its own text, a
   * `.c-spatial-filter__clear-all` — has no such mark and keeps its words,
   * because a default must never overwrite copy a consumer chose.
   *
   * This exists because the rule is not obvious and the failure is silent: an
   * unconditional `node.textContent = labelText(...)` looks like the fix and is a
   * regression for every consumer who supplied their own button.
   */
  export function applyLabel(node, host, key, fallback) {
    if (!node) return;
    if (node.dataset && node.dataset.contourLabel === "true") {
      node.textContent = labelText(host, key, fallback);
    } else if (!node.textContent) {
      node.textContent = labelText(host, key, fallback);
      if (node.dataset) node.dataset.contourLabel = "true";
    }
  }

  /**
   * Base class for all Contour web components.
   *
   * Lifecycle: the first `connectedCallback` snapshots the author's nodes and
   * class attribute, then calls `render()`. On attribute change, the snapshot
   * is restored and `render()` runs again, so subclasses stay reactive.
   *
   * All components use light DOM so that `ds.css` styles apply directly.
   */
  // Base class: the lifecycle belongs here, the markup belongs to the subclass. A render body is written to run more than...
  const _ContourBaseParent = (typeof HTMLElement !== "undefined") ? HTMLElement : Object;
  // R31-39: constructors whose property accessors are already installed.
  const INSTALLED_PROPS = new WeakSet();
  export class ContourBase extends _ContourBaseParent {
    static formAssociated = false;
    constructor() {
      super();
      if (this.constructor.formAssociated && typeof this.attachInternals === "function") {
        this._internals = this.attachInternals();
      }
    }
    // Per-component observed attributes. Subclasses override `static get observed()` with only the attributes they read; th...
    static get observed() {
      return OBSERVED;
    }
  /**
   * The attribute list the platform is told about.
   *
   * `labels` is appended here rather than left to each subclass's `observed`,
   * because the reader is a SHARED helper: `labelText()` below resolves copy for
   * whichever component asks, so a per-class list has to remember it once per
   * class or a `labels` change silently does nothing on every host that forgot.
   * That is exactly how it stood — one component listed it and eleven did not.
   * A component that writes `labels` to itself would recurse, and none does.
   */
  static get observedAttributes() {
    const list = this.observed;
    return list.includes("labels") ? list : [...list, "labels"];
  }

    // Subclasses override to declare reflected properties: static get properties() { return { value: { attribute: "value", ...
    static get properties() {
      return {};
    }

    // Update policy : "scaffold" components may rebuild their generated DOM on attribute change (the default lifecycle). Hi...
    static get updateMode() {
      return "scaffold";
    }

    // Brownout helpers : components read their degraded level from the `brownout` / `brownout-level` attribute and shed non...
    brownoutLevel() {
      const raw = this.getAttribute("brownout-level") || this.getAttribute("brownout") || "0";
      const n = parseInt(raw, 10);
      return Number.isFinite(n) ? n : 0;
    }
    shed(kind, threshold) {
      return this.brownoutLevel() >= (threshold || 1);
    }
    // Read-only and diagnostic: it exists so a page can show that `batch()` did what it claims instead of asking the reader...
    get renderCount() {
      return this._contourRenderCount || 0;
    }

    /**
     * Resolves one microtask after the last render has settled (render →
     * enhance → restore for a re-render, render → enhance for a first paint).
     * Read it when a caller needs the measured result of an attribute change —
     * a box that has been laid out, a control that exists — instead of waiting
     * on a timer. Also announced as `contour:rendered`; a caller may listen for
     * the event when it holds the element before it is connected.
     */
    get updateComplete() {
      return this._renderTicket || Promise.resolve(this);
    }

    // R31-93: a re-render is synchronous, but its *effects* are not observable
    // from outside, so consumers reached for `setTimeout(50)`. One microtask
    // after the render settles, the promise resolves and the event fires with
    // the render count that produced it.
    _announceRendered() {
      // The count is read now: two renders in one task each announce, and the
      // later one would otherwise relabel the earlier event with its own count.
      const renderCount = this.renderCount;
      this._renderTicket = new Promise((resolve) => {
        queueMicrotask(() => {
          this._renderTicket = null;
          resolve(this);
          if (!this.isConnected) return;
          this.dispatchEvent(new CustomEvent("contour:rendered", {
            bubbles: true,
            composed: true,
            detail: { renderCount },
          }));
        });
      });
    }

    _countRender() {
      this._contourRenderCount = (this._contourRenderCount || 0) + 1;
    }

    // Install accessors once per class, so `el.value = 42` writes the attribute
    // and triggers the normal re-render path instead of being a silent no-op.
    // R31-39: track installed constructors in a module-level WeakSet, not a
    // static flag read through the prototype chain. A subclass that installs
    // after its parent saw the inherited `true` and skipped its own property
    // declarations, so a child-only property was missing on pages that
    // instantiated the parent first.
    _installProperties() {
      const ctor = this.constructor;
      if (INSTALLED_PROPS.has(ctor)) return;
      INSTALLED_PROPS.add(ctor);
      const props = ctor.properties || {};
      const declared = new Set();
      // R24-90: JSON-typed property support. When a framework sets `el.items = [{label:"Alpha"}]`, the setter must write a JS...
      const serialize = (v) => (typeof v === "object" && v !== null) ? JSON.stringify(v) : String(v);
      const deserialize = (raw) => {
        if (raw === null) return null;
        const t = raw.trim();
        if (t.startsWith("[") || t.startsWith("{")) {
          try { return JSON.parse(t); } catch { /* not JSON, return raw */ }
        }
        return raw;
      };
      for (const [name, spec] of Object.entries(props)) {
        const attr = (spec && spec.attribute) || name;
        declared.add(attr);
        const type = (spec && spec.type) || String;
        Object.defineProperty(ctor.prototype, name, {
          get() {
            const raw = this.getAttribute(attr);
            // R31-37: a boolean property must agree with what render() draws.
            // The render path reads flags through flagOn()/flagOnValue(), which
            // treat "false"/"0"/"off" as OFF; returning `raw !== null` here made
            // `el.closable` true for `closable="false"` while the close button
            // was absent. Presence with a false-y string is off.
            if (type === Boolean) return flagOnValue(raw);
            if (raw === null) return spec && spec.default !== undefined ? spec.default : null;
            if (type === Number) { const n = Number(raw); return Number.isNaN(n) ? null : n; }
            if (type === JSON_TYPE) return deserialize(raw);
            return raw;
          },
          set(v) {
            if (v === null || v === undefined || v === false) this.removeAttribute(attr);
            else if (type === Boolean) {
              // R24-91: route string negatives ("false", "0", "no", "off", …) through the flagOn vocabulary so el.disabled = "false" ...
              if (!flagOnValue(v)) this.removeAttribute(attr);
              else this.setAttribute(attr, "");
            }
            else this.setAttribute(attr, serialize(v));
          },
          configurable: true,
        });
      }
      // Default reflection : every observed attribute a component reads but does not declare in properties() still gets an ac...
      const observed = ctor.observedAttributes;
      for (const attr of observed) {
        if (declared.has(attr)) continue;
        const prop = attr.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        if (!/^[a-zA-Z_$][\w$]*$/.test(prop)) continue;
        if (prop in ctor.prototype) continue; // an inherited accessor already exists
        const isBool = attr === "disabled" || attr === "checked" || attr === "required" || attr === "readonly" || attr === "multiple" || attr === "selected" || attr === "open" || attr === "hidden";
        Object.defineProperty(ctor.prototype, prop, {
          get() {
            const raw = this.getAttribute(attr);
            // R31-37: same as the declared-property getter — a reflected boolean
            // agrees with the rendered state, not with raw presence.
            if (isBool) return flagOnValue(raw);
            return deserialize(raw);
          },
          set(v) {
            if (v === null || v === undefined || v === false) this.removeAttribute(attr);
            else if (isBool) {
              // R24-91: route string negatives through the flagOn vocabulary.
              if (!flagOnValue(v)) this.removeAttribute(attr);
              else this.setAttribute(attr, "");
            }
            else this.setAttribute(attr, serialize(v));
          },
          configurable: true,
        });
      }
    }

    connectedCallback() {
      if (this._contourAuthored) {
        // R24-01 / R28-09: reconnected, not re-specified. Reset _wired* flags and re-run enhance() so disposables (document/win...
        this._wireFormData();
        for (const key of Object.keys(this)) {
          if (key.startsWith("_wired") && key !== "_wiredFormData") {
            this[key] = false;
          }
        }
        // R24-01 residue (INF-5/6): re-render on reconnect, not just re-enhance. disconnectedCallback cleared _remoteStatus/_re...
        this.attributeChangedCallback("__contour_reconnect__", null, "");
        return;
      }
      this._installProperties();
       this._contourAuthored = {
         nodes: Array.from(this.childNodes),
         cls: this.getAttribute("class"),
       };
       // R31-02: the base owns only the classes IT generates, never the whole
       // `class` attribute. A framework's state class, `hidden`, a Tailwind
       // utility or any app-owned modifier added after mount must survive a
       // re-render; the old code restored a frozen snapshot and deleted them.
       this._contourOwnedClasses = new Set();
       // R24-02: mark authored nodes so the refresh can find them inside generated wrappers. A component that moves authored c...
       for (const n of this._contourAuthored.nodes) {
         if (n.nodeType === 1) n.setAttribute("data-contour-authored", "");
       }
          const before = Array.from(this.childNodes);
          this._contourRenderGen = (this._contourRenderGen || 0) + 1;
          this._ensureCache = new Map();
          this._ensureCacheGen = this._contourRenderGen;
          this._countRender();
          const _preRenderClasses = new Set(Array.from(this.classList));
          try { this.render(); }
          catch (e) { console.error("Contour render error:", e); this.textContent = labelText(this, "render-error", "Component failed to render."); }
         this._contourGenerated = Array.from(this.childNodes).filter((n) => !before.includes(n));
         // R31-02: the classes render() just added are the ones this component
         // owns; remember them so the next render removes only those.
         this._contourOwnedClasses = new Set(Array.from(this.classList).filter((c) => !_preRenderClasses.has(c)));
         this._applyDensity();
         this._runEnhance();
         this._detachInnerFormControls();
         this._wireFormData();
         this._wireValueTracking();
         this._announceRendered();
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue) return;
      // Fires before connectedCallback during an upgrade: nothing to reset to
      // yet, and connectedCallback will render with the final attributes.
      if (!this.isConnected || !this._contourAuthored) return;
      // Opt-in batching: when inside batch(), attribute changes are coalesced into a single render that fires when the batch ...
      if (this._batchDepth > 0) {
        this._batchDirty = true;
        return;
      }
      // Re-entrant change (an attribute set while a render is in flight): do not drop it, defer a single re-render to the nex...
      if (this._contourRendering) {
        if (!this._pendingRerender) {
          this._pendingRerender = true;
          queueMicrotask(() => {
            this._pendingRerender = false;
            if (!this.isConnected || !this._contourAuthored) return;
            // Re-run with a sentinel old value so the equality guard does not
            // short-circuit; the render reads current attribute values.
            this.attributeChangedCallback("__rerender__", null, "");
          });
        }
        return;
      }
       if (name === "checked") this._checkedAttrChanged = true;
        this._contourRendering = true;
       try {
         // Preserve form control values across a re-render: generated inputs are dropped and rebuilt, so without this a host att...
         const savedControls = Array.from(this.querySelectorAll("input, textarea, select"));
         const savedValues = savedControls.map((el) => ({
           key: el.name || el.id || null,
           preserveKey: el.getAttribute("data-contour-preserve-key") || null,
           value: el.value,
           checked: el.checked,
           type: el.type,
           // User-dirty tracking (R20 T-02): a control the user edited keeps its value until the host's `value` attribute changes....
           dirty: !!el._contourUserDirty,
           attrAtDirty: el._contourAttrAtDirty,
           selected: el.tagName === "SELECT" && el.multiple ? Array.from(el.selectedOptions).map((o) => o.value) : null,
         }));
         // Preserve focus, scroll position and <details> open state across the rebuild, so a host attribute change does not yank...
          const hadFocus = this.contains(document.activeElement) ? document.activeElement : null;
          // Capture a recovery key for unkeyed active elements: an id is the strongest key, then a `data-contour-preserve-key`, t...
          const _focusableSelector = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";
          const _focusablesBefore = Array.from(this.querySelectorAll(_focusableSelector));
          const hadFocusIndex = hadFocus ? _focusablesBefore.indexOf(hadFocus) : -1;
          const hadFocusKey = hadFocus ? (hadFocus.id || null) : null;
          const hadFocusPreserveKey = hadFocus ? (hadFocus.getAttribute("data-contour-preserve-key") || null) : null;
          const hadFocusName = hadFocus ? (hadFocus.getAttribute("name") || null) : null;
         const savedScrolls = Array.from(this.querySelectorAll("*")).filter(isScroller).map((el) => ({ el, id: el.id || null, preserveKey: el.getAttribute("data-contour-preserve-key") || null, top: el.scrollTop, left: el.scrollLeft }));
         const savedDetails = Array.from(this.querySelectorAll("details")).map((d) => ({ id: d.id || null, preserveKey: d.getAttribute("data-contour-preserve-key") || null, open: d.open }));
         // Unwrap authored content from generated wrappers before dropping them, so an attribute re-render cannot destroy author...
         for (const g of (this._contourGenerated || [])) {
           if (!g || g.parentNode !== this) continue;
           let wrapper = null;
            if (g.classList && (g.classList.contains("c-panel__body") || g.classList.contains("c-dialog__body") || g.classList.contains("c-popover__body") || g.classList.contains("c-map-popup__body") || g.classList.contains("c-hover-card__body") || g.classList.contains("c-drawer__body") || g.classList.contains("c-sheet__body") || g.classList.contains("c-alert__body"))) wrapper = g;
           else if (g.tagName === "PRE") wrapper = g.querySelector("code") || g;
           if (wrapper) {
             while (wrapper.firstChild) this.insertBefore(wrapper.firstChild, g);
           }
         }
         // Drop generated nodes from the previous render. Drop generated nodes from the previous render — except the ones the co...
        const persistent = this._contourPersistent;
        const isPersistent = (n) => !!(persistent && persistent.size && persistent.has(n));
        // R24-02: before dropping a generated wrapper, extract any authored children it holds back to the host. A component tha...
        const authoredSet = new Set(this._contourAuthored.nodes || []);
        for (const g of (this._contourGenerated || [])) {
          if (isPersistent(g)) continue;
          // Extract authored children before dropping the wrapper.
          for (const child of Array.from(g.childNodes)) {
            if (authoredSet.has(child)) {
              g.parentNode.insertBefore(child, g);
            }
          }
          if (g.parentNode === this) this.removeChild(g);
        }
        // Refresh the authored snapshot so content added after connect survives. Persistent nodes are generated, not authored: ...
        const generated = new Set(this._contourGenerated || []);
        const authoredNow = Array.from(this.childNodes).filter((n) => !generated.has(n) && !isPersistent(n));
        // Find authored nodes inside generated wrappers.
        for (const g of (this._contourGenerated || [])) {
          if (isPersistent(g)) continue;
          const marked = g.querySelectorAll ? g.querySelectorAll("[data-contour-authored]") : [];
          for (const m of marked) {
            if (!authoredNow.includes(m)) authoredNow.push(m);
          }
        }
        this._contourAuthored.nodes = authoredNow;
        // Clear and restore authored nodes. Persistent nodes stay connected: they are lifted to the end of the child list and t...
        const kept = Array.from(this.childNodes).filter(isPersistent);
        for (const node of kept) this.appendChild(node); // move to end, no detach
        while (this.firstChild && !isPersistent(this.firstChild)) this.removeChild(this.firstChild);
        for (const node of this._contourAuthored.nodes) this.insertBefore(node, this.firstChild && isPersistent(this.firstChild) ? this.firstChild : null);
        for (const node of kept) this.appendChild(node); // re-assert order after authored inserts
         // R31-02: remove only the classes the previous render generated, then
         // let render() re-add them. Authored and app-added classes are left
         // untouched, so a consumer's own classList edits survive every render.
         for (const c of this._contourOwnedClasses) this.classList.remove(c);
         const _preRenderClasses = new Set(Array.from(this.classList));
         const before = Array.from(this.childNodes);
         this._contourRenderGen = (this._contourRenderGen || 0) + 1;
         this._ensureCache = new Map();
         this._ensureCacheGen = this._contourRenderGen;
         this._countRender();
         try { this.render(); }
         catch (e) { console.error("Contour render error:", e); this.textContent = labelText(this, "render-error", "Component failed to render."); }
        this._contourGenerated = Array.from(this.childNodes).filter((n) => !before.includes(n));
        // R31-02: remember the classes this render added, so the next pass
        // removes only those and never a consumer's own class.
        this._contourOwnedClasses = new Set(Array.from(this.classList).filter((c) => !_preRenderClasses.has(c)));
        this._applyDensity();
        // Restore preserved form control values. A re-render that adds or removes a control must not wipe the rest: keyed contr...
        const newControls = Array.from(this.querySelectorAll("input, textarea, select"));
        const keyed = savedValues.filter((sv) => sv.key || sv.preserveKey);
        const unkeyed = savedValues.filter((sv) => !sv.key && !sv.preserveKey);
        const used = new Set();
        for (const el of newControls) {
          const key = el.name || el.id || el.getAttribute("data-contour-preserve-key") || null;
          if (!key) continue;
          const match = keyed.find((sv) => (sv.key === key || sv.preserveKey === key) && !used.has(sv));
          if (!match) continue;
          used.add(match);
          if (!this._contourResetting) this._restoreControlValue(el, match);
           if ((el.type === "checkbox" || el.type === "radio") && typeof match.checked === "boolean" && !this._checkedAttrChanged && !this._contourResetting) {
             el.checked = match.checked;
           }
        }
        // Restore unkeyed controls by type-aware index matching: group saved unkeyed controls by type, then match new unkeyed c...
        const savedByType = new Map();
        for (const sv of unkeyed) {
          const group = savedByType.get(sv.type) || [];
          group.push(sv);
          savedByType.set(sv.type, group);
        }
        const usedByType = new Map();
        for (const el of newControls) {
          if (el.name || el.id) continue;
          const type = el.type;
          const group = savedByType.get(type) || [];
          const used = usedByType.get(type) || 0;
          if (used >= group.length) continue;
          const saved = group[used];
          usedByType.set(type, used + 1);
          if (!this._contourResetting) this._restoreControlValue(el, saved);
           if ((el.type === "checkbox" || el.type === "radio") && typeof saved.checked === "boolean" && !this._checkedAttrChanged && !this._contourResetting) {
            el.checked = saved.checked;
          }
        }
        // Restore <details> open state. A disclosure carries an `id` when it is stable across renders (a faq item, a doc sectio...
        const newDetails = Array.from(this.querySelectorAll("details"));
        const keyedDetails = savedDetails.filter((sd) => sd.id || sd.preserveKey);
        const usedIds = new Set();
        for (const d of newDetails) {
          const id = d.id || null;
          const preserveKey = d.getAttribute("data-contour-preserve-key") || null;
          if (!id && !preserveKey) continue;
          const match = keyedDetails.find((sd) => (sd.id === id || sd.preserveKey === preserveKey) && !usedIds.has(sd.id || sd.preserveKey));
          if (!match) continue;
          usedIds.add(match.id || match.preserveKey);
          d.open = match.open;
        }
        let di = 0;
        const plainSaved = savedDetails.filter((sd) => !sd.id);
        for (const d of newDetails) {
          if (d.id) continue;
          const sd = plainSaved[di];
          di += 1;
          if (!sd) break;
          d.open = sd.open;
        }
        // Restore scroll positions. A scroller that carries an `id` is matched by id so inserting another scroller above it doe...
        const newScrolls = Array.from(this.querySelectorAll("*")).filter(isScroller);
        const keyedScrolls = savedScrolls.filter((s) => s.id || s.preserveKey);
        const usedScrolls = new Set();
        for (const el of newScrolls) {
          const id = el.id || null;
          const preserveKey = el.getAttribute("data-contour-preserve-key") || null;
          if (!id && !preserveKey) continue;
          const match = keyedScrolls.find((s) => (s.id === id || s.preserveKey === preserveKey) && !usedScrolls.has(s.el));
          if (!match) continue;
          usedScrolls.add(match.el);
          el.scrollTop = match.top;
          el.scrollLeft = match.left;
        }
        let si = 0;
        const plainScrolls = savedScrolls.filter((s) => !s.id && !s.preserveKey);
        for (const el of newScrolls) {
          if (el.id) continue;
          const s = plainScrolls[si];
          si += 1;
          if (!s) break;
          el.scrollTop = s.top;
          el.scrollLeft = s.left;
        }
        // A persistent node kept its identity but not necessarily its offset: the rebuild clears its subtree, and the browser c...
        for (const s of savedScrolls) {
          if (!s.el || !s.el.isConnected) continue;
          // _contourPersistent only exists once keepNode() has been called; a host with scrollable descendants but no persistent ...
          if (!persistent || !persistent.has(s.el)) continue;
          if (s.el.scrollTop === s.top && s.el.scrollLeft === s.left) continue;
          s.el.scrollTop = s.top;
          s.el.scrollLeft = s.left;
        }
         // Restore focus if it was inside the host. Keyed elements (id) are matched first; unkeyed ones fall back to a `name` at...
         if (hadFocus) {
            let target = null;
            if (hadFocusKey) {
              try { target = this.querySelector("#" + CSS.escape(hadFocusKey)); } catch (e) { target = null; }
            }
            if (!target && hadFocusPreserveKey) {
              try { target = this.querySelector('[data-contour-preserve-key="' + CSS.escape(hadFocusPreserveKey) + '"]'); } catch (e) { target = null; }
            }
            if (!target && hadFocusName) {
              try { target = this.querySelector('[name="' + CSS.escape(hadFocusName) + '"]'); } catch (e) { target = null; }
            }
            if (!target && hadFocusIndex >= 0) {
              const after = Array.from(this.querySelectorAll(_focusableSelector));
              if (after.length) {
                target = after[Math.min(hadFocusIndex, after.length - 1)];
              }
            }
           if (target && typeof target.focus === "function") {
             try { target.focus(); } catch (e) {}
           } else if (document.contains(hadFocus)) {
             try { hadFocus.focus(); } catch (e) {}
           } else {
             const first = this.querySelector(_focusableSelector);
             if (first) try { first.focus(); } catch (e) {}
             else try { this.focus(); } catch (e) {}
           }
         }
         this._runEnhance();
         this._detachInnerFormControls();
         this._checkedAttrChanged = false;
         this._contourResetting = false;
       } finally {
        this._contourRendering = false;
      }
      this._announceRendered();
    }

    disconnectedCallback() {
      this._pendingRerender = false;
      this._ensureCache = null;
      this._batchDepth = 0;
      this._batchDirty = false;
      // Form listeners were removed by runDisposers below; clear the guard so
      // a reconnected host re-attaches them (connectedCallback re-wires).
      this._wiredFormData = false;
      // R24-98: clear remote-load state so a reconnect re-fetches. A host detached mid-fetch has _remoteStatus="loading" and ...
      this._remoteStatus = null;
      this._remoteSrc = null;
      runDisposers(this);
      // R28-09 : drop the host listeners enhance() added this mount. They live on the host element and would otherwise surviv...
      const hostListeners = this._contourHostListeners;
      if (hostListeners) {
        for (const { type, listener, options } of hostListeners) {
          try { this.removeEventListener(type, listener, options); } catch (e) { /* already gone */ }
        }
        this._contourHostListeners = null;
      }
      // Override in subclasses that attach event listeners or timers.
    }

    adoptedCallback() {
      // Re-apply parts and the density mirror when the node is moved to a new
      // document.
      if (this._contourAuthored) { this._applyDensity(); }
    }

    // Default no-op: subclasses with behaviour override this.
    enhance() {}

    // R28-09 : a host listener added by enhance() lives on the host element, which a disconnect does not destroy, so it sur...
    addEventListener(type, listener, options) {
      // Behaviour listeners (behaviours.mjs wcTrack) carry _contourBehaviour: their claim persists across a light reconnect, ...
      if (this._contourHostWiring && listener && !listener._contourBehaviour) {
        let list = this._contourHostListeners;
        if (!list) { list = []; this._contourHostListeners = list; }
        list.push({ type, listener, options });
      }
      return super.addEventListener(type, listener, options);
    }
    _runEnhance() {
      this._contourHostWiring = true;
      try { this.enhance(); }
      finally { this._contourHostWiring = false; }
    }

    // Form lifecycle (form-associated components only). The platform calls these on <form>.reset(), on disable by a fieldse...
    _syncFormValue() {
      if (!this._internals) return;
      // A boolean group (a contour-radio-list) submits the *checked* item's
      // value, so prefer the checked control over the first one found.
      const ctl = this.querySelector("input:checked, textarea, select") || this.querySelector("input, textarea, select");
      if (!ctl) return;
      const boolean = ctl.type === "checkbox" || ctl.type === "radio";
      const value = boolean ? (ctl.checked ? (ctl.value || "on") : null) : ctl.value;
      this._internals.setFormValue(value);
      this._syncValidity(this.hasAttribute("required") && !value);
    }

    // The single validity writer . Every form class used to repeat the required-check + setValidity pair; the copies in for...
    // R31-61: mirror the inner control's NATIVE validity onto the host, not only
    // `required`. A `contour-input type="email" value="not-an-email"` must make
    // the host and its form invalid (typeMismatch), and number/pattern/min/max
    // must do the same. `valueMissing` is the authored-required fallback for
    // groups that have no single inner control to read.
    _syncValidity(valueMissing) {
      if (!this._internals) return;
      const flags = valueMissing ? { valueMissing: true } : {};
      let msg = valueMissing ? "This field is required." : "";
      const ctl = this.querySelector("input, textarea, select");
      const v = ctl && ctl.validity;
      if (v) {
        if (v.valueMissing) { flags.valueMissing = true; msg = msg || "This field is required."; }
        if (v.typeMismatch) { flags.typeMismatch = true; msg = msg || "Please enter a valid value."; }
        if (v.patternMismatch) { flags.patternMismatch = true; msg = msg || "Please match the requested format."; }
        if (v.rangeUnderflow) { flags.rangeUnderflow = true; msg = msg || "Value is too low."; }
        if (v.rangeOverflow) { flags.rangeOverflow = true; msg = msg || "Value is too high."; }
        if (v.tooLong) { flags.tooLong = true; msg = msg || "Value is too long."; }
        if (v.tooShort) { flags.tooShort = true; msg = msg || "Value is too short."; }
        if (v.badInput) { flags.badInput = true; msg = msg || "Invalid input."; }
      }
      this._internals.setValidity(flags, msg);
      this._setCustomState("data-invalid", Object.keys(flags).length > 0);
    }

    // Custom-state mirror . `ElementInternals.states` exposes a host's own boolean to CSS as `:state(name)` — a consumer wr...
    _setCustomState(name, on) {
      let internals = this._internals;
      if (!internals) {
        if (this._stateInternals) internals = this._stateInternals;
        else if (typeof this.attachInternals === "function") {
          try { internals = this._stateInternals = this.attachInternals(); } catch (e) { return; }
        }
      }
      const states = internals && internals.states;
      if (!states) return;
      if (on) { if (!states.has(name)) states.add(name); }
      else if (states.has(name)) states.delete(name);
    }

    // The form value events . §23 promises interactive components emit bubbling contour:* events; the form family had 16 us...
    _emitForm(type) {
      if (!this._internals) return;
      const ctl = this.querySelector("input:checked, textarea, select") || this.querySelector("input, textarea, select");
      if (!ctl) return;
      const boolean = ctl.type === "checkbox" || ctl.type === "radio";
      this.dispatchEvent(new CustomEvent(type, {
        bubbles: true,
        composed: true,
        detail: {
          name: this.getAttribute("name"),
          value: boolean ? (ctl.checked ? (ctl.value || "on") : null) : ctl.value,
          checked: boolean ? ctl.checked : null,
        },
      }));
    }
    formResetCallback() {
      // Reset synchronously: re-rendering would restore the base class's *preserved* typed value, not the authored default. T...
      for (const ctl of this.querySelectorAll("input, textarea, select")) {
        ctl._contourUserDirty = false;
        if (ctl.type === "checkbox" || ctl.type === "radio") {
          ctl.checked = this.hasAttribute("checked");
        } else if (ctl.tagName === "SELECT") {
          const chosen = ctl.querySelector("option[selected], option:first-of-type");
          ctl.value = chosen ? chosen.value : "";
        } else {
          // The authored default lives on the host (`value` attribute), not
          // necessarily on the generated inner control.
          ctl.value = this.hasAttribute("value") ? this.getAttribute("value") : (ctl.getAttribute("value") || "");
        }
      }
      this._syncFormValue();
    }
    formDisabledCallback(disabled) {
      for (const ctl of this.querySelectorAll("input, textarea, select, button")) {
        if (disabled) ctl.setAttribute("disabled", "");
        else ctl.removeAttribute("disabled");
      }
    }
    formStateRestoreCallback(state) {
      if (!this._internals || state === null || state === undefined) return;
      const controls = Array.from(this.querySelectorAll("input, textarea, select"));
      const str = String(state);
      // The restore state is the value the host last submitted; for a boolean
      // group it names which inner control to check.
      const match = controls.find((c) => (c.type === "checkbox" || c.type === "radio") && c.value === str);
      if (match) {
        match.checked = true;
        for (const other of controls) {
          if (other !== match && other.type === "radio" && other.name === match.name) other.checked = false;
        }
      } else if (controls.length) {
        controls[0].value = str;
      }
      this._syncFormValue();
    }
    checkValidity() {
      return this._internals ? this._internals.checkValidity() : true;
    }
    reportValidity() {
      return this._internals ? this._internals.reportValidity() : true;
    }

    // Keep internals in step with the group. Checking radio B fires `change` on B only — the deselected host A hears nothin...
    _wireFormData() {
      if (!this._internals || this._wiredFormData) return;
      const form = this._internals.form;
      if (!form) return;
      this._wiredFormData = true;
      const myName = this.getAttribute("name");
      const onFormChange = (e) => {
        const t = e.target;
        if (t && t.type === "radio" && t.name && t.name === myName) this._syncFormValue();
      };
      form.addEventListener("change", onFormChange);
      const onFormData = () => this._syncFormValue();
      form.addEventListener("formdata", onFormData);
      onDispose(this, () => {
        form.removeEventListener("change", onFormChange);
        form.removeEventListener("formdata", onFormData);
      });
    }

    // User-dirty value tracking (R20 T-02). The restore path only fills controls a render left empty, so a host with an aut...
    _wireValueTracking() {
      if (!this._internals || this._wiredValueTracking) return;
      this._wiredValueTracking = true;
      const mark = (e) => {
        const t = e.target;
        if (!t || !t.matches || !t.matches("input, textarea, select")) return;
        if (this._ownerBetween(t, this)) return;
        t._contourUserDirty = true;
        t._contourAttrAtDirty = this.getAttribute("value");
      };
      this.addEventListener("input", mark);
      this.addEventListener("change", mark);
    }

    // Restore one control's value from its snapshot (R20 T-02/T-06). A user-dirty control keeps its typed value — a multi-s...
    _restoreControlValue(el, saved) {
      // R24-116: a file input's `.value` is read-only — assigning it throws an InvalidStateError (the value is a synthetic "C...
      if (el.type === "file") return;
      if (saved.dirty && saved.attrAtDirty === this.getAttribute("value")) {
        if (saved.selected && el.tagName === "SELECT" && el.multiple) {
          const wanted = new Set(saved.selected);
          for (const o of el.options) o.selected = wanted.has(o.value);
        } else {
          el.value = saved.value;
        }
        el._contourUserDirty = true;
        el._contourAttrAtDirty = saved.attrAtDirty;
        return;
      }
      if (el.value === "" && el.getAttribute("value") === null) el.value = saved.value;
    }

    // The inner native control(s) are scaffolding; the host reports through ElementInternals. A same-name native control in...
    _detachInnerFormControls() {
      if (!this._internals) return;
      for (const ctl of this.querySelectorAll("input, textarea, select")) {
        if (ctl.hasAttribute("name") && ctl.getAttribute("form") !== "") ctl.setAttribute("form", "");
      }
    }

    // Opt-in batching: coalesce multiple attribute changes into a single render. Usage: el.batch(() => { el.value = 42; el....
    /** Coalesce synchronous property changes into one render. */
    batch(fn) {
      if (typeof fn !== "function") return;
      this._batchDepth = (this._batchDepth || 0) + 1;
      this._batchDirty = this._batchDirty || false;
      try {
        fn();
      } finally {
        this._batchDepth -= 1;
        if (this._batchDepth === 0 && this._batchDirty) {
          this._batchDirty = false;
          // Trigger a single re-render with current attribute values.
          if (this.isConnected && this._contourAuthored) {
            this.attributeChangedCallback("__rerender__", null, "");
          }
        }
      }
    }

    // Request a re-render without naming the changed attribute (for host-driven work: a resolved fetch, a timer, an observer). A render body must never call attributeChangedCallback directly — on the connect path that nests a synchronous render. Deferring to a microtask coalesces N asks into one render through the same reset/restore path.
    requestRender() {
      if (this._contourRerenderQueued) return;
      this._contourRerenderQueued = true;
      queueMicrotask(() => {
        this._contourRerenderQueued = false;
        if (!this.isConnected || !this._contourAuthored) return;
        this.attributeChangedCallback("__rerender__", null, "");
      });
    }

    // R31-15: the light layer no longer writes `part=` on generated nodes.
    // `::part()` matches only shadow parts, so the attribute was inert on every
    // light component while `_applyParts` scanned every `[class]` on every
    // render (~12% of steady-state re-render on a 500-row table). The light
    // theming seam is `contour-<block> .c-<block>__<element>`; the shadow layer
    // keeps its real `::part()` hooks (shadow.mjs).

    // Density modifier: mirror `density` attribute to `data-density` on the host (the sheet hooks on it); not in OBSERVED so the write can't re-enter render.
    _applyDensity() {
      const density = this.getAttribute("density");
      if (density !== null) this.setAttribute("data-density", density);
      else if (this.hasAttribute("data-density")) this.removeAttribute("data-density");
    }

    // Closest host above `node` up to `root`, or null. ensure() may only reuse a node its own host owns: querySelector reaches through a nested host's boundary, so two blocks with a `__title` would share one element.
    _ownerBetween(node, root) {
      for (let p = node.parentElement; p && p !== root; p = p.parentElement) {
        if (p instanceof ContourBase) return p;
      }
      return null;
    }

    // Helper for update-or-create reactivity: returns the first node matching
    // `selector`, creating it via `factory()` and appending if absent, so an attribute change updates the existing node. A per-render cache (keyed by scope and selector) avoids re-querying the subtree for every ensure() call.
    /**
     * Register a generated node as persistent across re-renders.
     *
     * The base class drops every generated node on each render and rebuilds it
     * from `render()`. That is right for markup and wrong for a node whose
     * identity carries state the markup does not: a scroller's `scrollTop`, a
     * canvas' drawn pixels, a media element's `currentTime`. Registering the
     * node here keeps it alive across the rebuild; `render()` re-attaches it.
     *
     * @param {Node} node generated node to keep
     * @returns {Node} the same node, for chaining
     */
    keepNode(node) {
      if (!node) return node;
      if (!this._contourPersistent) this._contourPersistent = new Set();
      this._contourPersistent.add(node);
      return node;
    }

    ensure(selector, factory, parent) {
      const root = parent || this;
      if (!root._ensureCache || root._ensureCacheGen !== this._contourRenderGen) {
        root._ensureCache = new Map();
        root._ensureCacheGen = this._contourRenderGen;
      }
      const cache = root._ensureCache;
      const key = root === this ? selector : "\u0000" + root + "\u0000" + selector;
      let node = cache.get(key);
      if (node === undefined) {
        // First match this host owns, skipping anything inside a nested host.
        node = null;
        for (const candidate of root.querySelectorAll(selector)) {
          if (!this._ownerBetween(candidate, root)) { node = candidate; break; }
        }
        cache.set(key, node);
      }
      if (!node) {
        node = factory();
        // R31-15: no `part=` write here — it is inert on light DOM (see the
        // removed _applyParts). Shadow wrappers set their own real parts.
        root.appendChild(node);
        cache.set(key, node);
      }
      return node;
    }
  }

  // Brownout mixin : opt-in base for components that shed non-essential chrome under degraded conditions. Merges `brownou...
  export function withBrownout(Base) {
    return class extends Base {
      static get observed() {
        const base = (super.observed && Array.isArray(super.observed)) ? super.observed : [];
        const extra = ["brownout", "brownout-level"];
        return Array.from(new Set(base.concat(extra)));
      }
      brownoutLevel() { return super.brownoutLevel ? super.brownoutLevel() : (parseInt(this.getAttribute("brownout-level") || this.getAttribute("brownout") || "0", 10) || 0); }
      shed(kind, threshold) { return this.brownoutLevel() >= (threshold || 1); }
    };
  }
  /** Pure helper: compute brownout level from an attribute bag (framework-neutral). */
  export function levelFromAttributes(attrs = {}) {
    const raw = (attrs && (attrs["brownout-level"] || attrs["brownout"])) || "0";
    return parseInt(raw, 10) || 0;
  }

  // Simple component: just adds CSS classes.
  /** Create a light-DOM component that only applies block and modifier classes. */
  export const simple = (classes) => class extends ContourBase {
    render() {
      classes.forEach((c) => this.classList.add(c));
      // Remove stale modifier classes first so attribute removal is reflected.
      for (const c of Array.from(this.classList)) {
        if (classes.some((base) => c.startsWith(base + "--"))) this.classList.remove(c);
      }
      MODS.forEach((attr) => {
        if (this.hasAttribute(attr)) {
          const val = this.getAttribute(attr);
          classes.forEach((c) => {
            const prefix = c.replace("c-", "");
            this.classList.add(`c-${prefix}--${val}`);
          });
        }
      });
    }
  };

  // ---- Class-only blocks ----
  // A block here needs only its own class: element `contour-<block>`, class `c-<block>`. Blocks needing scaffolding declare a class above; the registration loop skips a name an explicit component already claimed.
  /** Blocks whose custom elements need no generated markup. */
  export const CLASS_ONLY = [
    "box", "cluster", "container", "row", "scrim", "stack"
  ];

  // Feature detection for `hidden="until-found"`: unsupported browsers treat the value as boolean hidden (permanent hide), so only upgrade where supported.
  /** Detect support for the non-destructive `hidden="until-found"` value. */
  export function supportsUntilFound() {
    try {
      const t = document.createElement("div");
      t.setAttribute("hidden", "until-found");
      return t.getAttribute("hidden") === "until-found";
    } catch (e) { return false; }
  }

  // Value formatting: opt-in Intl formatting for kpi/stat/readout/coordinate. `format` is a preset or JSON of Intl options; `locale` defaults to runtime locale; returns raw value on failure.
  /** Format a value with the component's supported Intl presets. */
  export function formatValue(value, format, locale, unit) {
    if (!format) return value;
    const loc = locale || (typeof navigator !== "undefined" && navigator.language) || "en";
    if (format === "date" || format === "time") {
      try {
        const opts = format === "time" ? { timeStyle: "short" } : undefined;
        return new Intl.DateTimeFormat(loc, opts).format(new Date(value));
      } catch (e) { return value; }
    }
    if (format === "relative") {
      try {
        const num = Number(value);
        // Interpret the value as seconds from now unless it is an ISO date.
        let seconds = num;
        if (Number.isNaN(num)) {
          const then = new Date(value).getTime();
          if (Number.isFinite(then)) seconds = (then - Date.now()) / 1000;
        }
        const rtf = new Intl.RelativeTimeFormat(loc, { numeric: "auto" });
        if (Math.abs(seconds) < 60) return rtf.format(Math.round(seconds), "second");
        if (Math.abs(seconds) < 3600) return rtf.format(Math.round(seconds / 60), "minute");
        if (Math.abs(seconds) < 86400) return rtf.format(Math.round(seconds / 3600), "hour");
        return rtf.format(Math.round(seconds / 86400), "day");
      } catch (e) { return value; }
    }
    let opts = {};
    if (format === "currency") opts = { style: "currency", currency: "USD" };
    else if (format === "percent") opts = { style: "percent" };
    else if (format === "compact") opts = { notation: "compact" };
    else if (format === "unit") opts = { style: "unit", unit: unit || "meter" };
    else if (format !== "number") {
      try { opts = JSON.parse(format); } catch (e) { return value; }
    }
    try { return new Intl.NumberFormat(loc, opts).format(Number(value)); }
    catch (e) { return value; }
  }

  // Shared keyboard navigation for roving-tabindex patterns. Options: { wrap=true, enter=true, homeEnd=false, onKey(key,idx,item)→truthy prevents default, onNavigate(newIdx), rtl (defaults to dir attr) }.
  /** Navigate a roving-tabindex group with arrow keys, Home/End, Enter/Space. */
  export function navKey(e, items, { wrap = true, enter = true, homeEnd = false, onKey, onNavigate, rtl } = {}) {
    const idx = items.indexOf(document.activeElement);
    if (idx < 0) return;
    let next = -1;
    // Determine direction: ArrowRight/Down always advance forward in LTR.
    // With RTL, ArrowRight goes back and ArrowLeft goes forward.
    const fwdKey = rtl ? "ArrowLeft" : "ArrowRight";
    const revKey = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwdKey || e.key === "ArrowDown") next = wrap ? (idx + 1) % items.length : Math.min(idx + 1, items.length - 1);
    else if (e.key === revKey || e.key === "ArrowUp") next = wrap ? (idx - 1 + items.length) % items.length : Math.max(0, idx - 1);
    else if ((homeEnd || wrap) && e.key === "Home") next = 0;
    else if ((homeEnd || wrap) && e.key === "End") next = items.length - 1;
    if (next >= 0 && next !== idx) {
      e.preventDefault();
      try { items[next].focus(); } catch (_) {}
      if (onNavigate) onNavigate(next);
      if (onKey) onKey(e.key, idx, items[idx]);
    } else if ((enter || wrap) && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      if (onKey) onKey(e.key, idx, items[idx]);
    }
  }

  // Resolve RTL direction from element or document. Returns true for RTL layout.
  /** Check whether the given element uses right-to-left text direction. */
  export function isRtl(el) {
    let node = el;
    while (node && node.nodeType === 1) {
      const d = node.getAttribute && node.getAttribute("dir");
      if (d) return d.toLowerCase() === "rtl";
      node = node.parentElement;
    }
    try { return (typeof document !== "undefined" && (document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl"); }
    catch (e) { return false; }
  }

  // Spatial maths (BY-23): pure functions on the host's own attributes.
  // Haversine distance in meters between two lat/lon points.
  /** Return the great-circle distance between two latitude/longitude points. */
  export function haversine(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => d * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  // Bearing in degrees (clockwise from north) from point 1 to point 2.
  /** Return the initial bearing from one latitude/longitude point to another. */
  export function bearing(lat1, lon1, lat2, lon2) {
    const toRad = (d) => d * Math.PI / 180;
    const toDeg = (r) => r * 180 / Math.PI;
    const dLon = toRad(lon2 - lon1);
    const y = Math.sin(dLon) * Math.cos(toRad(lat2));
    const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) - Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }
  // Mercator resolution (meters per pixel) at a given latitude and zoom.
  /** The latitude Web Mercator can represent; beyond it the projection diverges. */
  export const MERCATOR_MAX_LAT = 85.05112878;

  /** Clamp a latitude into the Mercator domain; NaN when the input is not a number. */
  export function clampLat(lat) {
    const v = Number(lat);
    if (!Number.isFinite(v)) return NaN;
    return Math.max(-MERCATOR_MAX_LAT, Math.min(MERCATOR_MAX_LAT, v));
  }

  /** Wrap a longitude into [-180, 180). NaN when the input is not a number. */
  export function normaliseLng(lng) {
    const v = Number(lng);
    if (!Number.isFinite(v)) return NaN;
    return ((((v + 180) % 360) + 360) % 360) - 180;
  }

  /**
   * Normalise a west/south/east/north box. A box that crosses the antimeridian
   * arrives as `west > east` (MapLibre reports 170 → -170 that way), which makes
   * `east - west` negative and hides the crossing. The returned box is unwrapped
   * — `east` continues past 180 — and says so, so a span is always positive and
   * a consumer that needs the engine's own numbers can subtract 360 from `east`
   * when `crossesAntimeridian` is true.
   */
  export function unwrapBounds(bounds) {
    const b = bounds || {};
    const west = normaliseLng(b.west);
    const eastRaw = normaliseLng(b.east);
    const crossesAntimeridian = Number.isFinite(west) && Number.isFinite(eastRaw) && west > eastRaw;
    return {
      west,
      south: clampLat(b.south),
      east: crossesAntimeridian ? eastRaw + 360 : eastRaw,
      north: clampLat(b.north),
      crossesAntimeridian,
    };
  }

  /** Return meters per pixel for Web Mercator at a latitude and zoom level. */
  export function mercatorResolution(lat, zoom) {
    // Beyond ±85.05112878° the projection is undefined and cos() collapses
    // toward zero (resolution 6e-17 at the pole instead of a finite number).
    const phi = clampLat(lat);
    if (!Number.isFinite(phi)) return NaN;
    return 156543.03392 * Math.cos(phi * Math.PI / 180) / Math.pow(2, zoom);
  }

  // Event vocabulary is static, so publish once here (frozen) rather than per-registration; any import path reaching core.mjs exposes it.
  if (typeof window !== "undefined") {
    window.ContourEvents = Object.freeze(CONTOUR_EVENTS);
  }

/* CONTOUR — SVG geometry helpers: pure path generators, zero dependencies. */
"use strict";

/**
 * R31-50: the one null/NaN policy. A value is "missing" when it is null or
 * undefined, a non-finite number (NaN/Infinity), the `__missing` sentinel, or
 * an empty string. Missing values are NOT zero: a line breaks at them, a bar
 * is not drawn, and the data table leaves the cell empty. Every geometry
 * helper and the chart renderer share this predicate so the three agree.
 *
 * @param {*} v
 * @returns {boolean}
 */
export function isMissing(v) {
  if (v == null) return true;
  if (typeof v === "number") return !Number.isFinite(v);
  if (typeof v === "string") {
    const t = v.trim();
    return t === "" || t === "__missing";
  }
  return false;
}

/**
 * Build an SVG arc path for a single donut slice.
 *
 * @param {number} cx centre x
 * @param {number} cy centre y
 * @param {number} r  outer radius
 * @param {number} inner inner radius (0 for a pie)
 * @param {number} startAngle start angle in radians
 * @param {number} endAngle   end angle in radians
 * @returns {string} SVG path `d` attribute
 */
/** Build an SVG arc path string. */
export function arcPath(cx, cy, r, inner, startAngle, endAngle) {
  // Clamp non-finite inputs so a bad value cannot emit NaN/Infinity into the path.
  cx = Number.isFinite(cx) ? cx : 0;
  cy = Number.isFinite(cy) ? cy : 0;
  r = Number.isFinite(r) && r > 0 ? r : 0;
  inner = Number.isFinite(inner) && inner >= 0 ? inner : 0;
  startAngle = Number.isFinite(startAngle) ? startAngle : 0;
  endAngle = Number.isFinite(endAngle) ? endAngle : 0;
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy + r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy + r * Math.sin(endAngle);
  if (inner <= 0) {
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  }
  const ix1 = cx + inner * Math.cos(endAngle);
  const iy1 = cy + inner * Math.sin(endAngle);
  const ix2 = cx + inner * Math.cos(startAngle);
  const iy2 = cy + inner * Math.sin(startAngle);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${inner} ${inner} 0 ${largeArc} 0 ${ix2} ${iy2} Z`;
}

/**
 * Convert a list of values into donut slice paths.
 *
 * @param {number[]} values
 * @param {object} [opts]
 * @param {number} [opts.cx=100]
 * @param {number} [opts.cy=100]
 * @param {number} [opts.r=90]
 * @param {number} [opts.inner=55]
 * @param {number} [opts.gap=0.02] angular gap between slices in radians
 * @returns {{path: string, value: number, index: number}[]}
 */
/** Compute donut slice geometry. */
export function donutSlices(values, opts) {
  opts = opts || {};
  const cx = opts.cx != null ? opts.cx : 100;
  const cy = opts.cy != null ? opts.cy : 100;
  const r = opts.r != null ? opts.r : 90;
  const inner = opts.inner != null ? opts.inner : 55;
  const gap = opts.gap != null ? opts.gap : 0.02;
  // R31-51: the total is the sum of the POSITIVE slices only. A negative value
  // is not a slice (it is skipped below), so including it in the total made the
  // drawn sweeps overflow 360° (e.g. [10,-5,20] swept 432°). Excluding it keeps
  // the ring a full circle and the centre total honest.
  const total = values.reduce((a, b) => a + (Number(b) > 0 ? Number(b) : 0), 0) || 1;
  let angle = -Math.PI / 2;
  const out = [];
   values.forEach((v, i) => {
     const num = Number(v) || 0;
     const frac = num / total;
     if (!(num > 0)) { angle += frac * Math.PI * 2; return; }
     const sweep = frac * Math.PI * 2 - gap;
     const start = angle + gap / 2;
     const end = start + Math.max(0, sweep);
     out.push({ path: arcPath(cx, cy, r, inner, start, end), value: num, index: i });
     angle += frac * Math.PI * 2;
   });
  return out;
}

/**
 * Compute bar rectangles for a histogram.
 *
 * @param {number[]} values
 * @param {object} [opts]
 * @param {number} [opts.width=300]
 * @param {number} [opts.height=120]
 * @param {number} [opts.gap=2]
 * @param {number} [opts.max] override max value (defaults to max of values)
 * @returns {{x:number,y:number,width:number,height:number}[]}
 */
/** Compute bar rectangle geometry. */
export function barRects(values, opts) {
  opts = opts || {};
  const width = opts.width != null ? opts.width : 300;
  const height = opts.height != null ? opts.height : 120;
  const gap = opts.gap != null ? opts.gap : 2;
  // R31-50: a missing value is not a zero-height bar. It is flagged so the
  // renderer can skip it, and it does not contribute to the domain.
  const missing = values.map(isMissing);
  const nums = values.map((v, i) => (missing[i] ? 0 : Number(v) || 0));
  // R31-44: the domain includes 0, so a negative value hangs below a zero
  // baseline instead of being clamped to a zero-height bar at the foot. Each
  // rect carries `zeroY` (the baseline) so the axis and the bars agree.
  let lo = Math.min(0, Math.min.apply(null, nums.length ? nums : [0]));
  let hi = Math.max(0, Math.max.apply(null, nums.length ? nums : [0]));
  if (opts.min != null) lo = Math.min(lo, Number(opts.min) || 0);
  if (opts.max != null) hi = Math.max(hi, Number(opts.max) || 0);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) { lo = 0; hi = 1; }
  if (hi === lo) hi = lo + 1;
  const span = hi - lo;
  const n = values.length || 1;
  const slot = width / n;
  const barW = Math.max(1, slot - gap);
  const zeroY = height - ((0 - lo) / span) * height;
  return nums.map((v, i) => {
    const yv = height - ((v - lo) / span) * height;
    return { x: i * slot + gap / 2, y: Math.min(yv, zeroY), width: barW, height: missing[i] ? 0 : Math.abs(zeroY - yv), zeroY, missing: missing[i] };
  });
}

/**
 * Nice value-axis ticks for a chart, independent of `ds.js`. The wc layer used
 * to read `window.Contour.chart.ticks`, which only exists when the optional
 * guide script is loaded; a wc-only consumer got two ticks.
 */
export function niceTicks(min, max, count) {
  count = count || 5;
  const span = max - min || 1;
  let step = Math.pow(10, Math.floor(Math.log10(span / count)));
  if (!Number.isFinite(step) || step <= 0) return [min, max];
  const err = (count * step) / span;
  if (err <= 0.15) step *= 10;
  else if (err <= 0.35) step *= 5;
  else if (err <= 0.75) step *= 2;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) {
    ticks.push(Math.round(v * 1e9) / 1e9);
  }
  return ticks;
}

/**
 * Build an SVG polyline `points` attribute from a list of numbers.
 *
 * @param {number[]} values
 * @param {object} [opts]
 * @param {number} [opts.width=300]
 * @param {number} [opts.height=120]
 * @param {number} [opts.max] override max
 * @param {number} [opts.min] override min
 * @returns {string} "x,y x,y ..."
 */
/** Compute polyline point string. */
export function polylinePoints(values, opts) {
  opts = opts || {};
  const width = opts.width != null ? opts.width : 300;
  const height = opts.height != null ? opts.height : 120;
  const nums = values.map((v) => Number(v) || 0);
  if (!nums.length) return "";
  const max = opts.max != null ? opts.max : Math.max.apply(null, nums);
  const min = opts.min != null ? opts.min : Math.min.apply(null, nums);
  const range = (Number.isFinite(max - min) && (max - min) !== 0) ? (max - min) : 1;
  const n = nums.length || 1;
  return nums.map((v, i) => {
    const x = (i / Math.max(1, n - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return x.toFixed(2) + "," + y.toFixed(2);
  }).join(" ");
}

/**
 * Build a smooth (monotone) SVG path through a list of numbers.
 *
 * @param {number[]} values
 * @param {object} [opts] same as polylinePoints
 * @returns {string} SVG path `d` attribute
 */
/** Compute a smoothed SVG path. */
export function smoothPath(values, opts) {
  // R31-50: a missing value breaks the path into a new subpath (a gap), it is
  // not drawn as zero. The domain ignores missing values.
  opts = opts || {};
  const width = opts.width != null ? opts.width : 300;
  const height = opts.height != null ? opts.height : 120;
  const finite = values.filter((v) => !isMissing(v)).map(Number).filter((v) => Number.isFinite(v));
  const max = opts.max != null ? opts.max : (finite.length ? Math.max.apply(null, finite) : 1);
  const min = opts.min != null ? opts.min : (finite.length ? Math.min.apply(null, finite) : 0);
  const range = (Number.isFinite(max - min) && (max - min) !== 0) ? (max - min) : 1;
  const n = values.length || 1;
  const pts = values.map((v, i) => {
    if (isMissing(v)) return null;
    const num = Number(v);
    if (!Number.isFinite(num)) return null;
    const x = (i / Math.max(1, n - 1)) * width;
    const y = height - ((num - min) / range) * height;
    return [x, y];
  });
  let d = "";
  let seg = [];
  const flush = () => {
    if (!seg.length) return;
    d += ` M ${seg[0][0]} ${seg[0][1]}`;
    for (let k = 1; k < seg.length; k++) {
      const prev = seg[k - 1];
      const cur = seg[k];
      const cpx = (prev[0] + cur[0]) / 2;
      d += ` C ${cpx} ${prev[1]}, ${cpx} ${cur[1]}, ${cur[0]} ${cur[1]}`;
    }
    seg = [];
  };
  pts.forEach((p) => { if (p) seg.push(p); else flush(); });
  flush();
  return d.trim();
}

/**
 * Build an SVG path for a compass needle pointing at `angleDeg` (clockwise
 * from north/up). The needle is a thin triangle from the centre to the tip,
 * with a short tail in the opposite direction.
 *
 * @param {number} cx centre x
 * @param {number} cy centre y
 * @param {number} length needle length (tip distance from centre)
 * @param {number} [angleDeg=0] bearing in degrees, clockwise from up
 * @param {number} [width=3] half-width of the needle at the base
 * @returns {string} SVG path `d` attribute
 */
/** Compute compass needle geometry. */
export function compassNeedle(cx, cy, length, angleDeg, width) {
  cx = Number.isFinite(Number(cx)) ? Number(cx) : 0;
  cy = Number.isFinite(Number(cy)) ? Number(cy) : 0;
  length = Number.isFinite(Number(length)) ? Number(length) : 0;
  angleDeg = angleDeg == null ? 0 : (Number.isFinite(Number(angleDeg)) ? Number(angleDeg) : 0);
  width = width == null ? 3 : (Number.isFinite(Number(width)) ? Number(width) : 3);
  const a = (angleDeg - 90) * Math.PI / 180; // 0deg = up
  const tipX = cx + length * Math.cos(a);
  const tipY = cy + length * Math.sin(a);
  const tail = length * 0.25;
  const tailX = cx - tail * Math.cos(a);
  const tailY = cy - tail * Math.sin(a);
  const perpX = Math.cos(a + Math.PI / 2);
  const perpY = Math.sin(a + Math.PI / 2);
  const b1x = cx + width * perpX;
  const b1y = cy + width * perpY;
  const b2x = cx - width * perpX;
  const b2y = cy - width * perpY;
  return `M ${tipX.toFixed(2)} ${tipY.toFixed(2)} L ${b1x.toFixed(2)} ${b1y.toFixed(2)} L ${tailX.toFixed(2)} ${tailY.toFixed(2)} L ${b2x.toFixed(2)} ${b2y.toFixed(2)} Z`;
}

/**
 * Compute tick values for a scale bar.
 *
 * @param {number} value total value (max)
 * @param {number} [segments=4] number of segments
 * @returns {number[]} tick values from 0 to value inclusive
 */
/** Compute scale bar tick positions. */
export function scaleBarTicks(value, segments) {
  value = Number(value) || 0;
  segments = Math.max(1, Math.round(segments || 4));
  const out = [];
  for (let i = 0; i <= segments; i++) {
    out.push((value / segments) * i);
  }
  return out;
}
// Marker shape encoding utility (G-13)
/** Supported marker shapes for chart series. */
export const MARKER_SHAPES = ["circle", "square", "triangle", "diamond", "star"];
/** Return CSS styles for a marker shape. */
export function markerStyles(shape) {
  const map = {
    circle: "border-radius:50%",
    square: "border-radius:0",
    triangle: "clip-path:polygon(50% 0%,0% 100%,100% 100%)",
    diamond: "transform:rotate(45deg)",
    star: "clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)",
  };
  return map[shape] || "";
}
/** Assign marker shapes to chart items. */
export function assignMarkers(items) {
  return (items || []).map((it, i) => ({ ...it, marker: MARKER_SHAPES[i % MARKER_SHAPES.length] }));
}

/* Contour lines — marching squares over a 2D field; iso-lines of one field cannot cross. */

/**
 * Extract the iso-line segments of a scalar field at one level.
 *
 * @param {number[][]} grid row-major field values
 * @param {number} level iso-level to extract
 * @returns {Array<[{x:number,y:number},{x:number,y:number}]>} segments in grid space
 */
export function marchingSquares(grid, level) {
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  const segments = [];
  if (!rows || !cols) return segments;

  const lerp = (a, b, va, vb) => (vb === va ? 0.5 : (level - va) / (vb - va));

  for (let y = 0; y < rows - 1; y++) {
    for (let x = 0; x < cols - 1; x++) {
      const tl = grid[y][x];
      const tr = grid[y][x + 1];
      const bl = grid[y + 1][x];
      const br = grid[y + 1][x + 1];
      const code =
        (tl >= level ? 8 : 0) |
        (tr >= level ? 4 : 0) |
        (br >= level ? 2 : 0) |
        (bl >= level ? 1 : 0);
      if (code === 0 || code === 15) continue;

      const top = { x: x + lerp(tl, tr, tl, tr), y };
      const right = { x: x + 1, y: y + lerp(tr, br, tr, br) };
      const bottom = { x: x + lerp(bl, br, bl, br), y: y + 1 };
      const left = { x, y: y + lerp(tl, bl, tl, bl) };

      let connect;
      // R31-47: the asymptotic decider (as tools/contour-gen.py uses), not the
      // plain corner average. The bilinear interpolant's saddle value is
      // (tl*br - tr*bl) / (tl - tr - bl + br); the average misclassifies
      // asymmetric cells and produces the wrong pairing (crossed shelves).
      const saddle = (() => {
        const denom = tl - tr - bl + br;
        return Math.abs(denom) < 1e-12 ? (tl + tr + bl + br) / 4 : (tl * br - tr * bl) / denom;
      })();
      if (code === 5) {
        connect = saddle >= level ? "top-bottom" : "left-right";
      } else if (code === 10) {
        connect = saddle >= level ? "left-right" : "top-bottom";
      }

      switch (code) {
        case 1: case 14: segments.push([left, bottom]); break;
        case 2: case 13: segments.push([bottom, right]); break;
        case 3: case 12: segments.push([left, right]); break;
        case 4: case 11: segments.push([top, right]); break;
        case 6: case 9: segments.push([top, bottom]); break;
        case 7: case 8: segments.push([left, top]); break;
        case 5:
          if (connect === "top-bottom") {
            segments.push([top, bottom], [left, right]);
          } else {
            segments.push([top, right], [left, bottom]);
          }
          break;
        case 10:
          if (connect === "left-right") {
            segments.push([left, right], [top, bottom]);
          } else {
            segments.push([top, right], [left, bottom]);
          }
          break;
      }
    }
  }
  return segments;
}

/**
 * Build the SVG `d` path for every level of a field.
 *
 * @param {number[][]} grid row-major field values
 * @param {number[]} levels iso-levels, one path per level
 * @param {number} width viewBox width in px
 * @param {number} height viewBox height in px
 * @returns {Array<{level:number, d:string}>} one entry per level
 */
export function contourPaths(grid, levels, width, height) {
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  if (rows < 2 || cols < 2) return [];
  const sx = width / (cols - 1);
  const sy = height / (rows - 1);
  return (levels || []).map((level) => {
    const segs = marchingSquares(grid, level);
    let d = "";
    for (const [a, b] of segs) {
      d += `M ${(a.x * sx).toFixed(2)} ${(a.y * sy).toFixed(2)} L ${(b.x * sx).toFixed(2)} ${(b.y * sy).toFixed(2)} `;
    }
    return { level, d: d.trim() };
  });
}

/* ============================================================================
   CONTOUR — shared behaviour
   ----------------------------------------------------------------------------
   One implementation of each interaction, called by both layers: the light-DOM
   wrappers and the `contour-shadow-*` wrappers.

   Before this file the two layers each carried a copy, and the copies had
   already drifted in the one direction source review cannot see: the shadow copy
   queried its own root for nodes the author slots into the light DOM, so it
   found nothing and wired nothing. Measured against the shipped artifact
   (tmp/r3/behaviour-baseline.mjs):

     PASS  light contour-tabs renders 2 tabs, ArrowRight moves selection
     PASS  light segmented emits contour:change
     PASS  light pagination emits contour:page
     FAIL  shadow tabs: inner query sees slotted tabs   [inside shadow root: 0; slotted: 2]
     FAIL  shadow segmented / shadow menu: event reaches the document

   Two rules fall out of that, and they are the whole design of this file:
   a behaviour looks in BOTH trees, because slotted content lives in the light
   DOM; and it dispatches on the HOST, because a bubbling event from a node
   inside a shadow root reaches neither the host nor the document:

     bubbles-only -> reachedHost:false  reachedDoc:false

   Names are prefixed where they could collide: `stripWc` concatenates every
   fragment into one IIFE scope, so `emit`, `on` or `once` as bare top-level
   consts would silently shadow another module's. Nothing here owns markup or
   styling; a component decides what to render, this file only what happens when
   the reader acts on it.
   ========================================================================= */

// `contourId` is the shared counter: a generated node that needs an id (a

// A host is wired once per behaviour. Re-entering is normal — the base class
const WIRED_HOSTS = new WeakMap();
// R28-09 (CD-06): the listeners a behaviour attaches for a host. wcReset (the
const WIRED_LISTENERS = new WeakMap();
const wcTrack = (host, target, type, fn, options) => {
  let arr = WIRED_LISTENERS.get(host);
  if (!arr) { arr = []; WIRED_LISTENERS.set(host, arr); }
  arr.push({ target, type, fn, options });
  // Mark the listener as behaviour-managed so the light base class's host
  try { fn._contourBehaviour = true; } catch (e) { /* frozen fn */ }
  target.addEventListener(type, fn, options);
};
/** Reset the wired-host claim for a host, allowing re-wiring after disconnect. */
export const wcReset = (host) => {
  WIRED_HOSTS.delete(host);
  const arr = WIRED_LISTENERS.get(host);
  if (arr) {
    for (const { target, type, fn, options } of arr) {
      try { target.removeEventListener(type, fn, options); } catch (e) { /* already gone */ }
    }
    WIRED_LISTENERS.delete(host);
  }
};
const wcClaim = (host, name) => {
  let set = WIRED_HOSTS.get(host);
  if (!set) { set = new Set(); WIRED_HOSTS.set(host, set); }
  if (set.has(name)) return false;
  set.add(name);
  return true;
};

// Authored content sits in the light DOM even when a shadow template slots it,
// and a template's own parts sit in the root: a behaviour owns both.
const wcScopes = (host) => (host.shadowRoot ? [host, host.shadowRoot] : [host]);
const wcAll = (host, sel) => {
  const found = [];
  for (const scope of wcScopes(host)) {
    for (const el of scope.querySelectorAll(sel)) if (!found.includes(el)) found.push(el);
  }
  return found;
};
const wcOne = (host, sel) => wcAll(host, sel)[0] || null;
// A custom element carries its own block class, and `querySelectorAll` never
const wcSelfOrAll = (host, sel) => {
  const found = typeof host.matches === "function" && host.matches(sel) ? [host] : [];
  for (const el of wcAll(host, sel)) if (!found.includes(el)) found.push(el);
  return found;
};
// The flat tree is not the node tree. A group element inside a shadow root and
const wcShadowOf = (node) => {
  const root = node && node.getRootNode ? node.getRootNode() : null;
  return root && root.host ? root : null;
};
const wcGroup = (host, group, sel) => {
  const found = Array.from(group.querySelectorAll(sel));
  if (wcShadowOf(group) && wcShadowOf(group).host === host) {
    for (const el of host.querySelectorAll(sel)) if (!found.includes(el)) found.push(el);
  }
  return found;
};
// Both scopes are listened to because retargeting is the asymmetry that decides
const HEARD = new WeakMap();
const wcListen = (host, type, handler) => {
  const scoped = (e) => {
    let seen = HEARD.get(e);
    if (!seen) { seen = new Set(); HEARD.set(e, seen); }
    if (seen.has(scoped)) return;
    seen.add(scoped);
    handler(e);
  };
  for (const scope of wcScopes(host)) wcTrack(host, scope, type, scoped);
};
const wcOwned = (host, node) =>
  !!node && wcScopes(host).some((scope) => scope.contains(node));
// `closest` is asked of the event's own target, which is unretargeted inside the
// tree that heard it; `wcOwned` then rejects a match outside this host.
const wcClosest = (host, target, sel) =>
  (typeof target?.closest === "function" && wcOwned(host, target)) ? target.closest(sel) : null;
// Dispatched on the HOST, so a listener outside this layer hears it whatever the flag
const wcEmit = (host, name, detail) => {
  host.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
};

/**
 * Tabs and code-tabs: roving tabindex, Arrow/Home/End, panel show-hide.
 * The active tab is `[aria-selected="true"]`, which is the rule the sheet
 * paints, so no state class is ever written — and none is invented either.
 */
/** Wire tab keyboard navigation and selection for a host. */
export function wireTabs(host) {
  if (!wcClaim(host, "tabs")) return;
  for (const list of wcSelfOrAll(host, ".c-tabs__list, .c-code-tabs__list")) {
    const isCode = list.classList.contains("c-code-tabs__list");
    const panelSel = isCode ? ".c-code-tabs__panel" : ".c-tabs__panel";
    // `list.contains(tab)` is the test that fails on a shadow wrapper: the list
    const tabsOf = () => wcGroup(host, list, "[role='tab']");
    const activate = (tab, focus) => {
      const tabs = tabsOf();
      if (!tab.id) tab.id = contourId("c-tab");
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        const ctrl = t.getAttribute("aria-controls");
        if (!ctrl) return;
        const panel = wcOne(host, "#" + CSS.escape(ctrl)) || document.getElementById(ctrl);
        if (panel) {
          panel.hidden = !selected;
          // A tabpanel is named by its tab: without this a screen reader
          // announces the panel with no name.
          if (selected) panel.setAttribute("aria-labelledby", t.id);
        }
      });
      const panels = wcAll(host, panelSel);
      if (panels.length) {
        const index = tabs.indexOf(tab);
        panels.forEach((p, i) => { p.hidden = i !== index; });
      }
      if (focus) try { tab.focus(); } catch (e) { /* detached mid-key */ }
      // Emit activation so consumers can observe tab changes (B3-10). The label
      const name = tab.textContent.trim() || tab.getAttribute("aria-controls") || "";
      host.dispatchEvent(new CustomEvent("contour:tab-change", { bubbles: true, composed: true, detail: { index: tabs.indexOf(tab), label: name } }));
    };
    // Same-document View Transitions (BY-24). A tab swap runs inside
    const runActivation = (tab, focus) => {
      // Keyboard activation must update aria-selected synchronously so assistive
      const can = !focus && typeof document.startViewTransition === "function"
        && !(typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (can) {
        try {
          const vt = document.startViewTransition(() => activate(tab, focus));
          if (vt && vt.ready) vt.ready.catch(() => {});
          if (vt && vt.finished) vt.finished.catch(() => {});
          return;
        }
        catch (e) { /* an in-flight transition or a private context: plain swap */ }
      }
      activate(tab, focus);
    };
    wcListen(host, "click", (e) => {
      const tab = wcClosest(host, e.target, "[role='tab']");
      if (tab && tabsOf().includes(tab)) {
        // A button nested inside a tab (a close control, say) is its own
        // target: activating the tab underneath it would be a surprise.
        const inner = e.target && e.target.closest ? e.target.closest("button") : null;
        if (inner && inner !== tab && tab.contains(inner)) return;
        runActivation(tab, false);
      }
    });
    wcListen(host, "keydown", (e) => {
      let tab = wcClosest(host, e.target, "[role='tab']");
      if (!tab && e.target && e.target.getAttribute && e.target.getAttribute("role") === "tab" && wcOwned(host, e.target)) tab = e.target;
      const tabs = tabsOf();
      const index = tabs.indexOf(tab);
      if (index < 0) return;
      const vertical = host.getAttribute("orientation") === "vertical";
      const rtl = isRtl(host);
      const move = vertical
        ? (rtl
            ? { ArrowDown: index - 1, ArrowUp: index + 1, Home: tabs.length - 1, End: 0 }
            : { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: tabs.length - 1 })
        : (rtl
            ? { ArrowRight: index - 1, ArrowLeft: index + 1, Home: tabs.length - 1, End: 0 }
            : { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 });
      if (!(e.key in move)) return;
      e.preventDefault();
      const next = tabs[(move[e.key] + tabs.length) % tabs.length];
      if (next) runActivation(next, true);
    });
    // Respect an author-marked selected tab; fall back to the first. With
    const tabs = tabsOf();
    const persist = host.getAttribute("persist");
    let restored = null;
    if (persist === "storage" && host.id) {
      try { restored = localStorage.getItem("contour-tabs:" + host.id); } catch (e) { restored = null; }
    } else if (persist === "url") {
      try {
        const params = new URLSearchParams(window.location.search);
        const v = params.get("c-tabs");
        if (v !== null) restored = v;
      } catch (e) { restored = null; }
    }
    const marked = tabs.find((t) => t.getAttribute("aria-selected") === "true");
    let first = marked || tabs[0];
    if (restored !== null) {
      const idx = parseInt(restored, 10);
      if (Number.isFinite(idx) && tabs[idx]) first = tabs[idx];
    }
    if (first) activate(first, false);
    // Persist on every subsequent activation.
    if (persist === "storage" && host.id) {
      wcTrack(host, host, "contour:tab-change", (e) => {
        try { localStorage.setItem("contour-tabs:" + host.id, String(e.detail && e.detail.index)); } catch (err) { /* quota/private mode */ }
      });
    } else if (persist === "url") {
      wcTrack(host, host, "contour:tab-change", (e) => {
        try {
          const url = new URL(window.location.href);
          url.searchParams.set("c-tabs", String(e.detail && e.detail.index));
          window.history.replaceState(null, "", url.toString());
        } catch (err) { /* no history API */ }
      });
    }
  }
}

/**
 * Segmented control: one pressed option, and `contour:change`. The guide's own
 * markup carries the option value in a `data-*-value` hook, so the event reads
 * the hook it can see and falls back to the label the reader sees.
 */
/** Wire segmented-control selection for a host. */
export function wireSegmented(host) {
  const groups = wcSelfOrAll(host, ".c-segmented");
  // The block's contract is the option class, a group role and an explicit
  const normalize = () => {
    // Who owns the pressed state. The author's `value` wins when it CHANGES — an
    const authored = host.getAttribute("value");
    const chosen = authored !== host._segAuthorValue ? authored : null;
    if (chosen !== null) host._segAuthorValue = authored;
    let seen = 0;
    for (const g of groups) {
      if (!g.hasAttribute("role")) g.setAttribute("role", "group");
      const label = host.getAttribute("label");
      if (label && !g.hasAttribute("aria-label")) g.setAttribute("aria-label", label);
      const opts = wcGroup(host, g, "button");
      seen += opts.length;
      opts.forEach((b) => {
        b.classList.add("c-segmented__option");
        b.setAttribute("aria-pressed", chosen !== null && chosen !== undefined ? String(b.dataset.value === chosen) : (b.getAttribute("aria-pressed") === "true" ? "true" : "false"));
      });
      // One tab stop for the group, on the pressed option — or the first when the
      // author chose none. Arrow keys then move it along with focus.
      const chosenOpt = opts.find((b) => b.getAttribute("aria-pressed") === "true") || opts[0];
      opts.forEach((b) => { b.tabIndex = b === chosenOpt ? 0 : -1; });
    }
    return seen;
  };
  // A classic `<script src="dist/contour-wc.js">` in `<head>` upgrades the host
  if (!normalize()) {
    if (!host._segRetryScheduled) {
      host._segRetryScheduled = true;
      setTimeout(() => { host._segRetryScheduled = false; normalize(); }, 0);
    }
  }
  if (!wcClaim(host, "segmented")) return;
  const activate = (btn) => {
    const seg = groups.find((g) => wcGroup(host, g, "button").includes(btn));
    if (!seg) return;
    // `value` is deliberately not written back to the host here: it sits in the
    wcGroup(host, seg, "button").forEach((o) => {
      const on = o === btn;
      o.setAttribute("aria-pressed", String(on));
      o.tabIndex = on ? 0 : -1;
    });
    wcEmit(host, "contour:change", { value: btn.dataset.value || btn.textContent.trim() });
  };
  wcListen(host, "click", (e) => {
    const btn = wcClosest(host, e.target, "button");
    if (!btn) return;
    activate(btn);
  });
  wcListen(host, "keydown", (e) => {
    const btn = wcClosest(host, e.target, "button");
    if (!btn) return;
    const seg = groups.find((g) => wcGroup(host, g, "button").includes(btn));
    if (!seg) return;
    const opts = wcGroup(host, seg, "button");
    navKey(e, opts, { wrap: false, homeEnd: true, rtl: isRtl(host), onNavigate: (i) => activate(opts[i]), onKey: (key) => { if (key === "Enter" || key === " ") activate(btn); } });
  });
}

/**
 * Combobox: filter, arrow-cursor the visible options, commit, dismiss outside.
 * Native `<select>` stays native elsewhere — its popup cannot be styled — so the
 * one list this file drives is the one the system does draw.
 */
/** Wire combobox filtering, keyboard nav and selection for a host. */
export function wireCombobox(host) {
  wireComboboxDocDismiss();
  const input = wcOne(host, ".c-combobox__input");
  const list = wcOne(host, ".c-combobox__list");
  if (!input || !list) return;
  const optionList = () => wcAll(host, ".c-combobox__option");

  // Roles are re-applied on every pass, not claimed once. A re-render drops the
  if (!list.id) list.id = contourId("c-combobox-list");
  list.setAttribute("role", "listbox");
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-haspopup", "listbox");
  input.setAttribute("aria-controls", list.id);
  input.setAttribute("aria-expanded", list.hasAttribute("hidden") ? "false" : "true");
  if (!input.hasAttribute("aria-autocomplete")) input.setAttribute("aria-autocomplete", "list");
  optionList().forEach((opt, i) => {
    if (!opt.id) opt.id = contourId("c-combobox-option");
    opt.setAttribute("role", "option");
    if (!opt.hasAttribute("aria-selected")) opt.setAttribute("aria-selected", "false");
  });

  // Listeners are claimed once, and they are delegated on the HOST for the same
  if (!wcClaim(host, "combobox")) return;
  const liveInput = () => wcOne(host, ".c-combobox__input");
  const liveList = () => wcOne(host, ".c-combobox__list");
  let cursor = -1;
  const mark = (visible) => {
    const field = liveInput();
    // R31-05: in a multi-select the cursor is tracked by aria-activedescendant
    // and the --active class; aria-selected is the SELECTION and must survive
    // arrowing and Escape. Only a single-select listbox conflates the two.
    const multiple = host.hasAttribute("multiple");
    visible.forEach((o, i) => {
      const on = i === cursor;
      o.classList.toggle("c-combobox__option--active", on);
      if (!multiple) o.setAttribute("aria-selected", String(on));
    });
    if (field) {
      const active = cursor >= 0 ? visible[cursor] : null;
      if (active) field.setAttribute("aria-activedescendant", active.id);
      else field.removeAttribute("aria-activedescendant");
    }
  };
  const filter = (query) => {
    const q = (query || "").toLowerCase();
    if (host._comboboxVirtual && typeof host._renderComboboxWindow === "function") {
      host._renderComboboxWindow(q, true);
      cursor = -1;
      return;
    }
    optionList().forEach((o) => { o.hidden = !!(q && !o.textContent.toLowerCase().includes(q)); });
    cursor = -1;
    // R31-24: an authored list that matches nothing used to render as an empty
    // box — indistinguishable from a list that has not loaded. The virtual
    // renderer already says "No matches"; this is the same row for the
    // authored path.
    const list = liveList();
    if (!list) return;
    const total = optionList().length;
    const visible = optionList().filter((o) => !o.hidden).length;
    const empty = list.querySelector(".c-combobox__empty");
    if (total > 0 && visible === 0) {
      if (!empty) {
        const row = document.createElement(list.tagName === "UL" || list.tagName === "OL" ? "li" : "div");
        row.className = "c-combobox__empty";
        // A listbox may only contain `option`, so the row is a disabled option
        // rather than a live region: `role="status"` here is an axe violation
        // (aria-required-children) and an option that cannot be chosen says the
        // same thing to a screen reader walking the list.
        row.setAttribute("role", "option");
        row.setAttribute("aria-disabled", "true");
        row.setAttribute("aria-selected", "false");
        row.textContent = labelText(host, "no-matches", "No matches");
        list.appendChild(row);
      }
    } else if (empty) empty.remove();
  };
  const open = () => {
    const l = liveList();
    if (!l) return;
    const field = liveInput();
    // Fixed positioning from the input rect: the list escapes any ancestor
    // overflow:hidden that would clip an absolutely-positioned list.
    if (field) {
      const r = field.getBoundingClientRect();
      l.style.position = "fixed";
      l.style.insetBlockStart = `${Math.round(r.bottom + 4)}px`;
      l.style.insetInlineStart = `${Math.round(r.left)}px`;
      l.style.insetInlineEnd = "auto";
      l.style.inlineSize = `${Math.round(r.width)}px`;
    }
    l.removeAttribute("hidden");
    if (field) field.setAttribute("aria-expanded", "true");
  };
  const close = () => {
    const l = liveList();
    if (l) l.setAttribute("hidden", "");
    const field = liveInput();
    if (field) {
      field.setAttribute("aria-expanded", "false");
      field.removeAttribute("aria-activedescendant");
    }
    cursor = -1;
    // R31-05: clear the cursor highlight, but keep the multi-select selection —
    // Escape/close must not wipe the aria-selected the consumer picked.
    const multiple = host.hasAttribute("multiple");
    optionList().forEach((o) => {
      o.classList.remove("c-combobox__option--active");
      if (!multiple) o.setAttribute("aria-selected", "false");
    });
  };
  if (host._comboboxVirtual && list && !list._contourVirtualScroll) {
    list._contourVirtualScroll = true;
    list.addEventListener("scroll", () => {
      if (typeof host._renderComboboxWindow === "function") host._renderComboboxWindow(host._comboboxQuery || "");
    }, { passive: true });
  }
  const commit = (opt) => {
    const field = liveInput();
    if (!field) return;
    if (host.hasAttribute("multiple")) {
      const now = opt.getAttribute("aria-selected") === "true";
      opt.setAttribute("aria-selected", String(!now));
      opt.classList.toggle("c-combobox__option--selected", !now);
      const selected = (host.getAttribute("value") || "").split(",").map((v) => v.trim()).filter(Boolean);
      const value = host._comboboxVirtual && host._comboboxFiltered
        ? host._comboboxFiltered.find((item) => item.index === Number(opt.dataset.optionIndex))?.value
        : (opt.dataset.optionValue != null ? opt.dataset.optionValue : opt.textContent.trim());
      const position = selected.indexOf(String(value));
      if (now && position >= 0) selected.splice(position, 1);
      if (!now && position < 0) selected.push(String(value));
      host.setAttribute("value", selected.join(","));
      if (typeof host._syncFormValue === "function") host._syncFormValue();
      wcEmit(host, "contour:select", { value: selected });
      field.focus();
      return;
    }
    // Commit the option's value, not its label: the field shows the label, the
    // form submits the value, and `contour:select` carries the value.
    const value = opt.dataset.optionValue != null ? opt.dataset.optionValue : opt.textContent.trim();
    field.value = opt.textContent;
    host.setAttribute("value", value);
    if (typeof host._syncFormValue === "function") host._syncFormValue();
    wcEmit(host, "contour:select", { value });
    close();
    field.focus();
  };

  // `input` and `focus` do not both bubble out of a shadow root in the same way,
  const isField = (target) => wcClosest(host, target, ".c-combobox__input") !== null;
  wcListen(host, "input", (e) => {
    if (!isField(e.target)) return;
    host._comboboxQuery = e.target.value;
    filter(e.target.value);
    open();
    // The form-value event (BY-44) rides on the same interaction; the shadow
    // wrappers share this behaviour but have no `_emitForm`, so guard it.
    if (typeof host._emitForm === "function") host._emitForm("contour:input");
  });
  wcListen(host, "focusin", (e) => {
    if (!isField(e.target)) return;
    filter(e.target.value);
    open();
  });
  wcListen(host, "keydown", (e) => {
    if (!isField(e.target)) return;
    const visible = optionList().filter((o) => !o.hidden);
    if (e.key === "ArrowDown") { e.preventDefault(); cursor = Math.min(cursor + 1, visible.length - 1); mark(visible); }
    else if (e.key === "ArrowUp") { e.preventDefault(); cursor = Math.max(cursor - 1, 0); mark(visible); }
    else if (e.key === "Home") { e.preventDefault(); cursor = 0; mark(visible); }
    else if (e.key === "End") { e.preventDefault(); cursor = Math.max(0, visible.length - 1); mark(visible); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (cursor >= 0 && visible[cursor]) commit(visible[cursor]); }
    else if (e.key === "Escape") close();
  });
  wcListen(host, "click", (e) => {
    const opt = wcClosest(host, e.target, ".c-combobox__option");
    if (opt) { commit(opt); return; }
    if (!wcOwned(host, e.target) || !host.contains(e.target)) close();
  });
}

// Outside-click dismissal for comboboxes. A single document listener is cheaper and
let _comboboxDocWired = false;
function wireComboboxDocDismiss() {
  if (_comboboxDocWired) return;
  _comboboxDocWired = true;
  document.addEventListener("click", (e) => {
    for (const host of document.querySelectorAll("contour-combobox, contour-shadow-combobox")) {
      const list = host.shadowRoot ? host.shadowRoot.querySelector(".c-combobox__list") : host.querySelector(".c-combobox__list");
      const input = host.shadowRoot ? host.shadowRoot.querySelector(".c-combobox__input") : host.querySelector(".c-combobox__input");
      if (!list || list.hasAttribute("hidden")) continue;
      const root = host.shadowRoot || host;
      if (root.contains(e.target)) continue;
      list.setAttribute("hidden", "");
    }
  });
}

/**
 * The tree items a keyboard reader can actually reach. A collapsed branch carries
 * `hidden`, and a hidden element is not focusable, so a tab stop placed on one is
 * a stop the reader never arrives at — measured when this was missed: ArrowDown
 * left focus where it was and moved the only stop onto a hidden child.
 */
const visibleStops = (host) => wcAll(host, ".c-tree__toggle, .c-tree__leaf").filter((el) => !el.closest(".c-tree__children[hidden]"));

/** Tree: one toggle per branch, and `contour:toggle` so a page can persist it. */
/** Wire tree toggle and keyboard navigation for a host. */
export function wireTree(host) {
  // The ARIA shape and the tab stop are re-applied on every pass, before the
  const nodes = () => wcAll(host, ".c-tree__node");
  const rootList = wcSelfOrAll(host, "ul.c-tree")[0];
  if (rootList && !rootList.hasAttribute("role")) rootList.setAttribute("role", "tree");
  wcAll(host, ".c-tree__children").forEach((ul) => {
    if (!ul.hasAttribute("role")) ul.setAttribute("role", "group");
  });
  const levelOf = (node) => {
    let level = 1;
    for (let p = node.parentElement; p; p = p.parentElement) if (p.classList && p.classList.contains("c-tree__children")) level++;
    return level;
  };
  nodes().forEach((node) => {
    if (node.getAttribute("role") !== "treeitem") node.setAttribute("role", "treeitem");
    node.setAttribute("aria-level", String(levelOf(node)));
    const row = node.querySelector(":scope > .c-tree__row");
    if (row) node.setAttribute("aria-expanded", row.querySelector(":scope > .c-tree__toggle")?.getAttribute("aria-expanded") || "false");
    else if (node.hasAttribute("aria-expanded")) node.removeAttribute("aria-expanded");
  });
  // Exactly one tab stop. The author's own `tabindex="0"` is the choice, then the
  const stops = visibleStops(host);
  const authored = stops.find((el) => el.getAttribute("tabindex") === "0");
  const active = authored || stops.find((el) => el === document.activeElement) || stops[0];
  stops.forEach((el) => el.setAttribute("tabindex", el === active ? "0" : "-1"));
  // Hidden items are taken out of the sequence entirely, not left at whatever
  // value a previous pass gave them.
  wcAll(host, ".c-tree__toggle, .c-tree__leaf").forEach((el) => {
    if (!stops.includes(el)) el.setAttribute("tabindex", "-1");
  });

  if (!wcClaim(host, "tree")) return;
  // Checkbox selection (F-08): track checked nodes and emit contour:select.
  host._selectedTree = host._selectedTree || new Set();
  let lastTreeIndex = -1;
  let treeModShift = false;
  let treeModCtrl = false;
  wcListen(host, "pointerdown", (e) => {
    treeModShift = Boolean(e.shiftKey);
    treeModCtrl = Boolean(e.ctrlKey || e.metaKey);
  });
  wcListen(host, "keydown", (e) => {
    treeModShift = Boolean(e.shiftKey);
    treeModCtrl = Boolean(e.ctrlKey || e.metaKey);
  });
  wcListen(host, "change", (e) => {
    const cb = e.target && e.target.closest ? e.target.closest(".c-tree__select") : null;
    if (!cb || !host.contains(cb)) return;
    const cbs = Array.from(host.querySelectorAll(".c-tree__select"));
    const idx = cbs.indexOf(cb);
    const nodeOf = (el) => el && el.closest ? el.closest(".c-tree__node") : null;
    const pathOf = (el) => { const n = nodeOf(el); return n && n.dataset ? n.dataset.path : null; };
    const path = pathOf(cb);
    const shift = Boolean(e.shiftKey || treeModShift);
    const mod = Boolean(e.ctrlKey || e.metaKey || treeModCtrl);
    treeModShift = false;
    treeModCtrl = false;
    if (shift && lastTreeIndex >= 0) {
      const from = Math.min(lastTreeIndex, idx);
      const to = Math.max(lastTreeIndex, idx);
      for (let i = from; i <= to; i++) {
        cbs[i].checked = cb.checked;
        const p = pathOf(cbs[i]);
        if (p) { if (cb.checked) host._selectedTree.add(p); else host._selectedTree.delete(p); }
      }
    } else if (!mod) {
      // single select: clear others unless ctrl
      if (cb.checked) {
        cbs.forEach((c, i) => {
          if (i !== idx && c.checked) {
            c.checked = false;
            const p = pathOf(c);
            if (p) host._selectedTree.delete(p);
          }
        });
      }
      if (path) { if (cb.checked) host._selectedTree.add(path); else host._selectedTree.delete(path); }
    } else {
      if (path) { if (cb.checked) host._selectedTree.add(path); else host._selectedTree.delete(path); }
    }
    lastTreeIndex = idx;
    wcEmit(host, "contour:select", { paths: Array.from(host._selectedTree) });
  });
  // Drag-and-drop (F-08): nodes are draggable; drop emits contour:move.
  wcAll(host, ".c-tree__node, .c-tree__leaf").forEach((n) => { if (!n.hasAttribute("draggable")) n.setAttribute("draggable", "true"); });
  let dragLabel = null;
  wcListen(host, "dragstart", (e) => {
    const node = wcClosest(host, e.target, ".c-tree__node, .c-tree__leaf");
    if (!node) return;
    dragLabel = (node.textContent || "").trim().slice(0, 120);
    if (e.dataTransfer) { e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", dragLabel); } catch (err) {} }
  });
  wcListen(host, "dragover", (e) => {
    const node = wcClosest(host, e.target, ".c-tree__node, .c-tree__leaf");
    if (!node) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
  });
  wcListen(host, "drop", (e) => {
    const node = wcClosest(host, e.target, ".c-tree__node, .c-tree__leaf");
    if (!node || !dragLabel) return;
    e.preventDefault();
    const toLabel = (node.textContent || "").trim().slice(0, 120);
    if (toLabel && toLabel !== dragLabel) {
      wcEmit(host, "contour:move", { from: dragLabel, to: toLabel });
    }
    dragLabel = null;
  });
  // Expanded-state persistence (BY-49), one path per component like tabs:
  const persist = host.getAttribute("persist");
  if (persist === "storage" && host.id) {
    try {
      const saved = localStorage.getItem("contour-tree:" + host.id);
      if (saved !== null) {
        const labels = JSON.parse(saved);
        if (Array.isArray(labels)) {
          const want = new Set(labels.map((l) => String(l)));
          wcAll(host, ".c-tree__row").forEach((row) => {
            const currentToggle = row.querySelector(":scope > .c-tree__toggle");
            if (currentToggle?.getAttribute("aria-expanded") === "true") return;
            const label = (row.textContent || "").trim().slice(0, 120);
            if (!want.has(label)) return;
            const toggle = row.querySelector(":scope > .c-tree__toggle");
            if (!toggle) return;
            const node = row.closest(".c-tree__node");
            const children = node ? node.querySelector(":scope > .c-tree__children") : null;
            toggle.setAttribute("aria-expanded", "true");
            if (node) node.setAttribute("aria-expanded", "true");
            if (children) children.removeAttribute("hidden");
          });
        }
      }
    } catch (e) { /* private mode / malformed: keep the authored state */ }
  } else if (persist === "url") {
    try {
      const v = new URLSearchParams(window.location.search).get("c-tree");
      if (v !== null) {
        const labels = JSON.parse(v);
        if (Array.isArray(labels)) {
          const want = new Set(labels.map((l) => String(l)));
          wcAll(host, ".c-tree__row").forEach((row) => {
            const currentToggle = row.querySelector(":scope > .c-tree__toggle");
            if (currentToggle?.getAttribute("aria-expanded") === "true") return;
            const label = (row.textContent || "").trim().slice(0, 120);
            if (!want.has(label)) return;
            const toggle = row.querySelector(":scope > .c-tree__toggle");
            if (!toggle) return;
            const node = row.closest(".c-tree__node");
            const children = node ? node.querySelector(":scope > .c-tree__children") : null;
            toggle.setAttribute("aria-expanded", "true");
            if (node) node.setAttribute("aria-expanded", "true");
            if (children) children.removeAttribute("hidden");
          });
        }
      }
    } catch (e) { /* malformed param: keep the authored state */ }
  }
  const toggleNode = (toggle) => {
    const wasOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!wasOpen));
    const row = toggle.closest(".c-tree__row") || toggle.parentElement;
    const node = toggle.closest(".c-tree__node");
    const children = node ? node.querySelector(":scope > .c-tree__children") : null;
    if (children) {
      if (wasOpen) {
        if (supportsUntilFound()) children.setAttribute("hidden", "until-found");
        else children.hidden = true;
      } else {
        children.removeAttribute("hidden");
      }
    }
    if (node) node.setAttribute("aria-expanded", String(!wasOpen));
    wcEmit(host, "contour:toggle", { open: !wasOpen, label: (row ? row.textContent : "").trim().slice(0, 120) });
    // Persist expanded state (BY-49): collect all currently-open rows.
    if (persist === "storage" && host.id) {
      try {
        const open = [];
        wcAll(host, ".c-tree__row").forEach((r) => {
          const toggle = r.querySelector(":scope > .c-tree__toggle");
          if (toggle?.getAttribute("aria-expanded") === "true") open.push((r.textContent || "").trim().slice(0, 120));
        });
        localStorage.setItem("contour-tree:" + host.id, JSON.stringify(open));
      } catch (e) {}
    } else if (persist === "url") {
      try {
        const open = [];
        wcAll(host, ".c-tree__row").forEach((r) => {
          const toggle = r.querySelector(":scope > .c-tree__toggle");
          if (toggle?.getAttribute("aria-expanded") === "true") open.push((r.textContent || "").trim().slice(0, 120));
        });
        const url = new URL(window.location.href);
        url.searchParams.set("c-tree", JSON.stringify(open));
        window.history.replaceState(null, "", url.toString());
      } catch (e) {}
    }
  };
  const branchOf = (el) => (el.classList && el.classList.contains("c-tree__toggle") ? el : null);
  const stopsOf = () => visibleStops(host);
  // The kept element takes the single stop; every other item — visible or hidden —
  // is dropped to -1, so opening a branch cannot leave two stops behind.
  const rove = (keep) => {
    wcAll(host, ".c-tree__toggle, .c-tree__leaf").forEach((el) => el.setAttribute("tabindex", el === keep ? "0" : "-1"));
  };
  // R24-17: virtual trees render from host._expanded (a Set of paths), so a
  const virtualToggle = (toggle, open) => {
    const nodeEl = toggle.closest(".c-tree__node");
    const path = nodeEl && nodeEl.dataset ? nodeEl.dataset.path : null;
    if (path && host._expanded) { if (open) host._expanded.add(path); else host._expanded.delete(path); }
    const s = host._treeRoot;
    if (s) {
      host._treeScrollTop = s.scrollTop || 0;
      host._renderWindow(s, host._treeScrollTop);
      try { s.scrollTop = host._treeScrollTop; } catch (err) {}
      const again = path ? s.querySelector('.c-tree__node[data-path="' + path + '"] > .c-tree__row > .c-tree__toggle') : null;
      if (again) { again.focus(); rove(again); }
    }
    if (host._persistExpanded) host._persistExpanded();
  };
  wcListen(host, "click", (e) => {
    // Virtual trees are handled by ContourTree's own click handler in
    if (host.hasAttribute("virtual")) return;
    let toggle = wcClosest(host, e.target, ".c-tree__toggle");
    if (!toggle) {
      const row = wcClosest(host, e.target, ".c-tree__row");
      if (row) toggle = row.querySelector(":scope > .c-tree__toggle");
    }
    if (!toggle) return;
    e.preventDefault();
    e.stopPropagation();
    toggleNode(toggle);
  });
  wcListen(host, "focusin", (e) => {
    // Roving the tab stop with focus, so the tree is one Tab and not N.
    if (!wcClosest(host, e.target, ".c-tree__toggle, .c-tree__leaf")) return;
    rove(e.target);
  });
  wcListen(host, "keydown", (e) => {
    const toggle = wcClosest(host, e.target, ".c-tree__toggle, .c-tree__leaf");
    if (!toggle) return;
    const items = stopsOf();
    const idx = items.indexOf(toggle);
    if (e.key === "Enter" || e.key === " ") {
      const branch = branchOf(toggle);
      if (branch) {
        e.preventDefault();
        if (host.hasAttribute("virtual")) {
          // Virtual trees own their model + re-render; drive it directly.
          virtualToggle(branch, branch.getAttribute("aria-expanded") !== "true");
        } else {
          toggleNode(branch);
        }
        return;
      }
      // R24-73: keyboard selection of a leaf matches clicking its checkbox, so
      // click and keyboard behave consistently.
      if (host.hasAttribute("selectable")) {
        const leaf = toggle.classList.contains("c-tree__leaf") ? toggle : toggle.closest(".c-tree__leaf");
        const cb = leaf ? leaf.querySelector(".c-tree__select") : null;
        if (cb) {
          e.preventDefault();
          cb.click();
        }
      }
      return;
    }
    // Right opens a branch, Left closes it — the pair a tree reader expects, and
    // the only way to reach a collapsed branch's children without a mouse.
    if (e.key === "ArrowRight") {
      const branch = branchOf(toggle);
      const closed = branch && branch.getAttribute("aria-expanded") === "false";
      e.preventDefault();
      if (closed) {
        if (host.hasAttribute("virtual")) {
          virtualToggle(branch, true);
        } else {
          toggleNode(branch);
          rove(toggle);
        }
      }
      else { const next = items[idx + 1]; if (next) { next.focus(); rove(next); } }
      return;
    }
    if (e.key === "ArrowLeft") {
      const branch = branchOf(toggle);
      if (branch && branch.getAttribute("aria-expanded") === "true") {
        e.preventDefault();
        if (host.hasAttribute("virtual")) {
          virtualToggle(branch, false);
        } else {
          toggleNode(branch);
          rove(toggle);
        }
      } else {
        const parent = toggle.closest(".c-tree__children");
        const owner = parent ? parent.closest(".c-tree__node") : null;
        const up = owner ? owner.querySelector(":scope > .c-tree__row > .c-tree__toggle") : null;
        if (up) { e.preventDefault(); up.focus(); rove(up); }
      }
      return;
    }
    navKey(e, items, { wrap: false, homeEnd: true, onNavigate: (i) => rove(items[i]) });
  });
}

/** Menu: roving focus over items, `contour:select` from key or pointer. */
/** Wire menu keyboard navigation and selection for a host. */
export function wireMenu(host) {
  // R24-37: include menuitemcheckbox and menuitemradio in the selector.
  const SEL = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";
  wcAll(host, SEL).forEach((it) => { if (!it.hasAttribute("tabindex")) it.setAttribute("tabindex", it.getAttribute("aria-disabled") === "true" ? "-1" : "-1"); });
  const all = () => wcAll(host, SEL);
  if (!all().some((it) => it.getAttribute("tabindex") === "0") && all().length) {
    const first = all().find((it) => it.getAttribute("aria-disabled") !== "true");
    if (first) first.setAttribute("tabindex", "0");
  }
  if (!wcClaim(host, "menu")) return;

  const submenusOf = (item) => item.querySelector(":scope > ul.c-menu, :scope > .c-menu");
  const closeAllSubmenus = () => {
    wcAll(host, "[aria-haspopup='menu']").forEach((it) => it.setAttribute("aria-expanded", "false"));
  };

  wcListen(host, "keydown", (e) => {
    const its = all().filter((it) => it.getAttribute("aria-disabled") !== "true");
    if (!its.length) return;
    const index = its.indexOf(e.target);
    const target = index >= 0 ? its[index] : null;
    const sub = target ? submenusOf(target) : null;

    // Submenu open (F-02): ArrowRight / Enter on a haspopup item opens it.
    if (target && target.getAttribute("aria-haspopup") === "menu" && (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ")) {
      if (sub) {
        e.preventDefault();
        closeAllSubmenus();
        target.setAttribute("aria-expanded", "true");
        const firstSub = sub.querySelector("[role='menuitem']");
        if (firstSub) { firstSub.setAttribute("tabindex", "0"); try { firstSub.focus(); } catch (err) {} }
        return;
      }
    }
    // Submenu close: ArrowLeft / Escape.
    if (e.key === "ArrowLeft" || e.key === "Escape") {
      const parent = target ? target.closest("ul.c-menu") : null;
      // find the haspopup ancestor item
      let ancestor = null;
      if (target) {
        const ul = target.parentElement && target.parentElement.tagName === "UL" ? target.parentElement : null;
        // walk up to find a li with aria-haspopup whose submenu contains target
        let node = target.parentElement;
        while (node && node !== host) {
          if (node.getAttribute && node.getAttribute("aria-haspopup") === "menu" && node.contains(target) && node !== target) { ancestor = node; break; }
          node = node.parentElement;
        }
      }
      if (ancestor) {
        e.preventDefault();
        ancestor.setAttribute("aria-expanded", "false");
        try { ancestor.focus(); } catch (err) {}
        return;
      }
      if (e.key === "Escape") {
        closeAllSubmenus();
      }
    }

    navKey(e, its, { wrap: true, homeEnd: true, onKey: () => { if (e.key === "Enter" || e.key === " ") { const idx = its.indexOf(document.activeElement); if (idx >= 0 && !(target && target.getAttribute("aria-haspopup") === "menu")) { const role = its[idx].getAttribute("role"); if (role === "menuitemcheckbox" || role === "menuitemradio") { const checked = its[idx].getAttribute("aria-checked") === "true"; if (role === "menuitemradio") its.forEach((x) => { if (x !== its[idx] && x.getAttribute("role") === "menuitemradio") x.setAttribute("aria-checked", "false"); }); its[idx].setAttribute("aria-checked", String(!checked)); wcEmit(host, "contour:select", { index: idx, label: its[idx].textContent.trim(), checked: !checked }); } else { wcEmit(host, "contour:select", { index: idx, label: its[idx].textContent.trim() }); } closeAllSubmenus(); } } } });
    // Typeahead (F-21): printable char jumps to the first item whose label
    // starts with the typed character.
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const ch = e.key.toLowerCase();
      const match = its.findIndex((it) => (it.textContent || "").trim().toLowerCase().startsWith(ch));
      if (match >= 0) { e.preventDefault(); its[match].focus(); }
    }
  });
  wcListen(host, "click", (e) => {
    const item = wcClosest(host, e.target, SEL);
    if (!item) return;
    if (item.getAttribute("aria-disabled") === "true") return;
    // R24-37: toggle aria-checked on checkbox/radio items.
    const role = item.getAttribute("role");
    if (role === "menuitemcheckbox" || role === "menuitemradio") {
      const checked = item.getAttribute("aria-checked") === "true";
      if (role === "menuitemradio") {
        all().forEach((x) => { if (x !== item && x.getAttribute("role") === "menuitemradio") x.setAttribute("aria-checked", "false"); });
      }
      item.setAttribute("aria-checked", String(!checked));
      wcEmit(host, "contour:select", { index: all().indexOf(item), label: item.textContent.trim(), checked: !checked });
      return;
    }
    // Toggle submenu on click for haspopup items.
    if (item.getAttribute("aria-haspopup") === "menu") {
      const sub = submenusOf(item);
      if (sub) {
        const open = item.getAttribute("aria-expanded") === "true";
        closeAllSubmenus();
        item.setAttribute("aria-expanded", open ? "false" : "true");
        return;
      }
    }
    const index = all().indexOf(item);
    if (index >= 0) {
      wcEmit(host, "contour:select", { index, label: item.textContent.trim() });
      closeAllSubmenus();
      // close-on-select: if the menu is a popover, hide it.
      if (typeof host.hidePopover === "function") { try { host.hidePopover(); } catch (e) {} }
    }
  });
}

/** Pagination: `[aria-current="page"]` is the state the sheet paints. */
/** Wire pagination controls for a host. */
export function wirePagination(host) {
  wcAll(host, ".c-pagination__link").forEach((b) => { if (!b.hasAttribute("tabindex")) b.setAttribute("tabindex", "0"); });
  if (!wcClaim(host, "pagination")) return;
  const activate = (btn) => {
    const page = parseInt(btn.textContent, 10);
    if (!Number.isFinite(page)) return;
     wcAll(host, ".c-pagination__link").forEach((b) => {
       if (parseInt(b.textContent, 10) === page) b.setAttribute("aria-current", "page");
       else b.removeAttribute("aria-current");
     });
     host.setAttribute("page", String(page));
     wcEmit(host, "contour:page", { page });
    if (host.getAttribute("persist") === "storage" && host.id) {
      try { localStorage.setItem("contour-pagination:" + host.id, String(page)); } catch (e) {}
    } else if (host.getAttribute("persist") === "url") {
      try { const url = new URL(window.location.href); url.searchParams.set("c-pagination", String(page)); window.history.replaceState(null, "", url.toString()); } catch (e) {}
    }
  };
   wcListen(host, "click", (e) => {
     const btn = wcClosest(host, e.target, ".c-pagination__link");
     if (!btn) return;
     e.preventDefault();
     const action = btn.getAttribute("data-action");
     if (action === "prev" || action === "next") {
       const links = wcAll(host, ".c-pagination__link").filter((b) => !b.getAttribute("data-action"));
       const cur = links.find((b) => b.getAttribute("aria-current") === "page");
       const curPage = cur ? (parseInt(cur.textContent, 10) || 1) : 1;
       const page = action === "prev" ? Math.max(1, curPage - 1) : Math.min(links.length, curPage + 1);
       const target = links.find((b) => parseInt(b.textContent, 10) === page);
       if (target) { activate(target); return; }
     }
      activate(btn);
    });
  wcListen(host, "keydown", (e) => {
    const btn = wcClosest(host, e.target, ".c-pagination__link");
    if (!btn) return;
    const links = wcAll(host, ".c-pagination__link");
    const idx = links.indexOf(btn);
    let next = -1;
    const rtl = isRtl(host);
    if (e.key === "ArrowRight") next = rtl ? Math.max(idx - 1, 0) : Math.min(idx + 1, links.length - 1);
    else if (e.key === "ArrowLeft") next = rtl ? Math.min(idx + 1, links.length - 1) : Math.max(idx - 1, 0);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = links.length - 1;
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(btn); return; }
     if (next >= 0 && next !== idx) { e.preventDefault(); links[next].focus(); }
   });
 }
 
 /**
 * Copy. `.c-code__copy` copies its block, `.c-install__copy` its command — one
 * handler because both need the same three things: the text, the clipboard, and
 * a `contour:copy` a page can toast from when the clipboard is denied.
 */
/** Wire copy-to-clipboard behaviour for a host. */
export function wireCopy(host) {
  if (!wcClaim(host, "copy")) return;
  wcListen(host, "click", (e) => {
    const btn = wcClosest(host, e.target, ".c-code__copy, .c-install__copy");
    if (!btn) return;
    const owner = wcClosest(host, btn, ".c-code") || wcClosest(host, btn, ".c-install") || host;
    const src = owner.querySelector("code, .c-install__command");
    // A numbered block carries its gutter as elements inside the <code>, so
    const readSource = (el) => {
      const lines = el && el.querySelectorAll ? el.querySelectorAll(".c-code__line") : null;
      if (!lines || !lines.length) return el ? el.textContent || "" : "";
      return Array.from(lines).map((l) => Array.from(l.childNodes)
        .filter((n) => !(n.classList && n.classList.contains("c-code__line-number")))
        .map((n) => n.textContent).join("")).join("\n");
    };
    const text = readSource(src) || (src ? "" : owner.textContent) || "";
    // The confirmation is the one the system script paints for the guide's own
    const confirm = (ok) => {
      const icon = btn.querySelector("use");
      const originalHref = icon && icon.getAttribute("href");
      const originalLabel = btn.getAttribute("aria-label") || btn.title || "";
      if (ok && icon) icon.setAttribute("href", "#i-check");
      btn.setAttribute("aria-label", ok ? "Copied" : "Copy failed");
      btn.dataset.copied = String(ok);
      const timer = setTimeout(() => {
        if (!btn.isConnected) return;
        if (icon && originalHref) icon.setAttribute("href", originalHref);
        btn.setAttribute("aria-label", originalLabel);
        delete btn.dataset.copied;
        btn._copyTimer = null;
      }, 1600);
      if (btn._copyTimer) clearTimeout(btn._copyTimer);
      btn._copyTimer = timer;
    };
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
    doCopy().then((ok) => confirm(ok));
    wcEmit(host, "contour:copy", { text });
  });
}

/**
 * Removable things: a tag, a filter pill, and the empty state's retry. The
 * affordance is the control's job to remove and to say so; keeping the node in
 * sync with the event is what makes the two copies of this rule agree.
 */
/** Wire removable-item (chip/tag) dismissal for a host. */
export function wireRemovable(host) {
  if (!wcClaim(host, "removable")) return;
  wcListen(host, "click", (e) => {
    const drop = (node) => { if (node && node.parentNode) node.parentNode.removeChild(node); };
    const tagBtn = wcClosest(host, e.target, ".c-tag__remove");
    if (tagBtn) {
      e.preventDefault();
      const tag = wcClosest(host, tagBtn, ".c-tag");
      wcEmit(host, "contour:remove", { label: (tag && tag.getAttribute("label")) || (tag ? tag.textContent.trim() : "") });
      drop(tag);
      return;
    }
    const pillBtn = wcClosest(host, e.target, ".c-filter-pill__remove");
    if (pillBtn) {
      e.preventDefault();
      const pill = wcClosest(host, pillBtn, ".c-filter-pill");
      wcEmit(host, "contour:remove", { key: pill && pill.getAttribute("key"), value: pill && pill.getAttribute("value") });
      drop(pill);
      return;
    }
    if (wcClosest(host, e.target, "[data-empty-action]")) {
      wcEmit(host, "contour:empty-action", { state: host.getAttribute("state") || "empty" });
    }
    const alertClose = wcClosest(host, e.target, ".c-alert__close");
    if (alertClose) {
      e.preventDefault();
      wcEmit(host, "contour:close", {});
      if (host.shadowRoot ? host.shadowRoot.contains(alertClose) : true) {
        try { host.remove(); } catch (err) {}
      }
      return;
    }
    const calloutClose = wcClosest(host, e.target, ".c-callout__close");
    if (calloutClose) {
      e.preventDefault();
      wcEmit(host, "contour:close", {});
      try { host.remove(); } catch (err) {}
      return;
    }
  });
}

// Modal containment for the light dialog family (BY-46). A native <dialog> in
const modalDepth = { n: 0 };
let modalSavedOverflow = null;
let modalSavedX = 0;
let modalSavedY = 0;
const modalInerted = new Set();
const modalStack = [];
let modalTrapWired = false;
// R24-15: per-host inert tracking. When modal B opens on top of modal A,
const modalInertedBy = new Map(); // host -> Set of inerted siblings

function modalFocusables(host) {
  return Array.from(host.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"))
    .filter((el) => !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true");
}

function modalTrapHandler(e) {
  if (e.key !== "Tab") return;
  const host = modalStack[modalStack.length - 1];
  if (!host) return;
  const f = modalFocusables(host);
  if (!f.length) { e.preventDefault(); return; }
  const first = f[0];
  const last = f[f.length - 1];
  const active = document.activeElement;
  if (e.shiftKey) {
    if (active === first || !host.contains(active)) { e.preventDefault(); last.focus(); }
  } else {
    if (active === last) { e.preventDefault(); first.focus(); }
  }
}

/** Contain focus within a modal host while open. */
export function modalContain(host, open) {
  if (open) {
    if (modalDepth.n === 0) {
      // The lock itself clamps the scroll (overflow:hidden on the scroller),
      modalSavedX = window.scrollX;
      modalSavedY = window.scrollY;
      modalSavedOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
    }
    modalDepth.n += 1;
    modalStack.push(host);
    if (modalDepth.n === 1 && !modalTrapWired) {
      modalTrapWired = true;
      document.addEventListener("keydown", modalTrapHandler);
    }
    // An ancestor cannot be inert (it would inert the whole subtree); the
    const inerted = new Set();
    for (let el = host; el && el !== document.body; el = el.parentElement) {
      for (const sib of el.parentElement.children) {
        if (sib === el || sib.inert) continue;
        sib.inert = true;
        inerted.add(sib);
      }
    }
    modalInertedBy.set(host, inerted);
  } else {
    const idx = modalStack.lastIndexOf(host);
    if (idx >= 0) modalStack.splice(idx, 1);
    modalDepth.n = Math.max(0, modalDepth.n - 1);
    // Release only the siblings THIS host inerted (R24-15). A lower modal's
    // siblings stay inert while it is still open.
    const inerted = modalInertedBy.get(host);
    if (inerted) {
      for (const el of inerted) { el.inert = false; modalInerted.delete(el); }
      modalInertedBy.delete(host);
    }
    if (modalDepth.n === 0) {
      // Final cleanup: release anything still inerted (should be empty, but
      // guards against a host removed without a close).
      for (const el of modalInerted) el.inert = false;
      modalInerted.clear();
      document.documentElement.style.overflow = modalSavedOverflow || "";
      window.scrollTo(modalSavedX, modalSavedY);
      if (modalTrapWired) {
        document.removeEventListener("keydown", modalTrapHandler);
        modalTrapWired = false;
      }
    }
  }
}

/* ============================================================================
   CONTOUR — data state and remote loading
   ----------------------------------------------------------------------------
   One implementation of the four data states (`empty`, `loading`, `error`,
   `skeleton`) and of the remote source (`src`, plus `lazy`, `refresh`,
   `timeout`).

   Before this file the same forty-line block was written into eight fragments by
   hand — 6 copies in `content.mjs`, 8 in `data.mjs`, 20 in `map.mjs`, 14 in
   `navigation.mjs` — and every copy carried the same defects, measured in
   Chromium against `dist/contour-wc.js` built at 7d75b3d (probe
   `tmp/wc9/probe.mjs`, 2026-10-27):

     1. a host with `src` painted `"Loading…Loading…"` — two nodes — because the
        copy re-rendered by calling `attributeChangedCallback` from inside
        `render()`, which on the connect path is a synchronous nested render;
     2. a 404 and a malformed body both landed on the EMPTY state
        (`{"empty":1,"error":0,"text":"No data"}`), so the component claimed it had
        no data when in fact it had failed to fetch it;
     3. nothing aborted the request: a host removed mid-flight kept
        `loadingAfterDetach: 2` stale nodes and was still written to;
     4. the state was styled by an inline `style.color`, which beat the CSS rule
        written beside it in the same commit, so the rule was dead — and 33
        generated `c-*__skeleton` names had no rule anywhere.

   Three rules fall out of that, and they are the whole design here.

   Presentation belongs to the sheet. Nothing in this file writes a `style`
   attribute; a state node carries the block-scoped element class the system
   already defines (`c-readout__loading` — 102 of those exist in `src/css/`), so a
   generated class is never one the system cannot style.

   A state is not a live region. `role="alert"` on a node that is inserted already
   carrying text is exactly what `tools/audit/contrast-and-aria.mjs` refuses: it
   scans every `[role="status"],[role="alert"],[aria-live]` whose text is non-empty
   at load, because such a region has no change left to announce. So the widget
   says `aria-busy` while it works and nothing at all when it has failed. A
   consumer that wants the failure spoken routes `contour:error` to the page's own
   `#toast-host`, which is present and empty for that purpose.

   The loader is shared per URL, not per host: a dashboard that mounts forty
   chrome widgets against one endpoint should ask it once. That is also why the
   abort belongs to the last host out, not the first — see `leaveRequest`.
   ========================================================================= */

// Copy. A component overrides any of these through its own attribute, because a
/** Fallback state copy used when remote data is unavailable. */
export const STATE_FALLBACK = {
  empty: "No data",
  chart: "No data",
  contour: "No field",
  dropdown: "No options",
  loading: "Loading…",
  error: "Could not load.",
};

/**
 * Resolve a state label for a host (R18-63). A consumer supplies a `labels`
 * JSON attribute (e.g. `labels='{"loading":"Chargement…"}'`); it is merged over
 * the English default, so a partial object localises only the keys it names.
 * A malformed attribute is ignored rather than thrown — a bad label must not
 * take the widget down. Returns the default when no override is present.
 */
export function stateLabel(host, key) {
  const fallback = STATE_FALLBACK[key] || key;
  const raw = host && host.getAttribute ? host.getAttribute("labels") : null;
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && typeof parsed[key] === "string" && parsed[key]) return parsed[key];
  } catch (e) { /* a malformed labels attribute is ignored, not fatal */ }
  return fallback;
}

// One in-flight request per URL, shared by every host that asked for it.
const remoteInflight = new Map();
// The last result per URL, so a re-mounted host paints instead of re-asking. A
const REMOTE_CACHE_MAX = 64;
const remoteCache = new Map();

function cacheResult(src, data) {
  if (remoteCache.size >= REMOTE_CACHE_MAX) remoteCache.delete(remoteCache.keys().next().value);
  remoteCache.set(src, data);
}

function setStatus(host, status) {
  host._remoteStatus = status;
  if (status !== "error") host._remoteError = null;
  // `aria-busy` is the platform's own word for "this region is mid-update", it is
  if (status === "loading") host.setAttribute("aria-busy", "true");
  else host.removeAttribute("aria-busy");
  // The same status drives the `:state(data-loading)` custom state (BY-32): a
  if (typeof host._setCustomState === "function") host._setCustomState("data-loading", status === "loading");
}

function emitState(host, name, detail) {
  host.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
}

function countOf(data) {
  if (Array.isArray(data)) return data.length;
  if (data && typeof data === "object") return Object.keys(data).length;
  return data === null || data === undefined ? 0 : 1;
}

/**
 * Leave a shared request. The host stops listening, and if it was the last host
 * that cared, the request itself is cancelled.
 *
 * This is why the abort is not simply `onDispose(host, () => controller.abort())`:
 * with a shared URL, the first widget to be removed from the page would cancel the
 * request its nine siblings are still waiting on, and the defect would look like a
 * network failure that only happens on a dashboard.
 */
function leaveRequest(host) {
  const entry = host._remoteEntry;
  host._remoteEntry = null;
  if (!entry) return;
  entry.hosts.delete(host);
  if (entry.hosts.size === 0 && entry.controller) entry.controller.abort();
}

/**
 * Ask for `src`, and report whether the host is waiting on it.
 *
 * `fields` are the attributes the payload may feed, in the order the component
 * prefers them. Reads nothing and writes nothing the component paints — the
 * values come back through `remoteData`.
 */
/** Load remote data for the given fields on a host. */
export function loadRemote(host, fields) {
  const src = host.getAttribute("src");
  if (!src) {
    leaveRequest(host);
    setStatus(host, host._remoteData !== undefined ? "ready" : "idle");
    return;
  }
  remoteRefresh(host);
  const wanted = typeof fields === "string" ? [fields] : fields;
  // An authored attribute wins outright: the component must not fetch over the top
  // of markup the author wrote.
  if (wanted.every((f) => host.getAttribute(f) !== null)) {
    leaveRequest(host);
    setStatus(host, "ready");
    return;
  }
  // A host below the fold must not compete with the forty above it for the same
  if (!remoteVisible(host)) {
    setStatus(host, "loading");
    return;
  }
  // The shared cache is keyed by `cache-key` when the author names one,
  const noCache = host.hasAttribute("no-cache");
  const cacheKey = host.getAttribute("cache-key") || src;
  if (noCache) {
    if (host._remoteSrc === src && host._remoteData !== undefined) {
      setStatus(host, "ready");
      return;
    }
  } else {
    const cached = remoteCache.get(cacheKey);
    if (cached !== undefined) {
      host._remoteSrc = src;
      host._remoteData = cached;
      setStatus(host, "ready");
      return;
    }
    if (host._remoteSrc === src && host._remoteStatus === "ready" && host._remoteData !== undefined) {
      return;
    }
  }
  // Already asked: a host still waiting, or one whose last ask settled in
  if (host._remoteSrc === src && (host._remoteStatus === "loading" || host._remoteStatus === "error")) return; // already asked

  leaveRequest(host);
  host._remoteSrc = src;
  setStatus(host, "loading");

  let entry = remoteInflight.get(src);
  if (!entry) {
    entry = { hosts: new Set(), controller: new AbortController(), cacheKey, cacheKeys: new Set() };
    remoteInflight.set(src, entry);
    // All three arguments: `host` carries the timeout attribute and owns the
    entry.promise = startFetch(host, src, entry).then(
      (data) => {
        if (remoteInflight.get(src) === entry) remoteInflight.delete(src);
        // The entry is keyed by URL, but a host that named a cache-key must be
        cacheResult(src, data);
        for (const k of entry.cacheKeys) {
          if (k && k !== src) cacheResult(k, data);
        }
        for (const h of entry.hosts) {
          h._remoteData = data;
          h._remoteEntry = null;
          setStatus(h, "ready");
          emitState(h, "contour:load", { src, count: countOf(data) });
        }
      },
      (err) => {
        if (remoteInflight.get(src) === entry) remoteInflight.delete(src);
        for (const h of entry.hosts) {
          h._remoteEntry = null;
          setStatus(h, "error");
          h._remoteError = err && err.name === "HttpError" ? `Could not load (${err.status})` : STATE_FALLBACK.error;
          emitState(h, "contour:error", {
            src,
            message: h._remoteError,
            name: err && err.name,
            status: err && err.status,
          });
        }
      }
    ).finally(() => {
      for (const h of entry.hosts) if (h.isConnected) h.requestRender();
      entry.hosts.clear();
    });
  }
  entry.hosts.add(host);
  if (!noCache && cacheKey) entry.cacheKeys.add(cacheKey);
  host._remoteEntry = entry;
  // Leaving the page is not failing the request; the host simply stops caring.
  if (!host._remoteDisposeRegistered) {
    host._remoteDisposeRegistered = true;
    onDispose(host, () => {
      host._remoteDisposeRegistered = false;
      leaveRequest(host);
    });
  }
}

/**
 * Drop a URL's cached result so the next host that asks for it re-fetches.
 * The refresh timer and the retry button already clear the entry themselves;
 * this is the page-side handle for the same job (an admin action, a
 * websocket that says the tiles changed) without forcing a remount.
 * @param {string} srcOrKey the URL — or the cache-key a host asked under
 */
/** Invalidate cached remote data by source or key. */
export function remoteInvalidate(srcOrKey) {
  remoteCache.delete(srcOrKey);
}

// `AbortSignal.timeout` is the platform's own deadline; where it is missing, the
function startFetch(host, src, entry) {
  const ms = parseInt(host.getAttribute("timeout") || "", 10);
  let timer = null;
  let signal = entry.controller.signal;
  if (Number.isFinite(ms) && ms > 0) {
    if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) {
      // `AbortSignal.any` needs no guard: it ships with `AbortSignal.timeout`, and
      // a host on an engine without the former has no use for the latter either.
      signal = AbortSignal.any([signal, AbortSignal.timeout(ms)]);
    } else {
      timer = setTimeout(() => entry.controller.abort(), ms);
    }
  }
  // The deadline belongs to the request, so the last host out already aborts it;
  // the timer is cleared on any settle so a cached answer costs nothing later.
  // One disposer per host, not per request: `refresh` re-issues a request, and
  // the old shape appended a closure to the host's teardown list on every one,
  // retaining a timer id that had already fired until the next disconnect.
  if (timer) {
    host._remoteDeadline = timer;
    if (!host._remoteDeadlineWired) {
      host._remoteDeadlineWired = true;
      onDispose(host, () => {
        host._remoteDeadlineWired = false;
        clearTimeout(host._remoteDeadline);
        host._remoteDeadline = null;
      });
    }
  }
  const clearDeadline = () => {
    if (!timer) return;
    clearTimeout(timer);
    if (host._remoteDeadline === timer) host._remoteDeadline = null;
  };

  return fetch(src, { signal })
    .then((res) => {
      clearDeadline();
      // The status line is the boundary. `fetch` resolves on 404 and on 500, so
      if (!res.ok) {
        const e = new Error(`Could not load (${res.status})`);
        e.name = "HttpError";
        e.status = res.status;
        throw e;
      }
      return res.text();
    })
    .then((text) => {
      try { return JSON.parse(text); }
      catch (err) {
        const e = new Error(STATE_FALLBACK.error);
        e.name = "ParseError";
        e.cause = err;
        throw e;
      }
    });
}

/**
 * The value a component should render for one field: the attribute the author
 * wrote, else the matching key of the remote payload, else nothing.
 *
 * An array payload feeds the field the component asked for, so
 * `<contour-readout src="/rows.json">` works with a bare list; an object payload
 * is matched by key, so one endpoint can serve several fields of one component.
 * The return is always the string the render body already parses, so adopting this
 * changes no component's parsing.
 */
/** Read the cached remote data for a field. */
export function remoteData(host, field) {
  const authored = host.getAttribute(field);
  if (authored !== null) return authored;
  const data = host._remoteData;
  if (data === undefined || data === null) return null;
  if (Array.isArray(data)) return JSON.stringify(data);
  if (typeof data === "object") {
    const keys = typeof field === "string" ? [field] : field;
    for (const k of keys) {
      if (data[k] === undefined) continue;
      return typeof data[k] === "string" ? data[k] : JSON.stringify(data[k]);
    }
    return null;
  }
  return String(data);
}

/**
 * `refresh="<seconds>"`: revalidate the source on a timer. The loop pauses while
 * the tab is hidden and stops when the host leaves the page, because a dashboard
 * left open in a background tab is the common way a design system becomes the
 * reason a laptop is warm.
 *
 * Registered once per mount: `remoteRefresh` is called from `render()`, and a
 * timer scheduled here fires and clears `_remoteTimer`, so the guard has to be a
 * flag that survives the tick or every re-render adds another loop.
 */
/** Refresh remote data for a host. */
export function remoteRefresh(host) {
  const seconds = parseFloat(host.getAttribute("refresh") || "");
  const want = host.hasAttribute("src") && Number.isFinite(seconds) && seconds > 0;
  if (!want) {
    if (host._remoteTimer !== undefined) { clearTimeout(host._remoteTimer); host._remoteTimer = undefined; }
    host._remoteLoop = false;
    return;
  }
  if (host._remoteLoop) return;
  host._remoteLoop = true;
  const tick = () => {
    host._remoteTimer = undefined;
    if (!host.isConnected || !host.hasAttribute("refresh")) { host._remoteLoop = false; return; }
    if (document.hidden) { host._remoteTimer = setTimeout(tick, 1000); return; }
    const src = host.getAttribute("src");
    const namedKey = host.getAttribute("cache-key");
    if (namedKey) remoteCache.delete(namedKey);
    remoteCache.delete(src);
    host._remoteSrc = null;
    host._remoteLoop = false;
    host.requestRender();
  };
  host._remoteTimer = setTimeout(tick, Math.max(1000, seconds * 1000));
  onDispose(host, () => {
    clearTimeout(host._remoteTimer);
    host._remoteTimer = undefined;
    host._remoteLoop = false;
  });
}

// `loading="lazy"` belongs to the markup, not to the platform: an element below
let _sharedLazyIO = null;
const _sharedLazyTargets = new Map();
/** Whether remote data is currently visible. */
export function remoteVisible(host) {
  if (!host.hasAttribute("lazy")) return true;
  if (typeof IntersectionObserver !== "function") return true;
  if (host._remoteVisible) return true;
  if (host._lazyRegistered) return false;
  if (!_sharedLazyIO) {
    _sharedLazyIO = new IntersectionObserver((records) => {
      for (const r of records) {
        const activate = _sharedLazyTargets.get(r.target);
        if (!activate || !r.isIntersecting) continue;
        _sharedLazyTargets.delete(r.target);
        _sharedLazyIO.unobserve(r.target);
        activate();
      }
    }, { rootMargin: "200px" });
  }
  const activate = () => {
    host._remoteVisible = true;
    host._lazyRegistered = false;
    host.requestRender();
  };
  host._lazyRegistered = true;
  _sharedLazyTargets.set(host, activate);
  _sharedLazyIO.observe(host);
  onDispose(host, () => {
    _sharedLazyIO.unobserve(host);
    _sharedLazyTargets.delete(host);
    host._lazyRegistered = false;
  });
  return false;
}

/**
 * Page-side visibility events (BY-42). The loader's `remoteVisible` is one-shot
 * and loader-internal: it exists to gate a single fetch. A dashboard that does
 * its own ink work (a non-loader animation, a slow layout) needs the same
 * signal exported, with both halves — enter AND leave — because "paused until
 * it enters" is only useful if the pause lifts. Events are the loader's own
 * convention: bubbles + composed, on the host.
 *
 * The returned disposer stops the observer; it is also wired to onDispose so a
 * host removed from the DOM stops observing without the caller tracking it.
 * Where IntersectionObserver is missing the honest fallback is to report the
 * element as entered once and stop: an unobserved element is not "never seen",
 * and a dashboard that waits for leave that can never come is a dashboard that
 * never resumes.
 */
/** Watch viewport intersection for lazy loading. */
export function watchViewport(host) {
  if (host._contourViewWired) return () => {};
  host._contourViewWired = true;
  const emit = (type) => host.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true }));
  if (typeof IntersectionObserver !== "function") {
    emit("contour:view-enter");
    return () => {};
  }
  const io = new IntersectionObserver((records) => {
    for (const r of records) {
      if (r.isIntersecting) emit("contour:view-enter");
      else emit("contour:view-leave");
    }
  });
  io.observe(host);
  onDispose(host, () => io.disconnect());
  return () => io.disconnect();
}

// ---------------------------------------------------------------------------

// A state node carries the block-scoped element class the sheet already defines
function stateNode(block, kind, text) {
  const node = document.createElement("div");
  node.className = "c-" + block + "__" + kind;
  node.dataset.contourState = kind;
  node.textContent = text;
  return node;
}

function skeletonRow(i, total) {
  // The system's own skeleton block and its own modifiers: `--title` for the first
  const node = document.createElement("div");
  node.className = "c-skeleton " + (i === 0 && total > 1 ? "c-skeleton--title" : "c-skeleton--text");
  node.dataset.contourState = "skeleton";
  return node;
}

/**
 * Paint the host's data state, if it has one. Returns true when a state took over
 * the render, so the caller returns before building content it would discard.
 *
 * The order is deliberate: `loading` (attribute or open request) wins over `error`,
 * because a retry in flight is not a failure, and either wins over `skeleton`,
 * which is a placeholder for a state the host may already be in.
 */
/** Render loading/empty/error states for a block. */
export function renderStates(host, block, opts) {
  const options = opts || {};
  const loading = host.getAttribute("loading");
  if (loading !== null || host._remoteStatus === "loading") {
    host.appendChild(stateNode(block, "loading", loading || stateLabel(host, "loading")));
    return true;
  }
  const error = host.getAttribute("error");
  if (error !== null || host._remoteStatus === "error") {
    const message = (error !== null && error !== "") ? error : (host._remoteError || stateLabel(host, "error"));
    const node = stateNode(block, "error", message);
    // `retry` is the actionable half of an error. It reuses the button the system
    if (host.hasAttribute("retry")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "c-btn c-btn--ghost c-btn--sm";
      // R31-145: retry is a primary recovery action — icon+text, never icon-only.
      btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-refresh" /></svg>';
      btn.appendChild(document.createTextNode(" " + (host.getAttribute("retry") || "Retry")));
      btn.dataset.action = "retry";
      node.appendChild(btn);
    }
    host.appendChild(node);
    return true;
  }
  if (host.hasAttribute("skeleton")) {
    const asked = parseInt(host.getAttribute("skeleton") || "3", 10);
    const count = Math.min(options.max || 6, Math.max(1, Number.isFinite(asked) ? asked : 3));
    for (let i = 0; i < count; i++) host.appendChild(skeletonRow(i, count));
    return true;
  }
  return false;
}

/** Paint the empty state — for a host with no data and no authored content. */
/** Render the empty state for a block. */
export function renderEmpty(host, block) {
  host.appendChild(stateNode(block, "empty", host.getAttribute("empty") || stateLabel(host, "empty")));
}

/**
 * R24-24: shared JSON array parser. Parses a JSON attribute and returns an
 * array (empty if not an array or malformed). Warns on malformed JSON so
 * the error is visible in the console.
 */
export function parseArrayAttr(host, attr, warn) {
  const raw = host.getAttribute(attr);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (warn) warn(host, attr, new Error("not an array"));
    return [];
  } catch (e) {
    if (warn) warn(host, attr, e);
    return [];
  }
}

// Delegated on the host (AGENTS.md rule 12): the retry button is regenerated on
// every render, so a listener bound to the node would be dropped by the next pass.
/** Wire state (loading/empty/error) interactions for a host. */
export function wireStates(host) {
  if (host._contourStatesWired) return;
  host._contourStatesWired = true;
  host.addEventListener("click", (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-action="retry"]') : null;
    if (!btn || !host.contains(btn)) return;
    e.preventDefault();
    const src = host.getAttribute("src");
    const namedKey = host.getAttribute("cache-key");
    if (namedKey) remoteCache.delete(namedKey);
    if (src) remoteCache.delete(src);
    leaveRequest(host);
    host._remoteSrc = null;
    host._remoteData = undefined;
    setStatus(host, "idle");
    emitState(host, "contour:retry", { src });
    host.requestRender();
  });
}


  // ---- Registration: class-only wrappers run last (define() skips claimed names) ----
  define("contour-box", simple(["c-box"]));
  define("contour-cluster", simple(["c-cluster"]));
  define("contour-container", simple(["c-container"]));
  define("contour-row", simple(["c-row"]));
  define("contour-scrim", simple(["c-scrim"]));
  define("contour-stack", simple(["c-stack"]));




  // ---- Shadow DOM wrappers (opt-in) ------------------------------------
  let ADOPTED = null;
  let ADOPTED_KEY = "";
  const _hashCss = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  };
  export const adoptedSheets = () => {
    let key = document.styleSheets.length + ":";
    for (const sheet of document.styleSheets) {
      let sig = "-1";
      try {
        const rules = sheet.cssRules;
        let text = "";
        for (let i = 0; i < rules.length; i++) text += rules[i].cssText + "\n";
        sig = rules.length + ":" + _hashCss(text);
      } catch (e) { /* cross-origin: unreadable */ }
      key += (sheet.href || "inline") + "~" + sig + "|";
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
    for (const sheet of document.styleSheets) {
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
  const shadow = (name, markup) => {
    SHADOW_MARKUP[name] = markup;
    recordParts(name, markup);
    if (typeof document === "undefined") return;
    const tpl = document.createElement("template");
    tpl.innerHTML = markup;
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
  shadow("contour-shadow-install", `<div class="c-install" part="install"><span class="c-install__prompt" part="prompt"><slot name="prompt"></slot></span><span class="c-install__command" part="command"><slot name="command"></slot></span><button class="c-btn c-btn--ghost c-btn--sm c-install__copy" part="copy" type="button" aria-label="Copy command">Copy</button></div>`);
  shadow("contour-shadow-toc", `<div class="c-toc" part="toc"><div class="c-toc__title" part="title"><slot name="title"></slot></div><nav class="c-toc__list" part="list"><slot></slot></nav></div>`);
  shadow("contour-shadow-testimonial", `<div class="c-testimonial" part="testimonial"><blockquote class="c-testimonial__quote" part="quote"><slot name="quote"></slot></blockquote><div class="c-testimonial__byline" part="byline"><span class="c-testimonial__name" part="name"><slot name="name"></slot></span><span class="c-testimonial__role" part="role"><slot name="role"></slot></span></div></div>`);
  shadow("contour-shadow-search-trigger", `<button class="c-search-trigger" part="trigger"><span><slot name="label"></slot></span><kbd class="c-search-trigger__kbd"><slot name="shortcut"></slot></kbd></button>`);
  shadow("contour-shadow-brand", `<a class="c-brand" part="brand"><span class="c-mark" part="mark"><slot name="mark"></slot></span><span class="c-brand__name" part="name"><slot name="name"></slot></span></a>`);
  shadow("contour-shadow-section-head", `<div class="c-section-head" part="head"><h2 class="c-section-head__title" part="title"><slot name="title"></slot></h2><p class="c-section-head__desc" part="desc"><slot name="desc"></slot></p></div>`);
  shadow("contour-shadow-loading", `<div class="c-loading" part="loading"><span class="c-spinner" part="spinner"></span><slot></slot></div>`);
   // Shadow tabs are a styling shell: panels are authored by the consumer
   shadow("contour-shadow-tabs", `<div class="c-tabs" part="tabs"><div class="c-tabs__list" part="list" role="tablist"><slot name="tabs"></slot></div><div class="c-tabs__panels" role="presentation"><slot></slot></div></div>`);
  shadow("contour-shadow-breadcrumb", `<nav class="c-breadcrumb" part="breadcrumb" aria-label="Breadcrumb"><ol><slot></slot></ol></nav>`);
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
  const DIALOG_MARKUP = "<dialog class=\"c-dialog\" part=\"dialog\"> <div class=\"c-dialog__head\" part=\"head\"> <slot name=\"title\"></slot> <button class=\"c-btn c-btn--icon c-btn--ghost\" part=\"close\" type=\"button\" aria-label=\"Close\"> <svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m18 6-12 12M6 6l12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"/></svg> </button> </div> <div class=\"c-dialog__body\" part=\"body\"><slot></slot></div> <div class=\"c-dialog__foot\" part=\"foot\"><slot name=\"foot\"></slot></div> </dialog>";
  SHADOW_MARKUP["contour-shadow-dialog"] = DIALOG_MARKUP;
  recordParts("contour-shadow-dialog", DIALOG_MARKUP);
  class ContourShadowDialog extends ContourShadow {
    static contourTemplate = (typeof document !== "undefined") ? (() => {
      const tpl = document.createElement("template");
      tpl.innerHTML = DIALOG_MARKUP;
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
    static get observed() { return ["tabs", "items", "autoplay", "pause", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "orientation", "closable", "cache-key", "no-cache"]; }
    static get properties() { return { tabs: { attribute: "tabs" }, autoplay: { attribute: "autoplay", type: Number }, pause: { attribute: "pause", type: Boolean }, src: { attribute: "src" }, orientation: { attribute: "orientation" }, closable: { attribute: "closable", type: Boolean } }; }
    render() {
      this.classList.add("c-tabs");
      wireStates(this);
      loadRemote(this, "tabs");
      if (renderStates(this, "tabs")) return;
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

        const authoredIndex = authoredTabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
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
             const _keepIdx = _prevSel >= 0 ? _prevSel : 0;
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
              if (this.hasAttribute("closable")) {
                const closeBtn = document.createElement("button");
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
              list.appendChild(btn);
              const panel = document.createElement("div");
              panel.className = "c-tabs__panel";
              panel.id = panelId;
              panel.setAttribute("role", "tabpanel");
              if (typeof t === "object" && t !== null && t.content !== undefined) {
                panel.textContent = String(t.content);
              }
               if (i !== _keepIdx) panel.hidden = true;
              this.appendChild(panel);
            });
            if (list.parentNode !== this) this.prepend(list);
         } catch (e) { warnBadJson(this, "attribute", e); }
        } else if (!tabs && !authoredTabs.length) {
          const list = this.querySelector(".c-tabs__list");
          if (list) list.remove();
          renderEmpty(this, "tabs");
        }
     }
    enhance() {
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
            try { navigator.clipboard.writeText(text); btn.textContent = labelText(this, "copied", "Copied!"); setTimeout(() => { btn.textContent = labelText(this, "copy", "Copy"); }, 2000); } catch (err) {}
          }
        });
      }
    }
  }
define("contour-code-tabs", ContourCodeTabs);
class ContourBreadcrumb extends ContourBase {
    static get observed() { return ["items", "separator", "max", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "cache-key", "no-cache"]; }
    static get properties() { return { items: { attribute: "items" }, separator: { attribute: "separator" }, max: { attribute: "max", type: Number }, src: { attribute: "src" } } };
    render() {
      this.classList.add("c-breadcrumb");
      if (!this.hasAttribute("role")) this.setAttribute("role", "navigation");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", labelText(this, "breadcrumb", "Breadcrumb"));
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
          const n = this.ensure("nav", () => { const el = document.createElement("nav"); el.setAttribute("aria-label", labelText(this, "breadcrumb", "Breadcrumb")); return el; });
          n.setAttribute("aria-label", labelText(this, "breadcrumb", "Breadcrumb"));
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
    static get observed() { return ["pages", "current", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "persist", "cache-key", "no-cache"]; }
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
      let currentAttr = this.getAttribute("current") || "1";
      if (this.getAttribute("persist") === "storage" && this.id) {
        try { const stored = localStorage.getItem("contour-pagination:" + this.id); if (stored !== null) currentAttr = stored; } catch (e) {}
      } else if (this.getAttribute("persist") === "url") {
        try { const v = new URLSearchParams(window.location.search).get("c-pagination"); if (v !== null) currentAttr = v; } catch (e) {}
      }
      const current = parseInt(currentAttr, "10") || 1;
      // Publish current page as `page` attribute so state is readable without a click (activate handler sets it on navigation).
      this.setAttribute("page", String(current));
      if (pages) {
        let count = parseInt(pages, 10);
        if (!Number.isFinite(count) || count < 1) {
          try { const p = JSON.parse(pages); if (Array.isArray(p)) count = p.length; } catch (e) {}
        }
        // Prev button.
        const prev = document.createElement("button");
        prev.type = "button";
        prev.className = "c-pagination__link c-pagination__prev";
        prev.setAttribute("data-action", "prev");
        prev.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-left" /></svg>';
        prev.setAttribute("aria-label", labelText(this, "prev", "Previous page"));
        // Disable prev at page 1.
        if (current <= 1) prev.setAttribute("disabled", "");
        this.appendChild(prev);
        // Ellipsis windowing: show first, last, current±1, with ellipsis for gaps. Keeps button count bounded for large page counts (60 pages → ~7 buttons).
        const window = new Set([1, count, current]);
        if (current > 1) window.add(current - 1);
        if (current < count) window.add(current + 1);
        const sorted = [...window].filter(p => p >= 1 && p <= count).sort((a, b) => a - b);
        let prevPage = 0;
        for (const i of sorted) {
          if (prevPage && i - prevPage > 1) {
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
        next.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>';
        next.setAttribute("aria-label", labelText(this, "next", "Next page"));
        // Disable next on last page.
        if (current >= count) next.setAttribute("disabled", "");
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
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      window.addEventListener("hashchange", schedule);
      update();
      onDispose(this, () => {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
        window.removeEventListener("hashchange", schedule);
        if (queued) cancelAnimationFrame(queued);
      });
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
          brandEl.innerHTML = `<span class="c-mark"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-mark" /></svg></span>`;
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
          toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-menu" /></svg>';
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
      window.addEventListener("scroll", update, { passive: true });
      onDispose(this, () => window.removeEventListener("scroll", update));
      // Toggle: button shows/hides nav under 60rem and keeps aria-expanded in step. Close on Escape while open.
      this.addEventListener("click", (e) => {
        const toggle = e.target && e.target.closest ? e.target.closest(".c-header__toggle") : null;
        if (!toggle || !this.contains(toggle)) return;
        const nav = this.querySelector("#" + CSS.escape(toggle.getAttribute("aria-controls") || ""));
        if (!nav) return;
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        this.dispatchEvent(new CustomEvent("contour:toggle", { bubbles: true, composed: true, detail: { open } }));
      });
      this.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        const toggle = this.querySelector(".c-header__toggle");
        const nav = toggle && this.querySelector("#" + CSS.escape(toggle.getAttribute("aria-controls") || ""));
        if (!toggle || !nav || !nav.classList.contains("is-open")) return;
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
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
      if (glyph) glyph.textContent = rendered === "dark" ? "☾" : "☀";
    }
    _apply(value) {
      const root = document.documentElement;
      const rendered = value === "light dark" ? this._resolved() : value;
      root.classList.add("is-theme-switching");
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute("content", value);
      // data-theme stays published as a consumer hook, resolved to a concrete
      // scheme; the cascade itself reads the meta element, not this attribute.
      root.setAttribute("data-theme", rendered);
      try {
        if (value === "light dark") localStorage.removeItem("contour-scheme");
        else localStorage.setItem("contour-scheme", value);
      } catch (e) {}
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("is-theme-switching")));
      this._sync();
      this.dispatchEvent(new CustomEvent("contour:theme-change", { detail: { theme: rendered }, bubbles: true, composed: true }));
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
      t.innerHTML = collapsed
        ? '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>'
        : '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-down" /></svg>';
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
    static get observed() { return ["title", "actions", "overflow"]; }
    static get properties() { return { title: { attribute: "title" }, actions: { attribute: "actions" }, overflow: { attribute: "overflow", type: Number } }; }
    render() {
      this.classList.add("c-toolbar");
      const title = this.getAttribute("title");
      this.setAttribute("role", "toolbar");
      if (title) this.setAttribute("aria-label", title);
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
            btn.textContent = "…";
            btn.setAttribute("aria-label", labelText(this, "more-options", "More options"));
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
        toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>';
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
      rootUl.innerHTML = "";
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
           rootUl.innerHTML = "";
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
toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-chevron-right" /></svg>';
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
    static get observed() { return ["label", "divider", "items", "input", "placeholder", "mode", "modes", "scope", "empty", "loading", "error", "retry", "src", "lazy", "refresh", "timeout", "skeleton", "count", "clearable", "cache-key", "no-cache"]; }
    static get properties() { return { label: { attribute: "label" }, divider: { attribute: "divider" }, items: { attribute: "items" }, src: { attribute: "src" }, count: { attribute: "count" }, clearable: { attribute: "clearable" }, scope: { attribute: "scope" } }; }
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
         if (!bar) { bar = document.createElement("div"); bar.className = "c-filter-bar__modes"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", label || "Filter modes"); this.appendChild(bar); }
         bar.innerHTML = "";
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
        btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-x" /></svg>';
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
      input.setAttribute("aria-expanded", "true");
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
          l.innerHTML = "";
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
                body.appendChild(t);
              }
              if (it.hint) {
                const h = document.createElement("span");
                h.className = "c-command__item-hint";
                h.textContent = it.hint;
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
                body.appendChild(t);
              }
              if (it.hint) {
                const h = document.createElement("span");
                h.className = "c-command__item-hint";
                h.textContent = it.hint;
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
    static get observed() { return ["modes", "mode", "active", "bounds", "operator", "loading", "error", "retry", "cache-key", "skeleton", "src"]; }
    static get properties() { return { modes: { attribute: "modes" }, mode: { attribute: "mode" }, active: { attribute: "active" }, bounds: { attribute: "bounds" }, operator: { attribute: "operator" } }; }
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
      bar.innerHTML = "";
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
        if (glyph) btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#' + glyph + '" /></svg>';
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
      operator.innerHTML = "";
      const opLabel = document.createElement("span");
      opLabel.textContent = labelText(this, "operator", "Operator") + ":";
      operator.appendChild(opLabel);
      const opSelect = document.createElement("select");
      opSelect.className = "c-spatial-filter__operator-select";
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
      readout.textContent = bounds || "—";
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
        if (btn.classList.contains("c-spatial-filter__clear-all")) {
          this.classList.remove("c-spatial-filter--active");
          Array.from(this.querySelectorAll(".c-spatial-filter__mode")).forEach((b) => b.setAttribute("aria-pressed", "false"));
          // R24-43: clear the persisted mode + active fields so a re-render
          // cannot restore the old selection.
          this._spatialActive = false;
          this._spatialMode = null;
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
        this.dispatchEvent(new CustomEvent("contour:draw-start", { bubbles: true, composed: true, detail: { mode } }));
        this.dispatchEvent(new CustomEvent("contour:spatial-filter", { bubbles: true, composed: true, detail: { action: "draw-start", mode } }));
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


if (typeof window !== "undefined") {
  window.ContourVersion = CONTOUR_VERSION;
  if (!window.Contour) window.Contour = {
    format: { value: formatValue, number: (value, format, locale) => formatValue(value, format, locale), time: (value, locale) => { try { return new Intl.DateTimeFormat(locale || undefined).format(new Date(value)); } catch (e) { return String(value); } }, locale: (locale) => locale || (typeof navigator !== "undefined" ? navigator.language : "en") },
    markers: { shapes: MARKER_SHAPES, styles: markerStyles, assign: assignMarkers },
  };
  queueMicrotask(() => { try { window.dispatchEvent(new CustomEvent("contour:ready", { detail: { version: CONTOUR_VERSION, count: REGISTERED.length } })); } catch (e) {} });
}
