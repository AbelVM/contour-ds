import { expect } from "storybook/test";
import "../dist/wc/feedback.mjs";
import { booleanControls, variantControl } from "./metadata.js";

export default {
  title: "Contour/Feedback/Alert",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    ...booleanControls("c-alert"),
    title: { control: "text" },
    body: { control: "text" },
    variant: variantControl("c-alert"),
    icon: { control: "text" },
    action: { control: "text" },
    actions: { control: "text" },
    closable: { control: "boolean" },
  },
};

const render = (args = {}) => {
  const a = document.createElement("contour-alert");
  if (args.variant) a.setAttribute("variant", args.variant);
  else a.setAttribute("variant", "warning");
  if (args.title) a.setAttribute("title", args.title);
  if (args.body) a.setAttribute("body", args.body);
  if (args.icon) a.setAttribute("icon", args.icon);
  if (args.action) a.setAttribute("action", args.action);
  if (args.actions) a.setAttribute("actions", args.actions);
  if (args.closable) a.setAttribute("closable", "");
  if (!args.title && !args.body && !args.icon) a.textContent = "Heads up: something happened.";
  return a;
};

export const Default = {
  args: {
    variant: "warning",
    title: "This is a title",
    body: "This is the body of the alert.\n",
  },
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    await expect(a).toHaveAttribute("role", "alert");
    await expect(a).toHaveAttribute("aria-live", "assertive");
    await expect(a).toHaveClass(/c-alert/);
    await expect(a.querySelector(".c-alert__title")).toHaveTextContent("This is a title");
    await expect(a.querySelector(".c-alert__body")).toHaveTextContent("This is the body of the alert.");
  },
};

export const Danger = {
  args: { variant: "danger" },
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    await expect(a).toHaveClass(/c-alert/);
    await expect(a).toHaveClass(/c-alert--danger/);
    await expect(a).toHaveAttribute("role", "alert");
  },
};

export const SwipeToDismiss = {
  args: { title: "Swipe me away", body: "Drag left or right to dismiss.", closable: true },
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    // A horizontal drag past the threshold dismisses the alert.
    a.dispatchEvent(new PointerEvent("pointerdown", { clientX: 0, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 120, pointerType: "touch", bubbles: true }));
    await expect(a).toHaveClass(/is-swiping/);
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: 120, pointerType: "touch", bubbles: true }));
    await expect(canvasElement.querySelector("contour-alert")).toBeNull();
  },
};

// Per-state matrix (R34-26 / R34-65): the alert in each state a consumer meets.
export const StateMatrix = {
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const alert = (args = {}) => {
      const a = document.createElement("contour-alert");
      a.setAttribute("variant", args.variant || "info");
      a.setAttribute("title", args.title || "Route updated");
      a.setAttribute("body", args.body || "The detour now runs via Harbour Road.");
      if (args.closable) a.setAttribute("closable", "");
      return a;
    };

    grid.appendChild(cell("info", alert({ variant: "info" })));
    grid.appendChild(cell("success", alert({ variant: "success", title: "Import complete" })));
    grid.appendChild(cell("warning", alert({ variant: "warning", title: "Stale tiles" })));
    grid.appendChild(cell("danger", alert({ variant: "danger", title: "Engine offline" })));
    grid.appendChild(cell("accent", alert({ variant: "accent", title: "New layer" })));
    grid.appendChild(cell("closable", alert({ variant: "info", closable: true })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(alert({ variant: "info", title: "تم تحديث المسار" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(alert({ variant: "info" }));
    grid.appendChild(cell("compact", compact));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-alert").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="danger"] contour-alert')).toHaveAttribute("variant", "danger");
    await expect(canvasElement.querySelector('[data-state="danger"] contour-alert')).toHaveAttribute("role", "alert");
    await expect(canvasElement.querySelector('[data-state="info"] contour-alert')).toHaveAttribute("role", "status");
    await expect(canvasElement.querySelector('[data-state="closable"] contour-alert')).toHaveAttribute("closable", "");
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
  },
};
