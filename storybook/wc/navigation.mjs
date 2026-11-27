/**
 * Navigation family barrel — the navigation-surface web components, split into
 * semantic fragments. Importing this module registers every navigation
 * component (the fragments are side-effectful: each defines its own custom
 * elements). The build concatenates the fragments for the IIFE/ESM bundles;
 * this barrel keeps `contour-ds/wc/navigation.mjs` working for consumers who
 * import the family by name.
 */
import "./navigation-menu.mjs";
import "./navigation-shell.mjs";
import "./navigation-tree.mjs";