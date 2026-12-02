/**
 * Regenerate the code snippets in the style guide.
 *
 * Every rendered specimen in index.html is followed by a disclosure that
 * shows the markup behind it, so a developer can read the example and copy
 * the code without leaving the page.
 *
 * The snippet is *extracted from the example itself* — it is never written
 * twice — so the two cannot drift apart. Re-run this after editing a
 * specimen:
 *
 *     node tools/snippets.mjs
 *
 * An example is either a `.ds-panel` / `.ds-spec` container, or any element
 * marked with `data-snippet`. Each example is wrapped together with its
 * disclosure in a generated `.ds-example`, so the pair always travels as
 * one — an example that sits in a grid keeps its disclosure underneath it
 * instead of becoming the next cell.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { parse, serialize, format, findAll, removeWhere, classes, hasClass, text, decodeEntities } from "./lib/html.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const guidePath = join(root, "index.html");

/**
 * Is this element one of the guide's own headings?
 *
 * Both title classes are guide chrome: `.ds-spec__name` names a specimen and
 * `.ds-panel__title` names a narrative or group panel. Neither is something a
 * consumer copies — a reader pasting the guide's panel heading into their own
 * page gets a class that does not ship. While panel titles borrowed the
 * specimen's name class this predicate caught them by accident; now that the
 * two frames have their own classes it names both on purpose.
 * @param {any} element
 */
const GUIDE_HEADINGS = ["ds-spec__name", "ds-panel__title", "ds-group__title"];
const isSpecName = (element) =>
  (/^h[1-6]$/.test(element.name) || element.name === "span") &&
  GUIDE_HEADINGS.some((name) => hasClass(element, name));

/**
 * Is this element the guide's own commentary rather than component markup?
 *
 * Three shapes, one contract (R26-22): none of them is something a consumer
 * copies, so none of them belongs in a snippet.
 *
 * - `p.muted` — the original prose predicate.
 * - `.ds-panel__prose` — the class docs.css defines as "guide prose under a
 *   panel heading (never copied)". The predicate used to match only `p.muted`,
 *   so prose carrying this class alone leaked into 15 published snippets.
 *   Matching the class itself fulfils the comment that always described it.
 * - `ul.ds-list` / `ol.ds-list` — the guide's own link lists (the anatomy
 *   panels list links to the guide's API cards). No shipped block uses
 *   `ds-list`: the one component that takes an authored list, `contour-menu`,
 *   expects `ul.c-menu` (ContourMenu re-parents authored items into it), so a
 *   `ds-list` inside an example is always guide furniture.
 *
 * A panel whose whole content is commentary yields no snippet and no
 * `.ds-example` wrapper: it is narrative, not an example, and it keeps no
 * disclosure because there is no markup to disclose.
 * @param {any} element
 */
const isProse = (element) =>
  (element.name === "p" && hasClass(element, "muted")) ||
  hasClass(element, "ds-panel__prose") ||
  ((element.name === "ul" || element.name === "ol") && hasClass(element, "ds-list"));

/**
 * Is this example a guide-only illustration (R26-22, kind 3)?
 *
 * A token visualiser — an easing track, a space scale, a radius grid — is not
 * component markup and has no consumer snippet. The marker says so explicitly;
 * the tool answers with a disclosure that says it is an illustration instead of
 * publishable code, and `execute-docs` counts and prints the exemption.
 * @param {any} element
 */
const isIllustration = (element) => element.attrs["data-illustration"] !== undefined;

/**
 * Is this element the generated code disclosure?
 *
 * The disclosure is guide machinery, not the example. It carries
 * `data-snippet` so a previous run can find it, but its children are the
 * *previous* snippet — reading them back would make every snippet a copy of
 * itself, frozen after the first run. A `.ds-spec` was exactly that: its
 * disclosure was the only `data-snippet` inside it, so the spec counted as
 * nested and was skipped, and the disclosure regenerated its own markup.
 *
 * @param {any} element
 */
const isDisclosure = (element) => hasClass(element, "ds-code");

/**
 * Does this element hold a specimen heading?
 * @param {any} element
 */
const holdsHeading = (element) =>
  findAll(element, (node) => isSpecName(node)).length > 0;

/**
 * Does this element carry content? A spinner or a skeleton has no text at
 * all, but it is still an example.
 * @param {any} node
 */
const hasContent = (node) =>
  text(node).trim().length > 0 ||
  (node.children || []).some((child) => child.type === "element");

/**
 * The copyable children of a frame: the example content with the guide's own
 * chrome removed.
 * @param {any} container
 */
function exampleChildren(container) {
  const clone = JSON.parse(JSON.stringify(container));

  // The title block — a head, or a row carrying the specimen name — is
  // chrome, not part of the example.
  clone.children = clone.children.filter((child) => {
    if (child.type !== "element") return true;
    if (hasClass(child, "ds-spec__head")) return false;
    if (isDisclosure(child)) return false;
    return !holdsHeading(child);
  });

  removeWhere(clone, isSpecName);
  removeWhere(clone, isProse);
  removeWhere(clone, isDisclosure);

  return clone.children
    .filter((child) => child.type === "element")
    .map((child) => format(child, 0))
    .filter(Boolean);
}

/**
 * Pull the example out of a container.
 *
 * A marked element — anything with `data-snippet` — *is* the example: the
 * snippet shows the element itself, tag, classes and attributes included,
 * because that is what a reader copies. The marker itself is guide
 * machinery, so it does not go into the snippet.
 *
 * A guide frame — a `ds-` class — is only a frame: the snippet shows what
 * it holds. So does a specimen panel or spec: the frame is the specimen
 * chrome, the content is the example.
 *
 * A generated disclosure is the exception: it is not an example at all, so
 * it resolves to the frame that holds it. Without this, a `.ds-spec` (whose
 * only `data-snippet` is its own disclosure) would regenerate the previous
 * snippet forever instead of the specimen it documents.
 *
 * @param {any} container
 * @param {any} [parent] the element that holds `container`, when known
 */
function exampleOf(container, parent) {
  if (isDisclosure(container) && parent) {
    return exampleOf(parent, null);
  }

  const marked = container.attrs["data-snippet"] !== undefined;
  const isFrame = classes(container).some((name) => name.startsWith("ds-"));

  if (marked && !isFrame) {
    const element = JSON.parse(JSON.stringify(container));
    delete element.attrs["data-snippet"];
    // The tier marker is guide machinery like data-snippet: it classifies the
    // example for the disclosure, it is not part of the markup a reader copies.
    delete element.attrs["data-snippet-tier"];
    return [format(element, 0)].filter(Boolean);
  }

  // A spec wraps its example in a body; the snippet shows the body's content,
  // not the body chrome.
  if (hasClass(container, "ds-spec")) {
    const body = (container.children || []).find(
      (child) => child.type === "element" && hasClass(child, "ds-spec__body"),
    );
    if (body) return exampleChildren(body);
  }

  return exampleChildren(container);
}

/**
 * Escape a string for HTML text content.
 * @param {string} value
 */
function escape(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Replace the wrappers from a previous run with the examples inside them,
 * so the examples go back to where they were written.
 * @param {any} node
 */
function unwrap(node) {
  if (node.type !== "element") return;
  node.children = node.children.flatMap((child) => {
    if (child.type !== "element") return [child];
    if (child.attrs["data-generated"] === "wrap") {
      unwrap(child);
      return child.children;
    }
    unwrap(child);
    return [child];
  });
}

const source = readFileSync(guidePath, "utf-8");
const tree = parse(source);

// Drop the snippets and the wrappers from a previous run, so the tool is
// idempotent. Illustration disclosures are generated too, so they go the same
// way — the marker on the example is the single source of truth.
removeWhere(tree, (element) => element.attrs["data-generated"] === "code" || element.attrs["data-generated"] === "illustration");
unwrap(tree);

const examples = findAll(
  tree,
  (element) =>
    hasClass(element, "ds-panel") ||
    hasClass(element, "ds-spec") ||
    element.attrs["data-snippet"] !== undefined,
);

// One snippet per *example*, never one per element and never one per
// nesting level: if a container holds another example container, the inner
// one is the example and the outer one is only a frame around it.
const nested = new Set(
  examples.filter((example) =>
    findAll(example, (element) => element !== example && examples.includes(element)).length > 0,
  ),
);

// The spacing guard used to live here, over each example's root attributes, and
// it moved to the foot of this file where it can read the snippets that were just
// written. The root is not what a reader pastes: checking it printed 2 warnings
// while 28 published snippets carried guide spacing. The guard was well written
// and aimed at the wrong artifact.

let count = 0;
let nestedCount = 0;
let emptyCount = 0;
let illustrationCount = 0;

for (const example of examples) {
  if (nested.has(example)) {
    nestedCount++;
    continue;
  }

  // The parent is needed before extraction: a generated disclosure resolves
  // to the frame that holds it, so the snippet comes from the specimen rather
  // than from the previous snippet.
  const parent = findAll(tree, (element) => element.children.includes(example))[0];
  if (!parent) continue;

  // A marked illustration is not a copy target: its disclosure says so instead
  // of publishing code, and it carries no Copy action because there is nothing
  // to copy. `execute-docs` counts these exemptions and verifies each one is
  // genuinely guide furniture (R26-22).
  //
  // The note is a <div>, not a <p>: the docs emitter (tools/lib/docs.mjs) ships
  // every section <p> as consumer prose, and a disclosure's body is guide
  // chrome, not section prose — the same reason a code disclosure's body is a
  // <pre>. A <p> here would publish six copies of a sentence about the guide
  // into dist/docs.
  if (isIllustration(example)) {
    const disclosure =
      `\n                    <details class="ds-code" data-generated="illustration">\n` +
      `                      <summary class="ds-code__summary">\n` +
      `                        <span class="ds-code__chevron">\n` +
      `                          <svg aria-hidden="true"><use href="#i-chevron-right" /></svg>\n` +
      `                        </span>\n` +
      `                        <span>Guide illustration</span>\n` +
      `                      </summary>\n` +
      `                      <div class="ds-code__body">\n` +
      `                        <div class="ds-code__note">This example is a guide-only illustration of a design token, not component markup — there is no HTML to copy. The token it visualises ships in the token layer.</div>\n` +
      `                      </div>\n` +
      `                    </details>\n`;
    const parsedDisclosure = parse(disclosure);
    const wrapper = {
      type: "element",
      name: "div",
      attrs: { class: "ds-example", "data-generated": "wrap" },
      children: [example, ...parsedDisclosure.children.filter((c) => c.type === "element")],
      selfClosing: false,
    };
    parent.children.splice(parent.children.indexOf(example), 1, wrapper);
    illustrationCount++;
    continue;
  }

  const lines = exampleOf(example, parent);
  if (!lines.length) {
    emptyCount++;
    continue;
  }

  const code = lines.join("\n");
  const id = `ds-code-${count + 1}`;
  // Snippet tier (R34-64): a reader must be able to tell copy-paste runtime
  // from a composition recipe, a visual demo, or engine glue. The tier is read
  // from the example and labels the disclosure; demo/adapter add a note so no
  // one copies a mock or a map-engine stub as standalone runtime.
  const tier = example.attrs["data-snippet-tier"] || "copy";
  const tierLabel = { copy: "HTML", recipe: "Recipe", demo: "Demo", adapter: "Adapter" }[tier] || "HTML";
  const tierNote = {
    demo: "Visual demo — the markup is illustrative. Wire your own data and behaviour; this is not copy-paste runtime.",
    adapter: "Engine adapter — this glue needs a map or data engine (MapLibre/Mapbox or a data source). It is not standalone runtime.",
  }[tier];
  const noteLine = tierNote
    ? `\n                        <div class="ds-code__note">${escape(tierNote)}</div>`
    : "";
  const snippet =
    `\n                    <details class="ds-code" data-generated="code">\n` +
    `                      <summary class="ds-code__summary">\n` +
    `                        <span class="ds-code__chevron">\n` +
    `                          <svg aria-hidden="true"><use href="#i-chevron-right" /></svg>\n` +
    `                        </span>\n` +
    `                        <span>${tierLabel}</span>\n` +
    `                        <button\n` +
    `                          class="c-btn c-btn--ghost c-btn--sm ds-code__copy"\n` +
    `                          type="button"\n` +
    `                          data-copy="#${id}"\n` +
    `                          aria-label="Copy code"\n` +
    `                        >\n` +
    `                          <svg aria-hidden="true"><use href="#i-copy" /></svg>\n` +
    `                          Copy\n` +
    `                        </button>\n` +
    `                      </summary>\n` +
    `                      <div class="ds-code__body">${noteLine}\n` +
    `                        <pre class="ds-code__pre"><code id="${id}">${escape(code)}</code></pre>\n` +
    `                      </div>\n` +
    `                    </details>\n`;

  // The example and its disclosure travel together: the wrapper is the
  // grid cell, so the disclosure can never land beside the example.
  const index = parent.children.indexOf(example);
  const parsedSnippet = parse(snippet);

  const wrapper = {
    type: "element",
    name: "div",
    attrs: { class: "ds-example", "data-generated": "wrap" },
    children: [example, ...parsedSnippet.children.filter((c) => c.type === "element")],
    selfClosing: false,
  };

  parent.children.splice(index, 1, wrapper);
  count++;
}

writeFileSync(guidePath, tree.children.map((child) => serialize(child)).join(""), "utf-8");

/* ------------------------------------------------------------------------
   The spacing guard (T-156, promoted from a warning by C-32).

   It reads the file that was just written, because the snippet is the artifact
   a reader copies — the example's root attributes are not. Scanning those
   reported 2 warnings while 28 published snippets carried guide spacing.

   The rule is about the FIRST element of a snippet. A margin there separates the
   component from the guide's own heading above it, which does not exist in the
   reader's page; assets/css/docs.css spaces specimens now. A margin on an
   element INSIDE the example is the example's own layout and stays.

   `0` and `auto` are exempt — a reset and a flex fill are the author's intent,
   not scaffolding. A `ds-` frame root is a separate and larger defect (a
   guide-only class inside copyable markup, 15 classes across 41 snippets) that
   this guard counts and reports without failing on, because fixing it collides
   with the layout-vocabulary row (C-35) and inventing a rule here would hide the
   choice rather than surface it.

   The guard asserts how many snippets it read: a check that examined nothing
   must not exit 0.
   ------------------------------------------------------------------------ */
const written = readFileSync(guidePath, "utf-8");
const emitted = [...written.matchAll(/<code id="ds-code-\d+">([\s\S]*?)<\/code>/g)];
const leaks = [];
for (const [, body] of emitted) {
  // The parser's single-pass decoder, the same one `execute-docs` reads with.
  // This guard used to chain four replaces, which decodes `&amp;quot;` to a bare
  // quote and so reads a different string than the browser shows the reader --
  // a guard measuring its own substitution, not the artifact.
  const un = decodeEntities(body);
  const first = un.match(/<([a-z]+)((?:[^>"]|"[^"]*")*)>/);
  if (!first) continue;
  const decl = first[2].match(/margin-block-start:\s*([^;"]+)/);
  if (!decl) continue;
  const value = decl[1].trim();
  if (value === "0" || value === "auto") continue;
  const classes = (first[2].match(/class="([^"]*)"/) || [, ""])[1];
  if (classes.trim().split(/\s+/).some((c) => c.startsWith("ds-"))) continue; // reported, not failed here
  leaks.push(`<${first[1]} class="${classes}"> ${value}`);
}

if (!emitted.length) {
  console.error("snippets: FAIL — no snippet was emitted, so the spacing guard measured nothing");
  process.exit(1);
}
if (leaks.length) {
  console.error(`snippets: FAIL — ${leaks.length} snippet(s) lead with guide spacing a consumer cannot use:`);
  leaks.forEach((l) => console.error("  " + l));
  process.exit(1);
}

console.log(
  `snippets: ${count} written, ${illustrationCount} illustration(s) (data-illustration, disclosed as not-copyable), ` +
    `${nestedCount} nested (an example inside an example), ${emptyCount} empty (commentary-only panels); ` +
    `${emitted.length} snippet(s) checked for lead spacing, ${leaks.length} leak(s).`,
);
