# Per-component lifecycle & reactivity matrix (R33-09)

Generated from `dist/contour.components.json` + `src/js/wc` (updateMode). One row per shipped block: the observed attributes that drive `render()`, the author-controlled properties, the emitted `contour:*` events, the host-set inputs, and whether the component patches keyed nodes (`updateMode="keyed"`) or rebuilds.

The shared contract (lifecycle order, delegated listeners, controlled vs uncontrolled, leak contract) is in `API-CONTRACTS.md` → *Lifecycle & reactivity contract* and enforced by `tools/audit/wc-contract.mjs` (global reads-but-never-observes arm + arm 5b per-class observed diff).

| block | observed attrs | controlled | events | inputs | mode |
|---|---|---|---|---|---|
| `c-accordion` | `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `persist`, `exclusive`, `cache-key`, `no-cache` | `exclusive`, `items`, `src` | `contour:toggle` | — | rebuild |
| `c-activity` | `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `items`, `src` | `contour:activity-select` | — | rebuild |
| `c-activity-feed` | `items`, `filter`, `unread-only`, `empty`, `loading`, `error`, `labels`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache`, `retry` | `filter`, `items` | `contour:activity-clear`, `contour:activity-filter`, `contour:activity-select` | — | rebuild |
| `c-advanced` | `title` | `title` | `contour:advanced-toggle` | — | rebuild |
| `c-affordance` | `name`, `note`, `demo` | `demo`, `name`, `note` | `contour:affordance-activate` | — | rebuild |
| `c-affordances` | `name`, `title` | `name`, `title` | — | — | rebuild |
| `c-alert` | `title`, `body`, `variant`, `icon`, `closable`, `action`, `actions`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `action`, `actions`, `body`, `closable`, `icon`, `title`, `variant` | `contour:action`, `contour:close` | — | rebuild |
| `c-analysis-stack` | `title`, `heading` | `heading`, `title` | — | — | rebuild |
| `c-anchor` | `href`, `label` | `href`, `label` | — | — | rebuild |
| `c-animation-controls` | `playing`, `speed`, `progress`, `min`, `max`, `caption`, `show-thumb`, `show-thumb-caption`, `loop`, `step`, `markers` | `loop`, `markers`, `max`, `min`, `playing`, `progress`, `speed`, `step` | `contour:loop-change`, `contour:seek`, `contour:speed-change`, `contour:time-change`, `contour:toggle` | — | rebuild |
| `c-annotation` | `label`, `x`, `y` | `label`, `x`, `y` | `contour:drag`, `contour:dragend` | `--annotation-x`, `--annotation-y` | rebuild |
| `c-app` | `title` | `title` | — | — | rebuild |
| `c-app-body` | `title` | `title` | — | — | rebuild |
| `c-avatar` | `name`, `size`, `variant`, `src`, `status` | `name`, `size`, `src`, `status`, `variant` | — | — | rebuild |
| `c-avatar-group` | `items`, `max` | `items`, `max` | — | — | rebuild |
| `c-axis` | `orientation`, `values`, `ticks`, `format`, `locale`, `min`, `max`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `format`, `locale`, `max`, `min`, `orientation`, `src`, `ticks`, `values` | — | `--tick-pos` | rebuild |
| `c-badge` | `variant`, `label`, `size`, `removable` | `label`, `removable`, `size`, `variant` | — | — | rebuild |
| `c-badge-overflow` | `count`, `max` | `count`, `max` | — | — | rebuild |
| `c-banner` | `message`, `variant` | `message`, `variant` | — | — | rebuild |
| `c-basemap-switcher` | `items`, `value`, `label` | `items`, `label`, `value` | `contour:map-style` | — | rebuild |
| `c-bivariate` | `size`, `axis-x`, `axis-y`, `colors`, `selected` | `axisX`, `axisY`, `colors`, `selected`, `size` | `contour:clear`, `contour:select` | `--bv-cell`, `--bv-cols`, `--bv-rows` | rebuild |
| `c-bivariate-legend` | `size`, `axis-x`, `axis-y`, `colors`, `selected` | `axisX`, `axisY`, `colors`, `selected`, `size` | `contour:clear` | `--bv-cell`, `--bv-cols`, `--bv-rows` | rebuild |
| `c-box` | — | — | — | — | rebuild |
| `c-brand` | `name`, `tag` | `name`, `tag` | — | — | rebuild |
| `c-breadcrumb` | `items`, `separator`, `max`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | — | `contour:select` | — | rebuild |
| `c-brownout` | `level` | `level` | — | — | rebuild |
| `c-brush` | `start`, `end`, `min`, `max`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `end`, `max`, `min`, `src`, `start` | `contour:brush`, `contour:brush-end`, `contour:brush-start`, `contour:filter-change` | — | rebuild |
| `c-btn` | `variant`, `size`, `color`, `label`, `disabled`, `href`, `loading`, `title` | `color`, `disabled`, `label`, `size`, `variant` | `contour:activate` | — | rebuild |
| `c-btn-group` | `title` | `title` | `contour:btn-group-change` | — | rebuild |
| `c-calendar` | `value`, `month`, `year`, `range`, `start`, `end` | `end`, `month`, `range`, `start`, `value`, `year` | `contour:change`, `contour:select` | — | rebuild |
| `c-callout` | `variant`, `title`, `icon`, `closable` | `closable`, `icon`, `title`, `variant` | `contour:close` | — | rebuild |
| `c-card` | `title`, `variant`, `heading` | `title`, `variant` | — | — | rebuild |
| `c-carousel` | `items`, `index`, `autoplay`, `paused` | `autoplay`, `index`, `items`, `paused` | `contour:change` | — | rebuild |
| `c-catchment` | `label`, `area`, `center`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `area`, `center`, `label`, `src` | `contour:select` | — | rebuild |
| `c-category` | `items`, `search`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `note`, `limit`, `sort`, `format`, `locale`, `unit`, `cache-key`, `no-cache` | `format`, `items`, `limit`, `locale`, `note`, `sort`, `src`, `unit` | `contour:filter-change`, `contour:select` | — | rebuild |
| `c-changelog` | `src`, `max`, `loading`, `error` | `max`, `src` | — | — | rebuild |
| `c-chart` | `series`, `axis`, `color`, `label`, `legend`, `brownout`, `brownout-level`, `empty`, `loading`, `error`, `retry`, `skeleton`, `zoomable`, `data-table`, `brush`, `brush-min`, `brush-max`, `brush-start`, `brush-end`, `note`, `bucket-count`, `limit-values`, `title`, `cache-key`, `dir`, `src` | `axis`, `brush`, `color`, `label`, `legend`, `note`, `series`, `zoomable` | `contour:cap`, `contour:filter-change`, `contour:select` | `--c`, `--h`, `--w`, `--x` | keyed |
| `c-chart-grid` | `title`, `series`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `series`, `src`, `title` | — | — | keyed |
| `c-check` | `label`, `name`, `value`, `required`, `type`, `checked`, `indeterminate`, `disabled`, `error`, `help` | `checked`, `disabled`, `error`, `help`, `indeterminate`, `label`, `name`, `required`, `type`, `value` | `contour:change`, `contour:input` | — | rebuild |
| `c-checkbox-group` | `legend`, `name`, `options`, `items`, `value`, `required`, `disabled` | `disabled`, `items`, `legend`, `name`, `options`, `required`, `value` | `contour:change` | — | rebuild |
| `c-chip` | `variant`, `key`, `value`, `live` | `key`, `live`, `value`, `variant` | — | — | rebuild |
| `c-cluster` | — | — | — | — | rebuild |
| `c-code` | `title`, `copyable`, `numbered` | `copyable`, `numbered`, `title` | — | — | rebuild |
| `c-code-tabs` | `tabs`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `persist`, `cache-key`, `no-cache` | `src`, `tabs` | — | — | rebuild |
| `c-code-tabs-panel` | — | — | — | — | rebuild |
| `c-color-picker` | `value`, `label`, `disabled`, `required`, `error`, `help`, `alpha`, `presets` | `alpha`, `disabled`, `error`, `help`, `label`, `presets`, `required`, `value` | `contour:change` | — | rebuild |
| `c-column-picker` | `columns`, `label` | `columns`, `label` | `contour:column-toggle` | — | rebuild |
| `c-combobox` | `options`, `items`, `placeholder`, `label`, `value`, `multiple`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `empty`, `skeleton`, `virtual`, `disabled`, `required`, `name`, `cache-key`, `no-cache` | `disabled`, `items`, `label`, `multiple`, `name`, `options`, `placeholder`, `required`, `src`, `value`, `virtual` | `contour:change` | — | rebuild |
| `c-combobox-list` | — | — | — | — | rebuild |
| `c-combobox-option` | — | — | — | — | rebuild |
| `c-command` | `placeholder`, `items`, `recent`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache`, `anchor` | `empty`, `items`, `placeholder`, `recent`, `src` | `contour:select` | — | rebuild |
| `c-command-list` | — | — | — | — | rebuild |
| `c-command-palette` | `open`, `items` | `items`, `open` | `contour:close`, `contour:open`, `contour:select` | — | rebuild |
| `c-compare` | `no`, `text`, `yes`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `no`, `src`, `text`, `yes` | — | — | rebuild |
| `c-comparison` | `divider`, `value`, `before`, `after`, `before-src`, `after-src` | `after`, `afterSrc`, `before`, `beforeSrc`, `divider`, `value` | `contour:drag` | `--comparison-pos` | rebuild |
| `c-compass` | `label`, `needle`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `empty`, `no-cache` | `label`, `needle`, `src` | `contour:bearing` | — | rebuild |
| `c-container` | — | — | — | — | rebuild |
| `c-context-menu` | `items`, `trigger` | `items`, `trigger` | `contour:select` | — | rebuild |
| `c-contour-plot` | `values`, `levels`, `label`, `empty` | `label`, `levels`, `values` | `contour:select` | — | rebuild |
| `c-coordinate` | `value`, `format`, `locale`, `precision`, `live`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `format`, `live`, `locale`, `precision`, `src`, `value` | `contour:copy` | — | rebuild |
| `c-cta` | `title`, `text`, `actions`, `heading` | `actions`, `text`, `title` | — | — | rebuild |
| `c-dash-freshness` | `label`, `value`, `format`, `locale` | `format`, `label`, `locale`, `value` | — | — | rebuild |
| `c-dash-kpi-row` | `items`, `title` | `items` | `contour:select` | — | rebuild |
| `c-dash-shell` | `title` | `title` | — | — | rebuild |
| `c-dash-toolbar` | `title`, `actions` | `actions`, `title` | `contour:dash-action` | — | rebuild |
| `c-dashboard-grid` | `cols`, `gap` | `cols`, `gap` | — | `--dashboard-grid-cols`, `--dashboard-grid-gap` | rebuild |
| `c-data-export` | `data`, `format`, `filename`, `label` | `data`, `filename`, `format`, `label` | `contour:export` | — | rebuild |
| `c-data-grid` | `columns`, `rows`, `page`, `filter`, `page-size`, `resizable`, `virtual`, `row-height`, `selected`, `loading`, `error`, `empty` | `columns`, `empty`, `error`, `filter`, `loading`, `page`, `resizable`, `rows`, `virtual` | `contour:resize`, `contour:select`, `contour:sort` | — | keyed |
| `c-data-quality` | `label`, `completeness`, `freshness`, `accuracy` | `accuracy`, `completeness`, `freshness`, `label` | — | `--dq` | rebuild |
| `c-data-table` | — | — | — | — | rebuild |
| `c-datamark` | `value`, `unit`, `label`, `format`, `locale` | `format`, `label`, `locale`, `unit`, `value` | — | — | rebuild |
| `c-date-picker` | `value`, `range`, `range-start`, `range-end`, `label`, `disabled`, `error`, `help`, `time`, `min`, `max`, `locale`, `required`, `name` | `disabled`, `error`, `help`, `label`, `locale`, `max`, `min`, `range`, `rangeEnd`, `rangeStart`, `time`, `value` | `contour:change` | — | rebuild |
| `c-date-range` | `start`, `end`, `label`, `time`, `min`, `max`, `locale`, `name`, `required`, `disabled` | `disabled`, `end`, `label`, `locale`, `max`, `min`, `name`, `required`, `start`, `time` | `contour:change` | — | rebuild |
| `c-delta` | `value`, `direction`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `direction`, `src`, `value` | — | — | rebuild |
| `c-density-toggle` | `value`, `label` | `label`, `value` | `contour:change` | — | rebuild |
| `c-destructive-hint` | `text` | `text` | — | — | rebuild |
| `c-dialog` | `title`, `size`, `heading`, `open` | `size`, `title` | `contour:close`, `contour:open` | — | rebuild |
| `c-diff` | `before`, `after` | `after`, `before` | `contour:diff-activate` | — | rebuild |
| `c-disclosure` | `summary`, `icon` | `icon`, `summary` | `contour:toggle` | — | rebuild |
| `c-divider` | `label`, `orientation` | `label`, `orientation` | — | — | rebuild |
| `c-do-dont` | `do`, `dont` | `do`, `dont` | `contour:do-dont-activate` | — | rebuild |
| `c-docs-nav` | `items`, `title`, `current`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `empty`, `no-cache` | `items`, `src`, `title` | `contour:docs-nav-select` | — | rebuild |
| `c-docs-shell` | `title`, `lede`, `article`, `heading` | `article`, `lede`, `title` | — | — | rebuild |
| `c-donut` | `value`, `values`, `items`, `label`, `color`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `brownout`, `brownout-level`, `note`, `cache-key`, `no-cache` | `color`, `items`, `label`, `note`, `src`, `value`, `values` | `contour:select` | `--c` | rebuild |
| `c-donut-glyph` | `size`, `value`, `color`, `stroke-width`, `bg-color`, `empty`, `loading`, `error`, `cache-key`, `no-cache`, `retry`, `skeleton`, `src` | `bgColor`, `color`, `size`, `strokeWidth`, `value` | — | — | rebuild |
| `c-dot` | `variant`, `live` | `live`, `variant` | — | — | rebuild |
| `c-drag-handle` | — | — | `contour:drag` | — | rebuild |
| `c-draggable` | — | — | `contour:activate`, `contour:dragend`, `contour:dragstart`, `contour:move` | — | rebuild |
| `c-drawer` | `title`, `body`, `size`, `open` | `body`, `size`, `title` | `contour:close`, `contour:open` | — | rebuild |
| `c-drop-indicator` | `label`, `open` | `label`, `open` | — | — | rebuild |
| `c-drop-zone` | `label` | `label` | `contour:drop` | — | rebuild |
| `c-dropdown` | `label`, `items`, `empty` | `items`, `label` | `contour:select` | — | rebuild |
| `c-elevation` | — | — | — | — | rebuild |
| `c-empty` | `state`, `title`, `body`, `action`, `icon`, `illustration`, `heading` | `action`, `body`, `icon`, `illustration`, `state`, `title` | — | — | rebuild |
| `c-error-boundary` | `fallback`, `error` | `error`, `fallback` | `contour:error` | — | rebuild |
| `c-expandable` | `summary` | `summary` | `contour:toggle` | — | rebuild |
| `c-eyebrow` | — | — | — | — | rebuild |
| `c-fab` | `label`, `icon` | `icon`, `label` | `contour:activate` | — | rebuild |
| `c-faq` | `question`, `answer`, `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `answer`, `items`, `question`, `src` | — | — | rebuild |
| `c-feature` | `index`, `title`, `body`, `heading` | `body`, `index`, `title` | — | — | rebuild |
| `c-feature-inspector` | `title`, `open`, `data`, `actions` | `data`, `open`, `title` | `contour:inspect-action` | — | rebuild |
| `c-field` | `label`, `hint`, `error`, `placeholder`, `type`, `required`, `name`, `value`, `disabled`, `custom-error` | `customError`, `disabled`, `error`, `hint`, `label`, `name`, `placeholder`, `required`, `type`, `value` | `contour:change`, `contour:input`, `contour:invalid` | — | rebuild |
| `c-field-group` | `label`, `hint`, `error`, `required` | `error`, `hint`, `label`, `required` | — | — | rebuild |
| `c-fieldset` | `legend`, `disabled` | `disabled`, `legend` | — | — | rebuild |
| `c-file-tree` | `items` | `items` | — | `--depth` | keyed |
| `c-file-upload` | `label`, `accept`, `multiple`, `progress`, `name` | `accept`, `label`, `multiple`, `name`, `progress` | `contour:change` | — | rebuild |
| `c-filter-bar` | `label`, `divider`, `items`, `input`, `placeholder`, `mode`, `modes`, `scope`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `count`, `clearable`, `cache-key`, `no-cache` | `clearable`, `count`, `divider`, `items`, `label`, `scope`, `src` | `contour:change`, `contour:clear-all`, `contour:input`, `contour:mode-change`, `contour:scope-change` | — | rebuild |
| `c-filter-pill` | `key`, `value`, `removable` | `key`, `removable`, `value` | — | — | rebuild |
| `c-flag` | `variant`, `label` | `label`, `variant` | — | — | rebuild |
| `c-flow-map` | `label`, `nodes`, `flows`, `edges`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `edges`, `flows`, `label`, `nodes`, `src` | — | — | rebuild |
| `c-footer` | `brand`, `note`, `links`, `cols`, `heading` | `brand`, `cols`, `links`, `note` | — | — | rebuild |
| `c-form` | `submitting`, `error`, `summary`, `title`, `submit-label` | `error`, `submitLabel`, `submitting`, `summary`, `title` | `contour:submit` | — | rebuild |
| `c-gauge` | `value`, `min`, `max`, `heading`, `thresholds`, `format`, `locale`, `unit`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `brownout`, `brownout-level`, `no-data-message`, `show-header`, `description`, `cache-key`, `no-cache` | `brownout`, `format`, `heading`, `locale`, `max`, `min`, `src`, `thresholds`, `unit`, `value` | — | — | rebuild |
| `c-geocoder` | `placeholder`, `value`, `results`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `placeholder`, `results`, `src`, `value` | `contour:search`, `contour:select` | — | rebuild |
| `c-header` | `brand`, `brand-href`, `links` | `brand`, `links` | `contour:toggle` | — | rebuild |
| `c-heatmap` | `cells`, `count`, `legend`, `brownout`, `brownout-level`, `empty`, `loading`, `values`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `dir`, `no-cache` | `cells`, `count`, `legend`, `src` | `contour:select` | `--c` | rebuild |
| `c-hexbin` | `label`, `cells`, `width`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `cells`, `label`, `src`, `width` | — | — | rebuild |
| `c-hover-card` | `title`, `content`, `anchor` | `anchor`, `content`, `title` | `contour:close`, `contour:open` | — | rebuild |
| `c-icon` | `name`, `size`, `label` | `label`, `name`, `size` | — | — | rebuild |
| `c-icon-badge` | `icon` | `icon` | — | — | rebuild |
| `c-input` | `type`, `placeholder`, `required`, `value`, `disabled`, `error`, `help`, `label`, `name` | `disabled`, `error`, `help`, `label`, `name`, `placeholder`, `required`, `type`, `value` | `contour:change`, `contour:input` | — | rebuild |
| `c-input-group` | `label`, `placeholder`, `clearable`, `submit`, `value`, `name`, `required`, `disabled` | `clearable`, `disabled`, `label`, `name`, `placeholder`, `required`, `submit`, `value` | `contour:change`, `contour:input` | — | rebuild |
| `c-install` | `command`, `prompt`, `copyable` | `command`, `copyable`, `prompt` | — | — | rebuild |
| `c-instrument` | `rows`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `rows`, `src` | — | — | rebuild |
| `c-isochrone` | `label`, `center`, `rings`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `center`, `label`, `rings`, `src` | — | — | rebuild |
| `c-kbd` | `key` | `key` | — | — | rebuild |
| `c-kpi` | `value`, `label`, `delta`, `direction`, `note`, `variant`, `unit`, `format`, `locale`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `thresholds`, `threshold`, `sparkline`, `polarity`, `cache-key`, `no-cache` | `delta`, `direction`, `format`, `label`, `locale`, `note`, `polarity`, `sparkline`, `threshold`, `thresholds`, `unit`, `value`, `variant` | — | — | rebuild |
| `c-landing-features` | `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `items`, `src` | — | — | rebuild |
| `c-landing-hero` | `actions`, `title`, `text`, `heading`, `preview` | `actions`, `preview`, `text`, `title` | — | — | rebuild |
| `c-layer-panel` | `label`, `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `allow-rename`, `allow-remove`, `allow-duplicate`, `allow-zoom`, `allow-opacity`, `allow-reorder`, `allow-projection`, `cache-key`, `no-cache` | `items`, `label`, `src` | `contour:layer-duplicate`, `contour:layer-opacity`, `contour:layer-projection`, `contour:layer-remove`, `contour:layer-rename`, `contour:layer-reorder`, `contour:layer-visibility`, `contour:layer-zoom` | — | rebuild |
| `c-layer-switch` | `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `items`, `src` | `contour:layer-toggle` | — | rebuild |
| `c-legend` | `title`, `ramp`, `scale`, `items`, `method`, `norm`, `selectable`, `brownout`, `brownout-level`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `glyphs`, `thresholds`, `breaks`, `no-data-color`, `no-data-label`, `size`, `table`, `classification`, `audit`, `continuous`, `ends`, `caption`, `graduated`, `cache-key`, `no-cache` | `graduated`, `items`, `method`, `norm`, `ramp`, `scale`, `selectable`, `src`, `title` | `contour:break-change`, `contour:clear`, `contour:filter-change`, `contour:legend-toggle`, `contour:select`, `contour:style-resolved` | `--c` | rebuild |
| `c-link` | `href`, `label` | `href`, `label` | — | — | rebuild |
| `c-linkish` | — | — | — | — | rebuild |
| `c-live-badge` | `label`, `state`, `live` | `label`, `live`, `state` | — | — | rebuild |
| `c-loading` | `label` | `label` | — | — | rebuild |
| `c-logos` | — | — | — | — | rebuild |
| `c-map-area` | `attribution`, `attribution-mark`, `scale`, `controls`, `style`, `style-name`, `src`, `fallback` | `attribution`, `controls`, `fallback`, `scale` | `contour:error`, `contour:layer-reorder`, `contour:map-attach`, `contour:map-control`, `contour:map-detach`, `contour:map-ready`, `contour:map-style`, `contour:map-viewport` | — | rebuild |
| `c-map-footer` | `brand` | `brand` | — | — | rebuild |
| `c-map-legend` | `items`, `label`, `collapsed` | `collapsed`, `items`, `label` | — | `--c` | rebuild |
| `c-map-panel` | `title` | `title` | — | — | rebuild |
| `c-map-popup` | `title`, `content`, `cluster-count`, `cluster-expanded`, `cluster-items`, `anchor` | `content`, `title` | `contour:close`, `contour:cluster-toggle`, `contour:map-popup-reposition` | — | rebuild |
| `c-map-slot` | `attribution`, `scale`, `chrome` | `attribution`, `chrome`, `scale` | — | — | rebuild |
| `c-mark` | `src`, `icon`, `label` | `icon`, `label`, `src` | — | — | rebuild |
| `c-measure` | `label`, `value`, `point`, `line`, `unit`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `label`, `line`, `point`, `src`, `unit`, `value` | `contour:change` | — | rebuild |
| `c-menu` | `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `items`, `src` | — | — | rebuild |
| `c-meter` | `value`, `label`, `variant`, `min`, `max`, `low`, `high`, `optimum`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `high`, `label`, `low`, `max`, `min`, `optimum`, `src`, `value`, `variant` | — | — | rebuild |
| `c-metrics` | `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `items`, `src` | — | — | rebuild |
| `c-minimap` | `label`, `viewport`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `label`, `src`, `viewport` | `contour:move` | — | rebuild |
| `c-notification-center` | `count`, `items`, `color` | `color`, `count`, `items` | `contour:read`, `contour:select` | — | rebuild |
| `c-number-field` | `value`, `min`, `max`, `step`, `label`, `disabled`, `error`, `help` | `disabled`, `error`, `help`, `label`, `max`, `min`, `step`, `value` | `contour:change` | — | rebuild |
| `c-offline` | `status`, `label` | `label`, `status` | — | — | rebuild |
| `c-pager` | `prev`, `next` | `next`, `prev` | — | — | rebuild |
| `c-pagination` | `pages`, `current`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `persist`, `cache-key`, `no-cache` | `current`, `pages`, `src` | — | — | rebuild |
| `c-palette-editor` | `colors` | `colors` | `contour:add`, `contour:change`, `contour:remove` | — | rebuild |
| `c-panel` | `title`, `subtitle`, `status`, `heading`, `collapsible`, `collapsed`, `flush` | `collapsed`, `collapsible`, `flush`, `status`, `subtitle`, `title` | `contour:collapse` | — | rebuild |
| `c-pill` | `label`, `live`, `variant` | `label`, `live`, `variant` | — | — | rebuild |
| `c-pivot` | `rows`, `columns`, `values`, `data`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `filter`, `aggregate`, `cache-key`, `no-cache` | `aggregate`, `columns`, `data`, `filter`, `rows`, `src`, `values` | `contour:aggregate`, `contour:filter`, `contour:filter-change`, `contour:select`, `contour:sort` | — | rebuild |
| `c-plate` | — | — | — | — | rebuild |
| `c-popover` | `title`, `content`, `anchor` | `content`, `title` | — | — | rebuild |
| `c-pressable` | `disabled`, `label` | `disabled` | `contour:activate` | — | rebuild |
| `c-price` | `value`, `format`, `locale` | `format`, `locale`, `value` | — | — | rebuild |
| `c-pricing` | — | — | — | — | rebuild |
| `c-progress` | `value`, `label`, `min`, `max`, `paused`, `pausable` | `label`, `max`, `min`, `pausable`, `paused`, `value` | `contour:change` | `--progress` | rebuild |
| `c-prose` | — | — | — | — | rebuild |
| `c-provenance` | `source`, `confidence`, `resolution`, `coverage`, `warning`, `methodology` | `confidence`, `coverage`, `methodology`, `resolution`, `source`, `warning` | — | — | rebuild |
| `c-pull-to-refresh` | `threshold` | `threshold` | `contour:error`, `contour:refresh` | `--ptr-offset` | rebuild |
| `c-pullquote` | `quote`, `name` | `name`, `quote` | — | — | rebuild |
| `c-purity-ring` | `size`, `hue`, `concentration`, `color`, `uncertainty`, `time-step`, `time-steps`, `empty`, `loading`, `error`, `cache-key`, `no-cache`, `retry`, `skeleton`, `src` | `color`, `concentration`, `hue`, `size`, `timeStep`, `timeSteps`, `uncertainty` | — | — | rebuild |
| `c-query-builder` | `query`, `fields` | `fields`, `query` | `contour:change` | — | rebuild |
| `c-radio` | `label`, `name`, `value`, `required`, `checked`, `disabled`, `error`, `help` | `checked`, `disabled`, `error`, `help`, `label`, `name`, `required`, `value` | `contour:change`, `contour:input` | — | rebuild |
| `c-radio-list` | `items`, `options`, `name`, `value`, `required`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `dir`, `no-cache` | `items`, `name`, `options`, `required`, `src`, `value` | `contour:change`, `contour:input` | — | rebuild |
| `c-range` | `min`, `max`, `value`, `low`, `high`, `range`, `sparkline`, `label`, `disabled`, `error`, `help`, `name`, `step` | `disabled`, `error`, `help`, `label`, `max`, `min`, `name`, `step`, `value` | `contour:change`, `contour:input` | `--fill` | rebuild |
| `c-range-scale` | `label`, `ticks` | `label`, `ticks` | `contour:range-change` | — | rebuild |
| `c-rating` | `value`, `max`, `color`, `readonly`, `disabled`, `name` | `color`, `disabled`, `max`, `name`, `readonly`, `value` | `contour:change` | — | rebuild |
| `c-readout` | `rows`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `format`, `locale`, `unit`, `precision`, `cache-key`, `no-cache` | `format`, `locale`, `precision`, `rows`, `src` | — | — | rebuild |
| `c-recipe` | `title`, `body`, `canvas`, `heading`, `url`, `tags`, `head`, `index` | `body`, `canvas`, `head`, `index`, `tags`, `title`, `url` | — | — | rebuild |
| `c-reference-rule` | `value`, `direction`, `label`, `band` | `band`, `direction`, `label`, `value` | — | — | rebuild |
| `c-reserved` | `title` | `title` | — | — | rebuild |
| `c-resizable` | `direction`, `value` | `direction`, `value` | `contour:resize` | — | rebuild |
| `c-resize-handle` | — | — | `contour:resize` | — | rebuild |
| `c-resize-observer` | `debounce` | `debounce` | `contour:resize` | — | rebuild |
| `c-responsive-content` | `breakpoint` | `breakpoint` | — | — | rebuild |
| `c-row` | — | — | — | — | rebuild |
| `c-row-action` | `label`, `disabled` | `disabled`, `label` | `contour:activate` | — | rebuild |
| `c-saved-view` | `name`, `updated`, `source`, `active` | `active`, `name`, `source`, `updated` | `contour:apply`, `contour:remove` | — | rebuild |
| `c-scale-bar` | `label`, `value`, `distance`, `resolution`, `latitude`, `zoom`, `units`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `distance`, `label`, `latitude`, `resolution`, `src`, `value`, `zoom` | — | — | rebuild |
| `c-scheme-toggle` | — | — | `contour:theme-change` | — | rebuild |
| `c-scrim` | — | — | — | — | rebuild |
| `c-scroll-area` | `title` | `title` | — | — | rebuild |
| `c-search-field` | `value`, `placeholder`, `label`, `name`, `required`, `disabled` | `disabled`, `label`, `name`, `placeholder`, `required`, `value` | `contour:change`, `contour:input` | — | rebuild |
| `c-search-trigger` | `label`, `shortcut` | `label`, `shortcut` | — | — | rebuild |
| `c-section-head` | `title`, `desc`, `heading` | `desc`, `title` | — | — | rebuild |
| `c-segmented` | `options`, `items`, `selected`, `label`, `value` | `items`, `label`, `options`, `selected`, `value` | — | — | rebuild |
| `c-select` | `options`, `items`, `required`, `label`, `placeholder`, `disabled`, `error`, `help`, `value`, `name`, `multiple`, `autocomplete` | `autocomplete`, `disabled`, `error`, `help`, `items`, `label`, `multiple`, `name`, `options`, `placeholder`, `required`, `value` | `contour:change`, `contour:input` | — | rebuild |
| `c-selection-group` | `selected`, `mode` | `mode`, `selected` | `contour:selection` | — | rebuild |
| `c-sheet` | `title`, `body`, `size`, `open` | `body`, `size`, `title` | `contour:close`, `contour:open` | — | rebuild |
| `c-shortcut` | `key`, `label` | `key`, `label` | `contour:activate` | — | rebuild |
| `c-shortcut-list` | `title` | `title` | — | — | rebuild |
| `c-shortcut-overlay` | `title`, `open`, `keybind` | `keybind`, `open`, `title` | `contour:close`, `contour:open` | — | rebuild |
| `c-shortcut-panel` | `title` | `title` | — | — | rebuild |
| `c-shortcut-row` | `desc`, `key` | `desc`, `key` | — | — | rebuild |
| `c-showcase` | `title`, `text`, `media`, `reverse`, `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `heading`, `cache-key`, `no-cache` | `items`, `media`, `reverse`, `src`, `text`, `title` | `contour:showcase-activate` | — | rebuild |
| `c-side-sheet` | `open`, `side`, `title`, `mode`, `size` | `mode`, `open`, `side`, `size`, `title` | `contour:close`, `contour:open` | `--sheet-swipe-x` | rebuild |
| `c-sidebar` | `title`, `items`, `collapsed` | `collapsed`, `items`, `title` | `contour:toggle` | — | rebuild |
| `c-skeleton` | `size`, `shimmer` | `shimmer`, `size` | — | — | rebuild |
| `c-skeleton-group` | `count`, `size`, `shimmer` | `count`, `shimmer`, `size` | — | — | rebuild |
| `c-skip-link` | `href`, `label` | `href`, `label` | — | — | rebuild |
| `c-small-multiples` | `columns`, `label` | `columns`, `label` | — | `--sm-cols` | rebuild |
| `c-sortable-list` | `items`, `order`, `reveal` | `items`, `order`, `reveal` | `contour:move`, `contour:reorder`, `contour:row-action` | `--reveal-w`, `--reveal-x` | rebuild |
| `c-sparkline` | `points`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `points`, `src` | `contour:select` | — | rebuild |
| `c-sparkline-glyph` | `size`, `points`, `color`, `stroke-width`, `bg-color`, `empty`, `loading`, `error`, `cache-key`, `no-cache`, `retry`, `skeleton`, `src` | `bgColor`, `color`, `points`, `size`, `strokeWidth` | — | — | rebuild |
| `c-spatial-filter` | `modes`, `mode`, `active`, `bounds`, `operator`, `loading`, `error`, `retry`, `cache-key`, `skeleton`, `src` | `active`, `bounds`, `mode`, `modes`, `operator` | `contour:clear`, `contour:draw-start`, `contour:spatial-filter` | — | rebuild |
| `c-spinner` | `size` | `size` | — | — | rebuild |
| `c-split-button` | `label`, `menu`, `empty` | `label`, `menu` | `contour:activate`, `contour:select`, `contour:toggle` | — | rebuild |
| `c-split-map` | — | — | — | — | rebuild |
| `c-split-pane` | — | — | — | — | rebuild |
| `c-split-view` | `direction`, `value`, `left-label`, `right-label` | `direction`, `value` | `contour:split-change` | — | rebuild |
| `c-stack` | — | — | — | — | rebuild |
| `c-stacked-bar` | `segments`, `values`, `colors`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `max`, `no-cache` | `colors`, `max`, `segments`, `src`, `values` | — | — | rebuild |
| `c-stat` | `value`, `label`, `delta`, `unit`, `format`, `locale`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `delta`, `format`, `label`, `locale`, `src`, `unit`, `value` | — | — | rebuild |
| `c-status-light` | `status`, `label` | `label`, `status` | — | — | rebuild |
| `c-stepper` | `steps`, `current` | `current`, `steps` | `contour:step-change` | — | rebuild |
| `c-steps` | `steps`, `current`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `heading`, `cache-key`, `no-cache` | `current`, `src`, `steps` | `contour:step-activate`, `contour:step-change` | — | rebuild |
| `c-streaming-chart` | `line`, `dot`, `values`, `interval`, `pause`, `brownout`, `brownout-level`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `dot`, `interval`, `line`, `pause`, `src` | `contour:stream-state`, `contour:tick` | — | keyed |
| `c-style-panel` | `title`, `layers`, `layer`, `single`, `classification`, `palette`, `breaks`, `opacity`, `n`, `colors`, `property` | `breaks`, `classification`, `layers`, `opacity`, `palette`, `title` | `contour:break-change`, `contour:layer-opacity`, `contour:style-resolved` | — | rebuild |
| `c-style-switcher` | `items`, `value` | `items`, `value` | `contour:change` | — | rebuild |
| `c-survey` | `date`, `instrument`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `date`, `instrument`, `src` | — | — | rebuild |
| `c-swatch` | `color`, `selected`, `label` | `color`, `label`, `selected` | `contour:select` | `--swatch-color` | rebuild |
| `c-switch` | `label`, `required`, `checked`, `disabled`, `error`, `help` | `checked`, `disabled`, `error`, `help`, `label`, `required` | `contour:change`, `contour:input` | — | rebuild |
| `c-table` | `columns`, `rows`, `page`, `page-size`, `sort`, `sort-dir`, `virtual`, `title`, `selected`, `empty`, `loading`, `error`, `retry`, `skeleton`, `persist`, `density`, `visible-columns`, `cache-key`, `lazy`, `no-cache`, `refresh`, `src`, `timeout` | `columns`, `page`, `pageSize`, `rows` | `contour:activate`, `contour:filter-change`, `contour:hover`, `contour:leave`, `contour:page`, `contour:retry`, `contour:select`, `contour:sort`, `contour:zoom` | — | keyed |
| `c-table-wrap` | — | — | — | — | rebuild |
| `c-tabs` | `tabs`, `items`, `autoplay`, `pause`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `persist`, `orientation`, `closable`, `cache-key`, `no-cache` | `autoplay`, `closable`, `orientation`, `pause`, `src`, `tabs` | `contour:close` | — | rebuild |
| `c-tabs-panel` | — | — | — | — | rebuild |
| `c-tag` | `label`, `removable`, `variant`, `live` | `label`, `live`, `removable`, `variant` | — | — | rebuild |
| `c-tags-input` | `value`, `placeholder`, `disabled`, `error`, `help`, `required`, `max` | `disabled`, `error`, `help`, `max`, `placeholder`, `required`, `value` | `contour:add`, `contour:remove` | — | rebuild |
| `c-testimonial` | `quote`, `name`, `role` | `name`, `quote`, `role` | — | — | rebuild |
| `c-textarea` | `placeholder`, `required`, `disabled`, `error`, `help`, `value`, `name`, `label` | `disabled`, `error`, `help`, `label`, `name`, `placeholder`, `required`, `value` | `contour:change`, `contour:input` | — | rebuild |
| `c-theme-scope` | `title` | `title` | — | — | rebuild |
| `c-threshold` | `label`, `norm`, `state`, `value`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `label`, `norm`, `src`, `state`, `value` | `contour:filter-change` | `--target`, `--value` | rebuild |
| `c-time-picker` | `value`, `label`, `disabled`, `error`, `help` | `disabled`, `error`, `help`, `label`, `value` | `contour:change` | — | rebuild |
| `c-time-range` | `label`, `value`, `ticks`, `required`, `disabled` | `disabled`, `label`, `required`, `ticks`, `value` | `contour:time-range-change` | — | rebuild |
| `c-time-series` | `values`, `points`, `series`, `series-style`, `title`, `brownout`, `brownout-level`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `note`, `cache-key`, `no-cache` | `note`, `points`, `series`, `src`, `values` | `contour:select` | — | rebuild |
| `c-time-slider` | `label`, `value`, `min`, `max`, `loop`, `speed`, `speeds`, `show-loop`, `loop-label`, `current-time`, `time-format`, `is-playing`, `play-label`, `pause-label`, `time-label`, `speed-label` | `currentTime`, `distance`, `isPlaying`, `label`, `latitude`, `loop`, `loopLabel`, `max`, `min`, `pauseLabel`, `playLabel`, `resolution`, `showLoop`, `speed`, `speedLabel`, `speeds`, `src`, `timeFormat`, `timeLabel`, `value` | `contour:loop-change`, `contour:pause`, `contour:play`, `contour:speed-change`, `contour:time-change` | — | rebuild |
| `c-timeline` | `items`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `items`, `src` | `contour:select` | — | rebuild |
| `c-toast` | `message`, `variant`, `duration`, `action`, `icon` | `action`, `duration`, `message`, `variant` | `contour:close`, `contour:toast-action` | `--toast-ms` | rebuild |
| `c-toast-host` | — | — | `contour:close` | — | rebuild |
| `c-toc` | `title`, `items`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `empty`, `no-cache` | `items`, `src`, `title` | `contour:select` | — | rebuild |
| `c-toolbar` | `title`, `actions`, `overflow` | `actions`, `overflow`, `title` | `contour:activate` | — | rebuild |
| `c-tooltip` | `text`, `anchor`, `delay`, `trigger` | `anchor`, `delay`, `text`, `trigger` | — | — | rebuild |
| `c-tour` | `steps`, `current`, `open`, `persist`, `id` | `current`, `open`, `persist`, `steps` | `contour:close`, `contour:step-change` | — | rebuild |
| `c-tree` | `items`, `virtual`, `item-height`, `empty`, `loading`, `error`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `persist`, `selectable`, `cache-key`, `no-cache`, `density` | `items`, `src` | `contour:select` | — | keyed |
| `c-tree-grid` | `items`, `rows`, `expanded`, `loading`, `error`, `empty` | `empty`, `error`, `expanded`, `items`, `loading`, `rows` | `contour:select`, `contour:toggle` | `--tree-depth` | keyed |
| `c-version` | `options`, `items`, `value`, `name` | `items`, `name`, `options`, `value` | `contour:change`, `contour:input` | — | rebuild |
| `c-version-banner` | `message`, `link`, `href`, `dismissible` | `dismissible`, `href`, `link`, `message` | `contour:close` | — | rebuild |
| `c-virtual-list` | `items`, `item-height`, `orientation`, `sticky` | `items`, `orientation`, `sticky` | `contour:select` | — | keyed |
| `c-widget-state` | `loading`, `error`, `empty`, `retry`, `src`, `lazy`, `refresh`, `timeout`, `skeleton`, `cache-key`, `no-cache` | `empty`, `error`, `loading`, `retry`, `src` | — | — | rebuild |
| `c-workspace-shell` | — | — | — | — | rebuild |

Total: 258 blocks; 9 keyed, 249 rebuild.

## Notification center — eviction and identity policy (R34-57)

`contour-notification-center` renders a notification list from a JSON `items`
attribute, or from authored `.c-notification-center__item` children (which take
precedence). The component owns the *rendering* contract; the host owns the
*source list* and its lifetime. The policy the two sides share:

- **Limit / windowing.** The list renders the first window (`_notifShown`,
  default 50) and a "show more" control reveals the rest, so a long list's DOM
  stays bounded. The host caps the source array; the center never grows it.
- **Identity.** Items are positional — there is no `id` field and identity is the
  array index. A consumer that needs stable identity across refreshes keeps its
  own `id` in the source object and re-orders the array; replacing the array
  replaces identity wholesale (the center does not diff by key).
- **Read / unread.** An item's `read` boolean drives the `is-read` class and
  `data-read`; `current` marks the active item (`aria-current`). Read state is
  host-owned data, not component state — the center reflects it, it does not
  store it.
- **Priority.** There is no priority field; order is array order. A host that
  needs priority sorts the array before assigning `items`.
- **Clear scope.** *Dismiss* (`contour:close`-shaped row action) removes the item
  from the host's list; *archive* keeps it out of the list without the dismiss
  semantics. Both are per-item, keyboard-reachable, and the host re-renders with
  the item removed — the center holds no hidden copy.
- **Malformed payload.** A non-array `items` is an error state (`role="alert"`),
  never a silent empty panel.
