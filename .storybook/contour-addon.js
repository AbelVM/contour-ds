/**
 * Contour Storybook addon (R37-064) — dev-only panel data.
 *
 * Surfaces the shipped JSON artifacts (component contract, a11y layer,
 * event schemas) as per-story panel data, so a story can show its block's
 * attributes, states and a11y requirements without a second source of
 * truth. Browser-safe: no Node imports (this runs in the preview iframe);
 * the JSON artifacts are imported by Vite and passed in by preview.js.
 *
 * Usage in a story:
 *   parameters: { contour: { block: "c-kpi" } }
 * The preview decorator attaches `contourPanel` to the story args.
 */
export function contourPanelData(block, artifacts) {
  const { contract, a11y, events } = artifacts || {};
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

/** Build a preview decorator bound to the imported artifacts. */
export function withContourPanel(artifacts) {
  return (storyFn, context) => {
    const block = context.parameters && context.parameters.contour && context.parameters.contour.block;
    if (block) context.args.contourPanel = contourPanelData(block, artifacts);
    return storyFn(context);
  };
}
