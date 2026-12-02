# Visual dosage & identity contracts (R34 Batch 7)

This is the dosage ledger for the visual-identity pass. It records, per lever,
**one job**, the **tokens/classes that do it**, and the **gate that owns the
claim** — so a reviewer can tell an intentional dose from an accident, and a
future change that breaks the dose fails a check rather than a vibe.

The rule behind every row: a motif, a hue, a blur, a shadow or a motion is
spent **once per context** to do a job the content cannot do itself. Reused as
decoration it is AI-slop (R33 decision `design.rejected_ai_slop_tropes`); reused
as signal it is the system.

---

## 1. Motif dosage — isoline / waypoint / hatch (R34-100)

| Motif | Class / token | The one job it does | Must not |
|---|---|---|---|
| Isoline field | `.u-isoline-field` | a continuous scalar field (elevation, density) behind a chart or map | appear behind unrelated text or as a section divider |
| Waypoint / step number | `.c-step`, `.c-recipe__index` | an ordered position in a procedure | decorate an unordered list |
| Hatch (missing) | `--fill-hatch-*`, `.u-hatch-stale`, `#contour-hatch-missing` | encode *why* a cell is empty (stale / no-data) | fill a healthy cell |
| Datamark isoline | `.c-datamark--isoline` | a contour line on a map mark | a hand-drawn curve (contours are generated, never drawn) |

**Dose:** at most one motif role per surface region. A region that already uses a
hatch for "stale" does not also carry an isoline field for texture.

**Owner:** `tools/check-map-chrome.mjs` (no raw geometry, tokens only),
`tools/check-reflow.mjs` and `tools/check-defs.mjs` (the generated contour def
resolves). The *dosage* itself is editorial and reviewed here.

---

## 2. Glass / backdrop-filter audit (R34-102)

Every `backdrop-filter` in `src/css` is listed with its functional reason. A blur
that only separates a surface from a same-tone neighbour is depth-by-shadow work
and must use a raised surface instead (AGENTS rule 9).

| Surface | Rule | Functional reason |
|---|---|---|
| `.c-header` | `blur(16px) saturate(1.4)` | sticky bar over scrolling content |
| `.c-dash-toolbar` | `blur(14px)` | sticky toolbar over the KPI row |
| brand / legend / toolbar pills | token blur | floating chip over a map/canvas |

**Fallback (already shipped, `utilities.css`):**
`@media (prefers-reduced-transparency: reduce)` sets `backdrop-filter: none` on
`*`, `*::before`, `*::after`, `*::backdrop` — the universal reset, not a
hand-maintained selector list, so a new blur cannot escape it.
`@media (prefers-reduced-data: reduce)` drops the shadow on the floating
surfaces. Forced-colour mode removes the texture and blur and falls back to a
`CanvasText` outline.

**Owner:** the reduced-transparency / reduced-data blocks in `utilities.css`;
`tools/audit/contrast-and-aria.mjs` measures the control edge and focus ring on
every surface a control can sit on, in both themes.

---

## 3. Typography dosage — mono / condensed / sans (R34-103)

| Family | Token | Job | Not for |
|---|---|---|---|
| Sans | `--font-sans` | narrative, body, UI labels | data columns |
| Condensed (display) | `--font-display` | titles, hero, section heads, big numbers | body copy |
| Mono | `--font-mono` | data, coordinates, units, status, code, keys | prose |

**Dose:** a data value is mono; the sentence that explains it is sans; the title
above both is condensed. Three families in one view is the ceiling; a fourth is a
bug. Tabular figures (`tabular-nums slashed-zero`) ride the mono/readout/stat
values so columns align.

**Owner:** `tools/check-tokens.mjs` (every `--font-*`/`--type-*` is read or
ledgered); the guide specimens are the visual reference.

---

## 4. Plasma accent-area dosage ledger (R34-104)

Plasma (magenta) is the **accent**, not a second brand. It marks the one thing
the reader should look at next in a region.

| Allowed accent area | Example | Forbidden |
|---|---|---|
| The primary selected/active mark | active tab underline, selected legend item | a success or warning state |
| A single emphasis in a hero | one word, one rule | a gradient wash (R33-122) |
| The link/active affordance | focus ring, current step | a chart series colour (that is `--chart-*`) |

**Dose:** one accent moment per viewport. If two regions both shout in plasma,
one of them is lying about what matters. Success = tidal/green, warning = sol/
amber, danger = clay/red, info = lumen/blue — accent never swaps into those roles.

**Owner:** `tools/audit/contrast-and-aria.mjs` (accent text is held to 4.5:1);
this ledger is the dosage record.

---

## 5. Stacked dark elevation (R34-105)

Depth is carried by **surface lightness first**; the shadow only marks what
genuinely floats (AGENTS rule 9). The elevation tokens are `light-dark()` values
with near-black, opaque dark shadows so a raised surface reads on a dark page.

| Surface pair | Treatment |
|---|---|
| card on card (same lightness) | raised surface (`--color-surface-raised`), **no** bigger shadow |
| dialog / popover / map popup | `--shadow-lg` + a scrim; these genuinely float |
| dark theme | shadow near-black and opaque; lightness step does the work |

**Owner:** `tools/audit/theme-render-probe.mjs` (a theme set moves a real
control), `tools/audit/contrast-and-aria.mjs`.

---

## 6. Brand mark usage & lockup contract (R34-107, R34-110)

**Usage (R34-107):** the mark appears in **semantic** positions only — the site
header lockup, the empty/loading/error *brand* moment, and the footer. It does
not decorate every state; a no-results or permission state uses the severity
icon (§7), not the brand mark.

**Lockup contract (R34-110), shipped as CSS in `components-brand.css`:**

| Rule | Value |
|---|---|
| Minimum symbol size | never below `1.25rem` (20px) — the contour field closes up below that |
| Clear space | at least `--space-2xs` (0.5rem) on every side between mark and wordmark/edge |
| Symbol-only | `.c-mark--sm` — transparent chip, `currentColor` glyph, for a compact bar |
| Monochrome | `.c-mark--mono` — no tint, `currentColor` glyph, inset hairline ring; the forced-colour / print / single-ink treatment |

**Owner:** `tools/audit/forced-colors-marks.mjs` (monochrome mark holds its
silhouette in forced-colour); `tools/check-tokens.mjs`.

---

## 7. Empty-state severity (R34-111)

The base `.c-empty` is the neutral "nothing here yet" (primary arrival). A
modifier re-keys the accent **and** the icon chip to the state's meaning, so the
six states do not all read as one brand moment. Colour always ships with the
author's icon (WCAG 1.4.1).

| Modifier | Hue | Meaning |
|---|---|---|
| (base) `.c-empty` | primary | nothing here yet |
| `.c-empty--no-results` | subtle | a filter/query matched nothing |
| `.c-empty--error` | danger | the load failed (error boundary) |
| `.c-empty--offline` | warning | the page is offline |
| `.c-empty--permission` | info | the reader lacks access |
| `.c-empty--complete` | success | the workflow finished |

**Owner:** `tools/audit/contrast-and-aria.mjs` (each chip's text/icon contrast),
this ledger for the dose.

---

## 8. Motion hierarchy & easing (R34-108)

One duration ladder, three tiers, spring only for gestures (decision
`ui.*`, R33). The tokens already exist in `tokens.css`:

| Tier | Token | Use |
|---|---|---|
| Controls | `--dur-fast` (180ms) | hover, press, colour, small lifts |
| Overlays | `--dur-base` (260ms) | dialog, popover, drawer, scrim |
| Layout | `--dur-slow` (420ms) | band reflow, theme cross-fade, large moves |
| Spin / ambient | `--dur-spin`, `--dur-ping`, `--dur-sweep` | indefinite loaders (pausable) |
| Gesture | `--ease-spring` | drag/settle/swipe only — never a state change |

`--ease-standard` is the default; `--ease-out-expo` for entrances; `--ease-exit`
for exits. `prefers-reduced-motion: reduce` collapses every transition to
`0.01ms` (base.css) and the carousel never auto-starts (§9). A control does not
invent a fourth duration.

**Owner:** `tools/check-motion.mjs` (every infinite animation pausable),
`tools/audit/contrast-and-aria.mjs` (reduced-motion), this ledger for the ladder.

---

## 9. Syntax palette (R34-113)

`hljs.css` maps highlight.js classes onto text-safe Contour tokens in both
themes: comments subtle, keywords primary, strings warning, numbers info,
titles/attrs accent, built-ins/properties data, punctuation muted, diff
danger/success. Selection uses `--color-selection` at full strength so a copied
block stays legible on a tinted code surface; the highlighted line is a surface
step, not a glow.

**Owner:** `tools/audit/contrast-and-aria.mjs` (code-surface contrast),
`tools/execute-docs.mjs` (every published snippet is mounted and validated).

---

## 10. Card semantics (R34-51)

A card must not imply an action its DOM does not offer. Shipped as CSS in
`components-cards.css`:

| Model | Class | Affordance |
|---|---|---|
| Static | (base) `.c-card` | readability lift only; no pointer cursor |
| Link | `.c-card--link` | pointer cursor + `:focus-within` ring (whole card is one action) |
| Selectable | `.c-card--selectable` | pointer cursor + inset shape rail on `[aria-selected]`/`.is-selected` (never colour alone; pairs with R34-123) |

**Owner:** `tools/audit/contrast-and-aria.mjs`, the guide card specimens.

---

## Residual (not closed by this ledger)

These Batch 7 rows are **editorial / manual** and remain partial by nature; they
need a designer's eye against the rendered guide, not a gate:

- **R34-26 / R34-65** — per-element visual / per-state Story matrix: coverage
  metadata exists (R33); a full per-state visual baseline is a manual review.
- **R34-106** — guide editorial rhythm: edits the generated guide
  (`check-guide-fresh`, `check-docs`); a focused design pass, not a mechanical
  change.
- **R34-82 / R34-116** — landing feature rhythm: demonstrated as the
  `FeaturesEditorial` story (§11); applying it to the gated
  `templates/landing.html` (scanned by `check-claims`, `release-matrix`) is a
  separate consumer-page change.

---

## 11. Editorial rhythm & the anti-SaaS silhouette (R34-82, R34-101, R34-116)

The reference is a *precision field device*, not a friendly SaaS. The failure
mode is the "component catalogue landing page": repeated rounded cards, repeated
icon tiles, equal-height 3×2 grids, symmetric metric cards, pill labels
everywhere (R34-C27, R34-W36). The lever is **flat hairline bands + asymmetry**,
demonstrated by two stories:

| Lever | Rule | Story |
|---|---|---|
| Flat, not rounded | use `.c-feature` (border-top hairline, no card radius) for feature groups; radius packages a component, it is not the brand | `Contour/Content/LandingHero → FeaturesEditorial` |
| Asymmetry | a 1:2 rhythm — one dominant instrument beside a 2-part column — never 1:1:1:1 | `FeaturesEditorial` |
| One accent | a single Plasma moment per section (the first index, the live waypoint) | `FeaturesEditorial` |
| Real instrument | the dominant specimen is a map/route/field, not a grey rectangle | `LandingHero → SpatialPreview`, `RealWorldDemos → SpatialDashboardDemo` |

**Dose:** at most four strong items per feature section; one dominant instrument;
one Plasma accent. A 3×2 grid of identical cards is a catalogue, not a product.

**Owner:** `tools/audit/contrast-and-aria.mjs`, `release-matrix` (the asymmetric
grid must still reflow at 390/1440), the Storybook a11y gate; this ledger for the
dose.