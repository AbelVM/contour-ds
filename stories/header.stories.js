import { expect } from "storybook/test";
import "../dist/contour.css";

// R34-24: header overflow / brand / action resize coverage.
//
// The header is page furniture that has to survive the widths a phone and a
// 200% zoom actually produce, with the long localized labels a real product
// ships. Each story renders the header inside a fixed-width frame so the
// container query on `.c-header__inner` (inline-size < 32rem) fires, then
// asserts the frame never scrolls horizontally and the brand, nav and actions
// all stay reachable — the failure the review named (a clipped title / action
// pushed out of the first viewport) made measurable.

const WIDTHS = {
  Default: null,
  Narrow390: "390px",
  Compact320: "320px",
  Zoom200: "640px", // 200% zoom halves the CSS viewport a 1280 screen reports
  LongLocalizedLabels: "390px",
};

const header = (labels) => {
  const el = document.createElement("header");
  el.className = "c-header";
  el.innerHTML = `
    <div class="container c-header__inner">
      <a class="c-brand" href="#top">
        <span class="c-mark"><svg aria-hidden="true"><use href="#i-mark"></use></svg></span>
        <span class="c-brand__name">${labels.brand}</span>
      </a>
      <nav class="c-header__nav" aria-label="Sections">
        <a href="#features">${labels.nav[0]}</a>
        <a href="#pricing">${labels.nav[1]}</a>
        <a href="#faq">${labels.nav[2]}</a>
      </nav>
      <div class="c-header__actions">
        <button class="c-btn c-btn--icon c-btn--secondary c-scheme-toggle" type="button" aria-label="Switch to dark theme">
          <span class="c-scheme-toggle__icons" aria-hidden="true">
            <svg class="c-scheme-toggle__sun"><use href="#i-sun"></use></svg>
            <svg class="c-scheme-toggle__moon"><use href="#i-moon"></use></svg>
          </span>
        </button>
        <button class="c-btn c-btn--outline" type="button">${labels.cta}</button>
      </div>
    </div>`;
  return el;
};

const LABELS = {
  brand: "Contour",
  nav: ["Features", "Pricing", "FAQ"],
  cta: "Get started",
};
const LONG = {
  brand: "Contour Routing Intelligence",
  nav: ["Funktionsübersicht", "Preisgestaltung", "Häufig gestellte Fragen"],
  cta: "Jetzt loslegen",
};

const mount = (name) => {
  const frame = document.createElement("div");
  if (WIDTHS[name]) {
    frame.style.inlineSize = WIDTHS[name];
    frame.style.maxInlineSize = "100%";
    frame.style.marginInline = "auto";
    frame.style.border = "1px dashed var(--color-border)";
  }
  frame.appendChild(header(name === "LongLocalizedLabels" ? LONG : LABELS));
  return frame;
};

const assertHeaderFits = async (canvasElement, name) => {
  const h = canvasElement.querySelector(".c-header");
  await expect(h).toBeTruthy();
  await expect(h.querySelector(".c-brand")).toBeTruthy();
  await expect(h.querySelector(".c-header__nav")).toBeTruthy();
  await expect(h.querySelector(".c-header__actions .c-btn--outline")).toBeTruthy();
  // The frame must not scroll horizontally: no clipped action, no overflow.
  const inner = canvasElement.querySelector(".c-header__inner");
  const overflow = inner.scrollWidth - inner.clientWidth;
  expect(overflow, `${name}: header inner overflows horizontally by ${overflow}px`).toBeLessThanOrEqual(1);
};

export default {
  title: "Contour/Page/Header",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" },
  },
};

export const Default = {
  render: () => mount("Default"),
  play: async ({ canvasElement }) => assertHeaderFits(canvasElement, "Default"),
};

export const Narrow390 = {
  render: () => mount("Narrow390"),
  play: async ({ canvasElement }) => assertHeaderFits(canvasElement, "Narrow390"),
};

export const Compact320 = {
  render: () => mount("Compact320"),
  play: async ({ canvasElement }) => assertHeaderFits(canvasElement, "Compact320"),
};

export const Zoom200 = {
  render: () => mount("Zoom200"),
  play: async ({ canvasElement }) => assertHeaderFits(canvasElement, "Zoom200"),
};

export const LongLocalizedLabels = {
  render: () => mount("LongLocalizedLabels"),
  play: async ({ canvasElement }) => assertHeaderFits(canvasElement, "LongLocalizedLabels"),
};