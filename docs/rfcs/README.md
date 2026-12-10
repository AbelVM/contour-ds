# RFC process (R37-087)

Contour's public surface — components, tokens, events, the Libreship seam —
changes by RFC when the change is breaking, cross-cutting, or contested.
Small fixes ship directly; anything that removes a name, changes a
contract, or adds a seam version goes through this process.

## Lifecycle

1. **Draft** — copy `0000-template.md` to `NNNN-<slug>.md` (next free
   number), fill it in, open a PR. Link the ledger row(s) it serves
   (`R37-###` in `tmp/review_37.md` §11, or the current review).
2. **Discussion** — reviewers comment on the PR. The author records
   objections and resolutions in the RFC's *Discussion* section; a
   decision nobody can reconstruct from the document is not a decision.
3. **Accepted / Rejected** — the status line flips, the PR merges. An
   accepted RFC is implemented in the same release train it names; a
   rejected one stays as the record of why not.
4. **Implemented** — the status line flips again when the code lands and
   the gates named in the RFC pass. The changelog entry links the RFC.

## Rules

- One RFC, one decision. Bundled changes hide the trade-off being made.
- Every RFC names its exit gate (the `node tools/…` command that proves
  it) and its degradation story (what a consumer sees if they do not
  adopt it).
- Seam-affecting RFCs (R37-097) bump the seam `schemaVersion` and land a
  migration note in the same PR.
- Numbers are never reused, even for rejected RFCs.
