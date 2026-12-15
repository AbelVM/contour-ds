import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-C4Ih4CFW.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/Check`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`,block:`c-check`}},argTypes:{label:{control:`text`,description:`Visible label; also the input's aria-label.`},name:{control:`text`,description:`Form field name submitted with the value.`},value:{control:`text`,description:"Value submitted when checked (default `on`)."},checked:{control:`boolean`,description:`Initial checked state.`},required:{control:`boolean`,description:`Blocks submit while unchecked.`},disabled:{control:`boolean`,description:`Disables the native checkbox.`},error:{control:`text`,description:`Error message shown under the control.`},help:{control:`text`,description:`Help text shown under the control.`}}},s=(e={})=>{let t=document.createElement(`contour-check`);return t.setAttribute(`label`,e.label||`I accept the terms`),e.name&&t.setAttribute(`name`,e.name),e.value&&t.setAttribute(`value`,e.value),e.checked&&t.setAttribute(`checked`,``),e.required&&t.setAttribute(`required`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},c={args:{label:`I accept the terms`,name:`terms`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-check`);await i(t).toHaveClass(/c-check/),await i(t).toHaveTextContent(/I accept the terms/);let n=t.querySelector(`input[type='checkbox']`);await i(n).toBeTruthy(),await i(n.checked).toBe(!1),await a.click(n),await i(n.checked).toBe(!0)}},l={args:{label:`I accept the terms`,name:`terms`,value:`yes`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-check`),n=t.querySelector(`input[type='checkbox']`),r=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});await a.click(n);let o=await r;await i(o).toEqual({name:`terms`,value:`yes`,checked:!0}),await i(t).toHaveAttribute(`checked`,``)}},u={parameters:{a11y:{test:`todo`},issue:`SB-DISABLED-CONTRAST`,a11yTodo:{owner:`Contour maintainers`,rootCause:`host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)`,mitigation:`play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file`,review:`2027-01-09`}},args:{label:`I accept the terms`,disabled:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-check`),n=t.querySelector(`input[type='checkbox']`);await i(n).toBeDisabled(),await i(t).toHaveClass(/is-disabled/)}},d={args:{label:`I accept the terms`,error:`You must accept the terms`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-check`);await i(t).toHaveClass(/is-error/),await i(t).toHaveTextContent(/You must accept the terms/)}},f={parameters:{a11y:{test:`todo`},issue:`SB-DISABLED-CONTRAST`,a11yTodo:{owner:`Contour maintainers`,rootCause:`host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)`,mitigation:`play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file`,review:`2027-01-09`}},render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-check`);return t.setAttribute(`label`,e.label||`I accept the terms`),t.setAttribute(`name`,`terms`),e.checked&&t.setAttribute(`checked`,``),e.disabled&&t.setAttribute(`disabled`,``),e.required&&t.setAttribute(`required`,``),e.error&&t.setAttribute(`error`,e.error),e.indeterminate&&t.setAttribute(`indeterminate`,``),t};e.appendChild(t(`default`,n())),e.appendChild(t(`checked`,n({checked:!0}))),e.appendChild(t(`indeterminate`,n({indeterminate:!0}))),e.appendChild(t(`disabled`,n({disabled:!0}))),e.appendChild(t(`required`,n({required:!0}))),e.appendChild(t(`error`,n({error:`You must accept the terms`})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`أوافق على الشروط`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n()),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n()),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-check`).length).toBe(9),await i(e.querySelector(`[data-state="checked"] contour-check`)).toHaveAttribute(`checked`,``),await i(e.querySelector(`[data-state="disabled"] contour-check`)).toHaveAttribute(`disabled`,``),await i(e.querySelector(`[data-state="error"] contour-check`)).toHaveClass(/is-error/),await i(e.querySelector(`[data-state="indeterminate"] input`).indeterminate).toBe(!0),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},p=[`Default`,`ChangeEvent`,`Disabled`,`ErrorState`,`StateMatrix`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "I accept the terms", name: "terms" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-check");
    await expect(el).toHaveClass(/c-check/);
    await expect(el).toHaveTextContent(/I accept the terms/);
    const input = el.querySelector("input[type='checkbox']");
    await expect(input).toBeTruthy();
    await expect(input.checked).toBe(false);
    await userEvent.click(input);
    await expect(input.checked).toBe(true);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "I accept the terms", name: "terms", value: "yes" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-check");
    const input = el.querySelector("input[type='checkbox']");
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(input);
    const detail = await changed;
    await expect(detail).toEqual({ name: "terms", value: "yes", checked: true });
    await expect(el).toHaveAttribute("checked", "");
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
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
  args: { label: "I accept the terms", disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-check");
    const input = el.querySelector("input[type='checkbox']");
    await expect(input).toBeDisabled();
    await expect(el).toHaveClass(/is-disabled/);
  },
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: { label: "I accept the terms", error: "You must accept the terms" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-check");
    await expect(el).toHaveClass(/is-error/);
    await expect(el).toHaveTextContent(/You must accept the terms/);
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
    const check = (args = {}) => {
      const el = document.createElement("contour-check");
      el.setAttribute("label", args.label || "I accept the terms");
      el.setAttribute("name", "terms");
      if (args.checked) el.setAttribute("checked", "");
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.required) el.setAttribute("required", "");
      if (args.error) el.setAttribute("error", args.error);
      if (args.indeterminate) el.setAttribute("indeterminate", "");
      return el;
    };

    grid.appendChild(cell("default", check()));
    grid.appendChild(cell("checked", check({ checked: true })));
    grid.appendChild(cell("indeterminate", check({ indeterminate: true })));
    grid.appendChild(cell("disabled", check({ disabled: true })));
    grid.appendChild(cell("required", check({ required: true })));
    grid.appendChild(cell("error", check({ error: "You must accept the terms" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(check({ label: "أوافق على الشروط" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(check());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(check());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-check").length).toBe(9);
    await expect(canvasElement.querySelector('[data-state="checked"] contour-check')).toHaveAttribute("checked", "");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-check')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-check')).toHaveClass(/is-error/);
    await expect(canvasElement.querySelector('[data-state="indeterminate"] input').indeterminate).toBe(true);
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{l as ChangeEvent,c as Default,u as Disabled,d as ErrorState,f as StateMatrix,p as __namedExportsOrder,o as default};