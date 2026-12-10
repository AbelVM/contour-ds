/**
 * The map-wiring layer — how Contour's map chrome attaches to a real engine.
 *
 * Contour stops at map chrome (LIBRESHIP.md §1): it ships the HTML/CSS controls
 * and a composition host, and the engine (MapLibre / Mapbox / Leaflet) stays
 * consumer-owned. The seam is `contour-map-area.attachMap(instance)`, after which
 * chrome listens to the engine's viewport and forwards requests. That contract
 * lives in prose today, so an agent wiring a map has to read a guide to learn
 * which event maps to which engine call.
 *
 * This module is that seam as data, per vendor: the mount call, the engine event
 * that feeds each `contour:*` event, the chrome blocks to mount, and the tokens
 * that theme them. Every `contour:*` event named here is validated against
 * CONTOUR_EVENTS, every chrome block against the component contract, and every
 * token against the census — so the wiring cannot name an event nothing emits, a
 * block the system does not ship, or a token that is not declared.
 */

import { buildComponentsDocument } from "./components.mjs";
import { CONTOUR_EVENTS } from "../../src/js/wc/core.mjs";

/**
 * R37-089: the capability contract. Chrome controls that need engine support
 * (pitch/terrain/keyboard navigation/feature-state/3D/bearing) declare the
 * capability they require; each vendor declares what its engine provides;
 * `attachMap()` reads the instance's declaration
 * (`__contourCapabilities`/`contourCapabilities`) and exposes it via
 * `getCapabilities()` + `data-capabilities` so chrome adapts instead of
 * assuming. Every vendor must declare every key (boolean) — an undeclared
 * capability is a contract error, not a silent false.
 */
export const MAP_CAPABILITIES = ["pitch", "terrain", "keyboardNav", "featureState", "threeD", "bearing"];

/** The contour:* events a vendor mapping may reference (validated below). */
const WIRING = [
  {
    id: "maplibre",
    label: "MapLibre GL JS",
    mount: "new maplibregl.Map({ container, style, center, zoom })",
    events: [
      { event: "contour:map-attach", engine: "map.on('load', () => mapArea.attachMap(map))" },
      { event: "contour:map-viewport", engine: "map.on('moveend', () => …) — feed center/zoom/bearing to the chrome" },
      { event: "contour:bearing", engine: "map.on('rotateend', () => …)" },
      { event: "contour:zoom", engine: "map.on('zoomend', () => …)" },
      { event: "contour:select", engine: "map.on('click', layerId, (e) => …) — emit { index, label }" },
      { event: "contour:map-popup-reposition", engine: "map.on('move', () => popup.reposition())" },
    ],
    chrome: ["c-scale-bar", "c-coordinate", "c-map-footer", "c-map-popup"],
    tokens: ["--color-surface-1", "--color-border", "--z-tooltip"],
    capabilities: { pitch: true, terrain: true, keyboardNav: true, featureState: true, threeD: true, bearing: true },
    notes: ["Contour chrome is engine-agnostic: attachMap() takes the MapLibre instance and chrome queries getViewport() / forwards zoom/bearing without a hard dependency."],
  },
  {
    id: "mapbox",
    label: "Mapbox GL JS",
    mount: "new mapboxgl.Map({ container, style, center, zoom, accessToken })",
    events: [
      { event: "contour:map-attach", engine: "map.on('load', () => mapArea.attachMap(map))" },
      { event: "contour:map-viewport", engine: "map.on('moveend', () => …)" },
      { event: "contour:bearing", engine: "map.on('rotateend', () => …)" },
      { event: "contour:zoom", engine: "map.on('zoomend', () => …)" },
      { event: "contour:select", engine: "map.on('click', layerId, (e) => …)" },
      { event: "contour:map-popup-reposition", engine: "map.on('move', () => popup.reposition())" },
    ],
    chrome: ["c-scale-bar", "c-coordinate", "c-map-footer", "c-map-popup"],
    tokens: ["--color-surface-1", "--color-border", "--z-tooltip"],
    capabilities: { pitch: true, terrain: true, keyboardNav: true, featureState: true, threeD: true, bearing: true },
    notes: ["Mapbox GL JS shares MapLibre's event names (moveend/rotateend/zoomend/click), so the same chrome wiring applies; only the constructor and accessToken differ."],
  },
  {
    id: "leaflet",
    label: "Leaflet",
    mount: "L.map(container, { center, zoom })",
    events: [
      { event: "contour:map-attach", engine: "map.whenReady(() => mapArea.attachMap(map))" },
      { event: "contour:map-viewport", engine: "map.on('moveend', () => …)" },
      { event: "contour:bearing", engine: "map.on('rotateend', () => …) — Leaflet needs a rotate plugin for bearing" },
      { event: "contour:zoom", engine: "map.on('zoomend', () => …)" },
      { event: "contour:select", engine: "map.on('click', (e) => …) or layer.on('click', …)" },
      { event: "contour:map-popup-reposition", engine: "map.on('move', () => popup.update())" },
    ],
    chrome: ["c-scale-bar", "c-coordinate", "c-map-footer", "c-map-popup"],
    tokens: ["--color-surface-1", "--color-border", "--z-tooltip"],
    capabilities: { pitch: false, terrain: false, keyboardNav: true, featureState: false, threeD: false, bearing: false },
    notes: ["Leaflet is raster/vector (no WebGL); bearing needs a rotate plugin. The chrome contract is identical — attachMap() is duck-typed."],
  },
];

/**
 * Build the map-wiring document from the live inventory.
 * @param {ReturnType<import("./inventory.mjs").inventory>} inv
 * @throws if a vendor names an event no component emits, a chrome block the
 *   contract does not ship, or a token no sheet declares.
 */
export function buildMapWiring(inv) {
  const contract = buildComponentsDocument(inv);
  const blockNames = new Set(contract.blocks.map((b) => b.name));
  const declaredTokens = new Set(Object.keys(inv.tokens.census));
  const eventNames = new Set(Object.keys(CONTOUR_EVENTS));
  const problems = [];

  const vendors = [];
  for (const v of WIRING) {
    for (const e of v.events) {
      if (!eventNames.has(e.event)) problems.push(`vendor "${v.id}" maps ${e.event}, which no component emits (not in CONTOUR_EVENTS)`);
    }
    for (const b of v.chrome) {
      if (!blockNames.has(b)) problems.push(`vendor "${v.id}" mounts ${b}, which the component contract does not ship`);
    }
    for (const t of v.tokens) {
      if (!declaredTokens.has(t)) problems.push(`vendor "${v.id}" themes with ${t}, which no src/css sheet declares`);
    }
    // R37-089: every vendor declares every capability key, boolean-valued.
    const caps = v.capabilities || {};
    for (const key of MAP_CAPABILITIES) {
      if (typeof caps[key] !== "boolean") problems.push(`vendor "${v.id}" must declare capability "${key}" as a boolean (R37-089 contract)`);
    }
    for (const key of Object.keys(caps)) {
      if (!MAP_CAPABILITIES.includes(key)) problems.push(`vendor "${v.id}" declares unknown capability "${key}" (not in the R37-089 contract)`);
    }
    vendors.push({ id: v.id, label: v.label, mount: v.mount, events: v.events, chrome: v.chrome, tokens: v.tokens, capabilities: caps, ...(v.notes ? { notes: v.notes } : {}) });
  }

  if (problems.length) {
    throw new Error(`map-wiring: ${problems.length} entry(ies) do not resolve against the contract:\n  ` + problems.join("\n  "));
  }

  return {
    version: "1.0",
    name: "contour-map-wiring",
    audience: "an agent wiring Contour map chrome to a real map engine",
    statement:
      "How Contour's map chrome attaches to an engine. Contour stops at chrome (LIBRESHIP.md §1): the engine, tile pipeline and projection stay consumer-owned. The seam is contour-map-area.attachMap(instance); after that, chrome listens to the engine's viewport and forwards requests. This file gives, per vendor (MapLibre / Mapbox / Leaflet), the mount call, the engine event that feeds each contour:* event, the chrome blocks to mount and the tokens that theme them. Every event, block and token is validated against CONTOUR_EVENTS, the component contract and the token census at build time. No counts are stated here.",
    source: "tools/lib/map-wiring.mjs",
    seam: {
      // `host` is the registered element tag, the same string the cross-repo
      // contract publishes; `hostClass` is the CSS block on that element. A
      // consumer gate can then compare `host` in both artifacts without
      // translating a class into a tag.
      host: "contour-map-area",
      hostClass: "c-map-area",
      method: "attachMap(mapInstance)",
      capabilities: MAP_CAPABILITIES,
      notes: [
        "Contour chrome is engine-agnostic: attachMap() is duck-typed, so the same chrome works across MapLibre, Mapbox and Leaflet.",
        "Put chrome in the host's slots (top-right, bottom-left, bottom); the engine container is the light-DOM child.",
        "R37-089: declare engine capabilities on the instance (`__contourCapabilities` or `contourCapabilities`, booleans over the contract keys); attachMap() merges them over all-false defaults, exposes getCapabilities(), sets data-capabilities (space-separated true keys) for CSS gating, and reports them in the contour:map-attach detail. Undeclared means unsupported — chrome must not assume.",
      ],
    },
    vendors,
  };
}

/** Serialise a map-wiring document to the shipped bytes (pretty, trailing newline). */
export function mapWiringJson(doc) {
  return JSON.stringify(doc, null, 2) + "\n";
}