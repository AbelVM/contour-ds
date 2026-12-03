import { expect } from "storybook/test";
import "../dist/wc/data.mjs";
import "../dist/wc/forms.mjs";
import "../dist/wc/feedback.mjs";
import "../dist/wc/navigation.mjs";
import "../dist/wc/ui-inputs.mjs";
import "../dist/wc/ui-feedback.mjs";

/**
 * End-to-end workflows: the multi-step tasks a person actually completes.
 *
 * The other composition stories wire two or three parts into one surface. These
 * three are longer arcs — import a file and watch it land, search a data set and
 * export what survives, edit a settings form and save it — each crossing several
 * components that are documented alone. The point of a workflow story is the
 * hand-off: that a file reaching the upload control has to move the progress bar,
 * fill the table and retire the empty state, and that none of those steps can be
 * dropped without the sequence reading as broken. Every hand-off is asserted.
 */
export default {
  title: "Contour/Compositions/Workflows",
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    contour: { maturity: "composition" },
  },
};

// One data set for the import arc. The story keeps a single source of truth so
// the table and the "N rows" readout cannot disagree.
const IMPORT_ROWS = [
  ["North", "842", "Open"],
  ["South", "617", "Review"],
  ["East", "423", "Closed"],
];

export const ImportFileToTable = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    // The live region exists, empty, before anything is said into it.
    const toasts = document.createElement("contour-toast-host");

    const upload = document.createElement("contour-file-upload");
    upload.id = "import-upload";
    upload.setAttribute("label", "Drop a CSV here or click to browse");
    upload.setAttribute("accept", ".csv,text/csv");
    upload.setAttribute("multiple", "");
    upload.setAttribute("name", "import");

    const progress = document.createElement("contour-progress");
    progress.id = "import-progress";
    progress.setAttribute("value", "0");
    progress.setAttribute("label", "Import progress");

    // The empty state is a real branch, not an absence: it stands in for the
    // table until a file lands, then retires.
    const empty = document.createElement("contour-empty");
    empty.id = "import-empty";
    empty.setAttribute("state", "empty");
    empty.setAttribute("title", "No file selected");
    empty.setAttribute("body", "Choose a CSV to preview its rows here.");

    const table = document.createElement("contour-table");
    table.id = "import-table";
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify([]));
    table.setAttribute("empty", "No rows imported yet");

    const status = document.createElement("p");
    status.id = "import-status";
    status.setAttribute("role", "status");
    status.textContent = "idle";

    // The workflow's one job: a file reaching the control drives every other
    // part. Reading the inner input's FileList keeps the handler honest about
    // what the platform actually handed over.
    upload.addEventListener("contour:change", () => {
      const input = upload.querySelector(".c-file-upload__input");
      const files = input && input.files;
      if (!files || !files.length) return;
      empty.hidden = true;
      progress.setAttribute("value", "100");
      table.setAttribute("rows", JSON.stringify(IMPORT_ROWS));
      status.textContent = `Imported ${IMPORT_ROWS.length} rows from ${files[0].name}`;
      toasts.show(`Imported ${IMPORT_ROWS.length} rows`, { variant: "success" });
    });

    wrap.append(toasts, upload, progress, empty, table, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const upload = canvasElement.querySelector("#import-upload");
    const progress = canvasElement.querySelector("#import-progress");
    const empty = canvasElement.querySelector("#import-empty");
    const table = canvasElement.querySelector("#import-table");
    const status = canvasElement.querySelector("#import-status");
    const host = canvasElement.querySelector("contour-toast-host");

    // Before a file: the empty state speaks, the table is empty, the bar is at 0.
    await expect(empty).toBeTruthy();
    await expect(empty.hidden).toBe(false);
    await expect(progress).toHaveAttribute("value", "0");
    await expect(table.querySelectorAll("tbody tr[data-row-index]").length).toBe(0);
    await expect(host).toBeTruthy();

    // Hand a real File to the hidden input and fire the platform change event.
    const input = upload.querySelector(".c-file-upload__input");
    const dt = new DataTransfer();
    dt.items.add(new File(["Region,Volume,Status\n"], "regions.csv", { type: "text/csv" }));
    input.files = dt.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));

    // Every projection has to follow the one file: the empty state retires, the
    // bar completes, the table fills, the toast is announced.
    await expect(empty.hidden).toBe(true);
    await expect(progress).toHaveAttribute("value", "100");
    await expect(progress.classList.contains("c-progress--complete")).toBe(true);
    await expect(table.querySelectorAll("tbody tr[data-row-index]").length).toBe(3);
    await expect(status.textContent).toContain("Imported 3 rows");
    await expect(host.querySelector(".c-toast")).toBeTruthy();
  },
};

// The search arc's data set. One source of truth for the table and the export.
const REGIONS = [
  { region: "North", volume: 842, status: "Open" },
  { region: "South", volume: 617, status: "Review" },
  { region: "East", volume: 423, status: "Closed" },
  { region: "West", volume: 291, status: "Open" },
];

const asRows = (list) => list.map((r) => [r.region, r.volume, r.status]);

export const SearchAndExport = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const search = document.createElement("contour-search-field");
    search.id = "search-regions";
    search.setAttribute("label", "Search regions");
    search.setAttribute("placeholder", "Filter by name or status");

    const table = document.createElement("contour-table");
    table.id = "search-table";
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify(asRows(REGIONS)));
    table.setAttribute("empty", "No regions match");

    // Filtered empty is its own state with its own words, distinct from the
    // table's one-line "No regions match" fallback.
    const empty = document.createElement("contour-empty");
    empty.id = "search-empty";
    empty.setAttribute("state", "filtered");
    empty.hidden = true;

    const exporter = document.createElement("contour-data-export");
    exporter.id = "search-export";
    exporter.setAttribute("format", "csv");
    exporter.setAttribute("filename", "regions.csv");
    exporter.setAttribute("data", JSON.stringify(REGIONS));

    const status = document.createElement("p");
    status.id = "search-status";
    status.setAttribute("role", "status");
    status.textContent = `Showing all ${REGIONS.length} regions`;

    // The composition's job: one query narrows the table, the empty state and
    // the export payload together. The export must carry exactly what survived.
    const apply = (raw) => {
      const q = String(raw || "").trim().toLowerCase();
      const kept = q
        ? REGIONS.filter((r) =>
            (r.region + " " + r.status).toLowerCase().includes(q))
        : REGIONS;
      table.setAttribute("rows", JSON.stringify(asRows(kept)));
      exporter.setAttribute("data", JSON.stringify(kept));
      empty.hidden = kept.length !== 0;
      status.textContent = q
        ? `Showing ${kept.length} of ${REGIONS.length} regions`
        : `Showing all ${REGIONS.length} regions`;
    };

    search.addEventListener("contour:input", (e) => apply(e.detail && e.detail.value));
    search.addEventListener("contour:change", (e) => apply(e.detail && e.detail.value));

    exporter.addEventListener("contour:export", (e) => {
      status.textContent = `Exported ${(e.detail && e.detail.format) || "csv"}`;
    });

    wrap.append(search, table, empty, exporter, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const search = canvasElement.querySelector("#search-regions");
    const table = canvasElement.querySelector("#search-table");
    const empty = canvasElement.querySelector("#search-empty");
    const exporter = canvasElement.querySelector("#search-export");
    const status = canvasElement.querySelector("#search-status");
    const input = search.querySelector(".c-search-field__input");

    await expect(table.querySelectorAll("tbody tr[data-row-index]").length).toBe(4);
    await expect(empty.hidden).toBe(true);

    // A query that matches nothing is a state: the filtered empty must appear.
    input.value = "zzz";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    search.dispatchEvent(new CustomEvent("contour:input", { bubbles: true, detail: { value: input.value } }));
    await new Promise((r) => setTimeout(r, 50));
    await expect(empty.hidden).toBe(false);
    await expect(table.querySelectorAll("tbody tr[data-row-index]").length).toBe(0);
    await expect(status.textContent).toContain("0 of 4");

    // A query that survives narrows the table and the export payload together.
    input.value = "Open";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    search.dispatchEvent(new CustomEvent("contour:input", { bubbles: true, detail: { value: input.value } }));
    await new Promise((r) => setTimeout(r, 50));
    await expect(empty.hidden).toBe(true);
    await expect(table.querySelectorAll("tbody tr[data-row-index]").length).toBe(2);
    await expect(JSON.parse(exporter.getAttribute("data")).length).toBe(2);

    // Exporting announces the format and carries the filtered set, not the whole.
    const btn = exporter.querySelector(".c-data-export__btn");
    await expect(btn).toBeTruthy();
    btn.click();
    await expect(status.textContent).toContain("Exported csv");
  },
};

export const EditSettingsAndSave = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const toasts = document.createElement("contour-toast-host");

    const tabs = document.createElement("contour-tabs");
    tabs.id = "settings-tabs";
    tabs.setAttribute("tabs", JSON.stringify(["General", "Notifications", "Limits"]));

    const form = document.createElement("contour-form");
    form.id = "settings-form";
    form.setAttribute("title", "Workspace settings");
    form.setAttribute("submit-label", "Save settings");

    const alerts = document.createElement("contour-switch");
    alerts.id = "settings-alerts";
    alerts.setAttribute("label", "Email alerts");

    const view = document.createElement("contour-select");
    view.id = "settings-view";
    view.setAttribute("label", "Default view");
    view.setAttribute("value", "map");
    view.setAttribute(
      "options",
      JSON.stringify([
        { label: "Map", value: "map" },
        { label: "Table", value: "table" },
        { label: "Split", value: "split" },
      ]),
    );

    const interval = document.createElement("contour-number-field");
    interval.id = "settings-interval";
    interval.setAttribute("label", "Refresh interval (seconds)");
    interval.setAttribute("value", "30");
    interval.setAttribute("min", "5");
    interval.setAttribute("max", "120");
    interval.setAttribute("step", "5");

    form.append(alerts, view, interval);

    const status = document.createElement("p");
    status.id = "settings-status";
    status.setAttribute("role", "status");
    status.textContent = "No unsaved changes";

    // Tab selection re-scopes the form: the title follows the category.
    tabs.addEventListener("contour:tab-change", () => {
      const selected = tabs.querySelector("[role='tab'][aria-selected='true']");
      const label = selected ? selected.textContent.trim() : "General";
      form.setAttribute("title", `${label} settings`);
      status.textContent = `${label} category`;
    });

    // Any control edit marks the form dirty. The events bubble and compose, so
    // one listener on the form catches switch, select and number alike.
    form.addEventListener("contour:change", () => {
      status.textContent = "Unsaved changes";
    });

    // A valid standalone submit fires contour:submit; the workflow confirms it.
    form.addEventListener("contour:submit", () => {
      status.textContent = "Saved";
      toasts.show("Settings saved", { variant: "success" });
    });

    wrap.append(toasts, tabs, form, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelector("#settings-tabs");
    const form = canvasElement.querySelector("#settings-form");
    const status = canvasElement.querySelector("#settings-status");
    const host = canvasElement.querySelector("contour-toast-host");

    await expect(tabs.querySelectorAll("[role='tab']").length).toBe(3);
    await expect(form).toBeTruthy();

    // Switching category re-scopes the form title.
    const second = tabs.querySelectorAll("[role='tab']")[1];
    second.click();
    await new Promise((r) => setTimeout(r, 100));
    await expect(tabs.querySelectorAll("[role='tab']")[1]).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(form).toHaveAttribute("title", "Notifications settings");

    // Toggling the switch marks the form dirty.
    const switchInput = form.querySelector(".c-switch__input");
    switchInput.click();
    await expect(status.textContent).toBe("Unsaved changes");

    // Changing the select commits a new value and stays dirty.
    const select = form.querySelector("select.c-select");
    select.value = "split";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    await expect(status.textContent).toBe("Unsaved changes");

    // Changing the number field is the last edit before save.
    const number = form.querySelector(".c-number-field__input");
    number.value = "60";
    number.dispatchEvent(new Event("change", { bubbles: true }));
    await expect(status.textContent).toBe("Unsaved changes");

    // Saving fires the toast and clears the dirty state.
    const submit = form.querySelector(".c-form__submit");
    await expect(submit).toBeTruthy();
    submit.click();
    await expect(status.textContent).toBe("Saved");
    await expect(host.querySelector(".c-toast")).toBeTruthy();
  },
};