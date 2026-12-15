export var CONTOUR_VERSION = "1.21.1";
  /** Frozen event vocabulary with the public detail keys for each event. */
  export const CONTOUR_EVENTS = {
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
  };

export const CONTOUR_MESSAGES = {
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
};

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
    // Freeze + publish the vocabularies on first registration, not at import:
    // the exports are plain data consts so bundlers can drop them when only a
    // pure helper is imported. Any registration path still exposes them (A2).
    if (typeof window !== "undefined" && !window.ContourEvents) {
      Object.freeze(CONTOUR_EVENTS);
      Object.freeze(CONTOUR_MESSAGES);
      window.ContourEvents = CONTOUR_EVENTS;
      window.ContourMessages = CONTOUR_MESSAGES;
    }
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
 * Downsample a numeric series for rendering while preserving its shape.
 *
 * A fixed-stride sample drops extrema and short spikes: a 600-point cap over
 * 10,000 samples can step straight over a one-sample peak. Partition the
 * interior into buckets and keep each bucket's minimum and maximum index (in
 * input order), so peaks and troughs survive the reduction. Endpoints are
 * always kept. Returns a copy untouched when the input already fits.
 *
 * @param {number[]} values finite numbers, in plot order
 * @param {number} max target maximum length (>= 4)
 * @returns {number[]}
 */
export function decimateMinMax(values, max) {
  if (!Array.isArray(values)) return [];
  const n = values.length;
  if (n <= max) return values.slice();
  if (max < 4) {
    const step = Math.ceil(n / max);
    const out = [];
    for (let i = 0; i < n; i += step) out.push(values[i]);
    if (out[out.length - 1] !== values[n - 1]) out.push(values[n - 1]);
    return out;
  }
  // Reserve the two endpoints; the rest of the budget is split across buckets,
  // each contributing up to two points (its min and its max).
  const buckets = Math.max(1, Math.floor((max - 2) / 2));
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
    const runActivation = (tab, focus, trusted) => {
      // Keyboard activation must update aria-selected synchronously so assistive
      // technology is not read a stale tab. A programmatic (untrusted) click is
      // the same case: a `.click()` from a test or a consumer must swap
      // synchronously, not wait on a rendering frame a headless engine may never
      // produce (a webkit flake). Only a real pointer activation animates.
      const can = !focus && trusted !== false && typeof document.startViewTransition === "function"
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
        runActivation(tab, false, e.isTrusted);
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
      if (next) runActivation(next, true, e.isTrusted);
    });
    // Respect an author-marked selected tab; fall back to the first. With
    const tabs = tabsOf();
    const persist = host.getAttribute("persist");
    const urlStateAttr = host.getAttribute("data-url-state");
    const urlStateEnabled = urlStateAttr !== null;
    const urlStateParam = urlStateEnabled ? (String(urlStateAttr).trim() === "" ? "tab" : String(urlStateAttr).trim()) : null;
    let restored = null;
    if (persist === "storage" && host.id) {
      try { restored = localStorage.getItem("contour-tabs:" + host.id); } catch (e) { restored = null; }
    } else if (persist === "url") {
      try {
        // R34-13: scope the URL key to the host id so two tab sets on one page
        // do not share (and overwrite) a single `c-tabs` parameter.
        const urlKey = host.id ? "c-tabs-" + host.id : "c-tabs";
        const params = new URLSearchParams(window.location.search);
        const v = params.get(urlKey);
        if (v !== null) restored = v;
      } catch (e) { restored = null; }
    }
    const marked = tabs.find((t) => t.getAttribute("aria-selected") === "true");
    let first = marked || tabs[0];
    if (urlStateEnabled) {
      try {
        const st = readUrlState();
        const v = st && st[urlStateParam];
        if (v !== undefined && v !== null) {
          const idx = parseInt(v, 10);
          if (Number.isFinite(idx) && tabs[idx]) restored = String(idx);
        }
      } catch (e) { /* no location */ }
    }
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
          const urlKey = host.id ? "c-tabs-" + host.id : "c-tabs"; // R34-13
          url.searchParams.set(urlKey, String(e.detail && e.detail.index));
          window.history.replaceState(null, "", url.toString());
        } catch (err) { /* no history API */ }
      });
    }
    if (urlStateEnabled) {
      wcTrack(host, host, "contour:tab-change", (e) => {
        try { writeUrlState({ [urlStateParam]: e.detail && e.detail.index }); } catch (err) { /* no history API */ }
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
      positionIndicator(g, chosenOpt);
    }
    return seen;
  };
  // R37-113: sliding indicator pill. Positioned over the pressed option inside
  // the scroller's content box, so it tracks scroll. No measurement → no pill
  // (the option background fallback carries the state).
  const positionIndicator = (g, opt) => {
    if (!g || !opt) return;
    let pill = g.querySelector(".c-segmented__indicator");
    if (!pill) {
      pill = document.createElement("span");
      pill.className = "c-segmented__indicator";
      pill.setAttribute("aria-hidden", "true");
      g.insertBefore(pill, g.firstChild);
    }
    const x = opt.offsetLeft;
    const w = opt.offsetWidth;
    if (!w) { pill.style.inlineSize = "0px"; return; }
    pill.style.inlineSize = w + "px";
    pill.style.transform = `translateX(${x}px)`;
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
    positionIndicator(seg, btn);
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
    else if (e.key === "Escape") {
      const list = liveList();
      if (list && !list.hasAttribute("hidden")) { e.preventDefault(); e.stopPropagation(); }
      close();
    }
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
       // U-8: honour a 0-based pager's bounds (index-base="0").
       const base = host.getAttribute("index-base") === "0" ? 0 : 1;
       const links = wcAll(host, ".c-pagination__link").filter((b) => !b.getAttribute("data-action"));
       const cur = links.find((b) => b.getAttribute("aria-current") === "page");
       const curPage = cur ? (parseInt(cur.textContent, 10) || base) : base;
       const page = action === "prev" ? Math.max(base, curPage - 1) : Math.min(base + links.length - 1, curPage + 1);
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
      // jsdom defines window.scrollTo but logs "Not implemented" and throws;
      // skip it there. Real browsers restore the scroll position.
      if (typeof window.scrollTo === "function" && !navigator.userAgent.includes("jsdom")) {
        try { window.scrollTo(modalSavedX, modalSavedY); } catch (err) { /* jsdom */ }
      }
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
  invalid: "Invalid data.",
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

/**
 * Shared dashboard analysis-state vocabulary (R34-162).
 *
 * A dashboard composes several widgets and each may be loading, stale,
 * partial, filtered, selected, locked or pinned at once. This is the one
 * vocabulary a shell reads to badge a widget and a consumer reads to reason
 * about it: a component reflects its state as `data-analysis-state` and
 * announces the label, so no widget invents its own word for the same
 * condition. `ready` is the neutral default; the seven analysis states are
 * additive overlays on top of the load lifecycle (empty/loading/error).
 */
export const ANALYSIS_STATES = Object.freeze({
  loading: "Loading…",
  stale: "Updating…",
  partial: "Partial data",
  filtered: "Filtered",
  selected: "Selected",
  locked: "Locked",
  pinned: "Pinned",
  ready: "Ready",
});

/** Resolve an analysis-state label (R34-162). Unknown keys fall back to ready. */
export function analysisLabel(key) {
  return ANALYSIS_STATES[key] || ANALYSIS_STATES.ready;
}

/**
 * Reflect a host's analysis state (R34-162): set `data-analysis-state` (the
 * styling/test hook) and return the label. An unknown or absent key clears the
 * attribute back to the neutral `ready` contract. The host renders the label;
 * this only owns the vocabulary and the attribute.
 */
export function setAnalysisState(host, key) {
  const state = ANALYSIS_STATES[key] ? key : "ready";
  if (state === "ready") host.removeAttribute("data-analysis-state");
  else host.setAttribute("data-analysis-state", state);
  return analysisLabel(state);
}

// One in-flight request per URL, shared by every host that asked for it.
const remoteInflight = new Map();
// The last result per URL, so a re-mounted host paints instead of re-asking. A
// bounded entry count AND byte budget (R34-143): a few huge payloads must not
// crowd out many small ones, and the cache must not grow without limit.
const REMOTE_CACHE_MAX = 64;
const REMOTE_CACHE_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const remoteCache = new Map();
let remoteCacheBytes = 0;

const byteLen = (v) => { try { return JSON.stringify(v).length; } catch (e) { return 0; } };
function cacheEvict(key) {
  if (!remoteCache.has(key)) return;
  remoteCacheBytes -= byteLen(remoteCache.get(key));
  remoteCache.delete(key);
}
function cacheClear() {
  remoteCache.clear();
  remoteCacheBytes = 0;
}

function cacheResult(src, data) {
  const size = byteLen(data);
  // A single payload larger than the whole budget is not cached.
  if (size > REMOTE_CACHE_MAX_BYTES) return;
  // Evict oldest (Map insertion order) until both the entry and byte bounds hold.
  while (remoteCache.size >= REMOTE_CACHE_MAX || (remoteCacheBytes + size > REMOTE_CACHE_MAX_BYTES && remoteCache.size > 0)) {
    cacheEvict(remoteCache.keys().next().value);
  }
  cacheEvict(src); // replace an existing key without double-counting bytes
  remoteCache.set(src, data);
  remoteCacheBytes += size;
}

// Circuit breaker per URL (R33-73). A dead endpoint must not be hammered on
// every mount and every `refresh` tick: after CIRCUIT_THRESHOLD consecutive
// failures the circuit "opens" and hosts fail fast without a network call. It
// "half-opens" after the cooldown to let a single probe through, and a success
// closes it. The state is keyed by URL, the same key the cache and the in-flight
// map use, so one endpoint shares one circuit across every host that asks for it.
const CIRCUIT_THRESHOLD = 3;
const CIRCUIT_COOLDOWN_MS = 30000;
const remoteCircuit = new Map(); // src -> { failures, openUntil }

function circuitState(src) {
  const c = remoteCircuit.get(src);
  if (!c || !c.openUntil) return "closed";
  return Date.now() < c.openUntil ? "open" : "half-open";
}

function circuitRecordFailure(src) {
  const c = remoteCircuit.get(src) || { failures: 0, openUntil: 0 };
  c.failures += 1;
  if (c.failures >= CIRCUIT_THRESHOLD) c.openUntil = Date.now() + CIRCUIT_COOLDOWN_MS;
  remoteCircuit.set(src, c);
}

function circuitRecordSuccess(src) {
  remoteCircuit.delete(src);
}

// R34-151: the module-level caches — the URL result cache, the circuit breaker
// and the in-flight map — outlive any single host, so without a document-lifetime
// policy a bfcache snapshot restores them into a page the reader left and came
// back to: a stale result painted without re-asking, an open circuit that fails
// fast for the rest of the cooldown, or a half-dead in-flight entry no host is
// waiting on. `pagehide` drops all three and aborts live requests; a persisted
// `pageshow` (a bfcache restore) leaves them empty so the first host to ask
// re-fetches. Registered once for the document; a no-op where `window` is absent
// (SSR import).
let _docLifetimeWired = false;
function wireDocumentLifetime() {
  if (_docLifetimeWired) return;
  _docLifetimeWired = true;
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
  const dropAll = () => {
    // Clear each entry's waiters before aborting, so the rejection handler that
    // would mark hosts as errored iterates an empty set — a page going away is
    // not a load failure, and a restored page must not open on a false error.
    for (const entry of remoteInflight.values()) {
      entry.hosts.clear();
      try { entry.controller.abort(); } catch (e) { /* already settled */ }
    }
    remoteInflight.clear();
    cacheClear();
    remoteCircuit.clear();
  };
  window.addEventListener("pagehide", dropAll);
  window.addEventListener("pageshow", (e) => { if (e.persisted) dropAll(); });
}
// No top-level call: states.mjs must stay side-effect-free for tree-shaking.
// loadRemote() wires this on first use — the only path that populates the
// inflight/cache/circuit maps the policy drops.

function setStatus(host, status) {
  host._remoteStatus = status;
  // R34-153: a retry is no longer pending once the request re-issues (loading)
  // or settles (ready/error); `idle` (set by the retry handler itself) leaves
  // the pending flag for the immediate re-render to clear.
  if (status === "loading" || status === "ready" || status === "error") host._contourRetryPending = false;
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
  wireDocumentLifetime();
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

  // Circuit open (R33-73): the endpoint has failed CIRCUIT_THRESHOLD times in a
  // row and the cooldown has not elapsed. Fail fast without a network call; the
  // host paints the error state and the next mount after the cooldown probes.
  if (circuitState(src) === "open") {
    setStatus(host, "error");
    host._remoteError = STATE_FALLBACK.error;
    return;
  }

  leaveRequest(host);
  host._remoteSrc = src;
  // R34-129: the moment the request was issued, for an opt-in minimum-busy floor.
  const started = Date.now();
  setStatus(host, "loading");

  let entry = remoteInflight.get(src);
  if (!entry) {
    entry = { hosts: new Set(), controller: new AbortController(), cacheKey, cacheKeys: new Set() };
    remoteInflight.set(src, entry);
    // All three arguments: `host` carries the timeout attribute and owns the
    entry.promise = startFetch(host, src, entry).then(
      (data) => {
        if (remoteInflight.get(src) === entry) remoteInflight.delete(src);
        // A success closes the circuit (R33-73): the endpoint answered.
        circuitRecordSuccess(src);
        // The entry is keyed by URL, but a host that named a cache-key must be
        cacheResult(src, data);
        for (const k of entry.cacheKeys) {
          if (k && k !== src) cacheResult(k, data);
        }
        for (const h of entry.hosts) {
          h._remoteData = data;
          h._remoteEntry = null;
          // R34-129: opt-in minimum-busy floor (`min-busy="<ms>"`). A load that
          // resolves faster than the floor holds the loading state for the
          // remainder, so a fast response does not flash a spinner. Default off
          // (no attribute) keeps the immediate behaviour.
          const floor = Number(h.getAttribute("min-busy")) || 0;
          const wait = floor > 0 ? Math.max(0, floor - (Date.now() - started)) : 0;
          const finish = () => {
            setStatus(h, "ready");
            emitState(h, "contour:load", { src, count: countOf(data) });
          };
          if (wait > 0) {
            if (h._remoteMinBusy) clearTimeout(h._remoteMinBusy);
            h._remoteMinBusy = setTimeout(finish, wait);
          } else {
            finish();
          }
        }
      },
      (err) => {
        if (remoteInflight.get(src) === entry) remoteInflight.delete(src);
        // A failure counts toward opening the circuit (R33-73).
        circuitRecordFailure(src);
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
  cacheEvict(srcOrKey);
  // Clearing the cache is also the page-side way to close an open circuit
  // (R33-73): an admin action or a websocket that says the endpoint recovered
  // should let the next host probe immediately rather than wait the cooldown.
  remoteCircuit.delete(srcOrKey);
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
    // R34-50: honour prefers-reduced-data at runtime — a 4× longer poll and a
    // reflected flag, so a metered/limited user is not re-fetching on the
    // default cadence. The data stays live, just cheaper.
    if (prefersReducedData()) {
      host.setAttribute("data-reduced-data", "");
      host._remoteTimer = setTimeout(tick, Math.max(1000, seconds * 1000 * reducedDataFactor()));
      return;
    }
    host.removeAttribute("data-reduced-data");
    const src = host.getAttribute("src");
    const namedKey = host.getAttribute("cache-key");
    if (namedKey) cacheEvict(namedKey);
    cacheEvict(src);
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

/**
 * R34-17: the one virtual-window range calculation, shared by every virtualized
 * list/table/grid. Given a scroll offset, the measured row height, the measured
 * viewport height and the total row count, return the `[start, end)` band to
 * render plus an `overscan` of rows above and below so a fast wheel never shows
 * a blank edge. The table and the data grid both call this instead of each
 * re-deriving the clamp (which is how a 400px guess and a measured height came
 * to disagree in the first place).
 */
export function virtualRange(scrollTop, rowHeight, viewport, total, overscan = 6) {
  const rh = rowHeight > 0 ? rowHeight : 1;
  const count = Math.ceil((viewport > 0 ? viewport : 400) / rh) + overscan;
  let start = Math.floor((scrollTop || 0) / rh);
  if (start < 0) start = 0;
  const maxStart = Math.max(0, total - count);
  if (start > maxStart) start = maxStart;
  const end = Math.min(total, start + count);
  return { start, end, count };
}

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
  // R34-152: an authored `loading` always paints the loading state — the author
  // asked for it. A *remote* load only paints the spinner on the first load,
  // when there is nothing to show yet; a refresh keeps the previous content on
  // screen (stale-while-revalidate) under `aria-busy`, so a background poll or
  // a retry does not blank a grid the reader is scrolled into. Selection and
  // scroll live in the component and are left untouched.
  if (loading !== null) {
    host.appendChild(stateNode(block, "loading", loading || stateLabel(host, "loading")));
    return true;
  }
  if (host._remoteStatus === "loading") {
    if (host._remoteData === undefined) {
      host.appendChild(stateNode(block, "loading", stateLabel(host, "loading")));
      return true;
    }
    return false;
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
      setHTML(btn, '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-refresh" /></svg>');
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
 * R36-078: paint the error state for a malformed JSON attribute. A console
 * warning alone leaves an empty labelled region indistinguishable from
 * "no items"; the rendered error node (the block's __error class, styled
 * like every other state node) makes the authoring mistake visible in the
 * page during development. Cleared at the top of the next render via
 * clearJsonError so fixing the attribute removes the notice.
 */
export function renderJsonError(host, block, attrLabel) {
  clearJsonError(host);
  const node = stateNode(block, "error", `${stateLabel(host, "invalid")} (${attrLabel || "attribute"})`);
  node.dataset.jsonError = "";
  host.appendChild(node);
}

/** Remove any JSON-error notice a previous render painted. */
export function clearJsonError(host) {
  if (!host || !host.querySelectorAll) return;
  host.querySelectorAll("[data-json-error]").forEach((n) => n.remove());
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
    // R34-153: one retry at a time. A retry already in flight must not be
    // re-issued by a second click — that produced duplicate requests and
    // duplicate start events. The button only exists in the error state, but a
    // fast double-click (two clicks in one task, before the re-render microtask
    // flips the status to loading) lands here twice; `_contourRetryPending`
    // closes that window and is cleared by `setStatus` when the request
    // re-issues (loading) or settles (ready/error).
    if (host._contourRetryPending || host._remoteStatus === "loading") return;
    const hadFocus = document.activeElement === btn;
    // Invalidate only the source this host asked under (and its named key), so
    // a retry does not evict an unrelated endpoint's cache. Filters, sort,
    // selection and scroll are component state and are deliberately preserved.
    const src = host.getAttribute("src");
    const namedKey = host.getAttribute("cache-key");
    if (namedKey) cacheEvict(namedKey);
    if (src) cacheEvict(src);
    leaveRequest(host);
    host._remoteSrc = null;
    host._remoteData = undefined;
    setStatus(host, "idle");
    if (src) host._contourRetryPending = true;
    // Start event now; the result arrives as the loader's own contour:load /
    // contour:error when the request settles, so listeners get a matched pair.
    emitState(host, "contour:retry", { src });
    host.requestRender();
    // R34-153: the retry button is about to be replaced by the re-render; if it
    // held focus, return focus to the host's first control (or the host) so
    // focus is not dropped to <body>.
    if (hadFocus) queueMicrotask(() => {
      if (!host.isConnected) return;
      const f = host.querySelector('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
      const t = f || (typeof host.focus === "function" ? host : null);
      if (t) { try { t.focus(); } catch (err) {} }
    });
  });
}

/* ============================================================================
   Resilience (R34-154/155/156/159/161)
   ----------------------------------------------------------------------------
   A degraded surface is not a blank one: the widget keeps its last good data,
   says why it is degraded, names what was shed and the action that recovers it.
   These helpers are the shared vocabulary the state, map and data families use
   so a shell reads one shape and a consumer writes one handler.
   ========================================================================= */

/** R34-161: a malformed payload is typed and non-fatal — never a blank widget. */
export function emitParseError(host, { src, reason, partial } = {}) {
  emitState(host, "contour:parse-error", {
    src: src || (host.getAttribute && host.getAttribute("src")) || "",
    reason: reason || "parse",
    partial: !!partial,
  });
}

/** R34-155: bridge an async / engine / render error into the page error contract. */
export function bridgeError(host, err, name) {
  const n = name || (err && err.name) || "error";
  const message = (err && err.message) || String(err || "Unknown error");
  const status = (err && err.status) || 0;
  if (host._remoteStatus !== "error") setStatus(host, "error");
  host._remoteError = message;
  emitState(host, "contour:error", {
    src: (host.getAttribute && host.getAttribute("src")) || "",
    message,
    name: n,
    status,
  });
}

/**
 * R34-159: a debounced ResizeObserver with stale-callback cancellation. The
 * callback runs on the trailing edge only, so a drag that fires a burst of
 * observations collapses to one settle; the returned disposer disconnects and
 * cancels any pending callback, so a detached host never runs a stale one.
 */
export function onResizeSettled(el, cb, { wait = 120, immediate = false } = {}) {
  if (!el || typeof ResizeObserver === "undefined") return () => {};
  let timer = 0;
  const ro = new ResizeObserver(() => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = 0; cb(); }, wait);
  });
  ro.observe(el);
  if (immediate) cb();
  return () => { ro.disconnect(); if (timer) clearTimeout(timer); };
}

/** R34-156: is the browser offline? (navigator is absent under jsdom/SSR.) */
function offlineFlag() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

/**
 * R34-50: `prefers-reduced-data` is a runtime budget, not a CSS media query.
 * Removing an animation saves no bytes; the bytes are the remote refresh, the
 * streaming cadence and the tile quality. A host reads this to slow its poll,
 * thin its stream and drop tile detail. Absent under jsdom/SSR (matchMedia is
 * not defined there), so it degrades to "no preference".
 */
export function prefersReducedData() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-data: reduce)").matches;
}

/** R34-50: the reduced-data poll multiplier — a 4× longer interval, floored. */
function reducedDataFactor() {
  return prefersReducedData() ? 4 : 1;
}

/**
 * R34-156: offline/online lifecycle mixin. Reflects `data-offline`, emits
 * `contour:offline` / `contour:online`, and exposes `isOffline()` so a host
 * can pause remote refresh and hold stale data rather than blanking. A host
 * that is already offline at connect is announced once.
 */
export function withResilience(Base) {
  return class extends Base {
    static get observed() {
      const base = (super.observed && Array.isArray(super.observed)) ? super.observed : [];
      return Array.from(new Set(base.concat(["offline"])));
    }
    connectedCallback() {
      if (super.connectedCallback) super.connectedCallback();
      if (this._resilienceWired || typeof window === "undefined") return;
      this._resilienceWired = true;
      this._onOffline = () => {
        this._offline = true;
        this.setAttribute("data-offline", "");
        emitState(this, "contour:offline", { reason: "network" });
      };
      this._onOnline = () => {
        this._offline = false;
        this.removeAttribute("data-offline");
        emitState(this, "contour:online", {});
      };
      this.listen(window, "offline", this._onOffline);
      this.listen(window, "online", this._onOnline);
      if (offlineFlag()) this._onOffline();
    }
    attributeChangedCallback(name, old, val) {
      if (super.attributeChangedCallback) super.attributeChangedCallback(name, old, val);
      if (name === "offline" && this.isConnected) {
        this._offline = this.hasAttribute("offline");
        this.toggleAttribute("data-offline", this._offline);
      }
    }
    isOffline() { return !!this._offline; }
  };
}

/**
 * ContourDevice — opt-in device APIs (R37-076…080).
 *
 * Every helper is feature-detected and degrades to a no-op (or the platform
 * fallback) when the API is absent. Nothing here runs on import: a consumer
 * opts in per call, and `prefers-reduced-motion` / `prefers-reduced-data`
 * are honoured where the platform exposes them.
 *
 *   syncTabs(name, onMessage)   BroadcastChannel cross-tab sync (R37-076),
 *                               storage-event fallback.
 *   wakeLock(host)              Screen Wake Lock for live monitoring
 *                               (R37-077); auto-releases on hide/disconnect.
 *   setBadge(count)             App Badging for unread activity (R37-078);
 *                               opt-out via `data-no-badge`.
 *   haptic(kind)                Vibration confirmations (R37-079), opt-in
 *                               only, reduced-motion respected.
 *   saveFile(name, content)     File System Access export (R37-080) with
 *                               download fallback.
 */

const has = (obj, key) => typeof obj !== "undefined" && obj !== null && key in obj;

function reducedMotion() {
  try { return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
}

/** Cross-tab sync over BroadcastChannel, storage-event fallback (R37-076). */
export function syncTabs(name, onMessage) {
  const channelName = "contour:" + name;
  let bc = null;
  try {
    if (has(window, "BroadcastChannel")) bc = new BroadcastChannel(channelName);
  } catch (e) { bc = null; }
  const handler = (e) => {
    try { onMessage(e && e.data !== undefined ? e.data : e); } catch (err) { /* consumer handler */ }
  };
  if (bc) {
    bc.onmessage = handler;
    return {
      post: (data) => { try { bc.postMessage(data); } catch (e) { /* closed */ } },
      close: () => { try { bc.close(); } catch (e) { /* closed */ } },
    };
  }
  const storageHandler = (e) => {
    if (!e || e.key !== channelName || !e.newValue) return;
    try { handler({ data: JSON.parse(e.newValue) }); } catch (err) { /* malformed */ }
  };
  window.addEventListener("storage", storageHandler);
  return {
    post: (data) => {
      try { localStorage.setItem(channelName, JSON.stringify({ data, at: Date.now() })); } catch (e) { /* private mode */ }
    },
    close: () => window.removeEventListener("storage", storageHandler),
  };
}

/** Screen Wake Lock for live monitoring (R37-077). Returns a release fn. */
export function wakeLock(host) {
  if (!has(navigator, "wakeLock")) return () => {};
  let sentinel = null;
  let released = false;
  const acquire = async () => {
    if (released || sentinel) return;
    try { sentinel = await navigator.wakeLock.request("screen"); } catch (e) { sentinel = null; }
  };
  const onVis = () => {
    if (document.hidden) {
      if (sentinel) { sentinel.release().catch(() => {}); sentinel = null; }
    } else {
      acquire();
    }
  };
  document.addEventListener("visibilitychange", onVis);
  acquire();
  return () => {
    released = true;
    document.removeEventListener("visibilitychange", onVis);
    if (sentinel) { sentinel.release().catch(() => {}); sentinel = null; }
  };
}

/** App Badging for unread activity (R37-078). No-op without the API or opt-out. */
export function setBadge(count, host) {
  if (host && host.hasAttribute && host.hasAttribute("data-no-badge")) return;
  if (!has(navigator, "setAppBadge")) return;
  try {
    if (count > 0) navigator.setAppBadge(count).catch(() => {});
    else navigator.clearAppBadge().catch(() => {});
  } catch (e) { /* unsupported */ }
}

/** Haptic confirmations (R37-079): opt-in only, reduced-motion respected. */
export function haptic(kind) {
  if (reducedMotion()) return;
  if (!has(navigator, "vibrate")) return;
  const patterns = { confirm: 10, success: [10, 30, 10], error: [40, 20, 40], tick: 5 };
  try { navigator.vibrate(patterns[kind] || patterns.confirm); } catch (e) { /* unsupported */ }
}

/** File System Access export (R37-080) with download fallback. */
export async function saveFile(filename, content, type) {
  const mime = type || "text/plain";
  if (has(window, "showSaveFilePicker")) {
    try {
      const handle = await window.showSaveFilePicker({ suggestedName: filename });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
      return true;
    } catch (e) {
      if (e && e.name === "AbortError") return false;
      /* fall through to download */
    }
  }
  try {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch (e) {
    return false;
  }
}


if (typeof window !== "undefined") {
  window.ContourVersion = CONTOUR_VERSION;
  if (!window.Contour) window.Contour = {
    format: { value: formatValue, number: (value, format, locale) => formatValue(value, format, locale), time: (value, locale) => { try { return new Intl.DateTimeFormat(locale || undefined).format(new Date(value)); } catch (e) { return String(value); } }, locale: (locale) => locale || (typeof navigator !== "undefined" ? navigator.language : "en") },
    markers: { shapes: MARKER_SHAPES, styles: markerStyles, assign: assignMarkers },
  };
  queueMicrotask(() => { try { window.dispatchEvent(new CustomEvent("contour:ready", { detail: { version: CONTOUR_VERSION, count: REGISTERED.length } })); } catch (e) {} });
}
