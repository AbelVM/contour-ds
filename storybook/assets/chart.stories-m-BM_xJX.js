import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{r,t as i}from"./metadata-DHZjIHwd.js";import{t as a}from"./data-fHL07ed8.js";var o,s,c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{n(),a(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Data/Chart`,tags:[`autodocs`],argTypes:{...i(`c-chart`),series:{control:`text`},axis:{control:`text`}},parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},c=JSON.stringify({labels:[`A`,`B`,`C`],values:[3,7,5]}),l=JSON.stringify([{label:`Sales`,type:`donut`,values:[3,7,5]}]),u={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,e.type||`bar`),t.setAttribute(`axis`,e.axis||`Sales by category`),t.setAttribute(`data`,e.data||c),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-chart/),await o(t).toHaveAttribute(`aria-label`,`Sales by category`)}},d={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,`bar`),t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`loading`,e.loading||`Loading chart…`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-chart/),await o(t.textContent).toContain(`Loading`)}},f={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,`bar`),t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`empty`,e.empty||`No data`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy()}},p={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,`bar`),t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`series`,e.series||l),t.setAttribute(`data-table`,e[`data-table`]||`true`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await new Promise(e=>setTimeout(e,150)),await o(t.querySelector(`.c-chart__data-table`)).toBeTruthy(),await o(t.textContent).toContain(`Sales`),await o(t.textContent).toContain(`3`)}},m={parameters:{},render:(e={})=>{let t=document.createElement(`contour-legend`);return t.setAttribute(`title`,`Routes`),t.setAttribute(`selectable`,``),t.setAttribute(`items`,JSON.stringify([{key:`walking`,label:`Walking`,color:`var(--chart-1)`},{key:`cycling`,label:`Cycling`,color:`var(--chart-2)`}])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-legend`).querySelector(`.c-legend__item`);await o(t).toHaveAttribute(`aria-pressed`,`true`),t.click(),await o(t).toHaveAttribute(`aria-pressed`,`false`)}},h={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,e.type||`bar`),t.setAttribute(`axis`,e.axis||`Sales by category`),t.setAttribute(`data`,e.data||c),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toHaveAttribute(`aria-label`,`Sales by category`),t.setAttribute(`axis`,`Updated axis`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await o(t).toHaveAttribute(`aria-label`,`Updated axis`)}},g=[`Default`,`Loading`,`Empty`,`DataTable`,`Legend`,`Reactivity`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
    await expect(item).toHaveAttribute("aria-pressed", "true");
    item.click();
    await expect(item).toHaveAttribute("aria-pressed", "false");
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
}`,...h.parameters?.docs?.source}}}})))()}_();export{p as DataTable,u as Default,f as Empty,m as Legend,d as Loading,h as Reactivity,g as __namedExportsOrder,s as default};