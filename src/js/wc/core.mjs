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

/**
 * Unified copy-feedback helper (R37-119).
 * @param {Element} trigger
 * @param {boolean} ok
 */
export function copyFeedback(trigger, ok) {
  if (!trigger) return;
  const icon = trigger.querySelector ? trigger.querySelector("use") : null;
  const originalHref = icon && icon.getAttribute("href");
  if (!trigger._copyStatus) {
    const span = document.createElement("span");
    span.className = "visually-hidden";
    span.setAttribute("aria-live", "polite");
    trigger.appendChild(span);
    trigger._copyStatus = span;
  }
  if (ok && icon) icon.setAttribute("href", "#i-check");
  trigger.dataset.copied = String(ok);
  const status = trigger._copyStatus;
  status.textContent = ok ? "Copied" : "Copy failed";
  const timer = setTimeout(() => {
    if (!trigger.isConnected) return;
    if (icon && originalHref) icon.setAttribute("href", originalHref);
    delete trigger.dataset.copied;
    if (status) status.textContent = "";
    trigger._copyTimer = null;
  }, 1600);
  if (trigger._copyTimer) clearTimeout(trigger._copyTimer);
  trigger._copyTimer = timer;
}
  // Monotonic counter for unique IDs (avoids Math.random() collision risk).
  let _contourIdCounter = 0;
  /** Return a unique, document-safe id with the supplied prefix. */
  export const contourId = (prefix) => prefix + "-" + (++_contourIdCounter).toString(36);

  let _publishQueued = false;
  /** Define a custom element once, while remaining safe in SSR runtimes. */
  export const define = (name, cls) => {
    // No-op when the Custom Elements registry is unavailable (SSR-safe); the tag
    // stays unknown until a browser defines it.
    if (typeof customElements === "undefined" || !customElements || typeof customElements.define !== "function") return;
    if (customElements.get(name)) return;
    // Opt-in lazy hydration (data-hydrate="lazy"): definitions defer until near viewport; REGISTERED names only handed elements.
    // R36-034: the hook lives in the Contour* namespace (ContourDefineDefer,
    // alongside ContourElements/ContourHydrate); the legacy __contourDefineDefer
    // name is still read so a consumer who copied the old pattern keeps working.
    if (typeof window !== "undefined") {
      const defer = window.ContourDefineDefer || window.__contourDefineDefer;
      if (typeof defer === "function" && defer(name, cls)) return;
    }
    customElements.define(name, cls);
    REGISTERED.push(name);
    // R36-031: batch ContourElements freeze/publish in a microtask so 416
    // registrations do not copy and freeze the array 416 times (O(n^2)).
    if (typeof window !== "undefined" && !_publishQueued) {
      _publishQueued = true;
      queueMicrotask(() => {
        _publishQueued = false;
        window.ContourElements = Object.freeze(REGISTERED.slice());
      });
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

  /**
   * R34-46: the complete, executable property-descriptor model. Every declared
   * property resolves to exactly these fields — the ones a framework wrapper (or
   * a generated declaration) needs to agree with the runtime about:
   *
   *   attribute   the reflected attribute name (or the property name).
   *   type        String | Number | Boolean | JSON_TYPE (runtime constructor/sentinel).
   *   reflect     assignment writes the attribute (default true). `false` keeps
   *               the value in an internal store and never touches the attribute.
   *   controlled  the parent owns the value (value/checked/selected); the host
   *               never treats its own write as the source of truth.
   *   null        "clear" removes the attribute on null/undefined (default), or
   *               "preserve" keeps the previous value.
   *   collection  "none" (default) | "copy" (a JSON value is parsed fresh on
   *               each read, so a caller cannot mutate the host's state) | "mutate"
   *               (the same object reference is handed back).
   *   json        the value is JSON-serialised (default: type === JSON_TYPE).
   */
  export const PROPERTY_FIELDS = Object.freeze(["attribute", "type", "reflect", "controlled", "null", "collection", "json"]);

  /** The artifact-facing type name for a runtime `type` (symbol/constructor). */
  export function propertyTypeOf(type) {
    if (type === Boolean) return "boolean";
    if (type === Number) return "number";
    if (type === JSON_TYPE) return "json";
    return "string";
  }

  /**
   * Resolve a raw `properties` entry to the complete descriptor, filling every
   * field with its default so an unannotated property is still *complete* (the
   * defaults are the correct semantics for the common case). The runtime install
   * and the generators both call this, so the published metadata cannot disagree
   * with what the element actually does.
   */
  export function normalizeProperty(name, spec) {
    const s = spec || {};
    const type = s.type || String;
    const json = s.json !== undefined ? !!s.json : type === JSON_TYPE;
    let collection = s.collection;
    if (collection !== "copy" && collection !== "mutate") collection = json ? "copy" : "none";
    return {
      name,
      attribute: s.attribute || name,
      type,
      reflect: s.reflect !== undefined ? !!s.reflect : true,
      controlled: !!s.controlled,
      null: s.null === "preserve" ? "preserve" : "clear",
      collection,
      json,
    };
  }

  /**
   * The complete descriptor as a compact JSON-safe record (for generated
   * artifacts). `name` is the map key and `attribute` is omitted when it equals
   * the name, so the common case carries only the six behavioural fields; a
   * consumer fills the two implied defaults (name = key, attribute = name).
   */
  export function propertyDescriptor(name, spec) {
    const d = normalizeProperty(name, spec);
    const rec = {};
    if (d.attribute !== name) rec.attribute = d.attribute;
    rec.type = propertyTypeOf(d.type);
    rec.reflect = d.reflect;
    rec.controlled = d.controlled;
    rec.null = d.null;
    rec.collection = d.collection;
    rec.json = d.json;
    return rec;
  }

  /** Frozen event vocabulary with the public detail keys for each event. */
  export const CONTOUR_EVENTS = Object.freeze({
    "contour:activate": { payload: ["files", "label", "row", "value"], composed: true },
    "contour:add": { payload: ["value"], composed: true },
    "contour:annotation-action": { payload: ["action", "kind", "label"], composed: true },
    "contour:activity-clear": { payload: [], composed: true },
    "contour:activity-filter": { payload: ["unread"], composed: true },
    "contour:activity-select": { payload: ["index", "text"], composed: true },
    "contour:rendered": { payload: ["renderCount"], composed: true },
    "contour:cap": { payload: ["series", "total", "shown"], composed: true },
    "contour:action": { payload: ["label"], composed: true },
    "contour:break-change": { payload: ["layer", "value", "breaks", "index", "method"], composed: true },
    "contour:style-resolved": { payload: ["applied", "classification", "colors", "items", "layer", "n", "palette", "property", "value"], composed: true },
    "contour:advanced-toggle": { payload: ["title"], composed: true },
    "contour:affordance-activate": { payload: ["name"], composed: true },
    "contour:aggregate": { payload: ["aggregate"], composed: true },
    "contour:bearing": { payload: ["direction", "degrees"], composed: true },
    "contour:bin-hover": { payload: ["index", "series", "value", "bin"], composed: true },
    "contour:btn-group-change": { payload: ["index", "label"], composed: true },
    "contour:brush-start": { payload: ["end", "range", "start", "value"], composed: true },
    "contour:brush-end": { payload: ["end", "range", "start", "value"], composed: true },
    "contour:brush": { payload: ["end", "range", "start", "value"], composed: true },
    "contour:change": { payload: ["checked", "color", "direction", "draft", "end", "files", "high", "index", "low", "month", "name", "paused", "query", "speed", "start", "unit", "value", "values", "year"], composed: true },
    "contour:state-change": { payload: ["state", "src"], composed: true },
    "contour:collapse": { payload: ["collapsed"], composed: true },
      "contour:cluster-toggle": { payload: ["count", "expanded"], composed: true },
      "contour:cluster-select": { payload: ["id", "index", "label"], composed: true },
    "contour:clear": { payload: [], composed: true },
    "contour:clear-all": { payload: [], composed: true },
    "contour:close": { payload: ["count", "index", "label", "message", "open", "value"], composed: true },
    "contour:copy": { payload: ["text"], composed: true },
    "contour:default": { payload: ["default", "name"], composed: true },
    "contour:duplicate": { payload: ["name"], composed: true },
    "contour:apply": { payload: ["name"], composed: true },
    "contour:dash-action": { payload: ["label"], composed: true },
    "contour:dash-state-restore": { payload: ["filters", "widgets"], composed: true },
    "contour:diff-activate": { payload: ["kind", "text"], composed: true },
    "contour:dismiss": { payload: ["label"], composed: true },
    "contour:toast-action": { payload: ["action"], composed: true },
    "contour:draw-start": { payload: ["mode"], composed: true },
    "contour:drag": { payload: ["delta", "key", "value"], composed: true },
    "contour:do-dont-activate": { payload: ["kind", "text"], composed: true },
    "contour:docs-nav-select": { payload: ["label", "href"], composed: true },
    "contour:dragend": { payload: ["value"], composed: true },
    "contour:dragstart": { payload: ["value"], composed: true },
    "contour:drop": { payload: ["value", "label"], composed: true },
    "contour:elevation-select": { payload: ["index", "distance", "elevation", "series", "unit", "lat", "lng"], composed: true },
    "contour:elevation-marker": { payload: ["lat", "lng"], composed: true },
    "contour:empty-action": { payload: ["state"], composed: true },
    "contour:filter": { payload: ["query"], composed: true },
    "contour:filter-change": { payload: ["source", "filter"], composed: true },
     "contour:error": { payload: ["src", "message", "name", "status"], composed: true },
     "contour:export": { payload: ["format", "scope", "count", "total", "filename", "crs", "provenance"], composed: true },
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
    "contour:layer-time": { payload: ["key", "inRange"], composed: true },
    "contour:layer-toggle": { payload: ["layerId", "name", "visible"], composed: true },
    "contour:layer-visibility": { payload: ["layerId", "name", "visible"], composed: true },
    "contour:legend-toggle": { payload: ["index", "key", "label", "pressed"], composed: true },
    "contour:leave": { payload: [], composed: true },
    "contour:load": { payload: ["src", "count"], composed: true },
    "contour:map-control": { payload: ["control", "value"], composed: true },
    "contour:map-fullscreen": { payload: ["fullscreen"], composed: true },
    "contour:map-style": { payload: ["style", "name"], composed: true },
    "contour:map-attach": { payload: ["capabilities"], composed: true },
    "contour:map-ready": { payload: [], composed: true },
    "contour:map-snap": { payload: ["snap"], composed: true },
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
    "contour:rename": { payload: ["name"], composed: true },
    "contour:share": { payload: ["name"], composed: true },
    "contour:reorder": { payload: ["from", "to"], composed: true },
    "contour:row-action": { payload: ["index", "item", "label"], composed: true },
    "contour:range-change": { payload: ["value"], composed: true },
    "contour:resize": { payload: ["column", "delta", "height", "value", "width"], composed: true },
    "contour:route-select": { payload: ["index", "mode", "label"], composed: true },
    "contour:retry": { payload: ["src"], composed: true },
    "contour:chart-zoom": { payload: ["zoom", "panX", "panY"], composed: true },
    "contour:brownout": { payload: ["level", "reason", "shed", "recovery"], composed: true },
    "contour:offline": { payload: ["reason"], composed: true },
    "contour:online": { payload: [], composed: true },
    "contour:parse-error": { payload: ["src", "reason", "partial"], composed: true },
    "contour:loop-change": { payload: ["loop"], composed: true },
    "contour:pause": { payload: [], composed: true },
    "contour:play": { payload: [], composed: true },
    "contour:seek": { payload: ["progress", "value"], composed: true },
    "contour:select": { payload: ["area", "col", "expanded", "href", "index", "key", "label", "labels", "level", "path", "range", "result", "row", "rows", "series", "value"], composed: true },
    "contour:selection": { payload: ["mode", "value"], composed: true },
    "contour:search": { payload: ["query"], composed: true },
    "contour:spatial-filter": { payload: ["action", "count", "crs", "mode", "operator", "validation"], composed: true },
    "contour:split-change": { payload: ["value", "width", "height"], composed: true },
    "contour:speed-change": { payload: ["speed"], composed: true },
    "contour:showcase-activate": { payload: ["title"], composed: true },
    "contour:step-activate": { payload: ["index", "title"], composed: true },
    "contour:step-select": { payload: ["index", "label", "href"], composed: true },
    "contour:step-change": { payload: ["direction", "index", "title"], composed: true },
    "contour:show": { payload: [], composed: true, deprecated: "use contour:open instead" },
    "contour:sort": { payload: ["column", "direction"], composed: true },
    "contour:column-toggle": { payload: ["column", "visible"], composed: true },
    "contour:submit": { payload: ["submitting"], composed: true },
    "contour:stream-state": { payload: ["running"], composed: true },
    "contour:tab-change": { payload: ["index", "label"], composed: true },
    "contour:theme-change": { payload: ["source", "theme", "value"], composed: true },
    "contour:tick": { payload: ["frame", "interval", "timestamp"], composed: true },
    "contour:time-change": { payload: ["progress", "value"], composed: true },
    "contour:time-range-change": { payload: ["end", "preset", "start", "timezone", "value"], composed: true },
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
    "empty", "exclusive", "fallback", "filename", "format", "heading", "help", "hint", "href", "icon", "illustration", "instrument", "interval", "items", "key", "layers", "level", "markers",
    "label", "labels", "latitude", "lazy", "lede", "legend", "left-label", "right-label", "line", "limit", "link", "links", "live", "loading", "locale", "loop", "max", "media", "message", "method", "methodology", "menu", "min", "multiple", "name", "needle", "next", "no", "no-cache", "no-data-message", "nodes", "note", "norm",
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
    // R34-154/156: the brownout detail and offline lifecycle are read by the
    // base brownout/offline mixins, so they belong in the shared vocabulary.
    "brownout-reason", "brownout-recovery", "offline",
    // `custom-error` is written by the field itself (setCustomValidity) and
    // observed per-class (forms-field), so it is NOT in the shared list: a
    // shared entry plus the self-write is the re-entrant arm wc-contract flags.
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

  // R35: hosts that have already logged the contour:show/hide deprecation
  // warning, so the warning fires once per host rather than on every emission.
  let wcOverlayDeprecationWarned = null;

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
    // Deprecated alias with a one-minor deprecation warning — once per host,
    // not on every emission (R35: the per-emit warning spammed every open/close
    // in tests and the guide).
    const alias = isOpen ? "contour:show" : "contour:hide";
    if (!wcOverlayDeprecationWarned) wcOverlayDeprecationWarned = new WeakSet();
    if (!wcOverlayDeprecationWarned.has(host)) {
      wcOverlayDeprecationWarned.add(host);
      console.warn(
        `[Contour] ${alias} is deprecated, use ${type} instead. ` +
        `Will be removed in v2.0. (host: ${host.tagName || host.constructor.name})`
      );
    }
    host.dispatchEvent(new CustomEvent(alias, { detail, bubbles: true, composed: true }));
  }

export const CONTOUR_MESSAGES = Object.freeze({
  "accordion": "Accordion",
  "action": "Action",
  "add-color": "Add color",
  "add-group": "Add group",
  "add-rule": "Add rule",
  "add-tag": "Add tag",
  "affordance": "Affordance",
  "aggregation": "Aggregation",
  "alpha": "Alpha",
  "animation-controls": "Animation controls",
  "animation-controls-loop": "Animation controls, loop",
  "apply": "Apply",
  "archive": "Archive notification",
  "axis": "Axis",
  "back": "Back",
  "basemap": "Basemap",
  "breadcrumb": "Breadcrumb",
  "brush-selection": "Brush selection",
  "calendar": "Calendar",
  "candidate": "{n} candidates",
  "capacity": "Showing {shown} of {total}",
  "category": "Category",
  "cell": "Cell",
  "chart": "Chart",
  "chart-data": "Chart data",
  "showing-sample": "Showing a sample",
  "points": "points",
  "checkbox": "Checkbox",
  "class-breaks": "Class breaks",
  "class-count": "Class count",
  "classes": "Classes",
  "classification": "Classification",
  "classification-method": "Classification method",
  "class-lower-bound": "Class lower bound",
  "clear-all": "Clear all",
  "clear": "Clear",
  "close": "Close",
  "cluster-list": "Clustered locations",
  "code-sample": "Code sample",
  "collapse": "Toggle panel",
  "color-picker": "Color picker",
  "colour-field": "Colour field",
  "colour-for-class": "Colour for class",
  "colour-for": "Colour for",
  "columns": "Columns",
  "command": "Command",
  "command-palette": "Command palette",
  "commands": "Commands",
  "comparison-divider": "Comparison divider",
  "complete": "Complete",
  "conflict": "Conflict",
  "connector": "Connector",
  "context-menu": "Context menu",
  "copied": "Copied!",
  "copy-code": "Copy code",
  "copy-command": "Copy command",
  "copy-coordinate": "Copy coordinate",
  "copy": "Copy",
  "count": "Count",
  "data-export": "Data export",
  "data-grid": "Data grid",
  "data-scope": "Data scope",
  "data-table": "Data table",
  "date-picker": "Date picker",
  "default": "Default",
  "delete": "Delete",
  "demo": "Demo",
  "diff": "Diff",
  "dirty": "Unsaved",
  "dismiss": "Dismiss",
  "distance": "Distance",
  "do-and-dont": "Do and don't",
  "documentation-navigation": "Documentation navigation",
  "domain": "Domain",
  "done": "Done",
  "donut-chart": "Donut chart",
  "donut-glyph": "Donut glyph",
  "down": "down",
  "dropdown": "Dropdown",
  "dropped": "{n} dropped",
  "duplicate": "Duplicate",
  "edit": "Edit",
  "elevation-profile": "Elevation profile",
  "empty": "Empty",
  "error": "Could not load notifications",
  "export": "Export",
  "features": "features",
  "field": "Field",
  "file-rejected": "No files match the accepted types",
  "filter": "Filter",
  "filter-modes": "Filter modes",
  "filter-pivot": "Filter pivot",
  "flow-summary": "Flow summary",
  "go-to-slide": "Go to slide",
  "heatmap": "Heatmap",
  "hide-legend": "Hide legend",
  "hover-card": "Hover card",
  "input": "Input",
  "install-command": "Install command",
  "invalid-fields": "invalid fields",
  "is-null": "Is null",
  "label": "Pull to refresh",
  "layer": "layer",
  "layer-panel": "Layer panel",
  "layer-switch": "Layer switch",
  "legend-items": "Legend items",
  "legend": "Legend",
  "legend-ramp": "Legend scale",
  "level": "Level",
  "live": "Live",
  "load-error": "Failed to load changelog",
  "loading": "Loading",
  "loop": "Loop",
  "main": "Main",
  "map-area": "Map area",
  "map-footer": "Map footer",
  "map-scale": "Map scale",
  "mean": "mean",
  "measure": "Measure",
  "median": "median",
  "more-options": "More options",
  "more": "Show more",
  "move-rule": "Move rule",
  "negate": "Negate",
  "next-month": "Next month",
  "next": "Next",
  "next-slide": "Next slide",
  "no-color": "No colour",
  "no-matches": "No matches",
  "notifications": "Notifications",
  "of": "of",
  "opacity-of": "Opacity of",
  "opacity": "Opacity",
  "open-calendar": "Open calendar",
  "operator": "Operator",
  "page": "Page",
  "pagination": "Pagination",
  "palette-editor": "Palette editor",
  "palette": "Palette",
  "pause": "Pause",
  "pause-slides": "Pause automatic slides",
  "pause-stream": "Pause stream",
  "pick-color": "Pick color from screen",
  "pick": "Pick",
  "pivot": "Pivot table",
  "pivot-table": "Pivot table data",
  "placed": "{n} placed",
  "playback-speed": "Playback speed",
  "playhead": "Playhead",
  "play": "Play",
  "play-slides": "Play slides automatically",
  "play-stream": "Play stream",
  "popover": "Popover",
  "preset": "Preset",
  "prev": "Back",
  "preview": "Preview",
  "previous": "← Previous",
  "previous-month": "Previous month",
  "previous-slide": "Previous slide",
  "profile": "Profile",
  "projection-of": "Projection of",
  "provenance": "Data provenance",
  "purity-ring": "Purity ring",
  "radio": "Radio",
  "range": "Range",
  "rating": "Rating",
  "recent": "Recent",
  "refreshing": "Refreshing…",
  "refresh": "Refresh",
  "remove-filter": "Remove filter",
  "remove-group": "Remove group",
  "remove": "Remove",
  "remove-rule": "Remove rule",
  "rename-layer": "Rename layer",
  "rename": "Rename",
  "render-error": "Component failed to render.",
  "reorder": "Reorder",
  "resize-handle": "Resize handle",
  "resize-panels": "Resize panels",
  "revert": "Revert",
  "route": "Route",
  "row": "Row",
  "search-categories": "Search categories",
  "search-commands": "Search commands",
  "search": "Search",
  "select-all-rows": "Select all rows",
  "select-row": "Select row",
  "select": "Select",
  "select-visible-rows": "Select visible rows",
  "series": "Series",
  "show-legend": "Show legend",
  "slide-controls": "Slide controls",
  "source": "Source",
  "sparkline-glyph": "Sparkline glyph",
  "sparkline": "Sparkline",
  "spatial-filter-modes": "Spatial filter modes",
  "spatial-filter": "Spatial filter",
  "split-divider": "Split divider",
  "stacked-bar": "Stacked bar",
  "stepper": "Stepper",
  "step": "Step",
  "streaming-chart": "Streaming chart",
  "style-panel": "Style panel",
  "style-switcher": "Style switcher",
  "submit": "Submit",
  "suggestions": "Suggestions",
  "switch": "Switch",
  "table-data": "Table data",
  "tags-input": "Tags input",
  "target": "target",
  "textarea": "Textarea",
  "time-picker": "Time picker",
  "title": "Activity feed",
  "toast-host": "Toast host",
  "toggle-navigation": "Toggle navigation",
  "toggle": "Toggle",
  "tooltip": "Tooltip",
  "tour": "Tour",
  "tree-grid": "Tree grid",
  "unit": "Unit",
  "unnamed": "Saved view",
  "unread": "Unread only",
  "up": "up",
  "validation-summary": "Please fix",
  "value": "Value",
  "version": "Version",
  "virtual-list": "Virtual list",
  "zoom-to": "Zoom to",
  "zoom": "Zoom",
});

  /**
   * Resolve a localised label for a host (R18-63). A consumer supplies a
   * `labels` JSON attribute (e.g. `labels='{"clear":"Effacer"}'`); it is merged
   * over the English `fallback`, so a partial object localises only the keys it
   * names. A malformed attribute is ignored rather than thrown — a bad label
   * must not take the widget down. Returns `fallback` when no override exists.
   */
  export function labelText(host, key, fallback) {
    const def = fallback !== undefined ? fallback : key;
    const catVal = (CONTOUR_MESSAGES && CONTOUR_MESSAGES[key]) ? CONTOUR_MESSAGES[key] : null;
    // R37-038 precedence: labels attr > explicit call-site fallback > catalog
    // > key. Nine keys carry intentionally distinct per-component fallbacks
    // (e.g. `empty` → "No notifications" vs "Empty"); catalog-first would
    // flatten that copy, so the catalog is the registry/default for
    // fallback-less calls and the gen-messages completeness check — rendered
    // copy is byte-identical to before the catalog landed.
    const base = fallback !== undefined ? def : (catVal || def);
    const raw = host && host.getAttribute ? host.getAttribute("labels") : null;
    if (!raw) return base;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && typeof parsed[key] === "string" && parsed[key]) return parsed[key];
    } catch (e) { /* a malformed labels attribute is ignored, not fatal */ }
    return base;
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
   * R31-160: write markup through a Trusted Types policy, when the page has one.
   *
   * The system has ~86 `innerHTML` sinks. Under
   * `Content-Security-Policy: require-trusted-types-for 'script'` a raw
   * `el.innerHTML = "..."` throws even for a constant string, because the sink
   * demands a TrustedHTML. This helper is the one place that crosses that
   * boundary: it routes the string through a named policy (`contour-html`) whose
   * `createHTML` is the identity for the strings this system already controls
   * (constants, `sanitizeHtml()` output, `iconMarkup()`), so a page that sets
   * the policy is satisfied and a page that does not is unaffected.
   *
   * The policy is created lazily and only when `window.trustedTypes` exists, so
   * a browser without Trusted Types (or a page without the CSP) takes the plain
   * path. It never installs a global default policy — a consumer that wants to
   * audit every sink names its own policy and this helper uses it if present.
   */
  let _contourHtmlPolicy = null;
  export function setHTML(el, html) {
    if (!el) return;
    const empty = html == null || html === "";
    if (!empty && typeof window !== "undefined" && window.trustedTypes && typeof window.trustedTypes.createPolicy === "function") {
      if (!_contourHtmlPolicy) {
        try { _contourHtmlPolicy = window.trustedTypes.createPolicy("contour-html", { createHTML: (s) => s }); }
        catch (e) { _contourHtmlPolicy = null; /* a consumer already named it */ }
      }
      el.innerHTML = _contourHtmlPolicy ? _contourHtmlPolicy.createHTML(html) : html;
      return;
    }
    el.innerHTML = empty ? "" : html;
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
  // R34-35: opt-in lifecycle diagnostics (page-wide, off by default).
  let DIAG = typeof location !== "undefined" && /[?&]contour-diag\b/.test(location.search || "");
  export function contourDiagnosticsEnabled() { return DIAG; }
  export function setContourDiagnostics(on) { DIAG = !!on; }
  export class ContourBase extends _ContourBaseParent {
    static formAssociated = false;
    // R35: a behavior-only subclass (a withResilience/withBrownout mixin that
    // adds lifecycle without drawing markup) has nothing to render. Default to
    // a no-op so connectedCallback/attributeChangedCallback do not throw
    // "this.render is not a function" — subclasses that draw override it.
    render() {}
    constructor() {
      super();
      this._ac = null;
      if (this.constructor.formAssociated && typeof this.attachInternals === "function") {
        this._internals = this.attachInternals();
      }
    }
    // R37-019: AbortController-backed listener registration. One controller
    // per mount: disconnectedCallback aborts it (every listen() registration
    // dies together), and reconnect re-creates it lazily because connected-
    // Callback resets _wired* flags and re-runs enhance(). Prefer this over
    // raw addEventListener in enhance() for host/document/window listeners;
    // generated-node listeners still delegate on the host (AGENTS rule 12).
    listen(target, type, fn, options) {
      if (!target || typeof target.addEventListener !== "function") return this;
      if (typeof AbortController === "undefined") { target.addEventListener(type, fn, options); return this; }
      if (!this._ac) this._ac = new AbortController();
      try { target.addEventListener(type, fn, { ...(options || {}), signal: this._ac.signal }); }
      catch (e) { target.addEventListener(type, fn, options); }
      return this;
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

    // R37-070: runtime introspection — every registered element's observed
    // attributes and declared properties, for DevTools panels and agents.
    static describe() {
      const elements = (window.ContourElements || []).map((tag) => {
        const ctor = (typeof customElements !== "undefined") ? customElements.get(tag) : null;
        let observed = [];
        let properties = [];
        try { observed = ctor && ctor.observed ? [...ctor.observed] : []; } catch (e) { observed = []; }
        try { properties = ctor && ctor.properties ? Object.keys(ctor.properties) : []; } catch (e) { properties = []; }
        return { tag, observed, properties };
      });
      return { elements, version: (window.Contour && window.Contour.version) || "1.0" };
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
     * R34-35: opt-in lifecycle diagnostic. Returns a snapshot of the host's
     * render/observer/listener counters so a page (or a test) can see what the
     * component is doing without a devtools trace. Enabled globally with
     * `?contour-diag` (or `contourDiagnosticsEnabled()`); when off it is a pure
     * read with no side effects.
     */
    contourDiagnostics() {
      return {
        tag: this.tagName.toLowerCase(),
        updateMode: this.constructor.updateMode,
        renderCount: this.renderCount,
        observed: [...(this.constructor.observedAttributes || [])],
        hostListeners: this._contourHostListeners ? this._contourHostListeners.length : 0,
        childNodes: this.childNodes.length,
      };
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
      // R34-35: opt-in lifecycle trace — one line per render, only when enabled.
      if (DIAG) console.debug("[contour:diag] render", this.tagName.toLowerCase(), this._contourRenderCount);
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
      for (const [name, rawSpec] of Object.entries(props)) {
        // R34-46: resolve the complete descriptor; the runtime honours every
        // field, and the defaults reproduce the historical behaviour exactly
        // (reflect true, null clears, JSON copied) so an unannotated property
        // is unchanged.
        const spec = normalizeProperty(name, rawSpec);
        const attr = spec.attribute;
        const type = spec.type;
        const reflect = spec.reflect;
        const nullMode = spec.null;
        const collection = spec.collection;
        if (reflect) declared.add(attr);
        const store = () => (this._contourPropValues || (this._contourPropValues = {}));
        Object.defineProperty(ctor.prototype, name, {
          get() {
            if (!reflect) {
              const s = store.call(this);
              return name in s ? s[name] : (rawSpec && rawSpec.default !== undefined ? rawSpec.default : null);
            }
            const raw = this.getAttribute(attr);
            // R31-37: a boolean property must agree with what render() draws.
            // The render path reads flags through flagOn()/flagOnValue(), which
            // treat "false"/"0"/"off" as OFF; returning `raw !== null` here made
            // `el.closable` true for `closable="false"` while the close button
            // was absent. Presence with a false-y string is off.
            if (type === Boolean) return flagOnValue(raw);
            if (raw === null) return rawSpec && rawSpec.default !== undefined ? rawSpec.default : null;
            if (type === Number) { const n = Number(raw); return Number.isNaN(n) ? null : n; }
            if (type === JSON_TYPE) {
              if (collection === "mutate") { const s = store.call(this); if (name in s) return s[name]; }
              return deserialize(raw);
            }
            return raw;
          },
          set(v) {
            if (!reflect) {
              if (v === null || v === undefined) {
                if (nullMode === "preserve") return;
                delete store.call(this)[name];
              } else store.call(this)[name] = v;
              this.requestRender();
              return;
            }
            if (v === null || v === undefined) {
              if (nullMode === "preserve") return;
              this.removeAttribute(attr);
              return;
            }
            // R24-91: `false` removes a reflected attribute (a boolean's off
            // state and the historical non-boolean behaviour agree here).
            if (v === false) { this.removeAttribute(attr); return; }
            if (type === Boolean) {
              // route string negatives ("false", "0", "no", "off", …) through
              // the flagOn vocabulary so el.disabled = "false" stays off.
              if (!flagOnValue(v)) this.removeAttribute(attr);
              else this.setAttribute(attr, "");
              return;
            }
            if (type === JSON_TYPE && collection === "mutate") store.call(this)[name] = v;
            this.setAttribute(attr, serialize(v));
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
          // CI-11: _wiredFormData and _wiredValueTracking are NOT reset here.
          // Their listeners live on the host and survive a disconnect (they are
          // added outside _runEnhance, so _contourHostListeners does not track
          // them and disconnectedCallback does not remove them). Resetting the
          // flag would re-add a duplicate pair on every reconnect. _wireFormData
          // re-wires against a new form owner via its own disposer; value
          // tracking is host-bound and needs no re-wire.
          if (key.startsWith("_wired") && key !== "_wiredFormData" && key !== "_wiredValueTracking") {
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
      // R37-019: abort every listen() registration from this mount.
      if (this._ac) { try { this._ac.abort(); } catch (e) { /* already aborted */ } this._ac = null; }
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
    // R35-001/003: the single capability-safe writers. jsdom's attachInternals()
    // returns an ElementInternals without setFormValue/setValidity; a direct call
    // throws an unhandled async TypeError (the unit lane then exits non-zero
    // despite every test passing). Every form family routes through these two
    // helpers instead of touching `this._internals` directly, so one partial
    // platform implementation degrades cleanly across the whole family.
    _setFormValue(value) {
      if (!this._internals || typeof this._internals.setFormValue !== "function") return;
      this._internals.setFormValue(value);
    }
    _setValidity(flags, msg) {
      if (!this._internals || typeof this._internals.setValidity !== "function") return;
      this._internals.setValidity(flags, msg);
    }
    _syncFormValue() {
      // jsdom's attachInternals() returns an ElementInternals without
      // setFormValue/setValidity; guard so a form-associated component under
      // test does not throw an unhandled async TypeError (the unit lane then
      // exits non-zero despite every test passing).
      if (!this._internals || typeof this._internals.setFormValue !== "function") return;
      // A boolean group (a contour-radio-list) submits the *checked* item's
      // value, so prefer the checked control over the first one found.
      const ctl = this.querySelector("input:checked, textarea, select") || this.querySelector("input, textarea, select");
      if (!ctl) return;
      const boolean = ctl.type === "checkbox" || ctl.type === "radio";
      const value = boolean ? (ctl.checked ? (ctl.value || "on") : null) : ctl.value;
      this._setFormValue(value);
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
      this._setValidity(flags, msg);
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
      if (!this._internals) return;
      // R34-45: rebind when the form owner changes. The `form` attribute can be
      // set, removed or changed after the host is connected (and a host can be
      // moved between forms); the platform updates `_internals.form` and fires
      // `formAssociatedCallback`, but listeners added for the previous owner
      // would keep firing on the old form and never on the new one. `_wiredForm`
      // is the owner the current listeners are bound to; a mismatch detaches the
      // old listeners before binding the new, so exactly one form is listened to.
      const form = this._internals.form;
      if (form === this._wiredForm) return; // already bound to this owner
      if (this._formDataCleanup) { this._formDataCleanup(); this._formDataCleanup = null; }
      this._wiredForm = form || null;
      this._wiredFormData = !!form;
      if (!form) return;
      const myName = this.getAttribute("name");
      const onFormChange = (e) => {
        const t = e.target;
        if (t && t.type === "radio" && t.name && t.name === myName) this._syncFormValue();
      };
      form.addEventListener("change", onFormChange);
      const onFormData = () => this._syncFormValue();
      form.addEventListener("formdata", onFormData);
      this._formDataCleanup = () => {
        form.removeEventListener("change", onFormChange);
        form.removeEventListener("formdata", onFormData);
      };
      // One onDispose per mount (not per rebind): it runs the *current* cleanup
      // and resets the guard so a reconnect re-registers against the new owner.
      if (!this._formDataDisposeWired) {
        this._formDataDisposeWired = true;
        onDispose(this, () => {
          if (this._formDataCleanup) { this._formDataCleanup(); this._formDataCleanup = null; }
          this._wiredForm = null;
          this._wiredFormData = false;
          this._formDataDisposeWired = false;
        });
      }
    }

    // The form owner changed (the `form` attribute was set/removed/changed, or
    // the host was moved between forms). Rebind the form listeners to the new
    // owner (R34-45); a no-op for non-form components.
    formAssociatedCallback() {
      this._wireFormData();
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

    // R33-42: state serialization. `toJSON()` captures the author-controlled
    // surface (the observed attributes that are present) as a plain object;
    // `fromJSON(obj)` restores it. This is the state a host copies, shares or
    // undoes — it deliberately excludes internal/generated state.
    toJSON() {
      const out = {};
      for (const attr of this.constructor.observed || []) {
        const v = this.getAttribute(attr);
        if (v !== null) out[attr] = v;
      }
      return out;
    }
    fromJSON(obj) {
      if (!obj || typeof obj !== "object") return this;
      for (const [key, value] of Object.entries(obj)) {
        if (value === null || value === undefined) this.removeAttribute(key);
        else this.setAttribute(key, String(value));
      }
      return this;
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
        const extra = ["brownout", "brownout-level", "brownout-reason", "brownout-recovery"];
        return Array.from(new Set(base.concat(extra)));
      }
      brownoutLevel() { return super.brownoutLevel ? super.brownoutLevel() : (parseInt(this.getAttribute("brownout-level") || this.getAttribute("brownout") || "0", 10) || 0); }
      shed(kind, threshold) { return this.brownoutLevel() >= (threshold || 1); }
      // R34-154: the degraded-state contract — why it is degraded, what was
      // shed, and the action that recovers it — published as one event so a
      // shell can badge the widget and a consumer can offer the recovery.
      brownoutDetail() {
        const level = this.brownoutLevel();
        return {
          level,
          reason: this.getAttribute("brownout-reason") || "",
          shed: level > 0,
          recovery: this.getAttribute("brownout-recovery") || "",
        };
      }
      attributeChangedCallback(name, old, val) {
        if (super.attributeChangedCallback) super.attributeChangedCallback(name, old, val);
        if (name === "brownout" || name === "brownout-level" || name === "brownout-reason" || name === "brownout-recovery") {
          this.dispatchEvent(new CustomEvent("contour:brownout", { bubbles: true, composed: true, detail: this.brownoutDetail() }));
        }
      }
    };
  }
  // Lit-compatible brownout contract (P20): framework-neutral helpers a Lit (or any) base can adopt without inheriting ContourBase — read level from attributes, shed by threshold, publish detail. The withBrownout mixin above remains the vanilla ContourBase path.
  export function brownoutLevelFrom(host) {
    if (!host || typeof host.getAttribute !== "function") return 0;
    return parseInt(host.getAttribute("brownout-level") || host.getAttribute("brownout") || host.getAttribute("level") || "0", 10) || 0;
  }
  export function shouldShed(host, threshold) { return brownoutLevelFrom(host) >= (threshold || 1); }
  export function brownoutDetailFor(host) {
    const level = brownoutLevelFrom(host);
    const get = (n) => (host && typeof host.getAttribute === "function" ? host.getAttribute(n) || "" : "");
    return { level, reason: get("brownout-reason"), shed: level > 0, recovery: get("brownout-recovery") };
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
    // R34-59: a JSON format string is Intl options, so a consumer can name the
    // calendar system, numbering system and time zone (DST is resolved by Intl
    // for the named zone) rather than being stuck with the runtime defaults.
    const jsonOpts = (() => { if (typeof format === "string" && format.trim()[0] === "{") { try { return JSON.parse(format); } catch (e) { return null; } } return null; })();
    if (format === "date" || format === "time" || (jsonOpts && ("dateStyle" in jsonOpts || "timeStyle" in jsonOpts || "calendar" in jsonOpts || "timeZone" in jsonOpts))) {
      try {
        const opts = jsonOpts || (format === "time" ? { timeStyle: "short" } : undefined);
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

  /**
   * R34-59: the locale's first day of the week (0=Sunday … 6=Saturday), for a
   * calendar or date grid that must not assume Sunday. Uses `Intl.Locale`
   * `weekInfo`/`firstDay` where the platform exposes it, else a small region
   * table, else 0. DST and calendar-system edges are Intl's job; this is only
   * the week-start seam a grid needs.
   */
  export function weekStart(locale) {
    const loc = locale || (typeof navigator !== "undefined" && navigator.language) || "en";
    try {
      const info = new Intl.Locale(loc).weekInfo || new Intl.Locale(loc).getWeekInfo?.();
      if (info && typeof info.firstDay === "number") return info.firstDay % 7;
      const fd = new Intl.Locale(loc).firstDay;
      if (typeof fd === "number") return fd % 7;
    } catch (e) { /* older platform without weekInfo */ }
    // Region fallback: most of the world starts Monday (1); the US/Canada/JP
    // start Sunday (0); much of the Middle East starts Saturday (6).
    const region = (() => { try { return new Intl.Locale(loc).region; } catch (e) { return ""; } })();
    if (/^(US|CA|JP|IL|MO|PH|IN|TW|HK|KR|ZA|NG|KE|GH|ET|UG|TZ|ZW|ZM|MW|NA|BW|LS|SZ|SS|SD|MU|SC|AO|MZ|CV|ST|GW|GQ|GA|CF|TD|CD|CG|CM|CI|BJ|BF|ML|NE|SN|TG|LR|SL|GM|GN|GW|MR|DJ|SO|ER|BI|RW|AF|IR|SY|IQ|JO|LB|PS|YE|OM|AE|QA|BH|KW|SA|EG|LY|TN|DZ|MA|EH|SU|NP|BD|PK|MM|LA|KH|TH|VN|MY|SG|BN|TL|PG|FJ|SB|VU|WS|TO|KI|TV|NR|MH|FM|PW|CL|PE|CO|VE|EC|GY|SR|PY|UY|BO|AR|CR|DO|GT|HN|NI|PA|SV|BZ|JM|TT|GD|LC|VC|BB|BS|KN|DM|AG|AW|CW|SX|BQ|AI|GP|MQ|MS|KY|TC|VG|PR|VI|GU|AS|MP|UM|FK|GS|IO|TF|HM|NF|CX|CC|AQ|BV|HK|MO|TW|KR|KP|JP)$/.test(region)) return 0;
    if (/^(IL|IR|AF|BD|PK|MM|NP|BT|MV|SD|DJ|SO|YE|OM|QA|BH|KW|AE|SA|JO|LB|SY|IQ|PS|EG|LY|TN|DZ|MA|EH)$/.test(region)) return 6;
    return 1;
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
    window.ContourMessages = Object.freeze(CONTOUR_MESSAGES);
  }

  /** R37-127: read URL hash state into a plain object. */
  export function readUrlState() {
    const out = {};
    try {
      if (typeof location === "undefined" || !location.hash) return out;
      const hash = String(location.hash).replace(/^#/, "");
      if (!hash || !hash.includes("=")) return out;
      const params = new URLSearchParams(hash);
      for (const [k, v] of params) out[k] = v;
    } catch (e) { /* no location / malformed */ }
    return out;
  }

  /** R37-127: merge patch into URL hash params via replaceState. */
  export function writeUrlState(patch) {
    try {
      if (typeof location === "undefined" || typeof history === "undefined" || typeof history.replaceState !== "function") return;
      const hash = String(location.hash || "").replace(/^#/, "");
      if (hash && !hash.includes("=")) return; // anchor links win
      const params = new URLSearchParams(hash.includes("=") ? hash : "");
      if (patch && typeof patch === "object") {
        for (const k of Object.keys(patch)) {
          const v = patch[k];
          if (v === null || v === undefined) params.delete(k);
          else params.set(k, String(v));
        }
      }
      const newHash = params.toString();
      const url = (location.pathname || "") + (location.search || "") + (newHash ? "#" + newHash : "");
      history.replaceState(null, "", url);
    } catch (e) { /* no history API */ }
  }
