import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-B95J5YYw.js";import{t as n}from"./ui-feedback-DzNO0p0n.js";import{n as r,r as i,t as a}from"./ui-data-CDwiqDZm.js";import{t as o}from"./ui-inputs-BnqgxqUh.js";var s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s,userEvent:c}=__STORYBOOK_MODULE_TEST__,l={title:`Contour/Navigation/Stepper`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{steps:{control:`text`},current:{control:`text`}}},u=(e={})=>{let t=document.createElement(`contour-stepper`);return e.steps&&t.setAttribute(`steps`,e.steps),e.current&&t.setAttribute(`current`,e.current),t},d=e=>Array.from(e.querySelectorAll(`.c-stepper__step`)),f={args:{steps:`["Cart","Shipping","Payment"]`,current:`1`},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-stepper`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-stepper/),await s(t).toHaveAttribute(`role`,`group`);let n=t.querySelector(`.c-stepper__list`);await s(n).toBeTruthy(),await s(d(t).length).toBe(3),await s(d(t)[1]).toHaveAttribute(`aria-current`,`step`),await s(d(t)[0]).toHaveClass(/is-done/),await s(d(t)[2]).not.toHaveClass(/is-done/)}},p={args:{steps:`["Cart","Shipping","Payment"]`,current:`1`},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-stepper`),n=null;t.addEventListener(`contour:step-change`,e=>{n=e.detail}),await c.click(t.querySelector(`.c-stepper__next`)),await s(t).toHaveAttribute(`current`,`2`),await s(d(t)[2]).toHaveAttribute(`aria-current`,`step`),await s(n).not.toBeNull(),await s(n.direction).toBe(`next`),await s(n.index).toBe(2),await c.click(t.querySelector(`.c-stepper__prev`)),await s(t).toHaveAttribute(`current`,`1`),await s(n.direction).toBe(`prev`),await s(n.index).toBe(1)}},m={args:{steps:`["Cart","Shipping","Payment"]`,current:`0`},render:u,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-stepper`),n=null;t.addEventListener(`contour:step-change`,e=>{n=e.detail}),await c.click(d(t)[2]),await s(t).toHaveAttribute(`current`,`2`),await s(n).not.toBeNull(),await s(n.direction).toBe(`jump`),await s(n.index).toBe(2)}},h=[`Default`,`NextPrev`,`JumpToStep`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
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
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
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
}`,...m.parameters?.docs?.source}}}})))()}g();export{f as Default,m as JumpToStep,p as NextPrev,h as __namedExportsOrder,l as default};