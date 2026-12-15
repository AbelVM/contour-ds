import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./forms-C4Ih4CFW.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),r(),t(),{expect:i,userEvent:a}=__STORYBOOK_MODULE_TEST__,o={title:`Contour/Forms/Radio`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`,block:`c-radio`}},argTypes:{label:{control:`text`,description:`Visible label; also the input's aria-label.`},name:{control:`text`,description:`Group name; radios sharing a name move together.`},value:{control:`text`,description:`Value submitted when this radio is selected.`},checked:{control:`boolean`,description:`Initial selected state.`},required:{control:`boolean`,description:`Requires a selection in the group.`},disabled:{control:`boolean`,description:`Disables the native radio.`},error:{control:`text`,description:`Error message shown under the control.`},help:{control:`text`,description:`Help text shown under the control.`}}},s=(e={})=>{let t=document.createElement(`contour-radio`);return t.setAttribute(`label`,e.label||`North loop`),t.setAttribute(`name`,e.name||`route`),t.setAttribute(`value`,e.value||`north`),e.checked&&t.setAttribute(`checked`,``),e.required&&t.setAttribute(`required`,``),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),t},c={args:{label:`North loop`,name:`route`,value:`north`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-radio`);await i(t).toHaveClass(/c-radio/);let n=t.querySelector(`input[type='radio']`);await i(n).toBeTruthy(),await i(n.checked).toBe(!1),await a.click(n),await i(n.checked).toBe(!0)}},l={args:{label:`North loop`,name:`route`,value:`north`},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-radio`),n=t.querySelector(`input[type='radio']`),r=new Promise(e=>{t.addEventListener(`contour:change`,t=>e(t.detail),{once:!0})});await a.click(n);let o=await r;await i(o).toEqual({name:`route`,value:`north`,checked:!0})}},u={render:()=>{let e=document.createElement(`div`);for(let[t,n]of[[`North loop`,`north`],[`Harbor path`,`harbor`]]){let r=document.createElement(`contour-radio`);r.setAttribute(`label`,t),r.setAttribute(`name`,`route`),r.setAttribute(`value`,n),e.appendChild(r)}return e},play:async({canvasElement:e})=>{let t=e.querySelectorAll(`input[type='radio']`);await i(t.length).toBe(2),await a.click(t[1]),await i(t[1].checked).toBe(!0),await i(t[0].checked).toBe(!1),await a.click(t[0]),await i(t[0].checked).toBe(!0),await i(t[1].checked).toBe(!1)}},d={parameters:{a11y:{test:`todo`},issue:`SB-DISABLED-CONTRAST`,a11yTodo:{owner:`Contour maintainers`,rootCause:`host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)`,mitigation:`play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file`,review:`2027-01-09`}},args:{label:`North loop`,disabled:!0},render:s,play:async({canvasElement:e})=>{let t=e.querySelector(`contour-radio`),n=t.querySelector(`input[type='radio']`);await i(n).toBeDisabled(),await i(t).toHaveClass(/is-disabled/)}},f={parameters:{a11y:{test:`todo`},issue:`SB-DISABLED-CONTRAST`,a11yTodo:{owner:`Contour maintainers`,rootCause:`host .is-disabled opacity mutes the label; axe color-contrast has no inactive-component exemption (WCAG 1.4.3 exempts inactive UI)`,mitigation:`play asserts the disabled state; contrast of the enabled label is gated by the error stories in this file`,review:`2027-01-09`}},render:()=>{let e=document.createElement(`div`);e.style.display=`grid`,e.style.gridTemplateColumns=`repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`,e.style.gap=`var(--space-md)`;let t=(e,t)=>{let n=document.createElement(`div`);return n.setAttribute(`data-state`,e),n.appendChild(t),n},n=(e={})=>{let t=document.createElement(`contour-radio`);return t.setAttribute(`label`,e.label||`North loop`),t.setAttribute(`name`,`route`),t.setAttribute(`value`,`north`),e.checked&&t.setAttribute(`checked`,``),e.disabled&&t.setAttribute(`disabled`,``),e.required&&t.setAttribute(`required`,``),e.error&&t.setAttribute(`error`,e.error),t};e.appendChild(t(`default`,n())),e.appendChild(t(`checked`,n({checked:!0}))),e.appendChild(t(`disabled`,n({disabled:!0}))),e.appendChild(t(`required`,n({required:!0}))),e.appendChild(t(`error`,n({error:`Choose a route`})));let r=document.createElement(`div`);r.setAttribute(`dir`,`rtl`),r.appendChild(n({label:`الحلقة الشمالية`})),e.appendChild(t(`rtl`,r));let i=document.createElement(`div`);i.setAttribute(`data-density`,`compact`),i.appendChild(n()),e.appendChild(t(`compact`,i));let a=document.createElement(`div`);return a.setAttribute(`data-density`,`roomy`),a.appendChild(n()),e.appendChild(t(`roomy`,a)),e},play:async({canvasElement:e})=>{await i(e.querySelectorAll(`contour-radio`).length).toBe(8),await i(e.querySelector(`[data-state="checked"] contour-radio`)).toHaveAttribute(`checked`,``),await i(e.querySelector(`[data-state="disabled"] contour-radio`)).toHaveAttribute(`disabled`,``),await i(e.querySelector(`[data-state="error"] contour-radio`)).toHaveClass(/is-error/),await i(e.querySelector(`[dir="rtl"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="compact"]`)).toBeTruthy(),await i(e.querySelector(`[data-density="roomy"]`)).toBeTruthy()}},p=[`Default`,`ChangeEvent`,`Group`,`Disabled`,`StateMatrix`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: { label: "North loop", name: "route", value: "north" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-radio");
    await expect(el).toHaveClass(/c-radio/);
    const input = el.querySelector("input[type='radio']");
    await expect(input).toBeTruthy();
    await expect(input.checked).toBe(false);
    await userEvent.click(input);
    await expect(input.checked).toBe(true);
  },
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: { label: "North loop", name: "route", value: "north" },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-radio");
    const input = el.querySelector("input[type='radio']");
    const changed = new Promise((resolve) => {
      el.addEventListener("contour:change", (event) => resolve(event.detail), { once: true });
    });
    await userEvent.click(input);
    const detail = await changed;
    await expect(detail).toEqual({ name: "route", value: "north", checked: true });
  },
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => {
    const wrap = document.createElement("div");
    for (const [label, value] of [["North loop", "north"], ["Harbor path", "harbor"]]) {
      const el = document.createElement("contour-radio");
      el.setAttribute("label", label);
      el.setAttribute("name", "route");
      el.setAttribute("value", value);
      wrap.appendChild(el);
    }
    return wrap;
  },
  play: async ({ canvasElement }) => {
    const inputs = canvasElement.querySelectorAll("input[type='radio']");
    await expect(inputs.length).toBe(2);
    await userEvent.click(inputs[1]);
    await expect(inputs[1].checked).toBe(true);
    await expect(inputs[0].checked).toBe(false);
    // Selecting the other radio moves the group selection.
    await userEvent.click(inputs[0]);
    await expect(inputs[0].checked).toBe(true);
    await expect(inputs[1].checked).toBe(false);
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
  args: { label: "North loop", disabled: true },
  render,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("contour-radio");
    const input = el.querySelector("input[type='radio']");
    await expect(input).toBeDisabled();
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
    const radio = (args = {}) => {
      const el = document.createElement("contour-radio");
      el.setAttribute("label", args.label || "North loop");
      el.setAttribute("name", "route");
      el.setAttribute("value", "north");
      if (args.checked) el.setAttribute("checked", "");
      if (args.disabled) el.setAttribute("disabled", "");
      if (args.required) el.setAttribute("required", "");
      if (args.error) el.setAttribute("error", args.error);
      return el;
    };

    grid.appendChild(cell("default", radio()));
    grid.appendChild(cell("checked", radio({ checked: true })));
    grid.appendChild(cell("disabled", radio({ disabled: true })));
    grid.appendChild(cell("required", radio({ required: true })));
    grid.appendChild(cell("error", radio({ error: "Choose a route" })));

    const rtl = document.createElement("div");
    rtl.setAttribute("dir", "rtl");
    rtl.appendChild(radio({ label: "الحلقة الشمالية" }));
    grid.appendChild(cell("rtl", rtl));

    const compact = document.createElement("div");
    compact.setAttribute("data-density", "compact");
    compact.appendChild(radio());
    grid.appendChild(cell("compact", compact));

    const roomy = document.createElement("div");
    roomy.setAttribute("data-density", "roomy");
    roomy.appendChild(radio());
    grid.appendChild(cell("roomy", roomy));

    return grid;
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("contour-radio").length).toBe(8);
    await expect(canvasElement.querySelector('[data-state="checked"] contour-radio')).toHaveAttribute("checked", "");
    await expect(canvasElement.querySelector('[data-state="disabled"] contour-radio')).toHaveAttribute("disabled", "");
    await expect(canvasElement.querySelector('[data-state="error"] contour-radio')).toHaveClass(/is-error/);
    await expect(canvasElement.querySelector('[dir="rtl"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="compact"]')).toBeTruthy();
    await expect(canvasElement.querySelector('[data-density="roomy"]')).toBeTruthy();
  },
}`,...f.parameters?.docs?.source}}}})))()}m();export{l as ChangeEvent,c as Default,d as Disabled,u as Group,f as StateMatrix,p as __namedExportsOrder,o as default};