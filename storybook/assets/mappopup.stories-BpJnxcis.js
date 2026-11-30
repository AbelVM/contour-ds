import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-CY5cCqkV.js";import{t as n}from"./ui-feedback-DoE_i3MJ.js";import{n as r,r as i,t as a}from"./ui-data-gPoMjem_.js";import{t as o}from"./ui-inputs-TvaFRkTN.js";var s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Map/MapPopup`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},content:{control:`text`},"cluster-count":{control:`text`},"cluster-items":{control:`text`}}},l=JSON.stringify([`A`,`B`,`C`]),u=(e={})=>{let t=document.createElement(`contour-map-popup`);return t.setAttribute(`title`,e.title||`Route info`),t.setAttribute(`content`,e.content||`12 min`),t},d={args:{title:`Route info`,body:`12 min`},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-popup`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-map-popup/),await s(e.textContent).toContain(`Route info`)}},f={args:{title:`Cluster`,"cluster-count":`3`,"cluster-items":l},render:(e={})=>{let t=document.createElement(`contour-map-popup`);return t.setAttribute(`title`,e.title||`Cluster`),t.setAttribute(`cluster-count`,e[`cluster-count`]||`3`),t.setAttribute(`cluster-items`,e[`cluster-items`]||l),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-popup`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-map-popup/);let n=t.querySelector(`.c-map-popup__cluster`);await s(n).toBeTruthy()}},p={args:{title:`Stop`,body:`Bus 42`},render:(e={})=>{let t=document.createElement(`contour-map-popup`);t.setAttribute(`title`,e.title||`Stop`),t.setAttribute(`content`,e.content||`Bus 42`);let n=document.createElement(`button`);return n.textContent=`Navigate`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-popup`);await s(t).toBeTruthy(),await s(e.textContent).toContain(`Navigate`)}},m=[`Default`,`ClusterToggle`,`WithActions`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Route info",
    body: "12 min"
  },
  render: renderDefault,
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-map-popup");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-map-popup/);
    await expect(canvasElement.textContent).toContain("Route info");
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Cluster",
    "cluster-count": "3",
    "cluster-items": ITEMS
  },
  render: (args = {}) => {
    const p = document.createElement("contour-map-popup");
    p.setAttribute("title", args.title || "Cluster");
    p.setAttribute("cluster-count", args["cluster-count"] || "3");
    p.setAttribute("cluster-items", args["cluster-items"] || ITEMS);
    return p;
  },
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-map-popup");
    await expect(p).toBeTruthy();
    await expect(p).toHaveClass(/c-map-popup/);
    const badge = p.querySelector(".c-map-popup__cluster");
    await expect(badge).toBeTruthy();
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Stop",
    body: "Bus 42"
  },
  render: (args = {}) => {
    const p = document.createElement("contour-map-popup");
    p.setAttribute("title", args.title || "Stop");
    p.setAttribute("content", args.content || "Bus 42");
    const btn = document.createElement("button");
    btn.textContent = "Navigate";
    p.appendChild(btn);
    return p;
  },
  play: async ({
    canvasElement
  }) => {
    const p = canvasElement.querySelector("contour-map-popup");
    await expect(p).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Navigate");
  }
}`,...p.parameters?.docs?.source}}}})))()}h();export{f as ClusterToggle,d as Default,p as WithActions,m as __namedExportsOrder,c as default};