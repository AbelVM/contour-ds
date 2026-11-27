# Integrations

Optional, non-core artifacts that help Contour fit into other toolchains. None are required
to use the system; `src/` and `dist/` remain the product. All ship in the npm tarball under
`integrations/` (see `package.json` `files`).

| Path | What it is |
|---|---|
| `integrations/tailwind/contour-theme.css` | Tailwind v4 `@theme` bridge exposing Contour tokens as utilities |
| `integrations/native/style-dictionary.config.json` | Style Dictionary config emitting Swift / Android / Flutter tokens from the DTCG export |
| `.cursorrules` | Drop-in rules file for Cursor / Claude Code / similar agents (repo root) |
| `integrations/ai/v0-prompt.md` | System prompt for v0 / Bolt / Lovable / similar generators |
| `integrations/ai/CLAUDE.md` | Snippet to append to a project's `CLAUDE.md` |
| `integrations/ai/COPILOT.md` | Drop-in for GitHub Copilot (`.github/copilot-instructions.md`, or copy the body) |
| `integrations/ai/GEMINI.md` | Drop-in for Gemini / Code Assist (`GEMINI.md`) |
| `integrations/ai/WINDSURF.md` | Drop-in for Windsurf (`.windsurfrules`, or copy the body) |
| `integrations/validate-markup.mjs` | Consumer-facing validator: `node integrations/validate-markup.mjs page.html` checks class resolution, table-wrap, icon-button/dialog ARIA, `<img alt>` and raw hex/px against the installed `contour-ds` |
| `integrations/frameworks/README.md` | React, Vue, Svelte and Astro recipes; every import, tag and event is checked by `node tools/check-recipes.mjs` |
| `LIBRESHIP.md` | Libreship geospatial integration guide: imports, bundles, map chrome, stability matrix |
