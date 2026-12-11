import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-Bucz6YsQ.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-K02wjjKd.js";var l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Navigation/ContextMenu`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},d={render:(e={})=>{let t=document.createElement(`contour-context-menu`);e.items&&t.setAttribute(`items`,e.items);let n=document.createElement(`button`);n.textContent=`Copy`,t.appendChild(n);let r=document.createElement(`button`);return r.textContent=`Paste`,t.appendChild(r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-context-menu`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-context-menu/),await l(e.textContent).toContain(`Copy`),await l(e.textContent).toContain(`Paste`)}},f={render:(e={})=>{let t=document.createElement(`contour-context-menu`);e.items&&t.setAttribute(`items`,e.items);let n=document.createElement(`button`);return n.textContent=`Delete`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-context-menu`);await l(t).toBeTruthy(),await l(e.textContent).toContain(`Delete`)}},p=[`Default`,`WithIcons`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const c = document.createElement("contour-context-menu");
    if (args.items) c.setAttribute("items", args.items);
    const item = document.createElement("button");
    item.textContent = "Copy";
    c.appendChild(item);
    const item2 = document.createElement("button");
    item2.textContent = "Paste";
    c.appendChild(item2);
    return c;
  },
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-context-menu");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-context-menu/);
    await expect(canvasElement.textContent).toContain("Copy");
    await expect(canvasElement.textContent).toContain("Paste");
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const c = document.createElement("contour-context-menu");
    if (args.items) c.setAttribute("items", args.items);
    const item = document.createElement("button");
    item.textContent = "Delete";
    c.appendChild(item);
    return c;
  },
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-context-menu");
    await expect(c).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Delete");
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{d as Default,f as WithIcons,p as __namedExportsOrder,u as default};