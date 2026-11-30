import { expect, within } from "storybook/test";
import "../dist/wc/docs.mjs";
import "../dist/wc/navigation-menu.mjs";

// The Docs family had only the file tree promoted to a focused story; the
// navigation shell (docs-nav, toc, breadcrumb, code-tabs) existed only as
// existence-only catalog stubs. This promotes the four mature elements to
// focused stories with real interaction, which is the documented a11y-todo
// mitigation ("promote mature elements to focused stories").

export default {
  title: "Contour/Docs/Navigation",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "complete-widget" },
  },
};

const DOCS_NAV_ITEMS = JSON.stringify([
  {
    title: "Getting started",
    links: [
      { label: "Introduction", href: "#introduction" },
      { label: "Quickstart", href: "#quickstart", badge: "new" },
    ],
  },
  {
    title: "Reference",
    links: [{ label: "route()", href: "#route" }, { label: "isoline()", href: "#isoline" }],
  },
]);

export const DocsNav = {
  render: () => {
    const el = document.createElement("contour-docs-nav");
    el.setAttribute("items", DOCS_NAV_ITEMS);
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-docs-nav");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-docs-nav/);
    // The host names itself as a navigation landmark.
    await expect(el).toHaveAttribute("role", "navigation");
    // Two groups, four links, and the badge on Quickstart survive the render.
    const groups = el.querySelectorAll(".c-docs-nav__group");
    await expect(groups.length).toBe(2);
    const links = el.querySelectorAll(".c-docs-nav__link");
    await expect(links.length).toBe(4);
    await expect(el.textContent).toContain("Getting started");
    await expect(el.querySelector(".c-docs-nav__badge")).toHaveTextContent("new");
  },
};

export const Toc = {
  render: () => {
    const el = document.createElement("contour-toc");
    el.setAttribute("items", JSON.stringify([
      { label: "Install", href: "#install" },
      { label: "Your first route", href: "#first-route" },
      { label: "Options", href: "#options" },
    ]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-toc");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-toc/);
    await expect(el).toHaveAttribute("role", "group");
    await expect(el.querySelector(".c-toc__title")).toHaveTextContent("On this page");
    const links = el.querySelectorAll(".c-toc__link");
    await expect(links.length).toBe(3);
    await expect(links[0]).toHaveAttribute("href", "#install");
  },
};

export const Breadcrumb = {
  render: () => {
    const el = document.createElement("contour-breadcrumb");
    el.setAttribute("items", JSON.stringify(["Routes", "North loop"]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-breadcrumb");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-breadcrumb/);
    await expect(el).toHaveAttribute("role", "navigation");
    // One <li> per item, in order.
    const items = el.querySelectorAll("ol > li");
    await expect(items.length).toBe(2);
    await expect(items[0]).toHaveTextContent("Routes");
    await expect(items[1]).toHaveTextContent("North loop");
  },
};

export const CodeTabs = {
  render: () => {
    const el = document.createElement("contour-code-tabs");
    el.setAttribute("tabs", JSON.stringify(["JavaScript", "CSS"]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const el = canvasElement.querySelector("contour-code-tabs");
    await expect(el).toBeTruthy();
    await expect(el).toHaveClass(/c-code-tabs/);
    const tabs = canvas.getAllByRole("tab");
    await expect(tabs.length).toBe(2);
    // The first tab is selected on load.
    await expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    await expect(tabs[1]).toHaveAttribute("aria-selected", "false");
    // Selecting the second tab moves aria-selected and leaves the first behind —
    // a tablist is a single-selection widget, not a set of toggles. A native
    // click plus a short wait flushes the same-document view transition the
    // tab swap runs inside; userEvent's synthetic click does not.
    tabs[1].click();
    await new Promise((r) => setTimeout(r, 50));
    await expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    await expect(tabs[0]).toHaveAttribute("aria-selected", "false");
  },
};