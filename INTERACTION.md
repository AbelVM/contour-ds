# Interaction component policy — Contour

Shared policy for interaction components (pressable, row-action, search-trigger,
shortcut*, resize-handle, resizable, draggable, drag-handle, drop-indicator,
drop-zone, scroll-area, table-wrap, segmented).

## Pointer / keyboard parity

- Every pointer action has a keyboard equivalent.
- Drag/reorder: arrow keys move, Enter/Space grab/drop, Escape cancel.
- Resize: arrow keys resize by a step; Shift for larger step.
- Drop zones announce accept/reject/clear via `contour:drop` and live region.

## Touch

- Pointer targets ≥ 24 px (44 px preferred on coarse pointers).
- No hover-only essential information.
- Drag has a non-gesture alternative (keyboard or button).

## Cancellation and capture

- Pointer capture loss cancels the operation and restores state.
- `pointercancel` / `lostpointercapture` handled.
- Scroll containers do not steal drag gestures unexpectedly.

## Scroll containers (keyboard) — R34-89

A region that scrolls must be operable without a pointer, and must not trap the
keyboard. The policy every scroller in the system follows (`.c-table-wrap`,
`.c-code-tabs` body, map/overflow-y panels, any `overflow: auto|scroll` box):

- **Tab target.** A scrollable box that is not natively focusable carries
  `tabindex="0"` so Tab reaches it and the arrow/Page/Home/End keys scroll it.
  A scroller that contains focusable children (a table of links, a list of
  buttons) does not need its own stop — the children are the stops.
- **Accessible name.** A focusable scroller is a landmark: `role="region"` plus
  `aria-label` (e.g. "Results table, scrollable"). An unnamed focus stop is a
  keyboard trap with no announcement.
- **Focus ring.** `:focus-visible` draws the 3:1 ring on the scroller itself, so
  the user can see which region the arrow keys are driving.
- **Scroll padding.** `scroll-padding-block-start` clears the sticky header, so a
  focused or anchored target is never scrolled under it (see AGENTS.md §a11y).
- **Overflow anchor.** `overflow-anchor: auto` (the default) keeps the anchor
  node stable when content above the viewport changes; a scroller that must not
  jump (a streaming feed) opts out explicitly with `overflow-anchor: none`.
- **No nested traps.** A scroller inside a scroller is allowed only when the
  inner one is itself a named Tab target; wheel/touch over the inner region
  scrolls the inner and chains to the outer at its edges (`overscroll-behavior`
  default), never trapping the page.

`tools/audit/check-reflow.mjs` refuses a rendered `table.c-table` without a
`.c-table-wrap` ancestor, which is the structural half of this policy; the
attributes above are the keyboard half.

## Viewport height — overlays (R34-85)

A full-height overlay (drawer, sheet, dialog) must fit the *visible* viewport,
not the layout viewport, so mobile browser toolbars and the on-screen keyboard
do not clip its controls or push its footer off-screen:

- **Dynamic viewport units.** Size with `block-size: 100dvh` (adapts as toolbars
  collapse and the keyboard opens), with `100svh` declared first as the fallback
  (toolbars shown — the smallest the viewport gets). Avoid a bare `100vh`, which
  is the *largest* viewport and hides the bottom under the toolbar.
- **Pin to the top, size down.** Use `inset-block-start: 0` + `block-size` (not
  `inset-block: 0`), so the height is the dvh value and not stretched by a
  bottom pin.
- **Keyboard adaptation.** When the keyboard opens, `dvh` shrinks and the overlay
  reflows; a pinned footer/CTA stays reachable because the box is the visible
  height. Do not add a fixed-height body that assumes the keyboard is closed.
- **Safe area.** Pair with the safe-area tokens (`--safe-area-top/bottom/…`) so
  content clears the notch and home indicator (R34-49).

`.c-drawer` follows this (svh fallback + dvh). Sheets/dialogs that size with
`100%`/`inset` resolve to the layout viewport and are acceptable, but `dvh` is
preferred where the overlay can reach the screen edge on mobile.

## Touch-action ledger (R34-90)

A surface that owns a pointer gesture must tell the browser which native pan it
is *not* taking — otherwise the browser reads a horizontal drag as a page scroll
and cancels the drag with `pointercancel`. `touch-action` is a closed
vocabulary (it cannot be a token), enforced by `tools/check-touch-action.mjs`
(in the `doctor` sweep): a sheet may only use a ledgered value.

| Value | Role |
|---|---|
| `none` | a handle that owns the whole drag (map comparison slider, resize grip) — no native pan at all |
| `pan-y` | a surface that owns a horizontal drag (carousel track, side sheet, chart plot) or a vertical scroller — the browser keeps vertical page scroll, horizontal reaches the component |
| `pan-x` | a horizontal-only scroller — the browser keeps horizontal scroll |
| `manipulation` | buttons — allow pan/zoom but drop the double-tap-zoom delay |

Never fall back to the implicit `auto` on a gesture surface. Add a value here
**and** to `LEDGER` in `check-touch-action.mjs` in the same change.

## Gesture lifecycle — start / update / end / cancel (R34-34, R34-91)

Every pointer gesture (pan, pinch, swipe, drag) follows one lifecycle, so a
consumer can reason about any surface the same way:

- **start** — `pointerdown` (or the first pointer of a pinch). Capture the
  pointer (`setPointerCapture`) so the drag survives leaving the element. Emit a
  start event (`contour:dragstart`, `contour:gesture-start`, or the surface's
  existing start event) and pause autoplay.
- **update** — `pointermove`. The surface follows the pointer (translateX/scale)
  and emits an update (`contour:drag`, `contour:chart-zoom`, …). The browser's
  native pan is already excluded by `touch-action` (above).
- **end (commit)** — `pointerup`. Decide commit on **distance OR velocity**
  (a fast flick commits a short drag), then emit the end event
  (`contour:dragend`, `contour:change`, …) and resume autoplay.
- **cancel** — `pointercancel` **or** `lostpointercapture`. The gesture is
  aborted (the browser took it, the tab hid, the element was removed): snap back,
  emit a cancel (`contour:gesture-cancel` or the surface's cancel), and never
  commit. A cancelled gesture must leave the same state as if it never started.

Velocity is `Δposition / Δt` over the last move; only trust it for a real
gesture (≥ one frame), and fall back to distance for an instant release. The
existing drag/zoom surfaces (`contour-drag-handle`, chart pan/pinch, carousel,
side sheet) already follow this; a new gesture surface must too.

## Pull-to-refresh state machine (R34-97)

`contour-pull-to-refresh` runs one explicit machine so a reload never fires
by accident and a navigation gesture is never hijacked:

`idle → pulling → (armed | cancelled) → refreshing → (complete | fail) → idle`

- **threshold** — `threshold` px of *offset* (post-resistance) arms a refresh;
  default 60. Read live, so it is retunable without a re-render.
- **resistance** — `resistance` (0..1, default 0.6) damps the raw drag: a
  higher value resists more. `offset = min(120, dy * resistance)`. Read live.
- **cancel** — `pointercancel`, a drag that reverses (`dy <= 0`), a pull that
  turns into a scroll (`scrollTop > 0`), a non-primary pointer, or a disconnect
  mid-pull all snap back and **never** commit a refresh. A cancelled pull must
  leave the same state as if it never started.
- **settle** — `complete()` / `fail(message)` are the consumer's promise settle
  (the fetch is the consumer's); both clear the offset, `fail` also emits
  `contour:error`. The button (`.c-pull-to-refresh__btn`) is the keyboard path
  and calls the same `_refresh()`, so pointer and keyboard share one machine.

## Announcements

- Reorder emits `contour:move` / `contour:reorder` with from/to.
- Drop emits `contour:drop` with value/label.
- Resize emits `contour:drag` with delta/value.

## Testing

- Pointer, keyboard, touch, cancellation, capture loss, scroll containers
  (R12-10).
