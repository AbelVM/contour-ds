import { expect } from "storybook/test";
import "../dist/wc/data.mjs";
import "../dist/wc/interaction.mjs";
import "../dist/wc/feedback.mjs";

/**
 * Master–detail: a list that selects, a pane that follows, and a drawer that
 * edits the selection.
 *
 * The composition rule is that the detail pane always describes *something* —
 * including when the selection is empty — and that the drawer edits the row the
 * reader picked rather than whichever row happens to be first.
 */
export default {
  title: "Contour/Compositions/MasterDetail",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const ROUTES = [
  { id: "north", name: "North loop", volume: 842, status: "Open" },
  { id: "harbor", name: "Harbor path", volume: 617, status: "Review" },
  { id: "east", name: "East ridge", volume: 423, status: "Closed" },
];

export const ListSelectsDetail = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:grid;grid-template-columns:minmax(12rem,18rem) 1fr;gap:1rem;align-items:start";

    const list = document.createElement("contour-data-grid");
    list.id = "md-list";
    list.setAttribute("columns", JSON.stringify(["Route", "Volume", "Status"]));
    list.setAttribute("rows", JSON.stringify(ROUTES.map((r) => [r.name, r.volume, r.status])));
    list.setAttribute("selectable", "");

    const detail = document.createElement("contour-panel");
    detail.id = "md-detail";
    detail.innerHTML = `<p id="md-detail-body">Pick a route.</p>`;

    const body = detail.querySelector("#md-detail-body");
    const show = (route) => {
      body.textContent = route
        ? `${route.name} — ${route.volume} trips, ${route.status.toLowerCase()}`
        : "Pick a route.";
    };

    // ContourDataGrid emits `contour:select` with `detail.row` as the row
    // *index*, not the row object — there is no id on a rendered <tr>.
    list.addEventListener("contour:select", (e) => {
      const idx = e.detail && e.detail.row;
      show(Number.isInteger(idx) ? ROUTES[idx] || null : null);
    });

    wrap.append(list, detail);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector("#md-list");
    const body = canvasElement.querySelector("#md-detail-body");

    await expect(list).toBeTruthy();
    // The empty state has to be words, not a blank pane.
    await expect(body.textContent).toContain("Pick a route");

    // Rows are real <tr> elements inside a .c-data-grid__table; there is no
    // role="row" attribute to select on.
    const row = list.querySelector(".c-data-grid__table tbody tr");
    await expect(row).toBeTruthy();
    row.click();

    await expect(body.textContent).not.toContain("Pick a route");
  },
};

export const SplitPaneWithDrawer = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    // `c-split-pane` is a CSS block with no custom element behind it, so this
    // is a plain div carrying the class. The composition is the two panes plus
    // the rule that keeps them in step.
    const split = document.createElement("div");
    split.id = "md-split";
    split.className = "c-split-pane";

    const list = document.createElement("div");
    list.id = "md-rows";
    list.innerHTML = ROUTES.map(
      (r, i) => `<button class="c-row ${i === 0 ? "is-active" : ""}" type="button" data-id="${r.id}">${r.name}</button>`,
    ).join("");

    // A plain div, not a `contour-panel`: the panel's render moves authored
    // children into a `.c-panel__body`, so a heading queried before the element
    // is connected is not where it ends up. The detail pane is a layout slot
    // here, not a panel.
    const detail = document.createElement("div");
    detail.id = "md-pane";
    detail.innerHTML = `<h3 id="md-pane-title">North loop</h3>
      <p id="md-pane-body">842 trips, open.</p>
      <button class="c-button c-button--secondary" id="md-edit" type="button">Edit</button>`;

    const drawer = document.createElement("contour-drawer");
    drawer.id = "md-drawer";
    drawer.setAttribute("title", "Edit route");
    drawer.innerHTML = `<label class="c-label" for="md-name">Name</label>
      <input class="c-input" id="md-name" value="North loop" />`;

    const title = detail.querySelector("#md-pane-title");
    const body = detail.querySelector("#md-pane-body");
    const name = drawer.querySelector("#md-name");

    const select = (id) => {
      const route = ROUTES.find((r) => r.id === id);
      if (!route) return;
      [...list.querySelectorAll(".c-row")].forEach((b) => b.classList.toggle("is-active", b.dataset.id === id));
      title.textContent = route.name;
      body.textContent = `${route.volume} trips, ${route.status.toLowerCase()}.`;
      name.value = route.name;
    };

    list.addEventListener("click", (e) => {
      const btn = e.target.closest(".c-row");
      if (btn) select(btn.dataset.id);
    });
    detail.querySelector("#md-edit").addEventListener("click", () => drawer.setAttribute("open", ""));

    split.append(list, detail);
    wrap.append(split, drawer);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const split = canvasElement.querySelector("#md-split");
    const title = canvasElement.querySelector("#md-pane-title");
    const drawer = canvasElement.querySelector("#md-drawer");
    const rows = canvasElement.querySelectorAll("#md-rows .c-row");

    await expect(split).toBeTruthy();
    await expect(rows.length).toBe(ROUTES.length);
    await expect(title.textContent).toBe("North loop");

    // Selecting the second row has to move the detail pane, not just the
    // highlight — the two are separate components and only the composition
    // keeps them in step.
    rows[1].click();
    await expect(title.textContent).toBe("Harbor path");
    await expect(rows[1]).toHaveClass(/is-active/);
    await expect(rows[0]).not.toHaveClass(/is-active/);

    // The drawer edits the current selection.
    canvasElement.querySelector("#md-edit").click();
    await expect(drawer).toHaveAttribute("open", "");
    await expect(canvasElement.querySelector("#md-name").value).toBe("Harbor path");
  },
};

export const MasterDetailEmptyState = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const empty = document.createElement("contour-empty");
    empty.setAttribute("title", "No routes yet");
    empty.setAttribute("body", "Import a dataset to get started.");

    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify(["Route", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify([]));
    table.setAttribute("empty", "No routes match this filter");

    const status = document.createElement("p");
    status.id = "md-empty-status";
    status.setAttribute("role", "status");
    status.textContent = "0 routes";

    wrap.append(empty, table, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-empty")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-table")).toBeTruthy();
    await expect(canvasElement.querySelector("#md-empty-status").textContent).toBe("0 routes");
  },
};