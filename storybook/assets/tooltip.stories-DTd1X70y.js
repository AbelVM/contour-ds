import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{t}from"./ui-atoms-CY5cCqkV.js";import{t as n}from"./ui-feedback-DoE_i3MJ.js";import{n as r,r as i,t as a}from"./ui-data-gPoMjem_.js";import{t as o}from"./ui-inputs-TvaFRkTN.js";var s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{t(),n(),i(),r(),o(),a(),{expect:s,userEvent:c,waitFor:l}=__STORYBOOK_MODULE_TEST__,u={title:`Contour/Overlays/Tooltip`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{text:{control:`text`},anchor:{control:`text`},delay:{control:`text`},trigger:{control:`text`}}},d=(e={})=>{let t=document.createElement(`div`),n=document.createElement(`button`);n.id=`tip-trigger`,n.textContent=e.label||`Hover me`;let r=document.createElement(`contour-tooltip`);return r.setAttribute(`text`,e.text||`Helpful hint`),r.setAttribute(`anchor`,e.anchor||`#tip-trigger`),e.delay&&r.setAttribute(`delay`,e.delay),e.trigger&&r.setAttribute(`trigger`,e.trigger),t.appendChild(n),t.appendChild(r),t},f={args:{text:`Helpful hint`,label:`Hover me`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tooltip`);await s(t).toBeTruthy(),await s(t).toHaveClass(/c-tooltip/),await s(t).toHaveAttribute(`role`,`tooltip`),await s(t).toHaveAttribute(`popover`,`auto`),await s(t).toHaveTextContent(`Helpful hint`)}},p={args:{text:`Detailed information`,label:`Info`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tooltip`),n=e.querySelector(`#tip-trigger`);await s(n).toHaveAttribute(`aria-describedby`,t.id),await s(n).toHaveAttribute(`popovertarget`,t.id)}},m={args:{text:`Opens on click`,label:`Click me`,trigger:`click`},render:d,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tooltip`),n=e.querySelector(`#tip-trigger`),r=0;t.addEventListener(`contour:show`,()=>{r+=1}),await c.click(n),await l(()=>s(t.matches(`:popover-open`)).toBe(!0)),await s(r).toBe(1)}},h=[`Default`,`AnchorAssociation`,`TriggerClick`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    text: "Helpful hint",
    label: "Hover me"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tooltip");
    await expect(t).toBeTruthy();
    await expect(t).toHaveClass(/c-tooltip/);
    await expect(t).toHaveAttribute("role", "tooltip");
    await expect(t).toHaveAttribute("popover", "auto");
    await expect(t).toHaveTextContent("Helpful hint");
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    text: "Detailed information",
    label: "Info"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tooltip");
    const trigger = canvasElement.querySelector("#tip-trigger");
    // The trigger names the tooltip and points at it, so a screen reader reads
    // the hint as the control's description and the popover opens from it.
    await expect(trigger).toHaveAttribute("aria-describedby", t.id);
    await expect(trigger).toHaveAttribute("popovertarget", t.id);
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    text: "Opens on click",
    label: "Click me",
    trigger: "click"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const t = canvasElement.querySelector("contour-tooltip");
    const trigger = canvasElement.querySelector("#tip-trigger");
    let shown = 0;
    t.addEventListener("contour:show", () => {
      shown += 1;
    });
    await userEvent.click(trigger);
    // The trigger's \`popovertarget\` opens the popover natively; the component
    // must not also toggle it, or the click would open and immediately close.
    await waitFor(() => expect(t.matches(":popover-open")).toBe(true));
    await expect(shown).toBe(1);
  }
}`,...m.parameters?.docs?.source}}}})))()}g();export{p as AnchorAssociation,f as Default,m as TriggerClick,h as __namedExportsOrder,u as default};