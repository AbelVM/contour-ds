import { expect, waitFor } from "storybook/test";
import "../dist/wc/interaction.mjs";

export default {
  title: "Contour/Overlays/SideSheet",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    side: { control: "select", options: ["start", "end"] },
    size: { control: "select", options: ["sm", "md", "lg"] },
    mode: { control: "select", options: ["push", "overlay"] },
  },
};

const render = (args = {}) => {
  const s = document.createElement("contour-side-sheet");
  if (args.side) s.setAttribute("side", args.side);
  if (args.size) s.setAttribute("size", args.size);
  if (args.mode) s.setAttribute("mode", args.mode);
  if (args.title) s.setAttribute("title", args.title);
  if (args.open) s.setAttribute("open", "");
  const body = document.createElement("p");
  body.textContent = "Side sheet content";
  s.appendChild(body);
  return s;
};

export const Default = {
  args: { side: "end", size: "md", mode: "overlay", title: "Filters" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-side-sheet/);
    await expect(s).toHaveAttribute("role", "dialog");
    await expect(s).toHaveClass(/c-side-sheet--end/);
    await expect(s).toHaveClass(/c-side-sheet--md/);
    // A modal sheet marks itself modal; a non-modal one must not.
    await expect(s).toHaveAttribute("aria-modal", "true");
  },
};

export const OpenCloseEvents = {
  args: { side: "end", title: "Filters", open: true },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s).toHaveClass(/is-open/);
    let closed = 0;
    s.addEventListener("contour:close", () => { closed += 1; });

    s.close();
    await waitFor(() => expect(s.hasAttribute("open")).toBe(false));
    await expect(s.classList.contains("is-open")).toBe(false);
    await waitFor(() => expect(closed).toBe(1));
  },
};

export const EscapeCloses = {
  args: { side: "end", title: "Filters", open: true },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s.hasAttribute("open")).toBe(true);
    // The sheet listens on the document, so Escape works wherever focus is.
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await waitFor(() => expect(s.hasAttribute("open")).toBe(false));
  },
};

export const SwipeToClose = {
  args: { side: "end", size: "md", mode: "overlay", title: "Filters", open: true },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-side-sheet");
    await expect(s.hasAttribute("open")).toBe(true);
    // R34-96: a swipe only starts inside the edge zone of the anchored edge
    // (24px), so the drag must begin at the sheet's physical end edge — not at
    // clientX 0, which is the far side of the viewport.
    const r = s.getBoundingClientRect();
    const startX = r.right - 4;
    const endX = r.right + 120;
    s.dispatchEvent(new PointerEvent("pointerdown", { clientX: startX, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: endX, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: endX, pointerType: "touch", bubbles: true }));
    await waitFor(() => expect(s.hasAttribute("open")).toBe(false));
  },
};
