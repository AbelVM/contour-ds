import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{r,t as i}from"./metadata-CbhsWPf2.js";import{t as a}from"./data-DTp0YgUg.js";var o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),a(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Data/ChartCanvas`,tags:[`autodocs`],argTypes:{...i(`c-chart`),series:{control:`text`},axis:{control:`text`},renderer:{control:`select`,options:[`auto`,`svg`,`canvas`]}},parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},c=JSON.stringify([{label:`Field points`,type:`scatter`,values:Array.from({length:6e3},(e,t)=>({x:t,y:t*37%120}))}]),l=JSON.stringify([{label:`Sales`,type:`line`,values:[10,20,15,30,25]}]),u=async e=>{for(let t=0;t<40;t++){if(e())return;await new Promise(e=>setTimeout(e,25))}},d={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`series`,e.series||c),t.setAttribute(`label`,`6000 field points`),e.renderer&&t.setAttribute(`renderer`,e.renderer),t.setAttribute(`legend`,``),t.setAttribute(`data-table`,`none`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await u(()=>t.querySelector(`canvas.c-chart__canvas`));let n=t.querySelector(`canvas.c-chart__canvas`);await o(n).toBeTruthy(),await o(n).toHaveAttribute(`aria-hidden`,`true`),await o(t.querySelectorAll(`.c-chart__point`).length).toBe(0),await o(t).toHaveAttribute(`aria-label`,`6000 field points`),await o(t.querySelector(`.c-chart__data-table`)).toBeNull()}},f={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`series`,e.series||l),t.setAttribute(`label`,`Forced svg line`),t.setAttribute(`renderer`,`svg`),t.setAttribute(`data-table`,`none`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await u(()=>t.querySelector(`.c-chart__line`)),await o(t.querySelector(`.c-chart__canvas`)).toBeNull(),await o(t.querySelector(`.c-chart__line`)).toBeTruthy()}},p={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`series`,e.series||l),t.setAttribute(`label`,`Sales`),e.renderer&&t.setAttribute(`renderer`,e.renderer),t.setAttribute(`legend`,``),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await u(()=>t.querySelector(`.c-chart__point`)),await o(t.querySelector(`.c-chart__canvas`)).toBeNull(),await o(t.querySelectorAll(`.c-chart__point`).length).toBe(5);let n=t.querySelector(`.c-chart__data-table`);await o(n).toBeTruthy(),await o(n.textContent).toContain(`Sales`),await o(n.textContent).toContain(`30`)}},m=[`LargeScatterAutoCanvas`,`LargeScatterForcedSvg`,`SmallDataAutoSvg`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("series", args.series || LARGE_SCATTER);
    chart.setAttribute("label", "6000 field points");
    if (args.renderer) chart.setAttribute("renderer", args.renderer);
    chart.setAttribute("legend", "");
    chart.setAttribute("data-table", "none"); // 8k/50k-point table would block the story; table a11y covered in unit tests
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await waitFor(() => chart.querySelector("canvas.c-chart__canvas"));
    const canvas = chart.querySelector("canvas.c-chart__canvas");
    await expect(canvas).toBeTruthy();
    await expect(canvas).toHaveAttribute("aria-hidden", "true");
    // Marks are on the canvas, not minted as 8000 SVG nodes.
    await expect(chart.querySelectorAll(".c-chart__point").length).toBe(0);
    await expect(chart).toHaveAttribute("aria-label", "6000 field points");
    await expect(chart.querySelector(".c-chart__data-table")).toBeNull(); // opted out above; table a11y covered in unit tests
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    // Small data on purpose: the threshold-forcing logic is unit-tested
    // (chart-canvas.test.mjs, 8000 points in jsdom); this story proves the
    // svg route renders in a real browser without the 6k-point path cost
    // (WebKit line smoothing over 6000 points times out the suite).
    chart.setAttribute("series", args.series || SMALL_LINE);
    chart.setAttribute("label", "Forced svg line");
    chart.setAttribute("renderer", "svg");
    chart.setAttribute("data-table", "none");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await waitFor(() => chart.querySelector(".c-chart__line"));
    await expect(chart.querySelector(".c-chart__canvas")).toBeNull();
    await expect(chart.querySelector(".c-chart__line")).toBeTruthy();
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("series", args.series || SMALL_LINE);
    chart.setAttribute("label", "Sales");
    if (args.renderer) chart.setAttribute("renderer", args.renderer);
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await waitFor(() => chart.querySelector(".c-chart__point"));
    await expect(chart.querySelector(".c-chart__canvas")).toBeNull();
    await expect(chart.querySelectorAll(".c-chart__point").length).toBe(5);
    const table = chart.querySelector(".c-chart__data-table");
    await expect(table).toBeTruthy();
    await expect(table.textContent).toContain("Sales");
    await expect(table.textContent).toContain("30");
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{d as LargeScatterAutoCanvas,f as LargeScatterForcedSvg,p as SmallDataAutoSvg,m as __namedExportsOrder,s as default};