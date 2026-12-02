import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./data-table-CcyVrRtf.js";import{t as i}from"./data-chart-DvHBO6k-.js";import{t as a}from"./navigation-tree-B83SiYYI.js";var o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),i(),a(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Compositions/OdSummary`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`composition`},docs:{description:{component:`Origin-destination network summary (R34-171). An OD matrix table, a top-routes
chart and an edge filter compose into one summary: the matrix is the accessible
table, the chart is the ranked view, the filter narrows the edge set.`}}}},c=[{from:`A`,to:`B`,trips:120},{from:`A`,to:`C`,trips:80},{from:`B`,to:`C`,trips:45}],l={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gap=`var(--space-sm)`;let t=document.createElement(`contour-filter-bar`);t.setAttribute(`label`,`Edges`),t.setAttribute(`items`,JSON.stringify([{key:`mode`,value:`all`}]));let n=document.createElement(`contour-data-table`);n.setAttribute(`label`,`Origin-destination matrix`),n.setAttribute(`columns`,JSON.stringify([`from`,`to`,`trips`])),n.setAttribute(`rows`,JSON.stringify(c));let r=document.createElement(`contour-chart`);return r.setAttribute(`axis`,`Top routes by trips`),r.setAttribute(`series`,JSON.stringify([{label:`Trips`,type:`bar`,values:c.map(e=>e.trips)}])),e.append(t,n,r),e},play:async({canvasElement:e})=>{await o(e.querySelector(`contour-data-table`)).toBeTruthy(),await o(e.querySelector(`contour-filter-bar`)).toBeTruthy();let t=e.querySelector(`contour-chart`);await o(t.querySelector(`.c-chart__empty`)).toBeNull(),await o(t.querySelectorAll(`.c-chart__bar`).length).toBe(3)}},u=[`MatrixAndRoutes`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    wrap.style.display = "grid";
    wrap.style.gap = "var(--space-sm)";
    const filter = document.createElement("contour-filter-bar");
    filter.setAttribute("label", "Edges");
    filter.setAttribute("items", JSON.stringify([{ key: "mode", value: "all" }]));
    const matrix = document.createElement("contour-data-table");
    matrix.setAttribute("label", "Origin-destination matrix");
    matrix.setAttribute("columns", JSON.stringify(["from", "to", "trips"]));
    matrix.setAttribute("rows", JSON.stringify(OD));
    const chart = document.createElement("contour-chart");
    chart.setAttribute("axis", "Top routes by trips");
    chart.setAttribute("series", JSON.stringify([{ label: "Trips", type: "bar", values: OD.map((d) => d.trips) }]));
    wrap.append(filter, matrix, chart);
    return wrap;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("contour-data-table")).toBeTruthy();
    await expect(canvasElement.querySelector("contour-filter-bar")).toBeTruthy();
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart.querySelector(".c-chart__empty")).toBeNull();
    await expect(chart.querySelectorAll(".c-chart__bar").length).toBe(3);
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as MatrixAndRoutes,u as __namedExportsOrder,s as default};