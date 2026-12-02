import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Two modes, one config (R34-134). Local mode (the default, for running inside
// this checkout) resolves `contour-ds` from ../../dist through an alias, so the
// starter works before the package is published. npm mode (`CONTOUR_LOCAL=0`)
// drops the alias and resolves the published package from node_modules, which is
// what a consumer who ran `npm install contour-ds` gets. The build gate
// (tools/check-starters.mjs) installs the packed tarball and proves both modes.
const local = process.env.CONTOUR_LOCAL !== "0";

export default defineConfig({
  plugins: [react()],
  resolve: local
    ? { alias: { "contour-ds": new URL("../../dist", import.meta.url).pathname } }
    : undefined,
});