import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Resolve contour-ds from the local checkout until it is published to npm.
  // The alias points at dist/ because that is where contour.min.css is built;
  // once published, drop the alias and keep the bare import.
  resolve: {
    alias: {
      "contour-ds": new URL("../../dist", import.meta.url).pathname,
    },
  },
});
