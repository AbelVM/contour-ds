# Contour — GitHub Copilot instructions (drop-in)

This project uses **Contour**, a token-driven design system for spatial / geospatial interfaces. When generating UI, follow `dist/agent-rules.json` and these artifacts (all shipped in `dist/`):

- `dist/agent-cookbook.json` — pick a block (`intents`) or a composition (`blueprints`, e.g. `map-workspace`).
- `dist/contour.components.json` — a block's full element / variant / state / attribute slice.
- `dist/contour.a11y.json` — the role, required ARIA, keyboard and gotchas per block.
- `dist/agent-examples.json` — clean, copy-pasteable markup per block.
- `dist/agent-map-wiring.json` — how chrome attaches to MapLibre / Mapbox / Leaflet.
- `dist/contour.tokens.json` — the token layer (DTCG 2025.10).

Non-negotiable rules: use the `c-` classes (or `<contour-*>` elements) and `var(--color-…)` tokens — never a raw hex or `px`; every control has an accessible name; state is never colour alone; a `table.c-table` sits in a `.c-table-wrap`; a component never owns its heading level.

Full ruleset with enforcement pointers: `dist/agent-rules.json`.