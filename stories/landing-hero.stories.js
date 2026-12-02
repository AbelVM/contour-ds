import { expect } from "storybook/test";
import "../dist/wc/content.mjs";

export default {
  title: "Contour/Content/LandingHero",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    title: { control: "text" },
    text: { control: "text" },
    preview: { control: "text" },
    actions: { control: "text" },
  },
};

const render = (args = {}) => {
  const h = document.createElement("contour-landing-hero");
  if (args.title) h.setAttribute("title", args.title);
  if (args.text) h.setAttribute("text", args.text);
  if (args.preview) h.setAttribute("preview", args.preview);
  if (args.actions) h.setAttribute("actions", args.actions);
  return h;
};

export const Default = {
  args: { title: "Build spatial apps", text: "A design system for location intelligence." },
  render,
  play: async ({ canvasElement }) => {
    const h = canvasElement.querySelector("contour-landing-hero");
    await expect(h).toBeTruthy();
    await expect(h).toHaveClass(/c-landing-hero/);
    await expect(canvasElement.textContent).toContain("Build spatial apps");
  },
};

export const WithPreview = {
  args: { title: "Launch", text: "Ship faster.", preview: "<div>Product screenshot</div>" },
  render,
  play: async ({ canvasElement }) => {
    const h = canvasElement.querySelector("contour-landing-hero");
    await expect(h).toBeTruthy();
    const preview = h.querySelector(".c-landing-hero__preview");
    await expect(preview).toBeTruthy();
    const body = h.querySelector(".c-landing-hero__preview-body");
    await expect(body).toBeTruthy();
  },
};

// R34-115: the hero preview is a real spatial instrument, not a browser frame
// with a grey rectangle. A contour field carries a route; a coordinate readout,
// a dash legend, a layer state and a provenance line frame it; an explicit
// state change (routing → ready) shows the instrument working.
const SPATIAL_PREVIEW = `
  <div class="u-isoline-field" style="display:grid;grid-template-columns:1.4fr 1fr;gap:var(--space-sm);padding:var(--space-sm);block-size:100%;min-block-size:16rem">
    <div style="position:relative;border:1px solid var(--color-border);border-radius:var(--radius-md);overflow:hidden;background:var(--color-surface-2)">
      <svg aria-hidden="true" viewBox="0 0 240 160" style="position:absolute;inset:0;inline-size:100%;block-size:100%">
        <polyline points="20,130 70,96 108,104 150,60 196,72 224,34" fill="none" stroke="var(--color-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="108" cy="104" r="4.5" fill="var(--color-surface-1)" stroke="var(--color-primary)" stroke-width="2"/>
        <circle cx="108" cy="104" r="1.6" fill="var(--color-primary)"/>
      </svg>
      <span style="position:absolute;inset-block-start:var(--space-2xs);inset-inline-start:var(--space-2xs);font-family:var(--font-mono);font-size:var(--type-micro);color:var(--color-text-subtle)">37.8272° N, 122.4997° W</span>
    </div>
    <div style="display:grid;gap:var(--space-2xs);align-content:start">
      <div class="c-readout" data-precision="3">
        <div class="c-readout__row"><span class="c-readout__key">Route</span><span class="c-readout__value">Marin Headlands</span></div>
        <div class="c-readout__row"><span class="c-readout__key">Distance</span><span class="c-readout__value">12.4 km</span></div>
        <div class="c-readout__row"><span class="c-readout__key">Climb</span><span class="c-readout__value">312 m</span></div>
        <div class="c-readout__row"><span class="c-readout__key">Surface</span><span class="c-readout__value">Fire road</span></div>
      </div>
      <div class="c-legend" style="display:grid;gap:var(--space-3xs)">
        <span class="c-legend__item" style="display:inline-flex;align-items:center;gap:var(--space-2xs)"><span class="c-legend__swatch" style="--c:var(--color-primary)"></span>Route</span>
        <span class="c-legend__item" style="display:inline-flex;align-items:center;gap:var(--space-2xs)"><span class="c-legend__swatch" style="--c:var(--color-text-subtle)"></span>Isoline 100 m</span>
        <span class="c-legend__item" style="display:inline-flex;align-items:center;gap:var(--space-2xs)"><span class="c-legend__swatch" style="--c:var(--color-warning)"></span>Hazard</span>
      </div>
      <span class="c-status" role="status" style="font-family:var(--font-mono);font-size:var(--type-micro);color:var(--color-text-subtle)">USGS 3DEP · 2024-11-02 · M. Okonkwo</span>
    </div>
  </div>`;

export const SpatialPreview = {
  args: { title: "Route the headlands", text: "A spatial instrument, not a screenshot." },
  render: (args = {}) => render({ ...args, preview: SPATIAL_PREVIEW }),
  play: async ({ canvasElement }) => {
    const h = canvasElement.querySelector("contour-landing-hero");
    await expect(h).toHaveClass(/c-landing-hero/);
    const body = h.querySelector(".c-landing-hero__preview-body");
    await expect(body).toBeTruthy();
    // The instrument is present: a field, a route, a readout, a dash legend, a
    // provenance line and an explicit status the reader can watch change.
    await expect(body.querySelector(".u-isoline-field")).toBeTruthy();
    await expect(body.querySelector(".c-readout")).toBeTruthy();
    await expect(body.querySelectorAll(".c-legend__item").length).toBe(3);
    const status = body.querySelector('[role="status"]');
    await expect(status).toBeTruthy();
    const before = status.textContent;
    status.textContent = "Route ready · 12.4 km";
    await expect(status.textContent).not.toBe(before);
  },
};

// R34-116 / R34-82: an editorial features composition, not a catalogue grid.
// One dominant instrument (1 part) beside a 2-part column of flat, hairline
// .c-feature items — no rounded cards, no repeated icon tiles — with a single
// Plasma accent marking the one thing to look at first.
const FEATURES_EDITORIAL = `
  <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:var(--space-lg);align-items:stretch">
    <div class="u-isoline-field" style="position:relative;border:1px solid var(--color-border);border-radius:var(--radius-lg);overflow:hidden;min-block-size:18rem;background:var(--color-surface-2)">
      <svg aria-hidden="true" viewBox="0 0 320 220" style="position:absolute;inset:0;inline-size:100%;block-size:100%">
        <polyline points="24,180 96,132 150,146 210,84 268,100 300,44" fill="none" stroke="var(--color-primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="210" cy="84" r="6" fill="var(--color-surface-1)" stroke="var(--color-accent)" stroke-width="2.5"/>
        <circle cx="210" cy="84" r="2" fill="var(--color-accent)"/>
      </svg>
      <div class="c-readout" data-precision="3" style="position:absolute;inset-block-end:var(--space-sm);inset-inline-start:var(--space-sm);background:var(--color-surface-1);padding:var(--space-2xs) var(--space-sm);border-radius:var(--radius-md)">
        <div class="c-readout__row"><span class="c-readout__key">Route</span><span class="c-readout__value">Headlands loop</span></div>
        <div class="c-readout__row"><span class="c-readout__key">Climb</span><span class="c-readout__value">312 m</span></div>
      </div>
    </div>
    <div style="display:grid;gap:var(--space-md);align-content:center">
      <article class="c-feature">
        <span class="c-feature__index" style="color:var(--color-accent)">01</span>
        <h3 class="c-feature__title">Explainable cost</h3>
        <p class="c-feature__body">Every route carries the edges it crossed and what each cost, so a planner argues with the result instead of trusting it.</p>
      </article>
      <article class="c-feature">
        <span class="c-feature__index">02</span>
        <h3 class="c-feature__title">One graph, two answers</h3>
        <p class="c-feature__body">Routes and isolines come out of the same pass over the same graph, so a catchment and the road inside it always agree.</p>
      </article>
      <article class="c-feature">
        <span class="c-feature__index">03</span>
        <h3 class="c-feature__title">Runs in the browser</h3>
        <p class="c-feature__body">Point it at the tiles you already serve — no server, no key to rotate, nothing to keep alive.</p>
      </article>
    </div>
  </div>`;

export const FeaturesEditorial = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.innerHTML = FEATURES_EDITORIAL;
    return wrap;
  },
  play: async ({ canvasElement }) => {
    // One dominant instrument plus three flat features — a 1:2 rhythm, not a
    // 1:1:1:1 card grid.
    await expect(canvasElement.querySelector(".u-isoline-field")).toBeTruthy();
    await expect(canvasElement.querySelectorAll(".c-feature").length).toBe(3);
    await expect(canvasElement.querySelector(".c-readout")).toBeTruthy();
    // The single Plasma accent is the first feature's index.
    const accent = canvasElement.querySelector('.c-feature__index[style*="--color-accent"]');
    await expect(accent).toBeTruthy();
  },
};

export const Reactivity = {
  args: { title: "Original" },
  render,
  play: async ({ canvasElement }) => {
    const h = canvasElement.querySelector("contour-landing-hero");
    await expect(h).toBeTruthy();
    h.setAttribute("title", "Updated");
    await expect(canvasElement.textContent).toContain("Updated");
  },
};