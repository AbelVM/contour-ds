# Motion

Section `motion` — marker `05`, position 6 of 27 in the guide.
Generated from `index.html`; prose quoted, counts from the inventory, no URL (the project is
private until v1.0). See `index.json` for the whole set and the shared statement.

## What the guide says

Motion that decelerates, never bounces. Exponential easing for entrances, tight linear curves for continuous motion, and a hard stop for anything the user did not ask for. Every animation respects prefers-reduced-motion.

Equivalent contour-* elements are catalogued in §22.

prefers-reduced-motion is an operating-system setting, so it is not the mechanism WCAG 2.2.2 asks for: a reader cannot reach it for one part of one page, and most have never opened it. [data-motion] is the page's own switch. paused holds every animation in its scope on the frame it is on — a spinner stays mid-rotation and still means working. running overrides the media query; leaving the attribute unset gives the choice back to the system.

The same attribute is the seam for content that updates on a timer: when a live region stops being live, the producer that polls it should set data-motion="paused" too, because 2.2.2 covers auto-updating information, not only motion.

Hover, focus and press. Anything that must feel instantaneous.

State changes on surfaces: border, background, transform.

Entrances, reveals and anything that moves the eye across a gap.

The same blocks as elements. Attributes are the canonical wire format; the full catalogue, with every element and its reactivity, is in Web components.

## Subsections

- Motion a reader can stop
- Button press
- Button press
- Web components

## Blocks documented here

16 block(s). Their facts live in `../contour.components.json`;
only the names are here, because the same figure in two files is how a document
starts disagreeing with itself.

- `.c-animation-controls`
- `.c-badge`
- `.c-btn`
- `.c-card`
- `.c-cluster`
- `.c-dot`
- `.c-eyebrow`
- `.c-icon-badge`
- `.c-kbd`
- `.c-pill`
- `.c-range`
- `.c-row`
- `.c-section-head`
- `.c-segmented`
- `.c-skeleton`
- `.c-spinner`

---

Source `index.html` @ `d6111a3bd9ba9ebc` · last committed 2026-11-28T09:50:39+01:00 · no URL: the project is private until v1.0.
