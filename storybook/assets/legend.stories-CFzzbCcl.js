import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./data-BwtPXPVz.js";var n,r,i,a,o,s;function c(){return(c=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r=JSON.stringify([{key:`parks`,label:`Parks`,color:`#2f8f83`,shape:`circle`},{key:`roads`,label:`Roads`,color:`#d97757`,shape:`line`},{key:`water`,label:`Water`,color:`#61758a`,shape:`square`}]),i={title:`Contour/Data/Legend`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},items:{control:`text`},selectable:{control:`boolean`},caption:{control:`text`},continuous:{control:`boolean`},ends:{control:`text`},ramp:{control:`text`},classification:{control:`text`}}},a={args:{title:`Map layers`,items:r,selectable:!0,caption:`Toggle visible map layers`},render:(e={})=>{let t=document.createElement(`contour-legend`);return t.setAttribute(`title`,e.title||`Map layers`),t.setAttribute(`items`,e.items||r),e.selectable&&t.setAttribute(`selectable`,``),e.caption&&t.setAttribute(`caption`,e.caption),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-legend`);await n(t).toHaveClass(/c-legend/);let r=t.querySelectorAll(`.c-legend__item`);await n(r.length).toBe(3),await n(r[0]).toHaveAttribute(`aria-pressed`,`true`),r[0].click(),await n(r[0]).toHaveAttribute(`aria-pressed`,`false`)}},o={args:{title:`Population density`,continuous:!0,ends:JSON.stringify([`Low`,`High`]),ramp:`linear-gradient(90deg, #dcefe9, #2f8f83)`,classification:`Quantile`},render:(e={})=>{let t=document.createElement(`contour-legend`);return t.setAttribute(`title`,e.title||`Population density`),e.continuous&&t.setAttribute(`continuous`,``),t.setAttribute(`ends`,e.ends||JSON.stringify([`Low`,`High`])),t.setAttribute(`ramp`,e.ramp||`linear-gradient(90deg, #dcefe9, #2f8f83)`),t.setAttribute(`classification`,e.classification||`Quantile`),t},play:async({canvasElement:e})=>{await n(e.querySelector(`.c-legend__ramp`)).toBeTruthy(),await n(e.querySelector(`.c-legend__classification`)).toHaveTextContent(`Quantile`)}},s=[`Selectable`,`Continuous`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Map layers",
    items: ITEMS,
    selectable: true,
    caption: "Toggle visible map layers"
  },
  render: (args = {}) => {
    const legend = document.createElement("contour-legend");
    legend.setAttribute("title", args.title || "Map layers");
    legend.setAttribute("items", args.items || ITEMS);
    if (args.selectable) legend.setAttribute("selectable", "");
    if (args.caption) legend.setAttribute("caption", args.caption);
    return legend;
  },
  play: async ({
    canvasElement
  }) => {
    const legend = canvasElement.querySelector("contour-legend");
    await expect(legend).toHaveClass(/c-legend/);
    const items = legend.querySelectorAll(".c-legend__item");
    await expect(items.length).toBe(3);
    await expect(items[0]).toHaveAttribute("aria-pressed", "true");
    items[0].click();
    await expect(items[0]).toHaveAttribute("aria-pressed", "false");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Population density",
    continuous: true,
    ends: JSON.stringify(["Low", "High"]),
    ramp: "linear-gradient(90deg, #dcefe9, #2f8f83)",
    classification: "Quantile"
  },
  render: (args = {}) => {
    const legend = document.createElement("contour-legend");
    legend.setAttribute("title", args.title || "Population density");
    if (args.continuous) legend.setAttribute("continuous", "");
    legend.setAttribute("ends", args.ends || JSON.stringify(["Low", "High"]));
    legend.setAttribute("ramp", args.ramp || "linear-gradient(90deg, #dcefe9, #2f8f83)");
    legend.setAttribute("classification", args.classification || "Quantile");
    return legend;
  },
  play: async ({
    canvasElement
  }) => {
    await expect(canvasElement.querySelector(".c-legend__ramp")).toBeTruthy();
    await expect(canvasElement.querySelector(".c-legend__classification")).toHaveTextContent("Quantile");
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{o as Continuous,a as Selectable,s as __namedExportsOrder,i as default};