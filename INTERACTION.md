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

## Announcements

- Reorder emits `contour:move` / `contour:reorder` with from/to.
- Drop emits `contour:drop` with value/label.
- Resize emits `contour:drag` with delta/value.

## Testing

- Pointer, keyboard, touch, cancellation, capture loss, scroll containers
  (R12-10).
