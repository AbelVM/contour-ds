import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./data-Bxc81UP3.js";var n,r,i,a,o,s,c;function l(){return(l=e((()=>{t(),{expect:n}=__STORYBOOK_MODULE_TEST__,r={title:`Contour/Data/Brownout`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{level:{control:`select`,options:[`0`,`1`,`2`,`3`]}}},i=(e={})=>{let t=document.createElement(`contour-brownout`);return e.level&&t.setAttribute(`level`,e.level),t},a={args:{level:`0`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-brownout`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-brownout/);let r=t.querySelector(`.c-brownout__decorative`);await n(r).toBeTruthy();let i=t.querySelector(`.c-brownout__label`);await n(i).toBeTruthy()}},o={args:{level:`3`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-brownout`);await n(t).toBeTruthy(),await n(t).toHaveAttribute(`data-level`,`3`);let r=t.querySelector(`.c-brownout__label`);await n(r.textContent).toContain(`3`)}},s={args:{level:`0`},render:i,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-brownout`);await n(t).toBeTruthy(),t.setAttribute(`level`,`2`),await n(t).toHaveAttribute(`data-level`,`2`)}},c=[`Default`,`Level3`,`Reactivity`],a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    level: "0"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-brownout");
    await expect(b).toBeTruthy();
    await expect(b).toHaveClass(/c-brownout/);
    const deco = b.querySelector(".c-brownout__decorative");
    await expect(deco).toBeTruthy();
    const label = b.querySelector(".c-brownout__label");
    await expect(label).toBeTruthy();
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    level: "3"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-brownout");
    await expect(b).toBeTruthy();
    await expect(b).toHaveAttribute("data-level", "3");
    const label = b.querySelector(".c-brownout__label");
    await expect(label.textContent).toContain("3");
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    level: "0"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const b = canvasElement.querySelector("contour-brownout");
    await expect(b).toBeTruthy();
    b.setAttribute("level", "2");
    await expect(b).toHaveAttribute("data-level", "2");
  }
}`,...s.parameters?.docs?.source}}}})))()}l();export{a as Default,o as Level3,s as Reactivity,c as __namedExportsOrder,r as default};