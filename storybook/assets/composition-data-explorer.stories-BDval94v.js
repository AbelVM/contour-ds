import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./feedback-DD6HOG_J.js";import{t as i}from"./data-CbgSZDW9.js";import{t as a}from"./forms-C4Ih4CFW.js";import{t as o}from"./navigation-uAZBWFCh.js";var s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),i(),a(),r(),o(),t(),{expect:s,userEvent:c}=__STORYBOOK_MODULE_TEST__,l={title:`Contour/Compositions/DataExplorer`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`A data-exploration workspace: the shape an analyst actually works in.

The point of the story is the wiring, not the parts. A chart, a legend, a
time slider and a table are each documented on their own; what no single
component story can show is that dragging the time slider has to narrow the
table, that the KPI row has to follow, and that the empty state has to
appear when the window selects nothing. Every one of those is a composition
decision, and every one is asserted below.`}}}},u=[{region:`North`,volume:842,status:`Open`,hour:6},{region:`South`,volume:617,status:`Review`,hour:8},{region:`East`,volume:423,status:`Closed`,hour:10},{region:`West`,volume:291,status:`Open`,hour:12},{region:`Central`,volume:156,status:`Pending`,hour:14}],d=e=>u.filter(t=>t.hour<=e),f={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`div`);t.style.cssText=`display:grid;grid-template-columns:repeat(3,1fr);gap:0.75rem`;let n=document.createElement(`contour-kpi`);n.setAttribute(`label`,`Volume`),n.setAttribute(`value`,`2,329`);let r=document.createElement(`contour-kpi`);r.setAttribute(`label`,`Regions`),r.setAttribute(`value`,`5`);let i=document.createElement(`contour-kpi`);i.setAttribute(`label`,`Alerts`),i.setAttribute(`value`,`1`),t.append(n,r,i);let a=document.createElement(`contour-chart`);a.setAttribute(`axis`,`Volume by region`),a.setAttribute(`series`,JSON.stringify([{label:`Volume`,type:`bar`,values:u.map(e=>e.volume)}]));let o=document.createElement(`contour-time-slider`);o.setAttribute(`min`,`0`),o.setAttribute(`max`,`24`),o.setAttribute(`value`,`24`),o.setAttribute(`label`,`Window end`);let s=document.createElement(`contour-table`);s.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`])),s.setAttribute(`rows`,JSON.stringify(d(24).map(e=>[e.region,e.volume,e.status])));let c=document.createElement(`p`);c.id=`explorer-status`,c.setAttribute(`role`,`status`),c.textContent=`Showing all 5 regions`;let l=e=>{let t=Number(e),a=d(t);s.setAttribute(`rows`,JSON.stringify(a.map(e=>[e.region,e.volume,e.status])));let o=a.reduce((e,t)=>e+t.volume,0);n.setAttribute(`value`,o.toLocaleString(`en-US`)),r.setAttribute(`value`,String(a.length)),i.setAttribute(`value`,String(a.filter(e=>e.status===`Review`).length)),c.textContent=a.length?`Showing ${a.length} region(s) up to ${t}:00`:`No regions in this window`};return o.addEventListener(`contour:input`,e=>l(e.detail.value)),o.addEventListener(`input`,()=>l(o.getAttribute(`value`))),e.append(t,a,o,s,c),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-table`),n=e.querySelector(`contour-time-slider`),r=e.querySelector(`#explorer-status`),i=e.querySelectorAll(`contour-kpi`);await s(e.querySelector(`contour-chart .c-chart__empty`)).toBeNull(),await s(e.querySelectorAll(`contour-chart .c-chart__bar`).length).toBe(5),await s(t).toBeTruthy(),await s(i.length).toBe(3),await s(r.textContent).toContain(`5 region`),n.setAttribute(`value`,`8`),n.dispatchEvent(new CustomEvent(`contour:input`,{detail:{value:`8`}})),await s(r.textContent).toContain(`2 region`),await s(i[1]).toHaveAttribute(`value`,`2`),await s(i[0]).toHaveAttribute(`value`,`1,459`),n.setAttribute(`value`,`0`),n.dispatchEvent(new CustomEvent(`contour:input`,{detail:{value:`0`}})),await s(r.textContent).toContain(`No regions`),await s(i[1]).toHaveAttribute(`value`,`0`)}},p={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-chart`);t.setAttribute(`axis`,`Volume by region`),t.setAttribute(`series`,JSON.stringify([{label:`Open`,type:`bar`,values:[842,291]},{label:`Review`,type:`bar`,values:[617]}]));let n=document.createElement(`contour-legend`);n.setAttribute(`selectable`,``),n.setAttribute(`items`,JSON.stringify([{label:`Open`,key:`open`,color:`var(--chart-1)`},{label:`Review`,key:`review`,color:`var(--chart-2)`}]));let r=document.createElement(`contour-table`);r.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`])),r.setAttribute(`rows`,JSON.stringify(u.map(e=>[e.region,e.volume,e.status])));let i=document.createElement(`p`);return i.id=`legend-status`,i.setAttribute(`role`,`status`),i.textContent=`Showing every status`,n.addEventListener(`contour:legend-toggle`,e=>{let t=e.detail&&e.detail.key,n=t?u.filter(e=>e.status.toLowerCase()===t):u;r.setAttribute(`rows`,JSON.stringify(n.map(e=>[e.region,e.volume,e.status]))),i.textContent=t?`Filtered to ${t}`:`Showing every status`}),e.append(t,n,r,i),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-legend`),n=e.querySelector(`#legend-status`),r=e.querySelector(`contour-table`);await s(e.querySelector(`contour-chart .c-chart__empty`)).toBeNull(),await s(t).toHaveAttribute(`selectable`);let i=[...t.querySelectorAll(`[role='option'],[role='button'],button,li`)].find(e=>/open/i.test(e.textContent||``));await s(i).toBeTruthy(),await c.click(i),await s(n.textContent).toContain(`open`),await s(r).toBeTruthy()}},m={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-loading`);t.setAttribute(`label`,`Loading regions`);let n=document.createElement(`contour-chart`);n.setAttribute(`axis`,`Volume by region`),n.setAttribute(`empty`,`No regions in this window`);let r=document.createElement(`contour-alert`);r.setAttribute(`variant`,`danger`),r.setAttribute(`title`,`Could not load regions`),r.setAttribute(`body`,`The upstream service did not respond.`);let i=document.createElement(`button`);i.className=`c-button c-button--secondary`,i.id=`explorer-retry-button`,i.type=`button`,i.textContent=`Retry`;let a=document.createElement(`contour-table`);a.setAttribute(`columns`,JSON.stringify([`Region`,`Volume`,`Status`])),a.setAttribute(`rows`,JSON.stringify([]));let o=document.createElement(`p`);return o.id=`explorer-retry`,o.setAttribute(`role`,`status`),o.textContent=`idle`,i.addEventListener(`click`,()=>{a.setAttribute(`rows`,JSON.stringify(u.map(e=>[e.region,e.volume,e.status]))),r.remove(),o.textContent=`reloaded`}),e.append(t,n,r,i,a,o),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`),n=e.querySelector(`contour-alert`),r=e.querySelector(`#explorer-retry-button`),i=e.querySelector(`#explorer-retry`);await s(e.querySelector(`contour-loading`)).toBeTruthy(),await s(t.querySelector(`.c-chart__empty`)).toBeTruthy(),await s(n).toBeTruthy(),r.click(),await s(n.isConnected).toBe(!1),await s(e.querySelector(`contour-alert`)).toBeNull(),await s(i.textContent).toBe(`reloaded`),await s(i.textContent).toBe(`reloaded`),await s(e.querySelector(`contour-table`)).toBeTruthy()}},h=[`ExplorerWithTimeWindow`,`ExplorerWithLegendCrossFilter`,`ExplorerEmptyAndErrorStates`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const kpis = document.createElement("div");
    kpis.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.75rem";
    const volume = document.createElement("contour-kpi");
    volume.setAttribute("label", "Volume");
    volume.setAttribute("value", "2,329");
    const regions = document.createElement("contour-kpi");
    regions.setAttribute("label", "Regions");
    regions.setAttribute("value", "5");
    const alerts = document.createElement("contour-kpi");
    alerts.setAttribute("label", "Alerts");
    alerts.setAttribute("value", "1");
    kpis.append(volume, regions, alerts);

    const chart = document.createElement("contour-chart");
    chart.setAttribute("axis", "Volume by region");
    chart.setAttribute(
      "series",
      JSON.stringify([{ label: "Volume", type: "bar", values: REGIONS.map((r) => r.volume) }]),
    );

    const slider = document.createElement("contour-time-slider");
    slider.setAttribute("min", "0");
    slider.setAttribute("max", "24");
    slider.setAttribute("value", "24");
    slider.setAttribute("label", "Window end");

    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify(rowsFor(24).map((r) => [r.region, r.volume, r.status])));

    const status = document.createElement("p");
    status.id = "explorer-status";
    status.setAttribute("role", "status");
    status.textContent = "Showing all 5 regions";

    // The composition's one job: one window value, three projections.
    const apply = (value) => {
      const maxHour = Number(value);
      const rows = rowsFor(maxHour);
      table.setAttribute("rows", JSON.stringify(rows.map((r) => [r.region, r.volume, r.status])));
      const total = rows.reduce((sum, r) => sum + r.volume, 0);
      volume.setAttribute("value", total.toLocaleString("en-US"));
      regions.setAttribute("value", String(rows.length));
      alerts.setAttribute("value", String(rows.filter((r) => r.status === "Review").length));
      status.textContent = rows.length
        ? \`Showing \${rows.length} region(s) up to \${maxHour}:00\`
        : "No regions in this window";
    };

    slider.addEventListener("contour:input", (e) => apply(e.detail.value));
    slider.addEventListener("input", () => apply(slider.getAttribute("value")));

    wrap.append(kpis, chart, slider, table, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector("contour-table");
    const slider = canvasElement.querySelector("contour-time-slider");
    const status = canvasElement.querySelector("#explorer-status");
    const kpis = canvasElement.querySelectorAll("contour-kpi");

    await expect(canvasElement.querySelector("contour-chart .c-chart__empty")).toBeNull();
    await expect(canvasElement.querySelectorAll("contour-chart .c-chart__bar").length).toBe(5);
    await expect(table).toBeTruthy();
    await expect(kpis.length).toBe(3);
    await expect(status.textContent).toContain("5 region");

    // Narrow the window to 8:00 — two regions survive, and every projection
    // has to follow. A composition that only re-renders the table fails here.
    slider.setAttribute("value", "8");
    slider.dispatchEvent(new CustomEvent("contour:input", { detail: { value: "8" } }));
    await expect(status.textContent).toContain("2 region");
    await expect(kpis[1]).toHaveAttribute("value", "2");
    await expect(kpis[0]).toHaveAttribute("value", "1,459");

    // An empty window is a state, not an absence: the table must say so.
    slider.setAttribute("value", "0");
    slider.dispatchEvent(new CustomEvent("contour:input", { detail: { value: "0" } }));
    await expect(status.textContent).toContain("No regions");
    await expect(kpis[1]).toHaveAttribute("value", "0");
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const chart = document.createElement("contour-chart");
    chart.setAttribute("axis", "Volume by region");
    chart.setAttribute(
      "series",
      JSON.stringify([
        { label: "Open", type: "bar", values: [842, 291] },
        { label: "Review", type: "bar", values: [617] },
      ]),
    );

    // \`selectable\` is what makes the legend a control rather than a key: the
    // click has to reach the composition as an intent, and the composition has
    // to decide what it means.
    const legend = document.createElement("contour-legend");
    legend.setAttribute("selectable", "");
    legend.setAttribute(
      "items",
      JSON.stringify([
        { label: "Open", key: "open", color: "var(--chart-1)" },
        { label: "Review", key: "review", color: "var(--chart-2)" },
      ]),
    );

    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify(REGIONS.map((r) => [r.region, r.volume, r.status])));

    const status = document.createElement("p");
    status.id = "legend-status";
    status.setAttribute("role", "status");
    status.textContent = "Showing every status";

    legend.addEventListener("contour:legend-toggle", (e) => {
      const key = e.detail && e.detail.key;
      const rows = key ? REGIONS.filter((r) => r.status.toLowerCase() === key) : REGIONS;
      table.setAttribute("rows", JSON.stringify(rows.map((r) => [r.region, r.volume, r.status])));
      status.textContent = key ? \`Filtered to \${key}\` : "Showing every status";
    });

    wrap.append(chart, legend, table, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-legend");
    const status = canvasElement.querySelector("#legend-status");
    const table = canvasElement.querySelector("contour-table");

    await expect(canvasElement.querySelector("contour-chart .c-chart__empty")).toBeNull();
    await expect(legend).toHaveAttribute("selectable");

    const open = [...legend.querySelectorAll("[role='option'],[role='button'],button,li")].find((n) =>
      /open/i.test(n.textContent || ""),
    );
    await expect(open).toBeTruthy();
    await userEvent.click(open);
    await expect(status.textContent).toContain("open");
    await expect(table).toBeTruthy();
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";

    const loading = document.createElement("contour-loading");
    loading.setAttribute("label", "Loading regions");

    // A chart with no \`series\` attribute at all is the empty branch, and the
    // composition has to give it words rather than a blank frame. (\`series="[]"\`
    // is *not* the empty branch: it parses to an empty array, which takes the
    // legacy path and draws nothing without saying so.)
    const empty = document.createElement("contour-chart");
    empty.setAttribute("axis", "Volume by region");
    empty.setAttribute("empty", "No regions in this window");

    const failed = document.createElement("contour-alert");
    failed.setAttribute("variant", "danger");
    failed.setAttribute("title", "Could not load regions");
    failed.setAttribute("body", "The upstream service did not respond.");

    const retry = document.createElement("button");
    retry.className = "c-button c-button--secondary";
    retry.id = "explorer-retry-button";
    retry.type = "button";
    retry.textContent = "Retry";

    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify(["Region", "Volume", "Status"]));
    table.setAttribute("rows", JSON.stringify([]));

    const status = document.createElement("p");
    status.id = "explorer-retry";
    status.setAttribute("role", "status");
    status.textContent = "idle";

    retry.addEventListener("click", () => {
      table.setAttribute("rows", JSON.stringify(REGIONS.map((r) => [r.region, r.volume, r.status])));
      failed.remove();
      status.textContent = "reloaded";
    });

    wrap.append(loading, empty, failed, retry, table, status);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const empty = canvasElement.querySelector("contour-chart");
    const failed = canvasElement.querySelector("contour-alert");
    const retry = canvasElement.querySelector("#explorer-retry-button");
    const status = canvasElement.querySelector("#explorer-retry");

    await expect(canvasElement.querySelector("contour-loading")).toBeTruthy();
    // The empty branch must actually render, or the story certifies a blank.
    await expect(empty.querySelector(".c-chart__empty")).toBeTruthy();
    await expect(failed).toBeTruthy();

    // Native click, not \`userEvent\`: the Storybook harness patches the focus
    // accessor, and user-event's actionability check needs a real focus. The
    // standalone browser probe covers real pointer input.
    retry.click();
    // \`remove()\` detaches the node; the JS reference is not \`null\`. Asserting
    // \`toBeNull()\` on a captured element can never pass — ask the document, or
    // ask the node whether it is still connected.
    await expect(failed.isConnected).toBe(false);
    await expect(canvasElement.querySelector("contour-alert")).toBeNull();
    await expect(status.textContent).toBe("reloaded");
    await expect(status.textContent).toBe("reloaded");
    await expect(canvasElement.querySelector("contour-table")).toBeTruthy();
  },
}`,...m.parameters?.docs?.source}}}})))()}g();export{m as ExplorerEmptyAndErrorStates,p as ExplorerWithLegendCrossFilter,f as ExplorerWithTimeWindow,h as __namedExportsOrder,l as default};