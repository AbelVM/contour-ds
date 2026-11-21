import { defineConfig } from "astro/config";

export default defineConfig({
  // Resolve contour-ds from the local checkout until published to npm.
  // The alias points at dist/ because that is where contour.min.css is built.
  vite: {
    resolve: {
      alias: {
        "contour-ds": new URL("../../dist", import.meta.url).pathname,
      },
    },
  },
});
