import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{i as r,r as i}from"./metadata-CVSYMmxm.js";import{t as a}from"./ui-atoms-B3e26goE.js";import{t as o}from"./ui-feedback-D1_W7SM-.js";import{n as s,r as c,t as l}from"./ui-data-BuAoW3VV.js";import{t as u}from"./ui-inputs-cmT5GzQR.js";var d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),a(),o(),c(),s(),u(),l(),i(),t(),{expect:d}=__STORYBOOK_MODULE_TEST__,f={title:`Contour/UI/Badge`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:r(`c-badge`),label:{control:`text`},size:{control:`text`},removable:{control:`boolean`}}},p=(e={})=>{let t=document.createElement(`contour-badge`);return e.variant&&t.setAttribute(`variant`,e.variant),e.size&&t.setAttribute(`size`,e.size),e.removable&&t.setAttribute(`removable`,``),t.textContent=e.label?e.label:`New`,t},m={args:{label:`New`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await d(t).toBeTruthy(),await d(t).toHaveClass(/c-badge/),await d(e.textContent).toContain(`New`)}},h={args:{variant:`primary`,label:`3`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await d(t).toBeTruthy(),await d(t).toHaveClass(/c-badge/),await d(e.textContent).toContain(`3`)}},g={args:{removable:!0,label:`Tag`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await d(t).toBeTruthy(),await d(t).toHaveClass(/c-badge/),await d(t).toHaveAttribute(`removable`,``);let n=t.querySelector(`.c-badge__remove`);await d(n).toBeTruthy()}},_=[`Default`,`Count`,`Removable`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { label: "New" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(canvasElement.textContent).toContain("New");
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { variant: "primary", label: "3" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(canvasElement.textContent).toContain("3");
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: { removable: true, label: "Tag" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-badge");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-badge/);
    await expect(b).toHaveAttribute("removable", "");
    const remove = b.querySelector(".c-badge__remove");
    await expect(remove).toBeTruthy();
  },
}`,...g.parameters?.docs?.source}}}})))()}v();export{h as Count,m as Default,g as Removable,_ as __namedExportsOrder,f as default};