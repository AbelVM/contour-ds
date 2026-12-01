#!/usr/bin/env node
/**
 * Generate Custom Elements Manifest (CEM) from shipped artifacts (CDS-037).
 * Output: dist/custom-elements.json
 * Sources: dist/contour.components.json, dist/contour.d.ts, src/js/wc/core.mjs (events)
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseRegisteredTags } from "./lib/parse.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const DIST = join(ROOT, "dist");

function readJson(name) { return JSON.parse(readFileSync(join(DIST, name), "utf8")); }

function blockToTag(name) {
  const base = name.replace(/^c-/, "");
  return "contour-" + base;
}

function parseEvents(coreSrc) {
  const evBlock = /CONTOUR_EVENTS\s*=\s*Object\.freeze\(\{([\s\S]*?)\n\s*\}\);/.exec(coreSrc);
  const events = [];
  if (!evBlock) return events;
  for (const line of evBlock[1].split("\n")) {
    const m = line.match(/"(contour:[a-z-]+)"\s*:\s*\{\s*payload:\s*\[([^\]]*)\]/);
    if (!m) continue;
    const payload = m[2].trim();
    const keys = payload ? payload.split(",").map(k => k.trim().replace(/^"|"$/g, "")).filter(Boolean) : [];
    events.push({ name: m[1], keys });
  }
  return events;
}

// R24-175: per-element events. Parse each Contour class body for the
// `contour:*` CustomEvents it dispatches, then map the class to the tag it is
// registered under via define(). A declaration lists only the events its own
// class emits, so a consumer's handler is not promised an event the element
// never fires.
function parseEmittedEventsByTag(wcDir) {
  const byTag = new Map();
  const files = readdirSync(wcDir).filter(f => f.endsWith(".mjs") && f !== "core.mjs" && f !== "shadow.mjs");
  for (const file of files) {
    const src = readFileSync(join(wcDir, file), "utf8");
    const defineMap = new Map();
    for (const m of src.matchAll(/define\("(contour-[a-z0-9-]+)",\s*([A-Za-z0-9_$]+)\)/g)) defineMap.set(m[2], m[1]);
    const classRegex = /class\s+(Contour\w+)\s+extends\s+ContourBase\s*\{([\s\S]*?)(?=\nclass\s+Contour|\n\/\/\s*==|$)/g;
    let m;
    while ((m = classRegex.exec(src)) !== null) {
      const tag = defineMap.get(m[1]);
      if (!tag) continue;
      const emitted = new Set();
      for (const em of m[2].matchAll(/new\s+CustomEvent\(\s*"(contour:[a-z-]+)"/g)) emitted.add(em[1]);
      if (emitted.size) byTag.set(tag, [...emitted].sort());
    }
  }
  return byTag;
}

function main() {
  const components = readJson("contour.components.json");
  const dts = readFileSync(join(DIST, "contour.d.ts"), "utf8");
  const coreSrc = readFileSync(join(ROOT, "src/js/wc/core.mjs"), "utf8");
  const registeredTags = parseRegisteredTags(dts);
  const globalEvents = parseEvents(coreSrc);
  const eventsByTag = parseEmittedEventsByTag(join(ROOT, "src/js/wc"));
  const eventKeys = new Map(globalEvents.map(e => [e.name, e.keys]));

  const blocksByTag = new Map();
  for (const b of components.blocks) blocksByTag.set(blockToTag(b.name), b);

  const declarations = [];
  for (const [tag, iface] of [...registeredTags.entries()].sort((a,b)=>a[0].localeCompare(b[0]))) {
    const block = blocksByTag.get(tag);
    const decl = {
      kind: "class",
      name: iface || "ContourElement",
      tagName: tag,
      customElement: true,
    };
    if (block) {
      decl.description = `Contour component ${block.name} (${block.maturity || "component"}).`;
      const attrs = [...new Set([...(block.attributes||[]), ...(block.booleanAttributes||[])])].sort();
      if (attrs.length) {
        decl.attributes = attrs.map(a => {
          const isBool = (block.booleanAttributes||[]).includes(a);
          return {
            name: a,
            type: { text: isBool ? "boolean" : "string" },
            description: isBool ? `Boolean attribute for ${block.name}.` : `Attribute for ${block.name}.`,
          };
        });
        // R34-46: the complete property descriptor (attribute, type, reflect,
        // controlled, null, collection, json) drives the member type and rides
        // along as a non-standard field, so a framework wrapper reads one model.
        const meta = block.propertyMetadata || {};
        const byAttr = {};
        for (const d of Object.values(meta)) byAttr[d.attribute] = d;
        decl.members = attrs.map(a => {
          const isBool = (block.booleanAttributes||[]).includes(a);
          const hit = byAttr[a];
          const typeText = hit
            ? (hit.type === "boolean" ? "boolean" : hit.type + " | null")
            : (isBool ? "boolean" : "string | null");
          const member = {
            kind: "field",
            name: a.replace(/-([a-z])/g, (_,c)=>c.toUpperCase()),
            type: { text: typeText },
            attribute: a,
          };
          if (hit) member["x-contour-property"] = hit;
          return member;
        });
      }
      const slots = (block.slots||[]).filter(s => s !== undefined);
      if (slots.length) {
        decl.slots = slots.map(s => s ? { name: s } : { name: "", description: "Default slot" });
      }
      const parts = (block.parts||[]).filter(Boolean);
      if (parts.length) decl.cssParts = parts.map(p => ({ name: p }));
      if (block.variants?.length) decl.cssStates = undefined; // not standard; keep out
    } else {
      decl.description = `Contour custom element ${tag}.`;
    }
    // R24-175: per-element events — only the contour:* events this element's
    // own class dispatches, with the detail keys the manifest declares.
    const emitted = eventsByTag.get(tag);
    if (emitted && emitted.length) {
      decl.events = emitted.map(name => {
        const keys = eventKeys.get(name) || [];
        const detail = keys.length ? `{ ${keys.join(", ")} }` : "Record<string, unknown>";
        return { name, type: { text: `CustomEvent<${detail}>` }, description: `Dispatched by ${tag}.` };
      });
    }
    declarations.push(decl);
  }

  const manifest = {
    schemaVersion: "1.0.0",
    readme: "",
    modules: [
      {
        kind: "javascript-module",
        path: "dist/contour-wc.esm.js",
        declarations,
        exports: declarations.map(d => ({ kind: "custom-element-definition", name: d.tagName, declaration: { name: d.name, module: "dist/contour-wc.esm.js" } })),
      }
    ],
    // Non-standard extension: global contour:* event vocabulary derived from core.mjs
    "x-contour-events": globalEvents,
  };

  writeFileSync(join(DIST, "custom-elements.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(`gen-cem: wrote custom-elements.json (${declarations.length} declarations, ${globalEvents.length} global events)`);
}

main();
