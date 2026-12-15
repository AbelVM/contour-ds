import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./ui-pickers-DRLZiql-.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/TimePicker`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`,block:`c-time-picker`}},argTypes:{label:{control:`text`,description:`Visible label for the picker.`},value:{control:`text`,description:"Time value (`HH:MM`)."},disabled:{control:`boolean`,description:`Disables the native time input.`},error:{control:`text`,description:`Error message shown under the control.`},help:{control:`text`,description:`Help text shown under the control.`}}},s=(e={})=>{let t=document.createElement(`contour-time-picker`);return t.setAttribute(`label`,e.label||`Departure`),e.value&&t.setAttribute(`value`,e.value),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},c={args:{label:`Departure`,value:`09:30`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-picker`);await i(t).toHaveClass(/c-time-picker/);let n=t.querySelector(`input[type='time']`);await i(n).toBeTruthy(),await i(n.value).toBe(`09:30`)}},l={args:{label:`Departure`,value:`09:30`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-picker`),n=t.querySelector(`input[type='time']`),r=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});n.value=`17:45`,n.dispatchEvent(new Event(`change`,{bubbles:!0}));let a=await r;await i(a).toEqual({value:`17:45`})}},u={args:{label:`Departure`,value:`09:30`,error:`Choose a departure time`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-picker`),n=t.querySelector(`input[type='time']`);await i(t).toHaveClass(/is-error/),await i(n).toHaveAttribute(`aria-invalid`,`true`),await i(t).toHaveTextContent(/Choose a departure time/)}},d={parameters:{a11y:{test:`todo`},issue:`SB-DISABLED-CONTRAST`,a11yTodo:{owner:`Contour maintainers`,rootCause:`host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)`,mitigation:`play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file`,review:`2027-01-09`}},args:{label:`Departure`,value:`09:30`,disabled:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-time-picker`);await i(t.querySelector(`input[type='time']`)).toBeDisabled(),await i(t).toHaveClass(/is-disabled/)}},f={parameters:{a11y:{test:`todo`},issue:`SB-DISABLED-CONTRAST`,a11yTodo:{owner:`Contour maintainers`,rootCause:`host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)`,mitigation:`play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file`,review:`2027-01-09`}},render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-time-picker`);return t.setAttribute(`label`,e.label||`Departure`),t.setAttribute(`value`,e.value||`09:30`),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),t};e.appendChild(t(`default`,n())),e.appendChild(t(`empty`,n({value:``}))),e.appendChild(t(`disabled`,n({disabled:!0}))),e.appendChild(t(`error`,n({error:`Choose a departure time`})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`وقت المغادرة`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n()),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n()),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-time-picker`).length).toBe(7),await i(e.querySelector(`[data-state="disabled"] contour-time-picker`)).toHaveAttribute(`disabled`,``),await i(e.querySelector(`[data-state="error"] contour-time-picker`)).toHaveClass(/is-error/),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},p=[`Default`,`ChangeEvent`,`ErrorState`,`Disabled`,`StateMatrix`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "Departure", value: "09:30" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    await expect(el).toHaveClass(/c-time-picker/);
    const input = el.querySelector("input[type='time']");
    await expect(input).toBeTruthy();
    await expect(input.value).toBe("09:30");
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "Departure", value: "09:30" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    const input = el.querySelector("input[type='time']");
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    input.value = "17:45";
    input.dispatchEvent(new Event("change", { bubbles: true }));
    const detail = await changed;
    await expect(detail).toEqual({ value: "17:45" });
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: { label: "Departure", value: "09:30", error: "Choose a departure time" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    const input = el.querySelector("input[type='time']");
    await expect(el).toHaveClass(/is-error/);
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(el).toHaveTextContent(/Choose a departure time/);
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
  args: { label: "Departure", value: "09:30", disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-time-picker");
    await expect(el.querySelector("input[type='time']")).toBeDisabled();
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
      const el = document.createElement("contour-time-picker");
      el.setAttribute("label", args.label || "Departure");
      el.setAttribute("value", args.value || "09:30");
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.error) el.setAttribute("error", args.error);
      return el;
    };

    grid.appendChild(cell("default", picker()));
    grid.appendChild(cell("empty", picker({ value: "" })));
    grid.appendChild(cell("disabled", picker({ disabled: true })));
    grid.appendChild(cell("error", picker({ error: "Choose a departure time" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(picker({ label: "وقت المغادرة" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(picker());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(picker());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-time-picker").length).toBe(7);
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-time-picker')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-time-picker')).toHaveClass(/is-error/);
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{l as ChangeEvent,c as Default,d as Disabled,u as ErrorState,f as StateMatrix,p as __namedExportsOrder,o as default};