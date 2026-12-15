import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{r,t as i}from"./metadata-DbkpQCgE.js";import{t as a}from"./data-CbgSZDW9.js";var o,s,c,l,u,d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),a(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Data/Chart`,tags:[`autodocs`],argTypes:{...i(`c-chart`),series:{control:`text`},axis:{control:`text`}},parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},c=JSON.stringify({labels:[`A`,`B`,`C`],values:[3,7,5]}),l=JSON.stringify([{label:`Sales`,type:`donut`,values:[3,7,5]}]),u={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,e.type||`bar`),t.setAttribute(`axis`,e.axis||`Sales by category`),t.setAttribute(`data`,e.data||c),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-chart/),await o(t).toHaveAttribute(`aria-label`,`Sales by category`)}},d={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,`bar`),t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`loading`,e.loading||`Loading chart…`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-chart/),await o(t.textContent).toContain(`Loading`)}},f={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,`bar`),t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`empty`,e.empty||`No data`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy()}},p={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,`bar`),t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`series`,e.series||l),t.setAttribute(`data-table`,e[`data-table`]||`true`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await new Promise(e=>setTimeout(e,150)),await o(t.querySelector(`.c-chart__data-table`)).toBeTruthy(),await o(t.textContent).toContain(`Sales`),await o(t.textContent).toContain(`3`)}},m={parameters:{},render:(e={})=>{let t=document.createElement(`contour-legend`);return t.setAttribute(`title`,`Routes`),t.setAttribute(`selectable`,``),t.setAttribute(`items`,JSON.stringify([{key:`walking`,label:`Walking`,color:`var(--chart-1)`},{key:`cycling`,label:`Cycling`,color:`var(--chart-2)`}])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-legend`).querySelector(`.c-legend__item`);await o(t).toHaveAttribute(`aria-selected`,`true`),t.click(),await o(t).toHaveAttribute(`aria-selected`,`false`)}},h={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,e.type||`bar`),t.setAttribute(`axis`,e.axis||`Sales by category`),t.setAttribute(`data`,e.data||c),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toHaveAttribute(`aria-label`,`Sales by category`),t.setAttribute(`axis`,`Updated axis`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await o(t).toHaveAttribute(`aria-label`,`Updated axis`)}},g=JSON.stringify(Array.from({length:8},(e,t)=>({label:`Series `+(t+1),type:`line`,values:[3,5,4,7,6,8].map(e=>e+t)}))),_={render:()=>{let e=document.createElement(`contour-chart`);return e.setAttribute(`type`,`line`),e.setAttribute(`axis`,`Pedestrian forecast with uncertainty`),e.setAttribute(`series`,JSON.stringify([{label:`Observed`,type:`line`,values:[12,15,14,18]},{label:`Forecast`,type:`band`,lower:[16,17,18,20],upper:[22,26,30,36]}])),e.setAttribute(`legend`,``),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toHaveClass(/c-chart/);let n=t.querySelector(`.c-chart__band`);await o(n).toBeTruthy(),await o(n.getAttribute(`d`)).toContain(`Z`);let r=t.querySelectorAll(`.c-chart__band-centre`);await o(r.length).toBe(4),await o(r[0].getAttribute(`aria-label`)).toContain(`16`);let i=t.querySelector(`.c-chart__data-table`);await o(i.textContent).toContain(`Lower`),await o(i.textContent).toContain(`36`)}},v={render:()=>{let e=document.createElement(`contour-chart`);return e.setAttribute(`type`,`line`),e.setAttribute(`axis`,`Eight-series CVD / dash matrix`),e.setAttribute(`series`,g),e.setAttribute(`legend`,``),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toHaveClass(/c-chart/);let n=t.querySelectorAll(`.c-chart__line`);await o(n.length).toBe(8);let r=t.querySelectorAll(`.c-chart__legend-item`);await o(r.length).toBe(8);let i=new Set;n.forEach(e=>i.add(e.getAttribute(`data-series`))),await o(i.size).toBe(8)}},y=[`Default`,`Loading`,`Empty`,`DataTable`,`Legend`,`Reactivity`,`UncertaintyBand`,`SeriesMatrix`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", args.type || "bar");
    chart.setAttribute("axis", args.axis || "Sales by category");
    chart.setAttribute("data", args.data || DATA);
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    await expect(chart).toHaveAttribute("aria-label", "Sales by category");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "bar");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("loading", args.loading || "Loading chart…");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    await expect(chart.textContent).toContain("Loading");
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "bar");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("empty", args.empty || "No data");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "bar");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("series", args.series || SERIES);
    chart.setAttribute("data-table", args["data-table"] || "true");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await new Promise((resolve) => setTimeout(resolve, 150));
    await expect(chart.querySelector(".c-chart__data-table")).toBeTruthy();
    await expect(chart.textContent).toContain("Sales");
    await expect(chart.textContent).toContain("3");
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  parameters: { } ,
  render: (args = {}) => {
    const legend = document.createElement("contour-legend");
    legend.setAttribute("title", "Routes");
    legend.setAttribute("selectable", "");
    legend.setAttribute("items", JSON.stringify([
      { key: "walking", label: "Walking", color: "var(--chart-1)" },
      { key: "cycling", label: "Cycling", color: "var(--chart-2)" },
    ]));
    return legend;
  },
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-legend");
    const item = legend.querySelector(".c-legend__item");
    await expect(item).toHaveAttribute("aria-selected", "true");
    item.click();
    await expect(item).toHaveAttribute("aria-selected", "false");
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", args.type || "bar");
    chart.setAttribute("axis", args.axis || "Sales by category");
    chart.setAttribute("data", args.data || DATA);
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toHaveAttribute("aria-label", "Sales by category");
    chart.setAttribute("axis", "Updated axis");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The aria-label is rendered output derived from the attribute; a no-op
    // re-render leaves the old label and fails this assertion.
    await expect(chart).toHaveAttribute("aria-label", "Updated axis");
  },
}`,...h.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: () => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Pedestrian forecast with uncertainty");
    chart.setAttribute(
      "series",
      JSON.stringify([
        { label: "Observed", type: "line", values: [12, 15, 14, 18] },
        { label: "Forecast", type: "band", lower: [16, 17, 18, 20], upper: [22, 26, 30, 36] },
      ]),
    );
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toHaveClass(/c-chart/);
    const band = chart.querySelector(".c-chart__band");
    await expect(band).toBeTruthy();
    await expect(band.getAttribute("d")).toContain("Z");
    const centres = chart.querySelectorAll(".c-chart__band-centre");
    await expect(centres.length).toBe(4);
    await expect(centres[0].getAttribute("aria-label")).toContain("16");
    const table = chart.querySelector(".c-chart__data-table");
    await expect(table.textContent).toContain("Lower");
    await expect(table.textContent).toContain("36");
  },
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "line");
    chart.setAttribute("axis", "Eight-series CVD / dash matrix");
    chart.setAttribute("series", SERIES_8);
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toHaveClass(/c-chart/);
    const lines = chart.querySelectorAll(".c-chart__line");
    await expect(lines.length).toBe(8);
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(8);
    // Each line names its series index, which is what selects its dash pattern.
    const seen = new Set();
    lines.forEach((l) => seen.add(l.getAttribute("data-series")));
    await expect(seen.size).toBe(8);
  },
}`,...v.parameters?.docs?.source}}}})))()}b();export{p as DataTable,u as Default,f as Empty,m as Legend,d as Loading,h as Reactivity,v as SeriesMatrix,_ as UncertaintyBand,y as __namedExportsOrder,s as default};