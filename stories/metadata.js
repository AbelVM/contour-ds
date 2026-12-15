import inventory from "../dist/contour.components.json";

const variantsByBlock = new Map(
  inventory.blocks.map(({ name, variants }) => [
    name,
    variants
      .filter((value) => value.startsWith(`${name}--`))
      .map((value) => value.slice(name.length + 2)),
  ]),
);

const booleansByBlock = new Map(
  inventory.blocks.map(({ name, booleanAttributes = [] }) => [name, booleanAttributes]),
);

const numbersByBlock = new Map(
  inventory.blocks.map(({ name, numberAttributes = [] }) => [name, numberAttributes]),
);

const attributesByTag = new Map(
  inventory.blocks.map(({ name, attributes = [], booleanAttributes = [], numberAttributes = [] }) => [
    `contour-${name.slice(2)}`,
    { attributes, booleanAttributes, numberAttributes },
  ]),
);

// JSON-valued attributes (items/steps/options/…) are edited as text in the
// controls panel; everything else gets the control its contract type implies.
const JSON_ATTRIBUTES = new Set([
  "items", "steps", "options", "rows", "columns", "series", "data", "values",
  "points", "cells", "tabs", "menu", "multiples", "breaks", "checks", "segments",
  "nodes", "rings", "levels", "pages",
]);

const describeAttribute = (attribute) => {
  if (JSON_ATTRIBUTES.has(attribute)) return `${attribute} (JSON)`;
  return `contour attribute \`${attribute}\``;
};

export const variantControl = (block) => ({
  control: "select",
  options: ["", ...(variantsByBlock.get(block) || [])],
  description: `Variant of \`${block}\` (the \`--<name>\` suffix).`,
});

export const booleanControls = (block) => Object.fromEntries(
  (booleansByBlock.get(block) || []).map((attribute) => [attribute, {
    control: "boolean",
    description: describeAttribute(attribute),
  }]),
);

export const numberControls = (block) => Object.fromEntries(
  (numbersByBlock.get(block) || []).map((attribute) => [attribute, {
    control: "number",
    description: describeAttribute(attribute),
  }]),
);

export const controlsForTag = (tag) => {
  const metadata = attributesByTag.get(tag);
  if (!metadata) return {};
  const booleans = new Set(metadata.booleanAttributes);
  const numbers = new Set(metadata.numberAttributes || []);
  return Object.fromEntries(metadata.attributes.map((attribute) => [
    attribute,
    booleans.has(attribute)
      ? { control: "boolean", description: describeAttribute(attribute) }
      : numbers.has(attribute)
        ? { control: "number", description: describeAttribute(attribute) }
        : { control: "text", description: describeAttribute(attribute) },
  ]));
};
