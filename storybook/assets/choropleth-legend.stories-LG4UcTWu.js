import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./map-BhdpECP4.js";var i,a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a=JSON.stringify([0,25,50,75,100]),o=JSON.stringify([{label:`Low`,color:`var(--chart-seq-2)`,count:140},{label:`Moderate`,color:`var(--chart-seq-4)`,count:96},{label:`High`,color:`var(--chart-seq-6)`,count:41},{label:`Very high`,color:`var(--chart-seq-7)`,count:12}]),s=JSON.stringify([{from:0,to:25,count:140},{from:25,to:50,count:96},{from:50,to:75,count:41},{from:75,to:100,count:12}]),c={title:`Contour/Data/ChoroplethLegend`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},method:{control:`text`},breaks:{control:`text`},classes:{control:`text`},histogram:{control:`text`},min:{control:`text`},max:{control:`text`}}},l=(e={})=>{let t=document.createElement(`contour-choropleth-legend`);return t.setAttribute(`label`,e.label||`Population density`),t.setAttribute(`method`,e.method||`quantile`),t.setAttribute(`breaks`,e.breaks||a),t.setAttribute(`classes`,e.classes||o),t.setAttribute(`histogram`,e.histogram||s),t.setAttribute(`min`,e.min??`0`),t.setAttribute(`max`,e.max??`100`),t},u={args:{label:`Population density`,method:`quantile`,breaks:a,classes:o,histogram:s,min:`0`,max:`100`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-choropleth-legend`);await i(t).toHaveClass(/c-choropleth-legend/),await i(t.querySelector(`.c-choropleth-legend__title`)).toHaveTextContent(`Population density`);let n=t.querySelectorAll(`.c-choropleth-legend__class`);await i(n.length).toBe(4),await i(n[0]).toHaveAttribute(`aria-pressed`,`true`),await i(n[0].querySelector(`.c-choropleth-legend__class-count`)).toHaveTextContent(`140`),await i(t.querySelectorAll(`.c-choropleth-legend__histogram rect`).length).toBe(4);let r=t.querySelectorAll(`.c-choropleth-legend__break-input`);await i(r.length).toBe(3),await i(r[0]).toHaveAttribute(`min`,`0`),await i(r[0]).toHaveAttribute(`max`,`100`);let a=null;t.addEventListener(`contour:break-change`,e=>{a=e.detail},{once:!0}),r[0].value=`30`,r[0].dispatchEvent(new Event(`change`,{bubbles:!0})),await i(a).toEqual({breaks:[0,30,50,75,100],value:30,index:1})}},d={args:{label:`Population density`,method:`quantile`,breaks:a,classes:o,histogram:s,min:`0`,max:`100`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-choropleth-legend`),n=t.querySelectorAll(`.c-choropleth-legend__method`);await i(n.length).toBe(3),await i(n[0]).toHaveAttribute(`aria-pressed`,`true`);let r=null;t.addEventListener(`contour:break-change`,e=>{r=e.detail},{once:!0}),n[2].click(),await i(r.method).toBe(`natural`),await i(t).toHaveAttribute(`method`,`quantile`),await i(t.querySelectorAll(`.c-choropleth-legend__method`)[2]).toHaveAttribute(`aria-pressed`,`true`)}},f=[`Default`,`MethodSwitch`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Population density", method: "quantile", breaks: BREAKS, classes: CLASSES, histogram: HISTOGRAM, min: "0", max: "100" },
  render,
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-choropleth-legend");
    await expect(legend).toHaveClass(/c-choropleth-legend/);
    await expect(legend.querySelector(".c-choropleth-legend__title")).toHaveTextContent("Population density");
    const rows = legend.querySelectorAll(".c-choropleth-legend__class");
    await expect(rows.length).toBe(4);
    await expect(rows[0]).toHaveAttribute("aria-pressed", "true");
    await expect(rows[0].querySelector(".c-choropleth-legend__class-count")).toHaveTextContent("140");
    await expect(legend.querySelectorAll(".c-choropleth-legend__histogram rect").length).toBe(4);
    const handles = legend.querySelectorAll(".c-choropleth-legend__break-input");
    await expect(handles.length).toBe(3);
    await expect(handles[0]).toHaveAttribute("min", "0");
    await expect(handles[0]).toHaveAttribute("max", "100");
    let detail = null;
    legend.addEventListener("contour:break-change", (e) => { detail = e.detail; }, { once: true });
    handles[0].value = "30";
    handles[0].dispatchEvent(new Event("change", { bubbles: true }));
    await expect(detail).toEqual({ breaks: [0, 30, 50, 75, 100], value: 30, index: 1 });
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { label: "Population density", method: "quantile", breaks: BREAKS, classes: CLASSES, histogram: HISTOGRAM, min: "0", max: "100" },
  render,
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-choropleth-legend");
    const methods = legend.querySelectorAll(".c-choropleth-legend__method");
    await expect(methods.length).toBe(3);
    await expect(methods[0]).toHaveAttribute("aria-pressed", "true");
    let detail = null;
    legend.addEventListener("contour:break-change", (e) => { detail = e.detail; }, { once: true });
    methods[2].click();
    await expect(detail.method).toBe("natural");
    // Controlled: the element never writes its own observed \`method\`
    // attribute (wc-contract re-entrancy arm); the consumer writes it back.
    await expect(legend).toHaveAttribute("method", "quantile");
    await expect(legend.querySelectorAll(".c-choropleth-legend__method")[2]).toHaveAttribute("aria-pressed", "true");
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{u as Default,d as MethodSwitch,f as __namedExportsOrder,c as default};