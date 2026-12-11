import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-DPT9Kzqz.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-CXI6FJv4.js";import{t as l}from"./map-Bruwtiwj.js";var u,d,f,p,m;function h(){return(h=e((()=>{n(),l(),r(),i(),a(),o(),s(),c(),t(),{expect:u}=__STORYBOOK_MODULE_TEST__,d={title:`Contour/Map/LayerAndStyle`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},items:{control:`text`},layers:{control:`text`}}},f={args:{title:`Map layers`,items:JSON.stringify([{name:`North loop`,visible:!0},{name:`Harbor path`,visible:!1}])},render:(e={})=>{let t=document.createElement(`contour-layer-panel`);return t.setAttribute(`title`,e.title||`Map layers`),t.setAttribute(`items`,e.items||JSON.stringify([{name:`North loop`,visible:!0},{name:`Harbor path`,visible:!1}])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-layer-panel`);await u(t).toBeTruthy(),await u(t).toHaveClass(/c-layer-panel/)}},p={args:{title:`Style layers`,layers:JSON.stringify([{name:`Buildings`,color:`#d97757`,classification:`quantile`,opacity:85},{name:`Routes`,color:`#2f8f83`,classification:`equal`,opacity:100}])},render:(e={})=>{let t=document.createElement(`contour-style-panel`);return t.setAttribute(`title`,e.title||`Style layers`),t.setAttribute(`layers`,e.layers||JSON.stringify([{name:`Buildings`,color:`#d97757`,classification:`quantile`,opacity:85},{name:`Routes`,color:`#2f8f83`,classification:`equal`,opacity:100}])),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-style-panel`);await u(t).toBeTruthy(),await u(t).toHaveClass(/c-style-panel/),await u(t.querySelectorAll(`.c-style-panel__row`).length).toBe(2)}},m=[`LayerPanel`,`StylePanel`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { title: "Map layers", items: JSON.stringify([{ name: "North loop", visible: true }, { name: "Harbor path", visible: false }]) },
  render: (args = {}) => {
    const panel = document.createElement("contour-layer-panel");
    panel.setAttribute("title", args.title || "Map layers");
    panel.setAttribute("items", args.items || JSON.stringify([{ name: "North loop", visible: true }, { name: "Harbor path", visible: false }]));
    return panel;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-layer-panel");
    await expect(panel).toBeTruthy();
    await expect(panel).toHaveClass(/c-layer-panel/);
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { title: "Style layers", layers: JSON.stringify([{ name: "Buildings", color: "#d97757", classification: "quantile", opacity: 85 }, { name: "Routes", color: "#2f8f83", classification: "equal", opacity: 100 }]) },
  render: (args = {}) => {
    const panel = document.createElement("contour-style-panel");
    panel.setAttribute("title", args.title || "Style layers");
    panel.setAttribute("layers", args.layers || JSON.stringify([{ name: "Buildings", color: "#d97757", classification: "quantile", opacity: 85 }, { name: "Routes", color: "#2f8f83", classification: "equal", opacity: 100 }]));
    return panel;
  },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector("contour-style-panel");
    await expect(panel).toBeTruthy();
    await expect(panel).toHaveClass(/c-style-panel/);
    await expect(panel.querySelectorAll(".c-style-panel__row").length).toBe(2);
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{f as LayerPanel,p as StylePanel,m as __namedExportsOrder,d as default};