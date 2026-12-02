import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./feedback-q-5iq6H3.js";import{i,r as a,t as o}from"./metadata-DHZjIHwd.js";var s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),a(),t(),{expect:s}=__STORYBOOK_MODULE_TEST__,c={title:`Contour/Feedback/Alert`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{...o(`c-alert`),title:{control:`text`},body:{control:`text`},variant:i(`c-alert`),icon:{control:`text`},action:{control:`text`},actions:{control:`text`},closable:{control:`boolean`}}},l=(e={})=>{let t=document.createElement(`contour-alert`);return e.variant?t.setAttribute(`variant`,e.variant):t.setAttribute(`variant`,`warning`),e.title&&t.setAttribute(`title`,e.title),e.body&&t.setAttribute(`body`,e.body),e.icon&&t.setAttribute(`icon`,e.icon),e.action&&t.setAttribute(`action`,e.action),e.actions&&t.setAttribute(`actions`,e.actions),e.closable&&t.setAttribute(`closable`,``),e.title||e.body||e.icon||(t.textContent=`Heads up: something happened.`),t},u={args:{variant:`warning`,title:`This is a title`,body:`This is the body of the alert.
`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await s(t).toBeTruthy(),await s(t).toHaveAttribute(`role`,`alert`),await s(t).toHaveAttribute(`aria-live`,`assertive`),await s(t).toHaveClass(/c-alert/),await s(t.querySelector(`.c-alert__title`)).toHaveTextContent(`This is a title`),await s(t.querySelector(`.c-alert__body`)).toHaveTextContent(`This is the body of the alert.`)}},d={args:{variant:`danger`},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-alert/),await s(t).toHaveClass(/c-alert--danger/),await s(t).toHaveAttribute(`role`,`alert`)}},f={args:{title:`Swipe me away`,body:`Drag left or right to dismiss.`,closable:!0},render:l,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await s(t).toBeTruthy(),t.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:0,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointermove`,{clientX:120,pointerType:`touch`,bubbles:!0})),await s(t).toHaveClass(/is-swiping/),window.dispatchEvent(new PointerEvent(`pointerup`,{clientX:120,pointerType:`touch`,bubbles:!0})),await s(e.querySelector(`contour-alert`)).toBeNull()}},p=[`Default`,`Danger`,`SwipeToDismiss`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "warning",
    title: "This is a title",
    body: "This is the body of the alert.\\n",
  },
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    await expect(a).toHaveAttribute("role", "alert");
    await expect(a).toHaveAttribute("aria-live", "assertive");
    await expect(a).toHaveClass(/c-alert/);
    await expect(a.querySelector(".c-alert__title")).toHaveTextContent("This is a title");
    await expect(a.querySelector(".c-alert__body")).toHaveTextContent("This is the body of the alert.");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { variant: "danger" },
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    await expect(a).toHaveClass(/c-alert/);
    await expect(a).toHaveClass(/c-alert--danger/);
    await expect(a).toHaveAttribute("role", "alert");
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: { title: "Swipe me away", body: "Drag left or right to dismiss.", closable: true },
  render,
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    // A horizontal drag past the threshold dismisses the alert.
    a.dispatchEvent(new PointerEvent("pointerdown", { clientX: 0, pointerType: "touch", bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 120, pointerType: "touch", bubbles: true }));
    await expect(a).toHaveClass(/is-swiping/);
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: 120, pointerType: "touch", bubbles: true }));
    await expect(canvasElement.querySelector("contour-alert")).toBeNull();
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{d as Danger,u as Default,f as SwipeToDismiss,p as __namedExportsOrder,c as default};