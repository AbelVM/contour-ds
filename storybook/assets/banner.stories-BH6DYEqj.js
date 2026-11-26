import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-DxNyrBFH.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Feedback/Banner`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{message:{control:`text`},variant:{control:`select`,options:[``,`success`,`warning`,`danger`,`info`]}}},i=(e={})=>{let t=document.createElement(`contour-banner`);return e.message&&t.setAttribute(`message`,e.message),e.variant&&t.setAttribute(`variant`,e.variant),t},a={args:{message:`Deploy complete`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-banner/),await n(e.textContent).toContain(`Deploy`)}},o={args:{message:`All systems operational`,variant:`success`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-banner--success/)}},s={args:{message:`Original`,variant:`info`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await n(t).toBeTruthy(),t.setAttribute(`variant`,`danger`),await n(t).toHaveClass(/c-banner--danger/),await n(t).not.toHaveClass(/c-banner--info/)}},c=[`Default`,`Success`,`Reactivity`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    message: "Deploy complete"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-banner");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-banner/);
    await expect(canvasElement.textContent).toContain("Deploy");
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    message: "All systems operational",
    variant: "success"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-banner");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-banner--success/);
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    message: "Original",
    variant: "info"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-banner");
    await expect(b).toBeTruthy();
    b.setAttribute("variant", "danger");
    await expect(b).toHaveClass(/c-banner--danger/);
    await expect(b).not.toHaveClass(/c-banner--info/);
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{a as Default,s as Reactivity,o as Success,c as __namedExportsOrder,r as default};