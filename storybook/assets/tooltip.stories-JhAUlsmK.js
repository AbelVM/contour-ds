import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./ui-DhPMBn01.js";var n,r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:n,userEvent:r,waitFor:i}=__STORYBOOK_MODULE_TEST__,a={title:`Contour/Overlays/Tooltip`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{text:{control:`text`},anchor:{control:`text`},delay:{control:`text`},trigger:{control:`text`}}},o=(e={})=>{let t=document.createElement(`div`),n=document.createElement(`button`);n.id=`tip-trigger`,n.textContent=e.label||`Hover me`;let r=document.createElement(`contour-tooltip`);return r.setAttribute(`text`,e.text||`Helpful hint`),r.setAttribute(`anchor`,e.anchor||`#tip-trigger`),e.delay&&r.setAttribute(`delay`,e.delay),e.trigger&&r.setAttribute(`trigger`,e.trigger),t.appendChild(n),t.appendChild(r),t},s={args:{text:`Helpful hint`,label:`Hover me`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tooltip`);await n(t).toBeTruthy(),await n(t).toHaveClass(/c-tooltip/),await n(t).toHaveAttribute(`role`,`tooltip`),await n(t).toHaveAttribute(`popover`,`auto`),await n(t).toHaveTextContent(`Helpful hint`)}},c={args:{text:`Detailed information`,label:`Info`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tooltip`),r=e.querySelector(`#tip-trigger`);await n(r).toHaveAttribute(`aria-describedby`,t.id),await n(r).toHaveAttribute(`popovertarget`,t.id)}},l={args:{text:`Opens on click`,label:`Click me`,trigger:`click`},render:o,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-tooltip`),a=e.querySelector(`#tip-trigger`),o=0;t.addEventListener(`contour:show`,()=>{o+=1}),await r.click(a),await i(()=>n(t.matches(`:popover-open`)).toBe(!0)),await n(o).toBe(1)}},u=[`Default`,`AnchorAssociation`,`TriggerClick`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}}})))()}d();export{c as AnchorAssociation,s as Default,l as TriggerClick,u as __namedExportsOrder,a as default};