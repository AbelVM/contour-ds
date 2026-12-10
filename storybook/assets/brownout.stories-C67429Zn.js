import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./data-ByDo0Jl0.js";var i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),r(),t(),{expect:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Data/Brownout`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{level:{control:`select`,options:[`0`,`1`,`2`,`3`]}}},o=(e={})=>{let t=document.createElement(`contour-brownout`);return e.level&&t.setAttribute(`level`,e.level),t},s={args:{level:`0`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-brownout`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-brownout/);let n=t.querySelector(`.c-brownout__decorative`);await i(n).toBeTruthy();let r=t.querySelector(`.c-brownout__label`);await i(r).toBeTruthy()}},c={args:{level:`3`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-brownout`);await i(t).toBeTruthy(),await i(t).toHaveAttribute(`data-level`,`3`);let n=t.querySelector(`.c-brownout__label`);await i(n.textContent).toContain(`3`)}},l={args:{level:`0`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-brownout`);await i(t).toBeTruthy(),t.setAttribute(`level`,`2`),await i(t).toHaveAttribute(`data-level`,`2`)}},u=[`Default`,`Level3`,`Reactivity`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: { level: "0" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-brownout");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-brownout/);
    const deco = b.querySelector(".c-brownout__decorative");
    await expect(deco).toBeTruthy();
    const label = b.querySelector(".c-brownout__label");
    await expect(label).toBeTruthy();
  },
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { level: "3" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-brownout");
    await expect(b).toBeTruthy();
    await expect(b).toHaveAttribute("data-level", "3");
    const label = b.querySelector(".c-brownout__label");
    await expect(label.textContent).toContain("3");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { level: "0" },
  render,
  play: async ({ canvasElement }) => {
    const b = canvasElement.querySelector("contour-brownout");
    await expect(b).toBeTruthy();
    b.setAttribute("level", "2");
    await expect(b).toHaveAttribute("data-level", "2");
  },
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,c as Level3,l as Reactivity,u as __namedExportsOrder,a as default};