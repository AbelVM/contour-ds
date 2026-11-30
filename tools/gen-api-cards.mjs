#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { inventory } from "./lib/inventory.mjs";
import { buildComponentsDocument } from "./lib/components.mjs";
import { listWcFragments, readWcFragment } from "./lib/source-files.mjs";
import { ATTRIBUTE_DESCRIPTIONS } from "./lib/attribute-descriptions.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
// The same derivation tools/build.mjs and tools/check-components.mjs call, so a
// card can never read a field the shipped contour.components.json would not have
// (inventory itself carries no `blocks` key — the detail map is `rules`).
const doc = buildComponentsDocument(inventory());
const blocks = doc.blocks;
if (!blocks.length) throw new Error("refusing to emit API cards from an empty component document");

// Tag → emitted `contour:*` events, parsed from the WC source (brace-bounded so
// a class that inherits `observed`/emits nothing does not pick up a later
// class's events). The CSS-derived block document carries no events, so the
// Events row is joined from the layer that actually emits them (R24-176).
function classBody(src, cls) {
  const re = new RegExp("class\\s+" + cls + "\\s+extends\\s+ContourBase\\s*\\{");
  const m = re.exec(src);
  if (!m) return null;
  let i = m.index + m[0].length, depth = 1;
  const start = i;
  for (; i < src.length && depth > 0; i++) { if (src[i] === "{") depth++; else if (src[i] === "}") depth--; }
  return src.slice(start, i - 1);
}
// A class body alone misses events emitted from methods patched onto the
// prototype after the class definition (`Cls.prototype.enhance = function ()`),
// which is how serializable ranges emit their `contour:*` events (R32-10).
// Collect each such function body with the same brace-bounded walk.
function protoBodies(src, cls) {
  const bodies = [];
  const re = new RegExp(cls.replace(/\$/g, "\\$") + "\\.prototype\\.[A-Za-z0-9_$]+\\s*=\\s*function\\s*\\([^)]*\\)\\s*\\{", "g");
  let m;
  while ((m = re.exec(src))) {
    let i = m.index + m[0].length, depth = 1;
    const start = i;
    for (; i < src.length && depth > 0; i++) { if (src[i] === "{") depth++; else if (src[i] === "}") depth--; }
    bodies.push(src.slice(start, i - 1));
  }
  return bodies;
}
const eventsByTag = {};
for (const f of listWcFragments()) {
  const src = readWcFragment(f);
  for (const m of src.matchAll(/define\("(contour-[a-z0-9-]+)",\s*([A-Za-z0-9_$]+)\)/g)) {
    const body = classBody(src, m[2]);
    if (!body) continue;
    const bodies = [body, ...protoBodies(src, m[2])];
    const ev = new Set();
    for (const b of bodies) {
      for (const x of b.matchAll(/new CustomEvent\(\s*"(contour:[a-z-]+)"/g)) ev.add(x[1]);
      for (const x of b.matchAll(/\bemit\(\s*"(contour:[a-z-]+)"/g)) ev.add(x[1]);
      // Form controls emit input/change through the shared `_emitForm(type)`
      // helper with a dynamic type, so the literal scan cannot see them.
      if (/_emitForm\(/.test(b)) { ev.add("contour:input"); ev.add("contour:change"); }
    }
    if (ev.size) eventsByTag[m[1]] = [...ev].sort();
  }
}

// Build a compact API card per block from inventory data.
const cards = blocks.map((b) => {
  const name = b.name;
  const tag = "contour-" + name.replace(/^c-/, "");
  const inputs = (b.inputs || []).map((i) => `<code>${i}</code>`).join(", ") || "—";
  const vars = (b.vars || []).map((v) => `<code>${v}</code>`).join(", ") || "—";
  const variants = (b.variants || []).map((v) => `<code>${v}</code>`).join(", ") || "—";
  // R31-11: attribute semantics. The contract splits string attributes from
  // boolean attributes (set by presence), so type is derivable: a boolean
  // attribute is `name` (presence), a string attribute is `name: string`.
  const strAttrs = (b.attributes || []).filter((a) => a !== "");
  const boolAttrs = b.booleanAttributes || [];
  const attrSem = [
    ...strAttrs.map((a) => `<code>${a}</code>: string${ATTRIBUTE_DESCRIPTIONS[a] ? ` — ${ATTRIBUTE_DESCRIPTIONS[a]}` : ""}`),
    ...boolAttrs.map((a) => `<code>${a}</code>: boolean${ATTRIBUTE_DESCRIPTIONS[a] ? ` — ${ATTRIBUTE_DESCRIPTIONS[a]}` : ""}`),
  ].join(", ") || "—";
  const elems = (b.elements || []).length;
  const toks = (b.tokens || []).length;
  const events = eventsByTag[tag] || [];
  const evStr = events.map((e) => `<code>${e}</code>`).join(", ") || "—";
  // Stable per-card anchor (R26-59): documentation links component names to
  // `#api-c-<block>`, so the id is derived from the block name alone and must
  // not depend on card order or count.
  return `          <details class="c-disclosure" id="api-c-${name}" data-api-card="${name}">
            <summary class="c-disclosure__summary"><code>${tag}</code></summary>
            <div class="c-disclosure__body">
              <dl class="c-stack">
                <dt>Attributes</dt><dd>${attrSem}</dd>
                <dt>Inputs</dt><dd>${inputs}</dd>
                <dt>Vars</dt><dd>${vars}</dd>
                <dt>Variants</dt><dd>${variants}</dd>
                <dt>Events</dt><dd>${evStr}</dd>
                <dt>Elements</dt><dd>${elems}</dd>
                <dt>Tokens</dt><dd>${toks}</dd>
              </dl>
            </div>
          </details>`;
}).join("\n");

const marker = "<!-- API-CARDS:GENERATED -->";
const endMarker = "<!-- /API-CARDS:GENERATED -->";
const block = `${marker}\n          <div class="c-panel">\n            <div class="c-panel__head"><div><h3 class="c-panel__title">Component API reference</h3></div></div>\n            <div class="c-panel__body">\n              <div class="c-stack">\n                <p>Per-element reference generated from <code>contour.components.json</code> (inputs, vars, variants, element/token counts) joined with the emitted <code>contour:*</code> events from the web-component layer. Regenerate with <code>node tools/gen-api-cards.mjs</code>.</p>\n${cards}\n              </div>\n            </div>\n          </div>\n${endMarker}`;

const indexPath = join(ROOT, "index.html");
const html = readFileSync(indexPath, "utf-8");
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Replace the whole region with the committed canonical layout: a blank line
// before the marker, a single newline after the end marker. The regex eats any
// run of newlines around the markers, so this is idempotent. The old "\n\n" on
// both sides left a trailing blank line the committed guide does not have:
// check-guide-fresh compares canonically and hid it, but check-storybook-stale
// re-hashes raw bytes and drifted on every run (R27-16).
const re = new RegExp("\\n*" + esc(marker) + "[\\s\\S]*?" + esc(endMarker) + "\\n*");
let out;
if (re.test(html)) {
  out = html.replace(re, `\n\n${block}\n`);
} else {
  // No block yet: insert before the "Reactivity, counted" panel.
  const anchor = '          <div class="c-panel" data-wc-demo>';
  if (!html.includes(anchor)) throw new Error("anchor not found");
  out = html.replace(anchor, `\n${block}\n\n${anchor}`, 1);
}
writeFileSync(indexPath, out);
console.log("Injected", blocks.length, "API cards into index.html");
