import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-ChG0DARx.js";import{t as n}from"./map-Bs9J96nK.js";var r,i,a,o,s;function c(){return(c=e((()=>{n(),t(),{expect:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Map/LayerAndStyle`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},items:{control:`text`},layers:{control:`text`}}},a={args:{title:`Map layers`,items:JSON.stringify([{name:`North loop`,visible:!0},{name:`Harbor path`,visible:!1}])},render:(e={})=>{let t=document.createElement(`contour-layer-panel`);return t.setAttribute(`title`,e.title||`Map layers`),t.setAttribute(`items`,e.items||JSON.stringify([{name:`North loop`,visible:!0},{name:`Harbor path`,visible:!1}])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-panel`);await r(t).toBeTruthy(),await r(t).toHaveClass(/c-layer-panel/)}},o={args:{title:`Style layers`,layers:JSON.stringify([{name:`Buildings`,color:`#d97757`,classification:`quantile`,opacity:85},{name:`Routes`,color:`#2f8f83`,classification:`equal`,opacity:100}])},render:(e={})=>{let t=document.createElement(`contour-style-panel`);return t.setAttribute(`title`,e.title||`Style layers`),t.setAttribute(`layers`,e.layers||JSON.stringify([{name:`Buildings`,color:`#d97757`,classification:`quantile`,opacity:85},{name:`Routes`,color:`#2f8f83`,classification:`equal`,opacity:100}])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-style-panel`);await r(t).toBeTruthy(),await r(t).toHaveClass(/c-style-panel/),await r(t.querySelectorAll(`.c-style-panel__row`).length).toBe(2)}},s=[`LayerPanel`,`StylePanel`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Map layers",
    items: JSON.stringify([{
      name: "North loop",
      visible: true
    }, {
      name: "Harbor path",
      visible: false
    }])
  },
  render: (args = {}) => {
    const panel = document.createElement("contour-layer-panel");
    panel.setAttribute("title", args.title || "Map layers");
    panel.setAttribute("items", args.items || JSON.stringify([{
      name: "North loop",
      visible: true
    }, {
      name: "Harbor path",
      visible: false
    }]));
    return panel;
  },
  play: async ({
    canvasElement
  }) => {
    const panel = canvasElement.querySelector("contour-layer-panel");
    await expect(panel).toBeTruthy();
    await expect(panel).toHaveClass(/c-layer-panel/);
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Style layers",
    layers: JSON.stringify([{
      name: "Buildings",
      color: "#d97757",
      classification: "quantile",
      opacity: 85
    }, {
      name: "Routes",
      color: "#2f8f83",
      classification: "equal",
      opacity: 100
    }])
  },
  render: (args = {}) => {
    const panel = document.createElement("contour-style-panel");
    panel.setAttribute("title", args.title || "Style layers");
    panel.setAttribute("layers", args.layers || JSON.stringify([{
      name: "Buildings",
      color: "#d97757",
      classification: "quantile",
      opacity: 85
    }, {
      name: "Routes",
      color: "#2f8f83",
      classification: "equal",
      opacity: 100
    }]));
    return panel;
  },
  play: async ({
    canvasElement
  }) => {
    const panel = canvasElement.querySelector("contour-style-panel");
    await expect(panel).toBeTruthy();
    await expect(panel).toHaveClass(/c-style-panel/);
    await expect(panel.querySelectorAll(".c-style-panel__row").length).toBe(2);
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{a as LayerPanel,o as StylePanel,s as __namedExportsOrder,i as default};