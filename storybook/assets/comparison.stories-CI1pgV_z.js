import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-B-XwHZzT.js";var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/Comparison`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{before:{control:`text`},after:{control:`text`},value:{control:`text`},divider:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-comparison`);return e.before&&t.setAttribute(`before`,e.before),e.after&&t.setAttribute(`after`,e.after),e.value&&t.setAttribute(`value`,e.value),e.divider&&t.setAttribute(`divider`,e.divider),t},s={args:{before:`Before`,after:`After`,value:`50`,divider:`↔`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-comparison`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-comparison/);let n=t.querySelector(`.c-comparison__label--before`);await i(n).toBeTruthy();let r=t.querySelector(`.c-comparison__label--after`);await i(r).toBeTruthy()}},c={args:{before:`Original`,after:`Changed`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-comparison`);await i(t).toBeTruthy(),t.setAttribute(`before`,`Updated`);let n=t.querySelector(`.c-comparison__label--before`);await i(n.textContent).toBe(`Updated`)}},l=[`Default`,`Reactivity`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { before: "Before", after: "After", value: "50", divider: "↔" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-comparison");
    await expect(c).toBeTruthy();
    await expect(c).toHaveClass(/c-comparison/);
    const beforeLabel = c.querySelector(".c-comparison__label--before");
    await expect(beforeLabel).toBeTruthy();
    const afterLabel = c.querySelector(".c-comparison__label--after");
    await expect(afterLabel).toBeTruthy();
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { before: "Original", after: "Changed" },
  render,
  play: async ({ canvasElement }) => {
    const c = canvasElement.querySelector("contour-comparison");
    await expect(c).toBeTruthy();
    c.setAttribute("before", "Updated");
    const beforeLabel = c.querySelector(".c-comparison__label--before");
    await expect(beforeLabel.textContent).toBe("Updated");
  },
}`,...c.parameters?.docs?.source}}}})))()}u();export{s as Default,c as Reactivity,l as __namedExportsOrder,a as default};