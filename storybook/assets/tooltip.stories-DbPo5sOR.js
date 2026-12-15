import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-overlays-Co6fA_mB.js";import{t as i}from"./ui-atoms-3eYqesMg.js";import{t as a}from"./ui-feedback-sxBWatVO.js";import{t as o}from"./ui-menus-D1MFbW-B.js";import{t as s}from"./ui-inputs-DZNuY429.js";import{t as c}from"./ui-data-BH5lApnL.js";var l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),i(),a(),o(),r(),s(),c(),t(),{expect:l,userEvent:u,waitFor:d}=__STORYBOOK_MODULE_TEST__,f={title:`Contour/Overlays/Tooltip`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{text:{control:`text`},anchor:{control:`text`},delay:{control:`text`},trigger:{control:`text`}}},p=(e={})=>{let t=document.createElement(`div`),n=document.createElement(`button`);n.id=`tip-trigger`,n.textContent=e.label||`Hover me`;let r=document.createElement(`contour-tooltip`);return r.setAttribute(`text`,e.text||`Helpful hint`),r.setAttribute(`anchor`,e.anchor||`#tip-trigger`),e.delay&&r.setAttribute(`delay`,e.delay),e.trigger&&r.setAttribute(`trigger`,e.trigger),t.appendChild(n),t.appendChild(r),e.trigger&&e.trigger!==`hover`||setTimeout(()=>{n.dispatchEvent(new MouseEvent(`mouseenter`,{bubbles:!0}));try{r.showPopover()}catch{}},0),t},m={args:{text:`Helpful hint`,label:`Hover me`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tooltip`);await l(t).toBeTruthy(),await l(t).toHaveClass(/c-tooltip/),await l(t).toHaveAttribute(`role`,`tooltip`),await l(t).toHaveAttribute(`popover`,`auto`),await l(t).toHaveTextContent(`Helpful hint`)}},h={args:{text:`Detailed information`,label:`Info`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tooltip`),n=e.querySelector(`#tip-trigger`);await l(n).toHaveAttribute(`aria-describedby`,t.id),await l(n).toHaveAttribute(`popovertarget`,t.id)}},g={args:{text:`Opens on click`,label:`Click me`,trigger:`click`},render:p,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tooltip`),n=e.querySelector(`#tip-trigger`),r=0;t.addEventListener(`contour:show`,()=>{r+=1}),await u.click(n),await d(()=>l(t.matches(`:popover-open`)).toBe(!0)),await l(r).toBe(1)}},_=[`Default`,`AnchorAssociation`,`TriggerClick`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { text: "Helpful hint", label: "Hover me" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tooltip");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tooltip/);
    await expect(t).toHaveAttribute("role", "tooltip");
    await expect(t).toHaveAttribute("popover", "auto");
    await expect(t).toHaveTextContent("Helpful hint");
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: { text: "Detailed information", label: "Info" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tooltip");
    const trigger = canvasElement.querySelector("#tip-trigger");
    // The trigger names the tooltip and points at it, so a screen reader reads
    // the hint as the control's description and the popover opens from it.
    await expect(trigger).toHaveAttribute("aria-describedby", t.id);
    await expect(trigger).toHaveAttribute("popovertarget", t.id);
  },
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: { text: "Opens on click", label: "Click me", trigger: "click" },
  render,
  play: async ({ canvasElement }) => {
    const t = canvasElement.querySelector("contour-tooltip");
    const trigger = canvasElement.querySelector("#tip-trigger");
    let shown = 0;
    t.addEventListener("contour:show", () => { shown += 1; });

    await userEvent.click(trigger);
    // The trigger's \`popovertarget\` opens the popover natively; the component
    // must not also toggle it, or the click would open and immediately close.
    await waitFor(() => expect(t.matches(":popover-open")).toBe(true));
    await expect(shown).toBe(1);
  },
}`,...g.parameters?.docs?.source}}}})))()}v();export{h as AnchorAssociation,m as Default,g as TriggerClick,_ as __namedExportsOrder,f as default};