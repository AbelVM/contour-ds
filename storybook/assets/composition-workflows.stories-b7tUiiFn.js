import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-CAszlOVW.js";import{t as i}from"./ui-feedback-Br3uBQ9K.js";import{t as a}from"./ui-inputs-BNjhchih.js";import{t as o}from"./data-BSAax1ln.js";import{t as s}from"./forms-Bw3N7t7a.js";import{t as c}from"./navigation-QjVxfUXh.js";var l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),o(),s(),r(),c(),a(),i(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Compositions/Workflows`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`End-to-end workflows: the multi-step tasks a person actually completes.

The other composition stories wire two or three parts into one surface. These
three are longer arcs — import a file and watch it land, search a data set and
export what survives, edit a settings form and save it — each crossing several
components that are documented alone. The point of a workflow story is the
hand-off: that a file reaching the upload control has to move the progress bar,
fill the table and retire the empty state, and that none of those steps can be
dropped without the sequence reading as broken. Every hand-off is asserted.`}}}},d=[[`North`,`842`,`Open`],[`South`,`617`,`Review`],[`East`,`423`,`Closed`]],f={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-toast-host`),n=document.createElement(`contour-file-upload`);n.id=`import-upload`,n.setAttribute(`label`,`Drop a CSV here or click to browse`),n.setAttribute(`accept`,`.csv,text/csv`),n.setAttribute(`multiple`,``),n.setAttribute(`name`,`import`);let r=document.createElement(`contour-progress`);r.id=`import-progress`,r.setAttribute(`value`,`0`),r.setAttribute(`label`,`Import progress`);let i=document.createElement(`contour-empty`);i.id=`import-empty`,i.setAttribute(`state`,`empty`),i.setAttribute(`title`,`No file selected`),i.setAttribute(`body`,`Choose a CSV to preview its rows here.`);let a=document.createElement(`contour-table`);a.id=`import-table`,a.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`])),a.setAttribute(`rows`,JSON.stringify([])),a.setAttribute(`empty`,`No rows imported yet`);let o=document.createElement(`p`);return o.id=`import-status`,o.setAttribute(`role`,`status`),o.textContent=`idle`,n.addEventListener(`contour:change`,()=>{let e=n.querySelector(`.c-file-upload__input`),s=e&&e.files;s&&s.length&&(i.hidden=!0,r.setAttribute(`value`,`100`),a.setAttribute(`rows`,JSON.stringify(d)),o.textContent=`Imported ${d.length} rows from ${s[0].name}`,t.show(`Imported ${d.length} rows`,{variant:`success`}))}),e.append(t,n,r,i,a,o),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#import-upload`),n=e.querySelector(`#import-progress`),r=e.querySelector(`#import-empty`),i=e.querySelector(`#import-table`),a=e.querySelector(`#import-status`),o=e.querySelector(`contour-toast-host`);await l(r).toBeTruthy(),await l(r.hidden).toBe(!1),await l(n).toHaveAttribute(`value`,`0`),await l(i.querySelectorAll(`tbody tr[data-row-index]`).length).toBe(0),await l(o).toBeTruthy();let s=t.querySelector(`.c-file-upload__input`),c=new DataTransfer;c.items.add(new File([`Region,Volume,Status
`],`regions.csv`,{type:`text/csv`})),s.files=c.files,s.dispatchEvent(new Event(`change`,{bubbles:!0})),await l(r.hidden).toBe(!0),await l(n).toHaveAttribute(`value`,`100`),await l(n.classList.contains(`c-progress--complete`)).toBe(!0),await l(i.querySelectorAll(`tbody tr[data-row-index]`).length).toBe(3),await l(a.textContent).toContain(`Imported 3 rows`),await l(o.querySelector(`.c-toast`)).toBeTruthy()}},p=[{region:`North`,volume:842,status:`Open`},{region:`South`,volume:617,status:`Review`},{region:`East`,volume:423,status:`Closed`},{region:`West`,volume:291,status:`Open`}],m=e=>e.map(e=>[e.region,e.volume,e.status]),h={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-search-field`);t.id=`search-regions`,t.setAttribute(`label`,`Search regions`),t.setAttribute(`placeholder`,`Filter by name or status`);let n=document.createElement(`contour-table`);n.id=`search-table`,n.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`])),n.setAttribute(`rows`,JSON.stringify(m(p))),n.setAttribute(`empty`,`No regions match`);let r=document.createElement(`contour-empty`);r.id=`search-empty`,r.setAttribute(`state`,`filtered`),r.hidden=!0;let i=document.createElement(`contour-data-export`);i.id=`search-export`,i.setAttribute(`format`,`csv`),i.setAttribute(`filename`,`regions.csv`),i.setAttribute(`data`,JSON.stringify(p));let a=document.createElement(`p`);a.id=`search-status`,a.setAttribute(`role`,`status`),a.textContent=`Showing all ${p.length} regions`;let o=e=>{let t=String(e||``).trim().toLowerCase(),o=t?p.filter(e=>(e.region+` `+e.status).toLowerCase().includes(t)):p;n.setAttribute(`rows`,JSON.stringify(m(o))),i.setAttribute(`data`,JSON.stringify(o)),r.hidden=o.length!==0,a.textContent=t?`Showing ${o.length} of ${p.length} regions`:`Showing all ${p.length} regions`};return t.addEventListener(`contour:input`,e=>o(e.detail&&e.detail.value)),t.addEventListener(`contour:change`,e=>o(e.detail&&e.detail.value)),i.addEventListener(`contour:export`,e=>{a.textContent=`Exported ${e.detail&&e.detail.format||`csv`}`}),e.append(t,n,r,i,a),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#search-regions`),n=e.querySelector(`#search-table`),r=e.querySelector(`#search-empty`),i=e.querySelector(`#search-export`),a=e.querySelector(`#search-status`),o=t.querySelector(`.c-search-field__input`);await l(n.querySelectorAll(`tbody tr[data-row-index]`).length).toBe(4),await l(r.hidden).toBe(!0),o.value=`zzz`,o.dispatchEvent(new Event(`input`,{bubbles:!0})),t.dispatchEvent(new CustomEvent(`contour:input`,{bubbles:!0,detail:{value:o.value}})),await new Promise(e=>setTimeout(e,50)),await l(r.hidden).toBe(!1),await l(n.querySelectorAll(`tbody tr[data-row-index]`).length).toBe(0),await l(a.textContent).toContain(`0 of 4`),o.value=`Open`,o.dispatchEvent(new Event(`input`,{bubbles:!0})),t.dispatchEvent(new CustomEvent(`contour:input`,{bubbles:!0,detail:{value:o.value}})),await new Promise(e=>setTimeout(e,50)),await l(r.hidden).toBe(!0),await l(n.querySelectorAll(`tbody tr[data-row-index]`).length).toBe(2),await l(JSON.parse(i.getAttribute(`data`)).length).toBe(2);let s=i.querySelector(`.c-data-export__btn`);await l(s).toBeTruthy(),s.click(),await l(a.textContent).toContain(`Exported csv`)}},g={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-toast-host`),n=document.createElement(`contour-tabs`);n.id=`settings-tabs`,n.setAttribute(`tabs`,JSON.stringify([`General`,`Notifications`,`Limits`]));let r=document.createElement(`contour-form`);r.id=`settings-form`,r.setAttribute(`title`,`Workspace settings`),r.setAttribute(`submit-label`,`Save settings`);let i=document.createElement(`contour-switch`);i.id=`settings-alerts`,i.setAttribute(`label`,`Email alerts`);let a=document.createElement(`contour-select`);a.id=`settings-view`,a.setAttribute(`label`,`Default view`),a.setAttribute(`value`,`map`),a.setAttribute(`options`,JSON.stringify([{label:`Map`,value:`map`},{label:`Table`,value:`table`},{label:`Split`,value:`split`}]));let o=document.createElement(`contour-number-field`);o.id=`settings-interval`,o.setAttribute(`label`,`Refresh interval (seconds)`),o.setAttribute(`value`,`30`),o.setAttribute(`min`,`5`),o.setAttribute(`max`,`120`),o.setAttribute(`step`,`5`),r.append(i,a,o);let s=document.createElement(`p`);return s.id=`settings-status`,s.setAttribute(`role`,`status`),s.textContent=`No unsaved changes`,n.addEventListener(`contour:tab-change`,()=>{let e=n.querySelector(`[role='tab'][aria-selected='true']`),t=e?e.textContent.trim():`General`;r.setAttribute(`title`,`${t} settings`),s.textContent=`${t} category`}),r.addEventListener(`contour:change`,()=>{s.textContent=`Unsaved changes`}),r.addEventListener(`contour:submit`,()=>{s.textContent=`Saved`,t.show(`Settings saved`,{variant:`success`})}),e.append(t,n,r,s),e},play:async({canvasElement:e})=>{let t=e.querySelector(`#settings-tabs`),n=e.querySelector(`#settings-form`),r=e.querySelector(`#settings-status`),i=e.querySelector(`contour-toast-host`);await l(t.querySelectorAll(`[role='tab']`).length).toBe(3),await l(n).toBeTruthy(),t.querySelectorAll(`[role='tab']`)[1].click(),await new Promise(e=>setTimeout(e,100)),await l(t.querySelectorAll(`[role='tab']`)[1]).toHaveAttribute(`aria-selected`,`true`),await l(n).toHaveAttribute(`title`,`Notifications settings`),n.querySelector(`.c-switch__input`).click(),await l(r.textContent).toBe(`Unsaved changes`);let a=n.querySelector(`select.c-select`);a.value=`split`,a.dispatchEvent(new Event(`change`,{bubbles:!0})),await l(r.textContent).toBe(`Unsaved changes`);let o=n.querySelector(`.c-number-field__input`);o.value=`60`,o.dispatchEvent(new Event(`change`,{bubbles:!0})),await l(r.textContent).toBe(`Unsaved changes`);let s=n.querySelector(`.c-form__submit`);await l(s).toBeTruthy(),s.click(),await l(r.textContent).toBe(`Saved`),await l(i.querySelector(`.c-toast`)).toBeTruthy()}},_=[`ImportFileToTable`,`SearchAndExport`,`EditSettingsAndSave`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
      status.textContent = \`Imported \${IMPORT_ROWS.length} rows from \${files[0].name}\`;
      toasts.show(\`Imported \${IMPORT_ROWS.length} rows\`, { variant: "success" });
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
    dt.items.add(new File(["Region,Volume,Status\\n"], "regions.csv", { type: "text/csv" }));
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
}`,...f.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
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
    status.textContent = \`Showing all \${REGIONS.length} regions\`;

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
        ? \`Showing \${kept.length} of \${REGIONS.length} regions\`
        : \`Showing all \${REGIONS.length} regions\`;
    };

    search.addEventListener("contour:input", (e) => apply(e.detail && e.detail.value));
    search.addEventListener("contour:change", (e) => apply(e.detail && e.detail.value));

    exporter.addEventListener("contour:export", (e) => {
      status.textContent = \`Exported \${(e.detail && e.detail.format) || "csv"}\`;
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
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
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
      form.setAttribute("title", \`\${label} settings\`);
      status.textContent = \`\${label} category\`;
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
}`,...g.parameters?.docs?.source}}}})))()}v();export{g as EditSettingsAndSave,f as ImportFileToTable,h as SearchAndExport,_ as __namedExportsOrder,u as default};