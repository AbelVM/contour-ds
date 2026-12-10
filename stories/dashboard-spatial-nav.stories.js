import { expect, userEvent } from "storybook/test";
import "../dist/wc/dashboard.mjs";
import "../dist/wc/layout.mjs";
import "../dist/wc/feedback.mjs";
import "../dist/wc/forms.mjs";

export default {
  title: "Contour/Dashboard/SpatialNav",
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" }, contour: { maturity: "composition" } },
};

export const SpatialNavigation = {
  render: () => {
    const grid = document.createElement("contour-dashboard-grid");
    grid.setAttribute("cols", "2");
    grid.setAttribute("gap", "var(--space-sm)");
    grid.setAttribute("data-spatial-nav", "");
    grid.style.width = "600px";
    grid.style.height = "400px";
    const panels = [
      { title: "Widget 1", color: "var(--color-surface-1)" },
      { title: "Widget 2", color: "var(--color-surface-2)" },
      { title: "Widget 3", color: "var(--color-surface-1)" },
      { title: "Widget 4", color: "var(--color-surface-2)" },
    ];
    panels.forEach((p, i) => {
      const panel = document.createElement("div");
      panel.className = "c-panel";
      panel.style.background = p.color;
      panel.style.minHeight = "150px";
      panel.innerHTML = `
        <header class="c-panel__header">
          <h3 class="c-panel__title">${p.title}</h3>
        </header>
        <div class="c-panel__body">
          <button class="c-btn c-btn--primary" data-action="primary">Primary Action</button>
          <button class="c-btn c-btn--ghost" data-action="secondary">Secondary</button>
        </div>
      `;
      grid.appendChild(panel);
    });
    return grid;
  },
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector("contour-dashboard-grid");
    await expect(grid).toBeTruthy();
    await expect(grid.hasAttribute("data-spatial-nav")).toBe(true);
    const widgets = grid.querySelectorAll(":scope > div.c-panel");
    await expect(widgets.length).toBe(4);
    widgets.forEach((w) => {
      expect(w.hasAttribute("tabindex")).toBe(true);
    });
    expect(widgets[0].getAttribute("tabindex")).toBe("0");
    expect(widgets[1].getAttribute("tabindex")).toBe("-1");
    expect(widgets[2].getAttribute("tabindex")).toBe("-1");
    expect(widgets[3].getAttribute("tabindex")).toBe("-1");
  },
};

export const ArrowNavigation = {
  render: () => {
    const grid = document.createElement("contour-dashboard-grid");
    grid.setAttribute("cols", "2");
    grid.setAttribute("gap", "var(--space-sm)");
    grid.setAttribute("data-spatial-nav", "");
    grid.style.width = "600px";
    grid.style.height = "400px";
    const panels = [
      { title: "Widget 1" },
      { title: "Widget 2" },
      { title: "Widget 3" },
      { title: "Widget 4" },
    ];
    panels.forEach((p) => {
      const panel = document.createElement("div");
      panel.className = "c-panel";
      panel.style.minHeight = "150px";
      panel.innerHTML = `
        <header class="c-panel__header"><h3 class="c-panel__title">${p.title}</h3></header>
        <div class="c-panel__body"><button class="c-btn c-btn--primary">Action</button></div>
      `;
      grid.appendChild(panel);
    });
    return grid;
  },
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector("contour-dashboard-grid");
    const widgets = grid.querySelectorAll(":scope > div.c-panel");
    widgets[0].focus();
    await expect(document.activeElement).toBe(widgets[0]);
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(widgets[1]);
    await userEvent.keyboard("{ArrowDown}");
    await expect(document.activeElement).toBe(widgets[3]);
    await userEvent.keyboard("{ArrowLeft}");
    await expect(document.activeElement).toBe(widgets[2]);
    await userEvent.keyboard("{ArrowUp}");
    await expect(document.activeElement).toBe(widgets[0]);
  },
};

export const DiveAndEscape = {
  render: () => {
    const grid = document.createElement("contour-dashboard-grid");
    grid.setAttribute("cols", "2");
    grid.setAttribute("gap", "var(--space-sm)");
    grid.setAttribute("data-spatial-nav", "");
    grid.style.width = "600px";
    grid.style.height = "400px";
    const panels = [
      { title: "Widget 1" },
      { title: "Widget 2" },
    ];
    panels.forEach((p) => {
      const panel = document.createElement("div");
      panel.className = "c-panel";
      panel.style.minHeight = "150px";
      panel.innerHTML = `
        <header class="c-panel__header"><h3 class="c-panel__title">${p.title}</h3></header>
        <div class="c-panel__body"><button class="c-btn c-btn--primary" data-testid="primary-btn">Primary</button></div>
      `;
      grid.appendChild(panel);
    });
    return grid;
  },
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector("contour-dashboard-grid");
    const widgets = grid.querySelectorAll(":scope > div.c-panel");
    widgets[0].focus();
    await expect(document.activeElement).toBe(widgets[0]);
    await userEvent.keyboard("{Enter}");
    const btn = widgets[0].querySelector("[data-testid='primary-btn']");
    await expect(document.activeElement).toBe(btn);
    await userEvent.keyboard("{Escape}");
    await expect(document.activeElement).toBe(widgets[0]);
  },
};

export const TypingGuard = {
  render: () => {
    const grid = document.createElement("contour-dashboard-grid");
    grid.setAttribute("cols", "2");
    grid.setAttribute("gap", "var(--space-sm)");
    grid.setAttribute("data-spatial-nav", "");
    grid.style.width = "600px";
    grid.style.height = "400px";
    const panel1 = document.createElement("div");
    panel1.className = "c-panel";
    panel1.style.minHeight = "150px";
    panel1.innerHTML = `
      <header class="c-panel__header"><h3 class="c-panel__title">Widget 1</h3></header>
      <div class="c-panel__body"><input class="c-input" placeholder="Type here..."></div>
    `;
    const panel2 = document.createElement("div");
    panel2.className = "c-panel";
    panel2.style.minHeight = "150px";
    panel2.innerHTML = `
      <header class="c-panel__header"><h3 class="c-panel__title">Widget 2</h3></header>
      <div class="c-panel__body"><button class="c-btn c-btn--primary">Action</button></div>
    `;
    grid.appendChild(panel1);
    grid.appendChild(panel2);
    return grid;
  },
  play: async ({ canvasElement, userEvent }) => {
    const grid = canvasElement.querySelector("contour-dashboard-grid");
    const widgets = grid.querySelectorAll(":scope > div.c-panel");
    const input = widgets[0].querySelector("input");
    input.focus();
    await expect(document.activeElement).toBe(input);
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).toBe(input);
  },
};

export const OptInDisabled = {
  render: () => {
    const grid = document.createElement("contour-dashboard-grid");
    grid.setAttribute("cols", "2");
    grid.setAttribute("gap", "var(--space-sm)");
    grid.style.width = "600px";
    grid.style.height = "400px";
    const panels = [
      { title: "Widget 1" },
      { title: "Widget 2" },
    ];
    panels.forEach((p) => {
      const panel = document.createElement("div");
      panel.className = "c-panel";
      panel.style.minHeight = "150px";
      panel.innerHTML = `<header class="c-panel__header"><h3 class="c-panel__title">${p.title}</h3></header>`;
      grid.appendChild(panel);
    });
    return grid;
  },
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector("contour-dashboard-grid");
    await expect(grid.hasAttribute("data-spatial-nav")).toBe(false);
    const widgets = grid.querySelectorAll(":scope > div.c-panel");
    widgets.forEach((w) => {
      expect(w.hasAttribute("role")).toBe(false);
      expect(w.hasAttribute("tabindex")).toBe(false);
    });
  },
};