import { expect } from "storybook/test";
import "../dist/wc/content.mjs";

export default {
  title: "Contour/Content/Card",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    title: { control: "text" },
    variant: { control: "text" },
    heading: { control: "text" },
  },
};

const render = (args = {}) => {
  const c = document.createElement("contour-card");
  if (args.title) c.setAttribute("title", args.title);
  else c.setAttribute("title", "Card title");
  if (args.variant) c.setAttribute("variant", args.variant);
  if (args.heading) c.setAttribute("heading", args.heading);
  const p = document.createElement("p");
  p.textContent = args.body || "Card body content.";
  c.appendChild(p);
  return c;
};

export const Default = {
  args: { title: "Card title", body: "Card body content." },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-card/);
    await expect(c.querySelector(".c-card__title")).toHaveTextContent("Card title");
    await expect(canvasElement.textContent).toContain("Card body");
  },
};

export const Raised = {
  args: { title: "Raised", variant: "raised", body: "Raised surface." },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c.classList.contains("c-card--raised")).toBe(true);
  },
};

export const Sunken = {
  args: { title: "Sunken", variant: "sunken", body: "Sunken surface." },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-card");
    await expect(c).toBeTruthy();
    await expect(c.classList.contains("c-card--sunken")).toBe(true);
  },
};

// Per-state matrix (R34-26 / R34-65): the card's surface and action models.
export const StateMatrix = {
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const card = (args = {}) => {
      const c = document.createElement("contour-card");
      c.setAttribute("title", args.title || "Card title");
      if (args.variant) c.setAttribute("variant", args.variant);
      const p = document.createElement("p");
      p.textContent = args.body || "Card body content.";
      c.appendChild(p);
      return c;
    };

    grid.appendChild(cell("default", card()));

    const raised = card({ variant: "raised", title: "Raised" });
    grid.appendChild(cell("raised", raised));

    const sunken = card({ variant: "sunken", title: "Sunken" });
    grid.appendChild(cell("sunken", sunken));

    const link = card({ variant: "link", title: "Open route" });
    const a = document.createElement("a");
    a.href = "#route-1";
    a.textContent = "View route details";
    link.appendChild(a);
    grid.appendChild(cell("link", link));

    const selectable = card({ variant: "selectable", title: "Selectable" });
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    label.appendChild(box);
    label.appendChild(document.createTextNode(" Include this layer"));
    selectable.appendChild(label);
    grid.appendChild(cell("selectable", selectable));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(card({ title: "بطاقة" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(card({ title: "Compact" }));
    grid.appendChild(cell("compact", compact));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-card").length).toBe(7);
    await expect(canvasElement.querySelector('[data-state="raised"] contour-card')).toHaveClass(/c-card--raised/);
    await expect(canvasElement.querySelector('[data-state="sunken"] contour-card')).toHaveClass(/c-card--sunken/);
    await expect(canvasElement.querySelector('[data-state="link"] contour-card')).toHaveClass(/c-card--link/);
    await expect(canvasElement.querySelector('[data-state="link"] a')).toHaveAttribute("href", "#route-1");
    await expect(canvasElement.querySelector('[data-state="selectable"] input[type="checkbox"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
  },
};
