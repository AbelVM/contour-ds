import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,r as n}from"./metadata-DDWepD8E.js";import{t as r}from"./ui-DxNyrBFH.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{r(),n(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/UI/Badge`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:t(`c-badge`),label:{control:`text`},size:{control:`text`},removable:{control:`boolean`}}},o=(e={})=>{let t=document.createElement(`contour-badge`);return e.variant&&t.setAttribute(`variant`,e.variant),e.size&&t.setAttribute(`size`,e.size),e.removable&&t.setAttribute(`removable`,``),t.textContent=e.label?e.label:`New`,t},s={args:{label:`New`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-badge/),await i(e.textContent).toContain(`New`)}},c={args:{variant:`primary`,label:`3`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-badge/),await i(e.textContent).toContain(`3`)}},l={args:{removable:!0,label:`Tag`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-badge/),await i(t).toHaveAttribute(`removable`,``);let n=t.querySelector(`.c-badge__remove`);await i(n).toBeTruthy()}},u=[`Default`,`Count`,`Removable`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: "New"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(canvasElement.textContent).toContain("New");
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "primary",
    label: "3"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(canvasElement.textContent).toContain("3");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    removable: true,
    label: "Tag"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(b).toHaveAttribute("removable", "");
    const remove = b.querySelector(".c-badge__remove");
    await expect(remove).toBeTruthy();
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{c as Count,s as Default,l as Removable,u as __namedExportsOrder,a as default};