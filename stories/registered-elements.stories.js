import { expect } from "storybook/test";
import "../dist/wc/content.mjs";
import "../dist/wc/dashboard.mjs";
import "../dist/wc/data.mjs";
import "../dist/wc/docs.mjs";
import "../dist/wc/feedback.mjs";
import "../dist/wc/forms.mjs";
import "../dist/wc/interaction.mjs";
import "../dist/wc/layout.mjs";
import "../dist/wc/map.mjs";
import "../dist/wc/misc.mjs";
import "../dist/wc/navigation.mjs";
import "../dist/wc/registration.mjs";
import "../dist/wc/shadow.mjs";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";
import "../dist/wc/ui-menus.mjs";
import "../dist/wc/ui-overlays.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-data.mjs";
import "../dist/contour.css";
import { applyFixture, fixtureArgs } from "./fixtures.js";
import { controlsForTag } from "./metadata.js";

export default {
  title: "Contour/Elements",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "todo" },
    issue: "SB-04a",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "generated catalogue spans incomplete contexts",
      mitigation: "promote mature elements to focused stories",
      review: "2026-12-02",
    },
  },
};

function makeStory(tag) {
  return {
    args: fixtureArgs(tag),
    argTypes: controlsForTag(tag),
    render: (args) => {
      const element = applyFixture(document.createElement(tag), tag);
      for (const [name, value] of Object.entries(args)) {
        if (value === undefined) continue;
        element.setAttribute(name, String(value));
      }
      return element;
    },
    play: async ({ canvasElement }) => {
      const element = canvasElement.querySelector(tag);
      await expect(element).toBeTruthy();
      // Universal liveness (R34-132): the generic smoke must prove the element
      // actually UPGRADED, not merely that a tag is present — otherwise a family
      // that failed to register would pass as an empty, inert shell. The WC
      // modules are imported before render, so the definition exists by the time
      // the element is in the canvas. Per-element interaction stays with focused
      // stories (the a11yTodo mitigation); this assertion is safe across every
      // registered tag.
      await expect(customElements.get(tag)).toBeTruthy();
      if (Object.keys(fixtureArgs(tag)).length) {
        await expect(element.textContent).not.toMatch(/no data/i);
      }
    },
  };
}

export const Accordion = { ...makeStory("contour-accordion"), parameters: { contour: { maturity: "complete-widget" } } };
export const Activity = { ...makeStory("contour-activity"), parameters: { contour: { maturity: "complete-widget" } } };
export const ActivityFeed = { ...makeStory("contour-activity-feed"), parameters: { contour: { maturity: "complete-widget" } } };
export const Advanced = { ...makeStory("contour-advanced"), parameters: { contour: { maturity: "complete-widget" } } };
export const Affordance = { ...makeStory("contour-affordance"), parameters: { contour: { maturity: "complete-widget" } } };
export const Affordances = { ...makeStory("contour-affordances"), parameters: { contour: { maturity: "complete-widget" } } };
export const Alert = { ...makeStory("contour-alert"), parameters: { contour: { maturity: "complete-widget" } } };
export const AnalysisStack = { ...makeStory("contour-analysis-stack"), parameters: { contour: { maturity: "complete-widget" } } };
export const Anchor = { ...makeStory("contour-anchor"), parameters: { contour: { maturity: "complete-widget" } } };
export const AnimationControls = { ...makeStory("contour-animation-controls"), parameters: { contour: { maturity: "complete-widget" } } };
export const Annotation = { ...makeStory("contour-annotation"), parameters: { contour: { maturity: "complete-widget" } } };
export const AnnotationList = { ...makeStory("contour-annotation-list"), parameters: { contour: { maturity: "complete-widget" } } };
export const App = { ...makeStory("contour-app"), parameters: { contour: { maturity: "composition" } } };
export const AppBody = { ...makeStory("contour-app-body"), parameters: { contour: { maturity: "composition" } } };
export const Avatar = { ...makeStory("contour-avatar"), parameters: { contour: { maturity: "complete-widget" } } };
export const AvatarGroup = { ...makeStory("contour-avatar-group"), parameters: { contour: { maturity: "complete-widget" } } };
export const Axis = { ...makeStory("contour-axis"), parameters: { contour: { maturity: "complete-widget" } } };
export const Badge = { ...makeStory("contour-badge"), parameters: { contour: { maturity: "complete-widget" } } };
export const BadgeOverflow = { ...makeStory("contour-badge-overflow"), parameters: { contour: { maturity: "complete-widget" } } };
export const Banner = { ...makeStory("contour-banner"), parameters: { contour: { maturity: "complete-widget" } } };
export const BasemapSwitcher = { ...makeStory("contour-basemap-switcher"), parameters: { contour: { maturity: "complete-widget" } } };
export const Bivariate = { ...makeStory("contour-bivariate"), parameters: { contour: { maturity: "complete-widget" } } };
export const BivariateLegend = { ...makeStory("contour-bivariate-legend"), parameters: { contour: { maturity: "complete-widget" } } };
export const Box = { ...makeStory("contour-box"), parameters: { contour: { maturity: "primitive" } } };
export const Brand = { ...makeStory("contour-brand"), parameters: { contour: { maturity: "complete-widget" } } };
export const Breadcrumb = { ...makeStory("contour-breadcrumb"), parameters: { contour: { maturity: "complete-widget" } } };
export const Brownout = { ...makeStory("contour-brownout"), parameters: { contour: { maturity: "scaffold" } } };
export const Brush = { ...makeStory("contour-brush"), parameters: { contour: { maturity: "complete-widget" } } };
export const Btn = { ...makeStory("contour-btn"), parameters: { contour: { maturity: "complete-widget" } } };
export const BtnGroup = { ...makeStory("contour-btn-group"), parameters: { contour: { maturity: "complete-widget" } } };
export const Calendar = { ...makeStory("contour-calendar"), parameters: { contour: { maturity: "complete-widget" } } };
export const Callout = { ...makeStory("contour-callout"), parameters: { contour: { maturity: "complete-widget" } } };
export const Card = { ...makeStory("contour-card"), parameters: { contour: { maturity: "complete-widget" } } };
export const Carousel = { ...makeStory("contour-carousel"), parameters: { contour: { maturity: "complete-widget" } } };
export const Catchment = { ...makeStory("contour-catchment"), parameters: { contour: { maturity: "complete-widget" } } };
export const Category = { ...makeStory("contour-category"), parameters: { contour: { maturity: "complete-widget" } } };
export const Changelog = { ...makeStory("contour-changelog"), parameters: { contour: { maturity: "complete-widget" } } };
export const Chart = { ...makeStory("contour-chart"), parameters: { contour: { maturity: "complete-widget" } } };
export const ChartGrid = { ...makeStory("contour-chart-grid"), parameters: { contour: { maturity: "complete-widget" } } };
export const Check = { ...makeStory("contour-check"), parameters: { contour: { maturity: "complete-widget" } } };
export const CheckboxGroup = { ...makeStory("contour-checkbox-group"), parameters: { contour: { maturity: "complete-widget" } } };
export const Chip = { ...makeStory("contour-chip"), parameters: { contour: { maturity: "complete-widget" } } };
export const ChoroplethLegend = { ...makeStory("contour-choropleth-legend"), parameters: { contour: { maturity: "complete-widget" } } };
export const Cluster = { ...makeStory("contour-cluster"), parameters: { contour: { maturity: "primitive" } } };
export const Code = { ...makeStory("contour-code"), parameters: { contour: { maturity: "complete-widget" } } };
export const CodeTabs = { ...makeStory("contour-code-tabs"), parameters: { contour: { maturity: "complete-widget" } } };
export const ColorPicker = { ...makeStory("contour-color-picker"), parameters: { contour: { maturity: "complete-widget" } } };
export const ColumnPicker = { ...makeStory("contour-column-picker"), parameters: { contour: { maturity: "complete-widget" } } };
export const Combobox = { ...makeStory("contour-combobox"), parameters: { contour: { maturity: "complete-widget" } } };
export const Command = { ...makeStory("contour-command"), parameters: { contour: { maturity: "complete-widget" } } };
export const CommandPalette = { ...makeStory("contour-command-palette"), parameters: { contour: { maturity: "complete-widget" } } };
export const Compare = { ...makeStory("contour-compare"), parameters: { contour: { maturity: "complete-widget" } } };
export const Comparison = { ...makeStory("contour-comparison"), parameters: { contour: { maturity: "complete-widget" } } };
export const Compass = { ...makeStory("contour-compass"), parameters: { contour: { maturity: "complete-widget" } } };
export const Container = { ...makeStory("contour-container"), parameters: { contour: { maturity: "primitive" } } };
export const ContextMenu = { ...makeStory("contour-context-menu"), parameters: { contour: { maturity: "complete-widget" } } };
export const ContourPlot = { ...makeStory("contour-contour-plot"), parameters: { contour: { maturity: "complete-widget" } } };
export const Coordinate = { ...makeStory("contour-coordinate"), parameters: { contour: { maturity: "complete-widget" } } };
export const Cta = { ...makeStory("contour-cta"), parameters: { contour: { maturity: "complete-widget" } } };
export const DashFreshness = { ...makeStory("contour-dash-freshness"), parameters: { contour: { maturity: "complete-widget" } } };
export const DashKpiRow = { ...makeStory("contour-dash-kpi-row"), parameters: { contour: { maturity: "composition" } } };
export const DashShell = { ...makeStory("contour-dash-shell"), parameters: { contour: { maturity: "composition" } } };
export const DashToolbar = { ...makeStory("contour-dash-toolbar"), parameters: { contour: { maturity: "composition" } } };
export const DashboardGrid = { ...makeStory("contour-dashboard-grid"), parameters: { contour: { maturity: "complete-widget" } } };
export const DataExport = { ...makeStory("contour-data-export"), parameters: { contour: { maturity: "complete-widget" } } };
export const DataGrid = { ...makeStory("contour-data-grid"), parameters: { contour: { maturity: "complete-widget" } } };
export const DataQuality = { ...makeStory("contour-data-quality"), parameters: { contour: { maturity: "complete-widget" } } };
export const DataTable = { ...makeStory("contour-data-table"), parameters: { contour: { maturity: "complete-widget" } } };
export const Datamark = { ...makeStory("contour-datamark"), parameters: { contour: { maturity: "complete-widget" } } };
export const DatePicker = { ...makeStory("contour-date-picker"), parameters: { contour: { maturity: "complete-widget" } } };
export const DateRange = { ...makeStory("contour-date-range"), parameters: { contour: { maturity: "complete-widget" } } };
export const Delta = { ...makeStory("contour-delta"), parameters: { contour: { maturity: "complete-widget" } } };
export const DensityToggle = { ...makeStory("contour-density-toggle"), parameters: { contour: { maturity: "complete-widget" } } };
export const DestructiveHint = { ...makeStory("contour-destructive-hint"), parameters: { contour: { maturity: "complete-widget" } } };
export const Dialog = { ...makeStory("contour-dialog"), parameters: { contour: { maturity: "complete-widget" } } };
export const Diff = { ...makeStory("contour-diff"), parameters: { contour: { maturity: "complete-widget" } } };
export const Disclosure = { ...makeStory("contour-disclosure"), parameters: { contour: { maturity: "complete-widget" } } };
export const Divider = { ...makeStory("contour-divider"), parameters: { contour: { maturity: "primitive" } } };
export const DoDont = { ...makeStory("contour-do-dont"), parameters: { contour: { maturity: "complete-widget" } } };
export const DocsNav = { ...makeStory("contour-docs-nav"), parameters: { contour: { maturity: "composition" } } };
export const DocsShell = { ...makeStory("contour-docs-shell"), parameters: { contour: { maturity: "composition" } } };
export const Donut = { ...makeStory("contour-donut"), parameters: { contour: { maturity: "complete-widget" } } };
export const DonutGlyph = { ...makeStory("contour-donut-glyph"), parameters: { contour: { maturity: "complete-widget" } } };
export const Dot = { ...makeStory("contour-dot"), parameters: { contour: { maturity: "complete-widget" } } };
export const DragHandle = { ...makeStory("contour-drag-handle"), parameters: { contour: { maturity: "complete-widget" } } };
export const Draggable = { ...makeStory("contour-draggable"), parameters: { contour: { maturity: "complete-widget" } } };
export const Drawer = { ...makeStory("contour-drawer"), parameters: { contour: { maturity: "complete-widget" } } };
export const DropIndicator = { ...makeStory("contour-drop-indicator"), parameters: { contour: { maturity: "complete-widget" } } };
export const DropZone = { ...makeStory("contour-drop-zone"), parameters: { contour: { maturity: "complete-widget" } } };
export const Dropdown = { ...makeStory("contour-dropdown"), parameters: { contour: { maturity: "complete-widget" } } };
export const Elevation = { ...makeStory("contour-elevation"), parameters: { contour: { maturity: "complete-widget" } } };
export const Empty = { ...makeStory("contour-empty"), parameters: { contour: { maturity: "scaffold" } } };
export const ErrorBoundary = { ...makeStory("contour-error-boundary"), parameters: { contour: { maturity: "scaffold" } } };
export const Expandable = { ...makeStory("contour-expandable"), parameters: { contour: { maturity: "complete-widget" } } };
export const Fab = { ...makeStory("contour-fab"), parameters: { contour: { maturity: "complete-widget" } } };
export const Faq = { ...makeStory("contour-faq"), parameters: { contour: { maturity: "complete-widget" } } };
export const Feature = { ...makeStory("contour-feature"), parameters: { contour: { maturity: "complete-widget" } } };
export const FeatureInspector = { ...makeStory("contour-feature-inspector"), parameters: { contour: { maturity: "complete-widget" } } };
export const Field = { ...makeStory("contour-field"), parameters: { contour: { maturity: "complete-widget" } } };
export const FieldGroup = { ...makeStory("contour-field-group"), parameters: { contour: { maturity: "complete-widget" } } };
export const Fieldset = { ...makeStory("contour-fieldset"), parameters: { contour: { maturity: "complete-widget" } } };
export const FileTree = { ...makeStory("contour-file-tree"), parameters: { contour: { maturity: "complete-widget" } } };
export const FileUpload = { ...makeStory("contour-file-upload"), parameters: { contour: { maturity: "complete-widget" } } };
export const FilterBar = { ...makeStory("contour-filter-bar"), parameters: { contour: { maturity: "complete-widget" } } };
export const FilterPill = { ...makeStory("contour-filter-pill"), parameters: { contour: { maturity: "complete-widget" } } };
export const Flag = { ...makeStory("contour-flag"), parameters: { contour: { maturity: "complete-widget" } } };
export const FlowMap = { ...makeStory("contour-flow-map"), parameters: { contour: { maturity: "complete-widget" } } };
export const Footer = { ...makeStory("contour-footer"), parameters: { contour: { maturity: "composition" } } };
export const Form = { ...makeStory("contour-form"), parameters: { contour: { maturity: "complete-widget" } } };
export const Gauge = { ...makeStory("contour-gauge"), parameters: { contour: { maturity: "complete-widget" } } };
export const Geocoder = { ...makeStory("contour-geocoder"), parameters: { contour: { maturity: "complete-widget" } } };
export const Header = { ...makeStory("contour-header"), parameters: { contour: { maturity: "composition" } } };
export const Heatmap = { ...makeStory("contour-heatmap"), parameters: { contour: { maturity: "complete-widget" } } };
export const Hexbin = { ...makeStory("contour-hexbin"), parameters: { contour: { maturity: "complete-widget" } } };
export const HoverCard = { ...makeStory("contour-hover-card"), parameters: { contour: { maturity: "complete-widget" } } };
export const Icon = { ...makeStory("contour-icon"), parameters: { contour: { maturity: "complete-widget" } } };
export const IconBadge = { ...makeStory("contour-icon-badge"), parameters: { contour: { maturity: "complete-widget" } } };
export const Input = { ...makeStory("contour-input"), parameters: { contour: { maturity: "complete-widget" } } };
export const InputGroup = { ...makeStory("contour-input-group"), parameters: { contour: { maturity: "complete-widget" } } };
export const Install = { ...makeStory("contour-install"), parameters: { contour: { maturity: "complete-widget" } } };
export const Instrument = { ...makeStory("contour-instrument"), parameters: { contour: { maturity: "complete-widget" } } };
export const Isochrone = { ...makeStory("contour-isochrone"), parameters: { contour: { maturity: "complete-widget" } } };
export const IsolineField = { ...makeStory("contour-isoline-field"), parameters: { contour: { maturity: "complete-widget" } } };
export const Kbd = { ...makeStory("contour-kbd"), parameters: { contour: { maturity: "complete-widget" } } };
export const Kpi = { ...makeStory("contour-kpi"), parameters: { contour: { maturity: "complete-widget" } } };
export const LandingFeatures = { ...makeStory("contour-landing-features"), parameters: { contour: { maturity: "complete-widget" } } };
export const LandingHero = { ...makeStory("contour-landing-hero"), parameters: { contour: { maturity: "complete-widget" } } };
export const LayerPanel = { ...makeStory("contour-layer-panel"), parameters: { contour: { maturity: "complete-widget" } } };
export const LayerSwitch = { ...makeStory("contour-layer-switch"), parameters: { contour: { maturity: "complete-widget" } } };
export const Legend = { ...makeStory("contour-legend"), parameters: { contour: { maturity: "complete-widget" } } };
export const Link = { ...makeStory("contour-link"), parameters: { contour: { maturity: "complete-widget" } } };
export const Linkish = { ...makeStory("contour-linkish"), parameters: { contour: { maturity: "complete-widget" } } };
export const LiveBadge = { ...makeStory("contour-live-badge"), parameters: { contour: { maturity: "complete-widget" } } };
export const Loading = { ...makeStory("contour-loading"), parameters: { contour: { maturity: "scaffold" } } };
export const Logos = { ...makeStory("contour-logos"), parameters: { contour: { maturity: "complete-widget" } } };
export const MapArea = { ...makeStory("contour-map-area"), parameters: { contour: { maturity: "complete-widget" } } };
export const MapFooter = { ...makeStory("contour-map-footer"), parameters: { contour: { maturity: "complete-widget" } } };
export const MapLegend = { ...makeStory("contour-map-legend"), parameters: { contour: { maturity: "complete-widget" } } };
export const MapPanel = { ...makeStory("contour-map-panel"), parameters: { contour: { maturity: "complete-widget" } } };
export const MapPopup = { ...makeStory("contour-map-popup"), parameters: { contour: { maturity: "complete-widget" } } };
export const MapSlot = { ...makeStory("contour-map-slot"), parameters: { contour: { maturity: "complete-widget" } } };
export const Mark = { ...makeStory("contour-mark"), parameters: { contour: { maturity: "complete-widget" } } };
export const Measure = { ...makeStory("contour-measure"), parameters: { contour: { maturity: "complete-widget" } } };
export const Menu = { ...makeStory("contour-menu"), parameters: { contour: { maturity: "complete-widget" } } };
export const Meter = { ...makeStory("contour-meter"), parameters: { contour: { maturity: "complete-widget" } } };
export const Metrics = { ...makeStory("contour-metrics"), parameters: { contour: { maturity: "complete-widget" } } };
export const Minimap = { ...makeStory("contour-minimap"), parameters: { contour: { maturity: "complete-widget" } } };
export const NotificationCenter = { ...makeStory("contour-notification-center"), parameters: { contour: { maturity: "complete-widget" } } };
export const NumberField = { ...makeStory("contour-number-field"), parameters: { contour: { maturity: "complete-widget" } } };
export const Offline = { ...makeStory("contour-offline"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pager = { ...makeStory("contour-pager"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pagination = { ...makeStory("contour-pagination"), parameters: { contour: { maturity: "complete-widget" } } };
export const PaletteEditor = { ...makeStory("contour-palette-editor"), parameters: { contour: { maturity: "complete-widget" } } };
export const Panel = { ...makeStory("contour-panel"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pill = { ...makeStory("contour-pill"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pivot = { ...makeStory("contour-pivot"), parameters: { contour: { maturity: "complete-widget" } } };
export const Plate = { ...makeStory("contour-plate"), parameters: { contour: { maturity: "complete-widget" } } };
export const Popover = { ...makeStory("contour-popover"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pressable = { ...makeStory("contour-pressable"), parameters: { contour: { maturity: "complete-widget" } } };
export const Price = { ...makeStory("contour-price"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pricing = { ...makeStory("contour-pricing"), parameters: { contour: { maturity: "complete-widget" } } };
export const Progress = { ...makeStory("contour-progress"), parameters: { contour: { maturity: "complete-widget" } } };
export const Prose = { ...makeStory("contour-prose"), parameters: { contour: { maturity: "complete-widget" } } };
export const Provenance = { ...makeStory("contour-provenance"), parameters: { contour: { maturity: "complete-widget" } } };
export const PullToRefresh = { ...makeStory("contour-pull-to-refresh"), parameters: { contour: { maturity: "complete-widget" } } };
export const Pullquote = { ...makeStory("contour-pullquote"), parameters: { contour: { maturity: "complete-widget" } } };
export const PurityRing = { ...makeStory("contour-purity-ring"), parameters: { contour: { maturity: "complete-widget" } } };
export const QueryBuilder = { ...makeStory("contour-query-builder"), parameters: { contour: { maturity: "complete-widget" } } };
export const Radio = { ...makeStory("contour-radio"), parameters: { contour: { maturity: "complete-widget" } } };
export const RadioList = { ...makeStory("contour-radio-list"), parameters: { contour: { maturity: "complete-widget" } } };
export const Range = { ...makeStory("contour-range"), parameters: { contour: { maturity: "complete-widget" } } };
export const RangeScale = { ...makeStory("contour-range-scale"), parameters: { contour: { maturity: "complete-widget" } } };
export const Rating = { ...makeStory("contour-rating"), parameters: { contour: { maturity: "complete-widget" } } };
export const Readout = { ...makeStory("contour-readout"), parameters: { contour: { maturity: "complete-widget" } } };
export const Recipe = { ...makeStory("contour-recipe"), parameters: { contour: { maturity: "complete-widget" } } };
export const ReferenceRule = { ...makeStory("contour-reference-rule"), parameters: { contour: { maturity: "complete-widget" } } };
export const Reserved = { ...makeStory("contour-reserved"), parameters: { contour: { maturity: "scaffold" } } };
export const Resizable = { ...makeStory("contour-resizable"), parameters: { contour: { maturity: "complete-widget" } } };
export const ResizeHandle = { ...makeStory("contour-resize-handle"), parameters: { contour: { maturity: "complete-widget" } } };
export const ResizeObserver = { ...makeStory("contour-resize-observer"), parameters: { contour: { maturity: "complete-widget" } } };
export const ResponsiveContent = { ...makeStory("contour-responsive-content"), parameters: { contour: { maturity: "complete-widget" } } };
export const RoutePanel = { ...makeStory("contour-route-panel"), parameters: { contour: { maturity: "complete-widget" } } };
export const Row = { ...makeStory("contour-row"), parameters: { contour: { maturity: "primitive" } } };
export const RowAction = { ...makeStory("contour-row-action"), parameters: { contour: { maturity: "complete-widget" } } };
export const SavedView = { ...makeStory("contour-saved-view"), parameters: { contour: { maturity: "complete-widget" } } };
export const ScaleBar = { ...makeStory("contour-scale-bar"), parameters: { contour: { maturity: "complete-widget" } } };
export const SchemeToggle = { ...makeStory("contour-scheme-toggle"), parameters: { contour: { maturity: "complete-widget" } } };
export const Scrim = { ...makeStory("contour-scrim"), parameters: { contour: { maturity: "primitive" } } };
export const ScrollArea = { ...makeStory("contour-scroll-area"), parameters: { contour: { maturity: "complete-widget" } } };
export const SearchField = { ...makeStory("contour-search-field"), parameters: { contour: { maturity: "complete-widget" } } };
export const SearchTrigger = { ...makeStory("contour-search-trigger"), parameters: { contour: { maturity: "complete-widget" } } };
export const SectionHead = { ...makeStory("contour-section-head"), parameters: { contour: { maturity: "complete-widget" } } };
export const Segmented = { ...makeStory("contour-segmented"), parameters: { contour: { maturity: "complete-widget" } } };
export const Select = { ...makeStory("contour-select"), parameters: { contour: { maturity: "complete-widget" } } };
export const SelectionGroup = { ...makeStory("contour-selection-group"), parameters: { contour: { maturity: "complete-widget" } } };
export const ShadowDialog = { ...makeStory("contour-shadow-dialog"), parameters: { contour: { maturity: "composition" } } };
export const Sheet = { ...makeStory("contour-sheet"), parameters: { contour: { maturity: "complete-widget" } } };
export const Shortcut = { ...makeStory("contour-shortcut"), parameters: { contour: { maturity: "complete-widget" } } };
export const ShortcutList = { ...makeStory("contour-shortcut-list"), parameters: { contour: { maturity: "complete-widget" } } };
export const ShortcutOverlay = { ...makeStory("contour-shortcut-overlay"), parameters: { contour: { maturity: "complete-widget" } } };
export const ShortcutPanel = { ...makeStory("contour-shortcut-panel"), parameters: { contour: { maturity: "complete-widget" } } };
export const ShortcutRow = { ...makeStory("contour-shortcut-row"), parameters: { contour: { maturity: "complete-widget" } } };
export const Showcase = { ...makeStory("contour-showcase"), parameters: { contour: { maturity: "complete-widget" } } };
export const SideSheet = { ...makeStory("contour-side-sheet"), parameters: { contour: { maturity: "composition" } } };
export const Sidebar = { ...makeStory("contour-sidebar"), parameters: { contour: { maturity: "composition" } } };
export const Skeleton = { ...makeStory("contour-skeleton"), parameters: { contour: { maturity: "complete-widget" } } };
export const SkeletonGroup = { ...makeStory("contour-skeleton-group"), parameters: { contour: { maturity: "scaffold" } } };
export const SkipLink = { ...makeStory("contour-skip-link"), parameters: { contour: { maturity: "complete-widget" } } };
export const SmallMultiples = { ...makeStory("contour-small-multiples"), parameters: { contour: { maturity: "complete-widget" } } };
export const SortableList = { ...makeStory("contour-sortable-list"), parameters: { contour: { maturity: "complete-widget" } } };
export const Sparkline = { ...makeStory("contour-sparkline"), parameters: { contour: { maturity: "complete-widget" } } };
export const SparklineGlyph = { ...makeStory("contour-sparkline-glyph"), parameters: { contour: { maturity: "complete-widget" } } };
export const SpatialFilter = { ...makeStory("contour-spatial-filter"), parameters: { contour: { maturity: "complete-widget" } } };
export const Spinner = { ...makeStory("contour-spinner"), parameters: { contour: { maturity: "complete-widget" } } };
export const SplitButton = { ...makeStory("contour-split-button"), parameters: { contour: { maturity: "complete-widget" } } };
export const SplitMap = { ...makeStory("contour-split-map"), parameters: { contour: { maturity: "complete-widget" } } };
export const SplitView = { ...makeStory("contour-split-view"), parameters: { contour: { maturity: "complete-widget" } } };
export const Stack = { ...makeStory("contour-stack"), parameters: { contour: { maturity: "primitive" } } };
export const StackedBar = { ...makeStory("contour-stacked-bar"), parameters: { contour: { maturity: "complete-widget" } } };
export const Stat = { ...makeStory("contour-stat"), parameters: { contour: { maturity: "complete-widget" } } };
export const StatusLight = { ...makeStory("contour-status-light"), parameters: { contour: { maturity: "complete-widget" } } };
export const Stepper = { ...makeStory("contour-stepper"), parameters: { contour: { maturity: "complete-widget" } } };
export const Steps = { ...makeStory("contour-steps"), parameters: { contour: { maturity: "complete-widget" } } };
export const StreamingChart = { ...makeStory("contour-streaming-chart"), parameters: { contour: { maturity: "complete-widget" } } };
export const StylePanel = { ...makeStory("contour-style-panel"), parameters: { contour: { maturity: "complete-widget" } } };
export const StyleSwitcher = { ...makeStory("contour-style-switcher"), parameters: { contour: { maturity: "complete-widget" } } };
export const Survey = { ...makeStory("contour-survey"), parameters: { contour: { maturity: "complete-widget" } } };
export const Swatch = { ...makeStory("contour-swatch"), parameters: { contour: { maturity: "complete-widget" } } };
export const Switch = { ...makeStory("contour-switch"), parameters: { contour: { maturity: "complete-widget" } } };
export const SyncMaps = { ...makeStory("contour-sync-maps"), parameters: { contour: { maturity: "complete-widget" } } };
export const Table = { ...makeStory("contour-table"), parameters: { contour: { maturity: "complete-widget" } } };
export const TableWrap = { ...makeStory("contour-table-wrap"), parameters: { contour: { maturity: "complete-widget" } } };
export const Tabs = { ...makeStory("contour-tabs"), parameters: { contour: { maturity: "complete-widget" } } };
export const Tag = { ...makeStory("contour-tag"), parameters: { contour: { maturity: "complete-widget" } } };
export const TagsInput = { ...makeStory("contour-tags-input"), parameters: { contour: { maturity: "complete-widget" } } };
export const TemporalDeck = { ...makeStory("contour-temporal-deck"), parameters: { contour: { maturity: "complete-widget" } } };
export const Testimonial = { ...makeStory("contour-testimonial"), parameters: { contour: { maturity: "complete-widget" } } };
export const Textarea = { ...makeStory("contour-textarea"), parameters: { contour: { maturity: "complete-widget" } } };
export const ThemeScope = { ...makeStory("contour-theme-scope"), parameters: { contour: { maturity: "composition" } } };
export const Threshold = { ...makeStory("contour-threshold"), parameters: { contour: { maturity: "complete-widget" } } };
export const TimePicker = { ...makeStory("contour-time-picker"), parameters: { contour: { maturity: "complete-widget" } } };
export const TimeRange = { ...makeStory("contour-time-range"), parameters: { contour: { maturity: "complete-widget" } } };
export const TimeSeries = { ...makeStory("contour-time-series"), parameters: { contour: { maturity: "complete-widget" } } };
export const TimeSlider = { ...makeStory("contour-time-slider"), parameters: { contour: { maturity: "complete-widget" } } };
export const Timeline = { ...makeStory("contour-timeline"), parameters: { contour: { maturity: "complete-widget" } } };
export const Toast = { ...makeStory("contour-toast"), parameters: { contour: { maturity: "complete-widget" } } };
export const ToastHost = { ...makeStory("contour-toast-host"), parameters: { contour: { maturity: "complete-widget" } } };
export const Toc = { ...makeStory("contour-toc"), parameters: { contour: { maturity: "complete-widget" } } };
export const Toolbar = { ...makeStory("contour-toolbar"), parameters: { contour: { maturity: "complete-widget" } } };
export const Tooltip = { ...makeStory("contour-tooltip"), parameters: { contour: { maturity: "complete-widget" } } };
export const Tour = { ...makeStory("contour-tour"), parameters: { contour: { maturity: "complete-widget" } } };
export const Tree = { ...makeStory("contour-tree"), parameters: { contour: { maturity: "complete-widget" } } };
export const TreeGrid = { ...makeStory("contour-tree-grid"), parameters: { contour: { maturity: "complete-widget" } } };
export const Version = { ...makeStory("contour-version"), parameters: { contour: { maturity: "complete-widget" } } };
export const VersionBanner = { ...makeStory("contour-version-banner"), parameters: { contour: { maturity: "complete-widget" } } };
export const VirtualList = { ...makeStory("contour-virtual-list"), parameters: { contour: { maturity: "complete-widget" } } };
export const WidgetState = { ...makeStory("contour-widget-state"), parameters: { contour: { maturity: "scaffold" } } };
