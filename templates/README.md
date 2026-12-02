# Templates

Three starter pages, one per surface. They are complete, working pages — open
one and it runs.

| Template | Surface | What it shows |
|---|---|---|
| `landing.html` | Marketing | Hero split, install block, metrics band, features, pricing, testimonial, FAQ, CTA band |
| `documentation.html` | Documentation | Nav tree, breadcrumb, prose, code tabs, install, code block, callout, options table, pager, on-this-page |
| `dashboard.html` | Dashboard | Toolbar, filter pills, KPI row, chart panels with a dash-pattern series, dense sortable table, and a density toggle that reflows the whole page |
| `map.html` | Map | MapLibre map with default engine chrome (navigation, scale, attribution) re-keyed onto Contour tokens, a layer panel wired to real demo layers, a readout, and a density toggle |
| `vanilla.html` | Minimal | The smallest possible page: one stylesheet, the WC monolith, and a handful of elements — no build step, no framework (R33-54) |
| `vite/` | Vite + React | Minimal Vite app importing Contour from a local checkout |
| `astro/` | Astro | Minimal Astro site with the stylesheet wired into the base layout |

## Running them

They live in the repository, so they load the system from `../dist/contour.min.css`:

```bash
python3 -m http.server 8899 --directory /data/projects/DS
# then open
# http://localhost:8899/templates/landing.html
```

### Which launch modes actually work

The templates are not all the same shape, so "just open the file" is only true
for some of them. What each one loads decides:

| Template | Loads | `file://` | HTTP server |
|---|---|---|---|
| `landing.html`, `documentation.html` | one stylesheet + the classic `src/js/ds.js` | ✅ works | ✅ works |
| `dashboard.html`, `map.html`, `vanilla.html` | ES modules (`type="module"`: the WC bundle, and for the map templates the MapLibre engine) | ❌ blocked — browsers refuse module loads over `file://` (origin `null`) | ✅ works |
| `vite/`, `astro/` | a bundler | — | ✅ via `npm run dev` / `npm run build` |

So the file:// shortcut is for the two CSS-only pages. The module-based pages
(and the starters) must be served over HTTP. The map templates also pull the
MapLibre engine from a CDN; offline they fall back to the authored field with a
visible note (R34-135) — the local Contour CSS and script keep working either
way.

### The Vite and Astro starters: two modes

`vite/` and `astro/` build in two modes, both proved by
`node tools/check-starters.mjs` (it packs the tarball and builds each starter
twice):

- **Local mode** (default, for running inside this checkout) — the config
  aliases `contour-ds` to `../../dist`, so the starter works before the package
  is published. `npm run build:local`.
- **npm mode** (`CONTOUR_LOCAL=0`) — the alias is dropped and `contour-ds`
  resolves from `node_modules`, exactly what a consumer who ran
  `npm install contour-ds` gets. `npm run build:npm`.

The gate installs the packed tarball for npm mode, so a broken `exports` map or
a missing shipped file fails the build rather than hiding behind the alias.

## Using them in a project

Copy the file, delete what you do not need, and point the stylesheet at your
own build:

```html
<link rel="stylesheet" href="/css/contour.css" />
```

If you have run `node tools/build.mjs`, `dist/` holds the bundled stylesheet
and script — point the template at those instead:

```html
<link rel="stylesheet" href="dist/contour.min.css" />
<script src="dist/contour-wc-core.esm.min.js" defer></script>
```

The build produces the design system only, so the templates are not copied
into it.

## What is deliberately left out

- **The icon sprite.** Each template carries a small inline sprite with only
  the icons it uses. A real project would have a build step that emits one
  sprite for the whole product.
- **The fonts.** They are self-hosted through `dist/contour.min.css` (which pulls in `dist/fonts.css`), so the templates look right with no third-party request. Copy `dist/fonts/` along with the stylesheet if you relocate the build.
- **Content.** Every number, name and quotation is a placeholder.

## The density toggle

`dashboard.html` and `map.html` carry a segmented density control
(`data-density-toggle="#<scope>"`). Clicking an option sets `data-density`
(`comfortable` / `compact` / `roomy`) on the named scope, and the token layer
re-declares the `--space-*` scale for that subtree — so the whole page reflows,
not just a table. The control is progressive enhancement: with JavaScript off
the page renders at the default (comfortable) density.

## Rules to keep

The templates are ordinary Contour usage, so the accessibility contract
applies to them as much as to the guide:

- One `main`, one `h1`, headings in order.
- Every icon-only control has an `aria-label`.
- State is never carried by colour alone.
- The page works with JavaScript disabled.
