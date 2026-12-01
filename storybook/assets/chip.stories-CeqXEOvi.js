import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{i as t,r as n}from"./metadata-5CdlK_x0.js";import{t as r}from"./ui-atoms-B95J5YYw.js";import{t as i}from"./ui-feedback-DzNO0p0n.js";import{n as a,r as o,t as s}from"./ui-data-CDwiqDZm.js";import{t as c}from"./ui-inputs-BnqgxqUh.js";var l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{r(),i(),o(),a(),c(),s(),n(),{expect:l,userEvent:u}=__STORYBOOK_MODULE_TEST__,d={title:`Contour/UI/Chip`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:t(`c-chip`),key:{control:`text`},value:{control:`text`}}},f=(e={})=>{let t=document.createElement(`contour-chip`);return e.variant&&t.setAttribute(`variant`,e.variant),e.key&&t.setAttribute(`key`,e.key),e.value&&t.setAttribute(`value`,e.value),!e.key&&!e.value&&(t.textContent=`Filter`),t},p={args:{label:`Filter`},render:e=>{let t=f(e);return e.label&&!e.key&&!e.value&&(t.textContent=e.label),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chip`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-chip/),await l(e.textContent).toContain(`Filter`)}},m={args:{key:`Status`,value:`Active`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chip`);await l(t).toBeTruthy(),await l(e.textContent).toContain(`Status`),await l(e.textContent).toContain(`Active`)}},h={args:{value:`42`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chip`);await l(t).toBeTruthy(),await l(e.textContent).toContain(`42`)}},g=[`Default`,`WithKey`,`WithValue`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Filter"
  },
  render: args => {
    const c = render(args);
    if (args.label && !args.key && !args.value) c.textContent = args.label;
    return c;
  },
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-chip");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-chip/);
    await expect(canvasElement.textContent).toContain("Filter");
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    key: "Status",
    value: "Active"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-chip");
    await expect(c).toBeTruthy();
    await expect(canvasElement.textContent).toContain("Status");
    await expect(canvasElement.textContent).toContain("Active");
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    value: "42"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-chip");
    await expect(c).toBeTruthy();
    await expect(canvasElement.textContent).toContain("42");
  }
}`,...h.parameters?.docs?.source}}}})))()}_();export{p as Default,m as WithKey,h as WithValue,g as __namedExportsOrder,d as default};