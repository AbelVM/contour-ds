import { expect } from "storybook/test";
import "../dist/wc/data.mjs";

export default {
  title: "Contour/Data/Sparkline",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    points: { control: "text" },
  },
};

const DATA = JSON.stringify([1, 3, 2, 5, 4, 6]);

const render = (args = {}) => {
  const s = document.createElement("contour-sparkline");
  s.setAttribute("points", args.points || DATA);
  if (args.label) s.setAttribute("aria-label", args.label);
  return s;
};

// The path is the component. A story that asserts only that the element
// exists and carries its class would pass on a sparkline that drew nothing —
// which is exactly the failure the single-point guard was added for.
const pathOf = (canvasElement) => canvasElement.querySelector("contour-sparkline .c-sparkline__line path");

// The x coordinate is fractional (`i * 100 / (n - 1)`), so a `\d+` pattern
// silently matches only the first pair and every comparison becomes 0 < 0.
const coords = (d) => {
  const nums = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  return nums.length >= 2 ? [[nums[0], nums[1]], [nums[2], nums[3]]] : [];
};

export const Default = {
  args: { points: DATA },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sparkline");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-sparkline/);
    await expect(s).toHaveAttribute("role", "img");

    const path = pathOf(canvasElement);
    await expect(path).toBeTruthy();
    const d = await path.getAttribute("d");
    // Six points, so five segments after the initial moveto.
    await expect(d.match(/L/g)?.length).toBe(5);
    await expect(d).not.toContain("NaN");
  },
};

// There is no `variant` attribute on this component: it is not observed, it
// has no CSS modifier, and the inventory records no variants. The earlier
// stories set one anyway and asserted only that the element existed, so a dead
// attribute read as a colour variant. These two stories describe the *shape* of
// the series instead, which is what the component actually draws.
export const Rising = {
  args: { points: JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8]) },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sparkline");
    await expect(s).toBeTruthy();

    const d = await pathOf(canvasElement).getAttribute("d");
    await expect(d.match(/L/g)?.length).toBe(7);
    // A rising series ends higher on the canvas than it starts: y falls as the
    // value rises, because the path is drawn in SVG coordinates.
    const ys = coords(d).map((p) => p[1]);
    await expect(ys[ys.length - 1]).toBeLessThan(ys[0]);
  },
};

export const Falling = {
  args: { points: JSON.stringify([8, 7, 6, 5, 4, 3, 2, 1]) },
  render,
  play: async ({ canvasElement }) => {
    const d = await pathOf(canvasElement).getAttribute("d");
    const ys = coords(d).map((p) => p[1]);
    await expect(ys[ys.length - 1]).toBeGreaterThan(ys[0]);
  },
};

export const SinglePointDoesNotDisappear = {
  args: { points: JSON.stringify([0.5]) },
  render,
  play: async ({ canvasElement }) => {
    // `i / (n - 1)` is NaN for a one-point series, and a NaN `d` renders as no
    // path at all — the sparkline silently vanished. Pin it to the midpoint.
    const path = pathOf(canvasElement);
    await expect(path).toBeTruthy();
    const d = await path.getAttribute("d");
    await expect(d).not.toContain("NaN");
    await expect(d).toContain("50");
  },
};

export const TooltipFollowsPointer = {
  args: { points: DATA, label: "Trips per minute" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-sparkline");
    const svg = s.querySelector("svg");
    const tip = s.querySelector(".c-sparkline__tooltip");

    await expect(tip).toBeTruthy();
    await expect(tip).toHaveAttribute("hidden", "");

    const box = await svg.getBoundingClientRect();
    svg.dispatchEvent(new MouseEvent("mousemove", {
      clientX: box.left + box.width / 2,
      clientY: box.top + 4,
      bubbles: true,
    }));

    // The dot is hidden until the pointer is over the plot; the tooltip is the
    // only place the value at a position is readable.
    await expect(s.querySelector(".c-sparkline__dot")).not.toHaveAttribute("hidden");
    await expect(tip).not.toHaveAttribute("hidden");
  },
};

export const EmptyAndErrorStates = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const empty = document.createElement("contour-sparkline");
    empty.setAttribute("points", JSON.stringify([]));

    const broken = document.createElement("contour-sparkline");
    broken.setAttribute("points", "{not json");

    wrap.append(empty, broken);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const [empty, broken] = canvasElement.querySelectorAll("contour-sparkline");
    // Neither may leave a stale path behind: a sparkline that keeps the last
    // good series after its data turns bad is worse than one that says so.
    await expect(empty.querySelector("svg")).toBeNull();
    await expect(broken.querySelector("svg")).toBeNull();
    await expect(empty.textContent).not.toBe("");
    await expect(broken.textContent).not.toBe("");
  },
};