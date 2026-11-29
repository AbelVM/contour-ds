# Migration guide

Notes for consumers moving between Contour versions. Each entry names what
changed, why, and what to do.

## Removed shadow wrappers

The `contour-shadow-*` wrapper tags were removed. The shadow-DOM layer is now
reached through the same `contour-*` tags (the wrapper is internal). 

**Do:** drop any `<contour-shadow-card>`, `<contour-shadow-box>` (and the other
`contour-shadow-*` tags) and use the light-DOM tag (`<contour-card>`,
`<contour-box>`). The light-DOM component renders the same block; the shadow
variant was a composition detail, not a separate API.

## Density

`--density` still scales non-space geometry (control heights, icon sizes). The
space scale is being re-declared under `[data-density]` (R31-10); until that
lands, keep using `--density` for spacing. No action required for the current
release.

## Icons

Contour's single icon set is **Lucide** (v1.83.0, ISC, with Feather-derived
glyphs under MIT), plus the custom contour mark. The sprite
(`src/svg/icons.svg`) is generated from `tools/icons/manifest.json`.

**Do:** use the sprite glyphs (`<use href="#i-…">`) consistently. To add an
icon, add a Lucide name to the manifest and run `node tools/gen-icons.mjs` —
do not inline a one-off SVG or a second icon set.

## New components (review 31)

- `contour-basemap-switcher` — emits `contour:map-style` (`{style, name}`).
- `contour-map-legend` — collapsible overlay legend.
- `contour-reference-rule` — static line/band with a label.
- `contour-column-picker` — emits `contour:column-toggle` (`{column, visible}`).

## Events

`contour:map-style` and `contour:column-toggle` were added to the contract and
the §22 event table. The full event list is published in
`dist/contour.components.json` (`events`).

## 12-series charts

The categorical ramp now runs to 12 (`--chart-1…12`, `--chart-dash-1…12`).
Series 9–12 carry their own dash pattern; the legend swatch draws the dash for
every series.