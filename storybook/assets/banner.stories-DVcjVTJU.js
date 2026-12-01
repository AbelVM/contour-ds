import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-Bd92JIxA.js";import{t as n}from"./ui-feedback-Brof7_P1.js";import{n as r,r as i,t as a}from"./ui-data-Bx3pa2kq.js";import{t as o}from"./ui-inputs-BWxLK84_.js";var s,c,l,u,d,f,p;function m(){return(m=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Feedback/Banner`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{message:{control:`text`},variant:{control:`select`,options:[``,`success`,`warning`,`danger`,`info`]}}},l=(e={})=>{let t=document.createElement(`contour-banner`);return e.message&&t.setAttribute(`message`,e.message),e.variant&&t.setAttribute(`variant`,e.variant),t},u={args:{message:`Deploy complete`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-banner/),await s(e.textContent).toContain(`Deploy`)}},d={args:{message:`All systems operational`,variant:`success`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-banner--success/)}},f={args:{message:`Original`,variant:`info`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await s(t).toBeTruthy(),t.setAttribute(`variant`,`danger`),await s(t).toHaveClass(/c-banner--danger/),await s(t).not.toHaveClass(/c-banner--info/)}},p=[`Default`,`Success`,`Reactivity`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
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
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...f.parameters?.docs?.source}}}})))()}m();export{u as Default,f as Reactivity,d as Success,p as __namedExportsOrder,c as default};