import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./feedback-BeI14heZ.js";import{i as n,r,t as i}from"./metadata-DrpX6aN8.js";var a,o,s,c,l,u,d;function f(){return(f=e((()=>{t(),r(),{expect:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Feedback/Alert`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{...i(`c-alert`),title:{control:`text`},body:{control:`text`},variant:n(`c-alert`),icon:{control:`text`},action:{control:`text`},actions:{control:`text`},closable:{control:`boolean`}}},s=(e={})=>{let t=document.createElement(`contour-alert`);return e.variant?t.setAttribute(`variant`,e.variant):t.setAttribute(`variant`,`warning`),e.title&&t.setAttribute(`title`,e.title),e.body&&t.setAttribute(`body`,e.body),e.icon&&t.setAttribute(`icon`,e.icon),e.action&&t.setAttribute(`action`,e.action),e.actions&&t.setAttribute(`actions`,e.actions),e.closable&&t.setAttribute(`closable`,``),e.title||e.body||e.icon||(t.textContent=`Heads up: something happened.`),t},c={args:{variant:`warning`,title:`This is a title`,body:`This is the body of the alert.
`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await a(t).toBeTruthy(),await a(t).toHaveAttribute(`role`,`alert`),await a(t).toHaveAttribute(`aria-live`,`assertive`),await a(t).toHaveClass(/c-alert/),await a(t.querySelector(`.c-alert__title`)).toHaveTextContent(`This is a title`),await a(t.querySelector(`.c-alert__body`)).toHaveTextContent(`This is the body of the alert.`)}},l={args:{variant:`danger`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await a(t).toBeTruthy(),await a(t).toHaveClass(/c-alert/),await a(t).toHaveClass(/c-alert--danger/),await a(t).toHaveAttribute(`role`,`alert`)}},u={args:{title:`Swipe me away`,body:`Drag left or right to dismiss.`,closable:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await a(t).toBeTruthy(),t.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:0,pointerType:`touch`,bubbles:!0})),window.dispatchEvent(new PointerEvent(`pointermove`,{clientX:120,pointerType:`touch`,bubbles:!0})),await a(t).toHaveClass(/is-swiping/),window.dispatchEvent(new PointerEvent(`pointerup`,{clientX:120,pointerType:`touch`,bubbles:!0})),await a(e.querySelector(`contour-alert`)).toBeNull()}},d=[`Default`,`Danger`,`SwipeToDismiss`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "warning",
    title: "This is a title",
    body: "This is the body of the alert.\\n"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    await expect(a).toHaveAttribute("role", "alert");
    await expect(a).toHaveAttribute("aria-live", "assertive");
    await expect(a).toHaveClass(/c-alert/);
    await expect(a.querySelector(".c-alert__title")).toHaveTextContent("This is a title");
    await expect(a.querySelector(".c-alert__body")).toHaveTextContent("This is the body of the alert.");
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "danger"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    await expect(a).toHaveClass(/c-alert/);
    await expect(a).toHaveClass(/c-alert--danger/);
    await expect(a).toHaveAttribute("role", "alert");
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Swipe me away",
    body: "Drag left or right to dismiss.",
    closable: true
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const a = canvasElement.querySelector("contour-alert");
    await expect(a).toBeTruthy();
    // A horizontal drag past the threshold dismisses the alert.
    a.dispatchEvent(new PointerEvent("pointerdown", {
      clientX: 0,
      pointerType: "touch",
      bubbles: true
    }));
    window.dispatchEvent(new PointerEvent("pointermove", {
      clientX: 120,
      pointerType: "touch",
      bubbles: true
    }));
    await expect(a).toHaveClass(/is-swiping/);
    window.dispatchEvent(new PointerEvent("pointerup", {
      clientX: 120,
      pointerType: "touch",
      bubbles: true
    }));
    await expect(canvasElement.querySelector("contour-alert")).toBeNull();
  }
}`,...u.parameters?.docs?.source}}}})))()}f();export{l as Danger,c as Default,u as SwipeToDismiss,d as __namedExportsOrder,o as default};