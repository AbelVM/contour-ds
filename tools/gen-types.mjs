#!/usr/bin/env node
import { inventory } from "./lib/inventory.mjs";
import { writeFileSync, readFileSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const inv = inventory();
const names = inv.components.names;
const tokens = Object.keys(inv.tokens.census);

// Parse CONTOUR_EVENTS from core.mjs for the event detail-payload interfaces (BY3-I7).
const coreSrc = readFileSync(join(ROOT, "src/js/wc/core.mjs"), "utf-8");
const evBlock = /CONTOUR_EVENTS\s*=\s*Object\.freeze\(\{([\s\S]*?)\n\s*\}\);/.exec(coreSrc);
const events = [];
if (evBlock) {
  for (const line of evBlock[1].split("\n")) {
    const m = line.match(/"(contour:[a-z-]+)"\s*:\s*\{\s*payload:\s*\[([^\]]*)\]/);
    if (!m) continue;
    const name = m[1];
    const payload = m[2].trim();
    const keys = payload ? payload.split(",").map((k) => k.trim().replace(/^"|"$/g, "")).filter(Boolean) : [];
    events.push({ name, keys });
  }
}

/** Map a Contour class name (ContourBtn) to its tag name (contour-btn). */
const classToTag = (className) => {
  // Strip "Contour" prefix, then kebab-case the rest
  const base = className.replace(/^Contour/, "");
  // Convert PascalCase to kebab-case
  const kebab = base.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  // Always prefix: a class whose own name starts with "Contour" (ContourContourPlot)
  // maps to contour-contour-plot, which is the tag define() actually registers.
  return "contour-" + kebab;
};

/** Map a block name (c-btn) to its tag name (contour-btn). */
const blockToTag = (block) => {
  const base = block.replace(/^c-/, "");
  // Always prefix: c-contour-plot -> contour-contour-plot (the registered tag),
  // not contour-plot. The old "avoid double prefix" rule silently dropped the
  // one component whose block name already carries the namespace.
  return "contour-" + base;
};

/** Parse a WC fragment file for Contour class definitions with observed/properties. */
const parseComponentFile = (filePath) => {
  const src = readFileSync(filePath, "utf-8");
  const components = [];

  // Map each class to the tag it is actually registered under via
  // define("contour-…", ClassName). The tag is the registered name, not the
  // kebab of the class — a class renamed to avoid a global-name collision
  // (R24-96: ContourVersionControl behind `contour-version`) must not silently
  // change the published type.
  const defineMap = new Map();
  for (const m of src.matchAll(/define\("(contour-[a-z0-9-]+)",\s*([A-Za-z0-9_$]+)\)/g)) {
    defineMap.set(m[2], m[1]);
  }

  // Find all class ContourXxx extends ContourBase { ... } blocks. A class may
  // extend another Contour class (e.g. ContourDataTable extends ContourTable),
  // so match `extends Contour\w+` and inherit the base's properties when the
  // subclass declares none of its own (R31-118: data-table had no typed attrs).
  const classRegex = /class\s+(Contour\w+)\s+extends\s+(Contour\w+)\s*\{([\s\S]*?)(?=\nclass\s+Contour|\n\/\/\s*==|$)/g;
  let match;
  while ((match = classRegex.exec(src)) !== null) {
    const className = match[1];
    const body = match[3];

    // Extract the return value of a static getter by counting braces/brackets.
    // Finds `static get X() { return <value>; }` and returns the raw <value> text.
    const extractReturn = (getterName) => {
      const startIdx = body.indexOf(`static get ${getterName}()`);
      if (startIdx === -1) return null;
      const retIdx = body.indexOf("return ", startIdx);
      if (retIdx === -1) return null;
      // Find the opening bracket/brace after "return "
      let openPos = -1;
      let openChar = "";
      for (let i = retIdx + 7; i < body.length; i++) {
        const ch = body[i];
        if (ch === "[" || ch === "{") { openPos = i; openChar = ch; break; }
        if (ch === ";") break; // no return value
      }
      if (openPos === -1) return null;
      const closeChar = openChar === "[" ? "]" : "}";
      let depth = 0;
      let closePos = -1;
      for (let i = openPos; i < body.length; i++) {
        if (body[i] === openChar) depth++;
        if (body[i] === closeChar) { depth--; if (depth === 0) { closePos = i; break; } }
      }
      if (closePos === -1) return null;
      return body.slice(openPos, closePos + 1);
    };

    const observedRaw = extractReturn("observed");
    const observed = observedRaw ? eval("(" + observedRaw + ")") : [];

    const propertiesRaw = extractReturn("properties");
    const properties = propertiesRaw ? eval("(" + propertiesRaw + ")") : {};

    // Extract event emissions: this.dispatchEvent(new CustomEvent("contour:xxx", ...))
    const eventMatches = body.matchAll(/new\s+CustomEvent\(\s*"(contour:[a-z-]+)"\s*,\s*\{[\s\S]*?detail:\s*\{([\s\S]*?)\}/g);
    const emittedEvents = new Set();
    for (const em of eventMatches) {
      emittedEvents.add(em[1]);
    }

    components.push({
      className,
      baseClass: match[2],
      tag: defineMap.get(className) || classToTag(className),
      observed,
      properties,
      events: Array.from(emittedEvents),
    });
  }

  return components;
};

// Parse all WC fragment files for component definitions.
const wcDir = join(ROOT, "src/js/wc");
const fragmentFiles = readdirSync(wcDir)
  .filter((f) => f.endsWith(".mjs") && f !== "core.mjs" && f !== "shadow.mjs" && f !== "registration.mjs" && f !== "index.mjs")
  .sort();

const allComponents = [];
for (const file of fragmentFiles) {
  const comps = parseComponentFile(join(wcDir, file));
  allComponents.push(...comps);
}

// R31-118: a subclass that declares no properties of its own inherits its
// base's attributes, so `contour-data-table` (extends ContourTable) is typed
// with the table's columns/rows/page/pageSize instead of a bare ContourElement.
const byClass = new Map(allComponents.map((c) => [c.className, c]));
const inheritProps = (comp, seen = new Set()) => {
  if (seen.has(comp.className)) return comp.properties;
  seen.add(comp.className);
  if (Object.keys(comp.properties).length === 0 && comp.baseClass && byClass.has(comp.baseClass)) {
    comp.properties = inheritProps(byClass.get(comp.baseClass), seen);
    comp.observed = comp.observed.length ? comp.observed : byClass.get(comp.baseClass).observed;
  }
  return comp.properties;
};
for (const comp of allComponents) inheritProps(comp);

// Parse actual registered light-DOM tags from all WC source files for
// define("contour-...") calls, so the TagNameMap never promises elements
// the bundle does not define.
const registeredTags = new Set();
for (const file of readdirSync(wcDir)) {
  if (!file.endsWith(".mjs")) continue;
  const src = readFileSync(join(wcDir, file), "utf-8");
  for (const m of src.matchAll(/define\("contour-([a-z0-9-]+)"/g)) {
    registeredTags.add("contour-" + m[1]);
  }
}
// calls and dynamic ones from SHADOW_SLOTS (contour-shadow-<block>).
const shadowSrc = readFileSync(join(wcDir, "shadow.mjs"), "utf-8");
const actualShadowTags = new Set();

// Static: shadow("contour-shadow-<name>", ...)
for (const m of shadowSrc.matchAll(/shadow\("contour-shadow-([a-z0-9-]+)"/g)) {
  actualShadowTags.add("contour-shadow-" + m[1]);
}

// Dynamic: SHADOW_SLOTS maps host tag -> array of blocks; each block becomes contour-shadow-<block>
const slotsMatch = shadowSrc.match(/const\s+SHADOW_SLOTS\s*=\s*\{([\s\S]*?)\n\s*\};/);
if (slotsMatch) {
  const slotsBody = slotsMatch[1];
  for (const block of slotsBody.matchAll(/"([a-z0-9-]+)"/g)) {
    actualShadowTags.add("contour-shadow-" + block[1]);
  }
}

// Also catch define("contour-shadow-<name>", ...) calls (e.g. contour-shadow-dialog)
for (const m of shadowSrc.matchAll(/define\("contour-shadow-([a-z0-9-]+)"/g)) {
  actualShadowTags.add("contour-shadow-" + m[1]);
}

// Convert a JS property type to a TypeScript type.
const propTypeToTS = (spec) => {
  if (!spec) return "string | null";
  const t = spec.type;
  if (t === Boolean) return "boolean";
  if (t === Number) return "number";
  if (t === String) return "S";
  return "S";
};

// Determine the base interface for a component based on its characteristics.
const baseInterfaceFor = (comp) => {
  const formTags = ["contour-input", "contour-textarea", "contour-select", "contour-check", "contour-radio",
    "contour-switch", "contour-range", "contour-color-picker", "contour-date-picker", "contour-time-picker",
    "contour-number-field", "contour-file-upload", "contour-tags-input", "contour-segmented", "contour-version",
    "contour-rating", "contour-combobox", "contour-date-range", "contour-time-range", "contour-range-scale"];
  const dataTags = ["contour-chart", "contour-table", "contour-data-table", "contour-data-grid", "contour-kpi",
    "contour-gauge", "contour-donut", "contour-stat", "contour-delta", "contour-metrics", "contour-readout",
    "contour-category", "contour-stacked-bar", "contour-bivariate", "contour-heatmap", "contour-hexbin",
    "contour-flow-map", "contour-isochrone", "contour-catchment", "contour-brush", "contour-measure",
    "contour-axis", "contour-legend", "contour-sparkline", "contour-streaming-chart", "contour-timeline",
    "contour-time-series", "contour-pivot", "contour-threshold", "contour-dash-kpi-row", "contour-dash-freshness",
    "contour-instrument", "contour-plot"];
  if (formTags.includes(comp.tag)) return "ContourFormElementBase";
  if (dataTags.includes(comp.tag)) return "ContourDataElement";
  return "ContourElement";
};

// R24-175: every component declares its OWN complete attribute set. The base
// interfaces are bare markers (no union), so an element rejects foreign
// attributes. A component with no properties maps to its bare base.
const componentInterfaces = [];
for (const comp of allComponents) {
  const ifaceName = "Contour" + comp.className.replace(/^Contour/, "") + "Element";
  const base = baseInterfaceFor(comp);
  const props = comp.properties;
  if (Object.keys(props).length === 0) continue;

  componentInterfaces.push({
    ifaceName,
    base,
    tag: comp.tag,
    props,
    observed: comp.observed,
    events: comp.events,
  });
}

// Sort interfaces by tag name for stable output.
componentInterfaces.sort((a, b) => a.tag.localeCompare(b.tag));

// Build a map from tag name to component spec (built from componentInterfaces
// so it carries ifaceName for the TagNameMap).
const componentByTag = new Map();
for (const ci of componentInterfaces) {
  componentByTag.set(ci.tag, ci);
}

// Map every component tag to its base interface (for components without
// a per-component interface, all props are covered by the base).
const tagToBase = new Map();
for (const comp of allComponents) {
  tagToBase.set(comp.tag, baseInterfaceFor(comp));
}

// A property name is a bare identifier only when it matches this; every other
// name (`attribution-mark`, `axis-x`) must be quoted or the declaration is
// unparseable TypeScript (96 errors, measured 2026-12-03).
const tsKey = (name) => (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(name) ? name : JSON.stringify(name));

// A per-component interface extends HTMLElement, so it cannot redeclare an
// inherited member with an attribute's type: `title?:string|null` is not
// assignable to `HTMLElement.title:string`, and `after?:string|null` is not a
// method. Such attributes are dropped from the interface (the DOM member keeps
// its own type; a consumer still sets the attribute with setAttribute). The
// build's tsc step fails on any collision this set misses, so the list is
// self-guarding rather than a hopeful guess.
const DOM_RESERVED = new Set(
  ("title lang dir translate hidden inert accessKey draggable spellcheck autofocus tabIndex " +
    "innerText outerText contentEditable enterKeyHint inputMode nonce slot part popover id role " +
    "style className children dataset shadowRoot innerHTML outerHTML textContent " +
    "after before remove replaceWith append prepend appendChild cloneNode contains matches closest " +
    "hasAttribute getAttribute setAttribute removeAttribute toggleAttribute getBoundingClientRect " +
    "scrollIntoView animate focus blur click attachInternals requestFullscreen").split(" "),
);

const lines = [];
lines.push("type S=string|null;");
lines.push("export interface ContourAPI{__loaded:true;version:string;toast:(m:string)=>void;setScheme:(s:'dark'|'light')=>void;scrollTo:(id:string|HTMLElement)=>void;copy:(t:string)=>Promise<void>;format:{number:(value:any,format?:string,locale?:string)=>string;time:(value:any,locale?:string)=>string;locale:(locale?:string)=>string;};chart:{scale:(d:[number,number],r:[number,number])=>(v:number)=>number;ticks:(min:number,max:number,c:number)=>number[];datum:(x:number,y:number)=>{x:number;y:number};};commands:{register:(cmd:{title:string;hint?:S;icon?:S;shortcut?:S;run:()=>void})=>void;list:()=>Array<{title:string;hint:S;icon:S;shortcut:S|null}>;};}");
lines.push("");
const propsKeys = "action actions after anchor answer area article attribution attribution-mark axis axis-x axis-y before body brand canvas cells center chrome closable color cols columns command controls copyable count current date delta demo desc direction divider do dont dot empty error hint href icon index instrument items key label lede legend line links live max media message method min name needle next no nodes norm note options pages placeholder point points prev prompt question quote ramp removable required reverse rings rows scale separator series shortcut size state status steps subtitle summary tabs tag text title type unit value variant viewport yes".split(" ");
lines.push(`export interface ContourProps{${propsKeys.map((k) => `${tsKey(k)}?:S;`).join("")}}`);
lines.push("");
// R24-175: the base carries NO attribute union. Each element's own interface
// declares exactly the attributes it reads, so a typed consumer gets an error
// for a foreign attribute (<contour-btn unit="…">) instead of silent acceptance.
// ContourProps stays exported for source compatibility but nothing extends it.
lines.push("export interface ContourElement extends HTMLElement{}");
lines.push("");
lines.push("export interface ContourFormElementBase extends ContourElement{}");
lines.push("");
lines.push("export interface ContourDataElement extends ContourElement{}");
lines.push("export interface ContourMapCapabilities{pitch:boolean;terrain:boolean;keyboardNav:boolean;featureState:boolean;threeD:boolean;bearing:boolean;}");
lines.push("export interface ContourMapViewport{west?:number;south?:number;east?:number;north?:number;zoom?:number;center?:{lng:number;lat:number}|[number,number];}");
lines.push("");

// Per-component interfaces.
for (const ci of componentInterfaces) {
  const propLines = [];
  for (const [propName, spec] of Object.entries(ci.props)) {
    if (DOM_RESERVED.has(propName)) continue;
    const tsType = propTypeToTS(spec);
    const safeName = tsKey(propName);
    propLines.push(`${safeName}?:${tsType};`);
  }
  const propsBlock = propLines.length ? propLines.join("") : "";
  // P8: contour-map-area's imperative seam is instance arrow properties (invisible on the prototype), so declare it here.
  const extra = ci.tag === "contour-map-area"
    ? "attachMap(map:unknown):void;detachMap():void;getCapabilities():ContourMapCapabilities;fitBounds(bounds:unknown,options?:unknown):void;flyTo(options:unknown):void;jumpTo(options:unknown):void;toggleFullscreen():void;getViewport():ContourMapViewport|null;map:unknown;"
    : "";
  lines.push(`export interface ${ci.ifaceName} extends ${ci.base}{${propsBlock}${extra}}`);
}

// The SSR surface. `renderShadowDSD` and `SHADOW_MARKUP` are exported from
// `contour-wc` for Node/string emission, and `ContourShadowTemplates` is the
// frozen global the browser build publishes. Without these a TypeScript
// consumer importing the SSR entry gets an implicit `any`, which is the one
// place the package asks a build tool to run it. These are module exports, so
// they live at top level — `export declare` inside `declare global` is TS1038.
lines.push("export type ContourShadowMarkup = Record<string, string>;");
lines.push("export declare function renderShadowDSD(tag: string, attrs?: string, light?: string): string | null;");
lines.push("export declare const SHADOW_MARKUP: ContourShadowMarkup;");
lines.push("");
lines.push("declare global { interface HTMLElementTagNameMap {");
// Light-DOM components: only tags actually registered via define() are typed,
// so the map never promises elements the bundle does not define.
for (const n of names) {
  const tag = blockToTag(n);
  if (!registeredTags.has(tag)) continue;
  const ci = componentByTag.get(tag);
  if (ci) {
    lines.push(`  "${tag}":${ci.ifaceName};`);
  } else {
    lines.push(`  "${tag}":${tagToBase.get(tag) || "ContourElement"};`);
  }
}
// Shadow-DOM components: map to ContourElement (they delegate to light-DOM counterparts).
// Only tags that actually exist in shadow.mjs are declared.
for (const tag of [...actualShadowTags].sort()) {
  lines.push(`  "${tag}":ContourElement;`);
}
lines.push("  }");
lines.push("interface Window { Contour: ContourAPI; ContourShadowTemplates: ContourShadowMarkup; ContourShadowParts: Record<string, string[]>; ContourEvents: Record<string, { payload: string[]; composed: boolean }>; } }");

// Typed event map (R24-175): every bubbling `contour:*` event mapped to its
// detail payload shape. The keys come from CONTOUR_EVENTS; the values are
// `unknown` because the source declares the field names, not their types, and
// inventing types here would be a claim the component does not make.
if (events.length) {
  lines.push("");
  lines.push("export type ContourEventName = " + events.map((e) => JSON.stringify(e.name)).join(" | ") + ";");
  lines.push("export interface ContourEventMap {");
  for (const e of events) {
    const detail = e.keys.length
      ? "{ " + e.keys.map((k) => tsKey(k) + ": unknown").join("; ") + " }"
      : "Record<string, unknown>";
    lines.push("  " + JSON.stringify(e.name) + ": " + detail + ";");
  }
  lines.push("}");
}

const out = join(ROOT, "dist", "contour.d.ts");

export { generateTypes };
function generateTypes() {
  let out = lines.join("\n");
  // Minify: strip comment blocks, blank lines, and trailing whitespace.
  out = out
    .replace(/\/\*\*[\s\S]*?\*\//g, "")      // remove /** ... */ comment blocks
    .replace(/\/\/[^\n]*/g, "")              // remove // comments
    .replace(/^[ \t]+$/gm, "")               // remove trailing whitespace
    .replace(/\n{3,}/g, "\n\n")              // collapse 3+ newlines to 2
    .replace(/^\n+/, "")                     // strip leading newlines
    .replace(/\n+$/, "\n");                  // ensure single trailing newline
  return out;
}

// Standalone: write the file when run directly.
if (import.meta.main) {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, generateTypes());
  console.log("Wrote", out, "—", names.length, "components,", tokens.length, "tokens,", events.length, "events,", componentInterfaces.length, "per-component interfaces");
}
