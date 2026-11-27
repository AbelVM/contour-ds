/**
 * Forms family barrel — the form-control web components, split into semantic
 * fragments. Importing this module registers every form component (the
 * fragments are side-effectful: each defines its own custom elements). The
 * build concatenates the fragments for the IIFE/ESM bundles; this barrel keeps
 * `contour-ds/wc/forms.mjs` working for consumers who import the family by name.
 */
import "./forms-field.mjs";
import "./forms-controls.mjs";
import "./forms-input.mjs";
import "./forms-groups.mjs";