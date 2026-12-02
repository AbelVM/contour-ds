# Feature detection & fallback matrix (R34-158)

Contour ships **zero runtime dependencies and no build step**, so every feature
it uses must degrade on a browser that lacks it. This is the published matrix a
consumer and an auditor read: each platform feature, how the system detects it,
and what the fallback is. The rule is uniform — **a feature is enhancement-only;
a browser that ignores it still renders correctly and stays usable.**

| Feature | Detection | Fallback (feature absent) |
|---|---|---|
| `<dialog>` modal | `typeof HTMLDialogElement` / `showModal` | `.c-dialog` centred with `margin:auto`; open/close via `is-open` class + `aria-modal`. |
| Popover (`popover`) | `'popover' in HTMLElement.prototype` / `:popover-open` | `.c-popover`/`.c-command` use `.is-open`; `display` set only when open (never unconditionally). |
| `@scope` (PF2) | CSS.supports / stylesheet parse | Base block + modifiers stay flat outside `@scope`; element rules degrade to descendant selectors. |
| CSS nesting (PF1) | browser validity | Source uses only `& .el`, `&.mod`, `&:hover`; minifier flattens to flat selectors for shipped bytes. |
| `light-dark()` | `CSS.supports('color','light-dark(a,b)')` | `src/css/light-dark-fallback.css` (generated) resolves both themes via `[data-theme]`/`color-scheme`. |
| View Transitions | `document.startViewTransition` | Instant state change; no transition (content still updates). |
| Anchor positioning | `CSS.supports('anchor-name','--a')` | `position:absolute` + `inset` (anchored, never static — see AGENTS rule 4). |
| `content-visibility` / `contain` | `CSS.supports('content-visibility','auto')` | Normal layout/paint; long lists still render. |
| `ResizeObserver` | `typeof ResizeObserver` | `onResizeSettled` is a no-op; resize-driven consumers fall back to their own measure. |
| `IntersectionObserver` | `typeof IntersectionObserver` | Lazy `loading="lazy"` loads eagerly; nothing stays hidden. |
| `matchMedia('(prefers-reduced-data)')` | `typeof matchMedia` | `prefersReducedData()` → false (no reduced-data budget). |
| `Intl.Locale.weekInfo` | `new Intl.Locale().weekInfo` | `weekStart()` region table → default Monday. |
| `Intl` number/date | `typeof Intl` | `formatValue` returns the raw value. |
| SVG `<use>` sprite | inline sprite present | Glyph absent; text label carries the meaning (never colour/icon alone). |
| Canvas 2D | `canvas.getContext('2d')` | Glyph/heatmap falls back to a text/table representation. |
| WebGL (map engine) | engine `getCanvas()` + `webglcontextlost` | `contour:error {name:"webgl-context-lost"}`; engine restores itself; viewport/data preserved (R34-160). |
| `AbortSignal.timeout` | `AbortSignal.timeout` | `setTimeout` abort timer (same deadline). |
| `structuredClone` | `typeof structuredClone` | JSON round-trip clone. |
| Forced Colors | `matchMedia('(forced-colors: active)')` | Texture/ridgelines removed, system `CanvasText` outline (see `forced-colors-marks` gate). |

## How this is verified

- `tools/audit/release-matrix.mjs` — 4 widths × LTR/RTL × light/dark × default/forced-colour/coarse-pointer, no horizontal page scroll (R34-72).
- `tools/audit/check-reflow.mjs` — width × theme × JS-off reflow on every shipped page.
- `tools/audit/locale-rtl.mjs`, `tools/audit/forced-colors-marks.mjs` — RTL and forced-colour marks.
- `tools/gen-light-dark.mjs --check` — the `light-dark()` fallback matches `src/css`.

A new feature lands here **with its detection and its fallback**, or it does not
land: an enhancement with no fallback is a page that breaks on the browser it
did not test.

## Native AT interoperability checklist (R34-29)

Automated a11y (axe, the `contrast-and-aria` gate, the Storybook a11y suite)
proves the *markup* is correct; it cannot prove a screen reader *announces* it.
That last mile is manual and is checked per release on the real combinations:

- **NVDA + Firefox/Chrome (Windows)** — every control reachable by Tab, name +
  role + state spoken; `contour:*` state changes announced via the page's live
  region (`#toast-host`), not double-spoken.
- **JAWS + Chrome (Windows)** — landmark and heading navigation; the data table
  fallback of every chart reads row/column headers.
- **VoiceOver + Safari (macOS/iOS)** — the roving-tabindex grid/legend moves one
  item per arrow; a bottom-sheet inspector (R34-94) traps and returns focus.
- **TalkBack + Chrome (Android)** — coarse-pointer targets meet the 24 px floor;
  a chart tap selects the nearest datum and announces it (R34-53).

A failure here is a release blocker even when every automated gate is green.