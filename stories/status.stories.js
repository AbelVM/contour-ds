import { expect } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";

// R31-153: a status/affordance story so the status vocabulary is shown, not
// only registered. Each state is carried by a word + shape, never colour alone.

export default {
  title: "Contour/UI/Status",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
};

export const Badge = {
  render: () => {
    const b = document.createElement("contour-badge");
    b.setAttribute("variant", "success");
    b.textContent = "Live";
    return b;
  },
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toHaveClass(/c-badge/);
    await expect(b).toHaveTextContent("Live");
  },
};

export const LiveBadge = {
  render: () => {
    const b = document.createElement("contour-live-badge");
    b.setAttribute("label", "Streaming");
    return b;
  },
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-live-badge");
    await expect(b).toBeTruthy();
    // The live state is a word, not a pulsing dot alone.
    await expect(b).toHaveTextContent(/Streaming/i);
  },
};

export const StatusLight = {
  render: () => {
    const s = document.createElement("contour-status-light");
    s.setAttribute("state", "ok");
    s.setAttribute("label", "All systems normal");
    return s;
  },
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-status-light");
    await expect(s).toHaveAttribute("state", "ok");
    await expect(s).toHaveTextContent(/normal/i);
  },
};

export const Banner = {
  render: () => {
    const b = document.createElement("contour-banner");
    b.setAttribute("variant", "warning");
    b.textContent = "Deprecation scheduled";
    return b;
  },
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-banner");
    await expect(b).toHaveClass(/c-banner/);
    await expect(b).toHaveTextContent(/Deprecation/);
  },
};