import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-ByVY1ZfW.js";var n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Map/MapPopup`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`},content:{control:`text`},"cluster-count":{control:`text`},"cluster-items":{control:`text`}}},i=JSON.stringify([`A`,`B`,`C`]),a=(e={})=>{let t=document.createElement(`contour-map-popup`);return t.setAttribute(`title`,e.title||`Route info`),t.setAttribute(`content`,e.content||`12 min`),t},o={args:{title:`Route info`,body:`12 min`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-popup`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-map-popup/),await n(e.textContent).toContain(`Route info`)}},s={args:{title:`Cluster`,"cluster-count":`3`,"cluster-items":i},render:(e={})=>{let t=document.createElement(`contour-map-popup`);return t.setAttribute(`title`,e.title||`Cluster`),t.setAttribute(`cluster-count`,e[`cluster-count`]||`3`),t.setAttribute(`cluster-items`,e[`cluster-items`]||i),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-popup`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-map-popup/);let r=t.querySelector(`.c-map-popup__cluster`);await n(r).toBeTruthy()}},c={args:{title:`Stop`,body:`Bus 42`},render:(e={})=>{let t=document.createElement(`contour-map-popup`);t.setAttribute(`title`,e.title||`Stop`),t.setAttribute(`content`,e.content||`Bus 42`);let n=document.createElement(`button`);return n.textContent=`Navigate`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-map-popup`);await n(t).toBeTruthy(),await n(e.textContent).toContain(`Navigate`)}},l=[`Default`,`ClusterToggle`,`WithActions`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}}})))()}u();export{s as ClusterToggle,o as Default,c as WithActions,l as __namedExportsOrder,r as default};