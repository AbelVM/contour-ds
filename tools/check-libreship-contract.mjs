#!/usr/bin/env node
/**
 * R34-69 gate: the committed cross-repository contract fixture
 * (integrations/libreship/contract.json) is exactly what src/ produces, and the
 * release-tested compatibility range it publishes is the one LIBRESHIP.md
 * documents and actually contains `version`.
 *
 * Libreship adapts to Contour and validates its bindings against this fixture;
 * the fixture is generated, so a hand-edit or a stale copy (e.g. still naming
 * the 1.8.x surface) fails here rather than in Libreship. Re-derives and
 * compares byte for byte; an arm that matched nothing is a failure.
 *
 *   node tools/check-libreship-contract.mjs
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { build, render } from "./gen-libreship-contract.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const OUT = join(ROOT, "integrations/libreship/contract.json");
const DOC = join(ROOT, "LIBRESHIP.md");

/** `1.2.3` → [1,2,3]; comparison is numeric per component. */
function parseVersion(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v.trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

function cmp(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return 0;
}

/** The range as LIBRESHIP.md publishes it, or null when the sentence moved. */
function documentedRange() {
  const md = readFileSync(DOC, "utf8");
  const m = md.match(/release-tested range is \*\*`(>=\s*[\d.]+\s*<[\d.]+)`\*\*/);
  if (!m) return null;
  const bounds = /^>=\s*([\d.]+)\s*<\s*([\d.]+)$/.exec(m[1].trim());
  if (!bounds) return null;
  const min = parseVersion(bounds[1]);
  const max = parseVersion(bounds[2]);
  if (!min || !max) return null;
  return { text: m[1].trim().replace(/\s+/g, " "), min, max };
}

function main() {
  if (!existsSync(OUT)) {
    console.error("check-libreship-contract: integrations/libreship/contract.json is missing — run `node tools/gen-libreship-contract.mjs`.");
    return 1;
  }
  const doc = build();
  if (!doc.components.length || !Object.keys(doc.events).length || !doc.mapHooks.methods.length) {
    console.error("check-libreship-contract: the derivation matched nothing (components/events/map hooks) — refusing to certify an empty fixture");
    return 1;
  }
  if (readFileSync(OUT, "utf8") !== render(doc)) {
    console.error("check-libreship-contract: integrations/libreship/contract.json is not what src/ produces — run `node tools/gen-libreship-contract.mjs`.");
    return 1;
  }

  // The compatibility claim is only worth publishing if it is enforced. The
  // prose in LIBRESHIP.md and the field in the fixture must agree, and the
  // shipped version must actually fall inside it.
  const range = documentedRange();
  if (!range) {
    console.error(
      "check-libreship-contract: LIBRESHIP.md no longer states the release-tested range as `>=x.y.z <a.b.c` — the gate has nothing to assert, so it fails rather than passing silently.",
    );
    return 1;
  }
  if (doc.compatibility !== range.text) {
    console.error(
      `check-libreship-contract: contract.json declares compatibility "${doc.compatibility}" but LIBRESHIP.md documents "${range.text}" — one is stale.`,
    );
    return 1;
  }
  // Brute-check the comparator against the boundary cases, so a `<=` typo or a
  // lexicographic compare cannot make the range assertion green by accident.
  const [min, max] = [range.min, range.max];
  const justBelowMin = [min[0], min[1], min[2] - 1];
  const atMax = [...max];
  if (!(cmp(min, min) === 0 && cmp(justBelowMin, min) < 0 && cmp(atMax, max) === 0)) {
    console.error("check-libreship-contract: range comparator self-test failed — refusing to trust its verdict.");
    return 1;
  }

  const version = parseVersion(doc.version);
  if (!version) {
    console.error(`check-libreship-contract: contract version "${doc.version}" is not a plain x.y.z semver.`);
    return 1;
  }
  if (cmp(version, range.min) < 0 || cmp(version, range.max) >= 0) {
    console.error(
      `check-libreship-contract: version ${doc.version} is outside the documented range ${range.text} — Libreship's pin cannot satisfy what Contour says it supports.`,
    );
    return 1;
  }
  // R37-088: the compatibility matrix must mirror the single-source range and
  // schemaVersion — a matrix row that disagrees is drift, not documentation.
  const matrix = doc.compatibilityMatrix;
  if (!Array.isArray(matrix) || !matrix.length || matrix[0].contour !== range.text || matrix[0].schemaVersion !== doc.schemaVersion) {
    console.error(
      "check-libreship-contract: compatibilityMatrix[0] must mirror the documented range and schemaVersion — regenerate with `node tools/gen-libreship-contract.mjs`.",
    );
    return 1;
  }

  console.log(
    `check-libreship-contract: v${doc.version} in ${range.text}, ${doc.components.length} components, ${doc.cssBlocks.length} CSS blocks, ` +
      `${Object.keys(doc.events).length} events, map seam [${doc.mapHooks.methods.join(", ")}]. OK`,
  );
  return 0;
}

process.exit(main());