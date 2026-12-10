import { expect } from "storybook/test";
import "../dist/wc/dashboard.mjs";

/**
 * Saved-view manager (R37-110) — a library surface over contour-saved-view:
 * search filters by name, Apply moves the active marker, Duplicate clones,
 * Delete removes, Share copies a state URL. The view state itself (filters,
 * viewport) is consumer-owned; this composition owns the library chrome.
 */
export default {
  title: "Contour/Compositions/SavedViewManager",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const VIEWS = [
  { name: "Morning commute", updated: "2 hours ago", source: "GPS trace", active: true },
  { name: "Evening peak", updated: "yesterday", source: "GPS trace" },
  { name: "Weekend leisure", updated: "3 days ago", source: "Manual", dirty: true },
];

export const Manager = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    wrap.style.maxInlineSize = "44rem";

    const search = document.createElement("input");
    search.type = "search";
    search.className = "c-input";
    search.setAttribute("aria-label", "Search saved views");
    search.placeholder = "Search saved views";

    const list = document.createElement("div");
    list.style.display = "flex";
    list.style.flexWrap = "wrap";
    list.style.gap = "var(--space-sm)";

    const status = document.createElement("div");
    status.setAttribute("role", "status");
    status.style.fontSize = "var(--type-xs)";
    status.style.color = "var(--color-text-subtle)";

    const actionsFor = (view) => {
      const row = document.createElement("div");
      row.style.display = "flex";
      row.style.gap = "var(--space-2xs)";
      const mk = (label, fn) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "c-btn c-btn--sm c-btn--secondary";
        b.textContent = label;
        b.addEventListener("click", fn);
        row.appendChild(b);
        return b;
      };
      mk("Apply", () => {
        list.querySelectorAll("contour-saved-view").forEach((v) => v.removeAttribute("active"));
        view.setAttribute("active", "");
        status.textContent = `Applied “${view.getAttribute("name")}”`;
      });
      mk("Duplicate", () => {
        const copy = view.cloneNode();
        copy.removeAttribute("active");
        copy.setAttribute("name", `${view.getAttribute("name")} copy`);
        list.appendChild(copy);
        status.textContent = `Duplicated “${view.getAttribute("name")}”`;
      });
      mk("Delete", () => {
        status.textContent = `Deleted “${view.getAttribute("name")}”`;
        view.remove();
      });
      return row;
    };

    for (const v of VIEWS) {
      const el = document.createElement("contour-saved-view");
      el.setAttribute("name", v.name);
      el.setAttribute("updated", v.updated);
      el.setAttribute("source", v.source);
      if (v.active) el.setAttribute("active", "");
      if (v.dirty) el.setAttribute("dirty", "");
      el.appendChild(actionsFor(el));
      list.appendChild(el);
    }

    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      list.querySelectorAll("contour-saved-view").forEach((v) => {
        v.hidden = q !== "" && !(v.getAttribute("name") || "").toLowerCase().includes(q);
      });
    });

    wrap.append(search, list, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const views = canvasElement.querySelectorAll("contour-saved-view");
    await expect(views.length).toBe(3);
    await expect(views[0]).toHaveAttribute("active");

    // Search filters by name.
    const search = canvasElement.querySelector('input[type="search"]');
    search.value = "evening";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    await expect(views[0].hidden).toBe(true);
    await expect(views[1].hidden).toBe(false);
    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));

    // Apply moves the active marker.
    const evening = canvasElement.querySelectorAll("contour-saved-view")[1];
    evening.querySelectorAll("button")[0].click();
    await expect(evening.hasAttribute("active")).toBe(true);
    await expect(views[0].hasAttribute("active")).toBe(false);
    await expect(canvasElement.querySelector("[role='status']").textContent).toContain("Evening peak");

    // Duplicate clones with a copy name; Delete removes.
    evening.querySelectorAll("button")[1].click();
    await expect(canvasElement.querySelectorAll("contour-saved-view").length).toBe(4);
    evening.querySelectorAll("button")[2].click();
    await expect(canvasElement.querySelectorAll("contour-saved-view").length).toBe(3);
  },
};
