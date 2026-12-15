/**
 * The accessibility & gotchas layer — per-block, derived and validated.
 *
 * `contour.components.json` says what a block contains. It does not say what a
 * block *requires* to be usable: the role it must carry, the ARIA it cannot work
 * without, the keys that must move it, and the one or two traps that make a
 * correct-looking block wrong (a dialog that lost its `margin:auto`, a table
 * outside its scroller, a popover that is visible while closed). Those live in
 * AGENTS.md prose an agent never reads mid-generation, so it re-hits them.
 *
 * This module is that knowledge as data, keyed by block. Every entry is
 * validated against the SAME `buildComponentsDocument()` the shipped contract is
 * built from, so it cannot name a block the system does not ship, and a
 * required attribute must be a real attribute of that block, a global HTML
 * attribute, or an `aria-*` name — a typo fails the build rather than shipping
 * an instruction an agent would follow.
 *
 * It is a SEPARATE artifact from the component contract on purpose: the contract
 * is already at its size budget, and "what it contains" and "how to make it
 * accessible" are different questions an agent asks at different moments.
 */

// No import of components.mjs: buildComponentsDocument reads a11yKeyboard()
// from here, so importing it back would cycle. buildA11y takes the contract
// as a parameter; callers pass buildComponentsDocument(inventory()).

/** Global HTML attributes a block may require without declaring them itself. */
const GLOBAL_ATTRS = new Set([
  "role", "tabindex", "id", "aria-label", "aria-labelledby", "aria-describedby",
  "aria-modal", "aria-expanded", "aria-controls", "aria-selected", "aria-checked",
  "aria-current", "aria-live", "aria-hidden", "aria-valuenow", "aria-valuemin",
  "aria-valuemax", "aria-valuetext", "aria-activedescendant", "aria-owns",
  "aria-setsize", "aria-posinset", "aria-level", "aria-sort", "aria-multiselectable",
  "aria-haspopup", "aria-pressed", "aria-atomic", "aria-relevant", "aria-busy",
]);

/**
 * The curated per-block accessibility & gotchas map.
 *
 *   role          the ARIA role the block's root must carry (if any)
 *   requiredAttrs ARIA/global attributes the block cannot be correct without
 *   keyboard      the keys that must operate it, as short phrases
 *   gotchas       the traps that make a correct-looking block wrong
 *
 * Only blocks with a real requirement are listed; a block with no special
 * a11y surface is absent rather than padded with an empty entry.
 */
const A11Y = {
  "c-btn": {
    gotchas: ["An icon-only button (c-btn--icon) must carry an aria-label — it has no text to name it."],
  },
  "c-dialog": {
    role: "dialog",
    requiredAttrs: ["aria-modal", "aria-labelledby"],
    keyboard: ["Escape closes", "focus is trapped inside while open", "focus returns to the trigger on close"],
    gotchas: ["The reset sets * { margin: 0 }, which removes the platform's margin:auto that centres a <dialog> — .c-dialog puts it back; a new centring component must too."],
  },
  "c-drawer": {
    role: "dialog",
    requiredAttrs: ["aria-modal", "aria-labelledby"],
    keyboard: ["Escape closes", "focus is trapped inside while open", "focus returns to the trigger on close"],
    gotchas: [],
  },
  "c-sheet": {
    role: "dialog",
    requiredAttrs: ["aria-modal", "aria-labelledby"],
    keyboard: ["Escape closes", "focus is trapped inside while open"],
    gotchas: [],
  },
  "c-popover": {
    requiredAttrs: ["aria-expanded"],
    keyboard: ["Escape closes", "focus moves into the panel when it opens"],
    gotchas: ["An author `display` on a popover element overrides the UA's display:none, so a closed popover becomes visible — set display only when it is open (:popover-open / .is-open)."],
  },
  "c-command": {
    role: "dialog",
    requiredAttrs: ["aria-label"],
    keyboard: ["Arrow keys move the cursor", "Enter runs the active command", "Escape closes"],
    gotchas: ["Set display only while open (:popover-open / .is-open) — an unconditional display makes a closed palette visible."],
  },
  "c-menu": {
    role: "menu",
    requiredAttrs: ["aria-label"],
    keyboard: ["Arrow keys move between items", "Home/End jump", "Escape closes and returns focus"],
    gotchas: [],
  },
  "c-context-menu": {
    role: "menu",
    requiredAttrs: ["aria-label"],
    keyboard: ["Arrow keys move between items", "Escape closes"],
    gotchas: [],
  },
  "c-tabs": {
    role: "tablist",
    requiredAttrs: ["aria-selected", "aria-controls"],
    keyboard: ["Left/Right move between tabs", "the active tab is the only tab stop (roving tabindex)"],
    gotchas: ["Each tab needs aria-controls pointing at its panel, and each panel needs role=tabpanel + aria-labelledby."],
  },
  "c-segmented": {
    requiredAttrs: ["aria-checked"],
    keyboard: ["Arrow keys move the selection"],
    gotchas: [],
  },
  "c-switch": {
    role: "switch",
    requiredAttrs: ["aria-checked"],
    keyboard: ["Space/Enter toggle"],
    gotchas: ["State is never colour alone — the switch must expose aria-checked, not just a hue."],
  },
  "c-check": {
    requiredAttrs: ["aria-label"],
    keyboard: ["Space toggles"],
    gotchas: ["A checkbox with no visible label needs an aria-label or an associated <label>."],
  },
  "c-radio": {
    requiredAttrs: ["aria-label"],
    keyboard: ["Arrow keys move within the group"],
    gotchas: [],
  },
  "c-combobox": {
    role: "combobox",
    requiredAttrs: ["aria-expanded", "aria-controls", "aria-activedescendant"],
    keyboard: ["Arrow keys move the highlight", "Enter selects", "Escape closes"],
    gotchas: [],
  },
  "c-toast": {
    requiredAttrs: ["aria-live"],
    gotchas: ["A status message is announced from a live region that exists, empty, before anything is said (#toast-host carries the role; the toast carries none) — a region that already holds text at load announces nothing."],
  },
  "c-alert": {
    requiredAttrs: ["aria-live"],
    gotchas: ["A persistent alert uses role=alert; a transient one is a toast, not an alert."],
  },
  "c-tooltip": {
    role: "tooltip",
    requiredAttrs: ["aria-describedby"],
    keyboard: ["shows on focus as well as hover"],
    gotchas: ["The trigger references the tooltip via aria-describedby; a tooltip is not focusable itself."],
  },
  "c-pagination": {
    role: "navigation",
    requiredAttrs: ["aria-label"],
    gotchas: [],
  },
  "c-breadcrumb": {
    role: "navigation",
    requiredAttrs: ["aria-label"],
    gotchas: ["The current page is aria-current=page, not a link."],
  },
  "c-tree": {
    role: "tree",
    requiredAttrs: ["aria-expanded"],
    keyboard: ["Up/Down move", "Right expands, Left collapses", "Enter selects"],
    gotchas: [],
  },
  "c-table": {
    gotchas: ["A rendered table.c-table must sit inside a .c-table-wrap scroller — a bare table overflows the page instead of scrolling."],
  },
  "c-progress": {
    role: "progressbar",
    requiredAttrs: ["aria-valuenow", "aria-valuemin", "aria-valuemax"],
    gotchas: ["An indeterminate bar omits aria-valuenow and is announced as busy."],
  },
  "c-meter": {
    role: "meter",
    requiredAttrs: ["aria-valuenow", "aria-valuemin", "aria-valuemax"],
    gotchas: [],
  },
  "c-range": {
    role: "slider",
    requiredAttrs: ["aria-valuenow", "aria-valuemin", "aria-valuemax"],
    keyboard: ["Arrow keys change the value", "Home/End jump to the ends"],
    gotchas: [],
  },
  "c-spinner": {
    role: "status",
    requiredAttrs: ["aria-label"],
    gotchas: [],
  },
  "c-skeleton": {
    gotchas: ["A skeleton is decorative: aria-hidden=true, with the region marked aria-busy while it loads."],
  },
  "c-avatar": {
    role: "img",
    requiredAttrs: ["aria-label"],
    gotchas: [],
  },
  "c-status-light": {
    role: "status",
    gotchas: ["State is never colour alone — a status light pairs its hue with a word or shape."],
  },
  "c-chart": {
    role: "img",
    requiredAttrs: ["aria-label"],
    gotchas: ["Every series carries a dash pattern as well as a hue, so no chart asks the reader to tell two colours apart."],
  },
  "c-legend": {
    gotchas: ["A legend is the accessible-name surface for a chart's series; an interactive legend exposes selection state, not colour alone."],
  },
  "c-select": {
    gotchas: ["The option list of a native select is drawn by the platform and cannot be styled — design the closed control (surface, border, chevron, focus ring) and keep the native select."],
  },
  "c-field": {
    requiredAttrs: ["aria-describedby"],
    gotchas: ["A hidden label must be anchored (position:absolute with an inset), not static — a static one escapes a horizontal scroller and stretches the page."],
  },
  "c-section-head": {
    gotchas: ["A component must not own its heading level — ship the heading as a class (.c-section-head__title) on whatever heading element the author's outline needs."],
  },
  "c-code": {
    gotchas: ["Mono type is for data, labels and code — never body copy."],
  },
  "c-docs-nav": {
    role: "navigation",
    requiredAttrs: ["aria-label"],
    gotchas: ["The current page is aria-current=page."],
  },
  "c-toc": {
    role: "navigation",
    requiredAttrs: ["aria-label"],
    gotchas: [],
  },
  "c-toolbar": {
    role: "toolbar",
    requiredAttrs: ["aria-label"],
    keyboard: ["Arrow keys move between controls (roving tabindex)"],
    gotchas: [],
  },
  "c-disclosure": {
    requiredAttrs: ["aria-expanded", "aria-controls"],
    keyboard: ["Enter/Space toggle"],
    gotchas: [],
  },
};

/**
 * Build the a11y document from the live inventory.
 * @param {ReturnType<import("./inventory.mjs").inventory>} inv
 * @throws if an entry names a block the contract does not ship, or a required
 *   attribute that is neither a real attribute of the block, a global attribute,
 *   nor an aria-* name.
 */
export function buildA11y(contract) {
  const byName = new Map(contract.blocks.map((b) => [b.name, b]));
  const problems = [];

  const blocks = [];
  for (const [name, entry] of Object.entries(A11Y)) {
    const block = byName.get(name);
    if (!block) {
      problems.push(`a11y entry "${name}" names a block the component contract does not ship`);
      continue;
    }
    const own = new Set([...(block.attributes || []), ...(block.booleanAttributes || [])]);
    for (const attr of entry.requiredAttrs || []) {
      const ok = own.has(attr) || GLOBAL_ATTRS.has(attr) || /^aria-/.test(attr);
      if (!ok) problems.push(`a11y entry "${name}" requires "${attr}", which is not an attribute of ${name}, a global attribute, or an aria-* name`);
    }
    blocks.push({ name, ...entry });
  }

  if (problems.length) {
    throw new Error(`a11y: ${problems.length} entry(ies) do not resolve against the contract:\n  ` + problems.join("\n  "));
  }

  return {
    version: "1.0",
    name: "contour-a11y",
    audience: "an agent generating accessible markup with Contour",
    statement:
      "Per-block accessibility and gotchas: the role a block must carry, the ARIA it cannot work without, the keys that must operate it, and the traps that make a correct-looking block wrong. Every entry is validated against contour.components.json at build time — a block the system does not ship, or a required attribute that is not real, fails the build. Blocks with no special requirement are absent rather than padded. The element/state/token slice for a block is in contour.components.json; this file carries only what it takes to make that block usable and correct.",
    source: "tools/lib/a11y.mjs",
    blocks,
  };
}

/** Serialise an a11y document to the shipped bytes (pretty, trailing newline). */
export function a11yJson(doc) {
  return JSON.stringify(doc, null, 2) + "\n";
}

/**
 * Per-block keyboard contract (R32-23): the keys that must operate each block,
 * as short phrases. Surfaced into `contour.components.json` so the combined
 * artifact names the keyboard model without a second read of this layer. Kept
 * as a plain map (not the full a11y doc) so `buildComponentsDocument` can read
 * it without recursing through `buildA11y`.
 */
export function a11yKeyboard() {
  const out = {};
  for (const [name, entry] of Object.entries(A11Y)) {
    if (entry.keyboard && entry.keyboard.length) out[name] = entry.keyboard;
  }
  return out;
}