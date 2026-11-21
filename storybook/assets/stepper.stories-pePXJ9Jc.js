import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{({expect:t,userEvent:n}=__STORYBOOK_MODULE_TEST__),r={title:`Contour/Navigation/Stepper`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{steps:{control:`text`},current:{control:`text`}}},i=(e={})=>{let t=document.createElement(`contour-stepper`);return e.steps&&t.setAttribute(`steps`,e.steps),e.current&&t.setAttribute(`current`,e.current),t},a=e=>Array.from(e.querySelectorAll(`.c-stepper__step`)),o={args:{steps:`["Cart","Shipping","Payment"]`,current:`1`},render:i,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-stepper`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-stepper/),await t(n).toHaveAttribute(`role`,`group`);let r=n.querySelector(`.c-stepper__list`);await t(r).toBeTruthy(),await t(a(n).length).toBe(3),await t(a(n)[1]).toHaveAttribute(`aria-current`,`step`),await t(a(n)[0]).toHaveClass(/is-done/),await t(a(n)[2]).not.toHaveClass(/is-done/)}},s={args:{steps:`["Cart","Shipping","Payment"]`,current:`1`},render:i,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-stepper`),i=null;r.addEventListener(`contour:step-change`,e=>{i=e.detail}),await n.click(r.querySelector(`.c-stepper__next`)),await t(r).toHaveAttribute(`current`,`2`),await t(a(r)[2]).toHaveAttribute(`aria-current`,`step`),await t(i).not.toBeNull(),await t(i.direction).toBe(`next`),await t(i.index).toBe(2),await n.click(r.querySelector(`.c-stepper__prev`)),await t(r).toHaveAttribute(`current`,`1`),await t(i.direction).toBe(`prev`),await t(i.index).toBe(1)}},c={args:{steps:`["Cart","Shipping","Payment"]`,current:`0`},render:i,play:async({canvasElement:e})=>{let r=e.querySelector(`contour-stepper`),i=null;r.addEventListener(`contour:step-change`,e=>{i=e.detail}),await n.click(a(r)[2]),await t(r).toHaveAttribute(`current`,`2`),await t(i).not.toBeNull(),await t(i.direction).toBe(`jump`),await t(i.index).toBe(2)}},l=[`Default`,`NextPrev`,`JumpToStep`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    steps: '["Cart","Shipping","Payment"]',
    current: "1"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-stepper");
    await expect(s).toBeTruthy();
    await expect(s).toHaveClass(/c-stepper/);
    await expect(s).toHaveAttribute("role", "group");
    const list = s.querySelector(".c-stepper__list");
    await expect(list).toBeTruthy();
    await expect(steps(s).length).toBe(3);
    // The current step is announced, and the ones behind it are marked done.
    await expect(steps(s)[1]).toHaveAttribute("aria-current", "step");
    await expect(steps(s)[0]).toHaveClass(/is-done/);
    await expect(steps(s)[2]).not.toHaveClass(/is-done/);
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    steps: '["Cart","Shipping","Payment"]',
    current: "1"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-stepper");
    let change = null;
    s.addEventListener("contour:step-change", event => {
      change = event.detail;
    });
    await userEvent.click(s.querySelector(".c-stepper__next"));
    await expect(s).toHaveAttribute("current", "2");
    await expect(steps(s)[2]).toHaveAttribute("aria-current", "step");
    await expect(change).not.toBeNull();
    await expect(change.direction).toBe("next");
    await expect(change.index).toBe(2);
    await userEvent.click(s.querySelector(".c-stepper__prev"));
    await expect(s).toHaveAttribute("current", "1");
    await expect(change.direction).toBe("prev");
    await expect(change.index).toBe(1);
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    steps: '["Cart","Shipping","Payment"]',
    current: "0"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const s = canvasElement.querySelector("contour-stepper");
    let change = null;
    s.addEventListener("contour:step-change", event => {
      change = event.detail;
    });

    // A step is a control, not a label: clicking it jumps to that step.
    await userEvent.click(steps(s)[2]);
    await expect(s).toHaveAttribute("current", "2");
    await expect(change).not.toBeNull();
    await expect(change.direction).toBe("jump");
    await expect(change.index).toBe(2);
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{o as Default,c as JumpToStep,s as NextPrev,l as __namedExportsOrder,r as default};