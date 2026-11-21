import { expect, userEvent, waitFor } from "storybook/test";
import "../dist/wc/map.mjs";

export default {
  title: "Contour/Map/TimeSlider",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    label: { control: "text" },
    value: { control: "text" },
    loop: { control: "boolean" },
  },
};

const render = (args = {}) => {
  const s = document.createElement("contour-time-slider");
  s.setAttribute("value", args.value || "25");
  if (args.label) s.setAttribute("label", args.label);
  if (args.loop) s.setAttribute("loop", "");
  return s;
};

export const Default = {
  args: { value: "25" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-time-slider");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-time-slider/);
    await expect(s).toHaveAttribute("role", "group");
    const track = s.querySelector(".c-time-slider__track");
    await expect(track).toHaveAttribute("type", "range");
    await expect(track.value).toBe("25");
    await expect(s.querySelector(".c-time-slider__time")).toHaveTextContent("25");
  },
};

export const ValueReflects = {
  args: { value: "25" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-time-slider");
    s.setAttribute("value", "75");
    // The track is rebuilt on the attribute change, so re-query it.
    await waitFor(() => expect(s.querySelector(".c-time-slider__track").value).toBe("75"));
    await expect(s.querySelector(".c-time-slider__time")).toHaveTextContent("75");
  },
};

export const PlayPause = {
  args: { value: "0" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-time-slider");
    let played = 0;
    let paused = 0;
    s.addEventListener("contour:play", () => { played += 1; });
    s.addEventListener("contour:pause", () => { paused += 1; });

    await userEvent.click(s.querySelector(".c-time-slider__play"));
    await waitFor(() => expect(s.hasAttribute("is-playing")).toBe(true));
    // The play button is rebuilt with the state, so re-query it.
    await expect(s.querySelector(".c-time-slider__play")).toHaveAttribute("data-state", "pause");
    await expect(played).toBe(1);

    // Stop the timer before the story ends so it cannot leak into the next one.
    await userEvent.click(s.querySelector(".c-time-slider__play"));
    await waitFor(() => expect(s.hasAttribute("is-playing")).toBe(false));
    await expect(s.querySelector(".c-time-slider__play")).toHaveAttribute("data-state", "play");
    await expect(paused).toBe(1);
  },
};
