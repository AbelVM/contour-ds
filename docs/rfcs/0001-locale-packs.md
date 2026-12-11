# RFC 0001 — Shipped locale packs

- **Status:** rejected (deferred past v1.0; flip trigger below)
- **Ledger rows:** R38-013 (Review 38, Batch K)
- **Exit gate:** none — this RFC records a decision not to build. If the
  flip trigger fires, the implementing RFC names its gate then.

## Problem

Web Awesome (the Shoelace successor) ships localization for 30+ languages
out of the box. Contour has the plumbing — `Intl` formatting, `labelText`
hooks, a French locale demo specimen (R37-038) — but no shipped locale
packs. A consumer evaluating both systems sees a visible gap.

## Proposal

Ship per-locale string packs for component chrome (button labels, table
announcements, dialog titles) covering the same language set as the
reference implementation, loaded via the existing `labelText`/`locale`
attributes.

## Alternatives considered

- **Ship packs now.** Rejected for v1.0 scope: every string in every
  locale is a maintenance surface multiplied by every release. Contour's
  differentiator is the spatial domain (277 components, map seam, gated
  contracts), not i18n breadth; the packs would consume the v1.0 budget
  that the seam and map work needs.
- **Do nothing (chosen).** Consumers localize through the documented
  hooks (`labelText`, `locale` attributes, `Intl` formatting) — the
  plumbing is the contract; the translations are the consumer's. Cost,
  stated honestly: a consumer who wants 30 languages writes or buys them
  instead of importing ours, and the comparison table against Web Awesome
  shows a gap we chose.
- **Ship one reference locale (e.g. French) as a pack.** Rejected: one
  pack proves the mechanism but serves almost nobody, and a half-shipped
  feature reads as a promise.

## Degradation

Nothing changes for consumers who do nothing: default strings remain
English, hooks remain available. This is the current behaviour, kept.

## Flip trigger

Revisit when either (a) a consumer ships Contour in a non-English market
and contributes packs, or (b) the v1.0 scope closes with budget left.
Either way the implementing RFC must name its exit gate (a locale-pack
freshness check in the doctor sweep) before any pack lands.

## Discussion

Review 38 (R38-013) raised the competitive gap; this RFC records the
decision so the gap is a choice with a trigger, not an oversight.
