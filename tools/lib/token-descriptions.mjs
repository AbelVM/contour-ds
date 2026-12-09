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
  "color-tidal-500": "The brand teal at 500 — the anchor of the primary ramp.",
  "color-plasma-500": "The brand magenta at 500 — the anchor of the accent ramp.",
  "color-lumen-500": "The azure at 500 — the anchor of the data/info ramp.",
  "color-sol-500": "The amber at 500 — the anchor of the warning ramp.",
  "color-clay-500": "The red at 500 — the anchor of the danger ramp.",
  "color-primary-hover": "The primary surface on hover — one step darker in light, lighter in dark.",
  "color-primary-active": "The primary surface while pressed/active.",
  "color-on-primary": "Text/icon on a primary surface (non-solid).",
  "color-on-primary-solid": "Text/icon on a primary-solid filled surface.",
  "color-accent-hover": "The accent surface on hover.",
  "color-on-accent": "Text/icon on an accent surface.",
  "color-accent-soft": "A soft accent tint for live/selected accents.",
  "color-data": "The data-series hue (azure) for charts and readouts.",
  "color-data-text": "Text/icon on a data-filled surface.",
  "color-data-soft": "A soft data tint for chart bands and selected series.",
  "color-success-text": "Success-colored text/icon (green).",
  "color-success-soft": "A soft success tint for confirmed/positive callouts.",
  "color-warning-text": "Warning-colored text/icon (amber).",
  "color-warning-soft": "A soft warning tint for caution callouts.",
  "color-danger-hover": "The danger surface on hover.",
  "color-danger-text": "Danger-colored text/icon (red).",
  "color-danger-border": "A danger-tinted border for error-adjacent edges.",
  "color-on-danger": "Text/icon on a danger-filled surface.",
  "color-danger-soft": "A soft danger tint for error callouts.",
  "color-info-text": "Info-colored text/icon (blue).",
  "color-info-soft": "A soft info tint for neutral notes.",
  "color-selection": "The text-selection highlight background.",
  "color-tooltip-bg": "The tooltip background surface.",
  "color-tooltip-fg": "The tooltip foreground text.",
  "color-link": "The default link color.",
  "color-link-hover": "The link color on hover.",
  "color-code-bg": "The inline/block code background.",
  "color-code-header-bg": "The code block header (filename/lang) background.",
  "color-track": "The slider/track groove background.",
  "color-skeleton": "The skeleton-loading placeholder fill.",
  "color-syntax-keyword": "Syntax-highlight color for keywords.",
  "color-syntax-string": "Syntax-highlight color for strings.",
  "color-syntax-function": "Syntax-highlight color for function names.",
  "color-syntax-punctuation": "Syntax-highlight color for punctuation.",
  "color-syntax-comment": "Syntax-highlight color for comments.",
  "color-syntax-number": "Syntax-highlight color for numeric literals.",
  "color-heat-1": "Heat scale step 1 (coolest).",
  "color-heat-2": "Heat scale step 2.",
  "color-heat-3": "Heat scale step 3.",
  "color-heat-4": "Heat scale step 4.",
  "color-heat-5": "Heat scale step 5.",
  "color-heat-6": "Heat scale step 6 (hottest).",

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

  // -- space (continued) --
  "space-3xl": "The widest section gap — between major page bands.",

  // -- radius --
  "radius-scale": "The base radius unit the scale derives from.",
  "radius-xs": "The tightest corner radius — chips and small atoms.",
  "radius-sm": "A small corner radius — buttons and inputs.",
  "radius-md": "A medium corner radius — cards and panels.",
  "radius-lg": "A large corner radius — modals and large surfaces.",
  "radius-xl": "An extra-large corner radius — hero/feature surfaces.",
  "radius-2xl": "The widest corner radius — pills and round elements.",
  "radius-pill": "A fully rounded pill radius.",

  // -- z-index scale --
  "z-raised": "The base raised layer — sticky headers and raised cards.",
  "z-sticky": "The sticky layer — a sticky header above raised content.",
  "z-header": "The site header layer.",
  "z-drawer": "The drawer layer — above the header.",
  "z-modal": "The modal dialog layer.",
  "z-toast": "The toast/notification layer — above modals.",
  "z-tooltip": "The tooltip layer — the topmost floating chrome.",

  // -- target sizes --
  "target-control": "The minimum control target (WCAG 2.5.8).",
  "target-option": "The minimum option/menu-item target.",
  "target-chart": "The minimum chart mark target.",

  // -- brand ramp --
  "brand-200": "Brand teal step 200.",
  "brand-300": "Brand teal step 300.",
  "brand-400": "Brand teal step 400.",
  "brand-500": "Brand teal step 500 — the anchor.",
  "brand-600": "Brand teal step 600.",
  "brand-700": "Brand teal step 700.",
  "brand-800": "Brand teal step 800.",
  "brand-hue": "The brand teal hue angle.",

  // -- density --
  "density": "The density multiplier (1 = comfortable).",
  "density-compact": "The compact density multiplier (< 1).",
  "density-roomy": "The roomy density multiplier (> 1).",
  "density-type": "The type-scale density multiplier.",
  "density-type-compact": "The compact type-scale multiplier.",

  // -- duration (continued) --
  "dur-spin": "The spinner rotation duration.",
  "dur-spin-slow": "The slow spinner rotation duration.",
  "dur-copy-tick": "The copy-confirmation tick duration.",
  "dur-ping": "The ping/pulse animation duration.",
  "dur-sweep": "The skeleton sweep duration.",
  "dur-focus": "The focus-ring transition duration.",

  // -- ring --
  "ring-1": "A 1px ring width.",
  "ring-2": "A 2px ring width.",
  "ring-3": "A 3px ring width.",
  "ring-pitch": "The ring spacing/pitch.",
  "ring-weight": "The ring stroke weight.",

  // -- font families --
  "font-display": "The display font family — headings.",
  "font-sans": "The sans-serif body font family.",
  "font-mono": "The monospace font family — code and data.",

  // -- weight --
  "weight-regular": "Regular (400) font weight.",
  "weight-medium": "Medium (500) font weight.",
  "weight-semibold": "Semibold (600) font weight.",
  "weight-bold": "Bold (700) font weight.",

  // -- leading --
  "leading-tight": "Tight line-height — headings.",
  "leading-snug": "Snug line-height — compact copy.",
  "leading-normal": "Normal line-height — body copy.",
  "leading-relaxed": "Relaxed line-height — long-form prose.",

  // -- container --
  "container-sm": "A small container max-width.",
  "container-md": "A medium container max-width.",
  "container-xl": "An extra-large container max-width.",

  // -- border --
  "border-width": "The default border width.",
  "border-width-thick": "A thick border width for emphasis.",

  // -- map chrome --
  "map-attribution-inset-block": "The attribution inset from the block edge.",
  "map-attribution-inset-inline": "The attribution inset from the inline edge.",
  "map-attribution-padding-inline": "The attribution inline padding.",
  "map-attribution-gap": "The gap between attribution items.",
  "map-attribution-surface": "The attribution background surface.",

  // -- focus / header / hairline / opacity / reveal --
  "focus-width": "The focus ring width.",
  "header-height": "The site header height.",
  "hairline": "The hairline border width.",
  "opacity-disabled": "The disabled-state opacity.",
  "shadow-focus": "The one focus-ring shadow geometry (2px ring + 4px halo) shared by every focusable surface.",
  "control-height": "The shared default height for buttons, inputs, selects and segmented controls, so mixed rows align.",
  "control-height-sm": "The shared small control height (small buttons and compact rows).",
  "control-height-lg": "The shared large control height (large buttons and hero actions).",
  "icon-xs": "The smallest icon glyph size — dense inline marks.",
  "icon-sm": "A small icon glyph size — secondary inline marks.",
  "icon-md": "The standard control icon size (16px) — buttons, menus, close affordances.",
  "icon-lg": "A large icon glyph size — feature and empty-state marks.",
  "icon-xl": "The largest icon glyph size — FABs and header toggles.",
  "color-link-visited": "Visited-link color — one step toward muted text for wayfinding in documentation.",
  "reveal-distance": "The scroll-reveal translate distance.",

  // -- chart (categorical, sequential, diverging, misc) --
  "chart-1": "Categorical series 1 color.",
  "chart-2": "Categorical series 2 color.",
  "chart-3": "Categorical series 3 color.",
  "chart-4": "Categorical series 4 color.",
  "chart-5": "Categorical series 5 color.",
  "chart-6": "Categorical series 6 color.",
  "chart-7": "Categorical series 7 color.",
  "chart-8": "Categorical series 8 color.",
  "chart-10": "Categorical series 10 color.",
  "chart-11": "Categorical series 11 color.",
  "chart-12": "Categorical series 12 color.",
  "chart-seq-1": "Sequential ramp step 1 (lightest).",
  "chart-seq-2": "Sequential ramp step 2.",
  "chart-seq-3": "Sequential ramp step 3.",
  "chart-seq-4": "Sequential ramp step 4.",
  "chart-seq-5": "Sequential ramp step 5.",
  "chart-seq-6": "Sequential ramp step 6.",
  "chart-seq-7": "Sequential ramp step 7 (darkest).",
  "chart-cyc-1": "Cyclic ramp step 1.",
  "chart-cyc-2": "Cyclic ramp step 2.",
  "chart-cyc-3": "Cyclic ramp step 3.",
  "chart-cyc-4": "Cyclic ramp step 4.",
  "chart-cyc-5": "Cyclic ramp step 5.",
  "chart-cyc-6": "Cyclic ramp step 6.",
  "chart-cyc-7": "Cyclic ramp step 7.",
  "chart-cyc-8": "Cyclic ramp step 8.",
  "chart-div-neg": "Diverging ramp — negative pole.",
  "chart-div-mid": "Diverging ramp — neutral midpoint.",
  "chart-div-pos": "Diverging ramp — positive pole.",
  "chart-ticks": "The chart tick color.",
  "chart-tip-block-start": "The tooltip offset from the block start.",
  "chart-tip-inline-start": "The tooltip offset from the inline start.",
  "chart-grid": "The chart gridline color.",
  "chart-axis": "The chart axis line color.",
  "chart-label": "The chart axis label color.",
  "chart-missing": "The missing-data mark color.",
  "chart-selection": "The chart selection highlight.",
  "chart-tooltip-bg": "The chart tooltip background.",
  "chart-tooltip-fg": "The chart tooltip foreground.",
};