import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./data-9qC3Yn2L.js";var n,r,i,a,o,s;function c(){return(c=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Data/Comparison`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{before:{control:`text`},after:{control:`text`},value:{control:`text`},divider:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-comparison`);return e.before&&t.setAttribute(`before`,e.before),e.after&&t.setAttribute(`after`,e.after),e.value&&t.setAttribute(`value`,e.value),e.divider&&t.setAttribute(`divider`,e.divider),t},a={args:{before:`Before`,after:`After`,value:`50`,divider:`↔`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-comparison`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-comparison/);let r=t.querySelector(`.c-comparison__label--before`);await n(r).toBeTruthy();let i=t.querySelector(`.c-comparison__label--after`);await n(i).toBeTruthy()}},o={args:{before:`Original`,after:`Changed`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-comparison`);await n(t).toBeTruthy(),t.setAttribute(`before`,`Updated`);let r=t.querySelector(`.c-comparison__label--before`);await n(r.textContent).toBe(`Updated`)}},s=[`Default`,`Reactivity`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    before: "Before",
    after: "After",
    value: "50",
    divider: "↔"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-comparison");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-comparison/);
    const beforeLabel = c.querySelector(".c-comparison__label--before");
    await expect(beforeLabel).toBeTruthy();
    const afterLabel = c.querySelector(".c-comparison__label--after");
    await expect(afterLabel).toBeTruthy();
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    before: "Original",
    after: "Changed"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const c = canvasElement.querySelector("contour-comparison");
    await expect(c).toBeTruthy();
    c.setAttribute("before", "Updated");
    const beforeLabel = c.querySelector(".c-comparison__label--before");
    await expect(beforeLabel.textContent).toBe("Updated");
  }
}`,...o.parameters?.docs?.source}}}})))()}c();export{a as Default,o as Reactivity,s as __namedExportsOrder,r as default};