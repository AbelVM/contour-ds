import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,r as n}from"./metadata-DRc2lRW_.js";import{t as r}from"./ui-DhPMBn01.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{r(),n(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/UI/Chip`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:t(`c-chip`),key:{control:`text`},value:{control:`text`}}},s=(e={})=>{let t=document.createElement(`contour-chip`);return e.variant&&t.setAttribute(`variant`,e.variant),e.key&&t.setAttribute(`key`,e.key),e.value&&t.setAttribute(`value`,e.value),!e.key&&!e.value&&(t.textContent=`Filter`),t},c={args:{label:`Filter`},render:e=>{let t=s(e);return e.label&&!e.key&&!e.value&&(t.textContent=e.label),t},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chip`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-chip/),await i(e.textContent).toContain(`Filter`)}},l={args:{key:`Status`,value:`Active`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chip`);await i(t).toBeTruthy(),await i(e.textContent).toContain(`Status`),await i(e.textContent).toContain(`Active`)}},u={args:{value:`42`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-chip`);await i(t).toBeTruthy(),await i(e.textContent).toContain(`42`)}},d=[`Default`,`WithKey`,`WithValue`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
}`,...u.parameters?.docs?.source}}}})))()}f();export{c as Default,l as WithKey,u as WithValue,d as __namedExportsOrder,o as default};