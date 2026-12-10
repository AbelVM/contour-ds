import { expect } from "storybook/test";
import "../dist/wc/navigation-tree.mjs";
import "../dist/wc/data-export.mjs";
import "../dist/wc/dashboard.mjs";

/**
 * Analysis bar (R37-111) — Explorer Pro composition over contour-filter-bar,
 * contour-query-builder (toggle-revealed), contour-spatial-filter, a
 * contour-saved-view apply and a share button.
 *
 * The bar is the analyst's command strip above the data explorer: removable
 * filter pills, a query builder kept hidden until toggled, a spatial filter
 * that commits map intent, saved-view apply, and share (current URL to the
 * clipboard, announced through the status readout). The view state itself is
 * consumer-owned; this composition owns the bar chrome and wires the readout.
 */
export default {
  title: "Contour/Compositions/AnalysisBar",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const FIELDS = ["region", "status", "volume", "hour"];

const FILTERS = [
  { key: "region", value: "North", label: "Region · North" },
  { key: "status", value: "Open", label: "Status · Open" },
];

const render = () => {
  const wrap = document.createElement("div");
  wrap.style.display = "grid";
  wrap.style.gap = "var(--space-sm)";
  wrap.style.maxInlineSize = "44rem";

  // Removable filter pills.
  const filters = document.createElement("contour-filter-bar");
  filters.setAttribute("aria-label", "Active filters");
  filters.setAttribute("label", "Active filters");
  filters.setAttribute("clearable", "");
  filters.setAttribute("items", JSON.stringify(FILTERS));

  // Spatial filter (map intent) — committed on apply, cleared on clear-all.
  const spatial = document.createElement("contour-spatial-filter");
  spatial.setAttribute("crs", "EPSG:4326");
  spatial.setAttribute("count", "0");

  // Query builder, toggle-revealed.
  const builder = document.createElement("contour-query-builder");
  builder.setAttribute("aria-label", "Query builder");
  builder.setAttribute("fields", JSON.stringify(FIELDS));
  builder.setAttribute("hidden", "");

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.id = "analysis-toggle-builder";
  toggle.className = "c-btn c-btn--sm c-btn--ghost";
  toggle.textContent = "Show query builder";
  toggle.addEventListener("click", () => {
    const hidden = builder.hasAttribute("hidden");
    if (hidden) {
      builder.removeAttribute("hidden");
      toggle.textContent = "Hide query builder";
    } else {
      builder.setAttribute("hidden", "");
      toggle.textContent = "Show query builder";
    }
  });

  const builderRow = document.createElement("div");
  builderRow.style.display = "flex";
  builderRow.style.gap = "var(--space-2xs)";
  builderRow.style.alignItems = "center";
  builderRow.append(toggle, builder);

  // Saved view with apply lifecycle.
  const view = document.createElement("contour-saved-view");
  view.setAttribute("name", "Morning commute");
  view.setAttribute("updated", "2 hours ago");
  view.setAttribute("source", "GPS trace");

  // Share: current URL to the clipboard, announced via status.
  const share = document.createElement("button");
  share.type = "button";
  share.id = "analysis-share";
  share.className = "c-btn c-btn--sm c-btn--ghost";
  share.textContent = "Share";

  const status = document.createElement("div");
  status.id = "analysis-status";
  status.setAttribute("role", "status");
  status.style.fontSize = "var(--type-xs)";
  status.style.color = "var(--color-text-subtle)";
  status.textContent = "idle";

  share.addEventListener("click", async () => {
    status.textContent = "Copying…";
    const url = location.href;
    if (typeof history.replaceState === "function") {
      try {
        history.replaceState(history.state, document.title, url);
      } catch (_) {}
    }
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = "Link copied";
    } catch (_) {
      status.textContent = "Copy failed";
    }
  });

  view.addEventListener("contour:apply", (e) => {
    view.setAttribute("active", "");
    status.textContent = `Applied “${e.detail && e.detail.name}”`;
  });

  wrap.append(filters, spatial, builderRow, view, share, status);
  return wrap;
};

export const Bar = {
  render,
  play: async ({ canvasElement }) => {
    const filters = canvasElement.querySelector("contour-filter-bar");
    const spatial = canvasElement.querySelector("contour-spatial-filter");
    const builder = canvasElement.querySelector("contour-query-builder");
    const toggle = canvasElement.querySelector("#analysis-toggle-builder");
    const view = canvasElement.querySelector("contour-saved-view");
    const share = canvasElement.querySelector("#analysis-share");
    const status = canvasElement.querySelector("#analysis-status");

    await expect(filters).toBeTruthy();
    await expect(filters).toHaveAttribute("aria-label", "Active filters");
    await expect(spatial).toBeTruthy();
    await expect(builder).toHaveAttribute("hidden");

    // Builder toggle shows/hides the query builder.
    await expect(builder.hasAttribute("hidden")).toBe(true);
    toggle.click();
    await expect(builder.hasAttribute("hidden")).toBe(false);
    await expect(toggle.textContent).toBe("Hide query builder");
    toggle.click();
    await expect(builder.hasAttribute("hidden")).toBe(true);
    await expect(toggle.textContent).toBe("Show query builder");

    // Saved-view apply marks the view active.
    const apply = view.querySelector('button[data-saved-view-apply]');
    await expect(apply).toBeTruthy();
    apply.click();
    await expect(view).toHaveAttribute("active");

    // Share updates the status readout text (whatever the apply left it as).
    const beforeShare = status.textContent;
    share.click();
    await expect(status.textContent).not.toBe(beforeShare);
  },
};
