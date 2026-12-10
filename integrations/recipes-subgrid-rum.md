# Recipes: component-internal subgrid (R37-083) + field RUM (R37-085)

## Component-internal subgrid

Page-level layout stays consumer territory; inside a component, subgrid
lets rows align across cards without the component owning the page grid.
Scope it to the component root and name the tracks the component owns.
Mount the rows with `<contour-card>` blocks inside a consumer grid:

```css
.c-card-row {
  display: grid;
  grid-template-columns: subgrid;
}
```

Rules: subgrid only inside a shipped block's own subtree, never to reach
into a sibling component; the parent grid is the consumer's, the tracks
are the component's. Unsupported engines fall back to the component's own
`grid-template-columns` — declare both, subgrid second.

## Field RUM (hand-rolled observers)

Zero-dependency real-user measurement for dashboards: observe paint and
interaction locally, ship aggregates. The lab gate (`web-vitals` audit)
already exists; this recipe is the field counterpart.

```js
// Longtask budget per interaction (mirrors the guide-hydration gate).
const po = new PerformanceObserver((list) => {
  for (const e of list.getEntries()) {
    if (e.duration > 200) navigator.sendBeacon("/rum", JSON.stringify({
      type: "longtask", duration: Math.round(e.duration), at: Date.now(),
    }));
  }
});
po.observe({ entryTypes: ["longtask"] });

// CLS: accumulate layout-shift without attribution cost.
let cls = 0;
new PerformanceObserver((list) => {
  for (const e of list.getEntries()) if (!e.hadRecentInput) cls += e.value;
}).observe({ entryTypes: ["layout-shift"] });
```

Send on `visibilitychange` hidden + `pagehide`, never per-event. Respect
`prefers-reduced-data`: skip the beacon entirely when set.
