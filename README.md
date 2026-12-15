# Contour

[![npm version](https://img.shields.io/npm/v/contour-ds?label=npm)](https://www.npmjs.com/package/contour-ds)
[![jsDelivr](https://img.shields.io/jsdelivr/npm/hm/contour-ds?label=jsDelivr)](https://cdn.jsdelivr.net/npm/contour-ds/dist/contour.min.css)

A token-driven design system for **spatial interfaces** — routing engines, pedestrian
simulators, map tooling and geospatial dashboards.

<!-- ds:components-line -->278 components, 337 design tokens<!-- /ds:components-line -->, dark and light themes, zero runtime dependencies, no build step.

The [style guide](index.html) is the specification and the test suite.

## Key features

- **Zero runtime dependencies** — pure CSS + optional JS enhancement
- **Dark/light themes** via `light-dark()` and `color-scheme`
- **278 components** across 14 stylesheets (landing, docs, dashboard, data)
- **337 design tokens** — colours, typography, space, shape, motion, density
- **Web components** — 422 custom elements (`<contour-*>`, `<contour-shadow-*>`) with attribute reactivity
- **DTCG 2025.10** token export (Format + Resolver documents) and a **shadcn registry**
- **WCAG 2.2 AA** — contrast, focus, reflow, reduced motion, forced colours
- **Self-hosted fonts** — IBM Plex (Sans, Mono, Condensed), subsetted, OFL 1.1

## Install

```bash
npm install contour-ds
```

The tarball ships `dist/` and `integrations/`; `prepack` runs `node tools/build.mjs --single`,
so the bundle beside the source is derived from it. `src/` is not in the tarball — take it
from the repository.

Import by specifier — the `exports` map in `package.json` is the published surface, and
`contour-ds/dist/contour.css` does **not** resolve:

```css
@import "contour-ds/contour.min.css";               /* every layer, in cascade order */
@import "contour-ds/surfaces/contour-data.min.css";  /* or -core, -docs, -landing */
@import "contour-ds/hljs.css";                      /* optional companion, not in the bundle */
@import "contour-ds/map-chrome/maplibre";           /* or /mapbox */
```

`main`, `style` and the bare `exports["."]` condition resolve to the **unminified**
`dist/contour.css`, so a consumer who cares about weight names `contour.min.css` explicitly.
The machine-readable documents ride the same map: `contour-ds/tokens.json`,
`contour-ds/themes.json`, `contour-ds/components.json`.

For progressive enhancement the web-component layer is a classic script, so it loads with a
plain tag — `contour-ds/contour-wc.js` (minified `contour-wc.min.js`). For bundlers, ESM
builds let you scope the payload by family: `contour-ds/contour-wc.esm.js` registers
everything, or import a single family (`contour-ds/wc/<family>.mjs`) to load only that
family. Finer still, each fragment imports on its own (`contour-ds/wc/map-area.mjs`,
`contour-ds/wc/ui-grids.mjs`, `contour-ds/wc/ui-pickers.mjs`, …) — a fragment registers
only its own elements, so a bundler keeps exactly the concern you import. The shared
helpers (`wc/core.mjs`, `wc/svg.mjs`, `wc/behaviours.mjs`, `wc/states.mjs`, …) carry no
import-time side effects and are declared tree-shakeable in `package.json`
(`sideEffects` lists only the registration modules), so importing a pure helper such as
`formatValue` drops the rest of the core. Each family bundle imports the shared
`contour-wc-core.esm.js`, so loading two families on one page shares one element registry
(R31-20); the monolith stays self-contained. `node tools/check-tree-shaking.mjs` enforces
the contract.

### From a checkout — no build, no dependency

`src/css/ds.css` chains the sheets with relative `@import` statements, so a page can link the
source straight off disk:

```html
<link rel="stylesheet" href="src/css/ds.css" />
<script src="src/js/ds.js" defer></script>  <!-- optional -->
```

### The bundle

A clone has no `dist/` (it is gitignored build output), so build it:

```bash
node tools/build.mjs
```

```html
<link rel="stylesheet" href="dist/contour.min.css" />
<script src="dist/contour.min.js" defer></script>  <!-- optional -->
```

`dist/contour.css` is the same bundle unminified. `dist/surfaces/` carries one bundle per
surface (`-core`, `-docs`, `-data`, `-landing`) so a product that ships one surface stops
downloading the other three. `node tools/check-size.mjs` prints each weight against its
budget. The CSS bundles pull the self-hosted fonts from `dist/fonts/` beside them — take the
two together. `node tools/build.mjs --single` additionally writes `contour.single.min.css`
with those fonts inlined as data URIs, for a consumer that must ship exactly one file.

#### Bundle economics (measured 2026-12-09, gzipped)

`node tools/check-size.mjs` budgets every artifact below; these are the current
measured weights it enforces against.

| Layer | min | gzip |
|---|---|---|
| Full CSS (`contour.min.css`) | 328.3 kB | 46.7 kB |
| CSS surfaces: core / docs / data / landing | 225–303 kB each | 33.0 / 35.8 / 44.0 / 34.5 kB |
| WC core (shared by every family) | 88.7 kB | 25.4 kB |
| WC monolith (`contour-wc.esm.min.js`) | 894.4 kB | 178.5 kB |
| WC families (each, gzip) | — | docs 9.4 · layout 8.8 · misc 9.0 · interaction 11.4 · content 13.9 · feedback 13.8 · forms 17.3 · map 19.6 · navigation 20.4 · data 49.6 · ui 50.1 · dashboard 52.6 kB |

Canonical mixed loads (one CSS surface + WC core + the families that surface
uses, cold, gzipped): **landing ≈ 83 kB** (landing CSS + core + content +
layout), **docs ≈ 105 kB** (docs CSS + core + docs + content + navigation),
**map dashboard ≈ 191 kB** (data CSS + core + dashboard + data + map). Loading
all four CSS surfaces at once is budgeted at ≤1010 kB minified in
`check-size.mjs` (the mixed-surface cold-load budget, R36-024); each surface
carries core in full, so prefer one surface per page.

### What ships

`node tools/build.mjs` writes `dist/`, and every file below is in the tarball. They are
listed because `node tools/check-dist.mjs` fails when a shipped artifact is named by no
document — a bundle nobody names is a bundle nobody finds.

| File | What it is |
|---|---|
| `contour.css` / `contour.min.css` | every layer, in cascade order |
| `contour.js` / `contour.min.js` | the optional enhancement script |
| `contour-wc.js` / `contour-wc.min.js` | the web components, as a classic script |
| `contour.d.ts` | TypeScript definitions: element names, token names, the public API |
| `contour.single.min.css` | opt-in `--single`: the minified CSS with the fonts inlined |
| `surfaces/contour-core.min.css` | one bundle per surface, beside `-docs`, `-data`, `-landing` |
| `fonts/` | the self-hosted woff2 files the CSS references |
| `hljs.css` | the optional highlight.js companion, kept out of the bundle |
| `svg/contour-mark.svg` | the brand mark |
| `contour.tokens.json` | the token layer as a **DTCG 2025.10 Format** document |
| `contour.themes.json` | the dark half of every `light-dark()` pair, as a **Resolver** document |
| `contour.components.json` | the component contract: blocks, elements, variants, states, and the custom properties each reads |
| `contour.html-data.json` | VS Code HTML custom data for the custom elements and attributes |
| `contour.web-types.json` | JetBrains web-types metadata |
| `contour.react.d.ts` | React JSX `IntrinsicElements` augmentation |
| `contour.vue.d.ts` | Vue `GlobalComponents` augmentation |
| `custom-elements.json` | Custom Elements Manifest (CEM 1.0), with per-element emitted events |
| `contour.code-snippets` | VS Code editor snippets |
| `docs/index.json` | the guide's prose as a machine-readable package, one file per section, re-derived from `index.html` |
| `registry/registry.json` | a shadcn registry: one item per surface, pointing at the bundles rather than copying them |
| `agent-rules.json` | the constraints for a machine generating UI, each naming the gate that enforces it |
| `agent-cookbook.json` | the intent + blueprint layer: single tasks mapped to the block (and variants) that serve them, plus multi-block compositions (a map workspace, a choropleth, a time-slider playback) with the events and tokens that wire them — every name validated against the contract, `CONTOUR_EVENTS` and the token census |
| `contour.a11y.json` | the accessibility layer: per-block role, required ARIA, keyboard, and the gotchas that make a correct-looking block wrong, every entry validated against the component contract |
| `contour.parts.json` | the `::part` theming contract: every shadow wrapper's published part names (uniform `base` plus block/element parts), derived from `shadow.mjs` |
| `contour.degradation.json` | the degradation ladder: per-data-block L0–L3 rung declarations (full → brownout → offline → error) |
| `agent-map-wiring.json` | the map-engine seam: how Contour chrome attaches to MapLibre / Mapbox / Leaflet (`attachMap`), the engine event behind each `contour:*` event, the chrome to mount and the tokens that theme it — every name validated against `CONTOUR_EVENTS`, the contract and the token census |
| `agent-examples.json` | clean, copy-pasteable markup for the most-used blocks — real classes, real attributes, the required ARIA, no editor placeholders — every class validated against the shipped CSS and the component contract |
| `map-chrome.maplibre.css` / `map-chrome.mapbox.css` | the map control chrome, re-keyed per engine |
| `map-chrome-contract.json` | the tokens those controls are re-keyed onto |
| `build-manifest.json` | the sources and outputs of the build that wrote the directory |

`check-export`, `check-components`, `check-docs` and `check-registry` each re-derive their
artifact from `src/` and `index.html`, so a stale `dist/` fails the build instead of shipping.
That is also why `dist/` is never committed: a committed copy is a second source of truth.

## Bundler import order

If inlining layers with a bundler, import them in this order (`ds.css` declares the same
order):

```css
@import "src/css/fonts.css";
@import "src/css/tokens.css" layer(tokens);
@import "src/css/base.css" layer(base);
@import "src/css/components-brand.css" layer(components);
@import "src/css/components-buttons.css" layer(components);
@import "src/css/components-cards.css" layer(components);
@import "src/css/components-navigation.css" layer(components);
@import "src/css/components-forms.css" layer(components);
@import "src/css/components-display.css" layer(components);
@import "src/css/components-overlay.css" layer(components);
@import "src/css/components-misc-feedback.css" layer(components);
@import "src/css/components-misc-atoms.css" layer(components);
@import "src/css/components-misc-shell.css" layer(components);
@import "src/css/components-misc-inputs.css" layer(components);
@import "src/css/components-misc-overlays.css" layer(components);
@import "src/css/components-misc-widgets.css" layer(components);
@import "src/css/components-misc-contract.css" layer(components);
@import "src/css/components-shell.css" layer(components);
@import "src/css/components-data-dashboard.css" layer(components);
@import "src/css/components-data-charts.css" layer(components);
@import "src/css/components-data-tables.css" layer(components);
@import "src/css/components-data-maps.css" layer(components);
@import "src/css/components-data-widgets.css" layer(components);
@import "src/css/components-docs.css" layer(components);
@import "src/css/components-landing.css" layer(components);
@import "src/css/patterns-core.css" layer(components);
@import "src/css/patterns-workspace.css" layer(components);
@import "src/css/patterns-landing.css" layer(components);
@import "src/css/patterns-docs.css" layer(components);
@import "src/css/patterns-dashboard.css" layer(components);
@import "src/css/utilities.css" layer(utilities);
@import "src/css/light-dark-fallback.css";
```

The package does not expose this chain sheet by sheet — take one entry point from
`contour-ds/contour.min.css`, or one surface from `contour-ds/surfaces/…`. Re-ordering the
layers is the build's job, owned by `src/css/ds.css` and checked by `node tools/check-claims.mjs`.

## Quick start

```html
<button class="c-btn c-btn--primary">Compute route</button>

<div class="c-kpi">
  <div class="c-kpi__value">42</div>
  <div class="c-kpi__label">Routes matched</div>
</div>

<contour-card title="Hello">
  <p>Slotted content survives re-renders.</p>
</contour-card>
```

## Frameworks

Contour is plain CSS plus an optional script, so it drops into any bundler without an
adapter. Import the stylesheet once at your app entry and use the classes (or the
`<contour-*>` elements) anywhere:

```js
import "contour-ds/contour.min.css";
import "contour-ds/contour-wc.esm.js"; // optional web components
```

The same two imports work in React/Next, Vue/Nuxt, Svelte/SvelteKit and Astro. The typed
`contour.react.d.ts` (`import "contour-ds/react"`) and `contour.vue.d.ts`
(`import "contour-ds/vue"`) augment JSX and `GlobalComponents`; they are type definitions,
not runtime wrappers — custom elements need no wrapper, state travels as native attributes
and events. On React 18 a component that exposes only a property (no attribute) needs a
`ref`; Contour components read attributes and reflect properties, so both React 18 and 19
work.

> **Theming.** Stock Contour ships exactly two themes — light and dark — via `light-dark()`
> and `color-scheme`. Set `<meta name="color-scheme" content="light dark" />` to follow the
> OS, or `content="dark"` to pin dark. There is **no `data-theme` attribute in the system**: a
> named third palette is a product decision (see [Theming](#theming)).

## Events

Every interactive `<contour-*>` element emits bubbling, composed `contour:*` CustomEvents,
so a host (including one inside a shadow tree) can listen with plain `addEventListener`.
Events carry a `detail` payload; the full list is the §23 event table in the style guide.

```js
const table = document.querySelector("contour-table");
table.addEventListener("contour:page", (e) => console.log("page", e.detail.page));
table.addEventListener("contour:sort", (e) => console.log(e.detail.column, e.detail.direction));
```

Because the events are `composed: true`, they cross shadow boundaries: a `contour-table`
nested inside another component's shadow tree still reaches a listener on `document`.

## Map engine integration

Contour ships the **interface** (controls, panels, readouts, legends) and stays out of the
map engine's turf: it never imports MapLibre, Mapbox or Leaflet, never renders GeoJSON, and
never projects coordinates. The engine owns the canvas; Contour owns the chrome around it.

1. Import the engine's stylesheet and Contour's map-chrome sheet for that engine
   (`contour-ds/map-chrome/maplibre`, or `/mapbox`), then `contour-ds/contour.min.css`.
2. Create the map in your own code and mount Contour's chrome as **siblings** of the map
   container, not inside it:

   ```html
   <div class="c-map-slot">
     <div id="map" class="c-map-area"></div>
     <contour-layer-panel items='[{"name":"Roads","visible":true}]'></contour-layer-panel>
     <contour-scale-bar value="1000"></contour-scale-bar>
     <contour-compass bearing="0"></contour-compass>
   </div>
   ```

3. Listen for `contour:*` events (`contour:layer-visibility`, `contour:bearing`, …) and
   forward them to the engine's API. Contour never calls the engine; the seam is the event.

The full token-to-vendor mapping lives in `dist/map-chrome-contract.json`.

## Theming

```css
:root {
  --brand-hue: 182.5;   /* re-tints every primary surface */
  --radius-scale: 1;     /* scales every radius at once */
}
```

```html
<meta name="color-scheme" content="light dark" />
```

### Density

Density is a scoped multiplier, not a build variant. Set `data-density` on any element and
its subtree re-derives row heights, control targets and spacing from the same tokens:

```html
<div data-density="compact">…dense table / dashboard…</div>
<div data-density="roomy">…comfortable marketing surface…</div>
```

`compact` (0.72), the default (1) and `roomy` (1.28) are the shipped steps; `--density` is a
registered `<number>` property, so a product can set any value inline
(`style="--density: 0.9"`). `<contour-density-toggle>` flips `data-density` on itself and
emits `contour:change`; forward that event to the scope you want to resize.

## Tokens

Four layers: primitives → semantic → component → utilities. Primitives never change between
themes. The full import chain is in [Bundler import order](#bundler-import-order); the
package exposes one entry point (`contour.min.css`) or one surface bundle.

## Consumer layering

Contour declares four cascade layers in this order:

```css
@layer tokens, base, components, utilities;
```

A consumer who wants to override a component should add their own layer **after** `utilities`
so their rules win without specificity wars:

```css
@layer contour-overrides {
  .c-button { --color-primary: oklch(60% 0.2 30); }
}
```

Import Contour first, then declare your override layer; later layers always beat earlier
ones. Never put overrides in an unlayered stylesheet — unlayered rules beat every layered
rule, which makes future Contour updates fight your overrides.

## Components

Naming: `.c-<block>`, `.c-<block>__<element>`, `.c-<block>--<variant>`. Groups: actions,
forms, status, surfaces, navigation, feedback, overlays, data, documentation, landing,
layout. Full reference: [style guide](index.html).

### Icons

Contour uses **Lucide** (v1.83.0, ISC, with Feather-derived glyphs under MIT) as its
single icon set, plus the custom contour brand mark. The sprite (`src/svg/icons.svg`) is
generated from `tools/icons/manifest.json` — it is inlined and self-hosted, with no icon
font, CDN, or runtime dependency. Use the sprite glyphs (`<use href="#i-…">`) consistently
across your UI, and add a Lucide name to the manifest (then run `node tools/gen-icons.mjs`)
rather than inlining a one-off SVG, so the whole system stays on one set.

## Web components

```html
<script type="module" src="src/js/wc/index.mjs"></script>
<contour-card title="Hello"><p>Slotted content</p></contour-card>
```

Light DOM (`<contour-*>`) and Shadow DOM (`<contour-shadow-*>`) wrappers, attribute-reactive,
form-associated and keyboard-navigable. See [§23](index.html#webcomponents).

**Attributes are strings.** Attributes are the canonical wire format; properties mirror them.
Structured inputs (arrays, objects) are written as JSON and parsed by the element. Setting the
matching property with a real array/object also works — the setter JSON-stringifies it — so a
framework that assigns DOM properties (React 19, Vue 3) does not corrupt the value. Two traps:

- **Boolean presence.** A bare attribute (`disabled`, `removable`) is *on*. The
  native-`disabled` family (btn/pressable/row-action) treats `disabled="false"` as **on**
  (HTML presence convention); the `flagOn` family (closable, live, pausable, shimmer,
  removable, readonly) treats `"false"`/`"0"`/`"no"`/`"off"` as off. Write `el.disabled = false`
  or remove the attribute to turn it off.
- **Numbers and strings.** `value="70"` reflects as the string `"70"`; read it back as a
  number where the API documents a number.

**Internationalisation (`labels`).** User-facing strings the system ships are overridable
through a `labels` JSON attribute — a flat `{ key: "text" }` map merged over the built-in
English defaults. Keys are component-specific; an unknown key is ignored and an omitted key
keeps its default. This is the only i18n seam — there is no locale negotiation.

**Server-side rendering.** The shadow layer can emit Declarative Shadow DOM, so a
server-rendered page arrives with its shadow trees already attached and needs no JavaScript
to look right. `renderShadowDSD` (exported from the web-component entry) returns a string,
or `null` for a tag it does not know; `SHADOW_MARKUP` is the full tag → markup record. The
light-DOM elements need no server help — they upgrade on the client.

**Your own shadow roots.** A shadow root does not inherit the document's stylesheet, so a
component class inside one renders as an unstyled box unless you adopt the sheet. Adopt one
parsed sheet per document and share it — `new CSSStyleSheet()` once, `adoptedStyleSheets`
on every root:

```js
const css = await (await fetch(new URL("contour-ds/contour.css", import.meta.url))).text();
const sheet = new CSSStyleSheet();
sheet.replaceSync(css);

const root = host.attachShadow({ mode: "open" });
root.adoptedStyleSheets = [sheet];
```

Nothing else is needed, and the reasons are worth knowing:

- **Tokens cross the boundary by inheritance.** Custom properties inherit into a shadow
  tree, so `--color-primary` defined on `:root` is readable inside it. The sheet's own
  `:root` rule matches nothing inside a shadow tree (there is no `:root` there), which is
  why the values must already be on the host — they are, on any page that links the sheet.
- **`light-dark()` resolves from `color-scheme`,** an inherited property, so a shadow tree
  follows the document's scheme without extra rules. Do not re-declare the tokens on
  `:host` to change the theme: a `var()` inside a custom property was already substituted
  at `:root`, so override the *scope* with `.c-theme-scope`, which re-derives the brand
  layer, rather than one value.
- Measured on the shipped sheet: a `.c-btn--primary` inside an adopting shadow root
  computes the same background, colour, font size, radius and `color-scheme` as the one in
  the light DOM.

Interactive stories and workflow demonstrations live in the optional
[Storybook workshop](https://abelvm.github.io/contour-ds/storybook/) (`npm run storybook`).

## Starter templates

Three complete pages ship in `templates/`, one per surface. They run straight off a checkout
(no build) and are the fastest way to start:

| Template | Surface | What it shows |
|---|---|---|
| `templates/landing.html` | Marketing | Hero split, install block, metrics band, features, pricing, testimonial, FAQ, CTA band |
| `templates/documentation.html` | Docs | Nav tree, breadcrumb, prose, code tabs, install, code block, callout, options table, pager, on-this-page |
| `templates/dashboard.html` | Dashboard | Toolbar, filter pills, KPI row, chart panels with a dash-pattern series, dense sortable table |
| `templates/vite/` | Vite + React | Minimal Vite app importing `contour-ds` from a local checkout |
| `templates/astro/` | Astro | Minimal Astro site with the stylesheet wired into the base layout |

```bash
python3 -m http.server 8899 --directory /data/projects/DS
# open http://localhost:8899/templates/landing.html
```

Copy the file, delete what you do not need, and point the stylesheet at your own build.

## Figma & design tokens

The token layer exports as two DTCG 2025.10 documents, so it round-trips into design tools:
`contour-ds/tokens.json` (the **Format** document) and `contour-ds/themes.json` (the
**Resolver** document, the dark half of every `light-dark()` pair). Import the Format document
through the [Tokens Studio](https://tokens.studio/) plugin (**Import → DTCG**) and map the
semantic layer (`color-primary`, `color-text-muted`, …) to your Figma variables rather than
the primitives. Re-running `node tools/build.mjs` regenerates both documents, so the Figma
variables stay in sync.

## shadcn registry

Contour ships a [shadcn](https://ui.shadcn.com/)-compatible registry: one item per surface
bundle, pointing at the shipped CSS rather than inlining it. It lives at
`dist/registry/registry.json` after a build and is validated against the vendored shadcn
schemas by `node tools/audit/registry-contract.mjs`. It declares no `homepage` or `url` while
the project is private; those are added at v1.0.

## Integrations

Optional bridges into other toolchains; none are required to use the system. See
`integrations/README.md`.

- **Tailwind v4** — `integrations/tailwind/contour-theme.css` exposes Contour tokens as
  utilities (`bg-primary`, `text-muted`, `rounded-md`, `font-sans`, …).
- **AI assistants** — `integrations/ai/CLAUDE.md` and `integrations/ai/v0-prompt.md` teach
  Cursor / Claude Code / v0 / Bolt / Lovable to use Contour correctly; the contract they point
  at is `dist/agent-rules.json`.
- **MapLibre / Mapbox** — `contour-ds/map-chrome/maplibre` (or `/mapbox`) re-keys the map
  controls onto Contour tokens.
- **Native (iOS / Android / Flutter)** — `integrations/native/` feeds Style Dictionary from
  `contour.tokens.json` so native companions stay in sync.

## Browser support

Sizes are in `rem`; the layout reflows to 200% zoom and to a 390 px viewport with no horizontal
page scroll. Baseline features with progressive enhancement; `light-dark()` is the most
load-bearing (newly available 2024-05-13, widely available 2026-11-13), with a fallback sheet
at `src/css/light-dark-fallback.css` regenerated by `node tools/gen-light-dark.mjs --check`.

`prefers-reduced-motion: reduce` collapses every transition, and Forced Colors Mode removes the
texture and ridgelines and falls back to a system `CanvasText` outline — both on by default.

The guide itself loads every component and 6 external scripts (highlight.js from a CDN,
maplibre-gl from a CDN, `ds.js`, `wc/hydrate.mjs`, `wc/index.mjs`, `guide.js`); its
Lighthouse score is not the system's score.

## Commands

| Command | What it does |
|---|---|
| `npm run build:core` | Bundle into `dist/`, export tokens |
| `npm run build` | Full build: `dist/`, the guide, the story index and the static Storybook site |
| `node tools/build.mjs --single` | Single-file build with inlined fonts |
| `npm run snippets` | Regenerate code snippets in `index.html` |
| `npm run validate` | Validate markup |
| `npm run doctor` | Run all quality gates |
| `npm run storybook` | Start the Storybook workshop on port 6006 |
| `npm run build:storybook` | Build the static Storybook site into `storybook/` (run `build:core` first) |
| `npm run test:storybook` | Build and run the Storybook interaction/a11y suite plus coverage |

## Repository

```
src/       the design system (a consumer takes this and nothing else)
assets/    guide-only (never shipped)
tools/     build-time scripts (never shipped)
templates/ three starter pages (landing, docs, dashboard)
dist/      build output (gitignored)
```

## Licence

MIT for the design system. Fonts (IBM Plex Sans, Mono, Condensed) are licensed under the SIL
Open Font License 1.1 — see `src/css/fonts/OFL.txt`. IBM Plex is copyright © 2017 IBM Corp.,
released under the SIL OFL 1.1 with the Reserved Font Name "Plex"; the shipped binaries are
unmodified upstream releases and the CSS `font-family` names are aliases only.

---

Full reference: [style guide](index.html) · [CHANGELOG](CHANGELOG.md) · [DESIGN.md](DESIGN.md)