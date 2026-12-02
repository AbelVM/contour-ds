# Native token export

Contour's token layer ships as DTCG 2025.10 (`dist/contour.tokens.json`) with a
Resolver document for the dark branch (`dist/contour.themes.json`), so it feeds
[Style Dictionary](https://styledictionary.com/) directly. The config above emits
Swift, Android XML and Flutter tokens from the same source.

Requires Style Dictionary **v4 or later** (DTCG support landed in v4; v3 and
earlier cannot parse the `$value`/`$type` records and will emit an empty or
malformed class). Tested against v5.7.

```bash
npx style-dictionary@^5 build --config integrations/native/style-dictionary.config.json
```

## Committed fixtures (deterministic, no install)

So a checkout can prove the native surface without a network install, the
repository also emits the three fixtures itself — resolving the DTCG references
and `oklch()` colours to sRGB — into `integrations/native/build/`:

```bash
node tools/gen-native-tokens.mjs           # write integrations/native/build/{ios,android,flutter}/
node tools/gen-native-tokens.mjs --check    # CI (in `doctor`): fail on drift
```

The committed fixtures are the source of truth: `--check` re-derives every byte
from `dist/` and fails on a hand-edit, a stale copy, an unconvertible colour, a
`light-dark()`/`var()` that slipped into a real `$value`, or a missing brand-hue
knob. Both themes are emitted (light = the Format base, dark = the Resolver
override) so a native consumer gets the pair, not just one branch. The output is
equivalent to what Style Dictionary v5 produces; the generator exists so the
contract is testable offline and byte-for-byte.

Spatial interfaces often ship native companions (iOS/Android field apps); this
keeps their palette in sync with the web system.