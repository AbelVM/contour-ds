import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./data-table-CL9qvBKh.js";import{t as n}from"./data-chart-C-dgh1kU.js";import{t as r}from"./map-B5WHuDPg.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{r(),n(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/Map overlays`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}}},o={render:()=>{let e=document.createElement(`contour-basemap-switcher`);return e.setAttribute(`items`,JSON.stringify([{label:`Light`,value:`light`},{label:`Dark`,value:`dark`},{label:`Satellite`,value:`sat`}])),e.setAttribute(`value`,`light`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-basemap-switcher`);await i(t).toBeTruthy();let n=t.querySelectorAll(`.c-basemap-switcher__item`);await i(n.length).toBe(3);let r=null;t.addEventListener(`contour:map-style`,e=>{r=e.detail}),n[1].click(),await i(r).not.toBeNull(),await i(r.style).toBe(`dark`)}},s={render:()=>{let e=document.createElement(`contour-map-legend`);return e.setAttribute(`items`,JSON.stringify([{label:`Routes`,color:`var(--chart-1)`},{label:`Stops`,color:`var(--chart-2)`}])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-legend`);await i(t).toBeTruthy(),await i(t.querySelectorAll(`.c-map-legend__item`).length).toBe(2);let n=t.querySelector(`.c-map-legend__head`);await i(n).toHaveAttribute(`aria-expanded`,`true`),n.click(),await i(t.querySelector(`.c-map-legend__head`)).toHaveAttribute(`aria-expanded`,`false`)}},c={render:()=>{let e=document.createElement(`contour-reference-rule`);return e.setAttribute(`direction`,`horizontal`),e.setAttribute(`label`,`Target`),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-reference-rule`);await i(t).toHaveAttribute(`data-direction`,`horizontal`),await i(t.querySelector(`.c-reference-rule__label`)).toHaveTextContent(`Target`)}},l={render:()=>{let e=document.createElement(`contour-column-picker`);return e.setAttribute(`columns`,JSON.stringify([`Name`,`Value`,`Region`])),e},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-column-picker`);await i(t).toBeTruthy();let n=t.querySelectorAll(`.c-column-picker__item input`);await i(n.length).toBe(3);let r=null;t.addEventListener(`contour:column-toggle`,e=>{r=e.detail}),n[1].click(),await i(r).not.toBeNull(),await i(r.column).toBe(`Value`),await i(r.visible).toBe(!1)}},u=[`BasemapSwitcher`,`MapLegend`,`ReferenceRule`,`ColumnPicker`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-basemap-switcher");
    el.setAttribute("items", JSON.stringify([{
      label: "Light",
      value: "light"
    }, {
      label: "Dark",
      value: "dark"
    }, {
      label: "Satellite",
      value: "sat"
    }]));
    el.setAttribute("value", "light");
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-basemap-switcher");
    await expect(el).toBeTruthy();
    const items = el.querySelectorAll(".c-basemap-switcher__item");
    await expect(items.length).toBe(3);
    let style = null;
    el.addEventListener("contour:map-style", e => {
      style = e.detail;
    });
    items[1].click();
    await expect(style).not.toBeNull();
    await expect(style.style).toBe("dark");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-map-legend");
    el.setAttribute("items", JSON.stringify([{
      label: "Routes",
      color: "var(--chart-1)"
    }, {
      label: "Stops",
      color: "var(--chart-2)"
    }]));
    return el;
  },
  play: async ({
    canvasElement
  }) => {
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
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-reference-rule");
    el.setAttribute("direction", "horizontal");
    el.setAttribute("label", "Target");
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-reference-rule");
    await expect(el).toHaveAttribute("data-direction", "horizontal");
    await expect(el.querySelector(".c-reference-rule__label")).toHaveTextContent("Target");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => {
    const el = document.createElement("contour-column-picker");
    el.setAttribute("columns", JSON.stringify(["Name", "Value", "Region"]));
    return el;
  },
  play: async ({
    canvasElement
  }) => {
    const el = canvasElement.querySelector("contour-column-picker");
    await expect(el).toBeTruthy();
    const boxes = el.querySelectorAll(".c-column-picker__item input");
    await expect(boxes.length).toBe(3);
    let toggled = null;
    el.addEventListener("contour:column-toggle", e => {
      toggled = e.detail;
    });
    boxes[1].click();
    await expect(toggled).not.toBeNull();
    await expect(toggled.column).toBe("Value");
    await expect(toggled.visible).toBe(false);
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{o as BasemapSwitcher,l as ColumnPicker,s as MapLegend,c as ReferenceRule,u as __namedExportsOrder,a as default};