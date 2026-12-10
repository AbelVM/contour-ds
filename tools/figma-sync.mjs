#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const TOKENS_PATH = "dist/contour.tokens.json";
const THEMES_PATH = "dist/contour.themes.json";
const FIGMA_BASE = "https://api.figma.com/v1";
const PX_PER_REM = 16;
const REF = /^\{([^}.]+)\.([^}]+)\}$/;

function fail(code, message) {
  process.stderr.write(message + "\n");
  process.exit(code);
}

function parseArgs(argv) {
  const args = { out: null, push: false, help: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--push") args.push = true;
    else if (a === "--out") {
      args.out = argv[++i];
      if (!args.out) fail(2, "error: --out requires a file path");
    } else if (a === "--help") args.help = true;
    else fail(2, `error: unknown argument: ${a}`);
  }
  return args;
}

function helpText() {
  return `figma-sync — Figma Variables sync from Contour DTCG export

Usage: node tools/figma-sync.mjs [--out <file>] [--push]

Default is dry-run: reads dist/contour.tokens.json (+ dist/contour.themes.json),
builds a Figma Variables REST payload plan, prints a summary and a sample
create-variable payload, and makes NO network calls.

Plan shape: one collection "Contour Tokens"; modes are themes — "light" from
the Format doc (contour.tokens.json) and "dark" from the Resolver doc's dark
set (applied over the base). Variables are named group/token (e.g. color/canvas,
basalt/500). Resolved values map color -> COLOR (oklch -> sRGB), dimension /
duration / number -> NUMBER, fontFamily / cubicBezier -> STRING. Where a DTCG
$value is a {group.token} reference the plan emits a VARIABLE_ALIAS reference.
Values that cannot be bound (composite borders, dangling references, unknown
types) are reported as unresolvable with a count.

Options:
  --out <file>   write the plan JSON to <file> (dry-run still, no network)
  --push         real push to Figma. Requires BOTH --push AND FIGMA_TOKEN AND
                 FIGMA_FILE_KEY; otherwise refuses with a non-zero exit.
  --help         show this help

Exit codes: 0 ok, 1 missing dist (run npm run build first), 2 usage/refusal.`;
}

function isTokenEntry(value) {
  return value && typeof value === "object" && typeof value.$type === "string" && typeof value.$value !== "undefined";
}

const TYPE_MAP = { color: "COLOR", dimension: "NUMBER", duration: "NUMBER", number: "NUMBER", fontFamily: "STRING", cubicBezier: "STRING" };
const SCOPE_MAP = {
  COLOR: ["FILL", "STROKE"],
  STRING: ["TEXT"],
  NUMBER: ["WIDTH", "HEIGHT", "CORNER_RADIUS", "STROKE_WEIGHT", "GAP", "FONT_SIZE", "LINE_HEIGHT", "OPACITY"]
};

function figmaType($type) {
  return TYPE_MAP[$type] ?? null;
}

function scopesFor(type) {
  return SCOPE_MAP[type] ?? [];
}

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

function srgb(v) {
  return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

function oklchToRgba(components) {
  const lightness = components[0];
  const chroma = components[1];
  const hue = components[2];
  const alpha = components[3] ?? 1;
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const ll = lightness + 0.3963377774 * a + 0.2158037573 * b;
  const mm = lightness - 0.1055613458 * a - 0.0638541728 * b;
  const ss = lightness - 0.0894841775 * a - 0.2324062284 * b;
  const l3 = ll * ll * ll;
  const m3 = mm * mm * mm;
  const s3 = ss * ss * ss;
  const x = l3 * 4.0767416621 + m3 * -3.3077115913 + s3 * 0.2309699292;
  const y = l3 * -1.2684380046 + m3 * 2.6097574011 + s3 * -0.3419333944;
  const z = l3 * -0.0041960863 + m3 * -0.7034186147 + s3 * 1.7076147010;
  let r = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
  let g = x * -0.9692660 + y * 1.8760108 + z * 0.0415560;
  let bb = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;
  return { r: clamp01(srgb(r)), g: clamp01(srgb(g)), b: clamp01(srgb(bb)), a: clamp01(Number(alpha) ?? 1) };
}

function resolveScalar(value) {
  if (typeof value === "string") {
    const m = REF.exec(value);
    if (m) return { ok: true, kind: "alias", target: `${m[1]}.${m[2]}` };
    return { ok: false, reason: `unexpected string value: ${JSON.stringify(value)}` };
  }
  if (Array.isArray(value)) {
    if (value.every(item => typeof item === "string")) return { ok: true, kind: "string", text: value.join(", ") };
    return { ok: true, kind: "string", text: `cubic-bezier(${value.join(",")})` };
  }
  if (value && typeof value === "object") {
    if (value.colorSpace && Array.isArray(value.components)) return { ok: true, kind: "color", rgba: oklchToRgba(value.components) };
    if (value.value !== undefined && value.unit !== undefined) {
      const num = Number(value.value);
      if (value.unit === "px") return { ok: true, kind: "number", value: num };
      if (value.unit === "rem") return { ok: true, kind: "number", value: num * PX_PER_REM };
      if (value.unit === "ms") return { ok: true, kind: "number", value: num };
      if (value.unit === "s") return { ok: true, kind: "number", value: num * 1000 };
      return { ok: false, reason: `unhandled unit ${JSON.stringify(value.unit)}` };
    }
    if (value.width !== undefined || value.style !== undefined || value.color !== undefined) {
      return { ok: false, reason: "composite border value: Figma has no border variable type" };
    }
    return { ok: false, reason: `unhandled object value: ${JSON.stringify(value).slice(0, 120)}` };
  }
  if (typeof value === "number") return { ok: true, kind: "number", value: value };
  return { ok: false, reason: `unhandled value type: ${typeof value}` };
}

function loadJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function buildPlan() {
  if (!existsSync(TOKENS_PATH)) fail(1, `error: ${TOKENS_PATH} missing — run npm run build first (dist/ is gitignored and is not part of a checkout)`);
  const tokens = loadJson(TOKENS_PATH);
  const themes = existsSync(THEMES_PATH) ? loadJson(THEMES_PATH) : null;

  const modes = [{ modeId: "mode:light", name: "light" }];
  const modeSource = { "mode:light": tokens };

  let darkTokens = {};
  if (themes && themes.sets) {
    for (const set of Object.values(themes.sets)) {
      for (const source of set.sources || []) {
        if (source.tokens) Object.assign(darkTokens, source.tokens);
      }
    }
  }
  if (Object.keys(darkTokens).length > 0) {
    modes.push({ modeId: "mode:dark", name: "dark" });
    modeSource["mode:dark"] = darkTokens;
  }

  const groups = Object.keys(tokens).filter(key => !key.startsWith("$"));
  const aliasTarget = {};
  const variables = [];
  const unresolvable = [];
  let tokensScanned = 0;

  for (const group of groups) {
    const groupTokens = tokens[group];
    for (const name of Object.keys(groupTokens)) {
      const entry = groupTokens[name];
      if (!isTokenEntry(entry)) continue;
      tokensScanned++;
      const variableId = `v:${group}:${name}`;
      aliasTarget[`${group}.${name}`] = variableId;
      const type = figmaType(entry.$type);
      if (type === null) {
        unresolvable.push({ collection: "Contour Tokens", name: `${group}/${name}`, type: entry.$type, reason: `unhandled token type ${JSON.stringify(entry.$type)}`, raw: entry.$value });
        continue;
      }
      const variable = {
        id: variableId,
        name: `${group}/${name}`,
        type,
        scopes: scopesFor(type),
        description: entry.$description ?? null,
        valuesByMode: {},
        referencesByMode: {}
      };
      let resolvedAny = false;
      let aliasAny = false;
      for (const mode of modes) {
        const source = modeSource[mode.modeId];
        const darkEntry = source[group]?.[name];
        const raw = (darkEntry && isTokenEntry(darkEntry) ? darkEntry.$value : undefined) ?? entry.$value;
        const r = resolveScalar(raw);
        if (r.ok && r.kind === "alias") {
          const targetId = aliasTarget[r.target];
          if (!targetId) {
            unresolvable.push({ collection: "Contour Tokens", name: `${group}/${name}`, mode: mode.name, reason: `dangling reference to ${r.target}`, raw: entry.$value });
          } else {
            variable.referencesByMode[mode.modeId] = { type: "VARIABLE_ALIAS", id: targetId };
            aliasAny = true;
          }
        } else if (r.ok) {
          variable.valuesByMode[mode.modeId] = { type, value: r.value };
          resolvedAny = true;
        } else {
          unresolvable.push({ collection: "Contour Tokens", name: `${group}/${name}`, mode: mode.name, reason: r.reason, raw: entry.$value });
        }
      }
      variables.push(variable);
    }
  }

  const resolved = variables.filter(v => Object.keys(v.valuesByMode).length > 0).length;
  const aliases = variables.filter(v => Object.keys(v.referencesByMode).length > 0).length;
  const collectionId = "coll:contour-tokens";
  const plan = {
    schema: "figma-variables-plan/1.0",
    generatedAt: new Date().toISOString(),
    mode: "dry-run",
    sources: [TOKENS_PATH, ...(existsSync(THEMES_PATH) ? [THEMES_PATH] : [])],
    figma: { baseUrl: FIGMA_BASE },
    collection: { collectionId, name: "Contour Tokens" },
    modes: modes.map(m => ({ modeId: m.modeId, name: m.name })),
    summary: {
      tokensScanned,
      variables: variables.length,
      resolved,
      aliases,
      unresolvable: unresolvable.length,
      unresolvableReasons: [...new Set(unresolvable.map(u => u.reason))]
    },
    collections: [
      {
        collectionId,
        name: "Contour Tokens",
        modes: modes.map(m => ({ modeId: m.modeId, name: m.name })),
        variables
      }
    ],
    unresolvable
  };
  return plan;
}

function samplePayload(plan, fileKey) {
  const variable = plan.collections[0].variables.find(v => Object.keys(v.valuesByMode).length > 0) || plan.collections[0].variables[0];
  const body = {
    name: variable.name,
    collectionId: plan.collection.collectionId,
    type: variable.type,
    valuesByMode: variable.valuesByMode,
    variableScopes: variable.scopes,
    description: variable.description
  };
  if (Object.keys(variable.referencesByMode).length > 0) body.referencesByMode = variable.referencesByMode;
  return {
    method: "POST",
    url: `${FIGMA_BASE}/files/${fileKey ?? "<set FIGMA_FILE_KEY>"}/variables/create-variable`,
    headers: { "X-Figma-Token": "<set FIGMA_TOKEN>", "Content-Type": "application/json" },
    body
  };
}

async function pushPlan(plan) {
  const token = process.env.FIGMA_TOKEN;
  const fileKey = process.env.FIGMA_FILE_KEY;
  if (!token || !fileKey) fail(2, "error: --push requires both FIGMA_TOKEN and FIGMA_FILE_KEY environment variables; refusing to push without them");

  let collectionId = plan.collection.collectionId;
  const createCollection = await fetch(`${FIGMA_BASE}/files/${fileKey}/variables/create-collection`, {
    method: "POST",
    headers: { "X-Figma-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ name: plan.collection.name })
  });
  const collectionBody = await createCollection.json().catch(() => ({}));
  if (createCollection.ok && collectionBody.result && collectionBody.result.collectionId) {
    collectionId = collectionBody.result.collectionId;
    process.stdout.write(`created collection ${collectionId}\n`);
  } else {
    process.stdout.write(`create-collection returned ${createCollection.status} (proceeding with planned id ${collectionId}): ${JSON.stringify(collectionBody).slice(0, 200)}\n`);
  }

  let failures = 0;
  for (const variable of plan.collections[0].variables) {
    if (Object.keys(variable.valuesByMode).length === 0 && Object.keys(variable.referencesByMode).length === 0) {
      process.stdout.write(`skip ${variable.name}: nothing to push\n`);
      continue;
    }
    const body = {
      name: variable.name,
      collectionId,
      type: variable.type,
      valuesByMode: variable.valuesByMode,
      variableScopes: variable.scopes,
      description: variable.description
    };
    if (Object.keys(variable.referencesByMode).length > 0) body.referencesByMode = variable.referencesByMode;
    try {
      const res = await fetch(`${FIGMA_BASE}/files/${fileKey}/variables/create-variable`, {
        method: "POST",
        headers: { "X-Figma-Token": token, "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const payload = await res.json().catch(() => ({}));
      if (res.ok) process.stdout.write(`pushed ${variable.name}\n`);
      else {
        failures++;
        process.stdout.write(`failed ${variable.name}: ${res.status} ${JSON.stringify(payload).slice(0, 200)}\n`);
      }
    } catch (err) {
      failures++;
      process.stdout.write(`failed ${variable.name}: ${err.message}\n`);
    }
  }
  if (failures > 0) process.exit(1);
}

const args = parseArgs(process.argv);
if (args.help) {
  process.stdout.write(helpText() + "\n");
  process.exit(0);
}

const plan = buildPlan();

process.stdout.write(`figma-sync — Figma Variables sync (dry-run, no network)\n`);
process.stdout.write(`source: ${plan.sources.join(" + ")}\n`);
process.stdout.write(`collection: ${plan.collection.name} (${plan.collection.collectionId})\n`);
process.stdout.write(`modes: ${plan.modes.map(m => m.name).join(", ")}\n`);
process.stdout.write(`tokens scanned: ${plan.summary.tokensScanned}\n`);
process.stdout.write(`variables: ${plan.summary.variables}\n`);
process.stdout.write(`resolved: ${plan.summary.resolved}\n`);
process.stdout.write(`aliases: ${plan.summary.aliases} (VARIABLE_ALIAS)\n`);
process.stdout.write(`unresolvable: ${plan.summary.unresolvable} — ${plan.summary.unresolvableReasons.join("; ") || "none"}\n`);
for (const u of plan.unresolvable.slice(0, 10)) {
  process.stdout.write(`  - ${u.name}${u.mode ? ` (${u.mode})` : ""}: ${u.reason}\n`);
}
if (plan.unresolvable.length > 10) process.stdout.write(`  ... and ${plan.unresolvable.length - 10} more\n`);
process.stdout.write(`plan: not written (--out <file> to persist plan JSON)\n`);
process.stdout.write(`push: not requested (--push with FIGMA_TOKEN + FIGMA_FILE_KEY to push to Figma)\n`);
process.stdout.write("sample create-variable payload:\n");
process.stdout.write(`${JSON.stringify(samplePayload(plan, process.env.FIGMA_FILE_KEY), null, 2)}\n`);

if (args.out) {
  writeFileSync(args.out, JSON.stringify(plan, null, 2) + "\n", "utf8");
  process.stdout.write(`plan written to ${args.out}\n`);
}

if (args.push) {
  await pushPlan(plan);
  process.stdout.write("push complete\n");
}
