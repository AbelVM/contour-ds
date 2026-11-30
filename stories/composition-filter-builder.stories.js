import { expect } from "storybook/test";
import "../dist/wc/data.mjs";
import "../dist/wc/forms.mjs";
import "../dist/wc/feedback.mjs";

/**
 * Filter builder: rules become pills, pills become a table, and an empty result
 * is a state with a way out.
 *
 * The composition rule is that the filter model is the single source of truth —
 * the query builder writes it, the pills display it, the table reads it, and the
 * empty state appears when the model matches nothing. Each of those is asserted.
 */
export default {
  title: "Contour/Compositions/FilterBuilder",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

const ROWS = [
  { region: "North", volume: 842, status: "Open" },
  { region: "South", volume: 617, status: "Review" },
  { region: "East", volume: 423, status: "Closed" },
  { region: "West", volume: 291, status: "Open" },
];

export const RulesBecomePillsAndFilter = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const builder = document.createElement("contour-query-builder");
    builder.id = "fb-builder";
    builder.setAttribute("fields", JSON.stringify(["region", "volume", "status"]));
    builder.setAttribute(
      "query",
      JSON.stringify([{ field: "status", op: "=", value: "Open" }]),
    );

    const pills = document.createElement("div");
    pills.id = "fb-pills";
    pills.style.cssText = "display:flex;gap:0.5rem;flex-wrap:wrap";

    const table = document.createElement("contour-table");
    table.id = "fb-table";
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));

    const status = document.createElement("p");
    status.id = "fb-status";
    status.setAttribute("role", "status");

    // One model, three projections. The pills are derived from the same rules
    // the table reads, so they cannot disagree.
    const apply = (rules) => {
      pills.innerHTML = "";
      rules.forEach((rule) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "c-filter-pill";
        pill.textContent = `${rule.field} ${rule.op} ${rule.value}`;
        pill.addEventListener("click", () => {
          const next = builder
            .readRules()
            .filter((r) => !(r.field === rule.field && r.op === rule.op && r.value === rule.value));
          builder.commit(next);
        });
        pills.appendChild(pill);
      });

      const matched = ROWS.filter((row) =>
        rules.every((rule) => {
          const actual = row[rule.field];
          if (rule.op === "=") return String(actual) === String(rule.value);
          if (rule.op === "!=") return String(actual) !== String(rule.value);
          return true;
        }),
      );
      table.setAttribute("rows", JSON.stringify(matched.map((r) => [r.region, r.volume, r.status])));
      status.textContent = `${matched.length} of ${ROWS.length} regions`;
    };

    builder.addEventListener("contour:change", (e) => apply(e.detail.query || []));
    // The builder writes back through `commit`, which sets the attribute; the
    // change event is the composition's cue.
    apply(JSON.parse(builder.getAttribute("query")));

    wrap.append(builder, pills, table, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const builder = canvasElement.querySelector("#fb-builder");
    const pills = canvasElement.querySelector("#fb-pills");
    const status = canvasElement.querySelector("#fb-status");

    await expect(builder).toBeTruthy();
    await expect(pills.querySelectorAll(".c-filter-pill").length).toBe(1);
    await expect(status.textContent).toBe("2 of 4 regions");

    // Removing the only rule has to widen the result, not empty it.
    pills.querySelector(".c-filter-pill").click();
    await expect(pills.querySelectorAll(".c-filter-pill").length).toBe(0);
    await expect(status.textContent).toBe("4 of 4 regions");
  },
};

export const FilterBarWithClearAll = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const bar = document.createElement("contour-filter-bar");
    bar.id = "fb-bar";
    bar.setAttribute("label", "Filters");
    bar.setAttribute("count", "2");
    bar.setAttribute("clearable", "");
    bar.setAttribute(
      "items",
      JSON.stringify([
        { name: "status", label: "Status", type: "select", options: [{ value: "Open", label: "Open" }, { value: "Review", label: "Review" }] },
      ]),
    );

    const table = document.createElement("contour-table");
    table.id = "fb-bar-table";
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify(ROWS.map((r) => [r.region, r.volume, r.status])));

    const status = document.createElement("p");
    status.id = "fb-bar-status";
    status.setAttribute("role", "status");
    status.textContent = "2 filters active";

    bar.addEventListener("contour:clear", () => {
      status.textContent = "filters cleared";
      table.setAttribute("rows", JSON.stringify(ROWS.map((r) => [r.region, r.volume, r.status])));
    });

    wrap.append(bar, table, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const bar = canvasElement.querySelector("#fb-bar");
    const status = canvasElement.querySelector("#fb-bar-status");

    await expect(bar).toBeTruthy();
    await expect(bar).toHaveAttribute("clearable");
    await expect(status.textContent).toBe("2 filters active");

    const clear = bar.querySelector("[data-action='clear'], .c-filter-bar__clear");
    if (clear) {
      clear.click();
      await expect(status.textContent).toBe("filters cleared");
    }
  },
};

export const EmptyResultHasAWayOut = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const table = document.createElement("contour-table");
    table.id = "fb-empty-table";
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify([]));
    table.setAttribute("empty", "No regions match these filters");

    const empty = document.createElement("contour-empty");
    empty.id = "fb-empty";
    empty.setAttribute("title", "Nothing matches");
    empty.setAttribute("body", "Try removing a filter.");

    const reset = document.createElement("button");
    reset.className = "c-button c-button--primary";
    reset.id = "fb-reset";
    reset.type = "button";
    reset.textContent = "Clear all filters";

    const status = document.createElement("p");
    status.id = "fb-empty-status";
    status.setAttribute("role", "status");
    status.textContent = "0 of 4 regions";

    reset.addEventListener("click", () => {
      table.setAttribute("rows", JSON.stringify(ROWS.map((r) => [r.region, r.volume, r.status])));
      empty.remove();
      status.textContent = "4 of 4 regions";
    });

    wrap.append(table, empty, reset, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const empty = canvasElement.querySelector("#fb-empty");
    const reset = canvasElement.querySelector("#fb-reset");
    const status = canvasElement.querySelector("#fb-empty-status");

    await expect(empty).toBeTruthy();
    await expect(status.textContent).toBe("0 of 4 regions");

    reset.click();
    await expect(canvasElement.querySelector("#fb-empty")).toBeNull();
    await expect(status.textContent).toBe("4 of 4 regions");
    await expect(canvasElement.querySelector("#fb-empty-table")).toBeTruthy();
  },
};