/**
 * Token description ledger (R31-162).
 *
 * The DTCG Format document carries a `$description` per token so a consumer or
 * agent reading `contour.tokens.json` learns what a token is FOR, not just its
 * value. The exporter (`tools/lib/dtcg.mjs`) harvests prose from `tokens.css`
 * comments; this ledger is the second source for the semantic layer, where a
 * one-line definition is more useful than a section banner.
 *
 * Nothing here invents a value: a description is a claim about what the token
 * means, authored once and reviewed with the token. Primitive ramps (basalt,
 * tidal, …) stay undecorated — a raw hue step is self-describing. The gate
 * (`tools/check-token-descriptions.mjs`) fails when a semantic token has neither
 * a stylesheet comment nor a ledger entry, so the published Format document
 * cannot silently lose its meaning.
 *
 * @module
 */

/** @type {Record<string,string>} */
export const TOKEN_DESCRIPTIONS = {
  // -- color: surfaces & text (the most-referenced semantic layer) --
  "color-canvas": "The page background — the surface behind every band and section.",
  "color-canvas-sunken": "A recessed page background for wells and inset regions.",
  "color-surface-1": "The default card/panel surface; one step above the canvas.",
  "color-surface-2": "A raised surface for hover, selected rows and nested panels.",
  "color-surface-3": "A higher raised surface for menus, popovers and floating chrome.",
  "color-surface-raised": "The top surface for overlays that float above the page.",
  "color-scrim": "The dimming layer behind a modal dialog or open snippet disclosure.",
  "color-text-strong": "Primary reading text — headings and emphasized copy.",
  "color-text": "Default body text.",
  "color-text-muted": "Secondary text — captions, hints and metadata.",
  "color-text-subtle": "The quietest text — labels and disabled hints.",
  "color-text-inverse": "Text on a filled/accent surface that must invert.",
  "color-border": "The default border for cards, inputs and dividers.",
  "color-border-subtle": "A quieter border for low-emphasis separation.",
  "color-border-strong": "A high-contrast border for emphasis and focus-adjacent edges.",
  "color-control-edge": "The border of an input/select/secondary button; must clear 3:1 (WCAG 1.4.11).",
  "color-control-edge-hover": "The control edge on hover — one step darker in light, lighter in dark.",
  "color-primary": "The brand teal — primary actions, active state and links.",
  "color-primary-text": "Text/icon on a primary-filled surface.",
  "color-primary-soft": "A soft primary tint for selected rows and active chips.",
  "color-primary-solid": "A filled primary surface deep enough for white text to clear 4.5:1.",
  "color-accent": "The brand magenta — secondary emphasis and live data.",
  "color-accent-text": "Text/icon on an accent-filled surface.",
  "color-info": "Informational state (blue) — notes and neutral callouts.",
  "color-success": "Success state (green) — confirmed and positive deltas.",
  "color-warning": "Warning state (amber) — caution, not error.",
  "color-danger": "Error/destructive state (red) — failures and destructive actions.",
  "color-focus-ring": "The focus indicator ring; must clear 3:1 against adjacent colors (WCAG 2.4.13).",
  "color-focus-halo": "A soft halo around the focus ring for contrast on busy surfaces.",

  // -- space: the spacing scale --
  "space-3xs": "The tightest gap — between inline atoms.",
  "space-2xs": "A hair gap — between a label and its control.",
  "space-xs": "A small gap — within a compact cluster.",
  "space-sm": "A small-to-medium gap — between related rows.",
  "space-md": "The default gap — between blocks in a stack.",
  "space-lg": "A large gap — between sub-groups.",
  "space-xl": "A section-level gap — above a section head.",
  "space-2xl": "The widest gap — between major bands.",

  // -- type: the type scale --
  "type-h3": "A section-level heading (h3).",
  "type-h4": "A sub-section heading (h4).",
  "type-lead": "Lead/intro paragraph text.",
  "type-lg": "Large body text.",
  "type-body": "Default body text size.",
  "type-sm": "Small text — captions and secondary copy.",
  "type-xs": "Extra-small text — metadata and labels.",
  "type-micro": "The smallest text — uppercase micro-labels.",

  // -- shadow: elevation --
  "shadow-color-highlight": "A colored highlight shadow for a raised accent.",
  "shadow-color-primary": "A primary-tinted shadow for a primary floating element.",
  "shadow-color-accent": "An accent-tinted shadow for an accent floating element.",
  "shadow-color-range": "A neutral shadow for a range/slider thumb.",

  // -- motion --
  "dur-fast": "Fast transition duration — hover and small state changes.",
  "dur-base": "Base transition duration — standard state changes.",
  "dur-slow": "Slow transition duration — large layout shifts.",
  "ease-standard": "The standard easing curve for most transitions.",
  "ease-out-expo": "A decelerating curve for entrances.",
  "ease-in-out": "A symmetric curve for moves that start and end in place.",
  "ease-exit": "An accelerating curve for exits.",
};