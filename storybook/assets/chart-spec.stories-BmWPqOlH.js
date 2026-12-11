import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{r,t as i}from"./metadata-OvX-_BZD.js";import{t as a}from"./data-DvXEt-00.js";var o,s,c,l,u,d,f,p,m,h,g,_,v,y,b,x;function S(){return(S=e((()=>{n(),a(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Data/ChartSpec`,tags:[`autodocs`],argTypes:{...i(`c-chart`),spec:{control:`text`},axis:{control:`text`}},parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},c=JSON.stringify({mark:`bar`,encoding:{x:`category`,y:`value`,color:`series`},data:[{category:`A`,value:10,series:`Group 1`},{category:`B`,value:20,series:`Group 1`},{category:`C`,value:15,series:`Group 1`},{category:`A`,value:12,series:`Group 2`},{category:`B`,value:18,series:`Group 2`},{category:`C`,value:22,series:`Group 2`}]}),l={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`spec`,e.spec||c),t.setAttribute(`axis`,e.axis||`Sales by category`),t.setAttribute(`legend`,``),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-chart/),await o(t).toHaveAttribute(`aria-label`,`Sales by category`);let n=t.querySelectorAll(`.c-chart__bar`);await o(n.length).toBeGreaterThan(0);let r=t.querySelectorAll(`.c-chart__legend-item`);await o(r.length).toBe(2),await o(r[0].textContent).toContain(`Group 1`),await o(r[1].textContent).toContain(`Group 2`)}},u=JSON.stringify({mark:`area`,encoding:{x:`category`,y:`value`,color:`series`},data:[{category:`A`,value:10,series:`Group 1`},{category:`B`,value:20,series:`Group 1`},{category:`C`,value:15,series:`Group 1`},{category:`A`,value:12,series:`Group 2`},{category:`B`,value:18,series:`Group 2`},{category:`C`,value:22,series:`Group 2`}],transform:[{type:`stack`}]}),d={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`spec`,e.spec||u),t.setAttribute(`axis`,e.axis||`Stacked area chart`),t.setAttribute(`legend`,``),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-chart/);let n=t.querySelectorAll(`.c-chart__legend-swatch[data-style='area']`);await o(n.length).toBe(2);let r=t.querySelectorAll(`.c-chart__legend-item`);await o(r.length).toBe(2),await o(r[0].textContent).toContain(`Group 1`),await o(r[1].textContent).toContain(`Group 2`)}},f=JSON.stringify({mark:`line`,encoding:{x:`month`,y:`sales`,color:`series`},data:[{month:`Jan`,sales:100,series:`Product A`},{month:`Feb`,sales:120,series:`Product A`},{month:`Mar`,sales:110,series:`Product A`},{month:`Jan`,sales:80,series:`Product B`},{month:`Feb`,sales:90,series:`Product B`},{month:`Mar`,sales:95,series:`Product B`}]}),p={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`spec`,e.spec||f),t.setAttribute(`axis`,e.axis||`Monthly sales`),t.setAttribute(`legend`,``),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-chart/);let n=t.querySelectorAll(`.c-chart__line:not([data-style='area'])`);await o(n.length).toBe(2);let r=t.querySelectorAll(`.c-chart__legend-item`);await o(r.length).toBe(2)}},m=JSON.stringify({mark:`scatter`,encoding:{x:`x`,y:`y`,color:`series`},data:[{x:1,y:2,series:`Set 1`},{x:2,y:3,series:`Set 1`},{x:3,y:5,series:`Set 1`},{x:1,y:4,series:`Set 2`},{x:2,y:6,series:`Set 2`},{x:3,y:7,series:`Set 2`}]}),h={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`spec`,e.spec||m),t.setAttribute(`axis`,e.axis||`Scatter plot`),t.setAttribute(`legend`,``),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-chart/);let n=t.querySelectorAll(`.c-chart__point`);await o(n.length).toBeGreaterThan(0);let r=t.querySelectorAll(`.c-chart__legend-item`);await o(r.length).toBe(2)}},g=JSON.stringify({mark:`donut`,encoding:{y:`value`},data:[{category:`A`,value:30},{category:`B`,value:50},{category:`C`,value:20}]}),_={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`spec`,e.spec||g),t.setAttribute(`axis`,e.axis||`Donut chart`),t.setAttribute(`legend`,``),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await o(t).toHaveClass(/c-chart/);let n=t.querySelectorAll(`.c-donut__slice`);await o(n.length).toBe(3)}},v=JSON.stringify({mark:`invalid`,encoding:{y:`value`},data:[]}),y={render:(e={})=>{let t=document.createElement(`contour-chart`);return t.setAttribute(`spec`,e.spec||v),t.setAttribute(`axis`,e.axis||`Malformed spec`),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy(),await o(t.querySelector(`[data-json-error]`)).toBeTruthy()}},b={render:()=>{let e=document.createElement(`contour-chart`);return e.setAttribute(`spec`,c),e.setAttribute(`series`,JSON.stringify([{label:`Should Not Appear`,values:[1,2,3]}])),e.setAttribute(`axis`,`Spec precedence test`),e.setAttribute(`legend`,``),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chart`);await o(t).toBeTruthy();let n=t.querySelectorAll(`.c-chart__legend-item`);await o(n.length).toBe(2),await o(n[0].textContent).toContain(`Group 1`),await o(n[1].textContent).toContain(`Group 2`),await o(n[0].textContent).not.toContain(`Should Not Appear`)}},x=[`SpecBar`,`SpecStackedArea`,`SpecLine`,`SpecScatter`,`SpecDonut`,`SpecMalformed`,`SpecPrecedence`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_BAR);
    chart.setAttribute("axis", args.axis || "Sales by category");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    await expect(chart).toHaveAttribute("aria-label", "Sales by category");
    // Two series rendered as bars
    const bars = chart.querySelectorAll(".c-chart__bar");
    await expect(bars.length).toBeGreaterThan(0);
    // Two legend entries from color field
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(2);
    await expect(legendItems[0].textContent).toContain("Group 1");
    await expect(legendItems[1].textContent).toContain("Group 2");
  },
}`,...l.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_STACKED_AREA);
    chart.setAttribute("axis", args.axis || "Stacked area chart");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    // Area marks render as lines with style="area" on legend swatch
    const legendSwatches = chart.querySelectorAll(".c-chart__legend-swatch[data-style='area']");
    await expect(legendSwatches.length).toBe(2);
    // Two legend entries
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(2);
    await expect(legendItems[0].textContent).toContain("Group 1");
    await expect(legendItems[1].textContent).toContain("Group 2");
  },
}`,...d.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_LINE);
    chart.setAttribute("axis", args.axis || "Monthly sales");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    const lines = chart.querySelectorAll(".c-chart__line:not([data-style='area'])");
    await expect(lines.length).toBe(2);
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(2);
  },
}`,...p.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_SCATTER);
    chart.setAttribute("axis", args.axis || "Scatter plot");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    const points = chart.querySelectorAll(".c-chart__point");
    await expect(points.length).toBeGreaterThan(0);
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(2);
  },
}`,...h.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_DONUT);
    chart.setAttribute("axis", args.axis || "Donut chart");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    await expect(chart).toHaveClass(/c-chart/);
    const slices = chart.querySelectorAll(".c-donut__slice");
    await expect(slices.length).toBe(3);
  },
}`,..._.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const chart = document.createElement("contour-chart");
    chart.setAttribute("spec", args.spec || SPEC_MALFORMED);
    chart.setAttribute("axis", args.axis || "Malformed spec");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    // Error state rendered (data-json-error)
    await expect(chart.querySelector("[data-json-error]")).toBeTruthy();
  },
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => {
    const chart = document.createElement("contour-chart");
    // Both spec and series present - spec should win
    chart.setAttribute("spec", SPEC_BAR);
    chart.setAttribute("series", JSON.stringify([{ label: "Should Not Appear", values: [1, 2, 3] }]));
    chart.setAttribute("axis", "Spec precedence test");
    chart.setAttribute("legend", "");
    return chart;
  },
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector("contour-chart");
    await expect(chart).toBeTruthy();
    const legendItems = chart.querySelectorAll(".c-chart__legend-item");
    await expect(legendItems.length).toBe(2);
    await expect(legendItems[0].textContent).toContain("Group 1");
    await expect(legendItems[1].textContent).toContain("Group 2");
    await expect(legendItems[0].textContent).not.toContain("Should Not Appear");
  },
}`,...b.parameters?.docs?.source}}}})))()}S();export{l as SpecBar,_ as SpecDonut,p as SpecLine,y as SpecMalformed,b as SpecPrecedence,h as SpecScatter,d as SpecStackedArea,x as __namedExportsOrder,s as default};