import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-DS1TRcCX.js";import{t as r}from"./interaction-CImNfz3Y.js";import{i,r as a}from"./metadata-CVSYMmxm.js";var o,s,c,l,u,d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{n(),r(),a(),t(),{expect:o,userEvent:s,within:c}=__STORYBOOK_MODULE_TEST__,l={title:`Contour/Interaction/Button`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{variant:i(`c-btn`),size:{control:`select`,options:[``,`sm`,`lg`]},color:{control:`text`},label:{control:`text`},disabled:{control:`boolean`}}},u=e=>{let t=document.createElement(`contour-btn`);return e.variant&&t.setAttribute(`variant`,e.variant),e.size&&t.setAttribute(`size`,e.size),e.color&&t.setAttribute(`color`,e.color),e.label&&t.setAttribute(`label`,e.label),e.disabled&&t.setAttribute(`disabled`,``),e.label||(t.textContent=`Button`),t},d={render:u,args:{label:`Save changes`},play:async({canvasElement:e})=>{let t=c(e).getByRole(`button`);await o(t).toHaveTextContent(`Save changes`),await o(t).toHaveClass(/c-btn/);let n=e.querySelector(`contour-btn`),r=0,i=0;n.addEventListener(`click`,()=>{r+=1}),n.addEventListener(`contour:activate`,()=>{i+=1}),await s.click(t),await o(r).toBe(1),await o(i).toBe(0)}},f={render:u,args:{label:`Save changes`,disabled:!0},play:async({canvasElement:e})=>{let t=c(e).getByRole(`button`);await o(t).toHaveAttribute(`aria-disabled`,`true`),await o(t).toHaveAttribute(`tabindex`,`-1`);let n=e.querySelector(`contour-btn`),r=0;n.addEventListener(`click`,()=>{r+=1}),t.dispatchEvent(new MouseEvent(`click`,{bubbles:!0})),await o(r).toBe(0)}},p={render:u,args:{label:`Save changes`,variant:`primary`},play:async({canvasElement:e})=>{let t=c(e).getByRole(`button`);await o(t).toHaveClass(/c-btn--primary/),await o(t).toHaveTextContent(`Save changes`);let n=e.querySelector(`contour-btn`),r=0;n.addEventListener(`click`,()=>{r+=1}),await s.click(t),await o(r).toBe(1)}},m={render:u,args:{label:`Save changes`},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-btn`),n=!1;t.addEventListener(`contour:activate`,()=>{n=!0}),t.focus(),await s.keyboard(`{Enter}`),await o(n).toBe(!0)}},h={render:u,args:{label:`Save changes`},play:async({canvasElement:e})=>{let t=e.querySelector(`contour-btn`);await o(t).not.toHaveClass(/c-btn--danger/),t.setAttribute(`variant`,`danger`),await o(t).toHaveClass(/c-btn--danger/)}},g=(e,t)=>{let n=document.createElement(`div`);n.style.display=`grid`,n.style.gap=`var(--space-2xs)`,n.style.justifyItems=`start`;let r=document.createElement(`span`);return r.className=`c-eyebrow`,r.textContent=e,n.appendChild(r),n.appendChild(t),n},_={render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 12rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t,n)=>{let r=document.createElement(`contour-btn`);return e&&r.setAttribute(`variant`,e),n&&r.setAttribute(`disabled`,``),r.setAttribute(`label`,t),r},n=document.createElement(`div`);n.setAttribute(`aria-busy`,`true`),n.appendChild(t(``,`Exporting…`));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(t(``,`حفظ التغييرات`));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(t(``,`Compact`));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(t(``,`Roomy`)),e.appendChild(g(`default`,t(``,`Save changes`))),e.appendChild(g(`primary`,t(`primary`,`Save changes`))),e.appendChild(g(`error`,t(`danger`,`Delete`))),e.appendChild(g(`disabled`,t(``,`Save changes`,!0))),e.appendChild(g(`loading`,n)),e.appendChild(g(`rtl`,r)),e.appendChild(g(`compact`,i)),e.appendChild(g(`roomy`,a)),e},play:async({canvasElement:e})=>{await o(e.querySelectorAll(`contour-btn`).length).toBe(8),await o(e.querySelector(`[aria-busy="true"]`)).toBeTruthy(),await o(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await o(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await o(e.querySelector(`[data-density="roomy"]`)).toBeTruthy();let t=e.querySelector(`contour-btn[disabled]`);await o(t).toHaveAttribute(`aria-disabled`,`true`);let n=e.querySelector(`contour-btn[variant="danger"]`);await o(n).toHaveClass(/c-btn--danger/)}},v=[`Default`,`Disabled`,`Primary`,`KeyboardActivate`,`Reactivity`,`StateMatrix`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Save changes" },
  play: async ({ canvasElement }) => {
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
    host.addEventListener("click", () => { clicked += 1; });
    host.addEventListener("contour:activate", () => { activated += 1; });
    await userEvent.click(btn);
    await expect(clicked).toBe(1);
    await expect(activated).toBe(0);
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Save changes", disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole("button");
    await expect(btn).toHaveAttribute("aria-disabled", "true");
    await expect(btn).toHaveAttribute("tabindex", "-1");

    // R24-05: the disabled guard swallows the click (capture-phase
    // stopImmediatePropagation), so a disabled button does not activate and the
    // native click does not reach a consumer's listener.
    const host = canvasElement.querySelector("contour-btn");
    let clicked = 0;
    host.addEventListener("click", () => { clicked += 1; });
    btn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect(clicked).toBe(0);
  },
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Save changes", variant: "primary" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole("button");
    await expect(btn).toHaveClass(/c-btn--primary/);
    // The variant must not swallow the label or the event: a variant is a
    // colour, not a different control.
    await expect(btn).toHaveTextContent("Save changes");
    const host = canvasElement.querySelector("contour-btn");
    let clicked = 0;
    host.addEventListener("click", () => { clicked += 1; });
    await userEvent.click(btn);
    await expect(clicked).toBe(1);
  },
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Save changes" },
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector("contour-btn");
    let activated = false;
    btn.addEventListener("contour:activate", () => { activated = true; });
    btn.focus();
    await userEvent.keyboard("{Enter}");
    await expect(activated).toBe(true);
  },
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render,
  args: { label: "Save changes" },
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector("contour-btn");
    await expect(btn).not.toHaveClass(/c-btn--danger/);
    btn.setAttribute("variant", "danger");
    await expect(btn).toHaveClass(/c-btn--danger/);
  },
}`,...h.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const mk = (variant, label, disabled) => {
      const b = document.createElement("contour-btn");
      if (variant) b.setAttribute("variant", variant);
      if (disabled) b.setAttribute("disabled", "");
      b.setAttribute("label", label);
      return b;
    };

    const busy = document.createElement("div");
    busy.setAttribute("aria-busy", "true");
    busy.appendChild(mk("", "Exporting…"));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(mk("", "حفظ التغييرات"));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(mk("", "Compact"));
    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(mk("", "Roomy"));

    grid.appendChild(cell("default", mk("", "Save changes")));
    grid.appendChild(cell("primary", mk("primary", "Save changes")));
    grid.appendChild(cell("error", mk("danger", "Delete")));
    grid.appendChild(cell("disabled", mk("", "Save changes", true)));
    grid.appendChild(cell("loading", busy));
    grid.appendChild(cell("rtl", rtl));
    grid.appendChild(cell("compact", compact));
    grid.appendChild(cell("roomy", roomy));
    return grid;
  },
  play: async ({ canvasElement }) => {
    // Eight state cells, each a real control in its state.
    await expect(canvasElement.querySelectorAll("contour-btn").length).toBe(8);
    await expect(canvasElement.querySelector('[aria-busy="true"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
    const disabled = canvasElement.querySelector('contour-btn[disabled]');
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    const danger = canvasElement.querySelector('contour-btn[variant="danger"]');
    await expect(danger).toHaveClass(/c-btn--danger/);
  },
}`,..._.parameters?.docs?.source}}}})))()}y();export{d as Default,f as Disabled,m as KeyboardActivate,p as Primary,h as Reactivity,_ as StateMatrix,v as __namedExportsOrder,l as default};