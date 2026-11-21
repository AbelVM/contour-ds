import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{({expect:t,userEvent:n,waitFor:r}=__STORYBOOK_MODULE_TEST__),i={title:`Contour/Overlays/Tooltip`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{text:{control:`text`},anchor:{control:`text`},delay:{control:`text`},trigger:{control:`text`}}},a=(e={})=>{let t=document.createElement(`div`),n=document.createElement(`button`);n.id=`tip-trigger`,n.textContent=e.label||`Hover me`;let r=document.createElement(`contour-tooltip`);return r.setAttribute(`text`,e.text||`Helpful hint`),r.setAttribute(`anchor`,e.anchor||`#tip-trigger`),e.delay&&r.setAttribute(`delay`,e.delay),e.trigger&&r.setAttribute(`trigger`,e.trigger),t.appendChild(n),t.appendChild(r),t},o={args:{text:`Helpful hint`,label:`Hover me`},render:a,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-tooltip`);await t(n).toBeTruthy(),await t(n).toHaveClass(/c-tooltip/),await t(n).toHaveAttribute(`role`,`tooltip`),await t(n).toHaveAttribute(`popover`,`auto`),await t(n).toHaveTextContent(`Helpful hint`)}},s={args:{text:`Detailed information`,label:`Info`},render:a,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-tooltip`),r=e.querySelector(`#tip-trigger`);await t(r).toHaveAttribute(`aria-describedby`,n.id),await t(r).toHaveAttribute(`popovertarget`,n.id)}},c={args:{text:`Opens on click`,label:`Click me`,trigger:`click`},render:a,play:async({canvasElement:e})=>{let i=e.querySelector(`contour-tooltip`),a=e.querySelector(`#tip-trigger`),o=0;i.addEventListener(`contour:show`,()=>{o+=1}),await n.click(a),await r(()=>t(i.matches(`:popover-open`)).toBe(!0)),await t(o).toBe(1)}},l=[`Default`,`AnchorAssociation`,`TriggerClick`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}}})))()}u();export{s as AnchorAssociation,o as Default,c as TriggerClick,l as __namedExportsOrder,i as default};