import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-DPT9Kzqz.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-CXI6FJv4.js";var l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Feedback/Banner`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{message:{control:`text`},variant:{control:`select`,options:[``,`success`,`warning`,`danger`,`info`]}}},d=(e={})=>{let t=document.createElement(`contour-banner`);return e.message&&t.setAttribute(`message`,e.message),e.variant&&t.setAttribute(`variant`,e.variant),t},f={args:{message:`Deploy complete`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-banner/),await l(e.textContent).toContain(`Deploy`)}},p={args:{message:`All systems operational`,variant:`success`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-banner--success/)}},m={args:{message:`Original`,variant:`info`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-banner`);await l(t).toBeTruthy(),t.setAttribute(`variant`,`danger`),await l(t).toHaveClass(/c-banner--danger/),await l(t).not.toHaveClass(/c-banner--info/)}},h=[`Default`,`Success`,`Reactivity`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { message: "Deploy complete" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-banner");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-banner/);
    await expect(canvasElement.textContent).toContain("Deploy");
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { message: "All systems operational", variant: "success" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-banner");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-banner--success/);
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { message: "Original", variant: "info" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-banner");
    await expect(b).toBeTruthy();
    b.setAttribute("variant", "danger");
    await expect(b).toHaveClass(/c-banner--danger/);
    await expect(b).not.toHaveClass(/c-banner--info/);
  },
}`,...m.parameters?.docs?.source}}}})))()}g();export{f as Default,m as Reactivity,p as Success,h as __namedExportsOrder,u as default};