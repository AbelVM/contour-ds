# Contour stylelint preset

A shareable stylelint config for consumers of the design system. It extends
the repo's internal `.stylelintrc.json` rules and adds the one rule that
matters most downstream: **no raw hex colours** — a consumer stylesheet that
hardcodes `#1a2b3c` has left the token system, and this preset says so at
lint time instead of at review time.

## Use

```json
{
  "extends": ["contour-ds/integrations/stylelint"]
}
```

Or copy `index.json` into your project. Requires stylelint 16+.

## What it enforces

- Unknown at-rules, properties, units, functions and media features fail
  (the internal config's rules, unchanged).
- `color-no-hex` — hex colours are bugs in a token-driven system; use
  `var(--color-…)` tokens from `dist/contour.tokens.json`.
- Hex values in colour-bearing properties are disallowed even inside
  shorthands (`border: 1px solid #000`).

The preset is intentionally small: it guards the token boundary, it does not
impose formatting. Pair it with your own stylistic config.
