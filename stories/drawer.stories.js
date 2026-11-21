import { expect, userEvent } from "storybook/test";
import "../dist/wc/feedback.mjs";

export default {
  title: "Contour/Overlays/Drawer",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    title: { control: "text" },
    body: { control: "text" },
    size: { control: "text" },
  },
};

const render = (args = {}) => {
  const d = document.createElement("contour-drawer");
  if (args.title) d.setAttribute("title", args.title);
  else d.setAttribute("title", "Settings");
  if (args.size) d.setAttribute("size", args.size);
  if (args.open) d.setAttribute("open", "");
  const p = document.createElement("p");
  p.textContent = args.body || "Drawer body";
  d.appendChild(p);
  return d;
};

export const Default = {
  args: { title: "Settings", body: "Drawer body" },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-drawer");
    await expect(d).toBeTruthy();
    await expect(d).toHaveClass(/c-drawer/);
    await expect(d).toHaveAttribute("role", "dialog");
    await expect(canvasElement.textContent).toContain("Settings");
    // The title names the dialog through aria-labelledby, not a bare heading.
    const title = d.querySelector(".c-drawer__title");
    await expect(d).toHaveAttribute("aria-labelledby", title.id);
  },
};

export const Open = {
  args: { title: "Settings", body: "Drawer body", open: true },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-drawer");
    await expect(d).toBeTruthy();
    await expect(d.classList.contains("is-open")).toBe(true);
    await expect(d).toHaveAttribute("open");
  },
};

export const OpenCloseEvents = {
  args: { title: "Settings", body: "Drawer body", open: true },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-drawer");
    let closed = 0;
    d.addEventListener("contour:close", () => { closed += 1; });

    const close = d.querySelector(".c-drawer__close");
    await expect(close).toBeTruthy();
    await userEvent.click(close);

    await expect(d.hasAttribute("open")).toBe(false);
    await expect(d.classList.contains("is-open")).toBe(false);
    await expect(closed).toBe(1);
  },
};

export const EscapeCloses = {
  args: { title: "Settings", body: "Drawer body", open: true },
  render,
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector("contour-drawer");
    await expect(d.hasAttribute("open")).toBe(true);
    d.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await expect(d.hasAttribute("open")).toBe(false);
  },
};
