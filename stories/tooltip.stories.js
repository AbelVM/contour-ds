import { expect, userEvent, waitFor } from "storybook/test";
import "../dist/wc/ui-atoms.mjs";
import "../dist/wc/ui-feedback.mjs";
import "../dist/wc/ui-menus.mjs";
import "../dist/wc/ui-overlays.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-data.mjs";

export default {
  title: "Contour/Overlays/Tooltip",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" }, contour: { maturity: "complete-widget" } },
  argTypes: {
    text: { control: "text" },
    anchor: { control: "text" },
    delay: { control: "text" },
    trigger: { control: "text" },
  },
};

// The documented pattern is a separate trigger linked by `anchor`, not a button
// nested inside the popover: the tooltip is the popover, the trigger is the
// control that opens it.
const render = (args = {}) => {
  const wrap = document.createElement("div");
  const btn = document.createElement("button");
  btn.id = "tip-trigger";
  btn.textContent = args.label || "Hover me";
  const t = document.createElement("contour-tooltip");
  t.setAttribute("text", args.text || "Helpful hint");
  t.setAttribute("anchor", args.anchor || "#tip-trigger");
  if (args.delay) t.setAttribute("delay", args.delay);
  if (args.trigger) t.setAttribute("trigger", args.trigger);
  wrap.appendChild(btn);
  wrap.appendChild(t);
  // Deterministic open state for the visual baseline: hover-open depends on
  // the capture pointer resting on the trigger, which varies by runner.
  // Open on the next frame (after render sets `popover`) so screenshots
  // always show the tooltip; plays below still drive real hover/click.
  if (!args.trigger || args.trigger === "hover") {
    setTimeout(() => {
      btn.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
      try { t.showPopover(); } catch (e) {}
    }, 0);
  }
  return wrap;
};

export const Default = {
  args: { text: "Helpful hint", label: "Hover me" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tooltip");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tooltip/);
    await expect(t).toHaveAttribute("role", "tooltip");
    await expect(t).toHaveAttribute("popover", "auto");
    await expect(t).toHaveTextContent("Helpful hint");
  },
};

export const AnchorAssociation = {
  args: { text: "Detailed information", label: "Info" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tooltip");
    const trigger = canvasElement.querySelector("#tip-trigger");
    // The trigger names the tooltip and points at it, so a screen reader reads
    // the hint as the control's description and the popover opens from it.
    await expect(trigger).toHaveAttribute("aria-describedby", t.id);
    await expect(trigger).toHaveAttribute("popovertarget", t.id);
  },
};

export const TriggerClick = {
  args: { text: "Opens on click", label: "Click me", trigger: "click" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tooltip");
    const trigger = canvasElement.querySelector("#tip-trigger");
    let shown = 0;
    t.addEventListener("contour:show", () => { shown += 1; });

    await userEvent.click(trigger);
    // The trigger's `popovertarget` opens the popover natively; the component
    // must not also toggle it, or the click would open and immediately close.
    await waitFor(() => expect(t.matches(":popover-open")).toBe(true));
    await expect(shown).toBe(1);
  },
};
