import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{r as t,t as n}from"./metadata-CxguKxSE.js";import{t as r}from"./data-Bxc81UP3.js";var i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/Chart`,tags:[`autodocs`],argTypes:{...n(`c-chart`),series:{control:`text`},axis:{control:`text`}},parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o=JSON.stringify({labels:[`A`,`B`,`C`],values:[3,7,5]}),s=JSON.stringify([{label:`Sales`,type:`donut`,values:[3,7,5]}]),c={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,e.type||`bar`),t.setAttribute(`axis`,e.axis||`Sales by category`),t.setAttribute(`data`,e.data||o),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-chart/),await i(t).toHaveAttribute(`aria-label`,`Sales by category`)}},l={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,`bar`),t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`loading`,e.loading||`Loading chart…`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-chart/),await i(t.textContent).toContain(`Loading`)}},u={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,`bar`),t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`empty`,e.empty||`No data`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await i(t).toBeTruthy()}},d={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,`bar`),t.setAttribute(`axis`,`Sales by category`),t.setAttribute(`series`,e.series||s),t.setAttribute(`data-table`,e[`data-table`]||`true`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await new Promise(e=>setTimeout(e,150)),await i(t.querySelector(`.c-chart__data-table`)).toBeTruthy(),await i(t.textContent).toContain(`Sales`),await i(t.textContent).toContain(`3`)}},f={parameters:{},render:(e={})=>{let t=document.createElement(`contour-legend`);return t.setAttribute(`title`,`Routes`),t.setAttribute(`selectable`,``),t.setAttribute(`items`,JSON.stringify([{key:`walking`,label:`Walking`,color:`var(--chart-1)`},{key:`cycling`,label:`Cycling`,color:`var(--chart-2)`}])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-legend`).querySelector(`.c-legend__item`);await i(t).toHaveAttribute(`aria-pressed`,`true`),t.click(),await i(t).toHaveAttribute(`aria-pressed`,`false`)}},p={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`type`,e.type||`bar`),t.setAttribute(`axis`,e.axis||`Sales by category`),t.setAttribute(`data`,e.data||o),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await i(t).toHaveAttribute(`aria-label`,`Sales by category`),t.setAttribute(`axis`,`Updated axis`),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await i(t).toHaveAttribute(`aria-label`,`Updated axis`)}},m=[`Default`,`Loading`,`Empty`,`DataTable`,`Legend`,`Reactivity`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", args.type || "bar");
    chart.setAttribute("axis", args.axis || "Sales by category");
    chart.setAttribute("data", args.data || DATA);
    return chart;
  },
  play: async ({
    canvasElement
  }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    await expect(chart).toHaveAttribute("aria-label", "Sales by category");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "bar");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("loading", args.loading || "Loading chart…");
    return chart;
  },
  play: async ({
    canvasElement
  }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    await expect(chart.textContent).toContain("Loading");
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "bar");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("empty", args.empty || "No data");
    return chart;
  },
  play: async ({
    canvasElement
  }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", "bar");
    chart.setAttribute("axis", "Sales by category");
    chart.setAttribute("series", args.series || SERIES);
    chart.setAttribute("data-table", args["data-table"] || "true");
    return chart;
  },
  play: async ({
    canvasElement
  }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await new Promise(resolve => setTimeout(resolve, 150));
    await expect(chart.querySelector(".c-chart__data-table")).toBeTruthy();
    await expect(chart.textContent).toContain("Sales");
    await expect(chart.textContent).toContain("3");
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  parameters: {},
  render: (args = {}) => {
    const legend = document.createElement("contour-legend");
    legend.setAttribute("title", "Routes");
    legend.setAttribute("selectable", "");
    legend.setAttribute("items", JSON.stringify([{
      key: "walking",
      label: "Walking",
      color: "var(--chart-1)"
    }, {
      key: "cycling",
      label: "Cycling",
      color: "var(--chart-2)"
    }]));
    return legend;
  },
  play: async ({
    canvasElement
  }) => {
    const legend = canvasElement.querySelector("contour-legend");
    const item = legend.querySelector(".c-legend__item");
    await expect(item).toHaveAttribute("aria-pressed", "true");
    item.click();
    await expect(item).toHaveAttribute("aria-pressed", "false");
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("type", args.type || "bar");
    chart.setAttribute("axis", args.axis || "Sales by category");
    chart.setAttribute("data", args.data || DATA);
    return chart;
  },
  play: async ({
    canvasElement
  }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toHaveAttribute("aria-label", "Sales by category");
    chart.setAttribute("axis", "Updated axis");
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The aria-label is rendered output derived from the attribute; a no-op
    // re-render leaves the old label and fails this assertion.
    await expect(chart).toHaveAttribute("aria-label", "Updated axis");
  }
}`,...p.parameters?.docs?.source}}}})))()}h();export{d as DataTable,c as Default,u as Empty,f as Legend,l as Loading,p as Reactivity,m as __namedExportsOrder,a as default};