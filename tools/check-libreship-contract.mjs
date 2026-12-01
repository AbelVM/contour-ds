#!/usr/bin/env node
/**
 * R34-69 gate: the committed cross-repository contract fixture
 * (integrations/libreship/contract.json) is exactly what src/ produces.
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
  console.log(
    `check-libreship-contract: v${doc.version}, ${doc.components.length} components, ${doc.cssBlocks.length} CSS blocks, ` +
      `${Object.keys(doc.events).length} events, map seam [${doc.mapHooks.methods.join(", ")}]. OK`,
  );
  return 0;
}

process.exit(main());