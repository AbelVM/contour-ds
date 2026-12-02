import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./data-table-DeFnGANk.js";import{t as i}from"./data-chart-D8kQqEPV.js";import{t as a}from"./map-CyJzxE_4.js";var o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),a(),i(),r(),t(),{expect:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Data/Map overlays`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},c={render:()=>{let e=document.createElement(`contour-basemap-switcher`);return e.setAttribute(`items`,JSON.stringify([{label:`Light`,value:`light`},{label:`Dark`,value:`dark`},{label:`Satellite`,value:`sat`}])),e.setAttribute(`value`,`light`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-basemap-switcher`);await o(t).toBeTruthy();let n=t.querySelectorAll(`.c-basemap-switcher__item`);await o(n.length).toBe(3);let r=null;t.addEventListener(`contour:map-style`,e=>{r=e.detail}),n[1].click(),await o(r).not.toBeNull(),await o(r.style).toBe(`dark`)}},l={render:()=>{let e=document.createElement(`contour-map-legend`);return e.setAttribute(`items`,JSON.stringify([{label:`Routes`,color:`var(--chart-1)`},{label:`Stops`,color:`var(--chart-2)`}])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-legend`);await o(t).toBeTruthy(),await o(t.querySelectorAll(`.c-map-legend__item`).length).toBe(2);let n=t.querySelector(`.c-map-legend__head`);await o(n).toHaveAttribute(`aria-expanded`,`true`),n.click(),await o(t.querySelector(`.c-map-legend__head`)).toHaveAttribute(`aria-expanded`,`false`)}},u={render:()=>{let e=document.createElement(`contour-reference-rule`);return e.setAttribute(`direction`,`horizontal`),e.setAttribute(`label`,`Target`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-reference-rule`);await o(t).toHaveAttribute(`data-direction`,`horizontal`),await o(t.querySelector(`.c-reference-rule__label`)).toHaveTextContent(`Target`)}},d={render:()=>{let e=document.createElement(`contour-column-picker`);return e.setAttribute(`columns`,JSON.stringify([`Name`,`Value`,`Region`])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-column-picker`);await o(t).toBeTruthy();let n=t.querySelectorAll(`.c-column-picker__item input`);await o(n.length).toBe(3);let r=null;t.addEventListener(`contour:column-toggle`,e=>{r=e.detail}),n[1].click(),await o(r).not.toBeNull(),await o(r.column).toBe(`Value`),await o(r.visible).toBe(!1)}},f=[`BasemapSwitcher`,`MapLegend`,`ReferenceRule`,`ColumnPicker`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-basemap-switcher");
    el.setAttribute("items", JSON.stringify([{ label: "Light", value: "light" }, { label: "Dark", value: "dark" }, { label: "Satellite", value: "sat" }]));
    el.setAttribute("value", "light");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-basemap-switcher");
    await expect(el).toBeTruthy();
    const items = el.querySelectorAll(".c-basemap-switcher__item");
    await expect(items.length).toBe(3);
    let style = null;
    el.addEventListener("contour:map-style", (e) => { style = e.detail; });
    items[1].click();
    await expect(style).not.toBeNull();
    await expect(style.style).toBe("dark");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-map-legend");
    el.setAttribute("items", JSON.stringify([{ label: "Routes", color: "var(--chart-1)" }, { label: "Stops", color: "var(--chart-2)" }]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-map-legend");
    await expect(el).toBeTruthy();
    await expect(el.querySelectorAll(".c-map-legend__item").length).toBe(2);
    const head = el.querySelector(".c-map-legend__head");
    await expect(head).toHaveAttribute("aria-expanded", "true");
    head.click();
    // The head is a generated node the base class rebuilds on re-render, so the
    // pre-click reference is detached after the toggle; re-query to read the
    // live node's reflected state.
    await expect(el.querySelector(".c-map-legend__head")).toHaveAttribute("aria-expanded", "false");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-reference-rule");
    el.setAttribute("direction", "horizontal");
    el.setAttribute("label", "Target");
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-reference-rule");
    await expect(el).toHaveAttribute("data-direction", "horizontal");
    await expect(el.querySelector(".c-reference-rule__label")).toHaveTextContent("Target");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-column-picker");
    el.setAttribute("columns", JSON.stringify(["Name", "Value", "Region"]));
    return el;
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-column-picker");
    await expect(el).toBeTruthy();
    const boxes = el.querySelectorAll(".c-column-picker__item input");
    await expect(boxes.length).toBe(3);
    let toggled = null;
    el.addEventListener("contour:column-toggle", (e) => { toggled = e.detail; });
    boxes[1].click();
    await expect(toggled).not.toBeNull();
    await expect(toggled.column).toBe("Value");
    await expect(toggled.visible).toBe(false);
  },
}`,...d.parameters?.docs?.source}}}})))()}p();export{c as BasemapSwitcher,d as ColumnPicker,l as MapLegend,u as ReferenceRule,f as __namedExportsOrder,s as default};