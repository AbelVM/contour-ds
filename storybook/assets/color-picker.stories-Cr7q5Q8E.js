import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-pickers-DRLZiql-.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/ColorPicker`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`,block:`c-color-picker`}},argTypes:{label:{control:`text`,description:`Visible label for the picker.`},value:{control:`text`,description:"Hex colour (`#rrggbb`); unset shows the empty swatch."},alpha:{control:`boolean`,description:`Shows an alpha slider.`},required:{control:`boolean`,description:`An empty picker blocks submit.`},disabled:{control:`boolean`,description:`Disables the native colour input.`},error:{control:`text`,description:`Error message shown under the control.`},help:{control:`text`,description:`Help text shown under the control.`}}},s=(e={})=>{let t=document.createElement(`contour-color-picker`);return t.setAttribute(`label`,e.label||`Accent`),e.value&&t.setAttribute(`value`,e.value),e.alpha&&t.setAttribute(`alpha`,``),e.required&&t.setAttribute(`required`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},c={args:{label:`Accent`,value:`#2563eb`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-color-picker`);await i(t).toHaveClass(/c-color-picker/);let n=t.querySelector(`input[type='color']`);await i(n).toBeTruthy(),await i(n.value).toBe(`#2563eb`),await i(t).not.toHaveAttribute(`data-empty`)}},l={args:{label:`Accent`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-color-picker`);await i(t).toHaveAttribute(`data-empty`,``),await i(t.querySelector(`.c-color-picker__empty`)).toHaveTextContent(/No colour/)}},u={args:{label:`Accent`,value:`#2563eb`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-color-picker`),n=t.querySelector(`input[type='color']`),r=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});n.value=`#dc2626`,n.dispatchEvent(new Event(`change`,{bubbles:!0}));let a=await r;await i(a.value).toBe(`#dc2626`)}},d={parameters:{a11y:{test:`todo`},issue:`SB-DISABLED-CONTRAST`,a11yTodo:{owner:`Contour maintainers`,rootCause:`host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)`,mitigation:`play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file`,review:`2027-01-09`}},args:{label:`Accent`,value:`#2563eb`,disabled:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-color-picker`);await i(t.querySelector(`input[type='color']`)).toBeDisabled(),await i(t).toHaveClass(/is-disabled/)}},f={parameters:{a11y:{test:`todo`},issue:`SB-DISABLED-CONTRAST`,a11yTodo:{owner:`Contour maintainers`,rootCause:`host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)`,mitigation:`play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file`,review:`2027-01-09`}},render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-color-picker`);return t.setAttribute(`label`,e.label||`Accent`),e.value&&t.setAttribute(`value`,e.value),e.alpha&&t.setAttribute(`alpha`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),t};e.appendChild(t(`default`,n({value:`#2563eb`}))),e.appendChild(t(`empty`,n())),e.appendChild(t(`alpha`,n({value:`#2563eb`,alpha:!0}))),e.appendChild(t(`disabled`,n({value:`#2563eb`,disabled:!0}))),e.appendChild(t(`error`,n({value:`#2563eb`,error:`Choose a colour`})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`اللون المميز`,value:`#2563eb`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n({value:`#2563eb`})),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n({value:`#2563eb`})),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-color-picker`).length).toBe(8),await i(e.querySelector(`[data-state="empty"] contour-color-picker`)).toHaveAttribute(`data-empty`,``),await i(e.querySelector(`[data-state="disabled"] contour-color-picker`)).toHaveAttribute(`disabled`,``),await i(e.querySelector(`[data-state="error"] contour-color-picker`)).toHaveClass(/is-error/),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},p=[`Default`,`Empty`,`ChangeEvent`,`Disabled`,`StateMatrix`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "Accent", value: "#2563eb" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    await expect(el).toHaveClass(/c-color-picker/);
    const input = el.querySelector("input[type='color']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("#2563eb");
    await expect(el).not.toHaveAttribute("data-empty");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "Accent" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    // Unset is marked, not defaulted to black (R31-68), and AT gets real text.
    await expect(el).toHaveAttribute("data-empty", "");
    await expect(el.querySelector(".c-color-picker__empty")).toHaveTextContent(/No colour/);
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Accent", value: "#2563eb" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    const input = el.querySelector("input[type='color']");
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    input.value = "#dc2626";
    input.dispatchEvent(new Event("change", { bubbles: true }));
    const detail = await changed;
    await expect(detail.value).toBe("#dc2626");
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  parameters: {
    a11y: { test: "todo" },
    issue: "SB-DISABLED-CONTRAST",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)",
      mitigation: "play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file",
      review: "2027-01-09",
    },
  },
  args: { label: "Accent", value: "#2563eb", disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-color-picker");
    await expect(el.querySelector("input[type='color']")).toBeDisabled();
    await expect(el).toHaveClass(/is-disabled/);
  },
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  parameters: {
    a11y: { test: "todo" },
    issue: "SB-DISABLED-CONTRAST",
    a11yTodo: {
      owner: "Contour maintainers",
      rootCause: "host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)",
      mitigation: "play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file",
      review: "2027-01-09",
    },
  },
  render: () => {
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))";
    grid.style.gap = "var(--space-md)";

    const cell = (name, node) => {
      const wrap = document.createElement("div");
      wrap.setAttribute("data-state", name);
      wrap.appendChild(node);
      return wrap;
    };
    const picker = (args = {}) => {
      const el = document.createElement("contour-color-picker");
      el.setAttribute("label", args.label || "Accent");
      if (args.value) el.setAttribute("value", args.value);
      if (args.alpha) el.setAttribute("alpha", "");
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.error) el.setAttribute("error", args.error);
      return el;
    };

    grid.appendChild(cell("default", picker({ value: "#2563eb" })));
    grid.appendChild(cell("empty", picker()));
    grid.appendChild(cell("alpha", picker({ value: "#2563eb", alpha: true })));
    grid.appendChild(cell("disabled", picker({ value: "#2563eb", disabled: true })));
    grid.appendChild(cell("error", picker({ value: "#2563eb", error: "Choose a colour" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(picker({ label: "اللون المميز", value: "#2563eb" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(picker({ value: "#2563eb" }));
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(picker({ value: "#2563eb" }));
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-color-picker").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="empty"] contour-color-picker')).toHaveAttribute("data-empty", "");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-color-picker')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-color-picker')).toHaveClass(/is-error/);
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{u as ChangeEvent,c as Default,d as Disabled,l as Empty,f as StateMatrix,p as __namedExportsOrder,o as default};