import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,r as n}from"./metadata-Cer_8Twd.js";var r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{n(),{expect:r,userEvent:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/UI/Tag`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:t(`c-tag`),removable:{control:`boolean`},label:{control:`text`}}},o=(e={})=>{let t=document.createElement(`contour-tag`);return e.variant&&t.setAttribute(`variant`,e.variant),e.removable&&t.setAttribute(`removable`,``),e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`v1.2`),t},s={args:{label:`v1.2`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`);await r(t).toBeTruthy(),await r(t).toHaveClass(/c-tag/),await r(t).toHaveTextContent(`v1.2`),await r(t.querySelector(`.c-tag__remove`)).toBeNull()}},c={args:{removable:!0,label:`beta`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`),n=t.querySelector(`.c-tag__remove`);await r(n).toBeTruthy(),await r(n).toHaveAttribute(`aria-label`,`Remove`);let a=null;t.addEventListener(`contour:remove`,e=>{a=e.detail}),await i.click(n),await r(a).not.toBeNull(),await r(a.label).toBe(`beta`),await r(t.isConnected).toBe(!1)}},l={args:{label:`Route`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`);await r(t).toBeTruthy(),await r(t).toHaveTextContent(`Route`)}},u=[`Default`,`Removable`,`WithIcon`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}}})))()}d();export{s as Default,c as Removable,l as WithIcon,u as __namedExportsOrder,a as default};