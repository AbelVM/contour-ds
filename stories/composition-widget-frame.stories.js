import { expect } from "storybook/test";
import "../dist/wc/content.mjs";
import "../dist/wc/dashboard.mjs";
import "../dist/wc/data-readout.mjs";

/**
 * Widget frame — the dashboard composition primitive (R33-01/R33-25). A
 * `contour-panel` is the frame: title, status, collapse, a toolbar slot, a
 * freshness strip and a body. The frame is presentation only; the page owns the
 * data and the actions. This story assembles the frame from the shipped blocks
 * so a consumer can copy the composition rather than reinvent the chrome.
 */
export default {
  title: "Contour/Compositions/WidgetFrame",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

export const Frame = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const panel = document.createElement("contour-panel");
    panel.setAttribute("title", "Network throughput");
    panel.setAttribute("status", "live");
    panel.setAttribute("collapsible", "");

    // Toolbar actions live in the panel's toolbar slot.
    const toolbar = document.createElement("div");
    toolbar.className = "c-dash-toolbar__actions";
    const refresh = document.createElement("button");
    refresh.type = "button";
    refresh.className = "c-btn c-btn--sm";
    refresh.textContent = "Refresh";
    toolbar.appendChild(refresh);
    panel.appendChild(toolbar);

    // Freshness strip under the title.
    const freshness = document.createElement("contour-dash-freshness");
    freshness.setAttribute("label", "Updated");
    freshness.setAttribute("value", "12s ago");
    panel.appendChild(freshness);

    // Body: a KPI readout.
    const kpi = document.createElement("contour-kpi");
    kpi.setAttribute("label", "Active routes");
    kpi.setAttribute("value", "1,284");
    kpi.setAttribute("delta", "+4.2%");
    panel.appendChild(kpi);

    wrap.appendChild(panel);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-panel");
    await expect(panel).toBeTruthy();
    await expect(panel).toHaveClass(/c-panel/);
    // Status variant is applied, not just the attribute.
    await expect(panel.querySelector(".c-panel__status--live")).toBeTruthy();
    // The frame carries a freshness live region and a KPI body.
    await expect(panel.querySelector("contour-dash-freshness")).toHaveAttribute("role", "status");
    await expect(panel.querySelector("contour-kpi")).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Network throughput");
    // The toolbar action is a real, labelled control.
    const refresh = panel.querySelector(".c-dash-toolbar__actions .c-btn");
    await expect(refresh).toHaveTextContent("Refresh");
  },
};