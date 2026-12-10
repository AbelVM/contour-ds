/**
 * Contour Storybook addon (R37-064) — dev-only panel data.
 *
 * Surfaces the shipped JSON artifacts (component contract, token export,
 * event schemas) as Storybook parameters/decorators data, so a story can
 * show its block's tokens, events and a11y requirements without a second
 * source of truth. The addon reads dist/ artifacts at build time; it adds
 * no runtime dependency to the consumer package.
 *
 * Usage in a story:
 *   parameters: { contour: { block: "c-kpi" } }
 * The preview decorator (preview.js) attaches `contour` data; the manager
 * panel renders it. Stories without the parameter are unaffected.
 */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function readJson(rel) {
  const p = join(ROOT, rel);
  return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
}

/** Per-block Contour panel data, derived from the shipped artifacts. */
export function contourPanelData(block) {
  const contract = readJson("dist/contour.components.json");
  const a11y = readJson("dist/contour.a11y.json");
  const events = readJson("dist/contour.event-schemas.json");
  const entry = contract && contract.blocks ? contract.blocks.find((b) => b.name === block) : null;
  const a11yEntry = a11y && a11y.blocks ? a11y.blocks.find((b) => b.block === block) : null;
  return {
    block,
    found: Boolean(entry),
    attributes: entry ? entry.attributes || [] : [],
    states: entry ? entry.states || [] : [],
    variants: entry ? entry.variants || [] : [],
    a11y: a11yEntry || null,
    eventCount: events ? Object.keys(events.events || events).length : 0,
  };
}

/** Storybook preview decorator: attaches panel data to the story context. */
export function withContourPanel(storyFn, context) {
  const block = context.parameters && context.parameters.contour && context.parameters.contour.block;
  if (block) context.args.contourPanel = contourPanelData(block);
  return storyFn(context);
}
