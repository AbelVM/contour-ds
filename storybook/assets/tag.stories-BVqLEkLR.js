import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{i as t,r as n}from"./metadata-BM9vSRvJ.js";import{t as r}from"./ui-atoms-Bd92JIxA.js";import{t as i}from"./ui-feedback-Brof7_P1.js";import{n as a,r as o,t as s}from"./ui-data-CHivzivS.js";import{t as c}from"./ui-inputs-BWxLK84_.js";var l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{r(),i(),o(),a(),c(),s(),n(),{expect:l,userEvent:u}=__STORYBOOK_MODULE_TEST__,d={title:`Contour/UI/Tag`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:t(`c-tag`),removable:{control:`boolean`},label:{control:`text`}}},f=(e={})=>{let t=document.createElement(`contour-tag`);return e.variant&&t.setAttribute(`variant`,e.variant),e.removable&&t.setAttribute(`removable`,``),e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`v1.2`),t},p={args:{label:`v1.2`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-tag/),await l(t).toHaveTextContent(`v1.2`),await l(t.querySelector(`.c-tag__remove`)).toBeNull()}},m={args:{removable:!0,label:`beta`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`),n=t.querySelector(`.c-tag__remove`);await l(n).toBeTruthy(),await l(n).toHaveAttribute(`aria-label`,`Remove`);let r=null;t.addEventListener(`contour:remove`,e=>{r=e.detail}),await u.click(n),await l(r).not.toBeNull(),await l(r.label).toBe(`beta`),await l(t.isConnected).toBe(!1)}},h={args:{label:`Route`},render:f,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`);await l(t).toBeTruthy(),await l(t).toHaveTextContent(`Route`)}},g=[`Default`,`Removable`,`WithIcon`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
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
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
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
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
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
}`,...h.parameters?.docs?.source}}}})))()}_();export{p as Default,m as Removable,h as WithIcon,g as __namedExportsOrder,d as default};