import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-atoms-Bucz6YsQ.js";import{t as i}from"./ui-feedback-CNrblm3G.js";import{t as a}from"./ui-menus-CwdCEkow.js";import{t as o}from"./ui-overlays-BHYOKQI7.js";import{t as s}from"./ui-inputs-B0f2AETk.js";import{t as c}from"./ui-data-K02wjjKd.js";var l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),r(),i(),a(),o(),s(),c(),t(),{expect:l,userEvent:u}=__STORYBOOK_MODULE_TEST__,d={title:`Contour/Navigation/Stepper`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{steps:{control:`text`},current:{control:`text`}}},f=(e={})=>{let t=document.createElement(`contour-stepper`);return e.steps&&t.setAttribute(`steps`,e.steps),e.current&&t.setAttribute(`current`,e.current),t},p=e=>Array.from(e.querySelectorAll(`.c-stepper__step`)),m={args:{steps:`["Cart","Shipping","Payment"]`,current:`1`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-stepper`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-stepper/),await l(t).toHaveAttribute(`role`,`group`);let n=t.querySelector(`.c-stepper__list`);await l(n).toBeTruthy(),await l(p(t).length).toBe(3),await l(p(t)[1]).toHaveAttribute(`aria-current`,`step`),await l(p(t)[0]).toHaveClass(/is-done/),await l(p(t)[2]).not.toHaveClass(/is-done/)}},h={args:{steps:`["Cart","Shipping","Payment"]`,current:`1`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-stepper`),n=null;t.addEventListener(`contour:step-change`,e=>{n=e.detail}),await u.click(t.querySelector(`.c-stepper__next`)),await l(t).toHaveAttribute(`current`,`2`),await l(p(t)[2]).toHaveAttribute(`aria-current`,`step`),await l(n).not.toBeNull(),await l(n.direction).toBe(`next`),await l(n.index).toBe(2),await u.click(t.querySelector(`.c-stepper__prev`)),await l(t).toHaveAttribute(`current`,`1`),await l(n.direction).toBe(`prev`),await l(n.index).toBe(1)}},g={args:{steps:`["Cart","Shipping","Payment"]`,current:`0`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-stepper`),n=null;t.addEventListener(`contour:step-change`,e=>{n=e.detail}),await u.click(p(t)[2]),await l(t).toHaveAttribute(`current`,`2`),await l(n).not.toBeNull(),await l(n.direction).toBe(`jump`),await l(n.index).toBe(2)}},_=[`Default`,`NextPrev`,`JumpToStep`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { steps: '["Cart","Shipping","Payment"]', current: "1" },
  render,
  play: async ({ canvasElement }) => {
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
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { steps: '["Cart","Shipping","Payment"]', current: "1" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-stepper");
    let change = null;
    s.addEventListener("contour:step-change", (event) => { change = event.detail; });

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
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: { steps: '["Cart","Shipping","Payment"]', current: "0" },
  render,
  play: async ({ canvasElement }) => {
    const s = canvasElement.querySelector("contour-stepper");
    let change = null;
    s.addEventListener("contour:step-change", (event) => { change = event.detail; });

    // A step is a control, not a label: clicking it jumps to that step.
    await userEvent.click(steps(s)[2]);
    await expect(s).toHaveAttribute("current", "2");
    await expect(change).not.toBeNull();
    await expect(change.direction).toBe("jump");
    await expect(change.index).toBe(2);
  },
}`,...g.parameters?.docs?.source}}}})))()}v();export{m as Default,g as JumpToStep,h as NextPrev,_ as __namedExportsOrder,d as default};