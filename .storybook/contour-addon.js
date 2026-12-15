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
  // contour.a11y.json keys blocks by `name` (not `block`) — match on `name`.
  const a11yEntry = a11y && a11y.blocks
    ? a11y.blocks.find((b) => b.name === block || b.block === block)
    : null;
  const eventSchemas = (events && events.events) || {};
  const blockEvents = entry ? entry.events || [] : [];
  return {
    block,
    found: Boolean(entry),
    maturity: entry ? entry.maturity || null : null,
    attributes: entry ? entry.attributes || [] : [],
    booleanAttributes: entry ? entry.booleanAttributes || [] : [],
    numberAttributes: entry ? entry.numberAttributes || [] : [],
    states: entry ? entry.states || [] : [],
    variants: entry ? entry.variants || [] : [],
    slots: entry ? entry.slots || [] : [],
    parts: entry ? entry.parts || [] : [],
    keyboard: entry ? entry.keyboard || [] : [],
    formAssociated: entry ? Boolean(entry.formAssociated) : false,
    tokens: entry ? entry.tokens || [] : [],
    events: blockEvents.map((name) => ({
      name,
      payload: eventSchemas[name] ? Object.keys(eventSchemas[name].properties || {}) : [],
    })),
    a11y: a11yEntry || null,
    eventCount: events ? Object.keys(eventSchemas).length : 0,
  };
}

/** Build a preview decorator bound to the imported artifacts. */
export function withContourPanel(artifacts) {
  return (storyFn, context) => {
    const contour = (context.parameters && context.parameters.contour) || {};
    // Stories declare `maturity` (the coverage gate reads it); accept an
    // explicit `block`, else derive `c-<tag>` from the story's tags.
    let block = contour.block || null;
    if (!block) {
      const tags = (context.parameters && context.parameters.contour && context.parameters.contour.tags)
        || (context.componentId ? [] : []);
      const tag = (Array.isArray(tags) && tags.find((t) => typeof t === "string" && t.startsWith("contour-")))
        || (context.args && context.args.tag)
        || null;
      if (tag) block = "c-" + tag.replace(/^contour-/, "");
    }
    if (!block && context.title) {
      // Fallback: last title segment, kebab-cased (e.g. Contour/Forms/Input -> c-input).
      const last = String(context.title).split("/").pop() || "";
      const kebab = last.toLowerCase().replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      if (kebab) block = "c-" + kebab;
    }
    if (block) context.args.contourPanel = contourPanelData(block, artifacts);
    return storyFn(context);
  };
}
