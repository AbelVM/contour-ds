import { expect, userEvent, waitFor } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Map/TimeLayers",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget", block: "c-layer-panel" },
  },
  argTypes: {
    value: { control: "number", description: "Current time on the slider axis (0–24)." },
  },
};

// The seam under test (R37-029): <contour-time-slider> emits
// `contour:time-change`; <contour-layer-panel> listens on the document and
// marks layers outside their window `is-out-of-range`, disabling their
// toggle and emitting `contour:layer-time`. Layers without a window always
// stay in range. The story wires nothing — the components do.
const ITEMS = JSON.stringify([
  { name: "Always", visible: true },
  { name: "Morning", visible: true, "time-from": "6", "time-to": "12" },
  { name: "Evening", visible: true, "time-from": "18", "time-to": "23" },
]);

const render = (args = {}) => {
  const wrap = document.createElement("div");
  wrap.style.display = "grid";
  wrap.style.gap = "var(--space-md)";

  const panel = document.createElement("contour-layer-panel");
  panel.setAttribute("label", "Timed layers");
  panel.setAttribute("items", ITEMS);

  const slider = document.createElement("contour-time-slider");
  slider.setAttribute("label", "Time of day");
  slider.setAttribute("min", "0");
  slider.setAttribute("max", "24");
  slider.setAttribute("value", String(args.value ?? 8));

  wrap.append(panel, slider);
  return wrap;
};

const rowFor = (canvasElement, name) =>
  [...canvasElement.querySelectorAll(".c-layer-panel__item")].find(
    (row) => row.querySelector(".c-layer-panel__name")?.textContent === name,
  );

export const Default = {
  parameters: {
    a11y: { test: "todo" },
    issue: "SB-DISABLED-CONTRAST",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "out-of-range layer rows are intentionally muted; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)",
      mitigation: "play asserts the time-window seam; in-range rows are gated by the error story in this file",
      review: "2027-01-09",
    },
  },
  args: { value: 8 },
  render,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-layer-panel");
    await expect(panel).toHaveClass(/c-layer-panel/);
    await expect(canvasElement.querySelector("contour-time-slider")).toHaveClass(/c-time-slider/);
    // The panel evaluates windows on `contour:time-change` (no initial pass),
    // so seed it with the slider's current value, as a consumer's first scrub
    // would. At 08:00 Morning (06–12) is in range; Evening (18–23) is not.
    const track = canvasElement.querySelector(".c-time-slider__track");
    track.dispatchEvent(new Event("input", { bubbles: true }));
    await waitFor(() => expect(rowFor(canvasElement, "Evening")).toHaveClass(/is-out-of-range/));
    await expect(rowFor(canvasElement, "Morning")).not.toHaveClass(/is-out-of-range/);
    await expect(rowFor(canvasElement, "Always")).not.toHaveClass(/is-out-of-range/);
  },
};

export const ScrubMovesLayers = {
  parameters: {
    a11y: { test: "todo" },
    issue: "SB-DISABLED-CONTRAST",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "out-of-range layer rows are intentionally muted; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)",
      mitigation: "play asserts the time-window seam; in-range rows are gated by the error story in this file",
      review: "2027-01-09",
    },
  },
  args: { value: 8 },
  render,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-layer-panel");
    const slider = canvasElement.querySelector("contour-time-slider");
    const track = slider.querySelector(".c-time-slider__track");
    await expect(track).toBeTruthy();

    const timeEvents = [];
    panel.addEventListener("contour:layer-time", (event) => timeEvents.push(event.detail));

    // Seed at 08:00 first (the panel evaluates on time-change only), so both
    // transitions are observable when we scrub.
    track.dispatchEvent(new Event("input", { bubbles: true }));
    await waitFor(() => expect(rowFor(canvasElement, "Evening")).toHaveClass(/is-out-of-range/));

    // Scrub to 20:00 — Morning leaves its window, Evening enters its own.
    track.value = "20";
    track.dispatchEvent(new Event("input", { bubbles: true }));
    await waitFor(() => expect(rowFor(canvasElement, "Evening")).not.toHaveClass(/is-out-of-range/));
    await expect(rowFor(canvasElement, "Morning")).toHaveClass(/is-out-of-range/);
    await expect(rowFor(canvasElement, "Morning").querySelector(".c-layer-panel__toggle"))
      .toHaveAttribute("aria-disabled", "true");
    // `key` is the layer id (slug of the name), falling back to the name.
    await expect(timeEvents.some((d) => (d.key === "evening" || d.key === "Evening") && d.inRange === true)).toBe(true);
    await expect(timeEvents.some((d) => (d.key === "morning" || d.key === "Morning") && d.inRange === false)).toBe(true);
  },
};

export const PlayAdvancesTime = {
  args: { value: 5 },
  render,
  play: async ({ canvasElement }) => {
    const slider = canvasElement.querySelector("contour-time-slider");
    await userEvent.click(slider.querySelector(".c-time-slider__play"));
    await waitFor(() => expect(slider.hasAttribute("is-playing")).toBe(true));
    // Playback advances the track and re-evaluates the windows.
    await waitFor(() => expect(Number(slider.querySelector(".c-time-slider__track").value)).toBeGreaterThan(5));
    // Stop before the story ends so the timer cannot leak into the next one.
    await userEvent.click(slider.querySelector(".c-time-slider__play"));
    await waitFor(() => expect(slider.hasAttribute("is-playing")).toBe(false));
  },
};
