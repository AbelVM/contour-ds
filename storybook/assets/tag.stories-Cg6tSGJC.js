import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,r as n}from"./metadata-BU3svrm-.js";import{t as r}from"./ui-C33eP9ml.js";var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{r(),n(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/UI/Tag`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:t(`c-tag`),removable:{control:`boolean`},label:{control:`text`}}},s=(e={})=>{let t=document.createElement(`contour-tag`);return e.variant&&t.setAttribute(`variant`,e.variant),e.removable&&t.setAttribute(`removable`,``),e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`v1.2`),t},c={args:{label:`v1.2`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`);await i(t).toBeTruthy(),await i(t).toHaveClass(/c-tag/),await i(t).toHaveTextContent(`v1.2`),await i(t.querySelector(`.c-tag__remove`)).toBeNull()}},l={args:{removable:!0,label:`beta`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`),n=t.querySelector(`.c-tag__remove`);await i(n).toBeTruthy(),await i(n).toHaveAttribute(`aria-label`,`Remove`);let r=null;t.addEventListener(`contour:remove`,e=>{r=e.detail}),await a.click(n),await i(r).not.toBeNull(),await i(r.label).toBe(`beta`),await i(t.isConnected).toBe(!1)}},u={args:{label:`Route`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`);await i(t).toBeTruthy(),await i(t).toHaveTextContent(`Route`)}},d=[`Default`,`Removable`,`WithIcon`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: "v1.2"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tag");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tag/);
    await expect(t).toHaveTextContent("v1.2");
    // A static tag is not a control: no remove button unless asked for.
    await expect(t.querySelector(".c-tag__remove")).toBeNull();
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    removable: true,
    label: "beta"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tag");
    const remove = t.querySelector(".c-tag__remove");
    await expect(remove).toBeTruthy();
    await expect(remove).toHaveAttribute("aria-label", "Remove");
    let removed = null;
    t.addEventListener("contour:remove", event => {
      removed = event.detail;
    });
    await userEvent.click(remove);

    // The remove control reports what it removed and detaches the tag.
    await expect(removed).not.toBeNull();
    await expect(removed.label).toBe("beta");
    await expect(t.isConnected).toBe(false);
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Route"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tag");
    await expect(t).toBeTruthy();
    await expect(t).toHaveTextContent("Route");
  }
}`,...u.parameters?.docs?.source}}}})))()}f();export{c as Default,l as Removable,u as WithIcon,d as __namedExportsOrder,o as default};