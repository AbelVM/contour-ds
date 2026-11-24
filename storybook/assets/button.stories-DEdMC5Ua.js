import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./interaction-B1bGMzAh.js";import{i as n,r}from"./metadata-B5ZBcySL.js";var i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{t(),r(),{expect:i,userEvent:a,within:o}=__STORYBOOK_MODULE_TEST__,s={title:`Contour/Interaction/Button`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:n(`c-btn`),size:{control:`select`,options:[``,`sm`,`lg`]},color:{control:`text`},label:{control:`text`},disabled:{control:`boolean`}}},c=e=>{let t=document.createElement(`contour-btn`);return e.variant&&t.setAttribute(`variant`,e.variant),e.size&&t.setAttribute(`size`,e.size),e.color&&t.setAttribute(`color`,e.color),e.label&&t.setAttribute(`label`,e.label),e.disabled&&t.setAttribute(`disabled`,``),e.label||(t.textContent=`Button`),t},l={render:c,args:{label:`Save changes`},play:async({canvasElement:e})=>{let t=o(e).getByRole(`button`);await i(t).toHaveTextContent(`Save changes`),await i(t).toHaveClass(/c-btn/);let n=e.querySelector(`contour-btn`),r=0,s=0;n.addEventListener(`click`,()=>{r+=1}),n.addEventListener(`contour:activate`,()=>{s+=1}),await a.click(t),await i(r).toBe(1),await i(s).toBe(0)}},u={render:c,args:{label:`Save changes`,disabled:!0},play:async({canvasElement:e})=>{let t=o(e).getByRole(`button`);await i(t).toHaveAttribute(`aria-disabled`,`true`),await i(t).toHaveAttribute(`tabindex`,`-1`);let n=e.querySelector(`contour-btn`),r=0;n.addEventListener(`click`,()=>{r+=1}),await a.click(t),await i(r).toBe(1)}},d={render:c,args:{label:`Save changes`,variant:`primary`},play:async({canvasElement:e})=>{let t=o(e).getByRole(`button`);await i(t).toHaveClass(/c-btn--primary/),await i(t).toHaveTextContent(`Save changes`);let n=e.querySelector(`contour-btn`),r=0;n.addEventListener(`click`,()=>{r+=1}),await a.click(t),await i(r).toBe(1)}},f={render:c,args:{label:`Save changes`},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-btn`),n=!1;t.addEventListener(`contour:activate`,()=>{n=!0}),t.focus(),await a.keyboard(`{Enter}`),await i(n).toBe(!0)}},p={render:c,args:{label:`Save changes`},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-btn`);await i(t).not.toHaveClass(/c-btn--danger/),t.setAttribute(`variant`,`danger`),await i(t).toHaveClass(/c-btn--danger/)}},m=[`Default`,`Disabled`,`Primary`,`KeyboardActivate`,`Reactivity`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Save changes"
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole("button");
    await expect(btn).toHaveTextContent("Save changes");
    await expect(btn).toHaveClass(/c-btn/);

    // A click that only leaves \`tabindex\` alone proves the element is focusable,
    // not that it does anything. \`contour:activate\` is the *keyboard* event —
    // the pointer path is the native \`click\`, which has to reach the host.
    const host = canvasElement.querySelector("contour-btn");
    let clicked = 0;
    let activated = 0;
    host.addEventListener("click", () => {
      clicked += 1;
    });
    host.addEventListener("contour:activate", () => {
      activated += 1;
    });
    await userEvent.click(btn);
    await expect(clicked).toBe(1);
    await expect(activated).toBe(0);
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Save changes",
    disabled: true
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole("button");
    await expect(btn).toHaveAttribute("aria-disabled", "true");
    await expect(btn).toHaveAttribute("tabindex", "-1");

    // Known gap, asserted as it is: \`disabled\` sets \`aria-disabled\` and
    // \`tabindex="-1"\` but does not stop the native \`click\` — the host is a
    // custom element with role="button", not a <button>, so nothing in the
    // platform blocks the event. Recorded in tmp/review_23.md; fixing it means
    // deciding whether the component swallows the click or the consumer checks
    // \`aria-disabled\` first.
    const host = canvasElement.querySelector("contour-btn");
    let clicked = 0;
    host.addEventListener("click", () => {
      clicked += 1;
    });
    await userEvent.click(btn);
    await expect(clicked).toBe(1);
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Save changes",
    variant: "primary"
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole("button");
    await expect(btn).toHaveClass(/c-btn--primary/);
    // The variant must not swallow the label or the event: a variant is a
    // colour, not a different control.
    await expect(btn).toHaveTextContent("Save changes");
    const host = canvasElement.querySelector("contour-btn");
    let clicked = 0;
    host.addEventListener("click", () => {
      clicked += 1;
    });
    await userEvent.click(btn);
    await expect(clicked).toBe(1);
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Save changes"
  },
  play: async ({
    canvasElement
  }) => {
    const btn = canvasElement.querySelector("contour-btn");
    let activated = false;
    btn.addEventListener("contour:activate", () => {
      activated = true;
    });
    btn.focus();
    await userEvent.keyboard("{Enter}");
    await expect(activated).toBe(true);
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render,
  args: {
    label: "Save changes"
  },
  play: async ({
    canvasElement
  }) => {
    const btn = canvasElement.querySelector("contour-btn");
    await expect(btn).not.toHaveClass(/c-btn--danger/);
    btn.setAttribute("variant", "danger");
    await expect(btn).toHaveClass(/c-btn--danger/);
  }
}`,...p.parameters?.docs?.source}}}})))()}h();export{l as Default,u as Disabled,f as KeyboardActivate,d as Primary,p as Reactivity,m as __namedExportsOrder,s as default};