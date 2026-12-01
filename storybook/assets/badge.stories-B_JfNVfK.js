import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{i as t,r as n}from"./metadata-BM9vSRvJ.js";import{t as r}from"./ui-atoms-Bd92JIxA.js";import{t as i}from"./ui-feedback-Brof7_P1.js";import{n as a,r as o,t as s}from"./ui-data-CHivzivS.js";import{t as c}from"./ui-inputs-BWxLK84_.js";var l,u,d,f,p,m,h;function g(){return(g=e((()=>{r(),i(),o(),a(),c(),s(),n(),{expect:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/UI/Badge`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:t(`c-badge`),label:{control:`text`},size:{control:`text`},removable:{control:`boolean`}}},d=(e={})=>{let t=document.createElement(`contour-badge`);return e.variant&&t.setAttribute(`variant`,e.variant),e.size&&t.setAttribute(`size`,e.size),e.removable&&t.setAttribute(`removable`,``),t.textContent=e.label?e.label:`New`,t},f={args:{label:`New`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-badge/),await l(e.textContent).toContain(`New`)}},p={args:{variant:`primary`,label:`3`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-badge/),await l(e.textContent).toContain(`3`)}},m={args:{removable:!0,label:`Tag`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-badge`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-badge/),await l(t).toHaveAttribute(`removable`,``);let n=t.querySelector(`.c-badge__remove`);await l(n).toBeTruthy()}},h=[`Default`,`Count`,`Removable`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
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
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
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
}`,...m.parameters?.docs?.source}}}})))()}g();export{p as Count,f as Default,m as Removable,h as __namedExportsOrder,u as default};