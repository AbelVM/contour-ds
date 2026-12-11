import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{i as r,r as i}from"./metadata-CySFA7BH.js";import{t as a}from"./ui-atoms-Bucz6YsQ.js";import{t as o}from"./ui-feedback-CNrblm3G.js";import{t as s}from"./ui-menus-CwdCEkow.js";import{t as c}from"./ui-overlays-BHYOKQI7.js";import{t as l}from"./ui-inputs-B0f2AETk.js";import{t as u}from"./ui-data-K02wjjKd.js";var d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{n(),a(),o(),s(),c(),l(),u(),i(),t(),{expect:d,userEvent:f}=__STORYBOOK_MODULE_TEST__,p={title:`Contour/UI/Chip`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:r(`c-chip`),key:{control:`text`},value:{control:`text`}}},m=(e={})=>{let t=document.createElement(`contour-chip`);return e.variant&&t.setAttribute(`variant`,e.variant),e.key&&t.setAttribute(`key`,e.key),e.value&&t.setAttribute(`value`,e.value),!e.key&&!e.value&&(t.textContent=`Filter`),t},h={args:{label:`Filter`},render:e=>{let t=m(e);return e.label&&!e.key&&!e.value&&(t.textContent=e.label),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chip`);await d(t).toBeTruthy(),await d(t).toHaveClass(/c-chip/),await d(e.textContent).toContain(`Filter`)}},g={args:{key:`Status`,value:`Active`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chip`);await d(t).toBeTruthy(),await d(e.textContent).toContain(`Status`),await d(e.textContent).toContain(`Active`)}},_={args:{value:`42`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chip`);await d(t).toBeTruthy(),await d(e.textContent).toContain(`42`)}},v=[`Default`,`WithKey`,`WithValue`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { label: "Filter" },
  render: (args) => {
    const c = render(args);
    if (args.label && !args.key && !args.value) c.textContent = args.label;
    return c;
  },
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-chip");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-chip/);
    await expect(canvasElement.textContent).toContain("Filter");
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: { key: "Status", value: "Active" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-chip");
    await expect(c).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Status");
    await expect(canvasElement.textContent).toContain("Active");
  },
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: { value: "42" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-chip");
    await expect(c).toBeTruthy();
    await expect(canvasElement.textContent).toContain("42");
  },
}`,..._.parameters?.docs?.source}}}})))()}y();export{h as Default,g as WithKey,_ as WithValue,v as __namedExportsOrder,p as default};