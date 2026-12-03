import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./interaction-ue2KSFEq.js";import{t as i}from"./feedback-gqEW12U3.js";import{t as a}from"./data-BfFBS4is.js";import{t as o}from"./dashboard-B0P62z3c.js";import{t as s}from"./forms-vXyBTz4z.js";import{t as c}from"./misc-3vShKlmb.js";var l,u,d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),a(),s(),i(),o(),r(),c(),t(),{expect:l,userEvent:u}=__STORYBOOK_MODULE_TEST__,d={title:`Contour/Workflows/Dashboard`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`}}},f={render:(e={})=>{let t=document.createElement(`div`);t.style.display=`grid`,t.style.gap=`var(--space-sm)`;let n=document.createElement(`contour-kpi`);n.setAttribute(`label`,`Active users`),n.setAttribute(`value`,`1,234`);let r=document.createElement(`contour-chart`);r.setAttribute(`axis`,`Weekly activity`),r.setAttribute(`series`,JSON.stringify([{label:`Sessions`,type:`bar`,values:[10,20]}]));let i=document.createElement(`div`);i.className=`c-table-wrap`;let a=document.createElement(`contour-table`);return a.innerHTML=`<table class='c-table'><thead><tr><th>Region</th></tr></thead><tbody><tr><td>North</td></tr></tbody></table>`,i.appendChild(a),t.appendChild(n),t.appendChild(r),t.appendChild(i),t},play:async({canvasElement:e})=>{await l(e.querySelector(`contour-kpi`)).toBeTruthy(),await l(e.querySelector(`contour-chart`)).toBeTruthy(),await l(e.querySelector(`contour-table`)).toBeTruthy(),await l(e.textContent).toContain(`Active users`),await l(e.querySelector(`contour-chart .c-chart__empty`)).toBeNull(),await l(e.querySelectorAll(`contour-chart .c-chart__bar`).length).toBe(2)}},p={render:(e={})=>{let t=document.createElement(`div`),n=document.createElement(`contour-input`);n.setAttribute(`name`,`filter`),n.setAttribute(`placeholder`,`Filter regions`);let r=document.createElement(`div`);r.className=`c-table-wrap`;let i=document.createElement(`contour-table`);return i.setAttribute(`columns`,JSON.stringify([{key:`region`,label:`Region`}])),i.setAttribute(`rows`,JSON.stringify([[`North`],[`South`]])),r.appendChild(i),t.append(n,r),t.addEventListener(`contour:input`,e=>{let t=e.detail.value;i.rows=JSON.stringify(t?[[t]]:[[`North`],[`South`]])}),t},play:async({canvasElement:e})=>{let t=e.querySelector(`input`),n=e.querySelector(`contour-table`);await u.type(t,`West`),await l(n.textContent).toContain(`West`),await l(n.textContent).not.toContain(`North`)}},m={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-2xs)`;let t=document.createElement(`contour-saved-view`);return t.setAttribute(`name`,`default-view`),e.appendChild(t),e},play:async({canvasElement:e})=>{await l(e.querySelector(`contour-saved-view`)).toBeTruthy(),await l(e.querySelectorAll(`button`).length).toBe(6)}},h={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-2xs)`;let t=document.createElement(`contour-provenance`);return t.setAttribute(`source`,`OpenStreetMap contributors`),t.setAttribute(`confidence`,`high`),t.setAttribute(`resolution`,`10m`),t.setAttribute(`coverage`,`95%`),t.setAttribute(`methodology`,`Automated extraction with manual review`),t.setAttribute(`warning`,`Data may be outdated in rural areas`),e.appendChild(t),e},play:async({canvasElement:e})=>{await l(e.querySelector(`contour-provenance`)).toBeTruthy(),await l(e.textContent).toContain(`OpenStreetMap`),await l(e.textContent).toContain(`Confidence: high`)}},g={id:`feature-inspector`,render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-2xs)`;let t=document.createElement(`contour-feature-inspector`);return t.setAttribute(`title`,`Route 42`),t.setAttribute(`open`,``),t.setAttribute(`data`,JSON.stringify({length:`12.4 km`,elevation:`340 m`,surface:`paved`})),e.appendChild(t),e},play:async({canvasElement:e})=>{await l(e.querySelector(`contour-feature-inspector`)).toBeTruthy(),await l(e.textContent).toContain(`Route 42`)}},_={id:`split-view`,render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-2xs)`,e.style.height=`300px`;let t=document.createElement(`contour-split-view`);return t.setAttribute(`value`,`50`),t.innerHTML=`
      <div class="c-split-view__pane c-split-view__pane--left" style="background:var(--color-surface-1)">Left pane</div>
      <div class="c-split-view__pane c-split-view__pane--right" style="background:var(--color-surface-2)">Right pane</div>
    `,e.appendChild(t),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-split-view`);await l(t).toBeTruthy();let n=e.querySelector(`.c-split-view__divider`);await l(n).toBeTruthy();let r=e.querySelector(`contour-feature-inspector`);await l(r).toBeNull()}},v={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-2xs)`;let t=document.createElement(`contour-activity-feed`);return t.innerHTML=`
      <div class="c-activity-feed__item c-activity-feed__item--unread" tabindex="0">
        <span class="c-activity-feed__text">Route 42 updated</span>
        <span class="c-activity-feed__time">2 min ago</span>
      </div>
      <div class="c-activity-feed__item" tabindex="0">
        <span class="c-activity-feed__text">New alert in North region</span>
        <span class="c-activity-feed__time">15 min ago</span>
      </div>
    `,e.appendChild(t),e},play:async({canvasElement:e})=>{await l(e.querySelector(`contour-activity-feed`)).toBeTruthy(),await l(e.querySelectorAll(`.c-activity-feed__item`).length).toBe(2),await l(e.querySelectorAll(`button`).length).toBe(2)}},y=[`Default`,`DashboardFilterToData`,`SavedView`,`Provenance`,`FeatureInspector`,`SplitView`,`ActivityFeed`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const kpi = document.createElement("contour-kpi");
    kpi.setAttribute("label", "Active users");
    kpi.setAttribute("value", "1,234");
    const chart = document.createElement("contour-chart");
    chart.setAttribute("axis", "Weekly activity");
    chart.setAttribute("series", JSON.stringify([{ label: "Sessions", type: "bar", values: [10, 20] }]));
    const tableWrap = document.createElement("div");
    tableWrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.innerHTML = "<table class='c-table'><thead><tr><th>Region</th></tr></thead><tbody><tr><td>North</td></tr></tbody></table>";
    tableWrap.appendChild(table);
    wrap.appendChild(kpi);
    wrap.appendChild(chart);
    wrap.appendChild(tableWrap);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-kpi")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-chart")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-table")).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Active users");
    await expect(canvasElement.querySelector("contour-chart .c-chart__empty")).toBeNull();
    await expect(canvasElement.querySelectorAll("contour-chart .c-chart__bar").length).toBe(2);
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const wrap = document.createElement("div");
    const input = document.createElement("contour-input");
    input.setAttribute("name", "filter");
    input.setAttribute("placeholder", "Filter regions");
    const tableWrap = document.createElement("div");
    tableWrap.className = "c-table-wrap";
    const table = document.createElement("contour-table");
    table.setAttribute("columns", JSON.stringify([{ key: "region", label: "Region" }]));
    table.setAttribute("rows", JSON.stringify([["North"], ["South"]]));
    tableWrap.appendChild(table);
    wrap.append(input, tableWrap);
    wrap.addEventListener("contour:input", (event) => {
      const value = event.detail.value;
      const rows = value ? [[value]] : [["North"], ["South"]];
      table.rows = JSON.stringify(rows);
    });
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector("input");
    const table = canvasElement.querySelector("contour-table");
    await userEvent.type(input, "West");
    await expect(table.textContent).toContain("West");
    await expect(table.textContent).not.toContain("North");
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-2xs)";
    const saved = document.createElement("contour-saved-view");
    saved.setAttribute("name", "default-view");
    wrap.appendChild(saved);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-saved-view")).toBeTruthy();
    await expect(canvasElement.querySelectorAll("button").length).toBe(6);
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-2xs)";
    const prov = document.createElement("contour-provenance");
    prov.setAttribute("source", "OpenStreetMap contributors");
    prov.setAttribute("confidence", "high");
    prov.setAttribute("resolution", "10m");
    prov.setAttribute("coverage", "95%");
    prov.setAttribute("methodology", "Automated extraction with manual review");
    prov.setAttribute("warning", "Data may be outdated in rural areas");
    wrap.appendChild(prov);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-provenance")).toBeTruthy();
    await expect(canvasElement.textContent).toContain("OpenStreetMap");
    await expect(canvasElement.textContent).toContain("Confidence: high");
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  id: "feature-inspector",
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-2xs)";
    const inspector = document.createElement("contour-feature-inspector");
    inspector.setAttribute("title", "Route 42");
    inspector.setAttribute("open", "");
    inspector.setAttribute("data", JSON.stringify({ length: "12.4 km", elevation: "340 m", surface: "paved" }));
    wrap.appendChild(inspector);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-feature-inspector")).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Route 42");
  },
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  id: "split-view",
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-2xs)";
    wrap.style.height = "300px";
    const split = document.createElement("contour-split-view");
    split.setAttribute("value", "50");
    split.innerHTML = \`
      <div class="c-split-view__pane c-split-view__pane--left" style="background:var(--color-surface-1)">Left pane</div>
      <div class="c-split-view__pane c-split-view__pane--right" style="background:var(--color-surface-2)">Right pane</div>
    \`;
    wrap.appendChild(split);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    // SplitView test - verify split view renders with divider
    const split = canvasElement.querySelector("contour-split-view");
    await expect(split).toBeTruthy();
    const divider = canvasElement.querySelector(".c-split-view__divider");
    await expect(divider).toBeTruthy();
    // Verify it's not the feature inspector
    const inspector = canvasElement.querySelector("contour-feature-inspector");
    await expect(inspector).toBeNull();
  },
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-2xs)";
    const feed = document.createElement("contour-activity-feed");
    feed.innerHTML = \`
      <div class="c-activity-feed__item c-activity-feed__item--unread" tabindex="0">
        <span class="c-activity-feed__text">Route 42 updated</span>
        <span class="c-activity-feed__time">2 min ago</span>
      </div>
      <div class="c-activity-feed__item" tabindex="0">
        <span class="c-activity-feed__text">New alert in North region</span>
        <span class="c-activity-feed__time">15 min ago</span>
      </div>
    \`;
    wrap.appendChild(feed);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-activity-feed")).toBeTruthy();
    await expect(canvasElement.querySelectorAll(".c-activity-feed__item").length).toBe(2);
    await expect(canvasElement.querySelectorAll("button").length).toBe(2);
  },
}`,...v.parameters?.docs?.source}}}})))()}b();export{v as ActivityFeed,p as DashboardFilterToData,f as Default,g as FeatureInspector,h as Provenance,m as SavedView,_ as SplitView,y as __namedExportsOrder,d as default};