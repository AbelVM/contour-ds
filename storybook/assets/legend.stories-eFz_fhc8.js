import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-DjEZTL1z.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a=JSON.stringify([{key:`parks`,label:`Parks`,color:`#2f8f83`,shape:`circle`},{key:`roads`,label:`Roads`,color:`#d97757`,shape:`line`},{key:`water`,label:`Water`,color:`#61758a`,shape:`square`}]),o={title:`Contour/Data/Legend`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},items:{control:`text`},selectable:{control:`boolean`},caption:{control:`text`},continuous:{control:`boolean`},ends:{control:`text`},ramp:{control:`text`},classification:{control:`text`}}},s={args:{title:`Map layers`,items:a,selectable:!0,caption:`Toggle visible map layers`},render:(e={})=>{let t=document.createElement(`contour-legend`);return t.setAttribute(`title`,e.title||`Map layers`),t.setAttribute(`items`,e.items||a),e.selectable&&t.setAttribute(`selectable`,``),e.caption&&t.setAttribute(`caption`,e.caption),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-legend`);await i(t).toHaveClass(/c-legend/);let n=t.querySelectorAll(`.c-legend__item`);await i(n.length).toBe(3),await i(n[0]).toHaveAttribute(`aria-selected`,`true`),n[0].click(),await i(n[0]).toHaveAttribute(`aria-selected`,`false`)}},c={args:{title:`Population density`,continuous:!0,ends:JSON.stringify([`Low`,`High`]),ramp:`linear-gradient(90deg, #dcefe9, #2f8f83)`,classification:`Quantile`},render:(e={})=>{let t=document.createElement(`contour-legend`);return t.setAttribute(`title`,e.title||`Population density`),e.continuous&&t.setAttribute(`continuous`,``),t.setAttribute(`ends`,e.ends||JSON.stringify([`Low`,`High`])),t.setAttribute(`ramp`,e.ramp||`linear-gradient(90deg, #dcefe9, #2f8f83)`),t.setAttribute(`classification`,e.classification||`Quantile`),t},play:async({canvasElement:e})=>{await i(e.querySelector(`.c-legend__ramp`)).toBeTruthy(),await i(e.querySelector(`.c-legend__classification`)).toHaveTextContent(`Quantile`)}},l=[`Selectable`,`Continuous`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { title: "Map layers", items: ITEMS, selectable: true, caption: "Toggle visible map layers" },
  render: (args = {}) => {
    const legend = document.createElement("contour-legend");
    legend.setAttribute("title", args.title || "Map layers");
    legend.setAttribute("items", args.items || ITEMS);
    if (args.selectable) legend.setAttribute("selectable", "");
    if (args.caption) legend.setAttribute("caption", args.caption);
    return legend;
  },
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector("contour-legend");
    await expect(legend).toHaveClass(/c-legend/);
    const items = legend.querySelectorAll(".c-legend__item");
    await expect(items.length).toBe(3);
    await expect(items[0]).toHaveAttribute("aria-selected", "true");
    items[0].click();
    await expect(items[0]).toHaveAttribute("aria-selected", "false");
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { title: "Population density", continuous: true, ends: JSON.stringify(["Low", "High"]), ramp: "linear-gradient(90deg, #dcefe9, #2f8f83)", classification: "Quantile" },
  render: (args = {}) => {
    const legend = document.createElement("contour-legend");
    legend.setAttribute("title", args.title || "Population density");
    if (args.continuous) legend.setAttribute("continuous", "");
    legend.setAttribute("ends", args.ends || JSON.stringify(["Low", "High"]));
    legend.setAttribute("ramp", args.ramp || "linear-gradient(90deg, #dcefe9, #2f8f83)");
    legend.setAttribute("classification", args.classification || "Quantile");
    return legend;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(".c-legend__ramp")).toBeTruthy();
    await expect(canvasElement.querySelector(".c-legend__classification")).toHaveTextContent("Quantile");
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as Continuous,s as Selectable,l as __namedExportsOrder,o as default};