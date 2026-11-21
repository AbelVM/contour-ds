import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t,n,r,i,a,o,s,c,l;function u(){return(u=e((()=>{({expect:t,userEvent:n,waitFor:r}=__STORYBOOK_MODULE_TEST__),i={title:`Contour/Forms/DatePicker`,tags:[`autodocs`],parameters:{a11y:{test:`error`},contour:{maturity:`complete-widget`}},argTypes:{label:{control:`text`},value:{control:`text`},range:{control:`boolean`},"range-start":{control:`text`},"range-end":{control:`text`},disabled:{control:`boolean`},error:{control:`text`},help:{control:`text`},time:{control:`boolean`},min:{control:`text`},max:{control:`text`},locale:{control:`text`}}},a=(e={})=>{let t=document.createElement(`contour-date-picker`);return e.label?t.setAttribute(`label`,e.label):t.setAttribute(`label`,`Start date`),e.value?t.setAttribute(`value`,e.value):t.setAttribute(`value`,`2026-06-15`),e.range&&t.setAttribute(`range`,``),e[`range-start`]&&t.setAttribute(`range-start`,e[`range-start`]),e[`range-end`]&&t.setAttribute(`range-end`,e[`range-end`]),e.disabled&&t.setAttribute(`disabled`,``),e.error&&t.setAttribute(`error`,e.error),e.help&&t.setAttribute(`help`,e.help),e.time&&t.setAttribute(`time`,``),e.min&&t.setAttribute(`min`,e.min),e.max&&t.setAttribute(`max`,e.max),e.locale&&t.setAttribute(`locale`,e.locale),t},o={args:{label:`Start date`,value:`2026-06-15`},render:a,play:async({canvasElement:e})=>{let i=e.querySelector(`contour-date-picker`);await t(i).toBeTruthy(),await t(i).toHaveClass(/c-date-picker/);let a=i.querySelector(`.c-date-picker__calendar-toggle`),o=i.querySelector(`.c-date-picker__calendar`);await t(a).toHaveAttribute(`aria-expanded`,`false`),await t(o.hasAttribute(`hidden`)).toBe(!0),await n.click(a),await r(()=>t(o.hasAttribute(`hidden`)).toBe(!1)),await t(a).toHaveAttribute(`aria-expanded`,`true`),await t(o.querySelector(`[role="grid"]`)).toBeTruthy(),await t(o.querySelectorAll(`[role="gridcell"]`).length).toBeGreaterThan(0)}},s={args:{label:`Start date`,value:`2026-06-15`},render:a,play:async({canvasElement:e})=>{let i=e.querySelector(`contour-date-picker`),a=i.querySelector(`.c-date-picker__input`),o=i.querySelector(`.c-date-picker__calendar-toggle`),s=i.querySelector(`.c-date-picker__calendar`),c=null;i.addEventListener(`contour:change`,e=>{c=e.detail}),await n.click(o),await r(()=>t(s.hasAttribute(`hidden`)).toBe(!1));let l=s.querySelector(`.c-date-picker__calendar-day:not(.c-date-picker__calendar-day--empty)`);await n.click(l),await t(a.value).toMatch(/^\d{4}-\d{2}-\d{2}$/),await t(s.hasAttribute(`hidden`)).toBe(!0),await t(c).not.toBeNull(),await t(c.value).toBe(a.value)}},c={args:{label:`Range`,range:!0,"range-start":`2026-06-01`,"range-end":`2026-06-30`},render:a,play:async({canvasElement:e})=>{let n=e.querySelector(`contour-date-picker`),r=n.querySelectorAll(`.c-date-picker__input`);await t(r.length).toBe(2),await t(r[0].value).toBe(`2026-06-01`),await t(r[1].value).toBe(`2026-06-30`);let i=null;n.addEventListener(`contour:change`,e=>{i=e.detail}),r[1].value=`2026-07-15`,r[1].dispatchEvent(new Event(`change`,{bubbles:!0})),await t(i).not.toBeNull(),await t(i.start).toBe(`2026-06-01`),await t(i.end).toBe(`2026-07-15`)}},l=[`CalendarToggle`,`SelectDay`,`RangeMode`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Start date",
    value: "2026-06-15"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = canvasElement.querySelector("contour-date-picker");
    await expect(d).toBeTruthy();
    await expect(d).toHaveClass(/c-date-picker/);
    const toggle = d.querySelector(".c-date-picker__calendar-toggle");
    const cal = d.querySelector(".c-date-picker__calendar");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(cal.hasAttribute("hidden")).toBe(true);
    await userEvent.click(toggle);
    await waitFor(() => expect(cal.hasAttribute("hidden")).toBe(false));
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    // The grid is a real grid: rows of gridcells, not thirty loose buttons.
    await expect(cal.querySelector('[role="grid"]')).toBeTruthy();
    await expect(cal.querySelectorAll('[role="gridcell"]').length).toBeGreaterThan(0);
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Start date",
    value: "2026-06-15"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = canvasElement.querySelector("contour-date-picker");
    const input = d.querySelector(".c-date-picker__input");
    const toggle = d.querySelector(".c-date-picker__calendar-toggle");
    const cal = d.querySelector(".c-date-picker__calendar");
    let changed = null;
    d.addEventListener("contour:change", event => {
      changed = event.detail;
    });
    await userEvent.click(toggle);
    await waitFor(() => expect(cal.hasAttribute("hidden")).toBe(false));
    const day = cal.querySelector('.c-date-picker__calendar-day:not(.c-date-picker__calendar-day--empty)');
    await userEvent.click(day);

    // Picking a day writes the ISO date into the native input, closes the
    // calendar, and announces the change.
    await expect(input.value).toMatch(/^\\d{4}-\\d{2}-\\d{2}$/);
    await expect(cal.hasAttribute("hidden")).toBe(true);
    await expect(changed).not.toBeNull();
    await expect(changed.value).toBe(input.value);
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Range",
    range: true,
    "range-start": "2026-06-01",
    "range-end": "2026-06-30"
  },
  render,
  play: async ({
    canvasElement
  }) => {
    const d = canvasElement.querySelector("contour-date-picker");
    const inputs = d.querySelectorAll(".c-date-picker__input");
    await expect(inputs.length).toBe(2);
    await expect(inputs[0].value).toBe("2026-06-01");
    await expect(inputs[1].value).toBe("2026-06-30");
    let changed = null;
    d.addEventListener("contour:change", event => {
      changed = event.detail;
    });
    inputs[1].value = "2026-07-15";
    inputs[1].dispatchEvent(new Event("change", {
      bubbles: true
    }));

    // A range picker reports both ends, not just the field that changed.
    await expect(changed).not.toBeNull();
    await expect(changed.start).toBe("2026-06-01");
    await expect(changed.end).toBe("2026-07-15");
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{o as CalendarToggle,c as RangeMode,s as SelectDay,l as __namedExportsOrder,i as default};