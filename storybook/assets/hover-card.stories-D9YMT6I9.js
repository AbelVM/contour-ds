import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-Ou2NbJbB.js";var n,r,i,a,o,s;function c(){return(c=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Overlays/HoverCard`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{title:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-hover-card`);e.title&&t.setAttribute(`title`,e.title);let n=document.createElement(`button`);n.textContent=`Hover`,t.appendChild(n);let r=document.createElement(`div`);return r.textContent=`Card content`,t.appendChild(r),t},a={args:{},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-hover-card`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-hover-card/),await n(e.textContent).toContain(`Hover`),await n(e.textContent).toContain(`Card content`)}},o={args:{title:`Preview`},render:(e={})=>{let t=document.createElement(`contour-hover-card`);t.setAttribute(`title`,e.title||`Preview`);let n=document.createElement(`a`);return n.textContent=`Link`,n.href=`#`,t.appendChild(n),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-hover-card`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-hover-card/),await n(e.textContent).toContain(`Link`)}},s=[`Default`,`WithTitle`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {},
  render: renderDefault,
  play: async ({
    canvasElement
  }) => {
    const h = canvasElement.querySelector("contour-hover-card");
    await expect(h).toBeTruthy();
    await expect(h).toHaveClass(/c-hover-card/);
    await expect(canvasElement.textContent).toContain("Hover");
    await expect(canvasElement.textContent).toContain("Card content");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Preview"
  },
  render: (args = {}) => {
    const h = document.createElement("contour-hover-card");
    h.setAttribute("title", args.title || "Preview");
    const trigger = document.createElement("a");
    trigger.textContent = "Link";
    trigger.href = "#";
    h.appendChild(trigger);
    return h;
  },
  play: async ({
    canvasElement
  }) => {
    const h = canvasElement.querySelector("contour-hover-card");
    await expect(h).toBeTruthy();
    await expect(h).toHaveClass(/c-hover-card/);
    await expect(canvasElement.textContent).toContain("Link");
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{a as Default,o as WithTitle,s as __namedExportsOrder,r as default};