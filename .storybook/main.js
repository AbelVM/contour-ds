/** @type { import('@storybook/web-components-vite').StorybookConfig } */
const config = {
  stories: [
    "../stories/**/*.mdx",
    "../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)",
  ],
  addons: [
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-vitest",
  ],
  staticDirs: ["../dist"],
  framework: "@storybook/web-components-vite",
  viteFinal: async (config) => {
    config.build = config.build || {};
    config.build.rollupOptions = config.build.rollupOptions || {};
    config.build.rollupOptions.output = config.build.rollupOptions.output || {};
    config.build.rollupOptions.output.manualChunks = (id) => {
      // R35-036: split the heavy workshop-only deps out of the WC bundle so a
      // cold load does not ship a 1MB map-canvas chunk beside the runtime. These
      // are build-time workshop artifacts, never the consumer package.
      if (id.includes("maplibre-gl")) return "maplibre";
      if (id.includes("axe-core") || id.includes("@axe-core")) return "axe";
      if (id.includes("contour-wc")) return "contour-wc";
      return undefined;
    };
    return config;
  },
};
export default config;
