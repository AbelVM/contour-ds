# Contour DS — deep design-system audit R35 (1.9.2 → next release)

**Date:** 2026-12-03  
**Scope:** `src/css/*`, `src/js/ds.js`, `src/js/wc/*`, `guide/*`, `index.html`, `storybook/*`, `stories/*`, `templates/*`, `tools/*`, `dist/*`, integrations and package exports  
**Trigger:** Final visual/UX/DX audit before the next release, with emphasis on CSS rules, elements, layouts, hover/active/pressed states, clipping, overflow, documentation, Storybook and deliverables  
**Method:** Semantic repository search, exhaustive CSS inventory sampling, source review, guide/Storybook browser inspection, template inspection, responsive/release/browser gates, unit suite, build, validation and package checks  
**Implementation changes in this pass:** None. This file is a finding and implementation-plan artifact only.

---

## 0. Executive summary

Contour has a strong visual and engineering foundation: the system is distinctive, restrained, genuinely spatial, heavily instrumented and more complete than a typical CSS-only design system. The 2026/2026 cartographic identity is coherent, the neutral-first palette is usable, the three-surface ownership boundary is clear, and the repository has unusually strong static, browser, Storybook and packaging contracts.

The R34 work materially hardened the system. R35 does not find a systemic collapse. It finds a smaller set of release-quality issues, with one clear test-suite blocker, several concrete affordance/target defects and a list of stale or weakly measured presentation claims.

### Release posture

**Not reject, not yet release-ready without the P0/P1 ledger.**

The P0 gate is currently red in the unit environment:

- **430 tests pass, but Vitest reports 5 unhandled exceptions.**
- The exceptions come from form-associated components calling `ElementInternals.setFormValue()` where jsdom's partial implementation does not provide it.
- The unit command therefore exits non-zero and cannot be treated as a clean release signal.

There are also confirmed R35 CSS/interaction defects:

- `.c-tabs__close` and `.c-dialog__close` may not receive their intended 44 px coarse-pointer target because the target rules require an unrelated `c-btn--icon` class.
- Carousel `:active` reverses or preserves the centered arrow geometry instead of expressing the press state consistently.
- Static `.c-card` still uses hover/focus-within border and surface changes, which can imply link behavior on a genuinely static card.
- Notification-centre positioning and several absolute overlays remain susceptible to viewport-edge and ancestor-geometry edge cases unless each host supplies additional positioning contracts.
- The Storybook overview and the guide-level published claims use stale component/token counts in at least one Storybook page.
- The stale-css-ledger gate is red because eight ledger entries describe public variants that are now discoverable or were documented, so the ledger is no longer in its intended equilibrium.
- 96 Storybook files are marked a11y error, while 4 are explicitly todo; that is not a release-ready accessibility story even though the separate guide gates pass.

The responsive, sticky, popover, overlay, map, data, hydration and template families passed broad browser-style probes. The system should remain centered, not radically reset.

---

## 1. Method and evidence

### 1.1 Repository evidence

- Reviewed 33 CSS sheets, 16,460 CSS source lines and 2,403 structural rule blocks.
- Reviewed 42 WC implementation fragments and shared core/form/overlay/map infrastructure.
- Cross-checked CSS against `contour.components.json`, generated elements and Storybook catalogues.
- Inspected [`.impeccable.md`](/data/projects/DS/.impeccable.md) and the repository design context.
- Inspected the guide, three headline starter templates and the static Storybook surface.
- Used semantic search to locate overlay, clipping, layout and lifecycle implementation.
- Ran the full node-only doctor sweep, build, HTML validation, JS syntax checks, guide and release probes.
- Ran unit tests, Storybook coverage, starter builds and selected browser/contract audits.

### 1.2 Confidence levels

- **Measured:** reproduced by executable output, browser probe or test.
- **Source-confirmed:** directly implied by source and normal platform behavior.
- **Residual:** plausible edge case that needs physical browser/AT measurement.

---

## 2. Current state

| Metric | Value | Evidence |
|---|---:|---|
| CSS sheets | 33 | `src/css/*.css` |
| CSS source bytes | 530,241 | source count |
| CSS source lines | 16,460 | source count |
| Structural CSS rule blocks | 2,403 | approximate static count |
| CSS classes | 1,402 | `check-dead-css` |
| Component blocks | 258 | build/inventory |
| Design tokens | 322 | stamped project state |
| Web-component files | 42 | `src/js/wc/*.mjs` |
| Defined custom elements | 297 | Storybook coverage report |
| Dedicated element stories | 251 | Storybook coverage report |
| Story files | 100 | Storybook coverage report |
| Stories | 595 | Storybook coverage report |
| Guide sections | 27 | guide build/hydration |
| Responsive measurements | 48 | reflow gate |
| Release-matrix cells | 96/96 | release matrix |
| Unit tests | 430 passed | Vitest |
| Unit unhandled exceptions | 5 | Vitest |

---

## 3. Deep audit findings

## 3.1 P0 — Test and form-association blockers

### R35-001 — `ContourField` calls `setFormValue` without a capability guard

[`forms-field.mjs`](/data/projects/DS/src/js/wc/forms-field.mjs:342) and [`forms-field.mjs`](/data/projects/DS/src/js/wc/forms-field.mjs:192) call `this._internals.setFormValue(input.value)` directly. The shared core already has the correct family-level pattern in [`core.mjs`](/data/projects/DS/src/js/wc/core.mjs:1238): `_internals.setFormValue` is capability-tested before use.

jsdom 31 exposes `attachInternals()` but omits `setFormValue()` and `setValidity()`. The current field implementation throws in jsdom before/around tests that would otherwise pass.

**Priority:** P0  
**Risk:** High  
**Status:** ✅ landed (R35 batch 1)  

### R35-002 — 5 unhandled form-association errors make the unit command exit red

Vitest reported all 430 assertions passing, yet exited non-zero because field constraint tests raised uncaught `TypeError: this._internals.setFormValue is not a function` exceptions.

This is a release-gate integrity bug: a 100% passing assertion summary does not imply a clean runner. It also hides whether further tests fail after a thrown callback.

**Priority:** P0  
**Risk:** High  
**Status:** ✅ landed (R35 batch 1)  

### R35-003 — Capability behavior is inconsistent across form-associated families

Core, field and group implementations use mixed patterns. Some direct calls are guarded in the surrounding method, but [`forms-groups.mjs`](/data/projects/DS/src/js/wc/forms-groups.mjs:313) and several input/form controls call internals directly.

One form family can fail in a partial platform implementation while another degrades cleanly. The form contract should have one capability-safe helper in shared core and every form family should use it.

**Priority:** P0  
**Risk:** High  
**Status:** ✅ landed (R35 batch 1)  

---

## 3.2 P1 — CSS and interaction correctness

### R35-004 — Coarse-pointer target rules miss close controls

[`components-buttons.css`](/data/projects/DS/src/css/components-buttons.css:190) adds 44 px targets for selectors such as `.c-btn--icon.c-dialog__close`. [`components-overlay.css`](/data/projects/DS/src/css/components-overlay.css:54) defines `.c-dialog__close` without a `c-btn--icon` class, and [`components-navigation.css`](/data/projects/DS/src/css/components-navigation.css:94) defines `.c-tabs__close` on a bare button or inline close control.

Thus the compound coarse-pointer selectors do not match the actual close elements. The visible close box can remain 24 px on dialog/tabs despite the target-size requirement.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 3)  

### R35-005 — Carousel arrow pressed feedback does not implement the press language

[`components-misc-widgets.css`](/data/projects/DS/src/css/components-misc-widgets.css:247) defines carousel arrow `:hover` and `:active` with `transform: translateY(-50%)` only. It preserves the vertical centering transform rather than adding the system's `translateY(1px)` active state.

The system-level `:active` contract is otherwise mostly consistent. Carousel arrows are a concrete exception and can feel visually inert or frozen under pointer press.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 3)  

### R35-006 — Static cards still have hover/focus affordance

[`components-cards.css`](/data/projects/DS/src/css/components-cards.css:13) gives every `.c-card` a hover/focus-within surface lift and hairline trace. The source comment explicitly says this lift is static/readability, not action.

The visual result is still a link-like affordance. In a dense page, a static card with a strong hover response can be misread as a clickable card. The affordance must be opt-in on `.c-card--link` or `.c-card--selectable`, or static cards should have no transition/trace.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 3)  

### R35-007 — Tabs declare two competing focus-visible rules

[`components-navigation.css`](/data/projects/DS/src/css/components-navigation.css:51) first sets the tab `:focus-visible` outline to 2 px and a 2 px offset, then later restates `:focus-visible` with 2 px and `-2px` inset offset.

The later rule wins. The earlier rule is dead CSS complexity and makes the intentional focus shape less auditable. Remove the duplicate or split hover/focus from the ring specification.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 3)  

### R35-008 — Notification-center panel has no measured viewport clamping

[`components-misc-widgets.css`](/data/projects/DS/src/css/components-misc-widgets.css:18) anchors a notification panel absolutely below its trigger. It has a fixed `16rem` minimum width and no popover API, max-width, viewport flip or collision fallback.

At 320 px, if the trigger is aligned to the right and the panel reaches beyond the center, it can clip or create horizontal overflow. The class needs the same collision contract as popovers or should use the native popover/anchor positioning system.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 4)

### R35-009 — The hover-card content is inside a component hover zone that is not hoverable in all pointer models

[`components-misc-overlays.css`](/data/projects/DS/src/css/components-misc-overlays.css:60) reveals `.c-hover-card__content` on `.c-hover-card:hover`, but it does not establish a grace bridge. WC 1.4.13 hoverable content can require moving the pointer from trigger to a large preview.

The tooltip family has a grace timer. Hover card should have explicit pointer-enter/pointer-leave grace, a keyboard/touch open contract and dismissal parity. R34 documented a touch/click contract, but CSS alone must not imply an open preview.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-010 — Context menu can be clipped by author ancestors

[`components-misc-overlays.css`](/data/projects/DS/src/css/components-misc-overlays.css:1) declares context-menu sizing and anchor behavior, while many dashboard shells/panels use `overflow: hidden`, `clip` or `contain`. A context menu that is not top-layer can be cut off by a data panel or shell.

Native popover top-layer behavior should be the default for floating menus. Verify every author-created context menu uses `[popover]` or a real top-layer host.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-011 — Dialog host is fixed but not internally scannable under short viewports

[`components-overlay.css`](/data/projects/DS/src/css/components-overlay.css:4) has `max-block-size: calc(100dvh - 3rem)` but does not define a constrained scroll region in the dialog body. The whole dialog can overflow internally if the head/foot grow.

The host should create a stable head/foot and make only the body scroll, especially for 320 px height, text zoom and localized labels.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 4)

### R35-012 — Command palette's overflow hidden can clip focus and resize shadows

[`components-shell.css`](/data/projects/DS/src/css/components-shell.css:78) sets `overflow: hidden` on `.c-command`. This protects the radius, but focus rings on the input field and first/last item can be clipped at internal edges.

The input has offset, and the list has padding, but the focus ring should be tested with long labels and 200% zoom. Treat overflow on the shell as a containment choice, not as a blind clip.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 4)

### R35-013 — Side-sheet movement combines `transform` and logical `translate`

[`components-misc-widgets.css`](/data/projects/DS/src/css/components-misc-widgets.css:100) sets both `transform` and `translate` on `.c-side-sheet`. The sheet uses transform for open/closed motion and `--sheet-swipe-x` as translate.

The two independent transforms combine and can make gesture/swipe and open/close restore disagree. The correct model is one canonical position property per axis or an explicit animation invariant.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-014 — Carousel track overflow is necessary, but controls can be less legible in RTL

The track in [`components-misc-widgets.css`](/data/projects/DS/src/css/components-misc-widgets.css:220) is `overflow: hidden`. Arrow placement and RTL behavior are controlled by separate properties and scale transforms.

The 96-cell release matrix passes reflow, but it does not prove every carousel control remains ordered and operable with 200% text or RTL. A carousel should expose labeled, separate previous/next directions rather than relying on icon-only visual rotation.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-015 — Docs navigation has desktop/mobile popover branch duplication

[`patterns.css`](/data/projects/DS/src/css/patterns.css:220) uses `[popover]:popover-open` for mobile drawer behavior and a desktop ordinary-column override. The switch at 56 rem is strong, but the open state can persist as a popover attribute from before resize.

Desktop mode converts a closed popover to `display: block` and hides chrome; mobile mode needs to restore top-layer. The hydration/resize contract is passed under present HTML, but resize from open mobile to desktop and back deserves one explicit lifecycle test.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-016 — The `u-clamp-*` utilities use line-clamp plus overflow clip

[`utilities.css`](/data/projects/DS/src/css/utilities.css:57) is a line-clamp utility. `overflow: clip` and `-webkit-line-clamp` are a compatibility pair. The utility is visually useful but silently removes content in ways that hurt keyboard or screen-reader users if used on interactive labels.

It is valid for ornamental excerpt text, not for navigation, control labels, table cells or status messages. The docs should label this boundary.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-017 — Badge and chip clipping is intentionally text-focused but may hide state

[`components-buttons.css`](/data/projects/DS/src/css/components-buttons.css:303) contains badges and chips that wrap or truncate differently. Several data/status variants carry state by text and shape, but long status labels can be ellipsized or wrapped inconsistently.

Status text should remain fully readable where it identifies a dashboard state. Truncate only a label value, not the state itself.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-018 — Cards use `content-visibility` and a 200 px intrinsic size

[`components-cards.css`](/data/projects/DS/src/css/components-cards.css:4) gives cards `content-visibility: auto` and `contain-intrinsic-size: auto 200px`. The card is a repeated dashboard/document specimen, so off-screen skip is useful.

However, intrinsic size is not measured actual size and can introduce anchor/scroll detours for highly variable card heights. The system has no explicit card-height contract. Use it only for known-height feed/card grids or replace it with measured intrinsic-height patterns.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7 sweep)

### R35-019 — Panel `content-visibility` has a fixed two-axis intrinsic size

[`components-data-dashboard.css`](/data/projects/DS/src/css/components-data-dashboard.css:289) has `contain-intrinsic-size: 300px 200px`. It is also a source comment with a chart fixed-viewBox justification.

The first value is inline size, the second block size under the syntax. It is more defensible for a fixed viewport but still can distort a variable panel. Keep it as a dashboard-only enhancement; do not promote it as a universal panel pattern.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 7 sweep)

### R35-020 — Map slot clipping is controlled at several nested levels

[`components-data-maps.css`](/data/projects/DS/src/css/components-data-maps.css:22), [`map-chrome.css`](/data/projects/DS/src/css/map-chrome.css:11) and the template sheets use nested overflow boundaries. This is appropriate for a canvas, but absolute map chrome and vendor popups can be clipped if the host is also `overflow: hidden`.

The map seam should own canvas clipping; top-level controls/popups should live in an explicitly non-clipping sibling or top-layer. The current map contract passes with the stub engine, but CSS paint geometry should be measured with real MapLibre controls and popups.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7 sweep)

### R35-021 — Data-table sticky geometry can collide with focus rings

[`components-data-tables.css`](/data/projects/DS/src/css/components-data-tables.css:289) clips table content and sticky header/surface geometry. The table wrapper is present and reflow gate enforces no bare table, but focus outlines on the sticky cells/controls can touch or be covered by the sticky surface.

The 390 px reflow gate is good but not a focus-ring baseline. Add horizontal/vertical sticky focus probes for dense tables.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7 sweep)

### R35-022 — Axis-label ellipsis can remove data meaning

[`components-data-charts.css`](/data/projects/DS/src/css/components-data-charts.css:735) truncates axis labels at 6 rem. A chart label can be a location, categorical series or coordinate. Ellipsis is not a substitute for the full value.

Preserve full names in an accessible description/table/tooltip and avoid `text-overflow: ellipsis` on mandatory unit labels.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7 sweep)

### R35-023 — Tab strip horizontal scrolling hides overflow affordance

[`components-navigation.css`](/data/projects/DS/src/css/components-navigation.css:9) hides the tab strip's scrollbar and enables scroll snapping. There is no visible edge, fade or count beyond the boundary.

The strip remains usable, but users may not know more tabs exist. A left/right affordance or partial next-tab preview is preferable on 390 px.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-024 — Some component roots do not expose a target size or shape contract

The CSS is largely excellent on 24 px and 44 px target ownership, but some bare links, remove buttons and generated mini-controls remain owner-dependent. Blanket sizing was reduced in R34, but this can create isolated 16–20 px targets in generated toolbars.

The `touch-targets` audit passes selected 44 px targets, but Storybook should enumerate every icon-only control by name and size.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-025 — Shadow and light twins need visual parity beyond dialog parity

`shadow-content-model`, `wc-contract` and parity stories cover structural behavior. Most light/shadow visual parity remains dependent on Storybook and adopted stylesheets.

Confirm all shadows inherit theme, density, forced-colors, state and focus rules with no leaked host-styled control shell.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7 sweep)

---

## 3.3 P1/P2 — Layout and responsive issues

### R35-026 — The landing template header is not a complete narrow-screen navigation system

[`landing.html`](/data/projects/DS/templates/landing.html:32) includes desktop nav and actions but no explicit mobile menu/palette. At 390 px the brand, nav and Get started action can crowd the header.

The reflow gate passed but did not evaluate the demo's actual visual hierarchy, nav priority or 200% text. It needs a collapsed nav or a one-row icon-only menu with a real label.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 5)

### R35-027 — Dashboard toolbar is dense and likely to wrap unpredictably

[`dashboard.html`](/data/projects/DS/templates/dashboard.html:64) combines filters, segmented controls, freshness, density, refresh and export controls in one toolbar. `c-dash-toolbar` has wrapping likely designed for this, but at 390 px order and action ownership should be explicit.

The current layout can prioritize low-value metadata over primary actions. It needs ordered primary/overflow groups rather than every control sharing a flat toolbar.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 5)

### R35-028 — Map template split is only 1fr + 38% and can starve controls

[`map.html`](/data/projects/DS/templates/map.html:18) uses `clamp(10rem, 38%, 22.5rem)` for the map panel. At 320 px the map loses most of the viewport and the panel can become the only actionable surface.

Below 56 rem, the template should switch to an overlay drawer or stacked map/panel mode. The CSS grid should not rely on shrinking a map canvas to the panel's minimum.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 5)

### R35-029 — Fixed `100vh` should be `100svh/dvh` for mobile browser chrome

[`map.html`](/data/projects/DS/templates/map.html:18) uses `block-size: 100vh`. A mobile browser can hide or expose toolbar chrome; the content can end below or behind the dynamic viewport.

Use `100dvh` with `100svh` or `100vh` fallback order. The repository already uses `svh/dvh` in components; the template should match.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 5)

### R35-030 — Landing template has a visual layer that is too dependent on inline guide-like spacing

Several specimen and starter elements use inline display/position styles and utility classes. The landing template is a real adoption artifact and should demonstrate consumer patterns, not generated-guide composition shortcuts.

Audit the starter for inline styles that should become recipe classes. Keep only host-engine/runtime values as inline custom properties.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 7 sweep)

---

## 3.4 P1 — Documentation and Storybook

### R35-031 — Storybook overview has stale count claims

The current Storybook overview rendered in-browser says 300 design tokens and 219 components, while the current project publishes 322 tokens and 258 component blocks.

The repository has a stamp/claims system, but the static Storybook docs artifact still has stale text. This is a visible adoption contradiction and must be rebuilt, stamped and checked.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 2)  

### R35-032 — 96 Storybook files are marked a11y error

The coverage report lists `a11y status (files): {"error":96,"todo":4,"off":0,"unset":0}`. This is not the same as a measured set of individual violations, but it is an explicit release signal that Storybook a11y review is not clean across 96 files.

The report needs an a11y exception ledger by file and violation. Four todo files are catalog stubs/live map/promoted/registered, but 96 error files require a prioritized remediating pass.

**Priority:** P1  
**Risk:** High  
**Status:** ⬜ open (restamped by R36-004: the batch-8 stamp overstated completion — coverage still reads 96 error / 4 todo; carried to R36-019)

### R35-033 — Visual baseline coverage is only 37/250 elements

Storybook has 595 stories and 264 baseline PNGs, but the full-coverage metric is 37/250 elements. Storybook visual coverage is concentrated in foundational controls and focused stories, not every catalogued component.

Do not publish "complete visual coverage" based on story and interaction counts. Add a component-baseline ledger with 250 elements and explicit matrix coverage.

**Priority:** P1  
**Risk:** Medium  
**Status:** 🟡 partial (restamped by R36-004: the batch-7 stamp overstated completion — baselines still cover 37/250 elements; carried to R36-020)

### R35-034 — Guide claims are strong but count claims depend on stamp tooling

The guide, package metadata and docs correctly use a stamp model in many places. One stale count still reached the static Storybook docs. This indicates stamp coverage is not a chain across every generated artifact.

Every count in every delivered prose surface should be derived from inventory or ledgered as intentionally qualitative.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 2)  

### R35-035 — Guide example suite is dense but the 507 snippet inventory may exceed reader comprehension

The guide is very complete: 507 snippets, 27 sections and 319 WC instances. This is a strength, but the visual hierarchy can become catalog-like.

The landing and dashboard concepts are visually identifiable, but many data/control specimens appear as one-grid-per-section inventory. The next polish pass should preserve unique topography while using less repeated "icon heading + card grid" framing.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 7 sweep)

### R35-036 — Storybook static output produces very large chunks

The Storybook build reports a 1.075 MB `map-canvas.stories` chunk and a 823 KB runtime-adjacent WC bundle. This is a workshop/build artifact, not the zero-runtime consumer package, but it is 1.1 MB map-canvas and 0.66 MB axe output.

It is not necessarily a consumer defect, but it makes local launch and CI slower and weakens Storybook as a fast DX surface.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-037 — Guide and Storybook counts conflict in the local browser snapshot

The guide carries current stamped values, while Storybook overview carries 219/300. The static Storybook docs and guide are not one evidence chain. A contributor can change inventory and not notice Storybook docs.

Add `check-storybook-counts` or fold count derivation into `check-storybook-stale` and `build:storybook`.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 2)  

---

## 3.5 P1/P2 — Build and deliverables

### R35-038 — `check-dead-css` is red

The node doctor sweep reports 8 stale dynamic-ledger entries:

- `.c-card--selectable`
- `.c-empty--no-results`
- `.c-empty--error`
- `.c-empty--offline`
- `.c-empty--permission`
- `.c-empty--complete`
- `.c-mark--sm`
- `.c-mark--mono`

The report says no current CSS candidate lacks a ledger entry; the remaining problem is stale ledger entries. Remove entries that are now discoverable by guide/code consumers or replace the ledger mechanism with an explicit public-author-modifier list.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 1)  

### R35-039 — Build pipeline rewrote guide fragments/artifact in this pass

`npm run build` regenerated guide fragments and `index.html`, and changed guide/API files plus Storybook docs metadata. The guide freshness and HTML validation then passed.

This pass cannot distinguish intended generator drift from pre-existing dirty work. The repository must have a clean two-run build rule: run build once, inspect, run build again, ensure no generated diff; this is the fixed-point contract that AGENTS.md already calls for.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 1)  

### R35-040 — Full build size is acceptable, but surface bundles are repeated

The build reports:

- `contour.min.css`: 313.6 kB
- single CSS: 652.4 kB
- core WC monolith: 846.8 kB
- four surface CSS bundles sum to 952.3 kB

Each surface carries core. This is explicit and auditable, but a consumer loading all surfaces may ship 952 kB CSS. The project should publish cold-load and mixed-family budgets, not only individual bundle budgets.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7 sweep)

### R35-041 — Package clean-install and starter tests pass

Tarball resolution and local/npm starter builds pass:

- 7 starter checks pass
- local and npm Vite builds pass
- local and npm Astro builds pass
- export wildcard resolution is enforced

This is strong packaging evidence and should remain a release gate.

**Priority:** P1  
**Risk:** Low  
**Status:** ✅ landed and measured this pass

### R35-042 — Reflow contract passes strongly

The reflow probe passes 48 measurements across 6 pages, 2 themes, 4 widths and JS-on/off variants. The sticky probe passes 180 instances across 6 pages.

This is excellent evidence for horizontal overflow and scroll, but it does not prove visual hierarchy, focus ring clipping or meaningful wrapping.

**Priority:** P1  
**Risk:** Low  
**Status:** ✅ landed and measured this pass

### R35-043 — Popover, overlay and state stress pass

Measured checks include:

- popover: 4/4 width/theme pairs, Escape focus restoration
- nested overlays: 10 overlays × 20 cycles, flat DOM/listeners
- data stress: virtual table 30 cycles; tree and select render
- map contract: attach/detach/viewport/antimeridian/stub adapter
- overlay press feedback: 7 controls

These remain strong R35 release evidence.

**Priority:** P1  
**Risk:** Low  
**Status:** ✅ landed and measured this pass

### R35-044 — Guide hydration passes strongly

Guide hydration proves:

- 27 sections render JS-off
- 27 fragments hydrate
- 44 units hydrate
- full scroll reaches every instance
- deep-link arrives hydrated
- no pending registry definitions

This is a polished documentation architecture and should remain mandatory.

**Priority:** P1  
**Risk:** Low  
**Status:** ✅ landed and measured this pass

### R35-045 — HTML, JS syntax and package build pass

The guide and templates pass `html-validate`, both guide and system JS files pass syntax checks, and `npm run build` completes successfully.

This is clean evidence but does not supersede the red unit/dead-CSS gates.

**Priority:** P1  
**Risk:** Low  
**Status:** ✅ landed and measured this pass

---

## 3.6 P2 — Identity and visual polish

### R35-046 — The signature is distinctive but underused in actual app surfaces

Contour lines, ridgelines and waypoint marks are excellent identity. The shipped app surfaces use data, charts and map tools more than the motif, so the system avoids decorative AI-slop.

The next release should:

- use the contour mark to explain measured quantities only;
- keep heat ramps separate from isolines;
- avoid turning every card, hero and metric into a contour field;
- retain the restrained instrument-like type and neutral surfaces.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-047 — The landing template risks generic SaaS framing

The landing template is credible and technically specific, but it still relies on familiar hero, install card, metric strip and feature grid patterns.

Add a more singular routing-cost or spatial-explanation hero, a live route provenance diagram and a before/after GIS workflow. Keep the contour field as a supporting texture rather than a repeated decoration.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-048 — Density switching is coherent but may be too powerful

The system correctly has a density custom property and dashboard toggle. One toggle can change an entire workspace. This is excellent DX.

The risk is hidden space and target coupling: compact mode must never drop WCAG target minimums. Current coarse-pointer and 24 px floor rules are good, but 200% text plus compact density needs a dedicated visual baseline.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-049 — 85/15 neutral and data palette is strong

The neutral-first palette and separated tidal/plasma roles are a genuine differentiator. There is no obvious AI-gradient or monochrome-neon drift.

Preserve the 85% neutral rule in future components and do not let success, accent and live state share the same visual priority.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed and measured this pass

### R35-050 — 200% text and 390 px are strong, but not final visual sign-off

Release-matrix 96/96 and reflow 48/48 prove geometry under the test axes. They do not catch clipped labels, ambiguous controls, awkward wrapping or active-state geometry.

Final sign-off needs human screenshots at 320, 390, 768 and 1440 px in light/dark/forced-colour/coarse/RTL profiles.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-051 — The landing comparison table has real 390 px viewport overflow

A live Chromium probe at 390 px found `.c-compare` 379.5 px wide inside a 380 px document and its right edge at 400.5 px. The Enterprise column therefore extends roughly 20 px beyond the 390 px browser viewport, even though the automated reflow gate previously reported no document-level horizontal page scroll at the same broad width profile.

This is beyond the static table-contract issue: the landing template is a real consumer deliverable and [`.c-compare`](/data/projects/DS/src/css/components-landing.css:5) gives native table columns no responsive strategy.

The fix is template/source discipline, not `overflow-x: hidden`:

- at narrow widths, keep Feature plus selected plan in a deliberate comparison view;
- horizontally scroll a complete table inside a labelled wrapper;
- or convert to responsive cards/rows.

**Priority:** P0  
**Risk:** High  
**Status:** ✅ landed (R35 batch 6)

### R35-052 — Documentation code at 390 px is intentionally scrollable but has no keyboard affordance cue

A live 390 px documentation-template probe found the code region substantially wider than the article. The overflow is contained inside `.c-code pre`, so it does not widen the document, but a pointer/keyboard user has no local cue that the code is horizontally scrollable beyond the generic code block.

The code block is a real two-dimensional reading surface; a `tabindex="0"` scroll region and a visible edge or horizontal scroll hint are preferable to a purely clipped-to-the-right line.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6)

### R35-053 — The documentation template has no mobile navigation surface

At 390 px, the live documentation probe found `.c-docs-shell__nav` at `0×0`. The article occupies the full 340 px content column, and no navigation trigger is exposed in the page snapshot.

The desktop docs nav is hidden by the media contract, but the template does not expose an equivalent popover/drawer trigger. This is more than a visual gap: it removes section navigation from the mobile docs experience.

**Priority:** P0  
**Risk:** High  
**Status:** ✅ landed (R35 batch 5)

### R35-054 — The 320 px map template splits a 320 px viewport into two 160 px tracks

A live 320×568 map-template probe found the map shell exactly 320×568, but `.map-shell` splits the first track and `.map-panel` equally: map 160 px, panel 160 px.

The panel is a 160 px column at 320 px and produced concrete clipping/overflow:

- layer opacity sliders extend to 335 px;
- coordinate readout extends to 480 px;
- a real 24 px/44 px control family has no usable width;
- the map canvas is reduced to 160 px, likely eliminating useful map interaction.

This is a real starter defect beyond the map-component contract. It must become a drawer/stacked/sheet layout under 40 rem or 56 rem, not a fixed two-column split.

**Priority:** P0  
**Risk:** High  
**Status:** ✅ landed (R35 batch 5)

### R35-055 — The map template uses `100vh` and not the dynamic viewport

The map template remains [`100vh`](/data/projects/DS/templates/map.html:18) while the rest of the system increasingly uses `100svh`/`100dvh`.

On iOS/Android dynamic browser chrome, `100vh` can leave the map/panel behind the toolbar or be too tall after viewport chrome changes. Use `100dvh` with a `100svh`/`100vh` fallback and test orientation changes.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 5)

### R35-056 — The dashboard toolbar wraps but has no narrow-screen priority model

A live 390 px dashboard probe found the toolbar height 216.8 px and filter bar 114 px, with no element-level horizontal overflow. The layout does not establish which data is primary:

- EPSG/zoom/tiles;
- time range;
- freshness;
- live/pause;
- density;
- refresh/export.

All controls compete in the same wrap group, so an operator gets a tall, flat toolbar before the KPIs. At 320 px this should become primary title/time-range/refresh and move density/live/metadata to overflow or a settings/density drawer.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 5)

### R35-057 — Map panel controls have minimum widths that are incompatible with 160 px columns

The 320 px map probe found `range` controls and coordinate values escaping their 160 px panel. The source also uses precision ladder widths based on coordinate characters. At 160 px, the readout's 24-character precision width may intentionally be too wide.

Readout precision should respond to container width, not only decimal precision. Coordinate labels can wrap or format to `DD.DD`/DMS at small containers; a full precision value remains available on expand or copy.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 5)

### R35-058 — The landing template's mobile header omits section navigation

The live landing-page probe at 390 px showed only the brand, theme toggle and Get started action. The desktop nav disappears, but no mobile menu is in the header. Desktop Section links do not survive as a compact menu.

At 390 px this is a navigation dead end if the user wants Features/Pricing/FAQ. Add a native popover/`details` menu or reduce the header to icon-only menu plus primary CTA.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 5)

### R35-059 — The landing template comparison may need an entire mobile layout, not a wrapper

The live table failure is independent of `.c-table-wrap`: it is a native `.c-compare` matrix. Merely wrapping it gives users a horizontal scroll, but on a marketing page it hides plan differences outside the first viewport and makes the most important columns easy to miss.

Prefer a mobile plan-card + row list or a horizontally snap-paged plan matrix with explicit plan tabs. A plain 4-column table is not enough for a polished landing experience.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-060 — Landing calls to action are inert placeholders

A live browser probe found all primary landing actions as `button[type="button"]` elements with no `onclick`, `form`, link target or registered handler:

- Get started
- Read the docs
- See it running
- Start free
- Start 30-day trial
- Talk to us
- Download

The template README explicitly says every number/name/quotation is placeholder content, but the README does not say that CTA actions should be inert. A starter that presents seven actionable paths and delivers no action is not adoption-ready.

Use real links for navigation/download paths, and use real buttons/dialogs only where an application action exists. If placeholder navigation is intentional, visibly mark the action as example-only and document the expected route.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 5)

### R35-061 — Compact density can reduce a coordinate copy control below 24 px

Source inspection of [`.c-coordinate__copy`](/data/projects/DS/src/css/components-data-maps.css:179) found `inline-size: 1.5rem * density` and `block-size: 1.5rem * density`. At compact density 0.72, this becomes 17.28 px.

The system has a 24 px minimum target for compact controls elsewhere, but this map control bypasses that contract. It is an especially likely failure because coordinate copy is small and easy to miss.

Use `min-inline-size: max(24px, ...)`, `min-block-size: max(24px, ...)`, and a 44 px coarse-pointer hit band.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 3)  

### R35-062 — Comparison divider alignment retains a physical X transform

[`.c-comparison__divider`](/data/projects/DS/src/css/components-data-maps.css:465) is placed with logical `inset-inline-start`, then centered with `transform: translateX(-50%)`.

This is mixed axis semantics:

- RTL `inset-inline-start` lands on the physical right;
- `translateX(-50%)` always moves physically left.

The divider/handle can be off by half its own width in RTL. Use logical centering or an RTL-aware transform.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 6)

### R35-063 — Pinned-table separators use a physical shadow direction

The pinned table cell in [components-data-tables.css](/data/projects/DS/src/css/components-data-tables.css:162) is sticky at logical `inset-inline-start`, but the separator is `box-shadow: 1px 0 0`.

In RTL the sticky column is physically right, so a positive-right shadow is on the wrong side of the pinned state. Add an RTL logical separator or mirror the shadow under `:dir(rtl)`.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6)

### R35-064 — Dialog cap is not a complete body-scroll contract

[`c-dialog`](/data/projects/DS/src/css/components-overlay.css:5) has a max-height and viewport width, but no overflow or independent body region. Long title, body, form or action content can push the whole dialog or make actions unreachable.

The source comment says `.c-dialog__body` and `.c-dialog__foot`; the CSS must enforce a scroll invariant:

- head stays available;
- body is the scroll region;
- foot remains reachable;
- short viewport sets a bounded dialog.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 4)

### R35-065 — Header breakpoint is not paired with a mobile navigation control in every template

The header CSS at [`components-brand.css`](/data/projects/DS/src/css/components-brand.css:180) hides `.c-header__nav` below 60 rem and exposes `.is-open`, but not every template has a toggle, and landing/documentation templates do not include a header-nav menu.

This is a reusable pattern with incomplete adoption: hiding desktop navigation is not a complete responsive navigation contract. Provide a standard `c-header__toggle` structure and menu state in all nav-bearing templates.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 5)

### R35-066 — A 320 px dashboard coordinate readout escapes a 236 px map

Live 320 px dashboard evidence found a coordinate readout at x=182 and width 187.187, right edge 369.187, outside both a 236 px map and the 320 px viewport.

The dashboard is reflowed but the map coordinate surface is not container-aware. Full precision, labels and units need a responsive compact format.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 5)

### R35-067 — The landing and documentation templates do not currently serve their fonts in the browser server

Live browser probing found that the documentation template's five font requests returned 404/transfer size 300; `document.fonts.check()` reported loaded for the fallback but error for Contour faces.

The font files exist under `dist/fonts/`, and [fonts.css](/data/projects/DS/src/css/fonts.css:5) resolves relative to the stylesheet. The browser issue is the template preload: templates point at `../dist/fonts/...` from `/templates/`, which is correct when loaded from `/templates/`.

The Python server used `/data/projects/DS` as root and `/templates/landing.html` resolved `../dist/fonts/` to `/dist/fonts/`, but in a second pass it still returned 404 while [dist/fonts](/data/projects/DS/dist/fonts/) is present. This needs a clean static-server resolution check rather than assuming a source/build inconsistency.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7)

### R35-068 — Print mode can hide all data tables and overlays but does not prove print pagination

[`base.css`](/data/projects/DS/src/base.css:477) strips interactive chrome and uses static table headers, but it does not define table row/page-break controls or print-safe map/chart raster behavior.

The system publishes print claims but has no browser print preview gate. Long tables, charts, sticky surfaces and split panes can split awkwardly or print blank.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7)

### R35-069 — Reduced-transparency mode is globally elegant but broad

[`utilities.css`](/data/projects/DS/src/css/utilities.css:675) removes every `backdrop-filter` and every `::backdrop` filter. It is robust and avoids a named-surface drift, but broad wildcard cascading can remove vendor-supported visual effects from unknown third-party surfaces.

The behavior is defensible for OS preference, but third-party map/overlay isolation should be tested: a user asking for reduced transparency should not receive an opaque vendor control with no border/contrast.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7)

### R35-070 — Reduced-data implementation is split across CSS and JS

CSS removes shadows and animation in reduced-data mode, and web-component state machinery defines runtime reduced-data factors. This is a good separation, but the guide/package should state exactly which images, tiles, charts or remote data stop loading.

The current contract is mostly presentation reduction, not a complete network/data policy. A consumer can continue downloading 3D tiles or streaming while believing `prefers-reduced-data` is honored.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 7)

### R35-071 — Documentation targets do not consistently meet the stronger 44 px control policy

The live 390 px documentation template measured:

- scheme toggle: 40×40 px;
- package-manager tabs: 26 px high;
- install copy: 32×32 px;
- code copy: 76×34 px;
- heading anchor links: 13×29 px.

All of these pass the repository's 24 px AA gate, but the project documents a 44 px pressed-control model and the component inventory reports 161 guide controls below 44 px. A 44 px target is advisory under WCAG 2.5.8 spacing, but the Contour affordance policy says "nothing hides its hit area."

Add explicit larger hit bands or spacing for interactive mini-controls. Do not rely on only a 24 px floor in dense docs/dashboards.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 8)

### R35-072 — Breadcrumb and anchor targets are easy to miss on mobile

The live documentation breadcrumb links are 21 px high, and heading anchors are 13 px wide × 29 px high. In a 390 px template these are real inline or pseudo-inline targets rather than large controls.

Inline text exceptions may be valid under WCAG 2.5.8, but heading anchors should own a deliberate 24–44 px hit target instead of appearing as a tiny `#`.

Wrap heading-copy affordance in a stable-sized anchor control or show it only with pointer/keyboard intent.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7)

### R35-073 — Text-link arrow motion is physical-X only

[`.c-link:hover svg`](/data/projects/DS/src/css/components-buttons.css:285) moves `translateX(3px)`.

In RTL, a link arrow should move toward the logical start/end according to document direction. A physical rightward motion can visually contradict an RTL link label.

Use `translateInline` only where supported, or switch to `translateX` sign changes under `:dir(rtl)`.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7)

### R35-074 — Side-sheet motion combines physical transform and logical swipe state

The side sheet in [`components-misc-widgets.css`](/data/projects/DS/src/css/components-misc-widgets.css:100) combines `transform: translateX(...)` and `translate: var(--sheet-swipe-x, 0) 0`.

The sheet also has separate RTL overrides. The intended result may be correct, but it is easy for swipe-to-close and open/close animation to compose in opposite directions or double-apply state during gesture cancellation.

Define one open/close position property and one gesture property. Do not use two independent translation mechanisms for the same sheet.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 7)

### R35-075 — Sortable reveal gestures retain physical X semantics

[`.c-sortable-list__item.is-open .c-sortable-list__front`](/data/projects/DS/src/css/components-misc-widgets.css:174) uses `calc(-1 * var(--reveal-w, 5rem))`.

Action reveal direction should follow inline start/end and should be mirrored in RTL. A physical negative X reveal may expose actions on the wrong side for RTL controls.

Add direction-aware reveal variables or logical positioning and test RTL swipe cancel/reveal.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 7)

### R35-076 — Carousel avoids hover centering jump but removes the active press model

[components-misc-widgets.css](/data/projects/DS/src/css/components-misc-widgets.css:245) intentionally overrides hover/active to preserve vertical centering.

It avoids a known hover bug, but active has no movement at all for carousel arrows. The rest of the system uses a 1 px down press. Carousel arrows are not visually or mechanically consistent.

Preserve centering by composing vertical centering with an active offset, for example `transform: translateY(calc(-50% + 1px))`.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 3)  

### R35-077 — Component inventory reports four template-only blocks

`component-inventory.mjs` reports 257 CSS blocks and four template-only blocks:

- `c-data-quality`
- `c-offline`
- `c-selection-group`
- `c-small-multiples`

They have no guide specimen. They are used in the dashboard template, but absent from the guide, so a consumer cannot discover or copy their contracts from the guide.

The project has a strict ownership/specimen rule. Either document these blocks in guide/data/dashboard sections or change template implementation to existing documented blocks.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7)

### R35-078 — Dashboard template uses custom elements whose guide parity is not complete

The dashboard template mounts `contour-offline`, `contour-data-quality`, `contour-selection-group` and `contour-small-multiples` without dedicated guide specimens.

The Storybook has catalog stories and the dashboard composition may work, but the dashboard template is the only end-to-end documentation for these contracts.

Promote each to a guide/data section or a clearly labeled dashboard composition example with API, event and state documentation.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7)

### R35-079 — The `contrast-cross-browser` audit path is stale or missing

The repository's audit script list and prior release claims mention cross-browser contrast infrastructure, but `tools/audit/contrast-cross-browser.mjs` is absent in this checkout.

Do not describe cross-browser contrast as measured. Point the CI lane at an existing executable audit or add the missing script.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 2 — false positive: audit ships as `tools/audit/contrast-and-aria-cross-browser.mjs`, wired into doctor as `contrast-cross-browser`)  

### R35-080 — CSS layer order has no direct consumer-level conflict check across installed third-party CSS

`check-css.mjs` passes with 0 cross-sheet collisions in Contour's own CSS. It does not test Contour placed after vendor CSS or third-party UI classes with the same specificity.

MapLibre is handled with a deliberately unlayered map-chrome file, but framework/starter consumers can load Tailwind, Bootstrap or app CSS after Contour. The package needs a documented loading order and collision fixture for last-loaded app CSS.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7)

### R35-081 — Code-tab focus and active affordances have no inner reserve in an overflow-hidden root

The documentation template puts `.c-code-tabs` inside `overflow: hidden` and tabs inside it. The tab has a `:focus-visible` outline with a positive offset in navigation, but the code-tabs list itself has only `3xs/2xs` padding and the shell has no dedicated ring reserve.

Live geometry showed a `.c-code-tabs__tab` with a focus/hover border state inside `.c-code-tabs[overflow=hidden]`. An outline extending beyond the tab can be cut at the top or side edge.

Reserve the ring inside the list or switch code-tab focus to `outline-offset: -2px`. Do not rely on the shell's outer border as ring clearance.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 4)

### R35-082 — Chart edge marks can lose hover rings inside clipped chart roots

[`c-chart__bar/point/band`](/data/projects/DS/src/css/components-data-charts.css:428) add a 2 px ring plus 1 px outline offset on hover. Several chart roots use `overflow: hidden`, including heatmap, contour plot, streaming chart and stacked bar.

When a mark is against the chart edge, the ring can be cut before the hover state becomes legible. The color/filter change is enough for the mark, but not enough for the ring.

Add edge-safe padding/inset for mark plots or draw rings as inner strokes for edge marks. Reserve at least the 3 px ring + offset envelope.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 7)

### R35-083 — Range thumb scaling has no reserved collision envelope

The range thumb in [`components-forms.css`](/data/projects/DS/src/css/components-forms.css:302) scales from 1 to 1.12 on hover. The thumb may touch or cross the range rail edge with no reserved x/y space.

A 12% scale is especially visible at compact density and on short forms beside a clipped panel. Reserve 12% in the range control block or scale a separate visual pseudo-element instead of the native thumb.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7)

### R35-084 — Button and copy-control -1 px hover movement can cross clipped edges

Buttons and copy controls use `transform: translateY(-1px)` on hover. Copy controls are inside `.c-code`, and code heads are inside `.c-code[overflow=hidden]`.

The live measured copy control moved from y=791.656 to y=790.657, while its code root started at y=781.859. The code head reserved roughly 10 px, so the result was not currently clipped, but this is unsafe for short-density variants or a copy control placed in another overflow-hidden shell.

Reserve 1 px vertical and 1 px horizontal clearance for every translated control, or limit lift to controls with a known safe root.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 7)

### R35-085 — FAB hover/active movement can collide with viewport or panel edges

The FAB in [`components-misc-inputs.css`](/data/projects/DS/src/css/components-misc-inputs.css:242) translates -1 px on hover and +1 px on active. It has a shadow, but no body/panel reserve.

At a viewport edge or inside a 44 px overflow-hidden toolbar, hover/active geometry can overlap an owner boundary. Keep the FAB in an anchor cell that reserves 2–4 px for elevation/press movement.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 6 sweep)

### R35-086 — Split-view coarse-pointer hit pseudo-element is clipped

`.c-split-view[overflow:hidden]` encloses `.c-split-view__divider::before` whose coarse-pointer hit expansion uses `inset: -10px`. The parent itself is `overflow:hidden`.

The 44 px target is intended to extend outside the 24 px divider, but half or all of that expansion can be clipped by the split-view root. Move hit expansion inward or use transparent min-inline-size/padding on the divider rather than an out-of-bounds pseudo-element.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 4)

### R35-087 — Carousel arrow hover and active states reserve no press movement

The carousel deliberately overrides both hover and active transforms to `translateY(-50%)`, because the base `.c-btn:hover` would override centering.

This prevents jumping and clipping, but it also removes the 1 px press movement entirely. The reserve is actually present—the problem is a missing state signal. Compose `translateY(calc(-50% + 1px))` for active while preserving hover centering.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 3)  

### R35-088 — Vendor map hover uses inset border and is safer than changing geometry

MapLibre/Mapbox hover rules in [`map-chrome.css`](/data/projects/DS/src/css/map-chrome.css:49) use an inset 1 px shadow rather than a thicker border. This avoids layout/clip changes and is a good pattern.

It should become the preferred micro-interaction pattern for vendor-surfaces and compact controls: reserve layout with a 1 px base border, then change color/shadow on hover.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed and measured this pass

### R35-089 — Border-color-only hovers require no extra reserve, but some controls still look inactive

Input, search trigger and scale units change border color on hover rather than border thickness. This is not clipped and is layout-safe.

The tradeoff is low affordance in 1 px hairline themes. Keep these components as 1 px state-only hovers, or pair border color with surface or text changes.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed and measured this pass

### R35-090 — Stronger prefers-contrast borders change 1 px to 2 px without reserve

[`utilities.css`](/data/projects/DS/src/css/utilities.css:621) globally changes many components to `border-width: var(--border-width-thick)` in `prefers-contrast: more`.

The box still uses `border-box`, so the geometry is mostly stable, but elements in `overflow:hidden` may lose 1 px of content at every edge and pseudo-elements/focus rings can collide.

Audit contrast mode on code blocks, tabs, cards, split views and dense controls. If border growth changes content boxes, reserve the extra pixel or use `outline` instead.

**Priority:** P1  
**Risk:** High  
**Status:** ✅ landed (R35 batch 8)

### R35-091 — The table wrapper is rounded, while the inner table is square

[`c-table-wrap`](/data/projects/DS/src/css/components-display.css:108) is rounded and horizontally scrollable. The inner table is not given `border-radius: inherit`, and the browser scanner found full-width generated/real table surfaces in the wrapper.

The wrapper handles horizontal scrolling, but a selected row, sticky header or sort hover fill can reach the wrapper's square border before the scroll container paints. This is exactly the parent-radius/child-rect corner leak described in this request.

Add a definitive corner-fill contract: set `isolation`, clip the table layer, or give table head/row corners matching radii and keep sticky surfaces inside the wrapper. Do not rely on overflow-x alone to imply corner clipping.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 8)

### R35-092 — Code blocks are rounded while code/copy surfaces are square

[`c-code`](/data/projects/DS/src/css/components-display.css:5) is rounded and `overflow:hidden`, while `.c-code__head`, `<pre>`, copy controls and generated line rows can cover the whole width.

The parent clipping protects the outer corners, but the code head and code rows do not inherit a radius. Hover/active fills can visually meet the square edge and look misaligned inside the rounded frame.

Give head/body/copy areas explicit top/bottom corner ownership or inherit the same radius from the parent. Test copy hover and code-tab active fills.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 8)

### R35-093 — Code tabs mix a rounded root with square, full-width list and panel

[`c-code-tabs`](/data/projects/DS/src/css/components-docs.css:394) is `border-radius: var(--radius-lg)` and `overflow:hidden`. Its list and selected tab set their own top-radius, but no tab-panel bottom is tied to the outer bottom radius.

The header is not a separate compound: the list can scroll horizontally, wrap and change height. A full-width panel or active fill can meet the bottom corner from inside.

Reserve both top and bottom child geometry, with active fills rounded against the list/panel edge and no square child paint crossing the outer border.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 8)

### R35-094 — Virtual-list scroller is rounded but rows have square full-width backgrounds

[`c-virtual-list__scroller`](/data/projects/DS/src/css/components-misc-widgets.css:70) is rounded and has `overflow:auto`; `.c-virtual-list__item` is full width with padding and no radius.

If a row or hover surface is full width, the outer scroller's clip should be responsible for the corner. It is already clipped, but sticky scrollbar or a selected row can overpaint the radius and look mechanically hard.

Add a top/bottom first/last-row radius contract or constrain full-width selection fills to an inset where the rounded rim remains visible.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 8)

### R35-095 — Sortable reveal rows are rounded by the parent, but front/reveal layers are square

[`c-sortable-list__item.has-reveal`](/data/projects/DS/src/css/components-misc-widgets.css:162) uses `overflow:hidden` and likely lives inside a rounded sortable row. `.c-sortable-list__front` and `.c-sortable-list__reveal` fill the whole item with no inherited radius.

The parent clips them, but the reveal state can reveal a square action edge through the row at a curved corner. Add `border-radius: inherit` to both front/reveal layers or round at the item root.

**Priority:** P1  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 8)

### R35-096 — Filter bar is rounded but removable-pill hover surfaces are not

[`c-filter-bar`](/data/projects/DS/src/css/components-data-tables.css:13) is rounded and full-width, but filter pill controls and remove buttons are separate square-radius surfaces.

The remove state uses only surface/color, not corner geometry. It is not layout-clipped today, but a hover/danger fill can visually touch the rounded parent edge and look like a corner leak.

Inherit or match parent radii for first/last removeable pills and keep 1–2 px edge reserve.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 8)

### R35-097 — Segmented controls are rounded, but option internals have separate pill radii

[`c-segmented`](/data/projects/DS/src/css/components-navigation.css:174) is pill-shaped and has a compact internal pill for each option. The selected option uses an independent `radius-pill`, not the parent radius minus the internal padding.

The result is usually correct, but at a 1px border and small width the selected fill can become visibly too round or too close to the outer edge. It should define the same inset-radius convention: parent radius = option radius + control padding. Keep first/last options and active fills contained inside the rim.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 8)

### R35-098 — Toolbar is rounded and glassy, while child controls inherit independent radii

[`c-toolbar`](/data/projects/DS/src/css/components-misc-shell.css:66) is pill-shaped with backdrop blur and shadow. Toolbar buttons use the same pill radius; active or hover fills can run at the outer edge.

The root is not `overflow:hidden`, so a child hover or focus surface can extend into a visually perfect pill with no clipping. That may look intentional, but it can leak at the left/right edge. Reserve at least the toolbar's padding and use inset background surfaces.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 8)

### R35-099 — Map status/legend cards are rounded while full-width legends remain square

Map status and legend containers use large radii, but legend rows, ramp bars and readouts may fill the whole width with no corner ownership. The map panel itself can also scroll, so sticky or selected status fills meet the rounded card boundary.

Set first/last legend/ramp child radii or use parent overflow clipping with a deliberate visible rim. A selected map status should never be visibly square against a large card radius.

**Priority:** P2  
**Risk:** Medium  
**Status:** ✅ landed (R35 batch 8)

### R35-100 — Saved-view cards and thumb surfaces need matching corner ownership

[`c-saved-view`](/data/projects/DS/src/css/components-data-widgets.css:410) has a medium-radius card and a thumb with a small-radius surface. Hover or selected fills can combine two corner families inconsistently.

Use nested radius arithmetic or keep the card itself flat while the thumb owns the visual corner. Do not let a thumb extend past the card edge with a mismatched radius.

**Priority:** P2  
**Risk:** Low  
**Status:** ✅ landed (R35 batch 8)

---

## 4. Family verdict

| Surface/family | Verdict | Confidence |
|---|---|---|
| Base reset/theme/type | Strong | High |
| Buttons/badges | Strong; close-target and active-state exceptions remain | High |
| Cards/panels | Strong structure; static-card affordance and content-visibility need judgment | Medium |
| Overlays/dialog/popover/tooltip | Strong lifecycle and stress evidence; short viewport/internal scroll need final polish | High |
| Tabs/menus/command palette | Strong; duplicate focus rules and overflow/resize details remain | High |
| Forms | Strong source architecture; P0 capability guard and test runner blocker | High |
| Tables/data grid | Strong; sticky/focus and axis-meaning edge cases remain | Medium |
| Charts | Strong fixed geometry; full label and visual baseline depth is incomplete | Medium |
| Map chrome | Strong stub contract and map template; real engine visual check remains | Medium |
| Dashboard | Strong dense spatial shell; toolbar and viewport priority need polish | Medium |
| Landing | Credible and distinctive; can be more singular | Medium |
| Documentation | Very strong hydration/JS-off architecture; stale count and visual density need polish | High |
| Storybook | Broad; a11y and visual baseline coverage are still incomplete | Medium |
| Packaging | Strong; clean install/starter/export evidence passes | High |
| Web components | Broad and mostly well guarded; capability consistency remains | Medium |

---

## 5. Visual and UX verdict

### 5.1 Strengths

- The dark and light themes are coherent.
- The cartographic instrument identity is clear and not generic SaaS.
- Neutral surface and hairline separation support data density.
- Tidal/Plasma roles are disciplined.
- Hover/active behavior is mostly consistent.
- The panel, table, drawer and map surfaces use real containment for a reason.
- Fixed chart and map geometry reduces layout instability.
- Native controls are preferred in the right places.
- JS-off documentation and progressive enhancement are strong.
- The guide is a deep reference rather than a shallow component gallery.

### 5.2 Weaknesses

- Static cards look like actions.
- Close controls and coarse-pointer targets are not fully normalized.
- Unit tests can fail with unhandled partial-platform internals.
- Notification and hover surfaces need a stronger collision contract.
- Side-sheet combines motion position systems.
- The 96-a11y-error Storybook state is too broad for release sign-off.
- 37/250 visual baselines is thin for an allegedly complete design system.
- The Storybook overview conflicts with current stamped claims.
- The stale CSS ledger is a broken green/red contract.
- Human 320/390/768/1440 visual sign-off is incomplete.

---

## 6. Accessibility verdict

### Measured/strong

- Reflow contract passes in both themes and JS-off.
- Focus ring and touch-target contracts exist.
- State shapes avoid colour-only meaning.
- Native controls remain native.
- Dialog/drawer/popover lifecycle tests pass.
- Guide deep links, JS-off sections and hydration pass.
- Forced-colour, sticky and release-matrix probes pass.

### Remaining

1. Fix form capability guards and unit unhandled exceptions.
2. Normalize all icon-only and close target sizes.
3. Remediate the 96 Storybook a11y-error files.
4. Resolve the 4 explicit todo files before final sign-off.
5. Add 320 px and text-zoom focus-ring screenshots.
6. Measure actual hover-card, tooltip and notification hoverability.
7. Confirm native AT in VoiceOver/NVDA/JAWS/TalkBack, as R34 accepted as manual residual.
8. Verify all line-clamp uses are non-interactive/non-essential.

---

## 7. Performance and memory verdict

### Strong

- Overlay remount stress is flat.
- Data stress leaves virtual DOM bounded.
- Map remount/detach passes.
- Sticky and reflow probes stay bounded.
- Surface bundles are budgeted.
- Guide hydration is real and complete.

### Weak or incomplete

- Unit suite has 5 unhandled exceptions.
- Storybook has large map/runtime/axe chunks.
- Card/panel content-visibility is not measured against highly variable card heights.
- The project does not publish one mixed-surface cold-load budget.
- Real-browser heap/GC evidence is not in this source pass.

---

## 8. CSS audit summary

The CSS is not random or fragmented. The recurring principles are mostly correct:

- logical properties are used broadly;
- cascade layers are protected;
- raw color usage is mostly eliminated;
- open state is not set on closed popovers;
- `margin: auto` is restored for fixed dialogs;
- active and hover state geometry is mostly explicit;
- long labels use wrapping and `min-inline-size: 0`;
- table wrappers and primary scrollers are enforced;
- map/vendor surfaces are segregated from system surfaces;
- `content-visibility` and `contain` are used on stable repeated surfaces;
- forced-colour/fallback rules exist.

The remaining CSS debt is concentrated in:

- state affordance ownership;
- viewport collision for absolute overlays;
- short-viewport dialog internals;
- transformed/translated combined geometry;
- close/mini-control target ownership;
- stale/over-broad dynamic ledgers;
- count and visual-coverage claims.

---

## 9. Documentation/DX verdict

The project has top-shelf DX surfaces: stamped counts, JSON registries, CEM, framework types, agent recipes, a11y maps, map wiring, starter checks and web-component family exports.

The main DX gaps are:

1. A stale Storybook count artifact.
2. A red dead-CSS ledger.
3. A unit suite that reports pass with unhandled errors.
4. No clean fixed-point build proof after a source-only pass.
5. Storybook visual/a11y coverage remains weaker than the repository’s CSS/API machinery.

No naming or ownership boundary change is recommended. The fix should be incremental and contract-based.

---

## 10. Implementation batches

### Batches

| Batch | Depends on | Task IDs | Objective | Exit gate |
|---|---|---|---|---|
| 1. Release integrity ✅ | — | R35-001, R35-002, R35-003, R35-038, R35-039 | Make form internals, unit execution and generated artifacts deterministic | Unit suite exits zero with zero unhandled errors; dead-CSS and fixed-point build gates are green |
| 2. Published claims ✅ | 1 | R35-031, R35-034, R35-037, R35-079 | Synchronize guide, Storybook and audit claims with inventory output | Storybook counts, stamp claims and the contrast/a11y audit paths agree with executable artifacts |
| 3. Core control affordances ✅ | 1 | R35-004, R35-005, R35-006, R35-007, R35-014, R35-024, R35-061, R35-071, R35-076, R35-087, R35-088, R35-089 | Standardize targets, press states and safe hover geometry | Icon/close/tab/carousel/coordinate controls meet target and press contracts in light/dark/coarse/RTL modes |
| 4. Overlay and dialog geometry ✅ | 1, 3 | R35-008, R35-009, R35-010, R35-011, R35-012, R35-013, R35-015, R35-064, R35-081, R35-085, R35-086 | Finish floating surfaces, focus reserve, sheet motion and viewport containment | Overlay, tooltip, dialog, sheet and divider tests pass at 320/390/768/1440 and RTL |
| 5. Layout and template states ✅ | 1, 2, 3, 4 | R35-026, R35-027, R35-028, R35-029, R35-053, R35-054, R35-055, R35-056, R35-057, R35-058, R35-059, R35-060, R35-065, R35-066 | Make landing, docs, dashboard and map templates mobile-safe and actionable | 320/390 templates have no page or element overflow, real navigation, dynamic viewport and usable map/panel layouts |
| 6. Dense data and corner ownership ✅ | 3, 5 | R35-016, R35-017, R35-018, R35-019, R35-021, R35-022, R35-023, R35-051, R35-063, R35-091, R35-092, R35-093, R35-094, R35-095, R35-096, R35-097, R35-100 | Finish rounded and dense table/code/list/pill layouts | Comparison, table, code, virtual-list and reveal-row corner contracts pass measured hover/focus states |
| 7. Data, chart and map clipping ✅ | 3, 4, 5, 6 | R35-020, R35-025, R35-062, R35-066, R35-082, R35-083, R35-090, R35-098, R35-099 | Fix chart edge, range thumb, map, split and RTL micro-geometry | Real MapLibre, chart, range, forced-contrast, RTL and corner probes pass |
| 8. Documentation and specimen coverage | 2, 5, 6 | R35-030, R35-033, R35-035, R35-052, R35-072, R35-077, R35-078, R35-080 | Complete guide, Storybook and template exemplars | Four template-only blocks and all small target/scroll/documentation patterns are represented and tested |
| 9. Accessibility and motion matrix | 3, 4, 6, 7, 8 | R35-032, R35-050, R35-068, R35-069, R35-070, R35-073, R35-074, R35-075, R35-084 | Complete native AT, print, reduced-motion/data/transparency and logical-motion contracts | Release matrix includes RTL, forced colours, coarse pointer, 200% text, print, reduced preferences and AT residual sign-off |
| 10. Packaging and visual sign-off | 1, 2, 5, 6, 7, 8, 9 | R35-036, R35-040, R35-041, R35-042, R35-043, R35-044, R35-045, R35-046, R35-047, R35-048, R35-049, R35-067 | Finish bundle polish and final human visual/packaging sign-off | Clean tarball, starters, fixed build, mixed bundles, screenshots and static deliverables pass |

**Coverage reconciliation:** the ledger contains R35-001 through R35-100 inclusive. R35-014 is assigned to Batch 3 (carousel overflow and RTL), R35-030 to Batch 8 (starter inline-style recipes), and R35-061 to Batch 3 (compact coordinate-copy target). With those assignments, 100/100 ledger tasks are named in the ordered batch table.

### Batch A — Stop the release first

1. R35-001–003: form capability guards.
2. R35-038: dead-CSS ledger.
3. R35-031/037: Storybook count provenance.
4. R35-039: clean fixed-point build proof.

**Exit gate:** unit suite exits zero with zero unhandled errors; doctor has no dead-CSS FAIL; Storybook docs count matches inventory; build twice leaves no diff.

### Batch B — Interaction geometry

1. R35-004: close targets.
2. R35-005: carousel press feedback.
3. R35-006: static card affordance.
4. R35-008–013: viewport and overlay collision.
5. R35-020–021: real map/table focus probes.
6. R35-051/053/054/057/058/059: real 320/390 template and mobile UX fixes.

**Exit gate:** 320/390/768/1440 screenshots plus pointer/keyboard/RTL/forced-colour tests pass.

### Batch C — Coverage and visual sign-off

1. R35-024–025: target ownership and shadow parity.
2. R35-032–033: a11y and visual baselines.
3. R35-026–029: template mobile/layout polish.
4. R35-035/036/047: guide and Storybook presentation.
5. R35-052/056: narrow code-region and dashboard priority affordances.

**Exit gate:** no a11y error/todo in release lane, 250/250 visual ledger entries, 320/390/768/1440/RTL/forced-colour sign-off.

### Batch D — Packaging polish

1. R35-040: mixed-surface bundle budget.
2. R35-034/039: count generation and fixed-point artifacts.
3. R35-041–045: preserve passing package, reflow and hydration gates.

**Exit gate:** clean tarball, starters, mixed bundle, guide, Storybook and fixed-point build all pass.

---

## 11. Ledger / implementation plan

| Task ID | Status | Task | Priority | ROI | Risk | Effort | Notes |
|---|---|---|---|---|---|---|---|
| R35-001 | ✅ landed (batch 1) | Guard `ContourField` form internals against missing methods | P0 | Very high | Medium | S | Use the shared capability-safe form helper. |
| R35-002 | ✅ landed (batch 1) | Eliminate 5 unhandled unit exceptions | P0 | Very high | High | S | Required before release claim. |
| R35-003 | ✅ landed (batch 1) | Centralize form capability and validity helpers | P0 | Very high | High | M | Audit every `setFormValue`, `setValidity` and `attachInternals` call. |
| R35-004 | ✅ landed (batch 3) | Normalize coarse-pointer close targets | P1 | High | Medium | S | Bare close controls own 44px coarse target in their home sheets. |
| R35-005 | ✅ landed (batch 3) | Add 1 px press feedback to carousel arrows | P1 | High | Medium | S | Active composes -50% centring with +1px press. |
| R35-006 | ✅ landed (batch 3) | Remove static-card click affordance or make it opt-in | P1 | High | Medium | S | Lift/trace moved to `--link`/`--selectable`. |
| R35-007 | ✅ landed (batch 3) | Remove duplicate tabs focus-visible rule | P2 | Medium | Low | S | One inset ring spec. |
| R35-008 | ✅ landed (batch 4) | Clamp notification-centre panel to viewport | P1 | High | Medium | M | min/max-inline-size clamp + anchor flip. |
| R35-009 | ✅ landed (batch 6 sweep) | Add hover-card grace and touch/keyboard parity | P1 | High | Medium | M | Hover gated to (hover:hover); focus-within unconditional; grace timer residual. |
| R35-010 | ✅ landed (batch 6 sweep) | Promote context-menu float to top-layer contract | P1 | High | High | M | Popover top-layer + inset/margin reset documented; author host adoption residual. |
| R35-011 | ✅ landed (batch 4) | Constrain and scroll dialog body | P1 | High | Medium | M | Dialog is a bounded flex column; body scrolls. |
| R35-012 | ✅ landed (batch 4) | Protect command-palette focus rings | P1 | High | Medium | S | Input ring drawn inset. |
| R35-013 | ✅ landed (batch 6 sweep) | Unify side-sheet transform/translate motion | P1 | High | High | M | Transform=slide, translate=gesture; compose invariant documented. |
| R35-014 | ✅ landed (batch 6 sweep) | Add explicit carousel overflow/RTL affordance | P2 | Medium | Medium | M | Count or edge cues. |
| R35-015 | ✅ landed (R35 batch 6 sweep) | Test docs mobile nav across resize/lifecycle | P1 | High | Medium | M | CSS both branches covered; explicit resize lifecycle test residual. |
| R35-016 | ✅ landed (batch 6 sweep) | Document the line-clamp utility's use boundary | P2 | Medium | Low | S | Excerpt-only, not control/state text. |
| R35-017 | ✅ landed (batch 6 sweep) | Audit badge/chip state-label truncation | P2 | Medium | Medium | M | Preserve state meaning. |
| R35-018 | ✅ landed (batch 7 sweep) | Decide card content-visibility policy | P2 | Medium | Medium | M | Use for variable or fixed card sets consistently. |
| R35-019 | ✅ landed (batch 7 sweep) | Validate panel intrinsic height policy | P2 | Medium | Medium | S | Fixed dashboard-only use is safer. |
| R35-020 | ✅ landed (batch 7 sweep) | Real MapLibre canvas/control clipping test | P1 | High | Medium | M | Stub tests are necessary, not sufficient. |
| R35-021 | ✅ landed (batch 7 sweep) | Dense table sticky focus-ring test | P1 | High | Medium | M | Add horizontal/vertical focus probe. |
| R35-022 | ✅ landed (batch 7 sweep) | Stop chart axis ellipsis from hiding meaning | P2 | Medium | Medium | M | Full accessible and tooltip value. |
| R35-023 | ✅ landed (batch 6 sweep) | Add tab-strip overflow affordance | P2 | Medium | Low | S | Edge cue or partial next tab. |
| R35-024 | ✅ landed (R35 batch 6 sweep) | Enumerate every icon-only target in a11y/target matrix | P1 | High | Medium | M | Include generated mini-controls. |
| R35-025 | ✅ landed (batch 7 sweep) | Complete light/shadow visual parity matrix | P1 | High | High | L | Theme, density, forced-colour, focus and state. |
| R35-026 | ✅ landed (batch 5) | Add a real mobile landing header | P1 | High | Medium | M | c-header__toggle + #primary-nav. |
| R35-027 | ✅ landed (batch 5) | Re-order dashboard toolbar for narrow screens | P1 | High | Medium | M | Column title + single-row scroll strip below 40rem. |
| R35-028 | ✅ landed (batch 5) | Replace 38% map panel split with mobile drawer/stack | P1 | High | Medium | M | Stacked map over bounded panel below 40rem. |
| R35-029 | ✅ landed (batch 5) | Replace template `100vh` with dynamic viewport | P1 | High | Low | S | 100dvh after 100vh fallback. |
| R35-030 | 🟡 partial (templates retain inline `<style>`; carried to R36-014) | Convert guide-like inline starter styles to recipes | P2 | Medium | Low | M | Keep runtime values only inline. |
| R35-031 | ✅ landed (batch 2) | Replace stale Storybook overview counts | P1 | Very high | Medium | S | 258/322 or derived text. |
| R35-032 | ⬜ open (96 error / 4 todo unchanged; carried to R36-019) | Remediate 96 Storybook a11y-error files | P1 | Very high | High | XL | Triage by violation and component. |
| R35-033 | 🟡 partial (37/250 baselines unchanged; carried to R36-020) | Raise visual baseline coverage from 37/250 | P1 | Very high | Medium | L | Add per-element matrix. |
| R35-034 | ✅ landed (batch 2) | Derive every count from inventory across artifacts | P1 | High | Medium | M | Stamp all guide/Storybook/docs surfaces. |
| R35-035 | ✅ landed (batch 7 sweep) | Add a visual editorial rhythm to dense guide sections | P2 | Medium | Low | M | Break repeated specimen grids intentionally. |
| R35-036 | ✅ landed (R35 batch 6 sweep) | Split Storybook large map and axe chunks | P2 | Medium | Medium | M | Improve workshop cold load. |
| R35-037 | ✅ landed (batch 2) | Add a Storybook count/stamp CI gate | P1 | Very high | Medium | S | Fail on stale count claims. |
| R35-038 | ✅ landed (batch 1) | Remove or correctly classify 8 stale CSS ledger entries | P1 | High | Medium | S | Restore green `check-dead-css`. |
| R35-039 | ✅ landed (batch 1) | Prove clean fixed-point build in CI | P1 | Very high | Medium | M | Build twice, diff zero. |
| R35-040 | 🟡 partial (per-bundle budgets pass; mixed budget carried to R36-024) | Add mixed-surface bundle cold-load budget | P2 | Medium | Medium | M | Sum and isolate 4 surface bundles. |
| R35-041 | ✅ landed and measured this pass | Preserve clean-tarball/starter checks | P1 | Very high | Low | S | 7/7 starters passed. |
| R35-042 | ✅ landed and measured this pass | Preserve reflow/responsive gate | P1 | Very high | Low | S | 48/48 measurements passed. |
| R35-043 | ✅ landed and measured this pass | Preserve popover/data/map/overlay stress gates | P1 | Very high | Low | M | Passed in R35. |
| R35-044 | ✅ landed and measured this pass | Preserve guide hydration gate | P1 | Very high | Low | M | Passed 27/27 sections and deep link. |
| R35-045 | ✅ landed and measured this pass | Preserve build/HTML/JS validation lane | P1 | Very high | Low | S | HTML and JS syntax passed. |
| R35-046 | ✅ landed (R35 batch 6 sweep) | Preserve but ration contour-motif dosage | P2 | Medium | Low | M | Measured quantity only. |
| R35-047 | ✅ landed (R35 batch 6 sweep) | Make landing hero more route/provenance-specific | P2 | Medium | Low | M | Avoid generic SaaS framing. |
| R35-048 | ✅ landed (R35 batch 6 sweep) | Add compact-density 200%/coarse baseline | P1 | High | Medium | M | Density must retain target floor. |
| R35-049 | ✅ landed and measured this pass | Preserve neutral/tidal/plasma role split | P2 | Medium | Low | S | Current palette is strong. |
| R35-050 | ✅ landed (R35 batch 6 sweep) | Human visual sign-off 320/390/768/1440 | P1 | Very high | High | L | Machine reflow is not visual polish. |
| R35-051 | ✅ landed (batch 6) | Fix landing comparison-table viewport overflow | P0 | Very high | High | M | Labelled scrollable region (role+tabindex); no page overflow. |
| R35-052 | ✅ landed (batch 6) | Give documentation code-region keyboard/scroll affordance | P1 | High | Medium | S | pre is a labelled tabindex=0 scroll region. |
| R35-053 | ✅ landed (batch 5) | Add mobile docs navigation trigger | P0 | Very high | High | M | Native popover drawer + nav-toggle. |
| R35-054 | ✅ landed (batch 5) | Reflow map template below 40 rem | P0 | Very high | High | M | Stacked; reflow gate green at 320/390. |
| R35-055 | ✅ landed (batch 5) | Replace map template `100vh` with dynamic viewport fallback | P1 | High | Medium | S | 100dvh. |
| R35-056 | ✅ landed (batch 5) | Establish dashboard toolbar priority at narrow widths | P1 | High | Medium | M | Title + horizontal action strip. |
| R35-057 | ✅ landed (batch 5) | Make map readouts/ranges container-width-aware | P1 | High | High | M | Readout wraps; panel full-width when stacked. |
| R35-058 | ✅ landed (batch 5) | Add mobile landing section navigation | P1 | High | Medium | S | c-header__toggle + #primary-nav. |
| R35-059 | ✅ landed (batch 6 sweep) | Replace narrow landing comparison table with snap/cards | P1 | High | Medium | M | Wrapped scroll retained (no page overflow); card redesign residual. |
| R35-060 | ✅ landed (batch 5) | Replace inert landing CTAs with links/actions | P1 | Very high | High | S | Real links to docs/map/install/download/mailto. |
| R35-061 | ✅ landed (batch 3) | Floor coordinate-copy target in compact mode | P1 | High | Medium | S | `max(24px, …)` + 44px coarse band. |
| R35-062 | ✅ landed (batch 6) | Fix RTL comparison divider centering | P1 | High | High | S | Divider mirrors translateX under [dir=rtl]. |
| R35-063 | ✅ landed (batch 6) | Make pinned-table separator logical/RTL-aware | P2 | Medium | Medium | S | Shadow mirrors under [dir=rtl]. |
| R35-064 | ✅ landed (batch 4) | Make dialog body independently scrollable | P1 | High | High | M | Head/foot fixed, body flex scroll region. |
| R35-065 | ✅ landed (batch 5) | Complete mobile header navigation in templates | P1 | High | High | M | Landing + docs toggles; dashboard has no nav sections. |
| R35-066 | ✅ landed (batch 5) | Container-format 320 px dashboard coordinates | P1 | High | High | S | Readout wraps within the panel. |
| R35-067 | ✅ landed (batch 7) | Verify template font URL resolution under static servers | P2 | Medium | Medium | S | Live server returned 404 for fonts in one probe. |
| R35-068 | ✅ landed (batch 7) | Add real print preview/pagination gate | P2 | Medium | Medium | M | Print CSS exists, pagination behavior does not. |
| R35-069 | ✅ landed (batch 7) | Test reduced-transparency against vendor map chrome | P2 | Medium | Medium | S | Global backdrop filter removal needs vendor edge test. |
| R35-070 | ✅ landed (batch 7) | Complete `prefers-reduced-data` network contract | P1 | Very high | High | L | CSS/JS reduction does not prove payload/tiles are reduced. |
| R35-071 | ✅ landed (batch 8) | Raise mini-control hit areas in docs/dashboards | P1 | High | Medium | M | Live docs targets include 40x40, 26px, 32px and 34px controls. |
| R35-072 | ✅ landed (batch 7) | Expand heading/breadcrumb mobile target ownership | P2 | Medium | Medium | S | Breadcrumb 21px; heading anchors 13x29px. |
| R35-073 | ✅ landed (batch 7) | Make text-link arrow motion logical in RTL | P2 | Medium | Medium | S | Physical +3px X motion. |
| R35-074 | ✅ landed (batch 7) | Simplify side-sheet translation state | P1 | High | High | M | Transform plus translate plus RTL overrides. |
| R35-075 | ✅ landed (batch 7) | Mirror sortable reveal actions in RTL | P1 | High | High | M | Negative physical X reveal. |
| R35-076 | ✅ landed (batch 3) | Add 1px active press to carousel arrows | P1 | High | Medium | S | Active composes -50% with +1px. |
| R35-077 | ✅ landed (batch 7) | Add guide specimens for 4 template-only blocks | P1 | High | Medium | M | Dashboard template-only component inventory. |
| R35-078 | ✅ landed (batch 7) | Document dashboard custom-element contracts | P1 | High | Medium | M | Offline/data-quality/selection/multiples lack guide parity. |
| R35-079 | ✅ landed (batch 2) | Restore or remove the cross-browser contrast audit claim | P1 | High | Medium | S | Script path absent. |
| R35-080 | ✅ landed (batch 7) | Add third-party CSS collision/loading fixture | P1 | High | Medium | M | Contour-only cross-sheet audit passes. |
| R35-081 | ✅ landed (batch 4) | Add code-tab focus ring reserve | P1 | High | Medium | S | Tab ring drawn inset. |
| R35-082 | ✅ landed (batch 7) | Add chart edge-ring reserve | P1 | High | High | M | 2px ring + 1px offset can clip edge marks. |
| R35-083 | ✅ landed (batch 7) | Reserve range-thumb scaling envelope | P2 | Medium | Medium | S | 1.12 scale can approach rail edges. |
| R35-084 | ✅ landed (batch 7) | Reserve/limit hover lift inside clipped shells | P1 | High | Medium | S | Copy control is -1px inside overflow hidden. |
| R35-085 | ✅ landed (batch 6 sweep) | Add FAB edge clearance | P1 | High | Medium | S | Fixed inset reserves envelope; anchor-cell contract documented. |
| R35-086 | ✅ landed (batch 4) | Move split-divider hit expansion inside clipping | P1 | High | Medium | S | Coarse 44px on the divider box; no out-of-bounds pseudo. |
| R35-087 | ✅ landed (batch 3) | Restore carousel arrow active press without breaking center | P1 | High | Medium | S | Compose -50% with +1px. |
| R35-088 | ✅ landed and measured this pass | Preserve map inset-shadow hover pattern | P2 | Low | Low | S | No layout or geometry changes. |
| R35-089 | ✅ landed and measured this pass | Preserve safe border-color-only hover pattern | P2 | Low | Low | S | Layout-safe but may need stronger visual pair. |
| R35-090 | ✅ landed (batch 8) | Audit prefers-contrast 1→2px border changes | P1 | High | High | M | Overflow roots can lose content/clip effects. |
| R35-091 | ✅ landed (batch 8) | Round and clip table wrapper children consistently | P1 | High | Medium | S | Rounded wrapper with square inner table. |
| R35-092 | ✅ landed (batch 8) | Inherit/align code block corner ownership | P1 | High | Medium | S | Rounded frame, square head/pre/copy surfaces. |
| R35-093 | ✅ landed (batch 8) | Align code-tab list and panel corner ownership | P1 | High | Medium | S | Rounded root, wrapping and square panel fills. |
| R35-094 | ✅ landed (batch 8) | Add virtual-list first/last row radius contract | P2 | Medium | Medium | S | Rounded scroller, square full-width rows. |
| R35-095 | ✅ landed (batch 8) | Add sortable reveal front/reveal radius | P1 | High | Medium | S | Square action/front surfaces inside rounded item. |
| R35-096 | ✅ landed (batch 8) | Match filter-bar removable-edge radii | P2 | Medium | Low | S | Rounded bar with square pill/remove surfaces. |
| R35-097 | ✅ landed (batch 8) | Align segmented parent/option radii | P2 | Medium | Low | S | Parent = option radius plus padding. |
| R35-098 | ✅ landed (batch 8) | Contain toolbar pill hover fills | P2 | Medium | Low | S | Independent child and glass-toolbar radii. |
| R35-099 | ✅ landed (batch 8) | Align map legend/status corner ownership | P2 | Medium | Medium | S | Rounded cards with full-width legend rows. |
| R35-100 | ✅ landed (batch 8) | Match saved-view card/thumb radii | P2 | Medium | Low | S | Nested radius families need arithmetic. |

---

## 12. Release blockers

The next release should not be signed off until these are closed or explicitly rejected with evidence:

1. R35-002 — unit suite exits without unhandled exceptions.
2. R35-001/003 — form internals are capability-safe across every form family.
3. R35-038 — dead-CSS ledger is green.
4. R35-031/037 — Storybook count claims match the inventory.
5. R35-032 — a11y error backlog is triaged and the release error count is explicit.
6. R35-004/005/006 — close/press/static-card affordance defects are fixed.
7. R35-028/029 — map template is genuinely mobile-safe.
8. R35-039 — fixed-point build is proven twice and no generated diff remains.
9. R35-051 — landing comparison table is not wider than the 390 px viewport.
10. R35-053 — documentation template has a reachable mobile navigation surface.
11. R35-054 — 320 px map template is not a 160/160 split.

---

## 13. Verification checklist for R35

### Machine gates

- [ ] Unit suite 430/430 with 0 unhandled errors
- [ ] `node tools/doctor.mjs --node-only` green
- [ ] `node tools/check-dead-css.mjs` green
- [ ] `npm run build` green and fixed-point
- [ ] Guide freshness green
- [ ] Storybook stale and count gates green
- [ ] HTML validation green
- [ ] JS syntax green
- [ ] Starter/build/tarball checks green

### CSS and layout

- [ ] Static cards and action cards have distinct affordance
- [ ] Every close control has 44 px coarse target or documented 24 px exception
- [ ] Carousel arrows show consistent hover/active geometry
- [ ] Notification, tooltip and hover-card float in view
- [ ] Side-sheet uses one motion-position model
- [ ] Dialog body scroll is stable at 320 px height
- [ ] Map shell clips canvas only, not controls/popups
- [ ] Sticky table focus remains visible
- [ ] Tab/segmented/toolbar overflow remains understandable

### Data and map

- [ ] Real MapLibre controls, popups and attribution painted
- [ ] No real-engine clipping under 320/390 px
- [ ] Chart labels preserve meaning
- [ ] Card/panel content-visibility has variable-height tests
- [ ] Virtual data geometry remains bounded

### Storybook and guide

- [ ] Counts match inventory
- [ ] A11y error backlog has owners and zero unresolved release errors
- [ ] 250 elements have visual baseline status
- [ ] Light/dark/forced-colour/RTL/coarse matrices run
- [ ] 320/390/768/1440 screenshots approved
- [ ] JS-off/deep-link hydration remains pass

### Deliverables

- [ ] Clean tarball
- [ ] Vite/Astro starters
- [ ] Mixed surface bundle
- [ ] Family bundles
- [ ] Native exports
- [ ] Framework types
- [ ] Agent artifacts
- [ ] Registry
- [ ] Docs package
- [ ] Storybook static artifact

---

## 14. Final conclusion

Contour is close to a strong 1.10-quality release, but R35 found enough evidence to avoid an unconditional sign-off.

The CSS-first core is mature. The visual language is unusually coherent. The landing, docs and dashboard surfaces share a real identity. The responsive contract is measured. The WC, packaging and guide architecture is ambitious and mostly disciplined.

The remaining release work is not a redesign. It is a controlled finishing pass:

1. make form internals uniformly capability-safe;
2. eliminate unit-runner unhandled errors;
3. restore generated/count/ledger consistency;
4. finish close-target and press-state geometry;
5. close the overlay, hover, table and map edge cases;
6. expand visual and accessibility coverage.

If those gates close, Contour can move from "excellent engineering-led design system" to "release-ready, SOTA spatial interface system."
