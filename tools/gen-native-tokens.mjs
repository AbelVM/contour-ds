#!/usr/bin/env node
/**
 * R34-140: emit deterministic native (Swift / Android / Flutter) token fixtures
 * from the shipped DTCG documents, and gate them byte for byte.
 *
 * The token layer ships as DTCG 2025.10 (`dist/contour.tokens.json`, Format) and
 * a Resolver document (`dist/contour.themes.json`, the dark branch). Style
 * Dictionary v5 turns those into Swift / Android / Flutter, but the repository
 * does not take a network install to prove it: this generator resolves the DTCG
 * references and `oklch()` colours itself, converts them to sRGB, and writes the
 * three native fixtures into `integrations/native/build/`. The committed
 * fixtures are the source of truth; `--check` re-derives and compares, so a
 * hand-edit, a stale copy, an unconvertible colour, or a `light-dark()`/`var()`
 * that slipped into the Format document fails here rather than in a native app.
 *
 * It emits BOTH themes (light = the Format base, dark = the Resolver override)
 * so a native consumer can see the pair, and it refuses to certify a source
 * that does not carry a brand hue knob.
 *
 *   node tools/gen-native-tokens.mjs            # write integrations/native/build/
 *   node tools/gen-native-tokens.mjs --check     # CI: fail on drift
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const FORMAT = join(ROOT, "dist/contour.tokens.json");
const RESOLVER = join(ROOT, "dist/contour.themes.json");
const OUT = join(ROOT, "integrations/native/build");

for (const f of [FORMAT, RESOLVER]) {
  if (!existsSync(f)) {
    console.error(`gen-native-tokens: ${f} is absent — run \`node tools/build.mjs\` first.`);
    process.exit(1);
  }
}

// ── DTCG helpers. ───────────────────────────────────────────────────────────
/** Flatten a DTCG tree to path -> { type, value } (dot-joined, ref syntax). */
function flatten(node, prefix, out) {
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith("$")) continue;
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && "$value" in v) out.set(path, { type: v.$type, value: v.$value });
    else if (v && typeof v === "object") flatten(v, path, out);
  }
  return out;
}

/** oklch [L, C, H] (or srgb [r,g,b] 0..1) -> "#rrggbb". */
function toHex(value) {
  if (typeof value === "string") {
    const s = value.trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(s)) return s.toLowerCase();
    throw new Error(`unconvertible colour string: ${s}`);
  }
  if (!value || typeof value !== "object" || !Array.isArray(value.components)) {
    throw new Error(`unconvertible colour value: ${JSON.stringify(value)}`);
  }
  const [c0, c1, c2] = value.components;
  let r, g, b;
  if (value.colorSpace === "oklch") {
    const L = c0, C = c1, H = (c2 * Math.PI) / 180;
    const a = C * Math.cos(H), bb = C * Math.sin(H);
    const l_ = L + 0.3963377774 * a + 0.2158037573 * bb;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * bb;
    const s_ = L - 0.0894841775 * a - 1.291485548 * bb;
    const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
    const rl = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    const gl = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
    const gam = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
    [r, g, b] = [gam(rl), gam(gl), gam(bl)];
  } else if (value.colorSpace === "srgb" || value.colorSpace === "rgb") {
    [r, g, b] = [c0, c1, c2];
  } else {
    throw new Error(`unsupported colour space: ${value.colorSpace}`);
  }
  const hex = (x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

const base = flatten(JSON.parse(readFileSync(FORMAT, "utf8")), "", new Map());

// The dark branch: deep-merge the Resolver's override tokens over the base.
const dark = new Map(base);
const resolver = JSON.parse(readFileSync(RESOLVER, "utf8"));
for (const set of Object.values(resolver.sets || {})) {
  for (const src of set.sources || []) {
    const over = flatten(src.tokens || {}, "", new Map());
    for (const [p, t] of over) dark.set(p, t);
  }
}

/** Resolve a token path to a hex colour, following `{ref}` aliases. */
function resolveHex(map, path, seen = new Set()) {
  if (seen.has(path)) throw new Error(`reference cycle at ${path}`);
  seen.add(path);
  const entry = map.get(path);
  if (!entry) throw new Error(`unresolved token reference: ${path}`);
  const v = entry.value;
  if (typeof v === "string" && /^\{[^}]+\}$/.test(v)) return resolveHex(map, v.slice(1, -1), seen);
  return toHex(v);
}

// ── Collect colour tokens (paths present in both themes). ───────────────────
const colorPaths = [...base.keys()].filter((p) => base.get(p).type === "color").sort();
if (!colorPaths.length) {
  console.error("gen-native-tokens: the Format document declares no colour tokens — refusing to certify an empty emission.");
  process.exit(1);
}

// The brand hue knob must exist, or the native palette cannot be re-themed.
const rawFormat = readFileSync(FORMAT, "utf8");
const brandHue = /"--brand-hue"/.test(rawFormat);
if (!brandHue) {
  console.error("gen-native-tokens: the Format document carries no --brand-hue knob — the native palette cannot be re-themed.");
  process.exit(1);
}
// Reject CSS functions only where they would reach the native value: a real
// `$value` that is light-dark()/var(). The `$extensions.com.contour.css.declared`
// strings legitimately quote `var(--brand-hue)` as provenance and are not values.
for (const [p, t] of base) {
  if (typeof t.value === "string" && /light-dark\(|var\(/.test(t.value) && !/^\{[^}]+\}$/.test(t.value)) {
    console.error(`gen-native-tokens: token ${p} has a light-dark()/var() $value — the native export needs resolved values.`);
    process.exit(1);
  }
}

const rows = [];
for (const p of colorPaths) {
  rows.push({ path: p, light: resolveHex(base, p), dark: resolveHex(dark, p) });
}

// ── Emitters. ───────────────────────────────────────────────────────────────
const camel = (p) => p.replace(/[^A-Za-z0-9]+([A-Za-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^[0-9]/, "_$&");
const pascal = (p) => { const c = camel(p); return c.charAt(0).toUpperCase() + c.slice(1); };
const snake = (p) => p.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+/, "");
const androidHex = (h) => `#${h.slice(1).toUpperCase()}${h.length === 7 ? "FF" : ""}`.slice(0, 9); // #AARRGGBB
const flutterHex = (h) => `0xFF${h.slice(1).toUpperCase()}`;

function emitSwift() {
  const lines = ["// Generated by tools/gen-native-tokens.mjs — do not edit.", "import Foundation", "", "public enum ContourTokens {"];
  for (const r of rows) lines.push(`    public static let ${camel(r.path)} = "${r.light}";`);
  lines.push("", "    // Dark theme overrides", "");
  for (const r of rows) lines.push(`    public static let ${camel(r.path)}Dark = "${r.dark}";`);
  lines.push("}", "");
  return lines.join("\n");
}
function emitAndroid() {
  const lines = ['<?xml version="1.0" encoding="utf-8"?>', "<!-- Generated by tools/gen-native-tokens.mjs — do not edit. -->", "<resources>"];
  for (const r of rows) lines.push(`    <color name="${snake(r.path)}">${androidHex(r.light)}</color>`);
  lines.push("", "    <!-- Dark theme overrides (values-night) -->");
  for (const r of rows) lines.push(`    <color name="${snake(r.path)}_dark">${androidHex(r.dark)}</color>`);
  lines.push("</resources>", "");
  return lines.join("\n");
}
function emitFlutter() {
  const lines = ["// Generated by tools/gen-native-tokens.mjs — do not edit.", "import 'package:flutter/material.dart';", "", "class ContourTokens {"];
  for (const r of rows) lines.push(`  static const ${camel(r.path)} = Color(${flutterHex(r.light)});`);
  lines.push("", "  // Dark theme overrides", "");
  for (const r of rows) lines.push(`  static const ${camel(r.path)}Dark = Color(${flutterHex(r.dark)});`);
  lines.push("}", "");
  return lines.join("\n");
}

const files = {
  "ios/ContourTokens.swift": emitSwift(),
  "android/colors.xml": emitAndroid(),
  "flutter/contour_tokens.dart": emitFlutter(),
};

const body = Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v]));
const render = () => JSON.stringify(body, null, 2) + "\n";

function main() {
  const summary = `gen-native-tokens: ${rows.length} colour token(s) × 2 themes → Swift / Android / Flutter`;
  if (process.argv.includes("--check")) {
    let drift = 0;
    for (const [rel, content] of Object.entries(files)) {
      const f = join(OUT, rel);
      if (!existsSync(f) || readFileSync(f, "utf8") !== content) {
        console.error(`gen-native-tokens: integrations/native/build/${rel} is not what dist/ produces — run \`node tools/gen-native-tokens.mjs\`.`);
        drift += 1;
      }
    }
    if (drift) return 1;
    console.log(`${summary}. OK`);
    return 0;
  }
  for (const [rel, content] of Object.entries(files)) {
    const f = join(OUT, rel);
    mkdirSync(join(f, ".."), { recursive: true });
    writeFileSync(f, content, "utf8");
  }
  console.log(`${summary} (wrote ${Object.keys(files).length} files)`);
  return 0;
}

process.exit(main());