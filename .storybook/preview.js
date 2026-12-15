import "../dist/contour.css";
import "../dist/contour-wc.esm.js";
import iconSprite from "../src/svg/icons.svg?raw";
// R37-064: Contour panel data (tokens/events/a11y per block) from dist/ artifacts.
import { withContourPanel } from "./contour-addon.js";
import contourContract from "../dist/contour.components.json";
import contourA11y from "../dist/contour.a11y.json";
import contourEvents from "../dist/contour.event-schemas.json";

if (typeof document !== "undefined" && !document.querySelector("#contour-icon-sprite")) {
  const sprite = document.createElement("div");
  sprite.id = "contour-icon-sprite";
  sprite.innerHTML = iconSprite;
  sprite.setAttribute("aria-hidden", "true");
  document.body.appendChild(sprite);
}

/** @type { import('@storybook/web-components-vite').Preview } */
const globalTypes = {
  theme: {
    name: "Theme",
    description: "Contour theme",
    defaultValue: "light",
    toolbar: {
      title: "Theme",
      icon: "circlehollow",
      items: [
        { value: "light", title: "Light" },
        { value: "dark", title: "Dark" },
      ],
    },
  },
  density: {
    name: "Density",
    description: "Contour density",
    defaultValue: "default",
    toolbar: {
      title: "Density",
      icon: "ruler",
      items: [
        { value: "default", title: "Default" },
        { value: "compact", title: "Compact" },
        { value: "roomy", title: "Roomy" },
      ],
    },
  },
  motion: {
    name: "Motion",
    description: "Reduced motion",
    defaultValue: "normal",
    toolbar: {
      title: "Motion",
      icon: "play",
      items: [
        { value: "normal", title: "Normal" },
        { value: "reduced", title: "Reduced" },
      ],
    },
  },
  forcedColors: {
    name: "Forced colors",
    description: "Forced colors mode",
    defaultValue: "off",
    toolbar: {
      title: "Forced colors",
      icon: "paintbrush",
      items: [
        { value: "off", title: "Off" },
        { value: "on", title: "On" },
      ],
    },
  },
  dir: {
    name: "Direction",
    description: "Text direction (dir attribute on the root)",
    defaultValue: "ltr",
    toolbar: {
      title: "Direction",
      icon: "arrowleft",
      items: [
        { value: "ltr", title: "LTR" },
        { value: "rtl", title: "RTL" },
      ],
    },
  },
};

const decorators = [
  withContourPanel({ contract: contourContract, a11y: contourA11y, events: contourEvents }),
  (story, context) => {
    const theme = context.globals.theme || "light";
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    let colorScheme = document.head.querySelector('meta[name="color-scheme"]');
    if (!colorScheme) {
      colorScheme = document.createElement("meta");
      colorScheme.name = "color-scheme";
      document.head.appendChild(colorScheme);
    }
    colorScheme.content = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
    const density = context.globals.density || "default";
    document.documentElement.setAttribute("data-density", density);
    const motion = context.globals.motion || "normal";
    document.documentElement.classList.toggle("reduce-motion", motion === "reduced");
    let motionStyle = document.head.querySelector("#storybook-motion-mode");
    if (!motionStyle) {
      motionStyle = document.createElement("style");
      motionStyle.id = "storybook-motion-mode";
      document.head.appendChild(motionStyle);
    }
    motionStyle.textContent = motion === "reduced"
      ? ".reduce-motion, .reduce-motion *, .reduce-motion *::before, .reduce-motion *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }"
      : "";
    const forced = context.globals.forcedColors || "off";
    document.documentElement.classList.toggle("forced-colors", forced === "on");
    let forcedColorsStyle = document.head.querySelector("#storybook-forced-colors");
    if (!forcedColorsStyle) {
      forcedColorsStyle = document.createElement("style");
      forcedColorsStyle.id = "storybook-forced-colors";
      document.head.appendChild(forcedColorsStyle);
    }
    forcedColorsStyle.textContent = forced === "on"
      ? ".forced-colors, .forced-colors * { forced-color-adjust: none !important; } .forced-colors body { background: Canvas !important; color: CanvasText !important; } .forced-colors button, .forced-colors input, .forced-colors select, .forced-colors textarea { background: ButtonFace !important; color: ButtonText !important; border-color: ButtonText !important; }"
      : "";
    const dir = context.globals.dir || "ltr";
    document.documentElement.setAttribute("dir", dir);
    return story();
  },
];

const preview = {
  parameters: {
    options: {
      storySort: {
        order: [
          "Contour",
          [
            "Foundations",
            "Forms",
            "Navigation",
            "Overlays",
            "Interaction",
            "Feedback",
            "Content",
            "Data",
            "Map",
            "Layout",
            "Page",
            "Docs",
            "Dashboard",
            "Workflows",
            "UI",
            "Compositions",
            "Promoted",
            "Elements",
            "Catalog",
            "*",
          ],
        ],
      },
    },
    docs: {
      description: {
        component: "Contour web component. Attributes, states, variants, events and a11y notes are derived from `dist/contour.components.json`, `dist/contour.a11y.json` and `dist/contour.event-schemas.json` — see the Contour panel.",
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      config: {},
      test: "error",
      options: {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      },
    },
    viewport: {
      options: {
        mobile: { name: "Mobile 390", styles: { width: "390px", height: "844px" } },
        desktop: { name: "Desktop 1440", styles: { width: "1440px", height: "900px" } },
        wide: { name: "Wide 1920", styles: { width: "1920px", height: "1080px" } },
      },
    },
  },
  globalTypes,
  decorators,
};

export { decorators, globalTypes };
export default preview;
