import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-Bd92JIxA.js";import{t as n}from"./ui-feedback-Brof7_P1.js";import{n as r,r as i,t as a}from"./ui-data-NzAXSD0s.js";import{t as o}from"./ui-inputs-BWxLK84_.js";import{t as s}from"./map-ibB5IZZM.js";var c,l,u,d,f;function p(){return(p=e((()=>{s(),t(),n(),i(),r(),o(),a(),{expect:c}=__STORYBOOK_MODULE_TEST__,l={title:`Contour/Map/LayerAndStyle`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},items:{control:`text`},layers:{control:`text`}}},u={args:{title:`Map layers`,items:JSON.stringify([{name:`North loop`,visible:!0},{name:`Harbor path`,visible:!1}])},render:(e={})=>{let t=document.createElement(`contour-layer-panel`);return t.setAttribute(`title`,e.title||`Map layers`),t.setAttribute(`items`,e.items||JSON.stringify([{name:`North loop`,visible:!0},{name:`Harbor path`,visible:!1}])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-panel`);await c(t).toBeTruthy(),await c(t).toHaveClass(/c-layer-panel/)}},d={args:{title:`Style layers`,layers:JSON.stringify([{name:`Buildings`,color:`#d97757`,classification:`quantile`,opacity:85},{name:`Routes`,color:`#2f8f83`,classification:`equal`,opacity:100}])},render:(e={})=>{let t=document.createElement(`contour-style-panel`);return t.setAttribute(`title`,e.title||`Style layers`),t.setAttribute(`layers`,e.layers||JSON.stringify([{name:`Buildings`,color:`#d97757`,classification:`quantile`,opacity:85},{name:`Routes`,color:`#2f8f83`,classification:`equal`,opacity:100}])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-style-panel`);await c(t).toBeTruthy(),await c(t).toHaveClass(/c-style-panel/),await c(t.querySelectorAll(`.c-style-panel__row`).length).toBe(2)}},f=[`LayerPanel`,`StylePanel`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}}})))()}p();export{u as LayerPanel,d as StylePanel,f as __namedExportsOrder,l as default};