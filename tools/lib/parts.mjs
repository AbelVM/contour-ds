/**
 * The ::part theming contract (R37-023) — per-wrapper part names, derived
 * from the shadow templates in src/js/wc/shadow.mjs.
 *
 * Every wrapper root carries the uniform `base` part (injected centrally by
 * withBasePart) alongside its block-named part; structured templates also
 * publish element parts (title/body/close/value…). This module re-derives
 * that surface statically — parsing the `shadow("…", \`…\`)` registrations
 * and the SHADOW_SLOTS table — so the shipped `dist/contour.parts.json`
 * can be checked in Node without a browser, and `check-parts` fails when
 * a wrapper stops publishing `base` or a structured template loses an
 * element part.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");

/** Parse shadow.mjs into { wrapperName: [partNames] } (base always present). */
export function deriveParts() {
  const src = readFileSync(join(ROOT, "src/js/wc/shadow.mjs"), "utf8");
  const parts = {};

  // Slot wrappers: SHADOW_SLOTS blocks → contour-shadow-<block>, part = block
  // (or SHADOW_PARTS override), plus injected base.
  const slotsBlock = src.match(/const SHADOW_SLOTS = \{([\s\S]*?)\n  \};/);
  const overrides = {};
  const ov = src.match(/const SHADOW_PARTS = \{([\s\S]*?)\n  \};/);
  if (ov) {
    for (const m of ov[1].matchAll(/"([^"]+)":\s*"([^"]+)"/g)) overrides[m[1]] = m[2];
  }
  if (slotsBlock) {
    for (const m of slotsBlock[1].matchAll(/"([a-z0-9-]+)"/g)) {
      const block = m[1];
      const part = overrides[block] || block;
      parts[`contour-shadow-${block}`] = [...new Set([part, "base"])];
    }
  }

  // Structured templates: shadow("name", `markup`) — every part="…" token,
  // plus base on the root (withBasePart injects it into the first tag).
  for (const m of src.matchAll(/shadow\("([^"]+)",\s*`([^`]*)`\)/g)) {
    const [, name, markup] = m;
    const found = [...markup.matchAll(/part="([^"]+)"/g)].flatMap((x) => x[1].split(/\s+/)).filter(Boolean);
    parts[name] = [...new Set([...found, "base"])];
  }

  return parts;
}

export function buildPartsDocument() {
  const parts = deriveParts();
  const wrappers = Object.keys(parts).sort();
  return {
    statement:
      "Contour ::part theming contract (R37-023): every shadow wrapper's root carries part=\"base\" (plus its block-named part); structured templates publish element parts (title/body/close/value…). Style via ::part(base) for any wrapper, ::part(<name>) for the specific part. Generated from src/js/wc/shadow.mjs by tools/lib/parts.mjs — do not hand-edit.",
    wrappers: wrappers.length,
    parts: Object.fromEntries(wrappers.map((w) => [w, parts[w]])),
  };
}

export function partsJson(doc) {
  return JSON.stringify(doc, null, 2) + "\n";
}
