# Recipes: annotations, scrollytelling, print (R37-049/053/054)

## Map-anchored annotation threads (R37-049)

Blocks and events already exist (`c-annotation`, `contour-annotation`);
this recipe is the composition: anchor a thread to a map coordinate,
render the thread in a panel, keep the anchor synced to the viewport.

```html
<contour-map-area id="map"></contour-map-area>
<contour-annotation anchor-x="-0.1276" anchor-y="51.5074" kind="note">
  <span class="c-annotation__label">Depot gate — check opening hours</span>
</contour-annotation>
```

Listen for `contour:annotation-action` on the annotation and the map
viewport events on the map; reposition the anchor chip from the
viewport event (the engine owns projection, Contour owns the chrome).
Threads persist as consumer data — Contour renders, the consumer stores.

## Scrollytelling (R37-053)

Sticky map + scrolling steps. The map stays pinned; steps scroll past
and drive the viewport through the seam (`flyTo`/`jumpTo` on
`contour-map-area`). Page chrome (header, rail) stays consumer-owned —
this recipe styles only the stage/steps split.

```html
<section class="c-scrolly">
  <div class="c-scrolly__stage">
    <contour-map-area id="story-map"></contour-map-area>
  </div>
  <div class="c-scrolly__steps">
    <article class="c-scrolly__step" data-view="city">…</article>
    <article class="c-scrolly__step" data-view="depot">…</article>
  </div>
</section>
```

An IntersectionObserver on `.c-scrolly__step` (threshold 0.6) calls the
seam; `prefers-reduced-motion` switches `flyTo` to `jumpTo`. The stage
is `position: sticky` — never `fixed` — so print and narrow viewports
degrade to a stacked document.

## Print recipe for dashboards/maps (R37-054)

Template-level CSS, not shipped base: expand collapsed panels, pin the
map to a static viewport image or its last rendered canvas, and repeat
table heads. The shipped `@media print` in `base.css` already forces
the light scheme and strips chrome; dashboards add:

```css
@media print {
  .c-dash-shell { display: block; }
  .c-panel[hidden], .c-sheet { display: block !important; }
  .c-map-area { break-inside: avoid; }
  .c-table thead { display: table-header-group; }
}
```

Maps print their last painted frame; a consumer who needs tiles on
paper supplies a static image fallback behind the canvas.
