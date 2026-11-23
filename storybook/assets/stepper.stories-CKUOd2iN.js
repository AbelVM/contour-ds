import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-ByVY1ZfW.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n,userEvent:r}=__STORYBOOK_MODULE_TEST__,i={title:`Contour/Navigation/Stepper`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{steps:{control:`text`},current:{control:`text`}}},a=(e={})=>{let t=document.createElement(`contour-stepper`);return e.steps&&t.setAttribute(`steps`,e.steps),e.current&&t.setAttribute(`current`,e.current),t},o=e=>Array.from(e.querySelectorAll(`.c-stepper__step`)),s={args:{steps:`["Cart","Shipping","Payment"]`,current:`1`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-stepper`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-stepper/),await n(t).toHaveAttribute(`role`,`group`);let r=t.querySelector(`.c-stepper__list`);await n(r).toBeTruthy(),await n(o(t).length).toBe(3),await n(o(t)[1]).toHaveAttribute(`aria-current`,`step`),await n(o(t)[0]).toHaveClass(/is-done/),await n(o(t)[2]).not.toHaveClass(/is-done/)}},c={args:{steps:`["Cart","Shipping","Payment"]`,current:`1`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-stepper`),i=null;t.addEventListener(`contour:step-change`,e=>{i=e.detail}),await r.click(t.querySelector(`.c-stepper__next`)),await n(t).toHaveAttribute(`current`,`2`),await n(o(t)[2]).toHaveAttribute(`aria-current`,`step`),await n(i).not.toBeNull(),await n(i.direction).toBe(`next`),await n(i.index).toBe(2),await r.click(t.querySelector(`.c-stepper__prev`)),await n(t).toHaveAttribute(`current`,`1`),await n(i.direction).toBe(`prev`),await n(i.index).toBe(1)}},l={args:{steps:`["Cart","Shipping","Payment"]`,current:`0`},render:a,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-stepper`),i=null;t.addEventListener(`contour:step-change`,e=>{i=e.detail}),await r.click(o(t)[2]),await n(t).toHaveAttribute(`current`,`2`),await n(i).not.toBeNull(),await n(i.direction).toBe(`jump`),await n(i.index).toBe(2)}},u=[`Default`,`NextPrev`,`JumpToStep`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,l as JumpToStep,c as NextPrev,u as __namedExportsOrder,i as default};