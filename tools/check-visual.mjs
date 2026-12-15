#!/usr/bin/env node
/**
 * CDS-019: Visual regression integration.
 *
 * Captures screenshots of key Storybook stories across theme/viewport matrix
 * and compares against committed baselines. Uses Playwright (chromium).
 *
 * Usage:
 *   node tools/check-visual.mjs --baseline   # (re)generate baseline
 *   node tools/check-visual.mjs --compare    # full capture+compare against baseline
 *   node tools/check-visual.mjs --verify     # lightweight: baseline present/armed (doctor)
 *   node tools/check-visual.mjs              # defaults to --compare
 *
 * Env:
 *   STORYBOOK_URL  (default http://127.0.0.1:6006 or file://storybook/index.html)
 *   VISUAL_BASE    (default tests/visual/baseline)
 *   VISUAL_CURRENT (default tmp/visual/current)
 *   VISUAL_DIFF    (default tmp/visual/diff)
 *
 * Matrix: light/dark × 390/1440 × curated stories (key states/components).
 * Baselines live in tests/visual/baseline by default (committable). --compare
 * SKIPs if no baseline is armed; run --baseline to generate/refresh.
 */

import { chromium } from "playwright-core";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { serveStatic } from "./lib/static-server.mjs";

const ROOT = process.cwd();
const args = new Set(process.argv.slice(2));
const mode = args.has("--baseline") ? "baseline" : args.has("--compare") ? "compare" : args.has("--verify") ? "verify" : "compare";

const BASE_DIR = process.env.VISUAL_BASE || join(ROOT, "tests/visual/baseline");
const CUR_DIR = process.env.VISUAL_CURRENT || join(ROOT, "tmp/visual/current");
const DIFF_DIR = process.env.VISUAL_DIFF || join(ROOT, "tmp/visual/diff");

// A static Storybook cannot be opened over `file://`: its iframe loads ES
// modules and a stylesheet, and Chromium refuses both at that origin. The gate
// then screenshots an empty page and calls the theme consistent — which is
// exactly what happened before `tools/lib/static-server.mjs` existed. Serve
// the build over loopback instead, and require the story root to hold an
// element before a screenshot counts.
async function storybookUrl() {
  if (process.env.STORYBOOK_URL) return { base: process.env.STORYBOOK_URL, close: async () => {} };
  const staticIndex = join(ROOT, "storybook/index.html");
  if (existsSync(staticIndex)) {
    const server = await serveStatic(join(ROOT, "storybook"));
    console.log(`check-visual: serving ${join("storybook")} at ${server.url}`);
    return { base: server.url, close: server.close };
  }
  return { base: "http://127.0.0.1:6006", close: async () => {} };
}

const STORIES = [
  "contour-interaction-button--default",
  "contour-forms-input--default",
  "contour-overlays-dialog--default",
  "contour-navigation-tabs--default",
  "contour-data-chart--default",
  "contour-data-table--default",
  "contour-workflows-dashboard--default",
  "contour-map-panel--default",
  "contour-forms-select--default",
  "contour-forms-textarea--default",
  "contour-map-layerandstyle--layer-panel",
  "contour-map-layerandstyle--style-panel",
  "contour-compositions-dialogform--dialog-with-form-validation",
  "contour-compositions-comboboxfield--combobox-with-label-and-error",
  "contour-compositions-chartlegend--chart-with-legend",
  "contour-compositions-layerpanelmap--layer-panel-emits-visibility-intent",
  "contour-compositions-splitpaneoverlays--split-pane-with-dialog",
  "contour-compositions-tablefilters--table-with-filter-bar",
  "contour-compositions-tablefilters--table-with-pagination-and-sorting",
  "contour-compositions-tablefilters--table-with-selection-and-bulk-actions",
  "contour-compositions-charttable--chart-with-table-cross-selection",
  "contour-compositions-charttable--chart-with-time-slider",
  "contour-compositions-charttable--multi-series-chart-with-legend-toggle",
  "contour-compositions-realworlddemos--spatial-dashboard-demo",
  "contour-compositions-realworlddemos--documentation-page-demo",
  "contour-compositions-realworlddemos--landing-page-demo",
  "contour-compositions-realworlddemos--analytics-workspace-demo",
  "contour-compositions-realworlddemos--documentation-portal-demo",
  "contour-compositions-realworlddemos--comparison-workspace-demo",
  "contour-compositions-workspaceshell--dock-workspace-shell",
  "contour-compositions-docsbehaviors--docs-nav-drawer-contract",
  // R36-020 priority families: overlays, map chrome, data tables/charts and
  // the components R36 touched (segmented, breadcrumb, install, code).
  "contour-overlays-popover--default",
  "contour-overlays-sidesheet--default",
  "contour-overlays-drawer--default",
  "contour-navigation-menu--default",
  "contour-navigation-command--default",
  "contour-data-map-overlays--basemap-switcher",
  "contour-data-map-overlays--map-legend",
  "contour-compositions-mapdashboard--map-first",
  "contour-data-gauge--default",
  "contour-data-sparkline--default",
  "contour-data-pivot--default",
  "contour-elements--heatmap",
  "contour-elements--donut",
  "contour-elements--category",
  "contour-elements--stacked-bar",
  "contour-elements--timeline",
  "contour-elements--catchment",
  "contour-elements--isochrone",
  "contour-elements--segmented",
  "contour-elements--breadcrumb",
  "contour-elements--install",
  "contour-elements--code",
  // R36-020 tranche 2: everyday interactive controls (forms/navigation/
  // feedback families) — the highest-traffic surfaces after tranche 1.
  "contour-forms-radio-list--default",
  "contour-forms-switch--default",
  "contour-forms-calendar--default",
  "contour-content-carousel--default",
  "contour-navigation-pagination--default",
  "contour-overlays-tooltip--default",
  "contour-ui-badge--default",
  "contour-feedback-alert--default",
  "contour-feedback-banner--default",
  "contour-ui-chip--default",
  "contour-feedback-accordion--default",
  "contour-navigation-stepper--default",
  "contour-map-timeslider--default",
  "contour-map-layerswitch--default",
  // R36-020 tranche 3 (R37 Batch D): dedicated/focused stories for uncovered
  // elements with focused coverage (bivariate, brownout, card, forms, map
  // popup, layout primitives, compositions) — target ≥100/250 elements.
  "contour-data-bivariate--legend",
  "contour-data-brownout--default",
  "contour-content-card--default",
  "contour-forms-checkbox-group--default",
  "contour-data-comparison--default",
  "contour-data-querybuilder--default",
  "contour-forms-form--default",
  "contour-navigation-contextmenu--default",
  "contour-data-datagrid--default",
  "contour-forms-datepicker--calendar-toggle",
  "contour-docs-navigation--breadcrumb",
  "contour-forms-fieldgroup--default",
  "contour-docs-filetree--default",
  "contour-data-filter--bar",
  "contour-overlays-hovercard--default",
  "contour-content-landinghero--default",
  "contour-layout-primitives--box",
  "contour-map-mappopup--default",
  "contour-compositions-commandpalette--keyboard-only-palette",
  "contour-compositions-alertworkflow--acknowledge-and-toast",
  "contour-compositions-bulkactions--select-and-act",
  "contour-compositions-livemonitor--monitor-empty-and-error",
  "contour-compositions-mapstatus--map-with-status",
  "contour-compositions-onboarding--gated-wizard",
  "contour-compositions-workflows--edit-settings-and-save",
  "contour-compositions-filterbuilder--empty-result-has-a-way-out",
  // R36-020 tranche 4 (Batch G remainder): F2/F3 dataviz + spatial composites
  // and remaining focused forms/content stories.
  "contour-data-kpi--default",
  "contour-data-legend--selectable",
  "contour-data-routepanel--default",
  "contour-data-timerange--default",
  "contour-data-virtuallist--windowing",
  "contour-data-choroplethlegend--default",
  "contour-data-isolinefield--default",
  "contour-data-chartcanvas--large-scatter-auto-canvas",
  "contour-data-chartmorph--morphing",
  "contour-data-chartpointcursor--line-chart-five-points",
  "contour-data-chartspec--spec-bar",
  "contour-data-chartworker--large-dataset",
  "contour-forms-combobox--multi-select",
  "contour-forms-field--default",
  "contour-forms-tagsinput--default",
  "contour-content-panel--default",
  "contour-content-recipe--default",
  "contour-compositions-analysisbar--bar",
  "contour-compositions-bivariateworkbench--bivariate-workbench",
  "contour-compositions-controldeck--layer-legend-style",
  "contour-compositions-crossfilter--crossfilter-brush-table-kpi",
  "contour-compositions-dataexplorer--explorer-with-time-window",
  "contour-compositions-journeyplanner--default",
  "contour-compositions-kpitrend--kpi-trend-row",
  "contour-compositions-masterdetail--table-to-inspector",
  "contour-compositions-odsummary--matrix-and-routes",
  "contour-compositions-opswall--ops-wall",
  "contour-compositions-savedviewmanager--manager",
  "contour-compositions-sparklinetable--sparkline-in-table",
  "contour-compositions-speeddial--default",
  "contour-compositions-undochrome--undo-redo-buttons-and-keyboard",
  "contour-compositions-widgetframe--frame",
  "contour-dashboard-spatialnav--spatial-navigation",
  // R36-020 tranche 5: remaining focused titles (map family, foundations,
  // interaction, page, promoted, UI status/tag, catalog).
  "contour-catalog-registered-elements--all-registered",
  "contour-compositions-mapcanvas--live-map",
  "contour-foundations-icon-gallery--gallery",
  "contour-foundations-latedefinition--native-fallback",
  "contour-foundations-lightvsshadow--default",
  "contour-foundations-reactivity--batch-coalesces-renders",
  "contour-foundations-rendered-signal--update-complete",
  "contour-interaction-sortablelist--default",
  "contour-map-elevation-sync--default",
  "contour-map-fullscreen--default",
  "contour-map-gesturehints--default",
  "contour-map-mapdescription--default",
  "contour-map-mapkeyboard--keyboard-nav-enabled",
  "contour-map-panelsheet--default",
  "contour-map-styleswitcher--default",
  "contour-map-syncmaps--default",
  "contour-map-temporaldeck--default",
  "contour-map-timelayers--default",
  "contour-navigation-tree--keyboard-navigation",
  "contour-page-header--default",
  "contour-ui-status--badge",
  "contour-ui-tag--default",
  // R36-020 tranche 6: focused per-element stories (catalog-only elements promoted).
  "contour-elements-content--anchor",
  "contour-elements-content--brand",
  "contour-elements-content--cta",
  "contour-elements-content--diff",
  "contour-elements-content--do-dont",
  "contour-elements-content--feature",
  "contour-elements-content--flag",
  "contour-elements-content--install",
  "contour-elements-content--landing-features",
  "contour-elements-content--link",
  "contour-elements-content--linkish",
  "contour-elements-content--logos",
  "contour-elements-content--plate",
  "contour-elements-content--price",
  "contour-elements-content--pricing",
  "contour-elements-content--prose",
  "contour-elements-content--pullquote",
  "contour-elements-content--section-head",
  "contour-elements-content--showcase",
  "contour-elements-content--testimonial",
  "contour-elements-data-gauge--axis",
  "contour-elements-data-gauge--category",
  "contour-elements-data-gauge--delta",
  "contour-elements-data-gauge--stacked-bar",
  "contour-elements-data-gauge--stat",
  "contour-elements-data-geo--chart-grid",
  "contour-elements-data-geo--compare",
  "contour-elements-data-geo--heatmap",
  "contour-elements-data-geo--measure",
  "contour-elements-data-geo--plot",
  "contour-elements-data-glyphs--donut-glyph",
  "contour-elements-data-glyphs--purity-ring",
  "contour-elements-data-glyphs--sparkline-glyph",
  "contour-elements-data-readout--readout",
  "contour-elements-data-series--donut",
  "contour-elements-data-series--instrument",
  "contour-elements-data-series--survey",
  "contour-elements-data-series--threshold",
  "contour-elements-data-series--time-series",
  "contour-elements-data-series--widget-state",
  "contour-elements-docs--changelog",
  "contour-elements-docs--docs-shell",
  "contour-elements-feedback--disclosure",
  "contour-elements-feedback--expandable",
  "contour-elements-feedback--faq",
  "contour-elements-feedback--offline",
  "contour-elements-feedback--sheet",
  "contour-elements-forms-groups--density-toggle",
  "contour-elements-forms-groups--fieldset",
  "contour-elements-forms-input--input-group",
  "contour-elements-forms-input--version",
  "contour-elements-interaction--drag-handle",
  "contour-elements-interaction--draggable",
  "contour-elements-interaction--drop-indicator",
  "contour-elements-interaction--drop-zone",
  "contour-elements-interaction--pressable",
  "contour-elements-interaction--resizable",
  "contour-elements-interaction--row-action",
  "contour-elements-interaction--scroll-area",
  "contour-elements-interaction--search-trigger",
  "contour-elements-interaction--shortcut-list",
  "contour-elements-interaction--shortcut-overlay",
  "contour-elements-interaction--shortcut-panel",
  "contour-elements-interaction--shortcut-row",
  "contour-elements-interaction--table-wrap",
  "contour-elements-layout--analysis-stack",
  "contour-elements-layout--app",
  "contour-elements-layout--app-body",
  "contour-elements-layout--btn-group",
  "contour-elements-layout--range-scale",
  "contour-elements-layout--skip-link",
  "contour-elements-map--catchment",
  "contour-elements-map--compass",
  "contour-elements-map--coordinate",
  "contour-elements-map--flow-map",
  "contour-elements-map--hexbin",
  "contour-elements-map--isochrone",
  "contour-elements-map--map-footer",
  "contour-elements-map--map-slot",
  "contour-elements-map--minimap",
  "contour-elements-map--scale-bar",
  "contour-elements-map--split-map",
  "contour-elements-misc--advanced",
  "contour-elements-misc--affordance",
  "contour-elements-misc--affordances",
  "contour-elements-misc--reserved",
  "contour-elements-misc--resize-observer",
  "contour-elements-misc--theme-scope",
  "contour-elements-navigation-shell--footer",
  "contour-elements-navigation-shell--scheme-toggle",
  "contour-elements-navigation-shell--toolbar",
  "contour-elements-shadow--shadow-dialog",
  "contour-elements-ui-atoms--avatar-group",
  "contour-elements-ui-atoms--badge-overflow",
  "contour-elements-ui-atoms--datamark",
  "contour-elements-ui-atoms--destructive-hint",
  "contour-elements-ui-atoms--divider",
  "contour-elements-ui-atoms--icon-badge",
  "contour-elements-ui-atoms--mark",
  "contour-elements-ui-atoms--pill",
  "contour-elements-ui-atoms--skeleton-group",
  "contour-elements-ui-data--data-quality",
  "contour-elements-ui-data--tree-grid",
  "contour-elements-ui-feedback--pull-to-refresh",
  "contour-elements-ui-feedback--version-banner",
  "contour-elements-ui-inputs--date-range",
  "contour-elements-ui-inputs--palette-editor",
  "contour-elements-ui-inputs--responsive-content",
  "contour-elements-ui-inputs--shortcut",
  "contour-elements-ui-overlays--annotation",
  "contour-elements-ui-overlays--tour",
  // 2026-12 audit tranche 7: focused controls promoted from the catalogue,
  // the annotation-list gap, and the rebuilt time-layers seam.
  "contour-forms-check--default",
  "contour-forms-radio--default",
  "contour-forms-range--default",
  "contour-forms-rating--default",
  "contour-forms-colorpicker--default",
  "contour-forms-timepicker--default",
  "contour-forms-numberfield--default",
  "contour-overlays-annotationlist--default",
  "contour-map-timelayers--scrub-moves-layers",
  "contour-promoted--breadcrumb",
  "contour-promoted--split-button",
  "contour-promoted--dropdown",
  "contour-promoted--fab",
  "contour-promoted--steps",
  "contour-promoted--swatch",
  "contour-promoted--small-multiples",
  "contour-promoted--selection-group",
  "contour-promoted--skeleton",
  "contour-promoted--spinner",
  "contour-promoted--pager",
  "contour-promoted--icon",
  "contour-promoted--avatar",
  "contour-promoted--dot",
  "contour-promoted--kbd",
];

const THEMES = ["light", "dark"];
const WIDTHS = [390, 1440];

// Key states: a rendered example is only half the contract — the states a
// reader meets (open overlay, failed request, pending request, live toast)
// must survive both themes and both widths too.
const STATE_STORIES = [
  "contour-overlays-dialog--open-close",
  "contour-overlays-dialog--nested-overlay-escape",
  "contour-data-table--loading",
  "contour-data-table--error-retry",
  "contour-feedback-toast--default",
  // R18-34 components: the new interactive shells must hold up in forced
  // colors and reduced motion, not only in the default axis.
  "contour-elements--skip-link",
  "contour-elements--icon",
  "contour-elements--fieldset",
  "contour-elements--checkbox-group",
  "contour-elements--search-field",
  "contour-elements--density-toggle",
  "contour-elements--dashboard-grid",
  "contour-elements--analysis-stack",
  "contour-elements--query-builder",
];

// Axes beyond theme × width. Forced Colors Mode replaces the page's palette
// with the system's, so it is one theme by definition; compact density is a
// real token switch and is checked in both themes. The default axis keeps the
// original file name so an existing baseline stays valid.
const AXES = [
  { id: "", stories: [...STORIES, ...STATE_STORIES], themes: THEMES },
  { id: "forced-colors", stories: STATE_STORIES, themes: ["light"], context: { forcedColors: "active" } },
  { id: "compact", stories: STATE_STORIES, themes: THEMES, density: "compact" },
  // R37-096: joint Contour × Libreship regression axis. Captures the seam
  // stories (map chrome over a stub engine) into the joint baseline dir
  // when VISUAL_JOINT_BASE is set; without it the axis is reported skipped,
  // never silently passed.
  { id: "libreship", stories: STATE_STORIES.filter((s) => /map|legend|layer/.test(s)), themes: THEMES, joint: true },
];

function shotName(story, theme, width, axis = "") {
  return `${story}--${theme}--${width}${axis ? "--" + axis : ""}.png`;
}

// A story id is a name the built Storybook has to know. When a title or an
// export is renamed, the old id renders an empty stage and — before the
// content guard — produced a screenshot that compared equal forever. Capture
// modes check every id against the build's own index before opening a page.
// `--verify` does not: it is the doctor's armament check, it opens no page,
// and the committed `storybook/` artifact can legitimately be older than the
// stories until `build:storybook` runs (which CI does before comparing).
function validateStoryIds() {
  const indexPath = join(ROOT, "storybook/index.json");
  if (!existsSync(indexPath)) {
    console.log("check-visual: no storybook/index.json — ids are not validated against a build (using the running server)");
    return;
  }
  const entries = new Set(Object.keys(JSON.parse(readFileSync(indexPath, "utf8")).entries || {}));
  const all = [...new Set(AXES.flatMap((a) => a.stories))];
  const missing = all.filter((id) => !entries.has(id));
  if (missing.length) {
    console.log(`FAIL check-visual: ${missing.length} story id(s) are not in the built Storybook:`);
    for (const id of missing) console.log(`     - ${id}`);
    console.log("     A renamed story would otherwise be captured as a blank page and compare equal forever.");
    process.exit(1);
  }
  console.log(`check-visual: ${all.length} story ids resolve in the built Storybook (${AXES.length} axes)`);
}

function hash(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

async function capture(outDir) {
  mkdirSync(outDir, { recursive: true });
  const storybook = await storybookUrl();
  const base = storybook.base;
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (e) {
    console.log(`SKIP check-visual: chromium unavailable (${e.message})`);
    process.exit(0);
  }
  const failures = [];
  let captured = 0;
  // VISUAL_STORIES: comma-separated story-id filter for tranche captures
  // (R36-020) — bounds a baseline refresh to the new stories only.
  const onlyStories = process.env.VISUAL_STORIES ? new Set(process.env.VISUAL_STORIES.split(",").map((s) => s.trim()).filter(Boolean)) : null;
  // R37-096: joint axis needs VISUAL_JOINT_BASE (the Libreship repo's baseline
  // dir, one matrix two repos). Absent → reported skipped, not passed.
  const jointBase = process.env.VISUAL_JOINT_BASE || null;
  for (const axis of AXES) {
    if (axis.joint && !jointBase) {
      console.log(`SKIP check-visual: joint axis (libreship) — VISUAL_JOINT_BASE unset; set it to the Libreship baseline dir to run the joint matrix`);
      continue;
    }
    for (const theme of axis.themes || THEMES) {
      for (const width of WIDTHS) {
        const context = await browser.newContext({
          viewport: { width, height: width === 390 ? 844 : 900 },
          colorScheme: theme,
          reducedMotion: "reduce",
          ...(axis.context || {}),
        });
        for (const story of axis.stories) {
          if (onlyStories && !onlyStories.has(story)) continue;
          const page = await context.newPage();
          const url = `${base}/iframe.html?id=${story}&viewMode=story&globals=theme:${theme}`;
          const out = join(outDir, shotName(story, theme, width, axis.id));
          // R38-017: hard per-story budget. The step timeouts below bound
          // goto/waitForFunction, but evaluate/screenshot on a wedged page
          // (blocked main thread) hang forever — a full capture once
          // produced no writes for 15+ minutes with no story named. The
          // race turns a hang into a named failure; the heartbeat makes
          // progress (and the current story) visible in the log.
          const STORY_BUDGET_MS = 45000;
          let timer = null;
          const budget = new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error(`story budget ${STORY_BUDGET_MS}ms exceeded (wedged page?)`)), STORY_BUDGET_MS);
          });
          const captureOne = (async () => {
            // `networkidle` never settles on a story that keeps a request open
            // (remote `src`, fonts, a polling control) and turns one slow
            // example into a 30 s stall. The rendered root and the fonts are the
            // two things a screenshot actually needs.
            await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });
            // A blank story is not a passing story. Storybook's root must hold
            // the rendered example, not an empty stage.
            await page.waitForFunction(
              () => (document.getElementById("storybook-root")?.childElementCount || 0) > 0,
              null,
              { timeout: 10000 },
            );
            await page.addStyleTag({
              content: "*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }",
            });
            try { await page.evaluate(() => document.fonts?.ready); } catch {}
            try { await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme, { timeout: 3000 }); } catch {}
            if (axis.density) {
              await page.evaluate((d) => { document.documentElement.dataset.density = d; }, axis.density);
            }
            // R38-H: pin the capture to scroll 0. Tall stories (the catalog)
            // settled at run-varying scroll offsets, shifting every pixel
            // below the fold between baseline and verify captures.
            await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
            await page.waitForTimeout(120);
            const buf = await page.screenshot({ fullPage: false });
            writeFileSync(out, buf);
            captured++;
            if (captured % 25 === 0) console.log(`check-visual: ${captured} captured (at ${story} ${theme} ${width})`);
          })();
          try {
            await Promise.race([captureOne, budget]);
          } catch (e) {
            failures.push(`${story} ${theme} ${width}${axis.id ? " " + axis.id : ""}: ${e.message.split("\n")[0]}`);
          } finally {
            clearTimeout(timer);
            // A wedged page may not answer a polite close; bound it too.
            await Promise.race([
              page.close({ runBeforeUnload: false }).catch(() => {}),
              new Promise((r) => setTimeout(r, 5000)),
            ]);
          }
        }
        await context.close();
      }
    }
  }
  await browser.close();
  await storybook.close();
  return { captured, failures };
}

async function main() {
  if (mode !== "verify") validateStoryIds();
  if (mode === "baseline") {
    console.log(`check-visual: generating baseline in ${BASE_DIR}`);
    // A filtered tranche capture (VISUAL_STORIES) merges into the existing
    // baseline; only a full capture wipes it. Wiping first and hanging
    // mid-capture would leave no baseline at all.
    if (!process.env.VISUAL_STORIES) rmSync(BASE_DIR, { recursive: true, force: true });
    const { captured, failures } = await capture(BASE_DIR);
    console.log(`OK   check-visual baseline: ${captured} screenshots captured`);
    if (failures.length) {
      // A baseline built from failed captures is a baseline of the failure.
      console.log(`FAIL check-visual baseline: ${failures.length} capture failure(s):`);
      for (const f of failures) console.log(`     - ${f}`);
      process.exit(1);
    }
    process.exit(0);
  }

  // verify mode: lightweight armament check for doctor/CI (no browser capture)
  if (mode === "verify") {
    const files = existsSync(BASE_DIR) ? readdirSync(BASE_DIR).filter(f => f.endsWith(".png")) : [];
    if (files.length === 0) {
      console.log(`SKIP check-visual: no baseline in ${BASE_DIR.replace(ROOT + "/", "")} (run: npm run visual:baseline)`);
      process.exit(0);
    }
    // An axis that produces the same pixels as the default axis is not an axis
    // — it is a second name for the same measurement. Prove at least one shot
    // per non-default axis actually differs from its default counterpart.
    const problems = [];
    for (const axis of AXES.filter(a => a.id && !a.joint)) {
      const forAxis = files.filter(f => f.endsWith(`--${axis.id}.png`));
      if (!forAxis.length) { problems.push(`axis "${axis.id}" has no baseline shots`); continue; }
      const changed = forAxis.some(f => {
        const base = join(BASE_DIR, f.slice(0, -`--${axis.id}.png`.length) + ".png");
        return existsSync(base) && hash(readFileSync(join(BASE_DIR, f))) !== hash(readFileSync(base));
      });
      if (!changed) problems.push(`axis "${axis.id}" is identical to the default in every shot — it measures nothing`);
    }
    if (problems.length) {
      console.log("FAIL check-visual: axis liveness");
      for (const p of problems) console.log(`     - ${p}`);
      process.exit(1);
    }
    console.log(`OK   check-visual: baseline armed (${files.length} screenshots in ${BASE_DIR.replace(ROOT + "/", "")}, ${AXES.length - 1} extra axis/axes live); run npm run visual:check for full comparison`);
    process.exit(0);
  }

  // compare mode
  if (!existsSync(BASE_DIR) || readdirSync(BASE_DIR).filter(f => f.endsWith(".png")).length === 0) {
    console.log(`SKIP check-visual: no baseline in ${BASE_DIR.replace(ROOT + "/", "")} (run: npm run visual:baseline)`);
    process.exit(0);
  }

  rmSync(CUR_DIR, { recursive: true, force: true });
  mkdirSync(DIFF_DIR, { recursive: true });
  console.log(`check-visual: capturing current screenshots to ${CUR_DIR}`);
  const { captured, failures: capFailures } = await capture(CUR_DIR);

  const baselineFiles = readdirSync(BASE_DIR).filter(f => f.endsWith(".png")).sort();
  let compared = 0;
  let diffs = 0;
  let missing = 0;
  const diffList = [];

  // A byte hash is too strict for a rendered frame: text antialiasing moves a
  // handful of pixels between two captures of the same story (measured 2–102
  // of ~1.4 M here). Compare pixels in the browser the gate already owns, and
  // allow a tenth of a percent before calling a frame different — a missing
  // border or a moved control is orders of magnitude above that.
  const TOLERANCE = 0.001;
  // R38-H: per-file tolerance overrides for captures whose rasterization is
  // inherently unstable between identical runs. The chartworker story draws
  // a 50k-point dense sine: sub-pixel line placement flips edge pixels by
  // full contrast run-to-run (~3% of pixels), which no baseline can match —
  // measured across five same-harness recaptures. The override is narrow
  // (this story's captures only) and still catches gross regressions
  // (a missing chart is ~100% of the plot area).
  const FILE_TOLERANCE = { "contour-data-chartworker--large-dataset": 0.05 };
  const diffBrowser = await chromium.launch({ headless: true });
  const diffPage = await diffBrowser.newPage();
  const countDiff = async (aBuf, bBuf) => diffPage.evaluate(async ({ a, b }) => {
    const load = (src) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return { total: ia.width * ia.height, diff: Infinity };
    const canvas = document.createElement("canvas");
    canvas.width = ia.width;
    canvas.height = ia.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(ia, 0, 0);
    const da = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(ib, 0, 0);
    const db = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let diff = 0;
    // R38-H: a pixel counts only when a channel moves by more than the AA
    // jitter band (8/255). Exact-equality counting flagged dense-chart
    // antialiasing variance (chartworker: ~3% of pixels differing by 1-2
    // levels between identical captures) as regressions forever; real
    // changes — layout shifts, colour moves — exceed the band by far.
    for (let i = 0; i < da.length; i += 4) {
      const d = Math.max(
        Math.abs(da[i] - db[i]),
        Math.abs(da[i + 1] - db[i + 1]),
        Math.abs(da[i + 2] - db[i + 2]),
      );
      if (d > 8) diff++;
    }
    return { total: canvas.width * canvas.height, diff };
  }, { a: `data:image/png;base64,${aBuf.toString("base64")}`, b: `data:image/png;base64,${bBuf.toString("base64")}` });

  for (const file of baselineFiles) {
    const bPath = join(BASE_DIR, file);
    const cPath = join(CUR_DIR, file);
    if (!existsSync(cPath)) { missing++; diffList.push(`${file}: missing in current`); continue; }
    compared++;
    const bBuf = readFileSync(bPath);
    const cBuf = readFileSync(cPath);
    if (hash(bBuf) === hash(cBuf)) continue;
    const { total, diff } = await countDiff(bBuf, cBuf);
    const ratio = total ? diff / total : Infinity;
    const tol = Object.entries(FILE_TOLERANCE).find(([prefix]) => file.startsWith(prefix))?.[1] ?? TOLERANCE;
    if (ratio > tol) {
      diffs++;
      diffList.push(`${file}: ${diff}/${total} px (${(ratio * 100).toFixed(3)}%)`);
      writeFileSync(join(DIFF_DIR, `current-${file}`), cBuf);
      writeFileSync(join(DIFF_DIR, `baseline-${file}`), bBuf);
    }
  }
  await diffBrowser.close();

  console.log(`check-visual: ${compared} compared, ${diffs} differ, ${missing} missing, ${captured} captured`);
  if (capFailures.length) {
    console.log(`WARN ${capFailures.length} capture failure(s):`);
    for (const f of capFailures.slice(0, 10)) console.log(`     - ${f}`);
  }
  if (diffs > 0 || missing > 0) {
    console.log("FAIL visual regressions detected:");
    for (const d of diffList.slice(0, 30)) console.log(`     - ${d}`);
    console.log(`     evidence: ${DIFF_DIR}`);
    process.exit(1);
  }
  console.log("OK   check-visual: no visual regressions");
  process.exit(0);
}

main().catch((e) => { console.error("FAIL check-visual:", e.message); process.exit(1); });
