import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-DPT9Kzqz.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-CXI6FJv4.js";var l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Map/MapPopup`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},content:{control:`text`},"cluster-count":{control:`text`},"cluster-items":{control:`text`}}},d=JSON.stringify([`A`,`B`,`C`]),f=(e={})=>{let t=document.createElement(`contour-map-popup`);return t.setAttribute(`title`,e.title||`Route info`),t.setAttribute(`content`,e.content||`12 min`),t},p={args:{title:`Route info`,body:`12 min`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-popup`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-map-popup/),await l(e.textContent).toContain(`Route info`)}},m={args:{title:`Cluster`,"cluster-count":`3`,"cluster-items":d},render:(e={})=>{let t=document.createElement(`contour-map-popup`);return t.setAttribute(`title`,e.title||`Cluster`),t.setAttribute(`cluster-count`,e[`cluster-count`]||`3`),t.setAttribute(`cluster-items`,e[`cluster-items`]||d),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-popup`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-map-popup/);let n=t.querySelector(`.c-map-popup__cluster`);await l(n).toBeTruthy()}},h={args:{title:`Stop`,body:`Bus 42`},render:(e={})=>{let t=document.createElement(`contour-map-popup`);t.setAttribute(`title`,e.title||`Stop`),t.setAttribute(`content`,e.content||`Bus 42`);let n=document.createElement(`button`);return n.textContent=`Navigate`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-popup`);await l(t).toBeTruthy(),await l(e.textContent).toContain(`Navigate`)}},g=[`Default`,`ClusterToggle`,`WithActions`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { title: "Route info", body: "12 min" },
  render: renderDefault,
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-map-popup");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-map-popup/);
    await expect(canvasElement.textContent).toContain("Route info");
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { title: "Cluster", "cluster-count": "3", "cluster-items": ITEMS },
  render: (args = {}) => {
    const p = document.createElement("contour-map-popup");
    p.setAttribute("title", args.title || "Cluster");
    p.setAttribute("cluster-count", args["cluster-count"] || "3");
    p.setAttribute("cluster-items", args["cluster-items"] || ITEMS);
    return p;
  },
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-map-popup");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-map-popup/);
    const badge = p.querySelector(".c-map-popup__cluster");
    await expect(badge).toBeTruthy();
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { title: "Stop", body: "Bus 42" },
  render: (args = {}) => {
    const p = document.createElement("contour-map-popup");
    p.setAttribute("title", args.title || "Stop");
    p.setAttribute("content", args.content || "Bus 42");
    const btn = document.createElement("button");
    btn.textContent = "Navigate";
    p.appendChild(btn);
    return p;
  },
  play: async ({ canvasElement }) => {
    const p = canvasElement.querySelector("contour-map-popup");
    await expect(p).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Navigate");
  },
}`,...h.parameters?.docs?.source}}}})))()}_();export{m as ClusterToggle,p as Default,h as WithActions,g as __namedExportsOrder,u as default};