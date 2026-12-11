# Recipes

Section `recipes` — marker `19`, position 20 of 28 in the guide.
Generated from `index.html`; prose quoted, counts from the inventory, no URL (the project is
private until v1.0). See `index.json` for the whole set and the shared statement.

## What the guide says

Three shells, one system. Contour covers landing pages, documentation sites and technical dashboards. The components are shared; the composition, density and type scale change. Below are all three, rendered live.

Equivalent contour-* elements are catalogued in §22.

The composition skeleton the recipes compose: grouping helpers, the map frame, containers and the dashboard grid.

The spatial dashboard skeleton: an app shell, a map area with floating panels, a footer for charts, and the containers that fill them.

.c-row — horizontal flex, items centered

.c-stack — vertical, gap scales with --space-md

Twelve legs, 342 edges, computed in 7 ms.

.c-cluster — wrapping, for tags and chips

.c-box — padded container, size variants

Medium padding, a border, and room for nested content.

.c-map-slot — map chrome container

.c-map-panel — floating panel over the map

Top-right panel

Bottom-left panel

.c-map-footer — bottom bar for charts and tables

Cell 1

Cell 2

Cell 3

.c-container — fixed (fit content) + scrollable (fill space)

Fixed container

Fits its content, stays put.

Scrollable container

Fills remaining space

And scrolls if needed

More content here

Even more content

Main content area

.c-app / .c-app-body — application shell

Sidebar

Main content area

Two composition primitives for a dashboard shell. The grid lays its authored children out in a responsive set of columns; the stack is a vertical rhythm with a shared header. Both take their geometry from custom properties, so the consumer sets the column count and the gap rather than overriding the rule.

A page whose only job is to earn a click. Generous type, one primary action, and a hero that shows the product rather than describing it. The contour field runs full-bleed behind everything.

Compute routes and isolines from OpenMapTiles entirely client-side. No routing server, no third-party API, no data leaving the device.

No routing infrastructure to size, monitor or pay for. The deployment footprint stays flat.

Millisecond-scale responses with no round trip, so the map feels like a surface rather than a request.

Routing, isolines, a MapLibre control and GeoJSON export in one package.

A landing page is a persuasive argument. Its grammar prioritises storytelling, typography, large-scale composition, editorial rhythm, rich media, persuasive CTA and generous whitespace.

The landing shell composes these blocks in a narrative sequence:

Landing pages use the fluid display scale for headlines and the fixed UI scale for body text. The display scale responds to viewport width; the UI scale does not.

A reading surface where the URL is the state. A navigation tree on the left, a measured prose column in the middle, an on-this-page rail on the right. Every entry is a real link, so it all works without JavaScript.

Getting started

Install the package, point it at a tile source, and compute your first route. Four lines, no server.

The package ships ESM and type definitions. No peer dependencies beyond MapLibre, and none of them are required for the core API.

Call route() with a source, a destination and a tile URL. It returns the geometry, the cost and the engine that produced them.

Tile preparation dominates

The first call fetches and parses every tile in range. The search itself takes milliseconds — budget for the graph, not the query.

On this page

A documentation site is a reading instrument. Its grammar prioritises findability, reading comfort, technical precision, code discoverability and cross-referencing. Below 56rem the navigation column leaves the page: it carries popover, its controller is a popovertarget button (.c-docs-shell__nav-toggle), and the platform supplies Escape, light dismiss and focus return. node tools/audit/docs-behaviours.mjs asserts the drawer and the TOC scroll-spy in a real scrolling page.

The documentation shell composes these blocks in a fixed arrangement:

Every component reference in documentation must be a live link to its API reference entry.

A scanning surface. Density is the feature: comfortable by default, one toggle for compact. Every panel reports its own state, and chart colours come from a dedicated token layer so series stay distinguishable.

Last 7 days · all profiles

By route volume

48 rows · sorted by latency

An analytical dashboard is a workspace. Its grammar prioritises density, interpretation, cross-filtering, context preservation, comparison, rapid navigation, monitoring and freshness. The docked variant is .c-workspace-shell: sidebar, central stage, resize handle and inspector as one body grid. Below 64rem the body collapses to one column, the handle is removed and the inspector becomes a popover drawer opened by .c-workspace-shell__inspector-toggle. node tools/audit/workspace-shell.mjs measures both layouts.

The dashboard shell composes these 10 blocks into a spatial workspace:

Navigation, central stage, resize handle and docked inspector in one body grid. Below 64rem the body is one column, the handle is removed and the inspector becomes a drawer opened by its toggle.

Central stage

Provenance: USGS 3DEP · 2024-11-02 · Caltrans PeMS 5-min bins

The same blocks as elements. Attributes are the canonical wire format; the full catalogue, with every element and its reactivity, is in Web components.

## Subsections

- Shell primitives
- Layout primitives
- Dashboard grid and analysis stack
- Landing page
- Landing grammar
- Landing anatomy
- Type scale
- Documentation site
- Documentation grammar
- Documentation anatomy
- Cross-referencing contract
- Technical dashboard
- Dashboard grammar
- Dashboard anatomy
- Docked workspace shell
- Cross-view interaction contract
- Worked workflow: route planning
- Density profiles
- Web components

## Blocks documented here

60 block(s). Their facts live in `../contour.components.json`;
only the names are here, because the same figure in two files is how a document
starts disagreeing with itself.

- `.c-analysis-stack`
- `.c-anchor`
- `.c-app`
- `.c-app-body`
- `.c-badge`
- `.c-box`
- `.c-breadcrumb`
- `.c-btn`
- `.c-callout`
- `.c-chart`
- `.c-chart-grid`
- `.c-chip`
- `.c-cluster`
- `.c-code`
- `.c-code-tabs`
- `.c-container`
- `.c-dash-freshness`
- `.c-dash-kpi-row`
- `.c-dash-map`
- `.c-dash-shell`
- `.c-dash-toolbar`
- `.c-dashboard-grid`
- `.c-delta`
- `.c-docs-nav`
- `.c-docs-shell`
- `.c-dot`
- `.c-eyebrow`
- `.c-filter-bar`
- `.c-filter-pill`
- `.c-icon-badge`
- `.c-install`
- `.c-kbd`
- `.c-kpi`
- `.c-landing-features`
- `.c-landing-hero`
- `.c-landing-steps`
- `.c-legend`
- `.c-map-area`
- `.c-map-footer`
- `.c-map-panel`
- `.c-map-slot`
- `.c-metrics`
- `.c-pager`
- `.c-panel`
- `.c-prose`
- `.c-readout`
- `.c-recipe`
- `.c-resize-handle`
- `.c-row`
- `.c-section-head`
- `.c-segmented`
- `.c-sidebar`
- `.c-sparkline`
- `.c-stack`
- `.c-table`
- `.c-table-wrap`
- `.c-tag`
- `.c-threshold`
- `.c-toc`
- `.c-workspace-shell`

---

Source `index.html` @ `d10f2aba011c02f1` · last committed 2026-12-11T00:53:10+01:00 · no URL: the project is private until v1.0.
