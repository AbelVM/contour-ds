import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./feedback-5En_lbrr.js";import{i as n,r,t as i}from"./metadata-x5UmXlrQ.js";var a,o,s,c,l,u;function d(){return(d=e((()=>{t(),r(),{expect:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Feedback/Alert`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{...i(`c-alert`),title:{control:`text`},body:{control:`text`},variant:n(`c-alert`),icon:{control:`text`},action:{control:`text`},actions:{control:`text`},closable:{control:`boolean`}}},s=(e={})=>{let t=document.createElement(`contour-alert`);return e.variant?t.setAttribute(`variant`,e.variant):t.setAttribute(`variant`,`warning`),e.title&&t.setAttribute(`title`,e.title),e.body&&t.setAttribute(`body`,e.body),e.icon&&t.setAttribute(`icon`,e.icon),e.action&&t.setAttribute(`action`,e.action),e.actions&&t.setAttribute(`actions`,e.actions),e.closable&&t.setAttribute(`closable`,``),e.title||e.body||e.icon||(t.textContent=`Heads up: something happened.`),t},c={args:{variant:`warning`,title:`This is a title`,body:`This is the body of the alert.
`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await a(t).toBeTruthy(),await a(t).toHaveAttribute(`role`,`alert`),await a(t).toHaveAttribute(`aria-live`,`assertive`),await a(t).toHaveClass(/c-alert/),await a(t.querySelector(`.c-alert__title`)).toHaveTextContent(`This is a title`),await a(t.querySelector(`.c-alert__body`)).toHaveTextContent(`This is the body of the alert.`)}},l={args:{variant:`danger`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-alert`);await a(t).toBeTruthy(),await a(t).toHaveClass(/c-alert/),await a(t).toHaveClass(/c-alert--danger/),await a(t).toHaveAttribute(`role`,`alert`)}},u=[`Default`,`Danger`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}}})))()}d();export{l as Danger,c as Default,u as __namedExportsOrder,o as default};