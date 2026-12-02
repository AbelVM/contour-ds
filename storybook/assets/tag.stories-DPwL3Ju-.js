import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{i as r,r as i}from"./metadata-DHZjIHwd.js";import{t as a}from"./ui-atoms-CQSHu771.js";import{t as o}from"./ui-feedback-CDPPCWOG.js";import{n as s,r as c,t as l}from"./ui-data-DV9KqzpT.js";import{t as u}from"./ui-inputs-XqX7AfN1.js";var d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{n(),a(),o(),c(),s(),u(),l(),i(),t(),{expect:d,userEvent:f}=__STORYBOOK_MODULE_TEST__,p={title:`Contour/UI/Tag`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:r(`c-tag`),removable:{control:`boolean`},label:{control:`text`}}},m=(e={})=>{let t=document.createElement(`contour-tag`);return e.variant&&t.setAttribute(`variant`,e.variant),e.removable&&t.setAttribute(`removable`,``),e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`v1.2`),t},h={args:{label:`v1.2`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`);await d(t).toBeTruthy(),await d(t).toHaveClass(/c-tag/),await d(t).toHaveTextContent(`v1.2`),await d(t.querySelector(`.c-tag__remove`)).toBeNull()}},g={args:{removable:!0,label:`beta`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`),n=t.querySelector(`.c-tag__remove`);await d(n).toBeTruthy(),await d(n).toHaveAttribute(`aria-label`,`Remove`);let r=null;t.addEventListener(`contour:remove`,e=>{r=e.detail}),await f.click(n),await d(r).not.toBeNull(),await d(r.label).toBe(`beta`),await d(t.isConnected).toBe(!1)}},_={args:{label:`Route`},render:m,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tag`);await d(t).toBeTruthy(),await d(t).toHaveTextContent(`Route`)}},v=[`Default`,`Removable`,`WithIcon`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { label: "v1.2" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tag");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tag/);
    await expect(t).toHaveTextContent("v1.2");
    // A static tag is not a control: no remove button unless asked for.
    await expect(t.querySelector(".c-tag__remove")).toBeNull();
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: { removable: true, label: "beta" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tag");
    const remove = t.querySelector(".c-tag__remove");
    await expect(remove).toBeTruthy();
    await expect(remove).toHaveAttribute("aria-label", "Remove");

    let removed = null;
    t.addEventListener("contour:remove", (event) => { removed = event.detail; });
    await userEvent.click(remove);

    // The remove control reports what it removed and detaches the tag.
    await expect(removed).not.toBeNull();
    await expect(removed.label).toBe("beta");
    await expect(t.isConnected).toBe(false);
  },
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: { label: "Route" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tag");
    await expect(t).toBeTruthy();
    await expect(t).toHaveTextContent("Route");
  },
}`,..._.parameters?.docs?.source}}}})))()}y();export{h as Default,g as Removable,_ as WithIcon,v as __namedExportsOrder,p as default};