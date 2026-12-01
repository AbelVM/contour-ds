import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-Bd92JIxA.js";import{t as n}from"./ui-feedback-Brof7_P1.js";import{n as r,r as i,t as a}from"./ui-data-CHivzivS.js";import{t as o}from"./ui-inputs-BWxLK84_.js";var s,c,l,u,d;function f(){return(f=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Navigation/ContextMenu`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},l={render:(e={})=>{let t=document.createElement(`contour-context-menu`);e.items&&t.setAttribute(`items`,e.items);let n=document.createElement(`button`);n.textContent=`Copy`,t.appendChild(n);let r=document.createElement(`button`);return r.textContent=`Paste`,t.appendChild(r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-context-menu`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-context-menu/),await s(e.textContent).toContain(`Copy`),await s(e.textContent).toContain(`Paste`)}},u={render:(e={})=>{let t=document.createElement(`contour-context-menu`);e.items&&t.setAttribute(`items`,e.items);let n=document.createElement(`button`);return n.textContent=`Delete`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-context-menu`);await s(t).toBeTruthy(),await s(e.textContent).toContain(`Delete`)}},d=[`Default`,`WithIcons`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-context-menu");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-context-menu/);
    await expect(canvasElement.textContent).toContain("Copy");
    await expect(canvasElement.textContent).toContain("Paste");
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: (args = {}) => {
    const c = document.createElement("contour-context-menu");
    if (args.items) c.setAttribute("items", args.items);
    const item = document.createElement("button");
    item.textContent = "Delete";
    c.appendChild(item);
    return c;
  },
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-context-menu");
    await expect(c).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Delete");
  }
}`,...u.parameters?.docs?.source}}}})))()}f();export{l as Default,u as WithIcons,d as __namedExportsOrder,c as default};