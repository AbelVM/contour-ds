/**
 * Data family barrel — the data-surface web components, split into semantic
 * fragments. Importing this module registers every data component (the
 * fragments are side-effectful: each defines its own custom elements). The
 * build concatenates the fragments for the IIFE/ESM bundles; this barrel keeps
 * `contour-ds/wc/data.mjs` working for consumers who import the family by name.
 */
import "./data-readout.mjs";
import "./data-table.mjs";
import "./data-chart.mjs";
import "./data-chart-extra.mjs";
import "./data-gauge.mjs";
import "./data-series.mjs";
import "./data-legend.mjs";
import "./data-geo.mjs";
import "./data-export.mjs";
import "./data-glyphs.mjs";