import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-DhPMBn01.js";var n,r,i,a,o;function s(){return(s=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Navigation/ContextMenu`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{items:{control:`text`}}},i={render:(e={})=>{let t=document.createElement(`contour-context-menu`);e.items&&t.setAttribute(`items`,e.items);let n=document.createElement(`button`);n.textContent=`Copy`,t.appendChild(n);let r=document.createElement(`button`);return r.textContent=`Paste`,t.appendChild(r),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-context-menu`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-context-menu/),await n(e.textContent).toContain(`Copy`),await n(e.textContent).toContain(`Paste`)}},a={render:(e={})=>{let t=document.createElement(`contour-context-menu`);e.items&&t.setAttribute(`items`,e.items);let n=document.createElement(`button`);return n.textContent=`Delete`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-context-menu`);await n(t).toBeTruthy(),await n(e.textContent).toContain(`Delete`)}},o=[`Default`,`WithIcons`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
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
}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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
}`,...a.parameters?.docs?.source}}}})))()}s();export{i as Default,a as WithIcons,o as __namedExportsOrder,r as default};